#!/usr/bin/env node
/**
 * Web build for GitHub Pages (https://<user>.github.io/<repo>/), installable from the browser.
 *
 *   BASE_PATH=/aero node scripts/build-pages.mjs        (default BASE_PATH: /aero)
 *
 * - Exports the web app with Expo's base path so routes and assets live under BASE_PATH.
 * - Adds a web app manifest + icons so Chrome/Safari offer "Add to home screen".
 * - Copies index.html to 404.html so deep links (e.g. /aero/sos) load the app on Pages.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const base = (process.env.BASE_PATH ?? '/aero').replace(/\/$/, '');
const dist = path.join(root, 'dist');
const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;

execSync('npx expo export -p web --output-dir dist --clear', { cwd: root, stdio: 'inherit', env: { ...process.env, EXPO_BASE_URL: base } });

for (const size of [192, 512]) fs.copyFileSync(path.join(root, `assets/icon-${size}.png`), path.join(dist, `icon-${size}.png`));

const manifest = {
  name: app.web.name ?? app.name,
  short_name: app.web.shortName ?? app.name,
  description: app.web.description,
  lang: app.web.lang ?? 'es',
  start_url: `${base}/`,
  scope: `${base}/`,
  display: 'standalone',
  orientation: 'portrait',
  background_color: app.web.backgroundColor,
  theme_color: app.web.themeColor,
  icons: [
    { src: `${base}/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: `${base}/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
  ],
};
fs.writeFileSync(path.join(dist, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

const indexPath = path.join(dist, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
html = html.replace(
  '</head>',
  `  <link rel="manifest" href="${base}/manifest.webmanifest" />
  <link rel="apple-touch-icon" href="${base}/icon-192.png" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-title" content="${manifest.short_name}" />
</head>`,
);
fs.writeFileSync(indexPath, html);
fs.copyFileSync(indexPath, path.join(dist, '404.html'));
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log(`GitHub Pages build ready in dist/ (base path ${base}/)`);
