import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { testConnection } from './config/database.js';
import authRoutes         from './routes/auth.js';
import consultationRoutes from './routes/consultations.js';
import scheduleRoutes     from './routes/schedules.js';
import userRoutes         from './routes/users.js';
import notificationRoutes from './routes/notifications.js';
import referenceRoutes    from './routes/reference.js';
import adminMetaRoutes    from './routes/adminMeta.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Security & Middleware ────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN.split(','),
  credentials: true,
}));

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting — tighter on auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max:      20,
  message:  { success: false, message: 'Too many requests. Please try again later.' },
});
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      300,
});
app.use(globalLimiter);
app.use('/api/auth', authLimiter);

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/schedules',     scheduleRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin',         adminMetaRoutes);
app.use('/api',               referenceRoutes);   // /api/departments, /api/dashboard/stats, etc.

// ─── Health check ─────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status:  'OK',
    service: 'DCMS Backend',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 ──────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});

// ─── Global Error Handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ─── Start ────────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log('\n╔══════════════════════════════════════════╗');
  console.log('║   DCMS Backend  v2.0.0                   ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  await testConnection();
  console.log('\nAvailable endpoints:');
  console.log('  POST   /api/auth/login');
  console.log('  POST   /api/auth/signup');
  console.log('  GET    /api/auth/me');
  console.log('  GET    /api/consultations');
  console.log('  POST   /api/consultations');
  console.log('  PATCH  /api/consultations/:id/status');
  console.log('  POST   /api/consultations/:id/minutes');
  console.log('  GET    /api/schedules');
  console.log('  POST   /api/schedules');
  console.log('  GET    /api/dashboard/stats');
  console.log('  GET    /api/notifications');
  console.log('  GET    /health\n');
});

export default app;
