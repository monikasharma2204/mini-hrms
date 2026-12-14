/**
 * Idempotent seed: safe to run repeatedly. Users/employees are upserted by email, attendance by
 * the unique {employee, date} key and leaves by {employee, startDate}; existing records are never
 * duplicated or overwritten. Run with --reset to wipe the four collections first.
 */
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Attendance, Employee, Leave, User } from '../models/index.js';
import { hashPassword } from '../services/auth.service.js';
import { addDays, today } from '../utils/date.js';

const ADMIN = { name: 'Aarav Admin', email: 'admin@hrms.demo', password: 'Admin@123' };
const DEFAULT_EMPLOYEE_PASSWORD = 'Employee@123';

// Fictional people only.
const EMPLOYEES = [
  { employeeId: 'EMP-0001', fullName: 'Priya Sharma', email: 'employee@hrms.demo', phone: '+91 98100 00001', department: 'Engineering', designation: 'Software Engineer', joined: 420 },
  { employeeId: 'EMP-0002', fullName: 'Rohan Verma', email: 'rohan.verma@hrms.demo', phone: '+91 98100 00002', department: 'Engineering', designation: 'Senior Software Engineer', joined: 900 },
  { employeeId: 'EMP-0003', fullName: 'Ananya Iyer', email: 'ananya.iyer@hrms.demo', phone: '+91 98100 00003', department: 'Human Resources', designation: 'HR Executive', joined: 600 },
  { employeeId: 'EMP-0004', fullName: 'Karan Mehta', email: 'karan.mehta@hrms.demo', phone: '+91 98100 00004', department: 'Finance', designation: 'Accountant', joined: 300 },
  { employeeId: 'EMP-0005', fullName: 'Sneha Reddy', email: 'sneha.reddy@hrms.demo', phone: '+91 98100 00005', department: 'Sales', designation: 'Sales Manager', joined: 750 },
  { employeeId: 'EMP-0006', fullName: 'Vikram Singh', email: 'vikram.singh@hrms.demo', phone: '+91 98100 00006', department: 'Marketing', designation: 'Marketing Specialist', joined: 200 },
  { employeeId: 'EMP-0007', fullName: 'Meera Nair', email: 'meera.nair@hrms.demo', phone: '+91 98100 00007', department: 'Operations', designation: 'Operations Lead', joined: 1100 },
  { employeeId: 'EMP-0008', fullName: 'Arjun Patel', email: 'arjun.patel@hrms.demo', phone: '+91 98100 00008', department: 'Support', designation: 'Support Engineer', joined: 150 },
  { employeeId: 'EMP-0009', fullName: 'Divya Kapoor', email: 'divya.kapoor@hrms.demo', phone: '+91 98100 00009', department: 'Engineering', designation: 'QA Engineer', joined: 365 },
  { employeeId: 'EMP-0010', fullName: 'Nikhil Joshi', email: 'nikhil.joshi@hrms.demo', phone: '+91 98100 00010', department: 'Sales', designation: 'Sales Executive', joined: 90, status: 'INACTIVE' },
];

const ATTENDANCE_DAYS = 14;

// Deterministic pseudo-random so re-running the seed yields the same data.
const pseudoRandom = (seed) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

async function upsertUser({ name, email, password, role, isActive = true }) {
  const existing = await User.findOne({ email });
  if (existing) return existing;
  return User.create({ name, email, password: await hashPassword(password), role, isActive });
}

