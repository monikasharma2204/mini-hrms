import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    env: { NODE_ENV: 'test' },
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false, // test files share one isolated test database
    testTimeout: 20000,
    hookTimeout: 30000,
  },
});
