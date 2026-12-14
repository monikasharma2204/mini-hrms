import { env } from '../config/env.js';

/*
 * Calendar dates (attendance day, leave start/end) are stored as UTC midnight of the
 * business-calendar day, e.g. 2026-12-14 -> 2026-12-14T00:00:00.000Z.
 * "Today" is always resolved in the configured business timezone (Asia/Kolkata by default),
 * so a record created at 01:00 IST belongs to the IST day, not the previous UTC day.
 */
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function toDateOnly(value) {
  return new Date(`${value}T00:00:00.000Z`);
}

export function formatDateOnly(date) {
  return new Date(date).toISOString().slice(0, 10);
}

export function todayString(timeZone = env.businessTimezone, now = new Date()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function today() {
  return toDateOnly(todayString());
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export function daysInclusive(start, end) {
  return Math.round((toDateOnly(formatDateOnly(end)) - toDateOnly(formatDateOnly(start))) / 86400000) + 1;
}
