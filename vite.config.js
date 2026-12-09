import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// GitHub Pages cannot send response headers, so the production build gets a
// Content-Security-Policy via meta tag instead. Dev keeps Vite's client/HMR
// scripts working by only applying this plugin to builds.
// style-src needs 'unsafe-inline' for React inline style attributes;
// font/style subresources are the only external origins the app loads.
const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

// Injects the hashed JS/CSS bundle URLs into the copied service worker so
// its install step precaches the real app assets (first-visit offline works,
// not just from the second visit onwards).
const precacheSwAssets = {
  name: 'studia-precache-sw',
  apply: 'build',
  // Public-dir files are copied to dist outside the bundle graph, so rewrite
  // the emitted sw.js on disk once bundle asset names are known.
  writeBundle(options, bundle) {
    const outDir = options.dir;
    if (!outDir) return;
    const swPath = path.join(outDir, 'sw.js');
    let source = readFileSync(swPath, 'utf-8');
    if (!source.includes('/*__PRECACHE__*/')) return;
    const assetUrls = Object.keys(bundle)
      .filter((name) => /\.(?:js|css)$/.test(name) && name !== 'sw.js')
      .map((name) => `, ${JSON.stringify(`./${name}`)}`)
      .join('');
    source = source.replace('/*__PRECACHE__*/', assetUrls);
    writeFileSync(swPath, source);
  },
};

const productionCspMeta = {
  name: 'studia-production-csp',
  apply: 'build',
  transformIndexHtml(html) {
    return html.replace('</head>', `    <meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />\n  </head>`);
  },
};

export default defineConfig({
  base: './',
  plugins: [react(), productionCspMeta, precacheSwAssets],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
