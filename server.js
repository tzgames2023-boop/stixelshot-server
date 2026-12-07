const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const { createRoomVM } = require('./room-vm');

const PORT = process.env.PORT || 8080;
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LB_FILE = path.join(__dirname, 'leaderboard.json');

const rooms = new Map();
const lbMap = new Map();
let nextClientId = 1;

try {
  if (fs.existsSync(LB_FILE)) {
    const arr = JSON.parse(fs.readFileSync(LB_FILE, 'utf8'));
    if (Array.isArray(arr)) arr.forEach(r => { if (r && (r.id || r.name)) lbMap.set(r.id || r.name.toUpperCase(), r); });
  }
} catch (e) {}

function saveLb() {
  try { fs.writeFileSync(LB_FILE, JSON.stringify(Array.from(lbMap.values()))); } catch (e) {}
}

function updateLb(id, name, kills, gold, pf, wave, dw) {
  const n = String(name || '').trim().toUpperCase().slice(0, 16);
  if (!n || n === 'PLAYER') return;
  const pid = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const key = pid || n;
  const k = Math.max(0, Math.min(1e9, Math.round(+kills || 0)));
  const g = Math.max(0, Math.min(1e9, Math.round(+gold || 0)));
  const w = Math.max(0, Math.min(99999, Math.round(+wave || 0)));
  const d = Math.max(0, Math.min(99999, Math.round(+dw || 0)));
  const prev = lbMap.get(key) || { id: key, name: n, kills: 0, gold: 0, wave: 0, dw: 0, pf: null, ts: 0 };
  lbMap.set(key, {
    id: key,
    name: n,
    kills: Math.max(prev.kills || 0, k),
    gold: g,
    wave: Math.max(prev.wave || 0, w),
    dw: Math.max(prev.dw || 0, d),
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
  return { t: 'lb', kills: byKills, gold: byGold, wave: byWave, dw: byDw };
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
    try { ws.send(JSON.stringify(obj)); } catch (e) {}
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
      vt,
    });
  });
}

function leaveRoom(client) {
  const r = client.room;
  if (!r) return;
  client.room = null;
  const idx = r.players.findIndex(p => p.id === client.id);
  if (idx >= 0) r.players.splice(idx, 1);

  if (r.vm) {
    r.vm.guestLeft(client.id);
    if (r.players.length === 0) {
      r.vm.destroy();
      r.vm = null;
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
    ws,
    room: null,
    hi: { wi: 0, sk: 0, bs: 0, n: 'PLAYER', pf: null, mv: -1 },
  };

  ws.on('message', (raw) => {
    let d;
    try { d = JSON.parse(raw.toString()); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    const t = d.t;

    if (t === 'ping') {
      send(ws, { t: 'pong', s: d.s });
      return;
    }
    if (t === 'list') {
      send(ws, { t: 'rooms', l: getRoomList() });
      return;
    }
    if (t === 'lb_set') {
      updateLb(d.id, d.n, d.k, d.g, d.pf, d.w, d.dw);
      return;
    }
    if (t === 'lb_get') {
      send(ws, getLb());
      return;
    }
    if (t === 'hi') {
      client.hi = {
        wi: d.wi | 0,
        sk: d.sk | 0,
        bs: d.bs | 0,
        n: String(d.n || 'PLAYER').slice(0, 16),
        pf: d.pf || null,
        mv: d.mv !== undefined ? (d.mv | 0) : -1,
        lo: Array.isArray(d.lo) ? [d.lo[0] | 0, d.lo[1] | 0] : [0, 2],
      };
      if (client.room && !client.room.vm) broadcastLobby(client.room);
      return;
    }
    if (t === 'host') {
      leaveRoom(client);
      const code = makeCode();
      if (!code) { send(ws, { t: 'rej', why: 'busy' }); return; }
      if (d.hi) client.hi = { wi: d.hi.wi | 0, sk: d.hi.sk | 0, bs: d.hi.bs | 0, n: String(d.hi.n || 'PLAYER').slice(0, 16), pf: d.hi.pf || null, mv: d.hi.mv !== undefined ? (d.hi.mv | 0) : -1 };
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
      if (d.hi) client.hi = { wi: d.hi.wi | 0, sk: d.hi.sk | 0, bs: d.hi.bs | 0, n: String(d.hi.n || 'PLAYER').slice(0, 16), pf: d.hi.pf || null, mv: d.hi.mv !== undefined ? (d.hi.mv | 0) : -1 };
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
    if (t === 'start' && isLeader && !r.vm) {
      const cfg = Object.assign({}, r.cfg, d.cfg || {});
      r.cfg = cfg;
      r.vm = createRoomVM(
        (targetId, msg) => {
          const p = r.players.find(x => x.id === targetId);
          if (p) send(p.ws, msg);
        },
        () => {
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
      })));
      return;
    }
    if (t === 'in' && r.vm) {
      r.vm.guestInput(client.id, d.o);
      return;
    }
  });

  ws.on('close', () => leaveRoom(client));
  ws.on('error', () => leaveRoom(client));
});

server.listen(PORT, () => {
  console.log(`Stixelshot dedicated server listening on port ${PORT}`);
});
