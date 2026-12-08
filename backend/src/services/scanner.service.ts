import {
  ScannerSummary,
  assignScanners,
  removeScanner,
  toggleScanners,
  getEventScanners,
} from './scanner/scannerAdmin.service';
import {
  AssignedEventSummary,
  assertScannerOrOrganizerAccess,
  hasActiveScannerAssignments,
  getMyAssignedEvents,
  getScannerEventAttendance,
} from './scanner/scannerPortal.service';

export type { ScannerSummary, AssignedEventSummary };

export class ScannerService {
  static assertScannerOrOrganizerAccess = assertScannerOrOrganizerAccess;
  static hasActiveScannerAssignments = hasActiveScannerAssignments;
  static assignScanners = assignScanners;
  static removeScanner = removeScanner;
  static toggleScanners = toggleScanners;
  static getEventScanners = getEventScanners;
  static getMyAssignedEvents = getMyAssignedEvents;
  static getScannerEventAttendance = getScannerEventAttendance;
}
