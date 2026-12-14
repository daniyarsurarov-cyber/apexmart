'use strict';
const express = require('express'), http = require('http'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const mk = require('./db');
const ROOT = path.join(__dirname, '..'), PUB = path.join(ROOT, 'public'), CATALOG = path.join(ROOT, 'catalog');
const compression = require('compression');
let db = mk.pick();

const PORT = process.env.PORT || 3000, ADMIN = process.env.ADMIN_KEY || '';
// ALLOWED_ORIGIN: empty/unset = same origin only (the site is served by this server); "*" = any; or a comma-separated list
const ORIGIN = (process.env.ALLOWED_ORIGIN || '').trim();
const allow = ORIGIN.split(',').map(x => x.trim()).filter(x => x && x !== '*');
const app = express(), srv = http.createServer(app);
const io = require('socket.io')(srv, { cors: { origin: ORIGIN === '*' ? true : allow.length ? allow : false }, maxHttpBufferSize: 1e5 });

// Content-Security-Policy: only our own files plus the few external services the site uses.
// 'unsafe-inline' stays for scripts because the page uses inline onclick handlers.
const apiOrigin = (() => { try { return process.env.PUBLIC_URL ? new URL(process.env.PUBLIC_URL).origin : ''; } catch (e) { return ''; } })();
const CSP = ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com", "connect-src 'self' ws: wss: https://api.open-meteo.com" + (apiOrigin ? ' ' + apiOrigin : ''),
  "font-src 'self' data:", "object-src 'none'", "base-uri 'self'", "frame-ancestors 'self'", "form-action 'self' https://wa.me"].join('; ');

app.disable('x-powered-by');
app.set('trust proxy', 1);

// ---- helpers
const clean = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const phoneOK = p => /^\+?[0-9\s()-]{9,16}$/.test(p);
const idOK = id => /^u[a-z0-9]{4,20}$/.test(id);
const tokOK = t => typeof t === 'string' && /^[a-f0-9]{32,64}$/.test(t);
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(sha(a)), y = Buffer.from(sha(b)); return crypto.timingSafeEqual(x, y); };
const wrap = f => (q, r, n) => f(q, r, n).catch(e => { console.error(e); r.status(500).json({ error: 'server error' }); });

// Fixed-window rate limiter: each key gets its own window, old keys are swept, map size is capped.
function limiter(max, windowMs = 3600e3) {
  const hits = new Map();
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now - v.t > windowMs) hits.delete(k); }, Math.min(windowMs, 600e3)).unref();
  const take = key => {
    const now = Date.now(); let v = hits.get(key);
    if (!v || now - v.t > windowMs) { if (hits.size > 50000) hits.clear(); v = { t: now, c: 0 }; hits.set(key, v); }
    return ++v.c <= max;
  };
  const mw = (q, r, n) => (take(q.ip + ' ' + q.route.path) ? n() : r.status(429).json({ error: 'too many requests' }));
  mw.take = take;
  return mw;
}

// Admin: key only from the x-admin-key header, constant-time compare, brute-force lockout per IP.
const adminFails = limiter(10, 15 * 60e3);
const adminOnly = (q, r, n) => {
  const k = q.get('x-admin-key') || '';
  if (ADMIN && k && safeEq(k, ADMIN)) return n();
  if (!adminFails.take(q.ip)) return r.status(429).json({ error: 'too many attempts, try later' });
  r.sendStatus(403);
};
const isAdmin = q => !!ADMIN && !!q.get('x-admin-key') && safeEq(q.get('x-admin-key'), ADMIN);

// Identity: a client id is bound to a secret token the first time it is used ("claim").
// After that only the holder of the token can act as that id (chat, DMs, profile).
async function owns(id, tok) {
  if (!idOK(id) || !tokOK(tok)) return false;
  return db.claimId(id, sha(tok));
}

app.use((q, r, n) => {
  const o = q.headers.origin;
  if (o && (ORIGIN === '*' || allow.includes(o))) r.set('Access-Control-Allow-Origin', ORIGIN === '*' ? '*' : o);
  r.set({ 'Access-Control-Allow-Headers': 'Content-Type,x-admin-key', 'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', 'Content-Security-Policy': CSP });
  if (o && ORIGIN !== '*' && allow.includes(o)) r.vary('Origin');
  if (q.method === 'OPTIONS') return r.sendStatus(204);
  n();
});
app.use(compression());
app.use(express.json({ limit: '3mb' }));

