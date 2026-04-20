import { Router } from 'express';
import { login, signup, getMe, changePassword, forgotPassword } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/login',           login);
router.post('/signup',          signup);
router.get('/me',               authenticate, getMe);
router.post('/change-password',  authenticate, changePassword);
router.post('/forgot-password',  forgotPassword);


export default router;
