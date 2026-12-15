process.env.NODE_ENV = 'test';

import assert from 'assert';
import http from 'http';
import app from '../app';
import { signAuthToken } from '../utils/jwt.util';

const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const TINY_JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const TINY_JPG = 'data:image/jpg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const TINY_WEBP = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
const TINY_PDF = 'data:application/pdf;base64,JVBERi0xLjQK';
const TINY_SVG = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjwvc3ZnPg==';
const TINY_TEXT = 'data:text/plain;base64,aGVsbG8=';

function requestUpload(
  port: number,
  body: unknown,
  token?: string
): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload).toString(),
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(
      { hostname: '127.0.0.1', port, path: '/api/upload/image', method: 'POST', headers },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode || 0, body: raw ? JSON.parse(raw) : null });
          } catch {
            resolve({ status: res.statusCode || 0, body: raw });
          }
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  async function check(name: string, fn: () => Promise<void> | void) {
    try {
      await fn();
      console.log(`  PASS: ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  FAIL: ${name} -> ${err?.message || err}`);
      failed++;
    }
  }

  console.log('====================================================');
  console.log('SHEEBA PHASE 4.1 LANDING ASSET UPLOAD SECURITY SUITE');
  console.log('====================================================\n');

  const originalFetch = globalThis.fetch;
  const originalCloudName = process.env.CLOUD_NAME;
  const originalPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  process.env.CLOUD_NAME = process.env.CLOUD_NAME || 'test_cloud';
  process.env.CLOUDINARY_UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || 'test_preset';
  globalThis.fetch = (async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      secure_url: 'https://res.cloudinary.com/test_cloud/image/upload/v1/sheeba_landing_assets/asset.webp',
    }),
  })) as unknown as typeof fetch;

  const adminToken = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000001',
    email: 'admin@sheeba.test',
    fullName: 'Admin User',
    role: 'admin',
  });
  const attendeeToken = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000002',
    email: 'attendee@sheeba.test',
    fullName: 'Attendee User',
    role: 'attendee',
  });
  const organizerToken = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000003',
    email: 'organizer@sheeba.test',
    fullName: 'Organizer User',
    role: 'organizer',
  });
  const sponsorToken = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000004',
    email: 'sponsor@sheeba.test',
    fullName: 'Sponsor User',
    role: 'sponsor',
  });
  const exhibitorToken = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000005',
    email: 'exhibitor@sheeba.test',
    fullName: 'Exhibitor User',
    role: 'exhibitor',
  });

  const server = app.listen(0);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 5097;

  try {
    await check('Admin can upload supported image formats (jpeg, jpg, png, webp) to sheeba_landing_assets', async () => {
      for (const sample of [TINY_JPEG, TINY_JPG, TINY_PNG, TINY_WEBP]) {
        const res = await requestUpload(
          port,
          { file: sample, folder: 'sheeba_landing_assets' },
          adminToken
        );
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.success, true);
        assert(typeof res.body.data?.secureUrl === 'string' && res.body.data.secureUrl.startsWith('https://'));
      }
    });

    await check('Unauthenticated users receive 401 when uploading to sheeba_landing_assets', async () => {
      const res = await requestUpload(port, { file: TINY_PNG, folder: 'sheeba_landing_assets' });
      assert.strictEqual(res.status, 401);
      assert.strictEqual(res.body.success, false);
    });

    await check('Non-admin users receive 403 when uploading to sheeba_landing_assets', async () => {
      for (const token of [attendeeToken, organizerToken, sponsorToken, exhibitorToken]) {
        const res = await requestUpload(
          port,
          { file: TINY_PNG, folder: 'sheeba_landing_assets' },
          token
        );
        assert.strictEqual(res.status, 403);
        assert.strictEqual(res.body.success, false);
      }
    });

    await check('PDF uploads to sheeba_landing_assets are rejected with 400', async () => {
      const res = await requestUpload(
        port,
        { file: TINY_PDF, folder: 'sheeba_landing_assets' },
        adminToken
      );
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
      assert(String(res.body.error).includes('PNG, JPG, and WebP'));
    });

    await check('Unsupported MIME types (svg, text/plain) are rejected for sheeba_landing_assets', async () => {
      for (const sample of [TINY_SVG, TINY_TEXT]) {
        const res = await requestUpload(
          port,
          { file: sample, folder: 'sheeba_landing_assets' },
          adminToken
        );
        assert.strictEqual(res.status, 400);
        assert.strictEqual(res.body.success, false);
      }
    });

    await check('Existing upload folders preserve authorization and MIME behavior', async () => {
      // Public logo folders remain accessible without authentication for PNG, and still reject PDFs
      const publicOrgLogo = await requestUpload(port, { file: TINY_PNG, folder: 'sheeba_organization_logos' });
      assert.strictEqual(publicOrgLogo.status, 200);

      const publicOrgLogoPdf = await requestUpload(port, { file: TINY_PDF, folder: 'sheeba_organization_logos' });
      assert.strictEqual(publicOrgLogoPdf.status, 400);

      // Event posters allow authenticated non-admins and still permit PDFs
      const orgPosterImg = await requestUpload(
        port,
        { file: TINY_PNG, folder: 'sheeba_event_posters' },
        organizerToken
      );
      assert.strictEqual(orgPosterImg.status, 200);

      const orgPosterPdf = await requestUpload(
        port,
        { file: TINY_PDF, folder: 'sheeba_event_posters' },
        organizerToken
      );
      assert.strictEqual(orgPosterPdf.status, 200);

      // Receipts require authentication but remain open to authenticated non-admins
      const unauthReceipt = await requestUpload(port, { file: TINY_PNG, folder: 'sheeba_receipts' });
      assert.strictEqual(unauthReceipt.status, 401);

      const attendeeReceipt = await requestUpload(
        port,
        { file: TINY_PNG, folder: 'sheeba_receipts' },
        attendeeToken
      );
      assert.strictEqual(attendeeReceipt.status, 200);
    });

    await check('Existing file-size restriction (> 7MB base64 payload) remains enforced', async () => {
      const oversizedPayload = 'data:image/png;base64,' + 'A'.repeat(7 * 1024 * 1024 + 100);
      const res = await requestUpload(
        port,
        { file: oversizedPayload, folder: 'sheeba_landing_assets' },
        adminToken
      );
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
      assert(String(res.body.error).includes('5MB'));
    });

    await check('Landing asset upload surfaces Cloudinary errors instead of returning a data:image fallback', async () => {
      const prevFetch = globalThis.fetch;
      try {
        globalThis.fetch = (async () => ({
          ok: false,
          status: 401,
          json: async () => ({ error: { message: 'Invalid Signature' } }),
        })) as unknown as typeof fetch;

        const res = await requestUpload(
          port,
          { file: TINY_PNG, folder: 'sheeba_landing_assets' },
          adminToken
        );
        assert.strictEqual(res.status, 400);
        assert.strictEqual(res.body.success, false);
        assert(String(res.body.error).includes('Invalid Signature'));
      } finally {
        globalThis.fetch = prevFetch;
      }
    });
  } finally {
    server.close();
    globalThis.fetch = originalFetch;
    if (originalCloudName === undefined) delete process.env.CLOUD_NAME;
    else process.env.CLOUD_NAME = originalCloudName;
    if (originalPreset === undefined) delete process.env.CLOUDINARY_UPLOAD_PRESET;
    else process.env.CLOUDINARY_UPLOAD_PRESET = originalPreset;
  }

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal error running landing upload tests:', err);
  process.exit(1);
});