// ---- catalog (server-side source of truth for prices)
const products = JSON.parse(fs.readFileSync(path.join(CATALOG, 'products.json'), 'utf8'));
const PRICE = new Map(products.items.map(x => [String(x[0]), Number(x[4]) || 0]));

// ---- pages and static files
const send = (f, opt) => (q, r) => r.sendFile(path.join(PUB, f), opt || {});
const sendCatalog = (f, opt) => (q, r) => r.sendFile(path.join(CATALOG, f), opt || {});
app.get('/healthz', (q, r) => r.json({ ok: true, db: db.kind, uptime: Math.round(process.uptime()) }));
// css/ and js/ are cached for a year; index.html links them with ?v=<content hash>, so a new deploy busts the cache.
const fileHash = f => crypto.createHash('sha1').update(fs.readFileSync(path.join(PUB, f))).digest('hex').slice(0, 10);
const indexHtml = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8')
  .replace(/(src|href)="((?:js|css)\/[a-z0-9.-]+\.(?:js|css))"/g, (m, a, f) => a + '="' + f + '?v=' + fileHash(f) + '"');
const longCache = { maxAge: '365d', immutable: true, index: false, fallthrough: false };
app.use('/js', express.static(path.join(PUB, 'js'), longCache));
app.use('/css', express.static(path.join(PUB, 'css'), longCache));
app.use('/img', express.static(path.join(PUB, 'img'), { maxAge: '7d', index: false, fallthrough: false }));
const META = {
  ky: { t: 'ApexMart — Кыргызстандын агромаркетплейси', d: 'Түшүм, үрөн, мал, агроном кызматтары, базар баалары жана топурак анализи — бир тиркемеде.' },
  ru: { t: 'ApexMart — агромаркетплейс Кыргызстана', d: 'Урожай, семена, скот, услуги агрономов, рыночные цены и анализ почвы в одном приложении.' },
  tr: { t: 'ApexMart — Kırgızistan tarım pazarı', d: 'Ürün, tohum, hayvan, ziraat uzmanı hizmetleri, pazar fiyatları ve toprak analizi tek uygulamada.' }
};
const safeHost = h => (/^[a-z0-9.-]+(:\d{1,5})?$/i.test(h || '') ? h : 'localhost');
const baseOf = q => (process.env.PUBLIC_URL || (q.protocol === 'http' ? 'http' : 'https') + '://' + safeHost(q.get('host'))).replace(/\/$/, '');
const pages = new Map(); // rendered page cache per base+lang
app.get(['/', '/index.html'], (q, r) => {
  const base = baseOf(q), lang = META[q.query.lang] ? q.query.lang : 'ky', key = base + '|' + lang;
  if (!pages.has(key)) {
    const m = META[lang], self = base + '/' + (lang === 'ky' ? '' : '?lang=' + lang);
    if (pages.size > 50) pages.clear();
    pages.set(key, indexHtml
      .replace('<html lang="ky">', '<html lang="' + lang + '">')
      .replace(/<title>.*?<\/title>/, '<title>' + m.t + '</title>')
      .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + m.d + '">')
      .replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + m.t + '">')
      .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + m.d + '">')
      .replace('<link rel="canonical" href="__BASE__/">', '<link rel="canonical" href="' + self + '">')
      .replace('<meta property="og:url" content="__BASE__/">', '<meta property="og:url" content="' + self + '">')
      .replace(/__BASE__/g, base));
  }
  r.set('Cache-Control', 'no-cache'); r.type('html'); r.send(pages.get(key));
});
app.get('/robots.txt', (q, r) => { r.type('text/plain'); r.send('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ' + baseOf(q) + '/sitemap.xml\n'); });
app.get('/sitemap.xml', (q, r) => {
  const b = baseOf(q), u = l => b + '/' + (l === 'ky' ? '' : '?lang=' + l), L = ['ky', 'ru', 'tr'];
  const alt = L.map(l => '<xhtml:link rel="alternate" hreflang="' + l + '" href="' + u(l) + '"/>').join('');
  r.type('application/xml');
  r.send('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + L.map(l => '<url><loc>' + u(l) + '</loc>' + alt + '<changefreq>daily</changefreq></url>').join('') + '</urlset>');
});
app.get('/sw.js', send('sw.js', { maxAge: 0, headers: { 'Service-Worker-Allowed': '/' } }));
app.get('/manifest.webmanifest', send('manifest.webmanifest', { maxAge: '7d' }));
app.get('/admin', send('admin.html', { headers: { 'Cache-Control': 'no-store' } }));
app.get('/api/products', sendCatalog('products.json', { maxAge: '1h' }));
app.get('/api/prices', sendCatalog('prices.json', { maxAge: '1h' }));

// ---- API
app.post('/api/users', limiter(60), wrap(async (q, r) => {
  const b = q.body || {}, u = { id: clean(b.id, 24), name: clean(b.name, 60), phone: clean(b.phone, 20), role: Math.max(0, Math.min(3, parseInt(b.role) || 0)), region: clean(b.region, 40) };
  if (!idOK(u.id) || u.name.length < 2 || !phoneOK(u.phone)) return r.status(400).json({ error: 'invalid' });
  if (!(await owns(u.id, b.tok))) return r.status(403).json({ error: 'not your id' });
  await db.upsertUser(u); r.json({ ok: true });
}));

app.post('/api/leads', limiter(60), wrap(async (q, r) => {
  const b = q.body || {}, type = ['order', 'lead', 'chat'].includes(b.type) ? b.type : null;
  if (!type) return r.status(400).json({ error: 'type' });
  let items, total = 0;
  if (b.items && typeof b.items === 'object' && !Array.isArray(b.items)) {
    items = {};
    for (const [k, v] of Object.entries(b.items).slice(0, 50)) {
      const id = clean(k, 6), n = Math.min(99, Math.max(0, parseInt(v) || 0));
      if (!PRICE.has(id) || !n) continue;
      items[id] = n; total += PRICE.get(id) * n; // total is computed from server prices, never trusted from the client
    }
  }
  const l = { type, name: clean(b.name, 60), phone: clean(b.phone, 20), service: clean(b.service, 80), note: clean(b.note, 500), total, items };
  if (type !== 'chat' && (l.name.length < 2 || !phoneOK(l.phone))) return r.status(400).json({ error: 'invalid' });
  if (type === 'order' && (!items || !Object.keys(items).length)) return r.status(400).json({ error: 'empty order' });
  await db.addLead(l); r.json({ ok: true, total });
}));
app.get('/api/leads', adminOnly, wrap(async (q, r) => {
  r.json({ items: await db.listLeads(Math.min(+q.query.limit || 100, 500)) });
}));

const imgOK = x => typeof x === 'string' && x.length < 500000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x);
app.post('/api/listings', limiter(20), wrap(async (q, r) => {
  const b = q.body || {};
  const l = { userId: clean(b.userId, 24), name: clean(b.name, 80), category: clean(b.category, 40), price: Number(b.price), unit: clean(b.unit, 20), qty: clean(b.qty, 40), region: clean(b.region, 40), description: clean(b.description, 1000), phone: clean(b.phone, 20), images: (Array.isArray(b.images) ? b.images : []).filter(imgOK).slice(0, 3) };
  if (l.name.length < 2 || !(l.price > 0) || l.price > 1e9) return r.status(400).json({ error: 'invalid' });
  if (l.userId && !(await owns(l.userId, b.tok))) l.userId = ''; // never attribute a listing to someone else's id
  const id = await db.addListing(l); r.json({ ok: true, id, status: 'pending' });
}));
app.get('/api/listings', wrap(async (q, r, n) => {
  if (q.get('x-admin-key')) return adminOnly(q, r, async () => {
    const st = ['pending', 'approved', 'rejected'].includes(q.query.status) ? q.query.status : null;
    r.json({ items: await db.listListings(st, Math.min(+q.query.limit || 50, 200)) });
  });
  // public list: approved only, no phones, only the cover photo (keeps the response small)
  // photos are not inlined: the list carries short links to /api/listings/:id/img/:n
  const rows = await db.listListings('approved', Math.min(+q.query.limit || 50, 100), true);
  r.set('Cache-Control', 'public, max-age=60');
  r.json({ items: rows.map(x => ({ id: x.id, name: x.name, category: x.category, price: x.price, qty: x.qty, region: x.region, description: x.description, images: Array.from({ length: x.imgCount || 0 }, (_, i) => '/api/listings/' + x.id + '/img/' + i), t: x.t })) });
}));
app.get('/api/listings/:id/img/:n', limiter(3000), wrap(async (q, r) => {
  const id = parseInt(q.params.id), n = parseInt(q.params.n);
  if (!(id > 0) || !(n >= 0 && n < 3)) return r.sendStatus(404);
  const d = await db.getListingImage(id, n); // only for approved listings
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(d || '');
  if (!m) return r.sendStatus(404);
  r.set('Cache-Control', 'public, max-age=86400'); r.type(m[1]); r.send(Buffer.from(m[2], 'base64'));
}));
app.patch('/api/listings/:id', adminOnly, wrap(async (q, r) => {
  const st = (q.body || {}).status;
  if (!['pending', 'approved', 'rejected'].includes(st)) return r.status(400).json({ error: 'status' });
  (await db.setListingStatus(q.params.id, st)) ? r.json({ ok: true }) : r.sendStatus(404);
}));

