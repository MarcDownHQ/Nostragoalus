// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nostragoalus.marcdown.dev',
  trailingSlash: 'always',
  vite: {
    server: { fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  },
});
