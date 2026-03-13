import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { getAssignedStudents, getStudentTimeline, addIntervention } from '../controllers/mentorController';

const router = Router();

router.use(requireAuth);
router.use(requireRole(['mentor', 'admin'])); // Admins can also do mentor actions

router.get('/students', getAssignedStudents);
router.get('/students/:studentId/timeline', getStudentTimeline);
router.post('/interventions', addIntervention);

export default router;
