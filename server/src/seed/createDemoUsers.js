/**
 * Creates the demo login accounts in the database pointed to by MONGO_URI, without touching any
 * other data (safe for a live database that already has real employees):
 *   - the single ADMIN account (skipped if an admin already exists — the system has only one admin)
 *   - one demo EMPLOYEE with a linked employee profile (skipped if that email already exists)
 * The employee ID is auto-generated (next free EMP-xxxx), so it never clashes with existing employees.
 *
 *   npm run create-demo-users
 */
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { hashPassword } from '../services/auth.service.js';
import { employeeService } from '../services/employee.service.js';
import { todayString } from '../utils/date.js';

const ADMIN = { name: 'Aarav Admin', email: 'admin@hrms.demo', password: 'Admin@123' };
const DEMO_EMPLOYEE = {
  fullName: 'Priya Sharma',
  email: 'employee@hrms.demo',
  password: 'Employee@123',
  phone: '+91 98100 00001',
  department: 'Engineering',
  designation: 'Software Engineer',
};

async function createAdmin() {
  const existingAdmin = await User.findOne({ role: 'ADMIN' });
  if (existingAdmin) return console.log(`[demo-users] admin already exists (${existingAdmin.email}); skipped`);
  if (await User.exists({ email: ADMIN.email })) throw new Error(`${ADMIN.email} is already used by a non-admin account`);
  await User.create({ name: ADMIN.name, email: ADMIN.email, password: await hashPassword(ADMIN.password), role: 'ADMIN' });
  console.log(`[demo-users] admin created: ${ADMIN.email} / ${ADMIN.password}`);
}

async function createDemoEmployee() {
  if (await User.exists({ email: DEMO_EMPLOYEE.email })) {
    return console.log(`[demo-users] demo employee already exists (${DEMO_EMPLOYEE.email}); skipped`);
  }
  const employee = await employeeService.create({ ...DEMO_EMPLOYEE, joiningDate: todayString() });
  console.log(`[demo-users] demo employee created: ${DEMO_EMPLOYEE.email} / ${DEMO_EMPLOYEE.password} (${employee.employeeId})`);
}

async function run() {
  await connectDatabase();
  console.log(`[demo-users] database: ${env.mongoUri.replace(/\/\/[^@]*@/, '//***@')}`);
  await createAdmin();
  await createDemoEmployee();
  console.log('[demo-users] done');
}

run()
  .catch((err) => {
    console.error('[demo-users] failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDatabase());
