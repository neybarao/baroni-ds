import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/test/**/*.test.js', 'site/test/**/*.test.js', 'packages/*/src/**/*.test.{js,ts}'],
  },
});
