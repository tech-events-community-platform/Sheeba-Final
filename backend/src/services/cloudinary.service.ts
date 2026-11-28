import crypto from 'crypto';

interface CloudinaryConfig {
  apiKey: string;
  apiSecret: string;
  cloudName: string;
  uploadPreset: string;
}

function parseCloudinaryConfig(urlStr?: string): CloudinaryConfig {
  const url = (urlStr || process.env.CLOUDINARY_URL || '').trim();
  const match = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (match) {
    return {
      apiKey: match[1],
      apiSecret: match[2],
      cloudName: match[3],
      uploadPreset: (process.env.CLOUDINARY_UPLOAD_PRESET || '').trim(),
    };
  }
  return {
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
    cloudName: (process.env.CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    uploadPreset: (process.env.CLOUDINARY_UPLOAD_PRESET || '').trim(),
  };
}

export class CloudinaryService {
  static async uploadImage(fileData: string, folder = 'sheeba_event_posters'): Promise<string> {
    if (!fileData || typeof fileData !== 'string') {
      throw new Error('Invalid or missing image file data.');
    }

    // Require base64 Data URLs to prevent arbitrary URL proxying / SSRF
    if (!fileData.startsWith('data:')) {
      throw new Error('Invalid upload payload. Expected a base64 data URL.');
    }

    const match = fileData.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
    if (!match) {
      throw new Error('Invalid base64 data URL format.');
    }

    const mimeType = match[1].toLowerCase();
    const isLogo = folder.toLowerCase().includes('logo');
    const allowed = isLogo
      ? ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
      : ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf'];
    if (!allowed.includes(mimeType)) {
      throw new Error(
        isLogo
          ? 'Unsupported format. Allowed formats for logos are PNG, JPG, and WebP.'
          : 'Unsupported format. Allowed formats are JPEG, PNG, WebP, and PDF.'
      );
    }

    if (fileData.length > 7 * 1024 * 1024) {
      throw new Error('Image exceeds maximum allowable file size (5MB).');
    }

    const { apiKey, apiSecret, cloudName, uploadPreset } = parseCloudinaryConfig();
    if (!cloudName) {
      if (fileData.startsWith('data:image/') && process.env.NODE_ENV !== 'production') {
        return fileData;
      }
      throw new Error('Cloudinary is not configured. Set CLOUDINARY_URL or CLOUD_NAME.');
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    // Attempt 1: Unsigned upload presets (if configured)
    const presetsToTry = Array.from(
      new Set([uploadPreset, 'ml_default', 'unsigned', 'sheeba_event_posters', 'sheeba_unsigned'].filter(Boolean))
    );
    for (const preset of presetsToTry) {
      try {
        const formData = new FormData();
        formData.append('file', fileData);
        formData.append('upload_preset', preset);

        const response = await fetch(endpoint, { method: 'POST', body: formData });
        const data = await response.json().catch(() => null);

        if (response.ok && data?.secure_url) {
          return data.secure_url;
        }
      } catch {
        // Try next
      }
    }

    if (apiKey && apiSecret) {
      // Attempt 2: Signed upload using API Key & Secret
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
        const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

        const formData = new FormData();
        formData.append('file', fileData);
        formData.append('api_key', apiKey);
        formData.append('timestamp', String(timestamp));
        formData.append('folder', folder);
        formData.append('signature', signature);

        const response = await fetch(endpoint, { method: 'POST', body: formData });
        const data = await response.json().catch(() => null);

        if (response.ok && data?.secure_url) {
          return data.secure_url;
        }
      } catch {
        // Try next
      }

      // Attempt 3: Signed upload without folder parameter (some API keys only permit root creation)
      try {
        const timestamp = Math.floor(Date.now() / 1000);
        const stringToSign = `timestamp=${timestamp}${apiSecret}`;
        const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

        const formData = new FormData();
        formData.append('file', fileData);
        formData.append('api_key', apiKey);
        formData.append('timestamp', String(timestamp));
        formData.append('signature', signature);

        const response = await fetch(endpoint, { method: 'POST', body: formData });
        const data = await response.json().catch(() => null);

        if (response.ok && data?.secure_url) {
          return data.secure_url;
        }
      } catch {
        // Try next
      }
    }

    // Fallback: If Cloudinary upload fails in non-production, return valid Data URL for images
    if (fileData.startsWith('data:image/') && process.env.NODE_ENV !== 'production') {
      return fileData;
    }

    throw new Error('Cloudinary upload failed: verify credentials and upload preset configuration.');
  }
}
