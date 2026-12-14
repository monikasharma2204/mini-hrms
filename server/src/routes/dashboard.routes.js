import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);
router.get('/admin', authorize('ADMIN'), dashboardController.admin);
router.get('/employee', authorize('EMPLOYEE'), dashboardController.employee);
export default router;
