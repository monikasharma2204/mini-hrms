import { beforeAll, describe, expect, it } from 'vitest';
import { Employee, User } from '../src/models/index.js';
import { createAdmin, dateOffset, employeePayload, login } from './helpers.js';

describe('Employee management (admin)', () => {
  let admin;
  beforeAll(async () => {
    admin = await login(await createAdmin());
  });

  it('creates an employee together with a linked, hashed login account', async () => {
    const payload = employeePayload();
    const res = await admin.post('/api/employees', payload);
    expect(res.status).toBe(201);
    expect(res.body.data.employeeId).toMatch(/^EMP-\d{4}$/);
    const user = await User.findById(res.body.data.userId).select('+password');
    expect(user).toMatchObject({ email: payload.email, role: 'EMPLOYEE', isActive: true });
    expect(user.password).not.toBe(payload.password);
    // the new employee can log in
    const session = await login({ email: payload.email, password: payload.password });
    expect(session.user.role).toBe('EMPLOYEE');
  });

  it('rejects duplicate emails and duplicate employee IDs with 409 and creates no orphan user', async () => {
    const payload = employeePayload({ employeeId: 'DUP-001' });
    expect((await admin.post('/api/employees', payload)).status).toBe(201);
    const usersBefore = await User.countDocuments();
    expect((await admin.post('/api/employees', employeePayload({ email: payload.email }))).status).toBe(409);
    expect((await admin.post('/api/employees', employeePayload({ employeeId: 'DUP-001' }))).status).toBe(409);
    expect(await User.countDocuments()).toBe(usersBefore);
  });

  it('validates input (400) and ignores non-whitelisted fields such as role', async () => {
    expect((await admin.post('/api/employees', employeePayload({ email: 'bad' }))).status).toBe(400);
    expect((await admin.post('/api/employees', employeePayload({ department: 'Space' }))).status).toBe(400);
    expect((await admin.post('/api/employees', employeePayload({ password: 'short' }))).status).toBe(400);
    expect((await admin.post('/api/employees', employeePayload({ joiningDate: '2026-02-30' }))).status).toBe(400);
    expect((await admin.post('/api/employees', employeePayload({ joiningDate: dateOffset(10) }))).status).toBe(400);

    const res = await admin.post('/api/employees', { ...employeePayload(), role: 'ADMIN', isActive: false });
    expect(res.status).toBe(201);
    const user = await User.findById(res.body.data.userId);
    expect(user.role).toBe('EMPLOYEE');
  });

  it('lists with search, department filter and pagination', async () => {
    await admin.post('/api/employees', employeePayload({ fullName: 'Zebulon Searchable', department: 'Finance' }));
    const search = await admin.get('/api/employees?search=zebulon');
    expect(search.status).toBe(200);
    expect(search.body.data.items).toHaveLength(1);
    const finance = await admin.get('/api/employees?department=Finance');
    expect(finance.body.data.items.every((e) => e.department === 'Finance')).toBe(true);
    const page = await admin.get('/api/employees?limit=2&page=1');
    expect(page.body.data.items).toHaveLength(2);
    expect(page.body.data.pagination).toMatchObject({ page: 1, limit: 2 });
    expect(page.body.data.pagination.total).toBeGreaterThan(2);
  });

  it('updates an employee and keeps the linked user account in sync', async () => {
    const created = (await admin.post('/api/employees', employeePayload())).body.data;
    const newEmail = `renamed-${Date.now()}@test.local`;
    const res = await admin.patch(`/api/employees/${created._id}`, { fullName: 'Renamed Person', email: newEmail });
    expect(res.status).toBe(200);
    const user = await User.findById(created.userId);
    expect(user).toMatchObject({ name: 'Renamed Person', email: newEmail });
  });

  it('rejects an update to an email that belongs to another account', async () => {
    const a = (await admin.post('/api/employees', employeePayload())).body.data;
    const b = (await admin.post('/api/employees', employeePayload())).body.data;
    expect((await admin.patch(`/api/employees/${b._id}`, { email: a.email })).status).toBe(409);
  });

  it('deactivates (blocking login) and reactivates an employee', async () => {
    const payload = employeePayload();
    const created = (await admin.post('/api/employees', payload)).body.data;
    expect((await admin.patch(`/api/employees/${created._id}/status`, { status: 'INACTIVE' })).status).toBe(200);
    expect((await User.findById(created.userId)).isActive).toBe(false);
    await expect(login(payload)).rejects.toThrow(/403/);
    await admin.patch(`/api/employees/${created._id}/status`, { status: 'ACTIVE' });
    expect((await login(payload)).user.role).toBe('EMPLOYEE');
  });

  it('archives instead of hard-deleting, preserving the record and hiding it from the default list', async () => {
    const created = (await admin.post('/api/employees', employeePayload({ fullName: 'Archive Candidate' }))).body.data;
    const res = await admin.del(`/api/employees/${created._id}`);
    expect(res.status).toBe(200);
    expect(await Employee.findById(created._id)).toMatchObject({ employmentStatus: 'ARCHIVED' });
    expect((await User.findById(created.userId)).isActive).toBe(false);
    const list = await admin.get('/api/employees?search=Archive Candidate');
    expect(list.body.data.items).toHaveLength(0);
    expect((await admin.del(`/api/employees/${created._id}`)).status).toBe(409);
  });

  it('returns 400 for malformed ids and 404 for unknown ids', async () => {
    expect((await admin.get('/api/employees/not-an-id')).status).toBe(400);
    expect((await admin.get('/api/employees/507f1f77bcf86cd799439011')).status).toBe(404);
  });
});
