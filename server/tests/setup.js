import mongoose from 'mongoose';
import { afterAll, beforeAll } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { Attendance, Employee, Leave, User } from '../src/models/index.js';

if (!env.isTest || !/test/.test(env.mongoUri)) {
  throw new Error(`Refusing to run tests against a non-test database: ${env.mongoUri}`);
}

beforeAll(async () => {
  await connectDatabase();
  await mongoose.connection.dropDatabase();
  await Promise.all([User.syncIndexes(), Employee.syncIndexes(), Attendance.syncIndexes(), Leave.syncIndexes()]);
});

afterAll(async () => {
  await disconnectDatabase();
});
