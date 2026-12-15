import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { CloudinaryService } from '../services/cloudinary.service';

const PUBLIC_LOGO_FOLDERS = new Set([
  'sheeba_organization_logos',
  'sheeba_sponsor_logos',
]);

const ADMIN_ONLY_FOLDERS = new Set([
  'sheeba_landing_assets',
]);

const AUTHENTICATED_FOLDERS = new Set([
  'sheeba_event_posters',
  'sheeba_organization_logos',
  'sheeba_sponsor_logos',
  'sheeba_receipts',
  'sheeba_deliverables',
  'sheeba_landing_assets',
]);

export class UploadController {
  static async uploadImage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { file, image, folder } = req.body;
      const fileData = file || image;

      if (!fileData) {
        return res.status(400).json({
          success: false,
          error: 'Please provide an image file or base64 data to upload.',
        });
      }

      const targetFolder = typeof folder === 'string' && folder.trim()
        ? folder.trim()
        : 'sheeba_event_posters';

      if (!AUTHENTICATED_FOLDERS.has(targetFolder)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid upload destination folder.',
        });
      }

      if (!req.user && !PUBLIC_LOGO_FOLDERS.has(targetFolder)) {
        return res.status(401).json({
          success: false,
          error: 'Authentication is required for this upload type.',
        });
      }

      if (ADMIN_ONLY_FOLDERS.has(targetFolder) && req.user?.role?.toLowerCase() !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Forbidden. Only administrators can upload landing page assets.',
        });
      }

      const secureUrl = await CloudinaryService.uploadImage(fileData, targetFolder);

      return res.status(200).json({
        success: true,
        data: {
          url: secureUrl,
          secureUrl,
        },
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err.message || 'Image upload failed.',
      });
    }
  }
}
