import { Router } from 'express';
import { LandingController } from '../controllers/landing.controller';
import { cacheResponse } from '../middlewares/cache.middleware';

const router = Router();

router.get(
  '/',
  cacheResponse({
    ttlSeconds: 30,
    isPrivate: false,
    prefix: '/api/landing',
    cacheControl: 'public, max-age=30, must-revalidate',
  }),
  LandingController.getPublished
);

export default router;
