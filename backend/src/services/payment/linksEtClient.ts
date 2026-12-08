import dotenv from 'dotenv';
import path from 'path';

const BASE_URL = 'https://links.et';

export const paymentTestMocks: {
  testMockVerifier: ((params: any) => Promise<any>) | null;
  testMockScreenshotVerifier: ((params: any) => Promise<any>) | null;
} = {
  testMockVerifier: null,
  testMockScreenshotVerifier: null,
};

function getApiKey(): string {
  let key = (process.env.LINKS_ET_API_KEY || process.env.PAYMENT_VERIFICATION_API_KEY || '').trim();

  if (!key) {
    try {
      dotenv.config({ override: true });
      key = (process.env.LINKS_ET_API_KEY || process.env.PAYMENT_VERIFICATION_API_KEY || '').trim();
    } catch {}
  }

  if (!key) {
    try {
      dotenv.config({ path: path.resolve(process.cwd(), '.env'), override: true });
      key = (process.env.LINKS_ET_API_KEY || process.env.PAYMENT_VERIFICATION_API_KEY || '').trim();
    } catch {}
  }

  return key;
}

export async function verifyViaLinksEt(params: {
  reference?: string;
  url?: string;
  paymentMethod?: string;
  waitMs?: number;
}): Promise<{ ok: boolean; providerKey?: string; receipt?: any; error?: any; httpStatus?: number }> {
  if (process.env.NODE_ENV === 'test') {
    if (paymentTestMocks.testMockVerifier) {
      return paymentTestMocks.testMockVerifier(params);
    }
    return {
      ok: true,
      httpStatus: 200,
      providerKey: params.paymentMethod || 'cbe',
      receipt: {
        reference: params.reference || `TX_TEST_${Date.now()}`,
        status: 'COMPLETED',
        amount: 250,
        currency: 'ETB',
        creditedAccount: '100098765432',
        paidAt: new Date().toISOString(),
      },
    };
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Links.et API key is not configured in backend environment (LINKS_ET_API_KEY).');
  }

  const { reference, url, paymentMethod, waitMs = 15000 } = params;

  let payload: Record<string, any>;
  if (url && url.startsWith('http')) {
    payload = { url, waitMs };
  } else if (reference) {
    const cleanRef = reference.trim();
    const pMethod = (paymentMethod || '').toLowerCase();
    payload = pMethod.includes('telebirr') || !cleanRef.startsWith('http')
      ? { reference: cleanRef, waitMs }
      : { url: cleanRef, waitMs };
  } else {
    throw new Error('Please provide a transaction reference or receipt URL.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), waitMs + 5000);

  try {
    const response = await fetch(`${BASE_URL}/api/verify`, {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        httpStatus: response.status,
        error: data?.error || { message: `Verification failed with HTTP ${response.status}` },
      };
    }

    return { ok: true, httpStatus: response.status, providerKey: data.providerKey, receipt: data.receipt };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      const timeoutErr: any = new Error('The bank verification service timed out waiting for upstream bank confirmation. Please try again.');
      timeoutErr.statusCode = 504;
      timeoutErr.code = 'PROVIDER_TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export async function verifyScreenshotViaLinksEt(params: {
  imageBase64: string;
  waitMs?: number;
}): Promise<{ ok: boolean; providerKey?: string; receipt?: any; error?: any; httpStatus?: number; reason?: string }> {
  if (process.env.NODE_ENV === 'test') {
    if (paymentTestMocks.testMockScreenshotVerifier) {
      return paymentTestMocks.testMockScreenshotVerifier(params);
    }
    return {
      ok: true,
      httpStatus: 200,
      providerKey: 'cbe',
      receipt: {
        reference: `TX_SCREENSHOT_TEST_${Date.now()}`,
        status: 'COMPLETED',
        amount: 250,
        currency: 'ETB',
        creditedAccount: '100098765432',
        paidAt: new Date().toISOString(),
      },
    };
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Links.et API key is not configured in backend environment (LINKS_ET_API_KEY).');
  }

  let rawBase64 = params.imageBase64.trim();
  if (rawBase64.startsWith('data:')) {
    const commaIdx = rawBase64.indexOf(',');
    if (commaIdx !== -1) {
      rawBase64 = rawBase64.substring(commaIdx + 1);
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), (params.waitMs || 25000) + 5000);

  try {
    const response = await fetch(`${BASE_URL}/api/verify-image`, {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({ imageBase64: rawBase64 }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.ok) {
      return {
        ok: false,
        httpStatus: response.status,
        error: data?.error || { message: `Screenshot verification failed with HTTP ${response.status}` },
      };
    }

    const upstream = data.upstream;
    if (!upstream || !upstream.attempted) {
      const reason = upstream?.reason || 'unsupported_screenshot';
      let humanReason = 'Could not verify payment upstream from the screenshot alone.';
      if (reason === 'provider_needs_full_url') {
        humanReason = 'This bank receipt requires the full receipt URL or reference code to verify upstream. Please enter the transaction reference or URL.';
      } else if (reason === 'no_reference') {
        humanReason = 'No clear transaction reference number was legible on this receipt image. Please enter your transaction reference number.';
      } else if (reason === 'unsupported_provider') {
        humanReason = 'The screenshot does not match a supported Ethiopian bank receipt format. Please enter your transaction reference number.';
      }
      return { ok: false, httpStatus: 422, reason, error: { message: humanReason, code: reason } };
    }

    if (!upstream.result?.ok || !upstream.result?.receipt) {
      return {
        ok: false,
        httpStatus: 400,
        error: upstream.result?.error || { message: 'Bank upstream verification failed for this receipt.' },
      };
    }

    return {
      ok: true,
      providerKey: upstream.result.providerKey || data.detected?.provider,
      receipt: upstream.result.receipt,
    };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      const timeoutErr: any = new Error('Screenshot verification timed out. Please try entering the transaction reference directly.');
      timeoutErr.statusCode = 504;
      timeoutErr.code = 'PROVIDER_TIMEOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
