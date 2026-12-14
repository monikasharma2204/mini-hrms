import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';

const TIMEOUT_MS = 20000;
let client;

/** The chat widget renders plain text, so strip the markdown emphasis/headings models often add. */
export function toPlainText(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*\*\s+/gm, '- ')
    .trim();
}

export const isGeminiConfigured = () => Boolean(env.geminiApiKey);

/** Thin wrapper around the Gemini SDK so the rest of the app (and tests) never touch the SDK directly. */
export async function generateReply({ systemInstruction, contents }) {
  client ??= new GoogleGenAI({ apiKey: env.geminiApiKey });
  const request = client.models.generateContent({
    model: env.geminiModel,
    contents,
    config: {
      systemInstruction,
      temperature: 0.2,
      maxOutputTokens: 1024,
    },
  });
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Gemini request timed out')), TIMEOUT_MS);
  });
  try {
    const response = await Promise.race([request, timeout]);
    const text = toPlainText(response?.text ?? '');
    if (!text) throw new Error('Gemini returned an empty response');
    return text;
  } finally {
    clearTimeout(timer);
  }
}
