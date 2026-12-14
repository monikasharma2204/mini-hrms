import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/index.js';
import { hashPassword } from '../src/services/auth.service.js';
import { employeeService } from '../src/services/employee.service.js';
import { addDays, formatDateOnly, today } from '../src/utils/date.js';

export const app = createApp();

let counter = 0;
const unique = () => `${Date.now().toString(36)}${(counter += 1)}`;

export const dateOffset = (days) => formatDateOnly(addDays(today(), days));

export async function createAdmin(overrides = {}) {
  const email = overrides.email ?? `admin-${unique()}@test.local`;
  const password = 'Admin@1234';
  await User.create({ name: 'Test Admin', email, password: await hashPassword(password), role: 'ADMIN', ...overrides });
  return { email, password };
}

export function employeePayload(overrides = {}) {
  const id = unique();
  return {
    fullName: `Test Employee ${id}`,
    email: `emp-${id}@test.local`,
    phone: '+91 90000 00000',
    department: 'Engineering',
    designation: 'Engineer',
    joiningDate: dateOffset(-100),
    password: 'Employee@1234',
    ...overrides,
  };
}

export async function createEmployee(overrides = {}) {
  const payload = employeePayload(overrides);
  const employee = await employeeService.create(payload);
  return { employee, email: payload.email, password: payload.password };
}

/** Logs in and returns a supertest agent (keeps the cookie) plus helpers that add the CSRF header. */
export async function login({ email, password }) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/login').send({ email, password });
  if (res.status !== 200) throw new Error(`login failed: ${res.status} ${JSON.stringify(res.body)}`);
  const csrf = res.body.data.csrfToken;
  return {
    agent,
    user: res.body.data.user,
    csrf,
    get: (url) => agent.get(url),
    post: (url, body) => agent.post(url).set('X-CSRF-Token', csrf).send(body),
    patch: (url, body) => agent.patch(url).set('X-CSRF-Token', csrf).send(body),
    del: (url) => agent.delete(url).set('X-CSRF-Token', csrf),
  };
}
