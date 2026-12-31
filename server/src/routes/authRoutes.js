import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// POST /api/auth/register — public
router.post('/register', register);

// POST /api/auth/login — public
router.post('/login', login);

// GET /api/auth/me — protected, used by React to restore the session on page refresh
router.get('/me', protect, getMe);

// POST /api/auth/logout — client deletes its token; endpoint returns a consistent response
router.post('/logout', logout);

export default router;
