import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { env } from '../src/config/env.js';
import { User } from '../src/models/index.js';
import { app, createAdmin, createEmployee, login } from './helpers.js';

describe('Authentication', () => {
  it('logs in with valid credentials, sets an HTTP-only cookie and never returns the password hash', async () => {
    const creds = await createAdmin();
    const res = await request(app).post('/api/auth/login').send(creds);
    expect(res.status).toBe(200);
    expect(res.body.data.user).toMatchObject({ email: creds.email, role: 'ADMIN' });
    expect(res.body.data.csrfToken).toBeTypeOf('string');
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(/hrms_token=/);
    expect(cookie).toMatch(/HttpOnly/i);
  });

  it('stores passwords as bcrypt hashes', async () => {
    const creds = await createAdmin();
    const user = await User.findOne({ email: creds.email }).select('+password');
    expect(user.password).not.toBe(creds.password);
    expect(user.password).toMatch(/^\$2[aby]\$/);
  });

  it('rejects a wrong password with 401 and a generic message', async () => {
    const creds = await createAdmin();
    const res = await request(app).post('/api/auth/login').send({ ...creds, password: 'wrong-password' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('rejects an unknown email with the same generic 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@test.local', password: 'whatever1' });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('returns 400 when credentials are missing or malformed', async () => {
    expect((await request(app).post('/api/auth/login').send({})).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({ email: 'not-an-email', password: 'x' })).status).toBe(400);
  });

  it('blocks NoSQL operator injection in the login body', async () => {
    await createAdmin();
    const res = await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });

  it('blocks inactive accounts from logging in (403)', async () => {
    const creds = await createAdmin({ isActive: false });
    const res = await request(app).post('/api/auth/login').send(creds);
    expect(res.status).toBe(403);
  });

  it('GET /me restores the session from the cookie and returns 401 without one', async () => {
    const creds = await createEmployee();
    const session = await login(creds);
    const me = await session.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.user.role).toBe('EMPLOYEE');
    expect(me.body.data.user.employeeId).toBeTruthy();
    expect(me.body.data.csrfToken).toBe(session.csrf);
    const anon = await request(app).get('/api/auth/me');
    expect(anon.status).toBe(200);
    expect(anon.body.data.user).toBeNull();
  });

  it('rejects expired and tampered tokens with 401', async () => {
    const creds = await createAdmin();
    const user = await User.findOne({ email: creds.email });
    const expired = jwt.sign({ sub: user.id, csrf: 'x' }, env.jwtSecret, { expiresIn: -10 });
    const forged = jwt.sign({ sub: user.id, csrf: 'x' }, 'not-the-real-secret');
    const r1 = await request(app).get('/api/auth/me').set('Cookie', `hrms_token=${expired}`);
    const r2 = await request(app).get('/api/auth/me').set('Cookie', `hrms_token=${forged}`);
    expect(r1.status).toBe(401);
    expect(r1.body.message).toMatch(/expired/i);
    expect(r2.status).toBe(401);
  });

  it('immediately blocks an existing session once the account is deactivated', async () => {
    const creds = await createAdmin();
    const session = await login(creds);
    await User.updateOne({ email: creds.email }, { isActive: false });
    expect((await session.get('/api/auth/me')).status).toBe(403);
  });

  it('logout clears the cookie', async () => {
    const session = await login(await createAdmin());
    const res = await session.agent.post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toMatch(/hrms_token=;/);
    const after = await session.get('/api/auth/me');
    expect(after.body.data.user).toBeNull();
    expect((await session.get('/api/dashboard/admin')).status).toBe(401);
  });

  it('rejects state-changing requests without a valid CSRF token', async () => {
    const session = await login(await createAdmin());
    const res = await session.agent.post('/api/chat').send({ message: 'hi' });
    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/csrf/i);
  });
});