async function seed() {
  await connectDatabase();
  console.log(`[seed] database: ${env.mongoUri.replace(/\/\/[^@]*@/, '//***@')}`);

  if (process.argv.includes('--reset')) {
    await Promise.all([User.deleteMany({}), Employee.deleteMany({}), Attendance.deleteMany({}), Leave.deleteMany({})]);
    console.log('[seed] collections reset');
  }
  await Promise.all([User.syncIndexes(), Employee.syncIndexes(), Attendance.syncIndexes(), Leave.syncIndexes()]);

  const admin = await upsertUser({ ...ADMIN, role: 'ADMIN' });
  const day0 = today();

  const employees = [];
  for (const e of EMPLOYEES) {
    const status = e.status ?? 'ACTIVE';
    const user = await upsertUser({
      name: e.fullName,
      email: e.email,
      password: DEFAULT_EMPLOYEE_PASSWORD,
      role: 'EMPLOYEE',
      isActive: status === 'ACTIVE',
    });
    let employee = await Employee.findOne({ email: e.email });
    if (!employee) {
      employee = await Employee.create({
        userId: user._id,
        employeeId: e.employeeId,
        fullName: e.fullName,
        email: e.email,
        phone: e.phone,
        department: e.department,
        designation: e.designation,
        joiningDate: addDays(day0, -e.joined),
        employmentStatus: status,
      });
    }
    employees.push(employee);
  }

  // Attendance: past 14 days on weekdays. Today is marked for only some employees so the
  // dashboard demonstrates the "unmarked" state.
  const attendanceOps = [];
  employees.forEach((emp, idx) => {
    for (let d = 0; d < ATTENDANCE_DAYS; d += 1) {
      const date = addDays(day0, -d);
      const weekday = date.getUTCDay();
      if (weekday === 0 || weekday === 6 || date < emp.joiningDate) continue;
      if (d === 0 && idx % 3 === 2) continue; // leave some unmarked today
      if (emp.employmentStatus !== 'ACTIVE' && d < 5) continue;
      const present = pseudoRandom(idx * 100 + d) > 0.15;
      attendanceOps.push({
        updateOne: {
          filter: { employee: emp._id, date },
          update: {
            $setOnInsert: {
              employee: emp._id,
              date,
              status: present ? 'PRESENT' : 'ABSENT',
              checkIn: present ? `09:${String(Math.floor(pseudoRandom(idx + d) * 45)).padStart(2, '0')}` : null,
              checkOut: present ? `18:${String(Math.floor(pseudoRandom(idx * d + 7) * 50)).padStart(2, '0')}` : null,
              markedBy: admin._id,
            },
          },
          upsert: true,
        },
      });
    }
  });
  const att = await Attendance.bulkWrite(attendanceOps);

  // Leave requests with a mix of statuses; ranges never overlap per employee.
  const leaves = [
    { emp: 0, type: 'CASUAL', start: 5, days: 2, status: 'PENDING', reason: 'Family function in hometown' },
    { emp: 0, type: 'SICK', start: -20, days: 1, status: 'APPROVED', reason: 'Fever and doctor visit', remarks: 'Get well soon' },
    { emp: 0, type: 'EARNED', start: -45, days: 3, status: 'REJECTED', reason: 'Short vacation trip', remarks: 'Release week, please reschedule' },
    { emp: 1, type: 'EARNED', start: 10, days: 5, status: 'PENDING', reason: 'Planned vacation with family' },
    { emp: 2, type: 'SICK', start: 1, days: 1, status: 'PENDING', reason: 'Medical appointment' },
    { emp: 3, type: 'CASUAL', start: -10, days: 1, status: 'APPROVED', reason: 'Personal bank work', remarks: 'Approved' },
    { emp: 4, type: 'UNPAID', start: 15, days: 3, status: 'PENDING', reason: 'Attending a friend\'s wedding' },
    { emp: 6, type: 'CASUAL', start: -30, days: 2, status: 'REJECTED', reason: 'Moving to a new house', remarks: 'Quarter-end operations' },
    { emp: 8, type: 'SICK', start: -3, days: 2, status: 'APPROVED', reason: 'Viral infection', remarks: '' },
  ];
  const leaveOps = leaves.map((l) => {
    const employee = employees[l.emp];
    const startDate = addDays(day0, l.start);
    const reviewed = l.status !== 'PENDING';
    return {
      updateOne: {
        filter: { employee: employee._id, startDate },
        update: {
          $setOnInsert: {
            employee: employee._id,
            leaveType: l.type,
            startDate,
            endDate: addDays(startDate, l.days - 1),
            reason: l.reason,
            status: l.status,
            reviewedBy: reviewed ? admin._id : null,
            reviewedAt: reviewed ? addDays(startDate, -2) : null,
            adminRemarks: l.remarks ?? '',
          },
        },
        upsert: true,
      },
    };
  });
  const lv = await Leave.bulkWrite(leaveOps);

  console.log(`[seed] admin: ${ADMIN.email}, employees: ${employees.length}`);
  console.log(`[seed] attendance inserted: ${att.upsertedCount} (existing kept: ${att.matchedCount})`);
  console.log(`[seed] leaves inserted: ${lv.upsertedCount} (existing kept: ${lv.matchedCount})`);
  console.log('[seed] done');
}

seed()
  .catch((err) => {
    console.error('[seed] failed:', err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
