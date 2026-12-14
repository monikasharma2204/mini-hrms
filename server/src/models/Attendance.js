import mongoose from 'mongoose';
import { ATTENDANCE_STATUS } from '../utils/constants.js';

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const attendanceSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    // UTC midnight of the business-calendar day (see utils/date.js)
    date: { type: Date, required: true },
    status: { type: String, enum: Object.values(ATTENDANCE_STATUS), required: true },
    checkIn: { type: String, match: TIME_RE, default: null },
    checkOut: { type: String, match: TIME_RE, default: null },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true, versionKey: false },
);

// One attendance record per employee per day, enforced by the database itself.
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1, status: 1 });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
