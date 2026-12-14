import { attendanceService } from '../services/attendance.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const attendanceController = {
  list: asyncHandler(async (req, res) => res.json({ success: true, data: await attendanceService.list(req.query) })),
  daily: asyncHandler(async (req, res) => res.json({ success: true, data: await attendanceService.daily(req.query.date) })),
  mine: asyncHandler(async (req, res) =>
    res.json({ success: true, data: await attendanceService.listMine(req.user.id, req.query) }),
  ),
  mark: asyncHandler(async (req, res) =>
    res.status(201).json({ success: true, data: await attendanceService.mark(req.body, req.user.id), message: 'Attendance marked' }),
  ),
  update: asyncHandler(async (req, res) =>
    res.json({
      success: true,
      data: await attendanceService.update(req.params.id, req.body, req.user.id),
      message: 'Attendance updated',
    }),
  ),
};
