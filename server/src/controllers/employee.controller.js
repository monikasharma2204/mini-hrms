import { employeeService } from '../services/employee.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const employeeController = {
  list: asyncHandler(async (req, res) => res.json({ success: true, data: await employeeService.list(req.query) })),
  options: asyncHandler(async (_req, res) => res.json({ success: true, data: await employeeService.listOptions() })),
  get: asyncHandler(async (req, res) => res.json({ success: true, data: await employeeService.getById(req.params.id) })),
  create: asyncHandler(async (req, res) =>
    res.status(201).json({ success: true, data: await employeeService.create(req.body), message: 'Employee created' }),
  ),
  update: asyncHandler(async (req, res) =>
    res.json({ success: true, data: await employeeService.update(req.params.id, req.body), message: 'Employee updated' }),
  ),
  setStatus: asyncHandler(async (req, res) =>
    res.json({ success: true, data: await employeeService.setStatus(req.params.id, req.body.status), message: 'Status updated' }),
  ),
  archive: asyncHandler(async (req, res) =>
    res.json({ success: true, data: await employeeService.archive(req.params.id), message: 'Employee archived' }),
  ),
};
