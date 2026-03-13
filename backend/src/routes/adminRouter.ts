import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { getCampusAnalytics, logResourceUsage } from '../controllers/adminController';

const router = Router();

router.use(requireAuth);
router.use(requireRole(['admin']));

router.get('/analytics', getCampusAnalytics);
router.post('/resources', logResourceUsage);

export default router;
