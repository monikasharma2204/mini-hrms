import mongoose from 'mongoose';
import { DEPARTMENTS, EMPLOYMENT_STATUS } from '../utils/constants.js';

const employeeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true, match: /^\+?[0-9\s-]{7,20}$/ },
    department: { type: String, required: true, enum: DEPARTMENTS },
    designation: { type: String, required: true, trim: true, maxlength: 100 },
    joiningDate: { type: Date, required: true },
    employmentStatus: {
      type: String,
      enum: Object.values(EMPLOYMENT_STATUS),
      default: EMPLOYMENT_STATUS.ACTIVE,
    },
  },
  { timestamps: true, versionKey: false },
);

employeeSchema.index({ department: 1, employmentStatus: 1 });
employeeSchema.index({ fullName: 'text', email: 'text', employeeId: 'text' });

export const Employee = mongoose.model('Employee', employeeSchema);
