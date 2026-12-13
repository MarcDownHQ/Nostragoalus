// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nostragoalus.marcdown.dev',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  vite: {
    tsconfig: 'tsconfig.json',
    build: { assetsInlineLimit: 0 },
    server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  },
});
