const vm = require('vm');
const fs = require('fs');
const path = require('path');

const GAME_CODE = fs.readFileSync(path.join(__dirname, 'game-core.js'), 'utf8');

function makeEl(id) {
  const cls = new Set();
  const el = {
    id: id || '',
    tagName: 'DIV',
    style: { setProperty: () => {}, removeProperty: () => {} },
    dataset: {},
    children: [],
    value: '',
    textContent: '',
    innerHTML: '',
    width: 960,
    height: 540,
    disabled: false,
    classList: {
      add: (...a) => a.forEach(c => cls.add(c)),
      remove: (...a) => a.forEach(c => cls.delete(c)),
      toggle: (c, f) => { if (f === undefined) { if (cls.has(c)) cls.delete(c); else cls.add(c); } else if (f) cls.add(c); else cls.delete(c); },
      contains: c => cls.has(c),
    },
    setAttribute: () => {},
    getAttribute: () => '',
    appendChild: c => { el.children.push(c); return c; },
    insertBefore: c => { el.children.push(c); return c; },
    get firstChild() { return el.children[0] || null; },
    get lastChild() { return el.children[el.children.length - 1] || null; },
    removeChild: c => { const i = el.children.indexOf(c); if (i >= 0) el.children.splice(i, 1); return c; },
    remove: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    focus: () => {},
    blur: () => {},
    scrollIntoView: () => {},
    querySelector: () => makeEl(),
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }),
    getContext: () => new Proxy({}, {
      get: (t, k) => {
        if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop: () => {} });
        if (k === 'measureText') return () => ({ width: 10 });
        if (k === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
        return () => {};
      }
    }),
    toDataURL: () => '',
  };
  return el;
}

