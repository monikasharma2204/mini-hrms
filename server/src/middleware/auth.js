import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Reads the JWT from the HTTP-only cookie, verifies it, and re-loads the user from MongoDB
 * on every request. The role therefore always comes from the database, never from the client,
 * and deactivating an account takes effect immediately.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[env.cookieName];
  if (!token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    throw ApiError.unauthorized(err.name === 'TokenExpiredError' ? 'Session expired, please sign in again' : 'Invalid session');
  }

  const user = await userRepository.findById(payload.sub);
  if (!user) throw ApiError.unauthorized('Invalid session');
  if (!user.isActive) throw ApiError.forbidden('Your account is inactive. Please contact HR.');

  req.user = { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
  req.csrfToken = payload.csrf;
  next();
});

export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) return next(ApiError.forbidden());
    next();
  };

/**
 * CSRF protection for cookie-based auth: every state-changing request must echo the
 * per-session CSRF token (embedded in the signed JWT and returned to the SPA in the
 * login/me response body) in the X-CSRF-Token header. A cross-site attacker can make the
 * browser send the cookie but cannot read the token, so the request is rejected.
 */
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
export const verifyCsrf = (req, _res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();
  const header = req.get('x-csrf-token');
  if (!header || !req.csrfToken || header !== req.csrfToken) {
    return next(ApiError.forbidden('Invalid or missing CSRF token'));
  }
  next();
};
