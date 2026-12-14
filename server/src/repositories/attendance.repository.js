import { Attendance } from '../models/index.js';

const EMPLOYEE_FIELDS = 'fullName employeeId department';

export const attendanceRepository = {
  findById: (id) => Attendance.findById(id),
  findOne: (filter) => Attendance.findOne(filter).lean(),
  create: (data) => Attendance.create(data),
  updateById: (id, update) =>
    Attendance.findByIdAndUpdate(id, update, { new: true, runValidators: true }).populate('employee', EMPLOYEE_FIELDS),
  async list(filter, { skip, limit }) {
    const [items, total] = await Promise.all([
      Attendance.find(filter)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('employee', EMPLOYEE_FIELDS)
        .populate('markedBy', 'name')
        .lean(),
      Attendance.countDocuments(filter),
    ]);
    return { items, total };
  },
  findForDate: (date, employeeIds) => Attendance.find({ date, employee: { $in: employeeIds } }).lean(),
  countByStatus: async (filter) => {
    const rows = await Attendance.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
    return rows.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), { PRESENT: 0, ABSENT: 0 });
  },
  dailyOverview: (from, to, employeeIds) =>
    Attendance.aggregate([
      { $match: { date: { $gte: from, $lte: to }, employee: { $in: employeeIds } } },
      { $group: { _id: { date: '$date', status: '$status' }, count: { $sum: 1 } } },
    ]),
  recentForEmployee: (employee, limit) => Attendance.find({ employee }).sort({ date: -1 }).limit(limit).lean(),
};
