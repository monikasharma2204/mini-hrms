import { z } from 'zod';
import { LEAVE_STATUS, LEAVE_TYPES } from '../utils/constants.js';
import { dateString, objectId, pageQuery } from './common.js';

export const applyLeaveSchema = z
  .object({
    leaveType: z.enum(LEAVE_TYPES),
    startDate: dateString,
    endDate: dateString,
    reason: z.string().trim().min(5, 'Reason must be at least 5 characters').max(500),
  })
  .refine((v) => v.endDate >= v.startDate, { message: 'End date cannot be before start date', path: ['endDate'] });

export const reviewLeaveSchema = z.object({
  status: z.enum([LEAVE_STATUS.APPROVED, LEAVE_STATUS.REJECTED]),
  adminRemarks: z.string().trim().max(500).optional().default(''),
});

export const listLeavesQuery = z.object({
  ...pageQuery,
  status: z.enum(Object.values(LEAVE_STATUS)).optional(),
  leaveType: z.enum(LEAVE_TYPES).optional(),
  employee: objectId.optional(),
});
