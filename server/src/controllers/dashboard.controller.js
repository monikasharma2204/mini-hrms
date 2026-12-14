import { dashboardService } from '../services/dashboard.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const dashboardController = {
  admin: asyncHandler(async (_req, res) => res.json({ success: true, data: await dashboardService.admin() })),
  employee: asyncHandler(async (req, res) => res.json({ success: true, data: await dashboardService.employee(req.user.id) })),
};
