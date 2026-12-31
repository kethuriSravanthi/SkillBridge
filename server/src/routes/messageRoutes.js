import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createMessage, listConversations, getMessagesWithPartner } from '../controllers/messageController.js';

const router = Router();

router.use(protect);

// /conversations must come before /:partnerId
router.get('/conversations', listConversations);
router.get('/:partnerId', getMessagesWithPartner);
router.post('/', createMessage);

export default router;
