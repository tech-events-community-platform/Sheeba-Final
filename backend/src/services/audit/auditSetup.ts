import { query } from '../../config/db';

const SENSITIVE_KEYS = [
  'password',
  'password_hash',
  'currentpassword',
  'newpassword',
  'confirmpassword',
  'token',
  'refreshtoken',
  'accesstoken',
  'secret',
  'authorization',
  'cookie',
  'credit_card',
  'card_number',
  'cvv',
  'pin',
  'chapakey',
  'apikey',
  'api_key',
  'private_key',
];

export function sanitizeAuditMetadata(metadata?: Record<string, any>): Record<string, any> {
  if (!metadata || typeof metadata !== 'object') return {};

  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(metadata)) {
    const lower = key.toLowerCase();
    if (SENSITIVE_KEYS.some((s) => lower.includes(s))) {
      clean[key] = '[REDACTED]';
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      clean[key] = sanitizeAuditMetadata(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export async function ensureAuditTableInitialized(): Promise<void> {
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS system_audit_logs (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          action VARCHAR(100) NOT NULL,
          category VARCHAR(50) NOT NULL,
          entity_type VARCHAR(50) NOT NULL,
          entity_id VARCHAR(255) NOT NULL,
          entity_title VARCHAR(255),
          performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
          performed_by_name VARCHAR(255),
          performed_by_email VARCHAR(255),
          performed_by_role VARCHAR(50),
          details TEXT,
          metadata JSONB DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_system_audit_logs_created_at ON system_audit_logs(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_system_audit_logs_category ON system_audit_logs(category);
      CREATE INDEX IF NOT EXISTS idx_system_audit_logs_action ON system_audit_logs(action);
      CREATE INDEX IF NOT EXISTS idx_system_audit_logs_entity ON system_audit_logs(entity_type, entity_id);
    `);

    await query(`
      INSERT INTO system_audit_logs (
          id, action, category, entity_type, entity_id, entity_title, performed_by, performed_by_name, performed_by_email, performed_by_role, details, metadata, created_at
      )
      SELECT 
          cml.id,
          CASE WHEN cml.action = 'takedown' THEN 'MODERATION_TAKEDOWN' ELSE 'MODERATION_RESTORE' END,
          'MODERATION',
          cml.content_type,
          cml.content_id::text,
          cml.content_title,
          cml.performed_by,
          u.full_name,
          u.email,
          u.role,
          cml.reason,
          cml.metadata,
          cml.created_at
      FROM content_moderation_logs cml
      LEFT JOIN users u ON cml.performed_by = u.id
      ON CONFLICT (id) DO NOTHING;
    `);

    await query(`
      INSERT INTO system_audit_logs (
          id, action, category, entity_type, entity_id, entity_title, performed_by, performed_by_name, performed_by_email, performed_by_role, details, metadata, created_at
      )
      SELECT 
          rbal.id,
          UPPER(rbal.action),
          'RECYCLE_BIN',
          rbal.entity_type,
          rbal.entity_id::text,
          rbal.entity_title,
          rbal.performed_by,
          u.full_name,
          u.email,
          u.role,
          COALESCE(rbal.metadata->>'reason', 'Recycle bin lifecycle operation'),
          rbal.metadata,
          rbal.created_at
      FROM recycle_bin_audit_logs rbal
      LEFT JOIN users u ON rbal.performed_by = u.id
      ON CONFLICT (id) DO NOTHING;
    `);
  } catch (err: any) {
    console.warn('[AuditService] initAuditTable warning:', err?.message || err);
  }
}
