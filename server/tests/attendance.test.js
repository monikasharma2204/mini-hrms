import { beforeAll, describe, expect, it } from 'vitest';
import { Attendance } from '../src/models/index.js';
import { createAdmin, createEmployee, dateOffset, login } from './helpers.js';

describe('Attendance', () => {
  let admin;
  let emp;
  let empSession;
  beforeAll(async () => {
    admin = await login(await createAdmin());
    emp = await createEmployee();
    empSession = await login(emp);
  });

  it('marks an employee present with check-in/out times', async () => {
    const res = await admin.post('/api/attendance', {
      employee: emp.employee.id,
      date: dateOffset(-1),
      status: 'PRESENT',
      checkIn: '09:15',
      checkOut: '18:00',
    });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ status: 'PRESENT', checkIn: '09:15', checkOut: '18:00' });
  });

  it('marks absent and strips times from absent records', async () => {
    const res = await admin.post('/api/attendance', { employee: emp.employee.id, date: dateOffset(-2), status: 'ABSENT' });
    expect(res.status).toBe(201);
    expect(res.body.data.checkIn).toBeNull();
  });

  it('prevents duplicate attendance for the same employee and day (409), also at the database level', async () => {
    const body = { employee: emp.employee.id, date: dateOffset(-3), status: 'PRESENT' };
    expect((await admin.post('/api/attendance', body)).status).toBe(201);
    expect((await admin.post('/api/attendance', body)).status).toBe(409);
    await expect(
      Attendance.create({ ...body, date: new Date(`${body.date}T00:00:00.000Z`), markedBy: emp.employee.userId }),
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('handles concurrent duplicate submissions: exactly one succeeds', async () => {
    const body = { employee: emp.employee.id, date: dateOffset(-4), status: 'PRESENT' };
    const results = await Promise.all([admin.post('/api/attendance', body), admin.post('/api/attendance', body)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it('updates an existing record', async () => {
    const created = (await admin.post('/api/attendance', { employee: emp.employee.id, date: dateOffset(-5), status: 'ABSENT' })).body.data;
    const res = await admin.patch(`/api/attendance/${created._id}`, { status: 'PRESENT', checkIn: '10:00' });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ status: 'PRESENT', checkIn: '10:00' });
  });

  it('validates dates, times and employees', async () => {
    const base = { employee: emp.employee.id, status: 'PRESENT' };
    expect((await admin.post('/api/attendance', { ...base, date: dateOffset(1) })).status).toBe(400); // future
    expect((await admin.post('/api/attendance', { ...base, date: '2026-13-01' })).status).toBe(400);
    expect((await admin.post('/api/attendance', { ...base, date: dateOffset(-500) })).status).toBe(400); // before joining
    expect(
      (await admin.post('/api/attendance', { ...base, date: dateOffset(-6), checkIn: '18:00', checkOut: '09:00' })).status,
    ).toBe(400);
    expect(
      (await admin.post('/api/attendance', { ...base, employee: '507f1f77bcf86cd799439011', date: dateOffset(-6) })).status,
    ).toBe(404);
  });

  it('daily roster lists unmarked employees separately instead of counting them absent', async () => {
    const other = await createEmployee();
    const res = await admin.get(`/api/attendance/daily?date=${dateOffset(-1)}`);
    expect(res.status).toBe(200);
    const { summary, rows } = res.body.data;
    expect(summary.total).toBe(summary.present + summary.absent + summary.unmarked);
    const otherRow = rows.find((r) => r.employee._id === other.employee.id);
    expect(otherRow.record).toBeNull();
    expect(summary.unmarked).toBeGreaterThanOrEqual(1);
  });

  it('filters records by employee, status and date range', async () => {
    const res = await admin.get(`/api/attendance?employee=${emp.employee.id}&status=PRESENT&from=${dateOffset(-3)}&to=${dateOffset(0)}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBeGreaterThan(0);
    expect(res.body.data.items.every((r) => r.status === 'PRESENT')).toBe(true);
    expect((await admin.get(`/api/attendance?from=${dateOffset(0)}&to=${dateOffset(-3)}`)).status).toBe(400);
  });

  it('employees see their own history, totals and today status, and cannot mark attendance', async () => {
    const res = await empSession.get('/api/attendance/me');
    expect(res.status).toBe(200);
    expect(res.body.data.today.status).toBe('UNMARKED');
    expect(res.body.data.totals.present).toBeGreaterThanOrEqual(3);
    expect(res.body.data.items.every((r) => r.employee._id === emp.employee.id)).toBe(true);
    expect((await empSession.post('/api/attendance', { employee: emp.employee.id, date: dateOffset(0), status: 'PRESENT' })).status).toBe(403);
    expect((await empSession.get('/api/attendance')).status).toBe(403);
  });
});
