import { attendanceRepository } from '../repositories/attendance.repository.js';
import { employeeRepository } from '../repositories/employee.repository.js';
import { leaveRepository } from '../repositories/leave.repository.js';
import { EMPLOYMENT_STATUS } from '../utils/constants.js';
import { addDays, formatDateOnly, today, todayString } from '../utils/date.js';
import { employeeService } from './employee.service.js';

const OVERVIEW_DAYS = 7;

export const dashboardService = {
  async admin() {
    const day = today();
    const activeEmployees = await employeeRepository.findOptions({ employmentStatus: EMPLOYMENT_STATUS.ACTIVE });
    const activeIds = activeEmployees.map((e) => e._id);

    const from = addDays(day, -(OVERVIEW_DAYS - 1));
    const [totalEmployees, todayCounts, pendingLeaves, departments, recentLeaves, overviewRows] = await Promise.all([
      employeeRepository.count({ employmentStatus: { $ne: EMPLOYMENT_STATUS.ARCHIVED } }),
      attendanceRepository.countByStatus({ date: day, employee: { $in: activeIds } }),
      leaveRepository.count({ status: 'PENDING' }),
      employeeRepository.departmentBreakdown(),
      leaveRepository.recent({}, 5),
      attendanceRepository.dailyOverview(from, day, activeIds),
    ]);

    const overview = Array.from({ length: OVERVIEW_DAYS }, (_, i) => {
      const date = formatDateOnly(addDays(from, i));
      const rows = overviewRows.filter((r) => formatDateOnly(r._id.date) === date);
      const count = (s) => rows.find((r) => r._id.status === s)?.count ?? 0;
      return { date, present: count('PRESENT'), absent: count('ABSENT') };
    });

    return {
      date: todayString(),
      employees: { total: totalEmployees, active: activeEmployees.length },
      today: {
        present: todayCounts.PRESENT,
        absent: todayCounts.ABSENT,
        // Unmarked employees are reported separately and never counted as absent.
        unmarked: activeEmployees.length - todayCounts.PRESENT - todayCounts.ABSENT,
      },
      pendingLeaves,
      attendanceOverview: overview,
      departments,
      recentLeaves,
    };
  },

  async employee(userId) {
    const employee = await employeeService.getByUserId(userId);
    const [todayRecord, totals, leaveCounts, recentAttendance, recentLeaves] = await Promise.all([
      attendanceRepository.findOne({ employee: employee._id, date: today() }),
      attendanceRepository.countByStatus({ employee: employee._id }),
      leaveRepository.countByStatus({ employee: employee._id }),
      attendanceRepository.recentForEmployee(employee._id, 7),
      leaveRepository.recent({ employee: employee._id }, 5),
    ]);
    return {
      date: todayString(),
      profile: employee,
      today: { status: todayRecord?.status ?? 'UNMARKED', record: todayRecord },
      attendance: { present: totals.PRESENT, absent: totals.ABSENT },
      leaves: leaveCounts,
      recentAttendance,
      recentLeaves,
    };
  },
};
