// Empty in development (Vite proxy); the Render API origin in production.
export const API_BASE_URL = `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api`;
