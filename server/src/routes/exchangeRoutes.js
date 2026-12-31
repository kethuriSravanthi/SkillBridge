import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createRequest, listSent, listReceived, respond } from '../controllers/exchangeController.js';

const router = Router();

router.use(protect);

router.post('/', createRequest);
router.get('/sent', listSent);
router.get('/received', listReceived);
router.patch('/:id/respond', respond);

export default router;
