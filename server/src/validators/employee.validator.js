import { z } from 'zod';
import { DEPARTMENTS, EMPLOYMENT_STATUS } from '../utils/constants.js';
import { dateString, pageQuery } from './common.js';

const passwordRule = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

const baseFields = {
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{7,20}$/, 'Enter a valid phone number'),
  department: z.enum(DEPARTMENTS),
  designation: z.string().trim().min(2).max(100),
  joiningDate: dateString,
};

export const createEmployeeSchema = z.object({
  ...baseFields,
  employeeId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{3,20}$/, 'Employee ID may contain letters, numbers and dashes')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  password: passwordRule,
});

// employeeId and password are intentionally not editable through this endpoint.
export const updateEmployeeSchema = z
  .object(baseFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

export const statusSchema = z.object({
  status: z.enum([EMPLOYMENT_STATUS.ACTIVE, EMPLOYMENT_STATUS.INACTIVE]),
});

export const listEmployeesQuery = z.object({
  ...pageQuery,
  search: z.string().trim().max(100).optional(),
  department: z.enum(DEPARTMENTS).optional(),
  status: z.enum([...Object.values(EMPLOYMENT_STATUS), 'ALL']).optional(),
});
