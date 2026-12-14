import request from 'supertest';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/services/ai/geminiClient.js', () => ({
  isGeminiConfigured: vi.fn(() => false),
  generateReply: vi.fn(),
}));

const gemini = await import('../src/services/ai/geminiClient.js');
const { app, createAdmin, createEmployee, dateOffset, login } = await import('./helpers.js');

describe('AI HR assistant (POST /api/chat)', () => {
  let admin;
  let emp;
  let other;
  beforeAll(async () => {
    admin = await login(await createAdmin());
    const e = await createEmployee({ fullName: 'Chat Tester' });
    const o = await createEmployee({ fullName: 'Secret Colleague' });
    emp = await login(e);
    other = o;
    await admin.post('/api/attendance', { employee: e.employee.id, date: dateOffset(-1), status: 'PRESENT' });
    await admin.post('/api/attendance', { employee: e.employee.id, date: dateOffset(-2), status: 'PRESENT' });
  });
  beforeEach(() => {
    vi.mocked(gemini.isGeminiConfigured).mockReturnValue(false);
    vi.mocked(gemini.generateReply).mockReset();
  });

  it('requires authentication (401) and a CSRF token (403)', async () => {
    expect((await request(app).post('/api/chat').send({ message: 'hi' })).status).toBe(401);
    expect((await emp.agent.post('/api/chat').send({ message: 'hi' })).status).toBe(403);
  });

  it('rejects empty, oversized and malformed input (400)', async () => {
    expect((await emp.post('/api/chat', { message: '' })).status).toBe(400);
    expect((await emp.post('/api/chat', { message: 'a'.repeat(1001) })).status).toBe(400);
    expect((await emp.post('/api/chat', { message: { $gt: '' } })).status).toBe(400);
    expect((await emp.post('/api/chat', { message: 'hi', history: Array(11).fill({ role: 'user', text: 'x' }) })).status).toBe(400);
  });

  it('without an API key, returns a clearly labelled FAQ fallback using the caller’s own data', async () => {
    const res = await emp.post('/api/chat', { message: 'How many days have I been present?' });
    expect(res.status).toBe(200);
    expect(res.body.data.source).toBe('faq-fallback');
    expect(res.body.data.notice).toMatch(/not generative AI/i);
    expect(res.body.data.reply).toMatch(/present on 2 day/);
    expect(gemini.generateReply).not.toHaveBeenCalled();
  });

  it('uses Gemini when configured and only sends the caller’s own data to the model', async () => {
    vi.mocked(gemini.isGeminiConfigured).mockReturnValue(true);
    vi.mocked(gemini.generateReply).mockResolvedValue('You have been present for 2 days.');
    const res = await emp.post('/api/chat', { message: 'How many days have I been present?' });
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ reply: 'You have been present for 2 days.', source: 'gemini' });

    const { systemInstruction, contents } = vi.mocked(gemini.generateReply).mock.calls[0][0];
    expect(systemInstruction).toContain('Chat Tester');
    expect(systemInstruction).not.toContain('Secret Colleague');
    expect(systemInstruction).not.toContain(other.email);
    expect(systemInstruction).not.toMatch(/\$2[aby]\$/); // no password hashes
    expect(contents.at(-1)).toEqual({ role: 'user', parts: [{ text: 'How many days have I been present?' }] });
  });

  it('admins receive aggregate statistics, not individual records', async () => {
    vi.mocked(gemini.isGeminiConfigured).mockReturnValue(true);
    vi.mocked(gemini.generateReply).mockResolvedValue('ok');
    await admin.post('/api/chat', { message: 'How many employees are present today?' });
    const { systemInstruction } = vi.mocked(gemini.generateReply).mock.calls[0][0];
    expect(systemInstruction).toContain('"role":"ADMIN"');
    expect(systemInstruction).toContain('pendingLeaves');
    expect(systemInstruction).not.toContain('Chat Tester');
  });

  it('falls back gracefully (200, labelled) when the Gemini API fails', async () => {
    vi.mocked(gemini.isGeminiConfigured).mockReturnValue(true);
    vi.mocked(gemini.generateReply).mockRejectedValue(new Error('503 upstream'));
    const res = await emp.post('/api/chat', { message: 'How do I apply for leave?' });
    expect(res.status).toBe(200);
    expect(res.body.data.source).toBe('faq-fallback');
    expect(res.body.data.notice).toMatch(/temporarily unavailable/i);
    expect(res.body.data.reply).toMatch(/My Leaves/);
  });
});
