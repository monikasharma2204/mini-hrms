import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { employeeRepository } from '../repositories/employee.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';

const BCRYPT_ROUNDS = env.isTest ? 4 : 12;
// Used to keep response time constant when the email does not exist (prevents user enumeration).
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);

export const hashPassword = (plain) => bcrypt.hash(plain, BCRYPT_ROUNDS);

export function signSession(userId) {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const token = jwt.sign({ sub: userId, csrf: csrfToken }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  return { token, csrfToken };
}

async function toSessionUser(user) {
  const employee = user.role === 'EMPLOYEE' ? await employeeRepository.findByUserId(user._id) : null;
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    employeeId: employee?._id?.toString() ?? null,
    employeeCode: employee?.employeeId ?? null,
  };
}

export const authService = {
  async login({ email, password }) {
    const user = await userRepository.findByEmailWithPassword(email);
    const passwordOk = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user || !passwordOk) throw ApiError.unauthorized('Invalid email or password');
    if (!user.isActive) throw ApiError.forbidden('Your account is inactive. Please contact HR.');

    const { token, csrfToken } = signSession(user._id.toString());
    return { token, csrfToken, user: await toSessionUser(user) };
  },

  async currentSession(userId, csrfToken) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.unauthorized();
    return { user: await toSessionUser(user), csrfToken };
  },
};
