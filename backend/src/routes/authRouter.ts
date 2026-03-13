import { Router } from 'express';
import { registerUser } from '../controllers/authController';

const router = Router();

// Public route for signing up new users
router.post('/register', registerUser);

export default router;
