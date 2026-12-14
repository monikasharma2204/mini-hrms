import { Employee } from '../models/index.js';

export const employeeRepository = {
  findById: (id) => Employee.findById(id),
  findByUserId: (userId) => Employee.findOne({ userId }),
  existsByEmail: (email, excludeId) =>
    Employee.exists({ email: email.toLowerCase(), ...(excludeId && { _id: { $ne: excludeId } }) }),
  existsByEmployeeId: (employeeId) => Employee.exists({ employeeId: employeeId.toUpperCase() }),
  findLastEmployeeId: () =>
    Employee.findOne({ employeeId: /^EMP-\d+$/ }).sort({ employeeId: -1 }).select('employeeId').lean(),
  async list(filter, { skip, limit, sort = { createdAt: -1 } }) {
    const [items, total] = await Promise.all([
      Employee.find(filter).sort(sort).skip(skip).limit(limit).populate('userId', 'isActive role').lean(),
      Employee.countDocuments(filter),
    ]);
    return { items, total };
  },
  findOptions: (filter) => Employee.find(filter).select('fullName employeeId department').sort({ fullName: 1 }).lean(),
  create: (data) => Employee.create(data),
  updateById: (id, update) => Employee.findByIdAndUpdate(id, update, { new: true, runValidators: true }),
  count: (filter) => Employee.countDocuments(filter),
  departmentBreakdown: () =>
    Employee.aggregate([
      { $match: { employmentStatus: { $ne: 'ARCHIVED' } } },
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          active: { $sum: { $cond: [{ $eq: ['$employmentStatus', 'ACTIVE'] }, 1, 0] } },
        },
      },
      { $project: { _id: 0, department: '$_id', total: 1, active: 1 } },
      { $sort: { department: 1 } },
    ]),
};
