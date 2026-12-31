const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { createRoomVM } = require('./room-vm');
function sanGG(g) {
  if (!g || typeof g !== 'object') return null;
  const w = {}, s = {}, a = {};
  if (g.w && typeof g.w === 'object') for (const k of Object.keys(g.w).slice(0, 48)) { const v = g.w[k] | 0; if (v > 0) w[String(k | 0)] = v; }
  if (g.s && typeof g.s === 'object') for (const k of Object.keys(g.s).slice(0, 48)) { const v = g.s[k] | 0; if (v > 0) s[String(k | 0)] = v; }
  if (g.a && typeof g.a === 'object') for (const k of Object.keys(g.a).slice(0, 48)) { const arr = g.a[k]; if (Array.isArray(arr)) a[String(k | 0)] = [arr[0] | 0, arr[1] | 0, arr[2] | 0, arr[3] | 0]; }
  return { w, s, a };
}
const bannedPids = new Set();
function badName(v) {
  const s = String(v || '').toLowerCase().replace(/0/g, 'o').replace(/[1!]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/7/g, 't').replace(/8/g, 'b').replace(/[^a-z]/g, '');
  const s2 = s.replace(/(.)\1+/g, '$1');
  const re = /(nigg|nig[ae]r?|niglet|fagg?ot|retard|chink|kike|spic|wetback|tranny|fuck|shit|bitch|cunt|whore|slut|dick|cock|pussy|penis|vagina|porn|nazi|hitler|kkk)/;
  return re.test(s) || re.test(s2);
}
let Pool = null;
try { ({ Pool } = require('pg')); } catch (e) {}

const PORT = process.env.PORT || 8080;
const DATABASE_URL = process.env.DATABASE_URL || '';
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LB_FILE = path.join(__dirname, 'leaderboard.json');
const PROF_FILE = path.join(__dirname, 'profiles.json');
const REQ_FILE = path.join(__dirname, 'requests.json');
const FR_FILE = path.join(__dirname, 'friends.json');
const SAVE_FILE = path.join(__dirname, 'saves.json');
const AUTH_FILE = path.join(__dirname, 'auth.json');

