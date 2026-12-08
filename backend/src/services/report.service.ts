import { getEventReport } from './report/reportBuilder';
import {
  exportEventReportCsv,
  resetEventReport,
  updateEventReport,
} from './report/reportExportAndMutations';

export class ReportService {
  static getEventReport = getEventReport;
  static exportEventReportCsv = exportEventReportCsv;
  static updateEventReport = updateEventReport;
  static resetEventReport = resetEventReport;
}
