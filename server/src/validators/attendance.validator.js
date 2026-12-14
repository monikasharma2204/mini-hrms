import { z } from 'zod';
import { ATTENDANCE_STATUS } from '../utils/constants.js';
import { dateString, objectId, pageQuery, timeString } from './common.js';

const timesAreConsistent = (v) => !(v.checkIn && v.checkOut && v.checkOut <= v.checkIn);
const timesOnlyWhenPresent = (v) => v.status !== 'ABSENT' || (!v.checkIn && !v.checkOut);

const optionalTime = timeString.nullable().optional().or(z.literal('').transform(() => null));

export const markAttendanceSchema = z
  .object({
    employee: objectId,
    date: dateString,
    status: z.enum(Object.values(ATTENDANCE_STATUS)),
    checkIn: optionalTime,
    checkOut: optionalTime,
  })
  .refine(timesAreConsistent, { message: 'Check-out must be after check-in', path: ['checkOut'] })
  .refine(timesOnlyWhenPresent, { message: 'Absent records cannot have check-in/out times', path: ['status'] });

export const updateAttendanceSchema = z
  .object({
    status: z.enum(Object.values(ATTENDANCE_STATUS)),
    checkIn: optionalTime,
    checkOut: optionalTime,
  })
  .refine(timesAreConsistent, { message: 'Check-out must be after check-in', path: ['checkOut'] })
  .refine(timesOnlyWhenPresent, { message: 'Absent records cannot have check-in/out times', path: ['status'] });

export const listAttendanceQuery = z
  .object({
    ...pageQuery,
    employee: objectId.optional(),
    status: z.enum(Object.values(ATTENDANCE_STATUS)).optional(),
    from: dateString.optional(),
    to: dateString.optional(),
  })
  .refine((v) => !(v.from && v.to && v.to < v.from), { message: '"to" must be on or after "from"', path: ['to'] });

export const dailyQuery = z.object({ date: dateString.optional() });
