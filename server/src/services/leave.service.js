import { leaveRepository } from '../repositories/leave.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { EMPLOYMENT_STATUS, LEAVE_STATUS, ROLES } from '../utils/constants.js';
import { toDateOnly, today } from '../utils/date.js';
import { pageMeta, paginate } from '../utils/pagination.js';
import { employeeService } from './employee.service.js';

const MAX_LEAVE_DAYS = 60;

export const leaveService = {
  async apply(userId, data) {
    const employee = await employeeService.getByUserId(userId);
    if (employee.employmentStatus !== EMPLOYMENT_STATUS.ACTIVE) throw ApiError.forbidden('Only active employees can apply for leave');

    const startDate = toDateOnly(data.startDate);
    const endDate = toDateOnly(data.endDate);
    if (startDate < today()) throw ApiError.badRequest('Leave cannot start in the past');
    if ((endDate - startDate) / 86400000 + 1 > MAX_LEAVE_DAYS) {
      throw ApiError.badRequest(`A single leave request cannot exceed ${MAX_LEAVE_DAYS} days`);
    }

    const overlap = await leaveRepository.findOverlapping(employee._id, startDate, endDate);
    if (overlap) {
      throw ApiError.conflict(`These dates overlap an existing ${overlap.status.toLowerCase()} leave request`);
    }

    const leave = await leaveRepository.create({
      employee: employee._id,
      leaveType: data.leaveType,
      startDate,
      endDate,
      reason: data.reason,
    });
    return leave.populate('employee', 'fullName employeeId department');
  },

  async list(user, query) {
    const filter = {};
    if (query.status) filter.status = query.status;
    if (query.leaveType) filter.leaveType = query.leaveType;
    if (user.role === ROLES.ADMIN) {
      if (query.employee) filter.employee = query.employee;
    } else {
      // Employees can only ever see their own requests, regardless of query params.
      filter.employee = (await employeeService.getByUserId(user.id))._id;
    }
    const page = paginate(query);
    const { items, total } = await leaveRepository.list(filter, page);
    return { items, pagination: pageMeta(page, total) };
  },

  async getById(user, id) {
    const leave = await leaveRepository.findById(id);
    if (!leave) throw ApiError.notFound('Leave request not found');
    if (user.role !== ROLES.ADMIN) {
      const employee = await employeeService.getByUserId(user.id);
      // 404 rather than 403 so we do not reveal that someone else's record exists.
      if (!leave.employee?._id.equals(employee._id)) throw ApiError.notFound('Leave request not found');
    }
    return leave;
  },

  async review(id, { status, adminRemarks }, reviewerId) {
    const updated = await leaveRepository.reviewIfPending(id, {
      status,
      adminRemarks,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    });
    if (updated) return updated;

    const existing = await leaveRepository.exists({ _id: id });
    if (!existing) throw ApiError.notFound('Leave request not found');
    throw ApiError.conflict('This leave request has already been reviewed');
  },

  statusCounts: (filter = {}) => leaveRepository.countByStatus(filter),
  pendingCount: () => leaveRepository.count({ status: LEAVE_STATUS.PENDING }),
};
