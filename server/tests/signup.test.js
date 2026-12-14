import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { Employee, User } from '../src/models/index.js';
import { app, createEmployee, employeePayload } from './helpers.js';

const signupPayload = (overrides = {}) => {
  const body = employeePayload(overrides);
  delete body.joiningDate;
  return body;
};

describe('Employee signup', () => {
  it('creates an EMPLOYEE account with a linked profile and signs the user in', async () => {
    const body = signupPayload();
    const res = await request(app).post('/api/auth/signup').send(body);
    expect(res.status).toBe(201);
    expect(res.body.data.user).toMatchObject({ email: body.email, role: 'EMPLOYEE' });
    expect(res.body.data.user.employeeCode).toMatch(/^EMP-\d{4}$/);
    expect(res.headers['set-cookie'][0]).toMatch(/hrms_token=.*HttpOnly/i);
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);

    const employee = await Employee.findOne({ email: body.email });
    expect(employee.employmentStatus).toBe('ACTIVE');
  });

  it('can never create an admin, even if the client sends role: ADMIN', async () => {
    const body = { ...signupPayload(), role: 'ADMIN' };
    const res = await request(app).post('/api/auth/signup').send(body);
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('EMPLOYEE');
    const user = await User.findOne({ email: body.email });
    expect(user.role).toBe('EMPLOYEE');
  });

  it('rejects an email that is already registered with 409', async () => {
    const { email } = await createEmployee();
    const res = await request(app).post('/api/auth/signup').send(signupPayload({ email }));
    expect(res.status).toBe(409);
  });

  it('rejects a weak password and invalid fields with 400', async () => {
    const res = await request(app).post('/api/auth/signup').send(signupPayload({ password: 'short', department: 'Nope' }));
    expect(res.status).toBe(400);
  });
});