app.post('/api/passports', limiter(60), wrap(async (q, r) => {
  const b = q.body || {};
  if (!b.passport || typeof b.passport !== 'object' || Array.isArray(b.passport) || JSON.stringify(b.passport).length > 5000) return r.status(400).json({ error: 'invalid' });
  const userId = clean(b.userId, 24);
  await db.addPassport({ userId: userId && (await owns(userId, b.tok)) ? userId : '', passport: b.passport }); r.json({ ok: true });
}));

const EV = ['visit', 'view', 'search', 'cart_add', 'signup', 'listing', 'install', 'error', 'product_view', 'order', 'lead', 'share'];
app.post('/api/events', limiter(2000), wrap(async (q, r) => {
  const b = q.body || {}, e = { type: EV.includes(b.type) ? b.type : null, uid: clean(b.uid, 24), src: clean(b.src, 30), meta: clean(b.meta, 60) };
  if (!e.type || !idOK(e.uid)) return r.status(400).json({ error: 'invalid' });
  await db.addEvent(e); r.json({ ok: true });
}));
app.get('/api/stats', adminOnly, wrap(async (q, r) => {
  r.json(await db.stats(Math.min(Math.max(+q.query.days || 7, 1), 90)));
}));

app.use('/api', (q, r) => r.status(404).json({ error: 'not found' }));
app.use((e, q, r, n) => r.status(e && e.status >= 400 && e.status < 500 ? e.status : 400).json({ error: e && e.status === 404 ? 'not found' : 'bad request' }));

