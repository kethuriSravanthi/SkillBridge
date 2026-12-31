import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';

// A Router is a small "mini-app" holding endpoints for one feature.
const router = Router();

// GET /api/health (the /api/health prefix is added in app.js)
router.get('/', getHealth);

export default router;
