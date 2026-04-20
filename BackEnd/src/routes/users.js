import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getUsers, getUser, createUser, updateUser, resetPassword, deleteUser
} from '../controllers/userController.js';

const router = Router();

router.use(authenticate);
router.use(authorize('SuperAdmin', 'Secretary'));

router.get('/',                  getUsers);
router.get('/:id',               getUser);
router.post('/',                 createUser);
router.patch('/:id',             updateUser);
router.patch('/:id/reset-password', resetPassword);
router.delete('/:id',            authorize('SuperAdmin'), deleteUser);

export default router;
