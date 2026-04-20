import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getAll, getOne, create, updateStatus, submitMinutes, getMinutes, submitFeedback
} from '../controllers/consultationController.js';

const router = Router();

router.use(authenticate);

router.get('/',           getAll);
router.get('/:id',        getOne);
router.post('/',          authorize('Student'), create);
router.patch('/:id/status',
  authorize('Professor', 'Secretary', 'SuperAdmin'), updateStatus);
router.post('/:id/minutes',
  authorize('Professor'), submitMinutes);
router.get('/:id/minutes', getMinutes);
router.post('/:id/feedback', authorize('Student'), submitFeedback);


export default router;
