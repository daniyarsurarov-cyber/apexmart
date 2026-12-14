'use strict';
// Quick static check: syntax of every JS file, valid JSON data, every file linked from index.html exists.
// Run: npm run check
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
let bad = 0;
const fail = m => { bad++; console.error('✗ ' + m); };

const js = ['src/server.js', 'src/db.js', 'public/sw.js', 'scripts/check.js', 'test/api.test.js', ...fs.readdirSync(path.join(root, 'public/js')).filter(f => f.endsWith('.js')).map(f => 'public/js/' + f)];
for (const f of js) {
  try { execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' }); } catch (e) { fail(f + ': ' + String(e.stderr).split('\n').slice(0, 5).join(' ')); }
}
for (const f of ['catalog/products.json', 'catalog/prices.json', 'public/manifest.webmanifest', 'package.json']) {
  try { JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')); } catch (e) { fail(f + ': ' + e.message); }
}
const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
for (const [, f] of html.matchAll(/(?:src|href)="((?:js|css|img)\/[^"?]+|[a-z0-9-]+\.webmanifest)"/g)) {
  if (!fs.existsSync(path.join(root, 'public', f))) fail('index.html links a missing file: ' + f);
}
if (/<script>(?!\s*$)/.test(html)) fail('index.html has inline <script> code: keep scripts in js/');
console.log(bad ? `\n${bad} problem(s)` : `✓ ${js.length} JS files, JSON data and index.html links are OK`);
process.exit(bad ? 1 : 0);
