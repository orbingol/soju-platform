import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

const configuredBase = process.env.PUBLIC_BASE_PATH ?? '';
const base: '' | `/${string}` = configuredBase === '' ? '' : configuredBase.startsWith('/') ? (configuredBase as `/${string}`) : `/${configuredBase}`;

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({
        // GitHub Pages serves 404.html for missing paths (SPA fallback).
        fallback: '404.html',
      }),
      paths: {
        base,
      },
      prerender: {
        entries: ['*'],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 14321,
    // Bind mounts on Docker Desktop (macOS/Windows) often miss native fs events.
    watch: {
      usePolling: true,
      interval: 300,
    },
    // Dev publishes :14321; prod reaches Vite through nginx :8080 (VITE_HMR_CLIENT_PORT).
    hmr: {
      host: 'localhost',
      clientPort: Number(process.env.VITE_HMR_CLIENT_PORT || 14321),
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
