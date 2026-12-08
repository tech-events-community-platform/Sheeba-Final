import { exhibitorOrganizerHandlers } from './exhibitor/organizer.controller';
import { exhibitorVendorHandlers } from './exhibitor/vendor.controller';

export class ExhibitorController {
  static getExhibitorCall = exhibitorOrganizerHandlers.getExhibitorCall;
  static upsertExhibitorCall = exhibitorOrganizerHandlers.upsertExhibitorCall;
  static getEventVendors = exhibitorOrganizerHandlers.getEventVendors;
  static addManualVendor = exhibitorOrganizerHandlers.addManualVendor;
  static updateVendor = exhibitorOrganizerHandlers.updateVendor;
  static deleteVendor = exhibitorOrganizerHandlers.deleteVendor;
  static getVendorReceiptHistory = exhibitorOrganizerHandlers.getVendorReceiptHistory;
  static verifyBoothReceipt = exhibitorOrganizerHandlers.verifyBoothReceipt;
  static rejectBoothReceipt = exhibitorOrganizerHandlers.rejectBoothReceipt;

  static getPublicEventExhibitors = exhibitorVendorHandlers.getPublicEventExhibitors;
  static exploreOpenCalls = exhibitorVendorHandlers.exploreOpenCalls;
  static applyForBooth = exhibitorVendorHandlers.applyForBooth;
  static getMyBooths = exhibitorVendorHandlers.getMyBooths;
  static payForBooth = exhibitorVendorHandlers.payForBooth;
  static getBoothVisitors = exhibitorVendorHandlers.getBoothVisitors;
  static addBoothVisitor = exhibitorVendorHandlers.addBoothVisitor;
  static deleteBoothVisitor = exhibitorVendorHandlers.deleteBoothVisitor;
  static submitBoothReceipt = exhibitorVendorHandlers.submitBoothReceipt;
  static getBoothReceiptHistory = exhibitorVendorHandlers.getBoothReceiptHistory;
}
