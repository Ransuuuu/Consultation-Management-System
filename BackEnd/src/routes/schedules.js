import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getSchedules, createSchedule, cancelSchedule, deleteSchedule
} from '../controllers/scheduleController.js';

const router = Router();

router.use(authenticate);

router.get('/',             getSchedules);
router.post('/',            authorize('Professor', 'Secretary', 'SuperAdmin'), createSchedule);
router.patch('/:id/cancel', authorize('Professor', 'Secretary', 'SuperAdmin'), cancelSchedule);
router.delete('/:id',       authorize('Professor', 'SuperAdmin'), deleteSchedule);

export default router;
