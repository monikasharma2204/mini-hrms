import mongoose from 'mongoose';
import { beforeAll, describe, expect, it } from 'vitest';
import { Attendance, Employee, Leave, User } from '../src/models/index.js';
import { createAdmin, createEmployee, dateOffset, login } from './helpers.js';

describe('Dashboard statistics', () => {
  let admin;
  let e1;
  let e2;
  beforeAll(async () => {
    // start from a clean slate so the expected numbers are exact
    await Promise.all([User.deleteMany({}), Employee.deleteMany({}), Attendance.deleteMany({}), Leave.deleteMany({})]);
    admin = await login(await createAdmin());
    e1 = await createEmployee({ department: 'Finance' });
    e2 = await createEmployee({ department: 'Finance' });
    await createEmployee({ department: 'Sales' }); // stays unmarked today
    const inactive = await createEmployee({ department: 'Sales' });
    await admin.patch(`/api/employees/${inactive.employee.id}/status`, { status: 'INACTIVE' });
    const archived = await createEmployee({ department: 'Support' });
    await admin.del(`/api/employees/${archived.employee.id}`);

    await admin.post('/api/attendance', { employee: e1.employee.id, date: dateOffset(0), status: 'PRESENT' });
    await admin.post('/api/attendance', { employee: e2.employee.id, date: dateOffset(0), status: 'ABSENT' });
    await admin.post('/api/attendance', { employee: e1.employee.id, date: dateOffset(-1), status: 'PRESENT' });

    const s1 = await login(e1);
    await s1.post('/api/leaves', { leaveType: 'CASUAL', startDate: dateOffset(2), endDate: dateOffset(2), reason: 'Errand day' });
    const approved = await s1.post('/api/leaves', { leaveType: 'SICK', startDate: dateOffset(5), endDate: dateOffset(5), reason: 'Checkup' });
    await admin.patch(`/api/leaves/${approved.body.data._id}/review`, { status: 'APPROVED' });
  });

  it('admin dashboard matches the database exactly', async () => {
    const res = await admin.get('/api/dashboard/admin');
    expect(res.status).toBe(200);
    const d = res.body.data;
    expect(d.employees).toEqual({ total: 4, active: 3 }); // archived excluded from total
    expect(d.today).toEqual({ present: 1, absent: 1, unmarked: 1 });
    expect(d.pendingLeaves).toBe(1);
    expect(d.attendanceOverview).toHaveLength(7);
    expect(d.attendanceOverview.at(-1)).toMatchObject({ date: dateOffset(0), present: 1, absent: 1 });
    expect(d.attendanceOverview.at(-2)).toMatchObject({ present: 1, absent: 0 });
    const finance = d.departments.find((x) => x.department === 'Finance');
    expect(finance).toEqual({ department: 'Finance', total: 2, active: 2 });
    expect(d.departments.find((x) => x.department === 'Support')).toBeUndefined();
    expect(d.recentLeaves).toHaveLength(2);
  });

  it('employee dashboard returns only personal statistics', async () => {
    const s1 = await login(e1);
    const res = await s1.get('/api/dashboard/employee');
    expect(res.status).toBe(200);
    const d = res.body.data;
    expect(d.profile._id).toBe(e1.employee.id);
    expect(d.today.status).toBe('PRESENT');
    expect(d.attendance).toEqual({ present: 2, absent: 0 });
    expect(d.leaves).toEqual({ PENDING: 1, APPROVED: 1, REJECTED: 0 });
    expect(d.recentAttendance.every((r) => new mongoose.Types.ObjectId(r.employee).equals(e1.employee._id))).toBe(true);
  });

  it('statistics refresh after a mutation', async () => {
    const before = (await admin.get('/api/dashboard/admin')).body.data.today;
    const list = await admin.get(`/api/attendance?employee=${e2.employee.id}&from=${dateOffset(0)}&to=${dateOffset(0)}`);
    await admin.patch(`/api/attendance/${list.body.data.items[0]._id}`, { status: 'PRESENT' });
    const after = (await admin.get('/api/dashboard/admin')).body.data.today;
    expect(after.present).toBe(before.present + 1);
    expect(after.absent).toBe(before.absent - 1);
  });
});
