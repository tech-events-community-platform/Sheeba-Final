export interface ExtractedReceiptDetails {
  amount: number;
  currency: string;
  transactionId: string;
  status: string;
  receiverAccount?: string | null;
  receiverName?: string | null;
  payerName?: string | null;
  paymentDate?: string | null;
}

function parseAmount(rawAmt: any): number {
  if (typeof rawAmt === 'number') return rawAmt;
  return parseFloat(String(rawAmt || '0').replace(/[^0-9.]/g, '')) || 0;
}

export function extractReceiptDetails(rawInput: any, providerKey?: string): ExtractedReceiptDetails {
  if (!rawInput || typeof rawInput !== 'object') {
    throw new Error('Invalid or empty provider receipt structure received from Links.et.');
  }

  const receipt = rawInput.receipt && typeof rawInput.receipt === 'object' ? rawInput.receipt : rawInput;
  const source = receipt.source || rawInput.source || '';
  const rawStatus = rawInput.status || receipt.transactionStatus || receipt.status || 'COMPLETED';

  let amount = 0;
  let currency = 'ETB';
  let transactionId = '';
  const status = String(rawStatus).toUpperCase();
  let receiverAccount: string | null = null;
  let receiverName: string | null = null;
  let payerName: string | null = null;
  let paymentDate: string | null = null;

  if (source === 'telebirr-html' || providerKey === 'telebirr') {
    amount = parseAmount(receipt.settledAmount || receipt.totalPaidAmount || receipt.amount || rawInput.amount);
    currency = 'ETB';
    transactionId = receipt.receiptNo || receipt.reference || rawInput.reference || '';
    receiverAccount = receipt.creditedPartyAccountNo || receipt.receiverAccount || null;
    receiverName = receipt.creditedPartyName || receipt.receiverName || null;
    payerName = receipt.payerName || null;
    paymentDate = receipt.paymentDate || null;
  } else if (source === 'cbe-pdf' || source === 'cbebirr-pdf' || providerKey === 'cbe') {
    amount = parseAmount(receipt.transferredAmount ?? receipt.totalAmount ?? receipt.amount ?? rawInput.amount);
    currency = receipt.currency || rawInput.currency || 'ETB';
    transactionId = receipt.reference || rawInput.reference || receipt.vatReceiptNo || '';
    receiverAccount = receipt.receiverAccount || receipt.creditedAccount || null;
    receiverName = receipt.receiverName || null;
    payerName = receipt.payerName || null;
    paymentDate = receipt.paymentDate || null;
  } else if (source === 'mb-json') {
    amount = parseAmount(receipt.transferredAmount ?? receipt.creditAmount ?? receipt.amount ?? rawInput.amount);
    currency = receipt.currency || rawInput.currency || 'ETB';
    transactionId = receipt.reference || rawInput.reference || receipt.vatReceiptNo || '';
    receiverAccount = receipt.receiverAccount || null;
    receiverName = receipt.receiverName || null;
    payerName = receipt.payerName || null;
    paymentDate = receipt.paymentDate || null;
  } else if (source === 'awash-html' || providerKey === 'awash' || providerKey === 'awashbank') {
    const tx = receipt.transaction || {};
    amount = parseAmount(tx.amount || receipt.amount || rawInput.amount);
    currency = 'ETB';
    transactionId = tx.transactionId || tx.reference || receipt.reference || rawInput.reference || '';
    receiverAccount = tx.beneficiaryAccount || receipt.receiverAccount || null;
    receiverName = tx.beneficiaryName || receipt.receiverName || null;
    payerName = tx.senderName || receipt.payerName || null;
    paymentDate = tx.transactionTime || receipt.paymentDate || null;
  } else if (source === 'boa-json' || providerKey === 'boa') {
    amount = parseAmount(receipt.transferredAmount ?? receipt.totalAmount ?? receipt.amount ?? rawInput.amount);
    currency = receipt.currency || rawInput.currency || 'ETB';
    transactionId = receipt.transactionReference || receipt.paymentReference || receipt.reference || rawInput.reference || '';
    receiverAccount = receipt.receiverAccount || null;
    receiverName = receipt.receiverName || null;
    payerName = receipt.payerName || null;
    paymentDate = receipt.transactionDate || null;
  } else if (source === 'zemen-pdf' || providerKey === 'zemen') {
    amount = parseAmount(receipt.settledAmount ?? receipt.totalAmountPaid ?? receipt.amount ?? rawInput.amount);
    currency = receipt.currency || rawInput.currency || 'ETB';
    transactionId = receipt.reference || rawInput.reference || receipt.invoiceNo || '';
    receiverAccount = receipt.recipientAccount || null;
    receiverName = receipt.recipientName || null;
    payerName = receipt.payerName || null;
    paymentDate = receipt.date || null;
  } else {
    amount = parseAmount(
      receipt.transferredAmount ?? receipt.settledAmount ?? receipt.amount ?? receipt.totalAmount ?? rawInput.amount
    );
    currency = receipt.currency || rawInput.currency || 'ETB';
    transactionId =
      receipt.reference || rawInput.reference || receipt.transactionReference ||
      receipt.receiptNo || receipt.transactionId || rawInput.transactionId || rawInput.id || '';
    receiverAccount =
      receipt.receiverAccount || receipt.recipientAccount || receipt.beneficiaryAccount ||
      receipt.creditedPartyAccountNo || receipt.creditedAccount || null;
    receiverName =
      receipt.receiverName || receipt.recipientName || receipt.beneficiaryName ||
      receipt.creditedPartyName || null;
    payerName = receipt.payerName || receipt.senderName || null;
    paymentDate = receipt.paymentDate || receipt.date || null;
  }

  currency = String(currency).toUpperCase() === 'BIRR' ? 'ETB' : String(currency).toUpperCase();

  return {
    amount,
    currency,
    transactionId,
    status,
    receiverAccount,
    receiverName,
    payerName,
    paymentDate,
  };
}