// ---- realtime chat
const sockIp = s => (s.handshake.headers['x-forwarded-for'] || s.handshake.address || '').split(',')[0].trim();
const helloFails = limiter(30, 15 * 60e3);
io.on('connection', s => {
  s.on('hello', async u => {
    const id = clean(u && u.id, 24);
    if (!helloFails.take(sockIp(s))) return s.emit('auth_error', 'too many attempts');
    let ok = false;
    try { ok = await owns(id, u && u.tok); } catch (e) { console.error('claimId', e.message); }
    if (s.uid) s.leave('u:' + s.uid);
    if (!ok) { s.uid = null; return s.emit('auth_error', 'id is bound to another device'); }
    s.uid = id; s.join('u:' + id);
  });
  s.on('global:msg', async m => {
    const now = Date.now(), text = clean(m && m.text, 500);
    if (!text || now - (s.last || 0) < 800) return; s.last = now;
    const msg = { id: now + crypto.randomBytes(3).toString('hex'), from: s.uid || 'guest', name: clean(m.name, 40) || 'Конок', text, t: now };
    try { await db.addMessage(msg); } catch (e) { console.error('addMessage', e.message); }
    io.emit('global:msg', msg);
  });
  s.on('dm', d => {
    const now = Date.now(), text = clean(d && d.msg && d.msg.text, 500), to = clean(d && d.to, 24);
    // only a verified sender may send DMs, rate-limited like the global chat
    if (!s.uid || !text || !idOK(to) || now - (s.lastDm || 0) < 800) return; s.lastDm = now;
    io.to('u:' + to).emit('dm', { msg: { id: now + crypto.randomBytes(3).toString('hex'), from: s.uid, name: clean(d.msg.name, 40) || 'Конок', text, t: now } });
  });
  s.on('disconnect', () => io.emit('online', io.engine.clientsCount));
  db.recentMessages(100).then(h => s.emit('global:history', h)).catch(() => s.emit('global:history', []));
  io.emit('online', io.engine.clientsCount);
});

if (!ADMIN) console.warn('ADMIN_KEY is not set: /admin is disabled');
const start = () => srv.listen(PORT, '0.0.0.0', () => console.log(`ApexMart on :${PORT} (db: ${db.kind})`));
db.init().catch(async e => { console.error('DB init failed, falling back to JSON file:', e.message); db = mk.json(); await db.init(); }).then(start);
process.on('unhandledRejection', e => console.error('unhandledRejection', e && e.message));
process.on('SIGTERM', () => srv.close(() => process.exit(0)));
module.exports = { app, srv };
