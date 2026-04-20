import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getNotifications, getUnreadCount, markRead, markAllRead
} from '../controllers/notificationController.js';

const router = Router();

router.use(authenticate);

router.get('/',            getNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/read-all',  markAllRead);
router.patch('/:id/read',  markRead);

export default router;
