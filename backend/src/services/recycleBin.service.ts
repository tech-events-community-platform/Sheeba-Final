import {
  computeRetention,
  getAuditLogs,
  recordAuditLog,
  RecycleBinEntityType,
  RecycleBinItem,
  RecycleBinStats,
  RETENTION_DAYS,
} from './recycleBin/recycleBinTypes';
import * as queries from './recycleBin/recycleBinQueries.service';
import * as restore from './recycleBin/recycleBinRestore.service';
import { hardDeleteUserRow } from './recycleBin/permanentDeleteCore';
import * as purge from './recycleBin/recycleBinPurge.service';

export type { RecycleBinEntityType, RecycleBinItem, RecycleBinStats };

export class RecycleBinService {
  public static RETENTION_DAYS = RETENTION_DAYS;

  static recordAuditLog = recordAuditLog;
  static computeRetention = computeRetention;
  static getRecycleBinItems = queries.getRecycleBinItems;
  static getStats = queries.getStats;
  static restoreItem = restore.restoreItem;
  static permanentlyDeleteItem = purge.permanentlyDeleteItem;
  static hardDeleteUserRow = hardDeleteUserRow;
  static purgeExpiredItems = purge.purgeExpiredItems;
  static getAuditLogs = getAuditLogs;
}