const rooms = new Map();
const lbMap = new Map();
const profMap = new Map();
const reqMap = new Map();
const accMap = new Map();
const frMap = new Map();
const saveMap = new Map();
const authMap = new Map();
function hashPw(pw, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const h = crypto.scryptSync(String(pw), s, 32).toString('hex');
  return { salt: s, hash: h };
}
function verifyPw(pw, rec) {
  if (!rec || !rec.salt || !rec.hash) return false;
  try {
    const a = Buffer.from(crypto.scryptSync(String(pw), rec.salt, 32).toString('hex'), 'hex');
    const b = Buffer.from(rec.hash, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (e) { return false; }
}
function saveAuth() {
  const buildAuth = () => {
    const out = {};
    authMap.forEach((v, k) => { if (v && typeof v === 'object') out[k] = v; });
    return out;
  };
  if (dbPool) { dbSaveKey('auth', buildAuth); return; }
  try { fs.writeFileSync(AUTH_FILE, JSON.stringify(buildAuth())); } catch (e) {}
}
function legacyExists(nu) {
  if (!nu || nu === 'PLAYER') return null;
  const sv = saveMap.get('name:' + nu);
  if (sv) return sv.id || '';
  for (const [, r] of lbMap) if (r && String(r.name || '').toUpperCase() === nu) return r.id || '';
  for (const [, r] of profMap) if (r && String(r.name || '').toUpperCase() === nu) return r.id || '';
  return null;
}
function ensureSeedAccounts() {
  if (!authMap.has('CHASEYCAKES')) {
    const { salt, hash } = hashPw('CTJVD699');
    const existingPid = legacyExists('CHASEYCAKES') || ('p_chasey_' + crypto.randomBytes(4).toString('hex'));
    authMap.set('CHASEYCAKES', { name: 'CHASEYCAKES', salt, hash, pid: existingPid, ts: Date.now() });
    saveAuth();
  }
}
let nextClientId = 1;

const dbPool = (Pool && DATABASE_URL) ? new Pool({
  connectionString: DATABASE_URL,
  ssl: DATABASE_URL.includes('localhost') || DATABASE_URL.includes('127.0.0.1') ? false : { rejectUnauthorized: false }
}) : null;
if (dbPool) dbPool.on('error', err => console.error('DB pool error:', err.message));
process.on('uncaughtException', err => console.error('Uncaught exception:', err && err.stack || err));
process.on('unhandledRejection', err => console.error('Unhandled rejection:', err));
const dbTimers = {};
function dbSaveKey(k, valFn) {
  if (!dbPool) return;
  clearTimeout(dbTimers[k]);
  dbTimers[k] = setTimeout(() => {
    dbPool.query(
      'INSERT INTO stixelshot_store (k, v, updated_at) VALUES ($1, $2::jsonb, $3) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, updated_at = EXCLUDED.updated_at',
      [k, JSON.stringify(valFn()), Date.now()]
    ).catch(err => console.error('DB save error', k, err.message));
  }, 250);
}
async function initDb() {
  if (!dbPool) return;
  try {
    await dbPool.query('CREATE TABLE IF NOT EXISTS stixelshot_store (k TEXT PRIMARY KEY, v JSONB NOT NULL, updated_at BIGINT NOT NULL)');
    const res = await dbPool.query('SELECT k, v FROM stixelshot_store');
    res.rows.forEach(row => {
      if (row.k === 'banned_pids' && Array.isArray(row.v)) {
        row.v.forEach(id => { if (id) bannedPids.add(String(id)); });
      }
    });
    let scrubbed = false;
    res.rows.forEach(row => {
      const v = row.v;
      if (row.k === 'lb' && Array.isArray(v)) {
        v.forEach(r => {
          if (!r || (!r.id && !r.name)) return;
          if (badName(r.name) || (r.id && bannedPids.has(r.id))) { if (r.id) bannedPids.add(r.id); scrubbed = true; return; }
          lbMap.set(r.id || r.name.toUpperCase(), r);
        });
      } else if (row.k === 'profs' && Array.isArray(v)) {
        v.forEach(r => {
          if (!r || !r.id) return;
          if (badName(r.name) || bannedPids.has(r.id)) { bannedPids.add(r.id); scrubbed = true; return; }
          profMap.set(r.id, r);
        });
      } else if (row.k === 'reqs' && v && typeof v === 'object') {
        if (v.req && typeof v.req === 'object') Object.keys(v.req).forEach(k => { if (Array.isArray(v.req[k])) reqMap.set(k, v.req[k]); });
        if (v.acc && typeof v.acc === 'object') Object.keys(v.acc).forEach(k => { if (Array.isArray(v.acc[k])) accMap.set(k, v.acc[k]); });
      } else if (row.k === 'friends' && v && typeof v === 'object') {
        Object.keys(v).forEach(k => { if (Array.isArray(v[k])) frMap.set(k, v[k]); });
      } else if (row.k === 'auth' && v && typeof v === 'object') {
        Object.keys(v).forEach(k => { if (v[k] && typeof v[k] === 'object') authMap.set(k.toUpperCase(), v[k]); });
      } else if (row.k === 'saves' && v && typeof v === 'object') {
        Object.keys(v).forEach(k => {
          const sv = v[k];
          if (!sv || typeof sv !== 'object') return;
          if (badName(sv.name) || (sv.id && bannedPids.has(sv.id)) || bannedPids.has(k)) { if (sv.id) bannedPids.add(sv.id); scrubbed = true; return; }
          saveMap.set(k, sv);
        });
      }
    });
    if (scrubbed) {
      saveLb(); saveProfs(); saveCloud();
      dbSaveKey('banned_pids', () => Array.from(bannedPids));
      console.log(`Scrubbed banned accounts; bannedPids=${bannedPids.size}`);
    }
    ensureSeedAccounts();
    console.log(`Neon/Postgres loaded: ${lbMap.size} leaderboard, ${profMap.size} profiles, ${reqMap.size} pending reqs, ${saveMap.size} saves, ${authMap.size} accounts`);
  } catch (err) {
    console.error('DB init error:', err.message);
  }
}

try {
  if (!dbPool && fs.existsSync(LB_FILE)) {
    const arr = JSON.parse(fs.readFileSync(LB_FILE, 'utf8'));
    if (Array.isArray(arr)) arr.forEach(r => { if (r && (r.id || r.name)) lbMap.set(r.id || r.name.toUpperCase(), r); });
  }
} catch (e) {}
try {
  if (!dbPool && fs.existsSync(PROF_FILE)) {
    const arr = JSON.parse(fs.readFileSync(PROF_FILE, 'utf8'));
    if (Array.isArray(arr)) arr.forEach(r => { if (r && r.id) profMap.set(r.id, r); });
  }
} catch (e) {}
try {
  if (!dbPool && fs.existsSync(REQ_FILE)) {
    const obj = JSON.parse(fs.readFileSync(REQ_FILE, 'utf8'));
    if (obj && typeof obj === 'object') {
      if (obj.req && typeof obj.req === 'object') Object.keys(obj.req).forEach(k => { if (Array.isArray(obj.req[k])) reqMap.set(k, obj.req[k]); });
      if (obj.acc && typeof obj.acc === 'object') Object.keys(obj.acc).forEach(k => { if (Array.isArray(obj.acc[k])) accMap.set(k, obj.acc[k]); });
    }
  }
} catch (e) {}
try {
  if (!dbPool && fs.existsSync(FR_FILE)) {
    const obj = JSON.parse(fs.readFileSync(FR_FILE, 'utf8'));
    if (obj && typeof obj === 'object') Object.keys(obj).forEach(k => { if (Array.isArray(obj[k])) frMap.set(k, obj[k]); });
  }
} catch (e) {}
try {
  if (!dbPool && fs.existsSync(SAVE_FILE)) {
    const obj = JSON.parse(fs.readFileSync(SAVE_FILE, 'utf8'));
    if (obj && typeof obj === 'object') Object.keys(obj).forEach(k => { if (obj[k] && typeof obj[k] === 'object') saveMap.set(k, obj[k]); });
  }
} catch (e) {}
try {
  if (!dbPool && fs.existsSync(AUTH_FILE)) {
    const obj = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
    if (obj && typeof obj === 'object') Object.keys(obj).forEach(k => { if (obj[k] && typeof obj[k] === 'object') authMap.set(k.toUpperCase(), obj[k]); });
  }
} catch (e) {}
if (!dbPool) ensureSeedAccounts();
initDb();

function saveLb() {
  if (dbPool) { dbSaveKey('lb', () => Array.from(lbMap.values())); return; }
  try { fs.writeFileSync(LB_FILE, JSON.stringify(Array.from(lbMap.values()))); } catch (e) {}
}
function saveProfs() {
  if (dbPool) { dbSaveKey('profs', () => Array.from(profMap.values())); return; }
  try { fs.writeFileSync(PROF_FILE, JSON.stringify(Array.from(profMap.values()))); } catch (e) {}
}
function saveReqs() {
  const buildReqs = () => {
    const req = {}, acc = {};
    reqMap.forEach((v, k) => { if (v && v.length) req[k] = v; });
    accMap.forEach((v, k) => { if (v && v.length) acc[k] = v; });
    return { req, acc };
  };
  if (dbPool) { dbSaveKey('reqs', buildReqs); return; }
  try { fs.writeFileSync(REQ_FILE, JSON.stringify(buildReqs())); } catch (e) {}
}
function saveFr() {
  const buildFr = () => {
    const out = {};
    frMap.forEach((v, k) => { if (v && v.length) out[k] = v; });
    return out;
  };
  if (dbPool) { dbSaveKey('friends', buildFr); return; }
  try { fs.writeFileSync(FR_FILE, JSON.stringify(buildFr())); } catch (e) {}
}
function saveCloud() {
  const buildSaves = () => {
    const out = {};
    saveMap.forEach((v, k) => { if (v && typeof v === 'object') out[k] = v; });
    return out;
  };
  if (dbPool) { dbSaveKey('saves', buildSaves); return; }
  try { fs.writeFileSync(SAVE_FILE, JSON.stringify(buildSaves())); } catch (e) {}
}
function getSaveFor(pid, name) {
  const p = String(pid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const nu = String(name || '').trim().toUpperCase().slice(0, 16);
  const byP = p ? saveMap.get(p) : null;
  const byN = (nu && nu !== 'PLAYER') ? saveMap.get('name:' + nu) : null;
  if (byP && byN) return (byP.ts || 0) >= (byN.ts || 0) ? byP : byN;
  return byP || byN || null;
}
function getFrFor(pid, name) {
  const out = [];
  const seen = new Set();
  const addList = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach(f => {
      if (!f || (!f.id && !f.name)) return;
      const k = (f.id || f.name.toUpperCase());
      if (seen.has(k)) return;
      seen.add(k);
      out.push(f);
    });
  };
  if (pid) addList(frMap.get(pid));
  const nu = String(name || '').trim().toUpperCase().slice(0, 16);
  if (nu && nu !== 'PLAYER') addList(frMap.get('name:' + nu));
  return out;
}
function addFriendEdge(ownerPid, entry, ownerName) {
  const pid = String(ownerPid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const nu = String(ownerName || '').trim().toUpperCase().slice(0, 16);
  const keys = [];
  if (pid) keys.push(pid);
  if (nu && nu !== 'PLAYER') keys.push('name:' + nu);
  if (!keys.length || !entry) return false;
  const fid = String(entry.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const fnm = String(entry.name || entry.n || 'PLAYER').trim().slice(0, 16) || 'PLAYER';
  if (fid && fid === pid) return false;
  keys.forEach(k => {
    const arr = frMap.get(k) || [];
    const idx = arr.findIndex(f => (fid && f.id === fid) || f.name.toUpperCase() === fnm.toUpperCase());
    if (idx >= 0) {
      if (fid) arr[idx].id = fid;
      if (fnm) arr[idx].name = fnm;
      if (entry.pf) arr[idx].pf = entry.pf;
    } else {
      arr.unshift({ id: fid, name: fnm, pf: entry.pf || null, addedAt: entry.addedAt || Date.now() });
    }
    frMap.set(k, arr);
  });
  return true;
}
function removeFriendEdge(ownerPid, fid, fnm, ownerName) {
  const pid = String(ownerPid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const nu = String(ownerName || '').trim().toUpperCase().slice(0, 16);
  const keys = [];
  if (pid) keys.push(pid);
  if (nu && nu !== 'PLAYER') keys.push('name:' + nu);
  if (!keys.length) return;
  const cid = String(fid || '').trim(), cn = String(fnm || '').trim().toUpperCase();
  keys.forEach(k => {
    if (frMap.has(k)) frMap.set(k, frMap.get(k).filter(f => !((cid && f.id === cid) || (cn && f.name.toUpperCase() === cn))));
  });
  saveFr();
}
function recordProf(id, name, pf) {
  const pid = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  if (!pid || bannedPids.has(pid)) return;
  const n = String(name || 'PLAYER').trim().slice(0, 16) || 'PLAYER';
  if (badName(n)) return;
  const prev = profMap.get(pid);
  profMap.set(pid, { id: pid, name: n, pf: pf || (prev && prev.pf) || null, ts: Date.now() });
  saveProfs();
}
function findPlayer(q) {
  const qs = String(q || '').trim();
  const qu = qs.toUpperCase();
  if (!qs) return null;
  for (const c of wss.clients) {
    if (c.readyState !== 1 || !c._client) continue;
    const cl = c._client;
    if ((cl.pid && cl.pid === qs) || (cl.hi.n && String(cl.hi.n).trim().toUpperCase() === qu)) {
      return { id: cl.pid || '', n: cl.hi.n || 'PLAYER', online: true, code: cl.room ? cl.room.code : '', inGame: !!(cl.room && cl.room.vm), pf: cl.hi.pf || null, ws: c };
    }
  }
  const pHit = profMap.get(qs) || Array.from(profMap.values()).find(r => r && r.name && r.name.toUpperCase() === qu);
  if (pHit) return { id: pHit.id || '', n: pHit.name, online: false, code: '', inGame: false, pf: pHit.pf || null, ws: null };
  const lHit = lbMap.get(qs) || Array.from(lbMap.values()).find(r => r && r.name && r.name.toUpperCase() === qu);
  if (lHit) return { id: lHit.id || '', n: lHit.name, online: false, code: '', inGame: false, pf: lHit.pf || null, ws: null };
  return null;
}
function isAllSkinsName(name) {
  const s = String(name || '').trim().toUpperCase();
  return s === 'MIDORI' || s === 'MIDORIRAINBOW';
}
function isUnlockAllName(name) {
  const s = String(name || '').trim().toUpperCase();
  return s === 'CHASEYCAKES';
}
function grantAllSkinsData(data) {
  const out = (data && typeof data === 'object') ? Object.assign({}, data) : {};
  out.sko = new Array(32).fill(1);
  out.bso = new Array(25).fill(1);
  const gs = (out.gs && typeof out.gs === 'object') ? Object.assign({}, out.gs) : {};
  for (let i = 0; i < 39; i++) gs[String(i)] = [1, 1, 1, 1, 1, 1];
  out.gs = gs;
  return out;
}
function grantAllData(data) {
  const out = grantAllSkinsData(data);
  out.g = Math.max(Number(out.g) || 0, 9999999);
  out.ow = new Array(39).fill(1);
  out.ao = new Array(25).fill(1);
  out.sc = new Array(10).fill(1);
  const gw = (out.gw && typeof out.gw === 'object') ? Object.assign({}, out.gw) : {};
  const ga = (out.ga && typeof out.ga === 'object') ? Object.assign({}, out.ga) : {};
  const wrapOnes = new Array(60).fill(1);
  const attOnes = [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]];
  for (let i = 0; i < 39; i++) {
    gw[String(i)] = wrapOnes.slice();
    ga[String(i)] = attOnes.map(r => r.slice());
  }
  out.gw = gw;
  out.ga = ga;
  return out;
}
function flushPendingFor(client) {
  if (!client || !client.pid || !client.ws || client.ws.readyState !== 1) return;
  const reqs = reqMap.get(client.pid);
  if (reqs && reqs.length) {
    reqs.forEach(r => send(client.ws, { t: 'fr_req_in', fromId: r.fromId, fromName: r.fromName, fromPf: r.fromPf || null }));
  }
  const accs = accMap.get(client.pid);
  if (accs && accs.length) {
    accs.forEach(a => send(client.ws, { t: 'fr_accepted', id: a.id, name: a.name, pf: a.pf || null }));
    accMap.delete(client.pid);
    saveReqs();
  }
  send(client.ws, { t: 'fr_list', list: getFrFor(client.pid, client.hi.n) });
  const sv = getSaveFor(client.pid, client.hi.n);
  const allIt = isUnlockAllName(client.hi.n);
  const allSk = isAllSkinsName(client.hi.n);
  if (sv && sv.data) send(client.ws, { t: 'save_data', data: allIt ? grantAllData(sv.data) : (allSk ? grantAllSkinsData(sv.data) : sv.data), ts: sv.ts || 0 });
  if (allIt) send(client.ws, { t: 'grant_all' });
  else if (allSk) send(client.ws, { t: 'grant_all_skins' });
}

function updateLb(id, name, kills, gold, pf, wave, dw, ct) {
  const n = String(name || '').trim().toUpperCase().slice(0, 16);
  if (!n || n === 'PLAYER' || badName(n)) return;
  const pid = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  if (pid && bannedPids.has(pid)) return;
  const key = pid || n;
  const k = Math.max(0, Math.min(1e9, Math.round(+kills || 0)));
  const g = Math.max(0, Math.min(1e9, Math.round(+gold || 0)));
  const w = Math.max(0, Math.min(99999, Math.round(+wave || 0)));
  const d = Math.max(0, Math.min(99999, Math.round(+dw || 0)));
  const c = Math.max(0, Math.min(99999, Math.round((+ct || 0) * 10) / 10));
  const prev = lbMap.get(key) || { id: key, name: n, kills: 0, gold: 0, wave: 0, dw: 0, ct: 0, pf: null, ts: 0 };
  lbMap.set(key, {
    id: key,
    name: n,
    kills: Math.max(prev.kills || 0, k),
    gold: g,
    wave: Math.max(prev.wave || 0, w),
    dw: Math.max(prev.dw || 0, d),
    ct: Math.max(prev.ct || 0, c),
    pf: pf || prev.pf || null,
    ts: Date.now()
  });
  saveLb();
}

function getLb() {
  const all = Array.from(lbMap.values());
  const byKills = all.slice().sort((a, b) => b.kills - a.kills || b.gold - a.gold).slice(0, 20).map(r => ({ id: r.id || r.name, n: r.name, v: r.kills, pf: r.pf || null }));
  const byGold = all.slice().sort((a, b) => b.gold - a.gold || b.kills - a.kills).slice(0, 20).map(r => ({ id: r.id || r.name, n: r.name, v: r.gold, pf: r.pf || null }));
  const byWave = all.slice().filter(r => (r.wave || 0) > 0).sort((a, b) => (b.wave || 0) - (a.wave || 0) || b.kills - a.kills).slice(0, 20).map(r => ({ id: r.id || r.name, n: r.name, v: r.wave || 0, pf: r.pf || null }));
  const byDw = all.slice().filter(r => (r.dw || 0) > 0).sort((a, b) => (b.dw || 0) - (a.dw || 0) || b.kills - a.kills).slice(0, 20).map(r => ({ id: r.id || r.name, n: r.name, v: r.dw || 0, pf: r.pf || null }));
  const byCore = all.slice().filter(r => (r.ct || 0) > 0).sort((a, b) => (b.ct || 0) - (a.ct || 0) || b.kills - a.kills).slice(0, 20).map(r => ({ id: r.id || r.name, n: r.name, v: r.ct || 0, pf: r.pf || null }));
  return { t: 'lb', kills: byKills, gold: byGold, wave: byWave, dw: byDw, core: byCore };
}

function makeCode() {
  for (let tries = 0; tries < 20; tries++) {
    let c = '';
    for (let i = 0; i < 5; i++) c += CHARS[Math.floor(Math.random() * CHARS.length)];
    if (!rooms.has(c)) return c;
  }
  return null;
}

function send(ws, obj) {
  if (ws && ws.readyState === 1) {
    if (obj && obj.t === 's' && ws.bufferedAmount > 65536) return;
    try { ws.send(typeof obj === 'string' ? obj : JSON.stringify(obj)); } catch (e) {}
  }
}

function getRoomList() {
  const out = [];
  for (const r of rooms.values()) {
    if (r.lock || (r.qs > 0 && !r.q)) continue;
    out.push({
      c: r.code,
      m: r.cfg.m === 'duel' ? 'duel' : 'endless',
      map: r.cfg.map | 0,
      n: r.players.length,
      g: r.vm ? 1 : 0,
      q: r.q ? 1 : 0,
      qs: r.qs | 0,
      qw: r.qw | 0,
    });
  }
  return out.slice(0, 40);
}

function broadcastLobby(r) {
  if (!r || r.vm) return;
  const pl = r.players.map(p => p.hi.wi | 0);
  const nm = r.players.map(p => p.hi.n || '');
  const pf = r.players.map(p => p.hi.pf || null);
  const id = r.players.map(p => p.pid || '');
  const vt = r.players.map(p => (p.hi.mv >= 0 ? p.hi.mv : -1));
  // Build slotData compatible with client dwRoom
  const C = r.cfg;
  const endl = C.m === 'endless';
  const cap = endl ? 4 : 8;
  const nh = r.players.length;
  const nc = Math.max(0, Math.min(C.cpu | 0, cap - nh));
  const np = Math.max(nh, Math.min(cap, nh + nc));
  const sl = [];
  const COLS = ['#29adff', '#ff004d', '#00e436', '#ffec27', '#ff77a8', '#ffa300', '#7e2553', '#29adff'];
  const TNS = ['BLUE', 'RED', 'GREEN', 'YELLOW', 'PINK', 'ORANGE', 'PURPLE', 'CYAN'];
  for (let i = 0; i < np; i++) {
    const col = C.m === 'endless' ? COLS[i % COLS.length] : COLS[(C.fmt === 0 ? i : C.fmt === 1 ? i % 2 : (i < nh ? 0 : 1)) % COLS.length];
    const lbl = C.m === 'endless' ? ('P' + (i + 1)) : TNS[(C.fmt === 0 ? i : C.fmt === 1 ? i % 2 : (i < nh ? 0 : 1)) % TNS.length];
    if (i < nh) {
      const p = r.players[i];
      sl.push({ k: i === 0 ? 0 : 1, c: col, g: p.hi.wi | 0, sk: p.hi.sk | 0, bs: p.hi.bs | 0, d: C.dif | 0, e: lbl });
    } else {
      sl.push({ k: 2, c: col, g: -1, sk: 0, bs: 0, d: C.dif | 0, e: lbl });
    }
  }
  r.players.forEach((p, idx) => {
    send(p.ws, {
      t: 'lob',
      cd: r.cd | 0,
      qs: r.qs | 0,
      qw: r.qw ? 1 : 0,
      cm: r.cm ? 1 : 0,
      pl,
      cfg: C,
      me: idx,
      leader: idx === 0,
      sl,
      nm,
      pf,
      id,
      vt,
    });
  });
}

// ---- ONLINE LOBBIES (10 max: chat, 1v1 challenge, spectate) ----
const lobbies = new Map();
function lobbyPub(lb) {
  return {
    code: lb.code,
    name: lb.name,
    max: lb.max,
    players: lb.players.map(p => ({ name: (p.hi && p.hi.n) || 'PLAYER', busy: p.lobBusy ? 1 : 0 })),
  };
}
function lobbyListMsg() {
  return { t: 'lobby_list', list: Array.from(lobbies.values()).map(lobbyPub) };
}
function broadcastLobbyList() {
  const msg = lobbyListMsg();
  for (const ws of wss.clients) {
    if (ws.readyState === 1) send(ws, msg);
  }
}
function sendLobbyState(lb) {
  for (const p of lb.players) {
    if (p.ws && p.ws.readyState === 1) {
      send(p.ws, {
        t: 'lobby_state',
        lobby: {
          code: lb.code,
          name: lb.name,
          max: lb.max,
          players: lb.players.map(q => ({
            name: (q.hi && q.hi.n) || 'PLAYER',
            me: q.id === p.id ? 1 : 0,
            busy: q.lobBusy ? 1 : 0,
          })),
        },
      });
    }
  }
}
function leaveLobby(client) {
  const lb = client.lobby;
  if (!lb) return;
  client.lobby = null;
  client.lobBusy = 0;
  const idx = lb.players.findIndex(p => p.id === client.id);
  if (idx >= 0) lb.players.splice(idx, 1);
  if (lb.players.length === 0) lobbies.delete(lb.code);
  else sendLobbyState(lb);
  broadcastLobbyList();
}

function leaveRoom(client) {
  leaveLobby(client);
  const r = client.room;
  if (!r) return;
  client.room = null;
  const idx = r.players.findIndex(p => p.id === client.id);
  if (idx >= 0) r.players.splice(idx, 1);

  if (r.vm) {
    client.inMatch = false;
    r.vm.guestLeft(client.id);
    if (!r.players.some(p => p.inMatch)) {
      r.vm.destroy();
      r.vm = null;
      r.playing = false;
      if (r.players.length === 0) rooms.delete(r.code);
      else broadcastLobby(r);
    } else if (r.players.length === 0) {
      r.vm.destroy();
      r.vm = null;
      r.playing = false;
      rooms.delete(r.code);
    }
    return;
  }

  if (r.players.length === 0) {
    rooms.delete(r.code);
    return;
  }
  // If leader left in lobby, promote new players[0]
  if (idx === 0) {
    send(r.players[0].ws, { t: 'role', leader: true });
  }
  broadcastLobby(r);
}

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  const client = {
    id: 'c' + (nextClientId++),
    pid: '',
    ws,
    room: null,
    hi: { wi: 0, sk: 0, bs: 0, n: 'PLAYER', pf: null, mv: -1 },
  };
  ws._client = client;
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let d;
    try { d = JSON.parse(raw.toString()); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    const t = d.t;

    if (t === 'ping') {
      send(ws, { t: 'pong', s: d.s, online: wss.clients.size });
      return;
    }
    if (t === 'list') {
      send(ws, { t: 'rooms', l: getRoomList(), online: wss.clients.size });
      return;
    }
    if (t === 'lb_set') {
      updateLb(d.id, d.n, d.k, d.g, d.pf, d.w, d.dw, d.ct);
      recordProf(d.id, d.n, d.pf);
      return;
    }
    if (t === 'lb_get') {
      send(ws, getLb());
      return;
    }
    if (t === 'fr_status') {
      const ids = Array.isArray(d.ids) ? d.ids.map(x => String(x || '').slice(0, 32)).filter(Boolean) : [];
      const names = Array.isArray(d.names) ? d.names.map(x => String(x || '').trim().toUpperCase().slice(0, 16)).filter(Boolean) : [];
      const list = [];
      const seen = new Set();
      for (const c of wss.clients) {
        if (c.readyState !== 1 || !c._client) continue;
        const cl = c._client;
        const cname = String(cl.hi.n || '').trim().toUpperCase();
        if ((cl.pid && ids.includes(cl.pid)) || (cname && names.includes(cname))) {
          const key = cl.pid || cname;
          if (seen.has(key)) continue;
          seen.add(key);
          list.push({
            id: cl.pid || '',
            n: cl.hi.n || 'PLAYER',
            online: true,
            code: cl.room ? cl.room.code : '',
            inGame: !!(cl.room && cl.room.vm),
            pf: cl.hi.pf || null,
          });
        }
      }
      for (const id of ids) {
        if (seen.has(id)) continue;
        const r = profMap.get(id) || lbMap.get(id);
        if (r) {
          seen.add(id);
          list.push({ id: r.id || id, n: r.name, online: false, code: '', inGame: false, pf: r.pf || null });
        }
      }
      for (const nm of names) {
        if (seen.has(nm)) continue;
        const r = Array.from(profMap.values()).find(x => x && x.name && x.name.toUpperCase() === nm) || Array.from(lbMap.values()).find(x => x && x.name && x.name.toUpperCase() === nm);
        if (r && !seen.has(r.id || nm)) {
          seen.add(r.id || nm);
          list.push({ id: r.id || '', n: r.name, online: false, code: '', inGame: false, pf: r.pf || null });
        }
      }
      send(ws, { t: 'fr_status', list });
      return;
    }
    if (t === 'fr_lookup') {
      const q = String(d.q || '').trim();
      const hit = findPlayer(q);
      if (hit) {
        send(ws, { t: 'fr_found', u: { id: hit.id, n: hit.n, online: hit.online, code: hit.code, inGame: hit.inGame, pf: hit.pf } });
      } else {
        send(ws, { t: 'fr_notfound', q });
      }
      return;
    }
    if (t === 'fr_request') {
      const q = String(d.q || '').trim();
      const hit = findPlayer(q);
      if (!hit) {
        send(ws, { t: 'fr_declined', q, reason: 'PLAYER NOT FOUND' });
        return;
      }
      if (hit.id && client.pid && hit.id === client.pid) {
        send(ws, { t: 'fr_declined', q, reason: 'CANNOT ADD YOURSELF' });
        return;
      }
      const fromId = client.pid || String(d.fromId || '').slice(0, 32);
      const fromName = client.hi.n || String(d.fromName || 'PLAYER').slice(0, 16);
      const fromPf = client.hi.pf || d.fromPf || null;
      if (hit.online && hit.ws) {
        send(hit.ws, { t: 'fr_req_in', fromId, fromName, fromPf });
      }
      if (hit.id) {
        const arr = reqMap.get(hit.id) || [];
        if (!arr.some(r => (fromId && r.fromId === fromId) || r.fromName.toUpperCase() === fromName.toUpperCase())) {
          arr.push({ fromId, fromName, fromPf, ts: Date.now() });
          reqMap.set(hit.id, arr);
          saveReqs();
        }
      }
      send(ws, { t: 'fr_req_sent', toId: hit.id, toName: hit.n, online: hit.online, pf: hit.pf });
      return;
    }
    if (t === 'fr_req_accept') {
      const toId = String(d.toId || '').trim();
      const toName = String(d.toName || '').trim().toUpperCase();
      if (client.pid && reqMap.has(client.pid)) {
        reqMap.set(client.pid, reqMap.get(client.pid).filter(r => !((toId && r.fromId === toId) || (toName && r.fromName.toUpperCase() === toName))));
        saveReqs();
      }
      const myInfo = { id: client.pid || '', name: client.hi.n || 'PLAYER', pf: client.hi.pf || null, ts: Date.now() };
      const target = findPlayer(toId || toName);
      if (client.pid) {
        addFriendEdge(client.pid, { id: (target && target.id) || toId, name: (target && target.n) || d.toName || 'PLAYER', pf: target ? target.pf : null }, client.hi.n);
      }
      if (target && target.id) {
        addFriendEdge(target.id, myInfo, target.n);
      } else if (toId) {
        addFriendEdge(toId, myInfo, d.toName);
      }
      saveFr();
      if (target && target.online && target.ws) {
        send(target.ws, { t: 'fr_accepted', id: myInfo.id, name: myInfo.name, pf: myInfo.pf });
      } else if (toId) {
        const arr = accMap.get(toId) || [];
        arr.push(myInfo);
        accMap.set(toId, arr);
        saveReqs();
      }
      return;
    }
    if (t === 'fr_add_sync') {
      if (!client.pid && (!client.hi.n || client.hi.n === 'PLAYER')) return;
      let changed = false;
      if (Array.isArray(d.list)) {
        d.list.slice(0, 100).forEach(entry => {
          if (addFriendEdge(client.pid, entry, client.hi.n)) changed = true;
        });
      }
      if (changed) saveFr();
      send(ws, { t: 'fr_list', list: getFrFor(client.pid, client.hi.n) });
      return;
    }
    if (t === 'fr_list_get') {
      if (client.pid || (client.hi.n && client.hi.n !== 'PLAYER')) send(ws, { t: 'fr_list', list: getFrFor(client.pid, client.hi.n) });
      return;
    }
    if (t === 'auth_check') {
      const nu = String(d.n || '').trim().toUpperCase().slice(0, 16);
      const hasAcc = !!(nu && authMap.has(nu));
      const hasLeg = !hasAcc && legacyExists(nu) !== null;
      send(ws, { t: 'auth_status', n: nu, exists: hasAcc, legacy: hasLeg });
      return;
    }
    if (t === 'auth_signup') {
      const nu = String(d.n || '').trim().toUpperCase().slice(0, 16);
      const pw = String(d.pw || '');
      if (!nu || nu.length < 2 || nu === 'PLAYER') { send(ws, { t: 'auth_err', mode: 'signup', msg: 'USERNAME MUST BE 2-16 CHARACTERS' }); return; }
      if (badName(nu)) { send(ws, { t: 'auth_err', mode: 'signup', msg: 'USERNAME NOT ALLOWED' }); return; }
      if (pw.length < 4) { send(ws, { t: 'auth_err', mode: 'signup', msg: 'PASSWORD MUST BE AT LEAST 4 CHARACTERS' }); return; }
      if (authMap.has(nu)) { send(ws, { t: 'auth_err', mode: 'signup', msg: 'USERNAME TAKEN — LOG IN INSTEAD' }); return; }
      const legPid = legacyExists(nu);
      const pid = String((legPid || d.id || ('p' + crypto.randomBytes(5).toString('hex')))).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
      const { salt, hash } = hashPw(pw);
      authMap.set(nu, { name: nu, salt, hash, pid, ts: Date.now() });
      saveAuth();
      client.pid = pid;
      client.hi.n = nu;
      send(ws, { t: 'auth_ok', mode: 'signup', n: nu, pid });
      flushPendingFor(client);
      return;
    }
    if (t === 'auth_login') {
      const nu = String(d.n || '').trim().toUpperCase().slice(0, 16);
      const pw = String(d.pw || '');
      if (!nu || nu.length < 2) { send(ws, { t: 'auth_err', mode: 'login', msg: 'ENTER A USERNAME' }); return; }
      if (badName(nu)) { send(ws, { t: 'auth_err', mode: 'login', msg: 'USERNAME NOT ALLOWED' }); return; }
      if (pw.length < 4) { send(ws, { t: 'auth_err', mode: 'login', msg: 'ENTER YOUR PASSWORD (MIN 4 CHARS)' }); return; }
      const rec = authMap.get(nu);
      if (rec) {
        if (!verifyPw(pw, rec)) { send(ws, { t: 'auth_err', mode: 'login', msg: 'WRONG PASSWORD' }); return; }
        client.pid = rec.pid;
        client.hi.n = nu;
        send(ws, { t: 'auth_ok', mode: 'login', n: nu, pid: rec.pid });
        flushPendingFor(client);
        return;
      }
      const legPid = legacyExists(nu);
      if (legPid !== null) {
        // Legacy saved account without a password yet — lock it with this password now
        const pid = String(legPid || d.id || ('p' + crypto.randomBytes(5).toString('hex'))).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
        const { salt, hash } = hashPw(pw);
        authMap.set(nu, { name: nu, salt, hash, pid, ts: Date.now() });
        saveAuth();
        client.pid = pid;
        client.hi.n = nu;
        send(ws, { t: 'auth_ok', mode: 'login', n: nu, pid, claimed: 1 });
        flushPendingFor(client);
        return;
      }
      send(ws, { t: 'auth_err', mode: 'login', msg: 'ACCOUNT NOT FOUND — SIGN UP' });
      return;
    }
    if (t === 'save_set') {
      const pid = String(d.id || client.pid || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
      const nu = String(d.n || client.hi.n || '').trim().toUpperCase().slice(0, 16);
      if ((!pid && (!nu || nu === 'PLAYER')) || !d.data || typeof d.data !== 'object' || (pid && bannedPids.has(pid)) || badName(nu)) return;
      const dataOut = isUnlockAllName(nu) ? grantAllData(d.data) : (isAllSkinsName(nu) ? grantAllSkinsData(d.data) : d.data);
      const rec = { id: pid, name: nu, data: dataOut, ts: Date.now() };
      if (pid) saveMap.set(pid, rec);
      if (nu && nu !== 'PLAYER') saveMap.set('name:' + nu, rec);
      saveCloud();
      return;
    }
    if (t === 'save_get') {
      const nu = String(d.n || client.hi.n || '').trim().toUpperCase().slice(0, 16);
      const sv = getSaveFor(d.id || client.pid, nu);
      const allIt = isUnlockAllName(nu);
      const allSk = isAllSkinsName(nu);
      if (sv && sv.data) send(ws, { t: 'save_data', data: allIt ? grantAllData(sv.data) : (allSk ? grantAllSkinsData(sv.data) : sv.data), ts: sv.ts || 0 });
      if (allIt) send(ws, { t: 'grant_all' });
      else if (allSk) send(ws, { t: 'grant_all_skins' });
      return;
    }
    if (t === 'fr_remove') {
      if (client.pid || (client.hi.n && client.hi.n !== 'PLAYER')) removeFriendEdge(client.pid, d.id, d.name, client.hi.n);
      return;
    }
    if (t === 'fr_req_decline') {
      const toId = String(d.toId || '').trim();
      const toName = String(d.toName || '').trim().toUpperCase();
      if (client.pid && reqMap.has(client.pid)) {
        reqMap.set(client.pid, reqMap.get(client.pid).filter(r => !((toId && r.fromId === toId) || (toName && r.fromName.toUpperCase() === toName))));
        saveReqs();
      }
      const target = findPlayer(toId || toName);
      if (target && target.online && target.ws) {
        send(target.ws, { t: 'fr_declined', q: client.hi.n || 'PLAYER', reason: 'DECLINED BY PLAYER' });
      }
      return;
    }
    if (t === 'fr_invite') {
      const toId = String(d.toId || '').trim();
      const toName = String(d.toName || '').trim().toUpperCase();
      const code = String(d.code || '').trim().toUpperCase().slice(0, 5);
      if (!code) return;
      for (const c of wss.clients) {
        if (c.readyState !== 1 || !c._client) continue;
        const cl = c._client;
        if ((toId && cl.pid === toId) || (toName && String(cl.hi.n || '').trim().toUpperCase() === toName)) {
          send(c, { t: 'fr_invited', fromId: client.pid || '', fromName: client.hi.n || 'PLAYER', code, chal: !!d.chal });
        }
      }
      return;
    }
    if (t === 'hi') {
      if (d.id) client.pid = String(d.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
      const hiNm = String(d.n || 'PLAYER').slice(0, 16);
      if (badName(hiNm) && client.pid) { bannedPids.add(client.pid); if (dbPool) dbSaveKey('banned_pids', () => Array.from(bannedPids)); }
      client.hi = {
        wi: d.wi | 0,
        sk: d.sk | 0,
        bs: d.bs | 0,
        n: (badName(hiNm) || bannedPids.has(client.pid)) ? 'PLAYER' : hiNm,
        pf: d.pf || null,
        mv: d.mv !== undefined ? (d.mv | 0) : -1,
        lo: Array.isArray(d.lo) ? [d.lo[0] | 0, d.lo[1] | 0] : [0, 2],
        gg: sanGG(d.gg),
      };
      recordProf(client.pid, client.hi.n, client.hi.pf);
      flushPendingFor(client);
      if (client.room && !client.room.vm) broadcastLobby(client.room);
      return;
    }
    if (t === 'host') {
      leaveRoom(client);
      const code = makeCode();
      if (!code) { send(ws, { t: 'rej', why: 'busy' }); return; }
      if (d.hi) {
        if (d.hi.id) client.pid = String(d.hi.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
        const hNm = String(d.hi.n || 'PLAYER').slice(0, 16);
        if (badName(hNm) && client.pid) { bannedPids.add(client.pid); if (dbPool) dbSaveKey('banned_pids', () => Array.from(bannedPids)); }
        client.hi = { wi: d.hi.wi | 0, sk: d.hi.sk | 0, bs: d.hi.bs | 0, n: (badName(hNm) || bannedPids.has(client.pid)) ? 'PLAYER' : hNm, pf: d.hi.pf || null, mv: d.hi.mv !== undefined ? (d.hi.mv | 0) : -1, lo: Array.isArray(d.hi.lo) ? [d.hi.lo[0] | 0, d.hi.lo[1] | 0] : [0, 2], gg: sanGG(d.hi.gg) };
      }
      if (bannedPids.has(client.pid)) { send(ws, { t: 'rej', why: 'banned' }); return; }
      const r = {
        code,
        lock: !!d.lock,
        q: d.q ? 1 : 0,
        qs: d.qs | 0,
        qw: d.qw | 0,
        cd: 0,
        cm: 1,
        cfg: Object.assign({ m: 'endless', map: 0, fmt: 0, rv: 1, sty: 0, cpu: 0, dif: 2 }, d.cfg || {}),
        players: [client],
        vm: null,
      };
      rooms.set(code, r);
      client.room = r;
      send(ws, { t: 'hosted', code });
      broadcastLobby(r);
      return;
    }
    if (t === 'join') {
      leaveRoom(client);
      const code = String(d.code || '').trim().toUpperCase();
      const r = rooms.get(code);
      if (!r) { send(ws, { t: 'rej', why: 'notfound' }); return; }
      const cap = r.qs ? (r.qs === 5 ? 4 : r.qs * 2) : 8;
      if (r.players.length >= cap) { send(ws, { t: 'rej', why: 'full' }); return; }
      if (d.hi) {
        if (d.hi.id) client.pid = String(d.hi.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
        const hNm = String(d.hi.n || 'PLAYER').slice(0, 16);
        if (badName(hNm) && client.pid) { bannedPids.add(client.pid); if (dbPool) dbSaveKey('banned_pids', () => Array.from(bannedPids)); }
        client.hi = { wi: d.hi.wi | 0, sk: d.hi.sk | 0, bs: d.hi.bs | 0, n: (badName(hNm) || bannedPids.has(client.pid)) ? 'PLAYER' : hNm, pf: d.hi.pf || null, mv: d.hi.mv !== undefined ? (d.hi.mv | 0) : -1, lo: Array.isArray(d.hi.lo) ? [d.hi.lo[0] | 0, d.hi.lo[1] | 0] : [0, 2], gg: sanGG(d.hi.gg) };
      }
      if (bannedPids.has(client.pid)) { send(ws, { t: 'rej', why: 'banned' }); return; }
      r.players.push(client);
      client.room = r;
      send(ws, { t: 'joined', code });
      if (r.vm) {
        send(ws, { t: 'wait' });
      } else {
        broadcastLobby(r);
      }
      return;
    }
    if (t === 'leave') {
      leaveRoom(client);
      return;
    }

    // ---- Online Lobbies (10 max) ----
    if (t === 'lobby_list') {
      send(ws, lobbyListMsg());
      return;
    }
    if (t === 'lobby_create') {
      leaveLobby(client);
      const rawCode = String(d.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      const code = rawCode.length >= 4 ? rawCode : Math.random().toString(36).slice(2, 8).toUpperCase();
      const name = String(d.name || ((client.hi && client.hi.n) || 'PLAYER') + "'s Lobby").trim().slice(0, 20);
      const max = Math.max(2, Math.min(10, (d.max | 0) || 10));
      let lb = lobbies.get(code);
      if (!lb) {
        lb = { code, name, max, players: [] };
        lobbies.set(code, lb);
      }
      if (!lb.players.some(p => p.id === client.id) && lb.players.length < lb.max) {
        lb.players.push(client);
        client.lobby = lb;
        client.lobBusy = 0;
      }
      sendLobbyState(lb);
      broadcastLobbyList();
      return;
    }
    if (t === 'lobby_join') {
      const code = String(d.code || '').trim().toUpperCase().slice(0, 6);
      const lb = lobbies.get(code);
      if (!lb || lb.players.length >= lb.max) {
        send(ws, { t: 'lobby_msg', from: 'LOBBY', txt: lb ? 'Lobby is full (10/10).' : 'Lobby not found.' });
        return;
      }
      leaveLobby(client);
      lb.players.push(client);
      client.lobby = lb;
      client.lobBusy = 0;
      sendLobbyState(lb);
      broadcastLobbyList();
      return;
    }
    if (t === 'lobby_leave') {
      leaveLobby(client);
      return;
    }
    if (t === 'lobby_msg') {
      const lb = client.lobby || lobbies.get(String(d.code || '').trim().toUpperCase());
      const txt = String(d.txt || '').trim().slice(0, 100);
      if (!lb || !txt) return;
      const from = (client.hi && client.hi.n) || 'PLAYER';
      for (const p of lb.players) {
        if (p.id !== client.id && p.ws && p.ws.readyState === 1) {
          send(p.ws, { t: 'lobby_msg', from, txt });
        }
      }
      return;
    }
    if (t === 'lobby_1v1') {
      const lb = client.lobby || lobbies.get(String(d.code || '').trim().toUpperCase());
      if (!lb) return;
      const toName = String(d.to || '');
      const target = lb.players.find(p => ((p.hi && p.hi.n) || 'PLAYER') === toName && p.id !== client.id);
      if (target && target.ws && target.ws.readyState === 1) {
        send(target.ws, { t: 'lobby_1v1', code: lb.code, from: (client.hi && client.hi.n) || 'PLAYER' });
      }
      return;
    }
    if (t === 'lobby_1v1_acc') {
      const lb = client.lobby || lobbies.get(String(d.code || '').trim().toUpperCase());
      if (!lb) return;
      const fromName = String(d.from || '');
      const meName = (client.hi && client.hi.n) || 'PLAYER';
      const challenger = lb.players.find(p => ((p.hi && p.hi.n) || 'PLAYER') === fromName && p.id !== client.id);
      if (d.accept && challenger) {
        client.lobBusy = 1;
        challenger.lobBusy = 1;
        sendLobbyState(lb);
        send(challenger.ws, { t: 'lobby_msg', from: 'LOBBY', txt: meName + ' accepted your 1v1 challenge!' });
        send(ws, { t: 'lobby_msg', from: 'LOBBY', txt: 'Accepted 1v1 vs ' + fromName + '!' });
      } else if (challenger) {
        send(challenger.ws, { t: 'lobby_msg', from: 'LOBBY', txt: meName + ' declined your 1v1 challenge.' });
      }
      return;
    }
    if (t === 'lobby_spec') {
      const lb = client.lobby || lobbies.get(String(d.code || '').trim().toUpperCase());
      if (!lb) return;
      send(ws, { t: 'lobby_msg', from: 'LOBBY', txt: 'Spectate feed requested for ' + String(d.target || 'player') + '.' });
      return;
    }

    // ---- In-match chat & Friends Direct Messages ----
    if (t === 'fr_dm') {
      const toKey = String(d.to || '').trim().toUpperCase();
      const txt = String(d.txt || '').trim().slice(0, 200);
      if (!toKey || !txt) return;
      const from = (client.hi && client.hi.n) || String(d.from || 'PLAYER').slice(0, 20);
      for (const other of wss.clients) {
        if (other !== ws && other.readyState === 1 && other._client && other._client.hi && String(other._client.hi.n || '').trim().toUpperCase() === toKey) {
          send(other, { t: 'fr_dm', from, txt });
        }
      }
      return;
    }
    if (t === 'mchat') {
      const txt = String(d.txt || '').trim().slice(0, 120);
      if (!txt || !client.room) return;
      const from = (client.hi && client.hi.n) || String(d.from || 'PLAYER').slice(0, 20);
      for (const p of client.room.players) {
        if (p.id !== client.id && p.ws && p.ws.readyState === 1) {
          send(p.ws, { t: 'mchat', from, txt });
        }
      }
      return;
    }

    const r = client.room;
    if (!r) return;
    const isLeader = r.players[0] && r.players[0].id === client.id;

    if (t === 'lock' && isLeader) {
      r.lock = !!d.lock;
      return;
    }
    if (t === 'cfg' && isLeader && !r.vm) {
      if (d.cfg) r.cfg = Object.assign(r.cfg, d.cfg);
      if (d.cd !== undefined) r.cd = d.cd | 0;
      if (d.cm !== undefined) r.cm = d.cm ? 1 : 0;
      if (d.q !== undefined) r.q = d.q ? 1 : 0;
      if (d.qs !== undefined) r.qs = d.qs | 0;
      if (d.qw !== undefined) r.qw = d.qw | 0;
      broadcastLobby(r);
      return;
    }
    if (t === 'leave_match') {
      if (!r.vm) return;
      client.inMatch = false;
      r.vm.guestLeft(client.id);
      if (!r.players.some(p => p.inMatch)) {
        r.vm.destroy();
        r.vm = null;
        r.playing = false;
        broadcastLobby(r);
      } else {
        broadcastLobby(r);
      }
      return;
    }
    if (t === 'start' && isLeader && !r.vm) {
      const cfg = Object.assign({}, r.cfg, d.cfg || {});
      r.cfg = cfg;
      r.playing = true;
      for (const p of r.players) p.inMatch = true;
      r.vm = createRoomVM(
        (targetId, msg) => {
          const p = r.players.find(x => x.id === targetId && x.inMatch);
          if (p) send(p.ws, msg);
        },
        () => {
          r.playing = false;
          for (const p of r.players) p.inMatch = false;
          if (r.vm) { r.vm.destroy(); r.vm = null; }
          if (r.players.length > 0) broadcastLobby(r);
          else rooms.delete(r.code);
        }
      );
      r.vm.startMatch(cfg, r.players.map(p => ({
        id: p.id,
        wi: p.hi.wi | 0,
        sk: p.hi.sk | 0,
        bs: p.hi.bs | 0,
        n: p.hi.n || 'PLAYER',
        lo: p.hi.lo || [0, 2],
        gg: p.hi.gg || null,
      })));
      return;
    }
    if (t === 'in' && r.vm) {
      r.vm.guestInput(client.id, d.o);
      return;
    }
    if (t === 'swap' && r.vm && typeof r.vm.swap === 'function') {
      r.vm.swap(client.id, d.wi);
      return;
    }
    if (t === 'hit' && r.vm && typeof r.vm.guestHit === 'function') {
      r.vm.guestHit(client.id, d);
      return;
    }
    if (t === 'fxshot' && r.playing) {
      const msg = {
        t: 'fxshot',
        x: Math.round(+d.x || 0),
        y: Math.round(+d.y || 0),
        vx: Math.round(+d.vx || 0),
        vy: Math.round(+d.vy || 0),
        gk: (d.gk | 0),
        life: Math.max(0.05, Math.min(3, +d.life || 1)),
        tm: d.tm ? 1 : 0,
        waf: d.waf ? 1 : 0,
        kun: d.kun ? 1 : 0,
        ws: d.ws ? (d.ws | 0) : 0,
      };
      for (const p of r.players) {
        if (p.id !== client.id && p.ws && p.ws.readyState === 1) send(p.ws, msg);
      }
      return;
    }
    if (t === 'fxzap' && r.playing) {
      const msg = {
        t: 'fxzap',
        x1: Math.round(+d.x1 || 0),
        y1: Math.round(+d.y1 || 0),
        x2: Math.round(+d.x2 || 0),
        y2: Math.round(+d.y2 || 0),
        d: Math.max(0.08, Math.min(0.5, +d.d || 0.2)),
      };
      for (const p of r.players) {
        if (p.id !== client.id && p.ws && p.ws.readyState === 1) send(p.ws, msg);
      }
      return;
    }
  });

  ws.on('close', () => leaveRoom(client));
  ws.on('error', () => leaveRoom(client));
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch (e) {}
  }
}, 15000);
wss.on('close', () => clearInterval(heartbeat));

server.listen(PORT, () => {
  console.log(`Stixelshot dedicated server listening on port ${PORT}`);
});
