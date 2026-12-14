import { leaveService } from '../services/leave.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const leaveController = {
  apply: asyncHandler(async (req, res) =>
    res.status(201).json({ success: true, data: await leaveService.apply(req.user.id, req.body), message: 'Leave request submitted' }),
  ),
  list: asyncHandler(async (req, res) => res.json({ success: true, data: await leaveService.list(req.user, req.query) })),
  get: asyncHandler(async (req, res) => res.json({ success: true, data: await leaveService.getById(req.user, req.params.id) })),
  review: asyncHandler(async (req, res) => {
    const leave = await leaveService.review(req.params.id, req.body, req.user.id);
    res.json({ success: true, data: leave, message: `Leave ${leave.status.toLowerCase()}` });
  }),
};
