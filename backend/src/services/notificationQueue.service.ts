import { PoolClient } from 'pg';
import { query } from '../config/db';
import {
  EnqueueJobParams,
  isPermanentFailure,
  NotificationJobRow,
  NotificationJobStatus,
  NotificationJobType,
  sanitizeErrorMessage,
} from './notification/queueTypes';
import { executeSingleJob } from './notification/queueJobExecutor';

export type { NotificationJobType, NotificationJobStatus, NotificationJobRow, EnqueueJobParams };

export class NotificationQueueService {
  private static workerInterval: NodeJS.Timeout | null = null;
  private static isProcessingBatch = false;
  private static tableEnsured = false;
  public static customQueryFn: typeof query | null = null;

  public static async runQuery<T extends any = any>(text: string, params?: any[]): Promise<any> {
    if (this.customQueryFn) {
      return this.customQueryFn(text, params);
    }
    return query(text, params);
  }

  public static sanitizeErrorMessage = sanitizeErrorMessage;
  public static isPermanentFailure = isPermanentFailure;

  public static async ensureTableExists(): Promise<void> {
    if (this.tableEnsured) return;
    try {
      await this.runQuery(`
        CREATE TABLE IF NOT EXISTS notification_outbox (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          registration_id UUID REFERENCES registrations(id) ON DELETE CASCADE,
          recipient_email VARCHAR(255) NOT NULL,
          recipient_name VARCHAR(255),
          job_type VARCHAR(50) NOT NULL,
          payload JSONB NOT NULL DEFAULT '{}'::jsonb,
          status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'retry')),
          attempts INT NOT NULL DEFAULT 0,
          max_attempts INT NOT NULL DEFAULT 5,
          next_run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_error TEXT,
          locked_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_notification_outbox_poll ON notification_outbox(status, next_run_at);
        CREATE INDEX IF NOT EXISTS idx_notification_outbox_reg_id ON notification_outbox(registration_id);
      `);
      this.tableEnsured = true;
    } catch (err: any) {
      console.warn('[NotificationQueue] Warning during table initialization check:', err?.message || err);
    }
  }

  public static async enqueueJob(
    dbClient: PoolClient | { query: typeof query },
    params: EnqueueJobParams
  ): Promise<NotificationJobRow> {
    await this.ensureTableExists();

    const {
      registrationId = null,
      recipientEmail,
      recipientName = null,
      jobType,
      payload,
      maxAttempts = 5,
    } = params;

    const cleanEmail = recipientEmail.toLowerCase().trim();

    const insertSql = `
      INSERT INTO notification_outbox (
        registration_id, recipient_email, recipient_name, job_type, payload,
        status, attempts, max_attempts, next_run_at
      ) VALUES ($1, $2, $3, $4, $5, 'pending', 0, $6, NOW())
      RETURNING *
    `;

    const res = await (dbClient as any).query(insertSql, [
      registrationId,
      cleanEmail,
      recipientName,
      jobType,
      JSON.stringify(payload),
      maxAttempts,
    ]);

    return res.rows[0];
  }

  public static triggerAsyncProcessing(): void {
    setImmediate(() => {
      this.processNextBatch().catch((err) => {
        console.warn('[NotificationQueue] Error in background trigger processing:', err?.message || err);
      });
    });
  }

  public static async processNextBatch(batchSize = 10): Promise<number> {
    if (this.isProcessingBatch) {
      return 0;
    }
    this.isProcessingBatch = true;

    try {
      await this.ensureTableExists();

      const claimQuery = `
        WITH claimable AS (
          SELECT id FROM notification_outbox
          WHERE status IN ('pending', 'retry')
            AND next_run_at <= NOW()
            AND (locked_at IS NULL OR locked_at < NOW() - INTERVAL '5 minutes')
          ORDER BY created_at ASC
          LIMIT $1
          FOR UPDATE SKIP LOCKED
        )
        UPDATE notification_outbox
        SET status = 'processing',
            locked_at = NOW(),
            updated_at = NOW()
        WHERE id IN (SELECT id FROM claimable)
        RETURNING *;
      `;

      const claimedRes = await this.runQuery<NotificationJobRow>(claimQuery, [batchSize]);
      const jobs = claimedRes.rows;

      if (!jobs || jobs.length === 0) {
        return 0;
      }

      for (const job of jobs) {
        await executeSingleJob(job, (text, params) => this.runQuery(text, params));
      }

      return jobs.length;
    } catch (err: any) {
      console.warn('[NotificationQueue] Error claiming or processing batch:', err?.message || err);
      return 0;
    } finally {
      this.isProcessingBatch = false;
    }
  }

  public static async recoverStaleJobs(): Promise<number> {
    try {
      await this.ensureTableExists();
      const res = await this.runQuery(
        `UPDATE notification_outbox
         SET status = 'pending',
             locked_at = NULL,
             updated_at = NOW()
         WHERE status = 'processing'
           AND (locked_at IS NULL OR locked_at < NOW() - INTERVAL '2 minutes')
         RETURNING id`
      );
      if (res.rowCount && res.rowCount > 0) {
        console.log(`[NotificationQueue] 🔄 Recovered ${res.rowCount} stale job(s) from previous server execution.`);
      }
      return res.rowCount || 0;
    } catch (err: any) {
      console.warn('[NotificationQueue] Warning during stale job recovery:', err?.message || err);
      return 0;
    }
  }

  public static startQueueWorker(intervalMs = 15000): void {
    if (this.workerInterval) return;
    if (process.env.NODE_ENV === 'test') return;

    console.log(`[NotificationQueue] 🚀 Background Email Queue Worker started (polling every ${intervalMs / 1000}s).`);

    this.recoverStaleJobs()
      .then(() => this.processNextBatch())
      .catch(() => {});

    this.workerInterval = setInterval(() => {
      this.processNextBatch().catch((err) => {
        console.warn('[NotificationQueue] Periodic queue processor error:', err?.message || err);
      });
    }, intervalMs);

    if (this.workerInterval.unref) {
      this.workerInterval.unref();
    }
  }

  public static stopQueueWorker(): void {
    if (this.workerInterval) {
      clearInterval(this.workerInterval);
      this.workerInterval = null;
      console.log('[NotificationQueue] 🛑 Background Email Queue Worker stopped.');
    }
  }
}
