import mongoose from 'mongoose';
import { z } from 'zod';
import { isValidDateString } from '../utils/date.js';

export const objectId = z
  .string()
  .refine((v) => mongoose.isValidObjectId(v) && /^[a-f\d]{24}$/i.test(v), { message: 'Invalid id' });

export const dateString = z.string().refine(isValidDateString, { message: 'Must be a valid date (YYYY-MM-DD)' });

export const timeString = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Must be HH:mm (24h)');

export const idParams = z.object({ id: objectId });

export const pageQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};
