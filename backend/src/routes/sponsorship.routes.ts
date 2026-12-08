import { Router } from 'express';
import applicationRoutes from './sponsorship/application.routes';
import dealRoutes from './sponsorship/deal.routes';
import matchingRoutes from './sponsorship/matching.routes';

const router = Router();

router.use(applicationRoutes);
router.use(dealRoutes);
router.use(matchingRoutes);

export default router;
