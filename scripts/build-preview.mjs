#!/usr/bin/env node
/**
 * INTERNAL TEST HARNESS — never publish the output.
 * Aero ships only as a native app; this web build exists so screens can be exercised with
 * automated browser tests in development. It works when served from any sub-path.
 *
 *   node scripts/build-preview.mjs [outDir]   (default: preview-dist)
 *
 * What it does on top of `expo export -p web`:
 *  - renames `_expo/` to `appjs/` (paths starting with "_" are reserved by the artifact host)
 *  - rewrites absolute bundle/asset URLs ("/_expo/…", "/assets/…") to relative ones
 *  - writes an entry page that pins a <base href> to the page's own folder before Expo Router
 *    resets the address to "/", so every relative URL keeps resolving to the right place
 *  - keeps only the font files the app actually loads
 *  - shows a readable message instead of a blank screen if the bundle can't load
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(root, 'dist');
const out = path.resolve(root, process.argv[2] ?? 'preview-dist');

const USED_FONTS = /(Fraunces_(400Regular_Italic|500Medium|600SemiBold)|Manrope_(400Regular|500Medium|600SemiBold|700Bold))\.[0-9a-f]+\.ttf$/;

execSync('npx expo export -p web --output-dir dist', { cwd: root, stdio: 'inherit' });

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(path.relative(dist, p));
  }
}
walk(dist);

// Metro turns relative chunk paths back into root paths ("/x.js"), so bundle and asset paths are
// rewritten into absolute URLs built at runtime from the page's real folder (window.__AERO_BASE__).
// All occurrences sit in value positions (`m.exports="…"`, `{uri:"…"}`, `"paths":{"1":"…"}`).
const BASE = '(globalThis.__AERO_BASE__||"/")+';
// Fonts are inlined as data: URIs. Inside a sandboxed frame the page has an opaque origin and the
// browser blocks cross-origin font files without CORS headers; data: URIs always load.
const fontData = new Map();
for (const rel of files) {
  if (rel.endsWith('.ttf') && USED_FONTS.test(rel)) {
    fontData.set(`/${rel}`, `data:font/ttf;base64,${fs.readFileSync(path.join(dist, rel)).toString('base64')}`);
  }
}
const inlineFonts = (code) => code.replace(/"(\/assets\/[^"]+\.ttf)"/g, (m, p) => (fontData.has(p) ? JSON.stringify(fontData.get(p)) : m));
const rewrite = (code) =>
  inlineFonts(code).replace(/"\/_expo\/static\//g, `${BASE}"appjs/static/`).replace(/"\/assets\//g, `${BASE}"assets/`);

const published = [];
for (const rel of files) {
  if (rel === 'index.html' || rel === 'metadata.json') continue;
  if (rel.endsWith('.ttf')) continue; // inlined above, or unused
  const target = rel.replace(/^_expo\//, 'appjs/');
  const dest = path.join(out, target);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (rel.endsWith('.js')) fs.writeFileSync(dest, rewrite(fs.readFileSync(path.join(dist, rel), 'utf8')));
  else fs.copyFileSync(path.join(dist, rel), dest);
  published.push(target);
}

const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/src="\/_expo\/static\/([^"]+)"/g)].map((m) => `appjs/static/${m[1]}`);

const entry = `<title>Aero</title>
<style>
  :root { color-scheme: light; }
  html, body { height: 100%; background: #F3F6FB; color: #18223A; }
  body { overflow: hidden; }
  #root { display: flex; height: 100%; flex: 1; }
  .aero-boot { margin: auto; max-width: 320px; padding: 24px; text-align: center; font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #4E5B76; }
  .aero-boot b { display: block; color: #18223A; font-size: 18px; margin-bottom: 6px; }
</style>
<div id="root"></div>
<script>
  (function () {
    // Pin relative URLs to this page's folder before the address is reset below.
    try {
      var dir = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
      var base = document.createElement('base');
      base.href = dir;
      document.head.appendChild(base);
      window.__AERO_BASE__ = dir;
    } catch (e) {}
    // Expo Router reads the route from the address: start at the home route.
    try { history.replaceState(null, '', '/' + location.hash); } catch (e) {}
    var lastError = '';
    window.addEventListener('error', function (ev) {
      lastError = (ev && (ev.message || (ev.target && (ev.target.src || ev.target.href)))) || 'error';
    }, true);
    setTimeout(function () {
      var r = document.getElementById('root');
      if (r && !r.children.length) {
        r.innerHTML = '<div class="aero-boot"><b>No se pudo cargar Aero</b>Revisa tu conexión y vuelve a abrir la página.<br><small></small></div>';
        r.querySelector('small').textContent = lastError;
      }
    }, 15000);
  })();
</script>
${scripts.map((s) => `<script src="${s}" defer></script>`).join('\n')}
`;
fs.writeFileSync(path.join(out, 'index.html'), entry);
fs.writeFileSync(path.join(out, 'files.json'), JSON.stringify(published.sort(), null, 2));
console.log(`Preview written to ${path.relative(root, out)} (${published.length} files + index.html)`);
