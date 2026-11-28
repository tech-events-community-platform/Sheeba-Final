import { Router } from 'express';
import { UploadController } from '../controllers/upload.controller';
import { optionalAuthenticate } from '../middlewares/auth.middleware';
import { uploadLimiter } from '../middlewares/rateLimit.middleware';

const router = Router();

router.post('/image', uploadLimiter, optionalAuthenticate, UploadController.uploadImage);
router.post('/', uploadLimiter, optionalAuthenticate, UploadController.uploadImage);

export default router;
