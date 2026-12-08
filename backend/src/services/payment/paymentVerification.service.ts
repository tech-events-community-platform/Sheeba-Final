import { query } from '../../config/db';
import { PaymentDestination } from '../../types';
import { extractReceiptDetails } from './receiptExtractor';
import { verifyScreenshotViaLinksEt, verifyViaLinksEt } from './linksEtClient';

export interface VerifyPaymentResult {
  verified: boolean;
  transactionId: string;
  amount: number;
  currency: string;
  provider: string;
  receiverAccount?: string | null;
  receiverName?: string | null;
  payerName?: string | null;
  paymentDate?: string | null;
  rawReceipt?: any;
  error?: string;
  code?: string;
}

export async function verifyPayment(params: {
  event: {
    id: string;
    title: string;
    ticketPrice: number;
    currency?: string;
    paymentMethods?: PaymentDestination[];
  };
  expectedAmount?: number;
  paymentReference?: string;
  paymentMethod?: string;
  screenshotUrl?: string;
  screenshotBase64?: string;
}): Promise<VerifyPaymentResult> {
  const { event, paymentReference, paymentMethod, screenshotBase64 } = params;

  const expectedAmount = Number(params.expectedAmount ?? event.ticketPrice);
  if (isNaN(expectedAmount) || expectedAmount <= 0) {
    throw new Error('Payment amount must be greater than 0.');
  }

  let verifyResponse: { ok: boolean; providerKey?: string; receipt?: any; error?: any; httpStatus?: number; reason?: string };

  if (paymentReference && paymentReference.trim().length > 0) {
    verifyResponse = await verifyViaLinksEt({
      reference: paymentReference.trim(),
      paymentMethod,
    });
  } else if (screenshotBase64 && screenshotBase64.trim().length > 0) {
    verifyResponse = await verifyScreenshotViaLinksEt({
      imageBase64: screenshotBase64,
    });
  } else {
    const err: any = new Error('Please provide either a valid transaction reference or a verifiable receipt screenshot.');
    err.statusCode = 400;
    err.code = 'PAYMENT_EVIDENCE_REQUIRED';
    throw err;
  }

  if (!verifyResponse.ok || !verifyResponse.receipt) {
    const errMsg =
      verifyResponse.error?.message ||
      verifyResponse.error?.code ||
      'Payment could not be verified with the issuing bank or wallet.';
    const err: any = new Error(errMsg);
    err.statusCode = verifyResponse.httpStatus === 422 ? 422 : 400;
    err.code = verifyResponse.reason || 'PAYMENT_VERIFICATION_FAILED';
    throw err;
  }

  const details = extractReceiptDetails(verifyResponse.receipt, verifyResponse.providerKey);

  const validStatuses = ['COMPLETED', 'SUCCESS', 'SETTLED', 'PAID', 'TRANSFERRED'];
  if (!validStatuses.includes(details.status)) {
    const err: any = new Error(`Transaction is not completed (current status: ${details.status}). Only completed payments qualify for registration.`);
    err.statusCode = 400;
    err.code = 'TRANSACTION_NOT_COMPLETED';
    throw err;
  }

  if (details.amount < expectedAmount) {
    const err: any = new Error(
      `Underpayment detected: Insufficient payment amount. The ticket price is ${expectedAmount} ETB, but the verified transaction was only for ${details.amount} ETB.`
    );
    err.statusCode = 422;
    err.code = 'INSUFFICIENT_AMOUNT';
    throw err;
  }

  const normalizedCurrency = details.currency.toUpperCase();
  if (normalizedCurrency !== 'ETB' && normalizedCurrency !== 'BIRR') {
    const err: any = new Error(`Currency mismatch: Invalid transaction currency ${details.currency}. Expected Ethiopian Birr (ETB).`);
    err.statusCode = 422;
    err.code = 'INVALID_CURRENCY';
    throw err;
  }

  const resolvedTxId = details.transactionId || paymentReference || '';
  if (!resolvedTxId) {
    const err: any = new Error('Could not resolve authoritative transaction ID from the provider receipt.');
    err.statusCode = 400;
    err.code = 'MISSING_TRANSACTION_ID';
    throw err;
  }

  const configuredDestinations = event.paymentMethods || [];
  if (configuredDestinations.length > 0 && details.receiverAccount) {
    const cleanReceiver = details.receiverAccount.replace(/[^0-9a-zA-Z]/g, '').toLowerCase();

    const isAccountMatched = configuredDestinations.some((dest) => {
      const cleanDest = (dest.accountNumber || '').replace(/[^0-9a-zA-Z]/g, '').toLowerCase();
      if (!cleanDest) return false;
      if (cleanReceiver === cleanDest) return true;
      if (cleanReceiver.includes('*')) {
        const parts = cleanReceiver.split('*').filter(Boolean);
        if (parts.length > 0) {
          return parts.every((p) => cleanDest.includes(p));
        }
      }
      return false;
    });

    if (!isAccountMatched) {
      const isReceiverMaskedCompletely = /^[*]+$/.test(cleanReceiver);
      if (!isReceiverMaskedCompletely) {
        const err: any = new Error(
          `Recipient mismatch: Transaction was sent to an unauthorized recipient account (${details.receiverAccount}) which does not match any configured organizer destination.`
        );
        err.statusCode = 422;
        err.code = 'RECIPIENT_MISMATCH';
        throw err;
      }
    }
  }

  const existingPayment = await query(
    'SELECT id, event_id FROM payments WHERE transaction_id = $1 LIMIT 1',
    [resolvedTxId]
  );

  if (existingPayment.rowCount && existingPayment.rowCount > 0) {
    const err: any = new Error(
      `Transaction ${resolvedTxId} has already been used for an existing ticket registration. Transactions cannot be reused.`
    );
    err.statusCode = 409;
    err.code = 'TRANSACTION_ALREADY_USED';
    throw err;
  }

  const existingReg = await query(
    'SELECT id FROM registrations WHERE payment_reference = $1 LIMIT 1',
    [resolvedTxId]
  );

  if (existingReg.rowCount && existingReg.rowCount > 0) {
    const err: any = new Error(
      `Transaction ${resolvedTxId} has already been registered in the system. Duplicate submissions are not allowed.`
    );
    err.statusCode = 409;
    err.code = 'TRANSACTION_ALREADY_USED';
    throw err;
  }

  return {
    verified: true,
    transactionId: resolvedTxId,
    amount: details.amount,
    currency: details.currency,
    provider: verifyResponse.providerKey || paymentMethod || 'bank',
    receiverAccount: details.receiverAccount,
    receiverName: details.receiverName,
    payerName: details.payerName,
    paymentDate: details.paymentDate,
    rawReceipt: verifyResponse.receipt,
  };
}
