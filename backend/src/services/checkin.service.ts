import { lookupAttendee, searchAttendees } from './checkin/checkinLookup.service';
import { getTicketVerification } from './checkin/publicTicketVerify.service';
import { verifyTicketForScanner } from './checkin/scannerTicketVerify.service';
import { markAttended, undoCheckIn, approveCheckIn } from './checkin/checkinActions.service';
import { addManualAttendee } from './checkin/manualAttendee.service';
import { resendManualNotification } from './checkin/manualNotification.service';

export class CheckinService {
  static lookupAttendee = lookupAttendee;
  static searchAttendees = searchAttendees;
  static getTicketVerification = getTicketVerification;
  static verifyTicketForScanner = verifyTicketForScanner;
  static markAttended = markAttended;
  static undoCheckIn = undoCheckIn;
  static approveCheckIn = approveCheckIn;
  static addManualAttendee = addManualAttendee;
  static resendManualNotification = resendManualNotification;
}
