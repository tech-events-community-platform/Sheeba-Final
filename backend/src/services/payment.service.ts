import { extractReceiptDetails } from './payment/receiptExtractor';
import { paymentTestMocks, verifyScreenshotViaLinksEt, verifyViaLinksEt } from './payment/linksEtClient';
import { verifyPayment, VerifyPaymentResult } from './payment/paymentVerification.service';

export type { VerifyPaymentResult };

export class PaymentService {
  public static get testMockVerifier() {
    return paymentTestMocks.testMockVerifier;
  }
  public static set testMockVerifier(fn: ((params: any) => Promise<any>) | null) {
    paymentTestMocks.testMockVerifier = fn;
  }

  public static get testMockScreenshotVerifier() {
    return paymentTestMocks.testMockScreenshotVerifier;
  }
  public static set testMockScreenshotVerifier(fn: ((params: any) => Promise<any>) | null) {
    paymentTestMocks.testMockScreenshotVerifier = fn;
  }

  public static extractReceiptDetails = extractReceiptDetails;
  public static verifyViaLinksEt = verifyViaLinksEt;
  public static verifyScreenshotViaLinksEt = verifyScreenshotViaLinksEt;
  public static verifyPayment = verifyPayment;
}
