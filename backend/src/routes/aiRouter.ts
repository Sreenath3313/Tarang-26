import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { triggerPrediction, aiChat } from '../controllers/aiController';

const router = Router();

// Prediction can be triggered manually by mentor/admin or via system automated cron (handled separately)
router.post('/predict', requireAuth, requireRole(['mentor', 'admin']), triggerPrediction);

// AI Chatbot endpoint - specifically for students right now
router.post('/chat', requireAuth, aiChat);

export default router;
