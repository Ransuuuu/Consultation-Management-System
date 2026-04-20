import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getReasons,
  createReason,
  updateReason,
  getOverrides,
  reviewOverride,
} from '../controllers/adminMetaController.js';

const router = Router();

router.use(authenticate);
router.use(authorize('Secretary', 'SuperAdmin'));

router.get('/reasons', getReasons);
router.post('/reasons', createReason);
router.patch('/reasons/:id', updateReason);

router.get('/overrides', getOverrides);
router.patch('/overrides/:id/status', reviewOverride);

export default router;
