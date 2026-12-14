import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const isTest = nodeEnv === 'test';

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = Object.freeze({
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest,
  port: Number(process.env.PORT) || 5000,
  mongoUri: isTest
    ? process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/mini_hrms_test'
    : required('MONGO_URI', 'mongodb://127.0.0.1:27017/mini_hrms'),
  jwtSecret: required('JWT_SECRET', isTest ? 'test-secret-do-not-use-in-production' : undefined),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  cookieName: 'hrms_token',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  businessTimezone: process.env.BUSINESS_TIMEZONE || 'Asia/Kolkata',
  geminiApiKey: isTest ? process.env.GEMINI_API_KEY_TEST || '' : process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
});
