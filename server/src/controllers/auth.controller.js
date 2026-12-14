import { env } from '../config/env.js';
import { authService } from '../services/auth.service.js';
import { employeeService } from '../services/employee.service.js';
import { todayString } from '../utils/date.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  // Production frontend (Vercel) and API (Render) are on different sites, so the cookie must be
  // SameSite=None; CSRF is then handled by the X-CSRF-Token header check.
  sameSite: env.isProduction ? 'none' : 'lax',
  path: '/',
});

const parseDurationMs = (value) => {
  const m = /^(\d+)([smhd])$/.exec(value);
  if (!m) return 8 * 3600 * 1000;
  return Number(m[1]) * { s: 1e3, m: 6e4, h: 3.6e6, d: 8.64e7 }[m[2]];
};

function startSession(res, { token, csrfToken, user }, status = 200) {
  res.cookie(env.cookieName, token, { ...cookieOptions(), maxAge: parseDurationMs(env.jwtExpiresIn) });
  res.status(status).json({ success: true, data: { user, csrfToken } });
}

export const authController = {
  login: asyncHandler(async (req, res) => {
    startSession(res, await authService.login(req.body));
  }),

  /**
   * Employee self-signup. Reuses the admin "create employee" logic (unique email, auto employee ID,
   * linked user + profile with rollback), so the role is always EMPLOYEE. Joining date is today.
   * On success the new employee is signed in straight away.
   */
  signup: asyncHandler(async (req, res) => {
    await employeeService.create({ ...req.body, joiningDate: todayString() });
    startSession(res, await authService.login({ email: req.body.email, password: req.body.password }), 201);
  }),

  logout: (_req, res) => {
    res.clearCookie(env.cookieName, cookieOptions());
    res.json({ success: true, message: 'Logged out' });
  },

  anonymousIfNoCookie: (req, res, next) => {
    if (req.cookies?.[env.cookieName]) return next();
    res.json({ success: true, data: { user: null, csrfToken: null } });
  },

  me: asyncHandler(async (req, res) => {
    res.json({ success: true, data: await authService.currentSession(req.user.id, req.csrfToken) });
  }),
};
