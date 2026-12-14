'use strict';
// Run: npm test   (starts the real server on a free port with a temporary JSON database)
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { io } = require('socket.io-client');

const PORT = 3900 + Math.floor(Math.random() * 500), BASE = 'http://127.0.0.1:' + PORT, KEY = 'test-admin-key-123';
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'apexmart-'));
let proc;
const tok = () => crypto.randomBytes(24).toString('hex');
const post = (p, b, h = {}) => fetch(BASE + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(b) });
const sock = () => io(BASE, { transports: ['websocket'], forceNew: true });
const wait = ms => new Promise(r => setTimeout(r, ms));

before(async () => {
  const env = { ...process.env, PORT: String(PORT), ADMIN_KEY: KEY, DATA_DIR: DATA };
  // set TEST_DATABASE_URL to run the same tests against PostgreSQL (CI does this)
  if (process.env.TEST_DATABASE_URL) env.DATABASE_URL = process.env.TEST_DATABASE_URL; else delete env.DATABASE_URL;
  proc = spawn(process.execPath, [path.join(__dirname, '..', 'src', 'server.js')], { env, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE + '/healthz')).ok) return; } catch (e) {} await wait(100); }
  throw new Error('server did not start');
});
after(() => { proc && proc.kill(); fs.rmSync(DATA, { recursive: true, force: true }); });

test('health and pages', async () => {
  const h = await (await fetch(BASE + '/healthz')).json();
  assert.strictEqual(h.ok, true);
  assert.strictEqual(h.db, process.env.TEST_DATABASE_URL ? 'postgres' : 'json-file');
  const ru = await (await fetch(BASE + '/?lang=ru')).text();
  assert.match(ru, /<html lang="ru">/);
  assert.match(ru, /агромаркетплейс Кыргызстана/);
  for (const f of ['/img/logo.png', '/img/hero.jpg', '/img/icon-512.png', '/manifest.webmanifest', '/sw.js', '/api/prices', '/sitemap.xml', '/robots.txt', '/api/products', '/admin']) assert.strictEqual((await fetch(BASE + f)).status, 200, f);
});

test('profile: only the token owner can change it', async () => {
  const t = tok(), id = 'utest' + Date.now().toString(36);
  assert.strictEqual((await post('/api/users', { id, tok: t, name: 'Asan', phone: '+996555123456' })).status, 200);
  assert.strictEqual((await post('/api/users', { id, tok: tok(), name: 'Hacker', phone: '+996555000000' })).status, 403);
  assert.strictEqual((await post('/api/users', { id, name: 'NoToken', phone: '+996555000000' })).status, 403);
  assert.strictEqual((await post('/api/users', { id, tok: t, name: 'Asan Updated', phone: '+996555123456' })).status, 200);
});

test('admin: header only, wrong key rejected, brute force locked', async () => {
  assert.strictEqual((await fetch(BASE + '/api/leads?key=' + KEY)).status, 403, 'query key must not work');
  assert.strictEqual((await fetch(BASE + '/api/leads', { headers: { 'x-admin-key': KEY } })).status, 200);
  const codes = [];
  for (let i = 0; i < 15; i++) codes.push((await fetch(BASE + '/api/stats', { headers: { 'x-admin-key': 'wrong' + i } })).status);
  assert.ok(codes.includes(429), 'expected lockout after repeated wrong keys, got ' + codes.join(','));
});

test('orders: total is calculated by the server', async () => {
  const r = await post('/api/leads', { type: 'order', name: 'Bakyt', phone: '+996700111222', items: { 1: 2, 999: 5 }, total: 1 });
  assert.strictEqual(r.status, 200);
  assert.strictEqual((await r.json()).total, 50); // product #1 costs 25, unknown product ignored, client total ignored
  assert.strictEqual((await post('/api/leads', { type: 'order', name: 'Bakyt', phone: '+996700111222', items: {} })).status, 400);
});

