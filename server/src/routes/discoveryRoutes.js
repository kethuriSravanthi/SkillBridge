import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { exploreUsers } from '../controllers/discoveryController.js';

const router = Router();

router.use(protect);
router.get('/', exploreUsers);

export default router;
