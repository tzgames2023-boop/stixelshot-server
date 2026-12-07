const http = require('http');
const { WebSocketServer } = require('ws');
const { createRoomVM } = require('./room-vm');

const PORT = process.env.PORT || 8080;
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const rooms = new Map();
let nextClientId = 1;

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
    if (t === 'hi') {
      client.hi = {
        wi: d.wi | 0,
        sk: d.sk | 0,
        bs: d.bs | 0,
        n: String(d.n || 'PLAYER').slice(0, 16),
        pf: d.pf || null,
        mv: d.mv !== undefined ? (d.mv | 0) : -1,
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
