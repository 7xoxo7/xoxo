#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const isDev = process.argv.includes('--dev');

const requireShim = 'var require=function(m){' +
  'var g={"preact":self.preact,"preact/hooks":self.preactHooks};' +
  'if(g[m])return g[m];' +
  'throw new Error("Module not found: "+m)};';

const result = await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/admin/main.jsx')],
  bundle: true,
  format: 'iife',
  minify: !isDev,
  jsxFactory: 'h',
  jsxFragment: 'Fragment',
  external: ['preact', 'preact/hooks'],
  banner: { js: requireShim },
  define: { 'process.env.NODE_ENV': isDev ? '"development"' : '"production"' },
  write: false,
  target: 'es2020',
});
const js = result.outputFiles[0].text;

const cssFiles = ['tokens.css', 'base.css', 'ui.css', 'admin.css'];
let css = '';
for (const f of cssFiles) {
  const p = path.join(ROOT, 'src/styles', f);
  if (existsSync(p)) css += readFileSync(p, 'utf8') + '\n';
}

const dist = path.join(ROOT, 'dist/admin');
mkdirSync(dist, { recursive: true });

writeFileSync(path.join(dist, 'app.js'), js);
writeFileSync(path.join(dist, 'app.css'), css);

const html = [
  '<!DOCTYPE html>',
  '<html lang="ar" dir="rtl">',
  '<head>',
  '<meta charset="UTF-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
  '<meta name="robots" content="noindex, nofollow">',
  '<title>يولا — لوحة التحكم</title>',
  '<link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>',
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Readex+Pro:wght@300;400;500;600;700&display=swap">',
  '<link rel="stylesheet" href="/admin/app.css">',
  '<style>html,body{background:#19204A;margin:0}</style>',
  '</head>',
  '<body>',
  '<div id="app"></div>',
  '<script src="https://unpkg.com/preact@10/dist/preact.umd.js"></' + 'script>',
  '<script src="https://unpkg.com/preact@10/hooks/dist/hooks.umd.js"></' + 'script>',
  '<script src="/admin/app.js"></' + 'script>',
  '</body>',
  '</html>',
].join('\n');

writeFileSync(path.join(dist, 'index.html'), html);

const jsKB = Math.round(js.length / 1024);
const cssKB = Math.round(css.length / 1024);
console.log('admin built: app.js ' + jsKB + ' KB, app.css ' + cssKB + ' KB');