test('listings: moderation, phone hidden, photos served by link', async () => {
  const png = fs.readFileSync(path.join(__dirname, '..', 'public', 'img', 'icon-192.png')).toString('base64');
  const img = 'data:image/png;base64,' + png.slice(0, 1000).replace(/=+$/, '');
  const r = await (await post('/api/listings', { name: '<img src=x onerror=alert(1)>', price: 100, phone: '+996555999888', images: [img, img] })).json();
  assert.strictEqual(r.status, 'pending');
  let pub = (await (await fetch(BASE + '/api/listings')).json()).items;
  assert.ok(!pub.find(x => x.id === r.id), 'pending listing must not be public');
  assert.strictEqual((await fetch(BASE + '/api/listings/' + r.id + '/img/0')).status, 404, 'pending photo must not be public');
  assert.strictEqual((await fetch(BASE + '/api/listings/' + r.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-admin-key': KEY }, body: '{"status":"approved"}' })).status, 200);
  pub = (await (await fetch(BASE + '/api/listings')).json()).items;
  const x = pub.find(y => y.id === r.id);
  assert.ok(x, 'approved listing is public');
  assert.strictEqual(x.phone, undefined);
  assert.deepStrictEqual(x.images, ['/api/listings/' + r.id + '/img/0', '/api/listings/' + r.id + '/img/1']);
  const ir = await fetch(BASE + x.images[0]);
  assert.strictEqual(ir.status, 200);
  assert.strictEqual(ir.headers.get('content-type'), 'image/png');
  assert.strictEqual(Buffer.from(await ir.arrayBuffer()).subarray(1, 4).toString(), 'PNG');
  const adm = (await (await fetch(BASE + '/api/listings?status=approved', { headers: { 'x-admin-key': KEY } })).json()).items.find(y => y.id === r.id);
  assert.strictEqual(adm.phone, '+996555999888', 'admin sees the phone');
});

test('listings: cannot be posted in someone else\'s name', async () => {
  const id = 'uowner' + Date.now().toString(36), t = tok();
  assert.strictEqual((await post('/api/users', { id, tok: t, name: 'Owner', phone: '+996555123456' })).status, 200);
  const fake = await (await post('/api/listings', { userId: id, tok: tok(), name: 'Fake', price: 5 })).json();
  const real = await (await post('/api/listings', { userId: id, tok: t, name: 'Real', price: 5 })).json();
  const all = (await (await fetch(BASE + '/api/listings?status=pending', { headers: { 'x-admin-key': KEY } })).json()).items;
  assert.strictEqual(all.find(x => x.id === fake.id).userId, '');
  assert.strictEqual(all.find(x => x.id === real.id).userId, id);
});

test('front-end assets: versioned, long-cached, gzip, CSP', async () => {
  const res = await fetch(BASE + '/', { headers: { 'Accept-Encoding': 'gzip' } });
  const html = await res.text();
  assert.match(res.headers.get('content-security-policy') || '', /object-src 'none'/);
  const assets = [...html.matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)\?v=([0-9a-f]{10})"/g)];
  assert.ok(assets.length >= 16, 'all scripts and the stylesheet are versioned, found ' + assets.length);
  for (const [, f] of assets) {
    const a = await fetch(BASE + '/' + f + '?v=x', { headers: { 'Accept-Encoding': 'gzip' } });
    assert.strictEqual(a.status, 200, f);
    assert.match(a.headers.get('cache-control') || '', /immutable/, f);
  }
  const big = await fetch(BASE + '/js/02-i18n-gallery-avatar.js', { headers: { 'Accept-Encoding': 'gzip' } });
  assert.strictEqual(big.headers.get('content-encoding'), 'gzip');
  assert.strictEqual((await fetch(BASE + '/js/nope.js')).status, 404);
});

test('analytics: events and admin stats', async () => {
  const uid = 'ustat' + Date.now().toString(36);
  for (const [type, meta] of [['visit', ''], ['product_view', '3'], ['cart_add', '3'], ['search', 'картошка']]) assert.strictEqual((await post('/api/events', { type, uid, src: 'instagram', meta })).status, 200);
  assert.strictEqual((await post('/api/events', { type: 'hack', uid })).status, 400);
  const st = await (await fetch(BASE + '/api/stats?days=7', { headers: { 'x-admin-key': KEY } })).json();
  assert.ok(st.funnel.visit >= 1 && st.funnel.cart_add >= 1);
  assert.ok(st.sources.some(x => x.src === 'instagram'));
  assert.ok(st.searches.some(x => x.meta === 'картошка'));
  assert.ok(st.totals.users >= 1);
});

test('chat: a stolen id cannot read private messages', async () => {
  const id = 'uvictim' + Date.now().toString(36), victimTok = tok();
  const victim = sock(), attacker = sock(), sender = sock();
  const senderId = 'usender' + Date.now().toString(36), senderTok = tok();
  let attackerGot = false, victimGot = false, authError = '';
  attacker.on('dm', () => { attackerGot = true; });
  attacker.on('auth_error', e => { authError = e; });
  victim.on('dm', d => { victimGot = d.msg.text === 'secret' && d.msg.from === senderId; });
  victim.emit('hello', { id, tok: victimTok });
  sender.emit('hello', { id: senderId, tok: senderTok });
  await wait(300);
  attacker.emit('hello', { id, tok: tok() }); // attacker knows the id but not the token
  await wait(300);
  sender.emit('dm', { to: id, msg: { text: 'secret', name: 'S' } });
  await wait(400);
  [victim, attacker, sender].forEach(s => s.close());
  assert.ok(victimGot, 'victim receives the DM');
  assert.ok(!attackerGot, 'attacker must not receive the DM');
  assert.match(authError, /another device/);
});

test('chat: guests cannot send DMs', async () => {
  const target = 'utarget' + Date.now().toString(36), t = sock(), g = sock();
  let got = false; t.on('dm', () => { got = true; });
  t.emit('hello', { id: target, tok: tok() });
  await wait(300);
  g.emit('dm', { to: target, msg: { text: 'spam' } });
  await wait(300);
  t.close(); g.close();
  assert.ok(!got);
});
