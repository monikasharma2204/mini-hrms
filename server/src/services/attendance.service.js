import { attendanceRepository } from '../repositories/attendance.repository.js';
import { employeeRepository } from '../repositories/employee.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { EMPLOYMENT_STATUS } from '../utils/constants.js';
import { formatDateOnly, toDateOnly, today, todayString } from '../utils/date.js';
import { pageMeta, paginate } from '../utils/pagination.js';
import { employeeService } from './employee.service.js';

function assertNotFuture(date) {
  if (date > today()) throw ApiError.badRequest('Attendance cannot be marked for a future date');
}

function normaliseTimes({ status, checkIn, checkOut }) {
  return status === 'ABSENT' ? { checkIn: null, checkOut: null } : { checkIn: checkIn ?? null, checkOut: checkOut ?? null };
}

function buildFilter({ employee, status, from, to }) {
  const filter = {};
  if (employee) filter.employee = employee;
  if (status) filter.status = status;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = toDateOnly(from);
    if (to) filter.date.$lte = toDateOnly(to);
  }
  return filter;
}

export const attendanceService = {
  async mark(data, markedBy) {
    const date = toDateOnly(data.date);
    assertNotFuture(date);

    const employee = await employeeService.getById(data.employee);
    if (employee.employmentStatus !== EMPLOYMENT_STATUS.ACTIVE) {
      throw ApiError.badRequest('Attendance can only be marked for active employees');
    }
    if (date < employee.joiningDate) throw ApiError.badRequest('Date is before the employee joining date');

    // Friendly message first; the unique {employee, date} index is the real guarantee
    // (a race between two requests results in E11000 -> 409 from the error handler).
    if (await attendanceRepository.findOne({ employee: employee._id, date })) {
      throw ApiError.conflict('Attendance is already marked for this employee on this date. Update it instead.');
    }

    const record = await attendanceRepository.create({
      employee: employee._id,
      date,
      status: data.status,
      ...normaliseTimes(data),
      markedBy,
    });
    return record.populate('employee', 'fullName employeeId department');
  },

  async update(id, data, markedBy) {
    const existing = await attendanceRepository.findById(id);
    if (!existing) throw ApiError.notFound('Attendance record not found');
    return attendanceRepository.updateById(id, { status: data.status, ...normaliseTimes(data), markedBy });
  },

  async list(query) {
    const page = paginate(query);
    const { items, total } = await attendanceRepository.list(buildFilter(query), page);
    return { items, pagination: pageMeta(page, total) };
  },

  /** Roster for one day: every active employee with their record, or null when unmarked. */
  async daily(dateStr = todayString()) {
    const date = toDateOnly(dateStr);
    assertNotFuture(date);
    const employees = await employeeRepository.findOptions({
      employmentStatus: EMPLOYMENT_STATUS.ACTIVE,
      joiningDate: { $lte: date },
    });
    const records = await attendanceRepository.findForDate(
      date,
      employees.map((e) => e._id),
    );
    const byEmployee = new Map(records.map((r) => [r.employee.toString(), r]));
    const rows = employees.map((e) => ({ employee: e, record: byEmployee.get(e._id.toString()) ?? null }));
    const summary = {
      total: rows.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
    };
    summary.unmarked = summary.total - summary.present - summary.absent;
    return { date: formatDateOnly(date), summary, rows };
  },

  async listMine(userId, query) {
    const employee = await employeeService.getByUserId(userId);
    const page = paginate(query);
    // employee filter is forced from the session; any client-supplied "employee" is ignored.
    const filter = buildFilter({ ...query, employee: employee._id });
    const [{ items, total }, todayRecord, totals] = await Promise.all([
      attendanceRepository.list(filter, page),
      attendanceRepository.findOne({ employee: employee._id, date: today() }),
      attendanceRepository.countByStatus({ employee: employee._id }),
    ]);
    return {
      today: { date: todayString(), status: todayRecord?.status ?? 'UNMARKED', record: todayRecord },
      totals: { present: totals.PRESENT, absent: totals.ABSENT },
      items,
      pagination: pageMeta(page, total),
    };
  },
};
