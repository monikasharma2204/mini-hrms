import { Router } from 'express';
import mongoose from 'mongoose';
import { isGeminiConfigured } from '../services/ai/geminiClient.js';
import attendanceRoutes from './attendance.routes.js';
import authRoutes from './auth.routes.js';
import chatRoutes from './chat.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import employeeRoutes from './employee.routes.js';
import leaveRoutes from './leave.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({
    success: dbUp,
    status: dbUp ? 'ok' : 'degraded',
    database: dbUp ? 'connected' : 'disconnected',
    ai: isGeminiConfigured() ? 'gemini' : 'faq-fallback',
    uptime: Math.round(process.uptime()),
  });
});

router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/leaves', leaveRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/chat', chatRoutes);

export default router;
