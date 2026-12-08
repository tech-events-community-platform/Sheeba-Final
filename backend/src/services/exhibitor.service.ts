import { ensureExhibitorSchema, mapVendorRow } from './exhibitor/exhibitorHelpers';
import { getExhibitorCall, upsertExhibitorCall } from './exhibitor/exhibitorCall.service';
import { getEventVendors, addManualVendor, deleteVendor } from './exhibitor/vendorManagement.service';
import { updateVendor } from './exhibitor/vendorUpdate.service';
import { getPublicEventExhibitors, exploreOpenCalls } from './exhibitor/exhibitorPublic.service';
import { applyForBooth } from './exhibitor/boothApplication.service';
import { getMyBooths } from './exhibitor/boothPortal.service';
import { payForBooth } from './exhibitor/boothPayment.service';
import { getBoothVisitors, addBoothVisitor, deleteBoothVisitor } from './exhibitor/boothVisitors.service';
import {
  validateReceiptUrl,
  submitBoothReceipt,
  getBoothReceiptHistory,
  getVendorReceiptHistory,
} from './exhibitor/boothReceipt.service';
import { verifyBoothReceipt, rejectBoothReceipt } from './exhibitor/boothReceiptReview.service';

export class ExhibitorService {
  static ensureSchema = ensureExhibitorSchema;
  static mapVendorRow = mapVendorRow;
  static getExhibitorCall = getExhibitorCall;
  static upsertExhibitorCall = upsertExhibitorCall;
  static getEventVendors = getEventVendors;
  static addManualVendor = addManualVendor;
  static updateVendor = updateVendor;
  static deleteVendor = deleteVendor;
  static getPublicEventExhibitors = getPublicEventExhibitors;
  static exploreOpenCalls = exploreOpenCalls;
  static applyForBooth = applyForBooth;
  static getMyBooths = getMyBooths;
  static payForBooth = payForBooth;
  static getBoothVisitors = getBoothVisitors;
  static addBoothVisitor = addBoothVisitor;
  static deleteBoothVisitor = deleteBoothVisitor;
  static validateReceiptUrl = validateReceiptUrl;
  static submitBoothReceipt = submitBoothReceipt;
  static getBoothReceiptHistory = getBoothReceiptHistory;
  static getVendorReceiptHistory = getVendorReceiptHistory;
  static verifyBoothReceipt = verifyBoothReceipt;
  static rejectBoothReceipt = rejectBoothReceipt;
}
