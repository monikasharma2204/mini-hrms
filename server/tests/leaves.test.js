import { beforeAll, describe, expect, it } from 'vitest';
import { createAdmin, createEmployee, dateOffset, login } from './helpers.js';

describe('Leave management', () => {
  let admin;
  let emp;
  beforeAll(async () => {
    admin = await login(await createAdmin());
    emp = await login(await createEmployee());
  });

  const apply = (session, start, end, extra = {}) =>
    session.post('/api/leaves', { leaveType: 'CASUAL', startDate: dateOffset(start), endDate: dateOffset(end), reason: 'Personal work', ...extra });

  it('employee applies for leave; it starts as PENDING', async () => {
    const res = await apply(emp, 2, 3);
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ status: 'PENDING', leaveType: 'CASUAL' });
  });

  it('validates date ranges, past dates, types and reason', async () => {
    expect((await apply(emp, 30, 29)).status).toBe(400); // end before start
    expect((await apply(emp, -2, -1)).status).toBe(400); // in the past
    expect((await apply(emp, 100, 200)).status).toBe(400); // too long
    expect((await apply(emp, 40, 40, { leaveType: 'HOLIDAY' })).status).toBe(400);
    expect((await apply(emp, 40, 40, { reason: 'x' })).status).toBe(400);
  });

  it('rejects overlapping pending/approved requests with 409', async () => {
    expect((await apply(emp, 10, 12)).status).toBe(201);
    expect((await apply(emp, 12, 14)).status).toBe(409); // overlaps last day
    expect((await apply(emp, 8, 15)).status).toBe(409); // fully contains
    expect((await apply(emp, 13, 14)).status).toBe(201); // adjacent is fine
  });

  it('a rejected request no longer blocks the same dates', async () => {
    const leave = (await apply(emp, 20, 21)).body.data;
    await admin.patch(`/api/leaves/${leave._id}/review`, { status: 'REJECTED', adminRemarks: 'Busy week' });
    expect((await apply(emp, 20, 21)).status).toBe(201);
  });

  it('admin approves with remarks; employee sees the updated status', async () => {
    const leave = (await apply(emp, 25, 26)).body.data;
    const res = await admin.patch(`/api/leaves/${leave._id}/review`, { status: 'APPROVED', adminRemarks: 'Enjoy' });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ status: 'APPROVED', adminRemarks: 'Enjoy' });
    expect(res.body.data.reviewedAt).toBeTruthy();
    const mine = await emp.get(`/api/leaves/${leave._id}`);
    expect(mine.body.data.status).toBe('APPROVED');
  });

  it('prevents repeated approval/rejection (409), including concurrent reviews', async () => {
    const leave = (await apply(emp, 31, 31)).body.data;
    const [a, b] = await Promise.all([
      admin.patch(`/api/leaves/${leave._id}/review`, { status: 'APPROVED' }),
      admin.patch(`/api/leaves/${leave._id}/review`, { status: 'REJECTED' }),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    expect((await admin.patch(`/api/leaves/${leave._id}/review`, { status: 'REJECTED' })).status).toBe(409);
  });

  it('rejects invalid review payloads', async () => {
    const leave = (await apply(emp, 35, 35)).body.data;
    expect((await admin.patch(`/api/leaves/${leave._id}/review`, { status: 'PENDING' })).status).toBe(400);
    expect((await admin.patch('/api/leaves/507f1f77bcf86cd799439011/review', { status: 'APPROVED' })).status).toBe(404);
  });

  it('admin filters by status', async () => {
    const res = await admin.get('/api/leaves?status=APPROVED');
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.items.every((l) => l.status === 'APPROVED')).toBe(true);
  });

  it('employees cannot review leave and admins cannot apply', async () => {
    const leave = (await apply(emp, 37, 37)).body.data;
    expect((await emp.patch(`/api/leaves/${leave._id}/review`, { status: 'APPROVED' })).status).toBe(403);
    expect((await apply(admin, 50, 50)).status).toBe(403);
  });
});
