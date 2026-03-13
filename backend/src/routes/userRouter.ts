import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { getStudents } from '../controllers/userController';

const router = Router();

// Protect all user routes
router.use(requireAuth);

// Only mentors and admins should be able to see the student list
router.get('/students', requireRole(['mentor', 'admin']), getStudents);

export default router;
