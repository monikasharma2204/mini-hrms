import { describe, expect, it } from 'vitest';
import { faqAnswer } from '../src/services/ai/faqFallback.js';
import { toPlainText } from '../src/services/ai/geminiClient.js';
import { daysInclusive, isValidDateString, todayString, toDateOnly } from '../src/utils/date.js';

describe('date utilities', () => {
  it('validates calendar dates strictly', () => {
    expect(isValidDateString('2026-02-28')).toBe(true);
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(isValidDateString('2026-2-3')).toBe(false);
    expect(isValidDateString(undefined)).toBe(false);
  });

  it('resolves "today" in the business timezone (Asia/Kolkata)', () => {
    // 20:00 UTC on Dec 14 is already 01:30 on Dec 15 in India
    expect(todayString('Asia/Kolkata', new Date('2026-12-14T20:00:00Z'))).toBe('2026-12-15');
    expect(todayString('UTC', new Date('2026-12-14T20:00:00Z'))).toBe('2026-12-14');
  });

  it('counts inclusive day ranges', () => {
    expect(daysInclusive(toDateOnly('2026-12-01'), toDateOnly('2026-12-03'))).toBe(3);
  });
});

describe('FAQ fallback', () => {
  const employeeCtx = {
    role: 'EMPLOYEE',
    data: { attendance: { present: 7, absent: 1 }, todayStatus: 'UNMARKED', leaves: { PENDING: 1, APPROVED: 0, REJECTED: 0 }, recentLeaves: [] },
  };
  it('answers personal questions from the authorised context', () => {
    expect(faqAnswer('How many days have I been present?', employeeCtx)).toMatch(/present on 7 day/);
    expect(faqAnswer('What is my leave status?', employeeCtx)).toMatch(/1 pending/);
  });
  it('declines unrelated questions instead of inventing answers', () => {
    expect(faqAnswer('What is the salary of the CEO?', employeeCtx)).toMatch(/only answer questions about this HRMS/);
  });
});

describe('Gemini output formatting', () => {
  it('strips markdown so the widget shows clean text', () => {
    expect(toPlainText('## Status\n* **Pending:** 1 request')).toBe('Status\n- Pending: 1 request');
  });
});
