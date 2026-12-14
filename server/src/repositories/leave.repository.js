import { Leave } from '../models/index.js';

const EMPLOYEE_FIELDS = 'fullName employeeId department';

export const leaveRepository = {
  findById: (id) => Leave.findById(id).populate('employee', EMPLOYEE_FIELDS).populate('reviewedBy', 'name'),
  create: (data) => Leave.create(data),
  findOverlapping: (employee, startDate, endDate) =>
    Leave.findOne({
      employee,
      status: { $in: ['PENDING', 'APPROVED'] },
      startDate: { $lte: endDate },
      endDate: { $gte: startDate },
    }).lean(),
  async list(filter, { skip, limit }) {
    const [items, total] = await Promise.all([
      Leave.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('employee', EMPLOYEE_FIELDS)
        .populate('reviewedBy', 'name')
        .lean(),
      Leave.countDocuments(filter),
    ]);
    return { items, total };
  },
  // Atomic transition: only succeeds while the leave is still PENDING, so two admins
  // (or a double click) can never approve/reject the same request twice.
  reviewIfPending: (id, update) =>
    Leave.findOneAndUpdate({ _id: id, status: 'PENDING' }, update, { new: true, runValidators: true })
      .populate('employee', EMPLOYEE_FIELDS)
      .populate('reviewedBy', 'name'),
  exists: (filter) => Leave.exists(filter),
  count: (filter) => Leave.countDocuments(filter),
  countByStatus: async (filter) => {
    const rows = await Leave.aggregate([{ $match: filter }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
    return rows.reduce((acc, r) => ({ ...acc, [r._id]: r.count }), { PENDING: 0, APPROVED: 0, REJECTED: 0 });
  },
  recent: (filter, limit) =>
    Leave.find(filter).sort({ createdAt: -1 }).limit(limit).populate('employee', EMPLOYEE_FIELDS).lean(),
};
