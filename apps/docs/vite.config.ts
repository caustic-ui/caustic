import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { catalogMarkdown } from './markdown-plugin.ts';

const here = import.meta.dirname;
const repo = resolve(here, '../..');
const pkg = (p: string) => resolve(repo, 'packages', p);

const rawBase = process.env.DOCS_BASE ?? '/';
const withLead = rawBase.startsWith('/') ? rawBase : `/${rawBase}`;
const base = withLead.endsWith('/') ? withLead : `${withLead}/`;
const docsOrigin = (process.env.DOCS_ORIGIN ?? 'https://causticui.com').replace(/\/+$/, '');

// apps/docs is not a workspace package with its own node_modules, so the workspace packages
// are aliased to their sources (the same files the gateway renders).
export default defineConfig({
  root: here,
  base,
  define: {
    'import.meta.env.VITE_DOCS_ORIGIN': JSON.stringify(docsOrigin),
  },
  plugins: [
    react(),
    tailwindcss(),
    catalogMarkdown(resolve(repo, 'packages/catalog/generated/contexts'), repo),
  ],
  resolve: {
    alias: [
      { find: /^@caustic-ui\/icons$/, replacement: pkg('icons/src/index.ts') },
      { find: /^@caustic-ui\/icons\/icons$/, replacement: pkg('icons/src/icons.ts') },
      { find: /^@caustic-ui\/icons\/meta$/, replacement: pkg('icons/src/meta.ts') },
      { find: /^@caustic-ui\/icons\/svg$/, replacement: pkg('icons/src/svg.ts') },
      { find: /^@caustic-ui\/react$/, replacement: pkg('react/src/index.ts') },
      { find: /^@caustic-ui\/react\/styles\.css$/, replacement: pkg('react/src/styles.css') },
      { find: /^@caustic-ui\/react\/icons$/, replacement: pkg('react/src/icons/index.ts') },
      { find: /^@caustic-ui\/react\/orbs$/, replacement: pkg('react/src/icons/dot-orb.tsx') },
      { find: /^@caustic-ui\/tokens\/tokens$/, replacement: pkg('tokens/dist/tokens.mjs') },
      { find: /^@caustic-ui\/tokens\/contrast$/, replacement: pkg('tokens/dist/contrast.json') },
      {
        find: /^@caustic-ui\/tokens\/theme-input$/,
        replacement: pkg('tokens/src/theme-input/index.ts'),
      },
    ],
  },
  // allowedHosts: temporary tunnels (cloudflared) for remote review.
  server: { port: 5180, strictPort: false, allowedHosts: true, fs: { allow: [repo] } },
  preview: { port: 5181, allowedHosts: true },
  optimizeDeps: {
    // Scan every fixture up front so lazy component pages never trigger a mid-session dependency reload.
    entries: [
      resolve(here, 'index.html'),
      resolve(repo, 'packages/react/src/components/*/*.fixture.tsx'),
    ],
  },
  // manifest: the prerender reads it to link each lazy page's CSS and chunks from its static HTML.
  build: {
    outDir: resolve(repo, 'dist-docs'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 4000,
    manifest: true,
  },
});
