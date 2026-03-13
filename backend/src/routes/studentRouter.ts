import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { submitMood, submitHelpRequest, getHistory } from '../controllers/studentController';

const router = Router();

// All student routes require authentication
router.use(requireAuth);

router.post('/mood', requireRole(['student']), submitMood);
router.post('/help', requireRole(['student']), submitHelpRequest);
router.get('/history', requireRole(['student']), getHistory);

export default router;
