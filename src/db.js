'use strict';
const fs = require('fs'), path = require('path');

// ---------- JSON file store (zero dependencies, used when DATABASE_URL is not set) ----------
function json() {
  const file = path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'db.json');
  let db = { users: {}, owners: {}, listings: [], leads: [], messages: [], passports: [], events: [], seq: 1 }, timer = null;
  try { fs.mkdirSync(path.dirname(file), { recursive: true }); db = { ...db, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch (e) {}
  const save = () => { clearTimeout(timer); timer = setTimeout(() => { try { fs.writeFileSync(file + '.tmp', JSON.stringify(db)); fs.renameSync(file + '.tmp', file); } catch (e) { console.error('db save failed:', e.message); } }, 300); };
  return {
    kind: 'json-file',
    async init() {},
    async claimId(id, h) { if (!db.owners) db.owners = {}; if (!db.owners[id]) { db.owners[id] = h; save(); return true; } return db.owners[id] === h; },
    async upsertUser(u) { db.users[u.id] = { ...db.users[u.id], ...u, updated: Date.now() }; save(); },
    async addLead(l) { db.leads.unshift({ id: db.seq++, t: Date.now(), ...l }); db.leads = db.leads.slice(0, 2000); save(); },
    async listLeads(n) { return db.leads.slice(0, n); },
    async addEvent(e) { db.events.push({ t: Date.now(), ...e }); if (db.events.length > 20000) db.events = db.events.slice(-20000); save(); },
    async stats(days) {
      const ev = db.events.filter(x => x.t >= Date.now() - days * 864e5), types = {};
      ev.forEach(x => { types[x.type] = (types[x.type] || 0) + 1; });
      const top = (arr, f, k) => { const m = {}; arr.forEach(x => { const v = f(x); if (v) m[v] = (m[v] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([v, c]) => ({ [k]: v, c })); };
      const visits = ev.filter(x => x.type === 'visit'), dm = {};
      const stage = t => new Set(ev.filter(x => x.type === t).map(x => x.uid)).size;
      const funnel = { visit: stage('visit'), product_view: stage('product_view'), cart_add: stage('cart_add'), order: stage('order') };
      visits.forEach(x => { const k = new Date(x.t).toISOString().slice(0, 10); dm[k] = (dm[k] || 0) + 1; });
      return { funnel, products: top(ev.filter(x => x.type === 'product_view'), x => x.meta, 'meta'), types, visitors: new Set(ev.map(x => x.uid)).size, days: Object.entries(dm).sort().map(([d, c]) => ({ d, c })), sources: top(visits, x => x.src, 'src'), searches: top(ev.filter(x => x.type === 'search'), x => x.meta, 'meta'), totals: { users: Object.keys(db.users).length, listings: db.listings.length, leads: db.leads.length } };
    },
    async addListing(l) { const x = { id: db.seq++, status: 'pending', t: Date.now(), ...l }; db.listings.unshift(x); save(); return x.id; },
    async listListings(st, n, lite) { const a = db.listings.filter(x => !st || x.status === st).slice(0, n); return lite ? a.map(({ images, phone, ...x }) => ({ ...x, imgCount: (images || []).length })) : a; },
    async getListingImage(id, k) { const x = db.listings.find(y => y.id === id && y.status === 'approved'); return x && (x.images || [])[k] || null; },
    async setListingStatus(id, st) { const x = db.listings.find(y => y.id === +id); if (!x) return false; x.status = st; save(); return true; },
    async addMessage(m) { db.messages.push(m); db.messages = db.messages.slice(-500); save(); },
    async recentMessages(n) { return db.messages.slice(-n); },
    async addPassport(p) { db.passports.unshift({ id: db.seq++, t: Date.now(), ...p }); db.passports = db.passports.slice(0, 2000); save(); }
  };
}

// ---------- PostgreSQL store (used when DATABASE_URL is set, e.g. Render Postgres) ----------
function pg() {
  const { Pool } = require('pg'), url = process.env.DATABASE_URL;
  const pool = new Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1|@[a-z0-9-]+(:\d+)?\//i.test(url) || process.env.PGSSL === 'off' ? false : { rejectUnauthorized: process.env.PGSSL_STRICT === '1' } });
  const q = (t, p) => pool.query(t, p);
  return {
    kind: 'postgres',
    async init() {
      await q(`create table if not exists users(id text primary key, name text, phone text, role int, region text, updated_at timestamptz default now());
        create table if not exists listings(id serial primary key, user_id text, name text, category text, price numeric, unit text, qty text, region text, description text, phone text, images jsonb default '[]', status text default 'pending', created_at timestamptz default now());
        create table if not exists leads(id serial primary key, type text, payload jsonb, created_at timestamptz default now());
        create table if not exists messages(id text primary key, uid text, name text, text text, t bigint);
        create table if not exists passports(id serial primary key, user_id text, payload jsonb, created_at timestamptz default now());
        create index if not exists listings_status_idx on listings(status, id desc);
        create table if not exists owners(id text primary key, tok_hash text not null, created_at timestamptz default now());
        create table if not exists events(id bigserial primary key, type text, uid text, src text, meta text, created_at timestamptz default now());
        create index if not exists events_created_idx on events(created_at);`);
    },
    async claimId(id, h) { await q('insert into owners(id,tok_hash) values($1,$2) on conflict(id) do nothing', [id, h]); const r = await q('select tok_hash from owners where id=$1', [id]); return !!r.rows[0] && r.rows[0].tok_hash === h; },
    async upsertUser(u) { await q('insert into users(id,name,phone,role,region) values($1,$2,$3,$4,$5) on conflict(id) do update set name=$2, phone=$3, role=$4, region=$5, updated_at=now()', [u.id, u.name, u.phone, u.role, u.region]); },
    async addLead(l) { await q('insert into leads(type,payload) values($1,$2)', [l.type, JSON.stringify(l)]); },
    async addEvent(e) { await q('insert into events(type,uid,src,meta) values($1,$2,$3,$4)', [e.type, e.uid, e.src, e.meta]); },
    async stats(days) {
      const w = "created_at > now() - ($1::text || ' days')::interval", a = [String(days)];
      const [t, v, dd, sr, se, u, li, le, fu, tp] = await Promise.all([
        q(`select type, count(*)::int c from events where ${w} group by type`, a),
        q(`select count(distinct uid)::int c from events where ${w}`, a),
        q(`select to_char(created_at::date,'YYYY-MM-DD') d, count(*)::int c from events where type='visit' and ${w} group by 1 order by 1`, a),
        q(`select src, count(*)::int c from events where type='visit' and ${w} group by src order by c desc limit 10`, a),
        q(`select meta, count(*)::int c from events where type='search' and ${w} group by meta order by c desc limit 10`, a),
        q('select count(*)::int c from users'), q('select count(*)::int c from listings'), q('select count(*)::int c from leads'),
        q(`select count(distinct uid) filter (where type='visit')::int visit, count(distinct uid) filter (where type='product_view')::int product_view, count(distinct uid) filter (where type='cart_add')::int cart_add, count(distinct uid) filter (where type='order')::int "order" from events where ${w}`, a),
        q(`select meta, count(*)::int c from events where type='product_view' and ${w} group by meta order by c desc limit 10`, a)]);
      return { funnel: fu.rows[0], products: tp.rows, types: Object.fromEntries(t.rows.map(r => [r.type, r.c])), visitors: v.rows[0].c, days: dd.rows, sources: sr.rows, searches: se.rows, totals: { users: u.rows[0].c, listings: li.rows[0].c, leads: le.rows[0].c } };
    },
    async listLeads(n) { return (await q('select id, payload, extract(epoch from created_at)*1000 as t from leads order by id desc limit $1', [n])).rows.map(r => ({ id: r.id, t: Math.round(r.t), ...r.payload })); },
    async addListing(l) { return (await q('insert into listings(user_id,name,category,price,unit,qty,region,description,phone,images) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id', [l.userId, l.name, l.category, l.price, l.unit, l.qty, l.region, l.description, l.phone, JSON.stringify(l.images || [])])).rows[0].id; },
    async listListings(st, n, lite) {
      const img = lite ? 'jsonb_array_length(images)::int as "imgCount"' : 'phone, images';
      return (await q('select id, user_id as "userId", name, category, price::float8 as price, unit, qty, region, description, ' + img + ', status, extract(epoch from created_at)*1000 as t from listings where ($1::text is null or status=$1) order by id desc limit $2', [st, n])).rows;
    },
    async getListingImage(id, k) { const r = await q("select images->>$2::int as d from listings where id=$1 and status='approved'", [id, k]); return r.rows[0] ? r.rows[0].d : null; },
    async setListingStatus(id, st) { return (await q('update listings set status=$2 where id=$1', [+id, st])).rowCount > 0; },
    async addMessage(m) { await q('insert into messages(id,uid,name,text,t) values($1,$2,$3,$4,$5) on conflict do nothing', [m.id, m.from, m.name, m.text, m.t]); },
    async recentMessages(n) { return (await q('select id, uid as "from", name, text, t::float8 as t from (select * from messages order by t desc limit $1) s order by t', [n])).rows; },
    async addPassport(p) { await q('insert into passports(user_id,payload) values($1,$2)', [p.userId, JSON.stringify(p.passport || {})]); }
  };
}

function pick() {
  if (process.env.DATABASE_URL) { try { return pg(); } catch (e) { console.error('pg module missing, using JSON file:', e.message); } }
  return json();
}
module.exports = { pick, json, pg };
