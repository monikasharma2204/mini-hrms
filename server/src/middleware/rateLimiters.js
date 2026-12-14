import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const common = { standardHeaders: 'draft-7', legacyHeaders: false, skip: () => env.isTest };

export const apiLimiter = rateLimit({ ...common, windowMs: 15 * 60 * 1000, limit: 500 });

export const loginLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' },
});

export const chatLimiter = rateLimit({
  ...common,
  windowMs: 60 * 1000,
  limit: 15,
  message: { success: false, message: 'Too many chat messages. Please wait a minute.' },
});

export const signupLimiter = rateLimit({
  ...common,
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: { success: false, message: 'Too many sign-up attempts. Please try again later.' },
});
