import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getMyProfile, updateMyProfile, getUserProfile } from '../controllers/profileController.js';

const router = Router();

// Every profile endpoint requires a valid JWT.
router.use(protect);

// IMPORTANT: /me must come before /:id, otherwise "me" would match the :id parameter.
router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);
router.get('/:id', getUserProfile);

export default router;
