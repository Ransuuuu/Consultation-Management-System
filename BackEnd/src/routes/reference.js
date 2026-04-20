import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { getDashboardStats, getAuditLogs } from '../controllers/dashboardController.js';
import {
  getDepartments, getCourses, getCurricula, getSubjects,
  getCategories, getProfessors, getStudents
} from '../controllers/referenceController.js';

const router = Router();

// Dashboard
router.get('/dashboard/stats',      authenticate, getDashboardStats);
router.get('/dashboard/audit-logs', authenticate, authorize('SuperAdmin'), getAuditLogs);

// Reference / lookup data (all authenticated users can read)
router.get('/departments',  authenticate, getDepartments);
router.get('/courses',      authenticate, getCourses);
router.get('/curricula',    authenticate, getCurricula);
router.get('/subjects',     authenticate, getSubjects);
router.get('/categories',   authenticate, getCategories);
router.get('/professors',   authenticate, getProfessors);
router.get('/students',     authenticate, authorize('SuperAdmin','Secretary'), getStudents);

export default router;
