import crypto from 'crypto';
import '../config/env';

interface CloudinaryConfig {
  apiKey: string;
  apiSecret: string;
  cloudName: string;
  uploadPreset: string;
}

function stripWrappingQuotes(value: string): string {
  return value.trim().replace(/^["']|["']$/g, '');
}

function parseCloudinaryConfig(urlStr?: string): CloudinaryConfig {
  const url = stripWrappingQuotes(urlStr || process.env.CLOUDINARY_URL || '');
  const envCloudName = stripWrappingQuotes(
    process.env.CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME || ''
  );
  const uploadPreset = stripWrappingQuotes(process.env.CLOUDINARY_UPLOAD_PRESET || '');
  const match = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);

  if (match) {
    return {
      apiKey: match[1].trim(),
      apiSecret: match[2].trim(),
      cloudName: envCloudName || match[3].trim(),
      uploadPreset,
    };
  }

  return {
    apiKey: stripWrappingQuotes(process.env.CLOUDINARY_API_KEY || ''),
    apiSecret: stripWrappingQuotes(process.env.CLOUDINARY_API_SECRET || ''),
    cloudName: envCloudName,
    uploadPreset,
  };
}

async function tryCloudinaryRequest(
  endpoint: string,
  formData: FormData
): Promise<{ secureUrl?: string; errorMessage?: string }> {
  try {
    const response = await fetch(endpoint, { method: 'POST', body: formData });
    const data = (await response.json().catch(() => null)) as
      | { secure_url?: string; error?: { message?: string } }
      | null;

    if (response.ok && data?.secure_url) {
      return { secureUrl: data.secure_url };
    }
    return {
      errorMessage: data?.error?.message || `HTTP ${response.status} from Cloudinary`,
    };
  } catch (err: unknown) {
    return {
      errorMessage: err instanceof Error ? err.message : 'Network error reaching Cloudinary',
    };
  }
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
    const isLandingAsset = folder === 'sheeba_landing_assets';
    const isImageOnly = isLogo || isLandingAsset;
    const allowed = isImageOnly
      ? ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
      : ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf'];
    if (!allowed.includes(mimeType)) {
      throw new Error(
        isLogo
          ? 'Unsupported format. Allowed formats for logos are PNG, JPG, and WebP.'
          : isLandingAsset
            ? 'Unsupported format. Allowed formats for landing page assets are PNG, JPG, and WebP.'
            : 'Unsupported format. Allowed formats are JPEG, PNG, WebP, and PDF.'
      );
    }

    if (fileData.length > 7 * 1024 * 1024) {
      throw new Error('Image exceeds maximum allowable file size (5MB).');
    }

    const { apiKey, apiSecret, cloudName, uploadPreset } = parseCloudinaryConfig();
    if (!cloudName) {
      if (!isLandingAsset && fileData.startsWith('data:image/') && process.env.NODE_ENV !== 'production') {
        return fileData;
      }
      throw new Error('Cloudinary is not configured. Set CLOUDINARY_URL or CLOUD_NAME.');
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    const errors: string[] = [];

    // Attempt 1 (when API key & secret are available): Signed upload inside target folder
    if (apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const signedWithFolder = crypto
        .createHash('sha1')
        .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
        .digest('hex');

      const signedFolderForm = new FormData();
      signedFolderForm.append('file', fileData);
      signedFolderForm.append('api_key', apiKey);
      signedFolderForm.append('timestamp', String(timestamp));
      signedFolderForm.append('folder', folder);
      signedFolderForm.append('signature', signedWithFolder);

      const folderRes = await tryCloudinaryRequest(endpoint, signedFolderForm);
      if (folderRes.secureUrl) return folderRes.secureUrl;
      if (folderRes.errorMessage) errors.push(`signed(${folder}): ${folderRes.errorMessage}`);

      // Fallback signed upload without folder parameter if API key restricts folder creation
      const signedRoot = crypto
        .createHash('sha1')
        .update(`timestamp=${timestamp}${apiSecret}`)
        .digest('hex');

      const signedRootForm = new FormData();
      signedRootForm.append('file', fileData);
      signedRootForm.append('api_key', apiKey);
      signedRootForm.append('timestamp', String(timestamp));
      signedRootForm.append('signature', signedRoot);

      const rootRes = await tryCloudinaryRequest(endpoint, signedRootForm);
      if (rootRes.secureUrl) return rootRes.secureUrl;
      if (rootRes.errorMessage && rootRes.errorMessage !== folderRes.errorMessage) {
        errors.push(`signed(root): ${rootRes.errorMessage}`);
      }
    }

    // Attempt 2: Unsigned upload presets (if configured / enabled on account)
    const presetsToTry = Array.from(
      new Set([uploadPreset, 'ml_default', 'unsigned', 'sheeba_event_posters', 'sheeba_unsigned'].filter(Boolean))
    );
    let presetError: string | undefined;
    for (const preset of presetsToTry) {
      const formData = new FormData();
      formData.append('file', fileData);
      formData.append('upload_preset', preset);
      if (folder) {
        formData.append('folder', folder);
      }

      const presetRes = await tryCloudinaryRequest(endpoint, formData);
      if (presetRes.secureUrl) return presetRes.secureUrl;
      if (presetRes.errorMessage && !presetError) presetError = presetRes.errorMessage;
    }
    if (presetError) errors.push(`unsigned presets: ${presetError}`);

    // Never fall back to local data URLs for persisted landing assets; surface real failure
    if (!isLandingAsset && fileData.startsWith('data:image/') && process.env.NODE_ENV !== 'production') {
      return fileData;
    }

    const detail = errors.length
      ? errors.join(' | ')
      : 'verify credentials and upload preset configuration.';
    throw new Error(`Cloudinary upload failed: ${detail}`);
  }
}
