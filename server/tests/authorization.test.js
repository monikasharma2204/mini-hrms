import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app, createAdmin, createEmployee, dateOffset, login } from './helpers.js';

describe('Authorization and data isolation', () => {
  let admin;
  let alice;
  let bob;
  let bobLeaveId;
  beforeAll(async () => {
    admin = await login(await createAdmin());
    const a = await createEmployee();
    const b = await createEmployee();
    alice = await login(a);
    bob = await login(b);
    bobLeaveId = (
      await bob.post('/api/leaves', { leaveType: 'SICK', startDate: dateOffset(3), endDate: dateOffset(3), reason: 'Doctor visit' })
    ).body.data._id;
    await admin.post('/api/attendance', { employee: b.employee.id, date: dateOffset(-1), status: 'PRESENT' });
  });

  it('returns 401 for every protected endpoint without a session', async () => {
    const endpoints = [
      ['get', '/api/employees'],
      ['get', '/api/attendance'],
      ['get', '/api/attendance/me'],
      ['get', '/api/leaves'],
      ['get', '/api/dashboard/admin'],
      ['get', '/api/dashboard/employee'],
      ['post', '/api/chat'],
    ];
    for (const [method, url] of endpoints) {
      const res = await request(app)[method](url);
      expect(res.status, `${method} ${url}`).toBe(401);
    }
  });

  it('returns 403 when an employee calls admin-only endpoints', async () => {
    expect((await alice.get('/api/employees')).status).toBe(403);
    expect((await alice.post('/api/employees', {})).status).toBe(403);
    expect((await alice.get('/api/dashboard/admin')).status).toBe(403);
    expect((await alice.get('/api/attendance/daily')).status).toBe(403);
  });

  it("an employee never sees another employee's leave requests", async () => {
    const list = await alice.get(`/api/leaves?employee=${bob.user.employeeId}`);
    expect(list.status).toBe(200);
    expect(list.body.data.items).toHaveLength(0); // employee filter is forced to self
    expect((await alice.get(`/api/leaves/${bobLeaveId}`)).status).toBe(404);
    expect((await bob.get(`/api/leaves/${bobLeaveId}`)).status).toBe(200);
  });

  it("an employee's attendance view ignores attempts to query someone else", async () => {
    const res = await alice.get(`/api/attendance/me?employee=${bob.user.employeeId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(0);
  });

  it('role cannot be escalated from the client: the role always comes from the database', async () => {
    const res = await alice.agent.get('/api/dashboard/admin').set('X-Role', 'ADMIN');
    expect(res.status).toBe(403);
  });

  it('unknown routes return a JSON 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('health check reports database status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.database).toBe('connected');
  });
});