function createRoomVM(onSendToGuest, onMatchEnd) {
  const els = new Map();
  const getEl = (id) => {
    if (!els.has(id)) els.set(id, makeEl(id));
    return els.get(id);
  };

  const timers = new Set();
  const intervals = new Set();
  let nextRaf = 1;
  const rafs = new Map();

  const stubDoc = {
    hidden: false,
    readyState: 'complete',
    head: makeEl('head'),
    body: makeEl('body'),
    documentElement: makeEl('html'),
    getElementById: getEl,
    querySelector: () => makeEl(),
    querySelectorAll: () => [],
    createElement: (tag) => { const e = makeEl(); e.tagName = String(tag || 'DIV').toUpperCase(); return e; },
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  const store = new Map();
  const ctx = {
    console,
    Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Error, Map, Set, Promise,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    performance: { now: () => performance.now() },
    navigator: { onLine: true, userAgent: 'NodeHeadless', getGamepads: () => [] },
    localStorage: {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    document: stubDoc,
    location: { protocol: 'https:', href: 'https://stixelshot.local/' },
    innerWidth: 960,
    innerHeight: 540,
    devicePixelRatio: 1,
    Image: function () { return makeEl('img'); },
    Audio: function () { return { play: () => Promise.resolve(), pause: () => {}, addEventListener: () => {} }; },
    AudioContext: function () {
      return {
        state: 'running',
        currentTime: 0,
        destination: {},
        resume: () => Promise.resolve(),
        createGain: () => ({ gain: { value: 1, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, linearRampToValueAtTime: () => {} }, connect: () => {} }),
        createOscillator: () => ({ frequency: { value: 440, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {}, type: 'sine' }),
        createBufferSource: () => ({ connect: () => {}, start: () => {}, stop: () => {} }),
        createBiquadFilter: () => ({ frequency: { value: 1000 }, connect: () => {} }),
        createBuffer: () => ({ getChannelData: () => new Float32Array(100) }),
        decodeAudioData: () => Promise.resolve({}),
      };
    },
    fetch: () => Promise.reject(new Error('offline')),
    WebSocket: function () { return { close: () => {}, send: () => {} }; },
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout: (fn, ms, ...args) => {
      const t = setTimeout(() => { timers.delete(t); fn(...args); }, ms);
      timers.add(t);
      return t;
    },
    clearTimeout: (t) => { timers.delete(t); clearTimeout(t); },
    setInterval: (fn, ms, ...args) => {
      const safeMs = (typeof ms === 'number' && ms > 0 && ms < 20) ? 20 : ms;
      const t = setInterval(fn, safeMs, ...args);
      intervals.add(t);
      return t;
    },
    clearInterval: (t) => { intervals.delete(t); clearInterval(t); },
    requestAnimationFrame: (fn) => {
      const id = nextRaf++;
      const t = setTimeout(() => { rafs.delete(id); fn(performance.now()); }, 32);
      rafs.set(id, t);
      return id;
    },
    cancelAnimationFrame: (id) => {
      const t = rafs.get(id);
      if (t) { clearTimeout(t); rafs.delete(id); }
    },
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;

  vm.createContext(ctx);
  var srvHook = `
    window.SRV_ON_SEND = null;
    window.SRV_ON_END = null;
    // Patch netEnd / onBackToRoom so server notifies room manager when match ends
    var _origNetEnd = netEnd;
    netEnd = function() {
      var msg, G = NET.G;
      if (gmode === 'duel') {
        var m = Math.max.apply(null, sc.slice(0, np)), wi0 = sc.indexOf(m), wt = stkOn() ? STK.wt : tms[wi0];
        G.forEach(function(g, j) { if (!g.left && tms[j] === wt) netGold(j + 1, WIN_G); });
        msg = mwTitle() + ' THE MATCH!\\n' + sc.slice(0, np).map(function(v, j) { return nm2(j) + ' ' + v; }).join('   ');
      } else {
        var ks = [];
        for (var i = 0; i < G.length; i++) ks.push(nm2(i) + ' ' + kl[i] + ' (A ' + asl[i] + ')');
        msg = 'GAME OVER - YOU REACHED WAVE ' + wave + '\\nKILLS: ' + ks.join('   ');
      }
      G.forEach(function(g) { if (!g.left) try { g.c.send({ t: 'end', msg: msg }); } catch (e) {} });
      netCleanup();
      if (SRV_ON_END) SRV_ON_END(msg);
    };
    // Patch netGold so slot 0..7 maps to G[slot-1] or G[0] cleanly:
    // On dedicated server, G[0] = slot 0 (P), G[1] = slot 1, ...
    // Let's keep G[0] as slot 0 and feed G[0].inp into P's controls!
    var _origLoop = loop;
    function srvSyncP0() {
      if (!NET.on || NET.role !== 'host' || !P) return;
      var g0 = NET.G[0];
      if (!g0 || g0.left) { P.id = 0; P.cpu = 1; hum[0] = 0; return; }
      P.cpu = 0; hum[0] = 1;
      var o = g0.inp || {};
      if (typeof o.gk === 'number' && o.gk >= 0 && o.gk < WEAPONS.length && o.gk !== P.gk) { P.gk = o.gk; wi = o.gk; reloading = 0; P.burst = 0; }
      keys.a = o.mv < 0; keys.d = o.mv > 0;
      keys.w = !!o.jump;
      keys.up = o.av < 0; keys.down = o.av > 0;
      keys.j = false; keys.r = !!o.rl;
      if (o.rl && !g0._rl) doReload();
      g0._rl = !!o.rl;
      if (o.dash) dashP();
      if (o.ab1 && !g0._ab1) ablUse(ab(P).pick[0] >= 0 ? ab(P).pick[0] : ABL_LST[0][0], P);
      if (o.ab2 && !g0._ab2) ablUse(ab(P).pick[1] >= 0 ? ab(P).pick[1] : ABL_LST[1][0], P);
      g0._ab1 = !!o.ab1; g0._ab2 = !!o.ab2;
      if (typeof o.ang === 'number' && isFinite(o.ang)) {
        mouse.used = true; mouse.t = performance.now();
        mouse.sx = W / 2 + (P.x + Math.cos(o.ang) * 120 - cam.x) * cam.z;
        mouse.sy = H / 2 + (P.y - 26 * CSC + Math.sin(o.ang) * 120 - cam.y) * cam.z;
      } else {
        mouse.used = false;
      }
    }
    function srvApplyPos(e, o) {
      if (!e || !o || e.dead || e.gone || e.dh || e.suck || (e.lt > 0) || freeze || countT > 0 || roundT > 0) return;
      if (typeof o.x === 'number' && typeof o.y === 'number' && isFinite(o.x) && isFinite(o.y)) {
        if (Math.hypot(o.x - e.x, o.y - e.y) < 600) {
          e.x = Math.max(10, Math.min(WW - 10, o.x));
          e.y = Math.max(-200, Math.min(H + 100, o.y));
          if (typeof o.vx === 'number' && isFinite(o.vx)) e.vx = o.vx;
          if (typeof o.vy === 'number' && isFinite(o.vy)) e.vy = o.vy;
          if (o.dir === 1 || o.dir === -1) e.dir = o.dir;
        }
      }
    }
    var _origHumanTick = humanTick;
    humanTick = function(c, dt) {
      if (NET.on && c && c.net && NET.G[c.id] && NET.G[c.id].inp) {
        NET.G[c.id].inp.sh = 0;
        c.burst = 0;
      }
      _origHumanTick(c, dt);
      if (NET.on && c && c.net && NET.G[c.id]) srvApplyPos(c, NET.G[c.id].inp);
    };
    function srvGuestHit(id, d) {
      if (!NET.on || !run || !d || freeze || countT > 0 || roundT > 0) return;
      var shooter = null;
      for (var i = 0; i < NET.G.length; i++) {
        if (NET.G[i]._srvId === id && !NET.G[i].left) {
          shooter = (i === 0) ? P : ([P].concat(allies, foes).find(function(x) { return x.id === i && x.hum; }) || null);
          break;
        }
      }
      if (!shooter || shooter.dead || shooter.hp <= 0 || shooter.dh) return;
      var tid = d.tid | 0;
      var target = [P].concat(allies, foes).find(function(x) { return x && x.nid === tid; });
      if (!target || target === shooter || target.gone || target.fin || target.dh) return;
      if (!target.dead && target.hp <= 0) return;
      if (gmode === 'duel' && sameTm(target, shooter)) return;
      if (target.dsh > 0 || target.abI > 0) return;
      var now = performance.now();
      var gk = (d.w !== undefined) ? (d.w | 0) : (shooter.gk | 0);
      var wObj = (typeof WEAPONS !== 'undefined' && WEAPONS[gk]) ? WEAPONS[gk] : null;
      // Prevent burst/lag-spike hit stacking: cap per-hit rate per shooter->target pair (except shotgun pellets)
      var isShotgun = !!(wObj && wObj.pel > 1);
      var kPair = '_lh_' + shooter.id;
      if (!isShotgun && target[kPair] && (now - target[kPair]) < 20) return;
      target[kPair] = now;
      var maxDmg = 180;
      if (wObj && gmode === 'duel' && !wObj.snp && !wObj.b3) {
        maxDmg = Math.max(40, (wObj.dmg || 40) * 1.6);
      }
      var dmg = Math.max(0, Math.min(maxDmg, +d.d || 0));
      if (dmg <= 0) return;
      if (target.dead) {
        target.dT = (target.dT || 0) + dmg / (typeof RV_HITD !== 'undefined' ? RV_HITD : 2);
        splat(target, 6, d.vx || 0);
        return;
      }
      var dealt = armHit(target, dmg * GUN_DMG * upA(target));
      target.hp = Math.max(0, target.hp - dealt);
      target.nh = 0;
      revCancel(target);
      splat(target, 6, d.vx || 0);
      target.lk = shooter;
      target.lkT = performance.now();
      target.lkW = (d.w !== undefined) ? (d.w | 0) : shooter.gk;
      target.lkH = !!d.h;
    }
    var _origNetCleanIn = netCleanIn;
    netCleanIn = function(o) {
      var res = _origNetCleanIn(o);
      if (o && typeof o.x === 'number' && isFinite(o.x)) res.x = o.x;
      if (o && typeof o.y === 'number' && isFinite(o.y)) res.y = o.y;
      if (o && typeof o.vx === 'number' && isFinite(o.vx)) res.vx = o.vx;
      if (o && typeof o.vy === 'number' && isFinite(o.vy)) res.vy = o.vy;
      if (o && (o.dir === 1 || o.dir === -1)) res.dir = o.dir;
      return res;
    };
    var _origLoop = loop;
    loop = function(n) { srvSyncP0(); var _r = _origLoop(n); if (NET.on && NET.role === 'host' && P && NET.G[0] && !NET.G[0].left && NET.G[0].inp) srvApplyPos(P, NET.G[0].inp); return _r; };
    draw = function() {};
    ui = function() {};
    kfAdd = function() {};
    bloodOn = false;
    corpse = function() {};
    function srvBroadcastFx(msg) {
      if (!NET.on || !NET.G) return;
      for (var _fi = 0; _fi < NET.G.length; _fi++) {
        var _fg = NET.G[_fi];
        if (_fg && !_fg.left && _fg.c && _fg.c.open) {
          try { _fg.c.send(msg); } catch (e) {}
        }
      }
    }
    var _origShoot = shoot;
    shoot = function(e, a, sp, dmg, life, pierce, kick) {
      var _bl = bul.length;
      _origShoot(e, a, sp, dmg, life, pierce, kick);
      if (NET.on && NET.role === 'host' && bul.length > _bl) {
        var _gk = (e === P && !P.cpu) ? wi : (e ? e.gk : 0);
        for (var _bi = _bl; _bi < bul.length; _bi++) {
          var _b = bul[_bi];
          if (!_b) continue;
          // Keep rockets, pumpkins, grenades, and seekers in s.b for authoritative explosions/steering
          if (_b.rk || _b.pk || _b.gl || _b.rz || _b.sek) continue;
          _b._fxSent = 1;
          srvBroadcastFx({
            t: 'fxshot',
            x: Math.round(_b.x), y: Math.round(_b.y),
            vx: Math.round(_b.vx), vy: Math.round(_b.vy),
            gk: _gk | 0,
            life: Math.max(0.05, Math.min(3, +_b.life || 1)),
            tm: _b.team ? 1 : 0,
            waf: _b.waf ? 1 : 0,
            kun: _b.kun ? 1 : 0,
          });
        }
      }
    };
    var _origZapFire = zapFire;
    zapFire = function(e, a, dmg) {
      var _zl = ZAP_FX.length;
      _origZapFire(e, a, dmg);
      if (NET.on && NET.role === 'host' && ZAP_FX.length > _zl) {
        for (var _zi = _zl; _zi < ZAP_FX.length; _zi++) {
          var _z = ZAP_FX[_zi];
          if (!_z) continue;
          srvBroadcastFx({
            t: 'fxzap',
            x1: Math.round(_z.x1), y1: Math.round(_z.y1),
            x2: Math.round(_z.x2), y2: Math.round(_z.y2),
            d: Math.max(0.08, Math.min(0.5, +_z.d || 0.2)),
          });
        }
      }
    };
    var _origNetHostSnap = netHostSnap;
    netHostSnap = function() {
      corpses.length = 0;
      limbs.length = 0;
      stains.length = 0;
      if (parts.length > 20) parts.splice(0, parts.length - 20);
      var _savedBul = bul;
      bul = _savedBul.filter(function(b) { return !b._fxSent; });
      try { return _origNetHostSnap(); } finally { bul = _savedBul; }
    };
    function srvStartMatch(cfg, players) {
      // players: [{ id, wi, sk, bs, n }]
      var G = players.map(function(pl, idx) {
        return {
          _srvId: pl.id,
          ok: true,
          wi: pl.wi | 0,
          sk: pl.sk | 0,
          bs: pl.bs | 0,
          n: pl.n || ('P' + (idx + 1)),
          left: false,
          inT: performance.now(),
          inp: { mv: 0, jump: 0, av: 0, sh: 0, rl: 0, dash: 0, ang: null },
          c: {
            open: true,
            send: function(d) { if (SRV_ON_SEND) SRV_ON_SEND(pl.id, d); },
            close: function() {}
          }
        };
      });
      var endl = cfg.m === 'endless', isDwv = !!(cfg.dwv && !cfg.core), cap = endl ? 4 : 8, nh = G.length;
      if (isDwv) {
        if (nh > 4) nh = 4;
        var cpuN = Math.min(4, nh);
        n = Math.min(8, nh + cpuN);
        nc = n - nh;
      } else {
        var nc = Math.max(0, Math.min(cfg.cpu | 0, cap - nh)), n = nh + nc;
        if (endl && nh > 4) { nh = 4; n = 4; nc = 0; }
        if (!endl && n < 2) { nc = 1; n = 2; }
      }
      NET.on = true; NET.role = 'host'; NET.seq = 0; NET.q = []; NET.nid = 0;
      NET.G = G; NET.me = -1;
      NET.nms = G.map(function(q) { return nsan(q.n || ''); });
      coreOn = !!(endl && cfg.core);
      if (coreOn) cfg.map = 4;
      bgOn = !!cfg.bg; bgMode = cfg.bgMode || 'tdm'; bgTier = [0, 0, 0, 0, 0, 0, 0, 0];
      DWV.active = isDwv ? 1 : 0; DWV.n = 0; DWV.k = 0; DWV.a = 0; DWV.fm = nh > 1 ? 1 : 0;
      setMode((endl && !isDwv) ? 'endless' : 'duel'); np = n; if (endl && !isDwv) npE = n; else npD = n;
      ablOn = true;
      for (var ak = 0; ak < abOwn.length; ak++) abOwn[ak] = 1;
      for (var wk = 0; wk < owned.length; wk++) owned[wk] = 1;
      for (var i = 0; i < 8; i++) { hum[i] = i < nh ? 1 : 0; hgun[i] = i < nh ? G[i].wi : -1; dfs[i] = cfg.dif !== undefined ? cfg.dif : 2; if (i < nh && Array.isArray(players[i].lo)) LO[i] = players[i].lo.slice(); }
      wi = G[0].wi; priWi = G[0].wi; skinSel = G[0].sk; bskSel = G[0].bs; gunAttEq = (G[0].gg && G[0].gg.a) ? G[0].gg.a : {};
      if (bgOn) {
        var isTdm = bgMode === 'tdm';
        for (var i = 0; i < 8; i++) tms[i] = isTdm ? (i % 2) : i;
        revDuel = false; duelFF = false; duelStyle = 'rounds'; duelDrops = true; duelHaz = false; duelMut = false; mapRand = false;
      } else if (isDwv) {
        for (var i = 0; i < 8; i++) tms[i] = i < nh ? 0 : 1;
        revDuel = true; duelFF = false; duelStyle = 'rounds'; duelFT = 5; duelTL = 45; duelDrops = true; duelHaz = true; duelMut = false; mapRand = true; cpuGuns = [];
      } else if (endl) { for (var i = 0; i < 8; i++) tms[i] = i; }
      else {
        var f = cfg.fmt | 0; if (f === 2 && nc === 0) f = 0;
        if (f === 0) {
          for (var i = 0; i < 8; i++) tms[i] = i;
        } else if (f === 1 && Array.isArray(cfg.tms) && cfg.tms.length >= 2) {
          for (var i = 0; i < 8; i++) tms[i] = Math.max(0, Math.min(7, (cfg.tms[i] | 0)));
        } else {
          for (var i = 0; i < 8; i++) tms[i] = f === 1 ? (i < Math.ceil(n / 2) ? 0 : 1) : (i < nh ? 0 : 1);
        }
      }
      if (!isDwv) {
        revDuel = !!cfg.rv; duelStyle = cfg.sty ? 'stocks' : 'rounds';
        if (cfg.ft !== undefined) duelFT = Math.max(1, Math.min(25, cfg.ft | 0));
        if (cfg.stk !== undefined) duelStk = Math.max(1, Math.min(20, cfg.stk | 0));
        if (cfg.tl !== undefined) duelTL = Math.max(0, Math.min(300, cfg.tl | 0));
        if (cfg.ff !== undefined) duelFF = !!cfg.ff;
        if (cfg.dr !== undefined) duelDrops = !!cfg.dr;
        if (cfg.hz !== undefined) duelHaz = !!cfg.hz;
        if (cfg.mu !== undefined) duelMut = !!cfg.mu;
        if (cfg.ch !== undefined) duelChute = !!cfg.ch;
        if (cfg.dk && typeof cfg.dk === 'object') duelKinds = Object.assign({}, duelKinds, cfg.dk);
        if (cfg.cz && typeof cfg.cz === 'object') duelCrazy = Object.assign({}, duelCrazy, cfg.cz);
      }
      loadMap(cfg.map | 0);
      startNow();
      ab(P).pick = LO[0].slice();
      foes.concat(allies).forEach(function(u) { if (u && u.hum && LO[u.id]) ab(u).pick = LO[u.id].slice(); if (u && u.hum && G[u.id] && G[u.id].gg) { u._gg = G[u.id].gg; u.am = entGunMag(u, u.gk); } });
      var cos = G.map(function(g) { return [g.sk, g.bs, g.gg || null]; });
      for (var ci = G.length; ci < np; ci++) cos.push(fitFor(ci));
      G.forEach(function(g, j) {
        g.c.send({
          t: 'go', m: gmode, map: mapSel, WW: WW, WB: WB, plats: plats,
          me: j, np: np, hum: hum.slice(0, np), tms: tms.slice(0, np),
          rv: revDuel ? 1 : 0, sty: duelStyle === 'stocks' ? 1 : 0,
          ff: duelFF ? 1 : 0, ft: duelFT, stk: duelStk, tl: duelTL,
          core: coreOn ? 1 : 0, dwv: DWV.active ? 1 : 0, bg: bgOn ? 1 : 0, bgMode: bgMode,
          guns: G.map(function(q) { return q.wi | 0; }),
          cos: cos, nms: NET.nms, mu: cfg.mu !== undefined ? cfg.mu : -1
        });
      });
    }
    function srvGuestInput(id, o) {
      if (!NET.on) return;
      for (var i = 0; i < NET.G.length; i++) {
        if (NET.G[i]._srvId === id) {
          NET.G[i].inT = performance.now();
          if (o && typeof o === 'object') NET.G[i].inp = netCleanIn(o);
          break;
        }
      }
    }
    function srvGuestSwap(id, newWi) {
      if (!NET.on) return;
      var nw = newWi | 0;
      if (nw < 0 || nw >= WEAPONS.length) return;
      for (var i = 0; i < NET.G.length; i++) {
        if (NET.G[i]._srvId === id) {
          NET.G[i].wi = nw;
          if (NET.G[i].inp && typeof NET.G[i].inp === 'object') NET.G[i].inp.gk = nw;
          hgun[i] = nw;
          if (i === 0 && typeof P !== 'undefined' && P) {
            wi = nw; P.gk = nw; secOn = isSec(nw) ? 1 : 0; reloading = 0; P.burst = 0; P.cd = .12;
          } else {
            [P].concat(allies, foes).forEach(function(e) {
              if (e && e.id === i) { e.gk = nw; e.secOn = isSec(nw) ? 1 : 0; e.rel = 0; e.burst = 0; e.cd = .12; }
            });
          }
          break;
        }
      }
    }
    function srvGuestLeft(id) {
      if (!NET.on) return;
      for (var i = 0; i < NET.G.length; i++) {
        if (NET.G[i]._srvId === id && !NET.G[i].left) {
          NET.G[i].left = true;
          if (i === 0) { P.id = 0; P.cpu = 1; hum[0] = 0; toast('PLAYER 1 LEFT - A CPU TAKES OVER'); }
          else {
            [P].concat(allies, foes).forEach(function(e) { if (e.id === i) { e.net = 0; e.hum = 0; } });
            hum[i] = 0;
            toast('PLAYER ' + (i + 1) + ' LEFT - A CPU TAKES OVER');
          }
          break;
        }
      }
    }
    // Fix newRound, startNow (Endless), and humanIn so G[0]=slot0(P), G[1]=slot1, etc.
    var _origHumanIn = humanIn;
    humanIn = function(c) {
      if (c && c.net && NET.G[c.id]) {
        var ng = NET.G[c.id];
        if (!ng || ng.left || performance.now() - ng.inT > 7000) return { mv: 0, jump: 0, av: 0, sh: 0, rl: 0, dash: 0, ang: null };
        return Object.assign({}, ng.inp);
      }
      return _origHumanIn(c);
    };
    var _origNetGold = netGold;
    netGold = function(slot, n) {
      var g = NET.G[slot];
      if (g && !g.left && g.c.open) try { g.c.send({ t: 'gold', n: n }); } catch (e) {}
    };
    var _origNewRound = newRound;
    newRound = function() {
      _origNewRound();
      if (NET.on && NET.role === 'host') {
        if (P && LO[0]) ab(P).pick = LO[0].slice();
        foes.forEach(function(f) { if (f.hum && NET.G[f.id] && !NET.G[f.id].left) { f.net = f.id; if (LO[f.id]) ab(f).pick = LO[f.id].slice(); } });
      }
    };
    window.srvStartMatch = srvStartMatch;
    window.srvGuestInput = srvGuestInput;
    window.srvGuestSwap = srvGuestSwap;
    window.srvGuestHit = srvGuestHit;
    window.srvGuestLeft = srvGuestLeft;
    window.netCleanup = netCleanup;
  `;
  var endIdx = GAME_CODE.lastIndexOf("})();");
  var patchedCode = GAME_CODE.slice(0, endIdx) + "\n" + srvHook + "\n})();";
  vm.runInContext(patchedCode, ctx, { filename: 'game-core.js' });

  ctx.SRV_ON_SEND = onSendToGuest;
  ctx.SRV_ON_END = onMatchEnd;

  return {
    startMatch: (cfg, players) => ctx.srvStartMatch(cfg, players),
    guestInput: (id, o) => ctx.srvGuestInput(id, o),
    swap: (id, newWi) => ctx.srvGuestSwap(id, newWi),
    guestHit: (id, d) => ctx.srvGuestHit(id, d),
    guestLeft: (id) => ctx.srvGuestLeft(id),
    destroy: () => {
      try { ctx.netCleanup(); } catch (e) {}
      for (const t of timers) clearTimeout(t);
      for (const t of intervals) clearInterval(t);
      for (const t of rafs.values()) clearTimeout(t);
      timers.clear(); intervals.clear(); rafs.clear();
    },
  };
}

module.exports = { createRoomVM };
