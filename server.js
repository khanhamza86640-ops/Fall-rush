'use strict';
/* FALL RUSH multiplayer server (Node + ws). Lightweight, in-memory, single instance. */
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX = 4;
const TOURNAMENT_MAX = 7;
const TOURNAMENT_MIN = 5;
const TOURNAMENT_WAIT = 90000;
const TOURNAMENT_START_DELAY = 15000;
const TOURNAMENT_PRIZES = [1000, 600, 350, 200, 100, 50, 25];
const NLEV = 100000;
const COLORS = [0xff4f6d, 0xffc928, 0x3ddc97, 0x4cc9f0, 0xb072ff, 0xff8fab, 0xff9a3c];
// 2s course preview + 3.6s client countdown = 5.6s until race clock starts.
const COUNTDOWN_MS = 5600;
const QUICK_WAIT = 8000;
const QUICK_FULL = 1500;
const CAP_AFTER_FIRST = 120000;
const MAX_RACE = 600000;
const MIN_TIME = 6;
const NEXT_DELAY = 5000;

const rooms = new Map();
let nextId = 1;

/* One service serves BOTH the game page and the WebSocket (same host, same port).
   Only index.html is ever served (fixed paths, no user-controlled file paths). */
const INDEX_FILES = [path.join(__dirname, 'index.html'), path.join(__dirname, 'public', 'index.html')];

function serveIndex(req, res, i) {
  i = i || 0;
  if (i >= INDEX_FILES.length) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    return res.end('index.html not found next to server.js');
  }
  fs.readFile(INDEX_FILES[i], (err, buf) => {
    if (err) return serveIndex(req, res, i + 1);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

const server = http.createServer((req, res) => {
  const url = String(req.url || '/').split('?')[0];
  if (url === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    return res.end('ok');
  }
  const staticFiles = {
    '/manifest.webmanifest': ['manifest.webmanifest', 'application/manifest+json; charset=utf-8'],
    '/sw.js': ['sw.js', 'application/javascript; charset=utf-8'],
    '/icon.svg': ['icon.svg', 'image/svg+xml'],
    '/upgrade.js': ['upgrade.js', 'application/javascript; charset=utf-8']
  };
  if (staticFiles[url]) {
    const [file, type] = staticFiles[url];
    return fs.readFile(path.join(__dirname, file), (err, buf) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        return res.end('Asset not found');
      }
      res.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': (url === '/sw.js' || url === '/upgrade.js') ? 'no-cache' : 'public, max-age=3600',
        ...(url === '/sw.js' ? { 'Service-Worker-Allowed': '/' } : {})
      });
      res.end(buf);
    });
  }
  if (url === '/' || url === '/index.html') return serveIndex(req, res);
  if (url === '/status') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    return res.end('FALL RUSH Multiplayer Server Online');
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});
const wss = new WebSocketServer({ server, maxPayload: 2048 });

const send = (ws, o) => {
  try {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(o));
  } catch (e) {}
};
const connected = r => r.players.filter(p => p.on);
const bcast = (r, o, exceptId) => {
  for (const p of r.players) if (p.on && p.id !== exceptId) send(p.ws, o);
};

function roomInfo(r) {
  return {
    t: 'room',
    code: r.code,
    quick: r.quick,
    tournament: !!r.tournament,
    max: r.tournament ? TOURNAMENT_MAX : MAX,
    host: r.host,
    level: r.level,
    state: r.state,
    awaitingNext: r.awaitingNext,
    startIn: r.deadline ? Math.max(0, r.deadline - Date.now()) : null,
    players: r.players.map(p => ({
      id: p.id,
      name: p.name,
      color: p.color,
      skinId: p.skinId || 0,
      on: p.on,
      fin: p.time != null,
      next: !!p.next
    }))
  };
}
const pushRoom = r => bcast(r, roomInfo(r));

function genCode() {
  for (let i = 0; i < 100; i++) {
    const c = String(crypto.randomInt(100000, 1000000));
    if (!rooms.has(c)) return c;
  }
  return null;
}
function cleanName(n) {
  n = String(n == null ? '' : n).replace(/[^\w \-.!]/g, '').trim().slice(0, 12);
  return n || 'Player';
}
function uniqueName(r, n) {
  let name = n, k = 2;
  while (r.players.some(p => p.name === name)) name = n.slice(0, 10) + ' ' + k++;
  return name;
}
function cleanSkin(id) { id = parseInt(id, 10); return Number.isInteger(id) && id >= 0 && id <= 11 ? id : 0; }
function cleanLevel(l) {
  l = parseInt(l, 10);
  return l >= 1 && l <= NLEV ? l : 1;
}

function makeRoom(quick, level, tournament) {
  const code = genCode();
  if (!code) return null;
  const r = {
    code,
    quick,
    tournament: !!tournament,
    level,
    state: 'lobby',
    host: null,
    players: [],
    timer: null,
    auto: false,
    awaitingNext: false,
    deadline: 0,
    startAt: 0,
    finished: 0,
    cap: null,
    hard: null,
    hexTiles: new Set()
  };
  rooms.set(code, r);
  return r;
}

function cancelTimer(r) {
  clearTimeout(r.timer);
  r.timer = null;
  r.auto = false;
  r.deadline = 0;
}

function destroyRoom(r) {
  cancelTimer(r);
  clearTimeout(r.cap);
  clearTimeout(r.hard);
  r.cap = r.hard = null;
  rooms.delete(r.code);
}

function addPlayer(r, p, name, color, skinId) {
  p.name = uniqueName(r, name);
  p.color = color;
  p.skinId = skinId;
  p.on = true;
  p.time = null;
  p.next = false;
  p.room = r;
  r.players.push(p);
  if (!r.host) r.host = p.id;
  send(p.ws, { t: 'hello', id: p.id });
}

function armTournament(r, ms) {
  if (!r.tournament || r.state !== 'lobby' || connected(r).length < TOURNAMENT_MIN) return;
  const d = Date.now() + ms;
  if (r.deadline && r.deadline <= d) return;
  cancelTimer(r);
  r.deadline = d;
  const tok = setTimeout(() => {
    if (r.timer !== tok || !rooms.has(r.code)) return;
    r.timer = null;
    r.deadline = 0;
    if (connected(r).length >= TOURNAMENT_MIN) startRace(r);
    else pushRoom(r);
  }, ms);
  r.timer = tok;
}

function armQuick(r, ms) {
  if (!r.quick || r.state !== 'lobby') return;
  if (connected(r).length < 2) return cancelTimer(r);

  const d = Date.now() + ms;
  if (r.deadline && r.deadline <= d) return;

  cancelTimer(r);
  r.deadline = d;

  const tok = setTimeout(() => {
    if (r.timer !== tok || !rooms.has(r.code)) return;
    r.timer = null;
    r.deadline = 0;
    startRace(r);
  }, ms);

  r.timer = tok;
}

/* Quick Match auto-start remains unchanged. */
function scheduleNext(r) {
  cancelTimer(r);
  if (r.state !== 'lobby' || connected(r).length < 2) return;

  r.auto = true;
  r.deadline = Date.now() + NEXT_DELAY;

  const tok = setTimeout(() => {
    if (r.timer !== tok || !rooms.has(r.code)) return;
    r.timer = null;
    r.auto = false;
    r.deadline = 0;

    if (r.state !== 'lobby' || connected(r).length < 2) {
      return pushRoom(r);
    }
    r.level = r.level >= NLEV ? 1 : r.level + 1;
    startRace(r);
  }, NEXT_DELAY);

  r.timer = tok;
}

function startRace(r) {
  if (r.state !== 'lobby' || !rooms.has(r.code)) return;

  const on = connected(r);
  if (on.length < (r.tournament ? TOURNAMENT_MIN : r.quick ? 2 : 1)) return cancelTimer(r);

  cancelTimer(r);
  r.players = on;

  if (!r.players.some(p => p.id === r.host)) {
    r.host = r.players[0].id;
  }

  r.awaitingNext = false;
  clearTimeout(r.hard);
  r.hard = null;
  r.state = 'race';
  r.finished = 0;
  r.hexTiles.clear();
  r.startAt = Date.now() + COUNTDOWN_MS;

  for (const p of r.players) {
    p.time = null;
    p.next = false;
  }

  bcast(r, { t: 'start', level: r.level, startAt: r.startAt });
  pushRoom(r);

  r.hard = setTimeout(() => endRace(r), MAX_RACE + COUNTDOWN_MS);
}

/* Start the next private-room level only after every connected player chooses Next Level. */
function maybeStartNext(r) {
  if (!r || r.quick || !r.awaitingNext || r.state !== 'lobby') return;

  const on = connected(r);
  if (!on.length || !on.every(p => p.next)) return;

  if (r.level >= NLEV) return;

  r.level++;
  r.awaitingNext = false;
  startRace(r);
}

function checkDone(r) {
  if (r.state !== 'race') return;

  const on = connected(r);
  if (on.length === 0) return destroyRoom(r);

  if (on.every(p => p.time != null)) endRace(r);
}

function endRace(r) {
  if (r.state !== 'race') return;

  clearTimeout(r.cap);
  clearTimeout(r.hard);
  r.cap = r.hard = null;

  const fin = r.players
    .filter(p => p.time != null)
    .sort((a, b) => a.time - b.time);

  const dnf = r.players.filter(p => p.time == null);

  const ordered = fin.concat(dnf);
  const ranking = ordered.map((p, i) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    time: p.time,
    place: i + 1,
    reward: r.tournament && p.time != null ? (TOURNAMENT_PRIZES[i] || 0) : 0
  }));

  r.state = 'lobby';
  bcast(r, { t: 'results', ranking, tournament: !!r.tournament });
  if (r.tournament) {
    for (const p of connected(r)) p.room = null;
    r.players = [];
    destroyRoom(r);
    return;
  }

  r.players = connected(r);

  for (const p of r.players) {
    p.time = null;
    p.next = false;
  }

  if (!r.players.length) return destroyRoom(r);

  if (!r.players.some(p => p.id === r.host)) {
    r.host = r.players[0].id;
  }

  if (r.quick) {
    r.awaitingNext = false;
    scheduleNext(r);
  } else {
    cancelTimer(r);
    r.awaitingNext = true;
  }

  pushRoom(r);
}

function leaveRoom(p) {
  const r = p.room;
  if (!r) return;

  p.room = null;
  p.on = false;

  if (r.state === 'lobby') {
    r.players = r.players.filter(x => x !== p);
  } else {
    /* FIX: during a race keep a detached snapshot (for the results list) instead of the live
       player object. Otherwise, if this connection later joins another room, addPlayer() sets
       p.on = true again and the old room would still broadcast to it ("ghost" player). */
    const i = r.players.indexOf(p);
    if (i >= 0) {
      r.players[i] = {
        id: p.id,
        name: p.name,
        color: p.color,
        skinId: p.skinId || 0,
        on: false,
        time: p.time,
        next: false,
        ws: null,
        room: r
      };
    }
  }

  if (!connected(r).length) return destroyRoom(r);

  if (r.host === p.id) {
    r.host = connected(r)[0].id;
  }

  if (r.state === 'race') {
    pushRoom(r);
    checkDone(r);
  } else if (r.awaitingNext && !r.quick) {
    maybeStartNext(r);
    if (r.state !== 'race') pushRoom(r);
  } else {
    if (r.tournament && r.state === 'lobby') {
      if (connected(r).length < TOURNAMENT_MIN) cancelTimer(r);
      else if (!r.timer) armTournament(r, TOURNAMENT_START_DELAY);
    } else if (connected(r).length < 2) {
      cancelTimer(r);
    } else if (r.quick && !r.auto) {
      armQuick(r, QUICK_WAIT);
    }
    pushRoom(r);
  }
}

function onMessage(p, m) {
  switch (m.t) {
    case 'ping':
      return send(p.ws, { t: 'pong' });

    case 'create': {
      if (p.room) {
        return send(p.ws, { t: 'err', m: 'You are already in a room' });
      }

      const r = makeRoom(false, cleanLevel(m.level));
      if (!r) {
        return send(p.ws, { t: 'err', m: 'Server is busy, try again' });
      }

      addPlayer(r, p, cleanName(m.name), cleanColor(m.color), cleanSkin(m.skinId));
      return pushRoom(r);
    }

    case 'join': {
      if (p.room) {
        return send(p.ws, { t: 'err', m: 'You are already in a room' });
      }

      const code = String(m.code || '').replace(/\D/g, '');
      const r = code.length === 6 ? rooms.get(code) : null;

      if (!r || r.quick) {
        return send(p.ws, { t: 'err', m: 'Room not found. Check the 6-digit code.' });
      }
      if (r.state !== 'lobby') {
        return send(p.ws, { t: 'err', m: 'That race has already started' });
      }
      if (r.awaitingNext) {
        return send(p.ws, { t: 'err', m: 'This room is between levels. Please wait.' });
      }
      if (connected(r).length >= MAX) {
        return send(p.ws, { t: 'err', m: 'Room is full (4 players max)' });
      }

      addPlayer(r, p, cleanName(m.name), cleanColor(m.color), cleanSkin(m.skinId));
      return pushRoom(r);
    }

    case 'tournament': {
      if (p.room) return send(p.ws, { t: 'err', m: 'You are already in a room' });
      let r = null;
      for (const x of rooms.values()) {
        if (x.tournament && x.state === 'lobby' && connected(x).length < TOURNAMENT_MAX) {
          r = x;
          break;
        }
      }
      if (!r) r = makeRoom(false, 1, true);
      if (!r) return send(p.ws, { t: 'err', m: 'Tournament server is busy. Try again.' });
      addPlayer(r, p, cleanName(m.name), cleanColor(m.color), cleanSkin(m.skinId));
      const count = connected(r).length;
      if (count >= TOURNAMENT_MIN) armTournament(r, count >= TOURNAMENT_MAX ? 2000 : TOURNAMENT_START_DELAY);
      else if (!r.hard) {
        r.hard = setTimeout(() => {
          if (r.state !== 'lobby' || connected(r).length >= TOURNAMENT_MIN) return;
          for (const player of connected(r)) {
            send(player.ws, { t: 'err', m: 'Not enough players joined. Please try again.' });
            player.room = null;
          }
          r.players = [];
          destroyRoom(r);
        }, TOURNAMENT_WAIT);
      }
      return pushRoom(r);
    }

    case 'quick': {
      if (p.room) {
        return send(p.ws, { t: 'err', m: 'You are already in a room' });
      }

      let r = null;

      for (const x of rooms.values()) {
        if (x.quick && x.state === 'lobby' && connected(x).length < MAX) {
          r = x;
          break;
        }
      }

      if (!r) r = makeRoom(true, cleanLevel(m.level));
      if (!r) {
        return send(p.ws, { t: 'err', m: 'Server is busy, try again' });
      }

      addPlayer(r, p, cleanName(m.name), cleanColor(m.color), cleanSkin(m.skinId));
      armQuick(r, connected(r).length >= MAX ? QUICK_FULL : QUICK_WAIT);
      return pushRoom(r);
    }

    case 'setlevel': {
      const r = p.room;
      if (!r || r.state !== 'lobby' || r.host !== p.id) return;

      if (r.auto || r.awaitingNext) {
        return send(p.ws, { t: 'err', m: 'Next race is starting - same level' });
      }

      r.level = cleanLevel(m.level);
      return pushRoom(r);
    }

    case 'start': {
      const r = p.room;
      if (!r || r.host !== p.id) return;

      if (r.state !== 'lobby') {
        return send(p.ws, { t: 'err', m: 'Race already started' });
      }
      if (r.awaitingNext) {
        return send(p.ws, { t: 'err', m: 'Choose Next Level first' });
      }
      if (r.quick && connected(r).length < 2) {
        return send(p.ws, { t: 'err', m: 'Waiting for more players' });
      }

      return startRace(r);
    }

    case 'next': {
      const r = p.room;

      if (!r || r.quick || r.state !== 'lobby' || !r.awaitingNext) return;

      if (r.level >= NLEV) {
        return send(p.ws, { t: 'err', m: 'You have completed all levels!' });
      }

      if (!p.on || !r.players.includes(p)) return;

      p.next = true;
      pushRoom(r);
      return maybeStartNext(r);
    }

    case 'hx': {
      const r = p.room;
      const tile = Number(m.tile);
      if (!r || r.state !== 'race' || !Number.isInteger(tile) || tile < 0 || tile > 500 || r.hexTiles.has(tile)) return;
      r.hexTiles.add(tile);
      return bcast(r, { t: 'hx', tile, dropAt: Date.now() + 1000 });
    }

    case 's': {
      const r = p.room;
      if (!r || r.state !== 'race') return;

      const n = v => (
        typeof v === 'number' && isFinite(v)
          ? Math.max(-1e4, Math.min(1e4, v))
          : 0
      );

      bcast(r, {
        t: 's',
        id: p.id,
        x: n(m.x),
        y: n(m.y),
        z: n(m.z),
        r: n(m.r),
        vx: n(m.vx),
        vz: n(m.vz),
        g: m.g ? 1 : 0,
        st: m.st ? 1 : 0
      }, p.id);

      return;
    }

    case 'fin': {
      const r = p.room;
      if (!r || r.state !== 'race' || p.time != null) return;

      const time = (Date.now() - r.startAt) / 1000;
      if (time < MIN_TIME) return;

      p.time = Math.round(time * 100) / 100;
      r.finished++;

      const info = {
        t: 'fin',
        id: p.id,
        pos: r.finished,
        time: p.time
      };

      if (r.finished === 1 && connected(r).some(x => x.time == null)) {
        info.cap = CAP_AFTER_FIRST / 1000;
        r.cap = setTimeout(() => endRace(r), CAP_AFTER_FIRST);
      }

      bcast(r, info);
      pushRoom(r);
      return checkDone(r);
    }

    case 'leave':
      return leaveRoom(p);
  }
}

const cleanColor = c => (COLORS.includes(c) ? c : COLORS[0]);

wss.on('connection', ws => {
  const p = {
    id: 'p' + nextId++,
    ws,
    room: null,
    name: 'Player',
    color: COLORS[0],
    skinId: 0,
    on: false,
    time: null,
    next: false
  };

  ws.alive = true;
  let count = 0;
  let tick = Date.now();

  ws.on('pong', () => {
    ws.alive = true;
  });

  ws.on('message', (data, isBinary) => {
    ws.alive = true;
    if (isBinary) return; /* protocol is JSON text only */

    const now = Date.now();
    if (now - tick > 1000) {
      tick = now;
      count = 0;
    }

    if (++count > 60) return;

    let m;
    try {
      m = JSON.parse(data.toString());
    } catch (e) {
      return send(ws, { t: 'err', m: 'Bad message' });
    }

    if (!m || typeof m.t !== 'string') return;

    try {
      onMessage(p, m);
    } catch (e) {
      console.error('handler error', e);
      send(ws, { t: 'err', m: 'Server error' });
    }
  });

  ws.on('close', () => {
    try {
      leaveRoom(p);
    } catch (e) {
      console.error(e);
    }
  });

  ws.on('error', () => {});
});

setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.alive) return ws.terminate();
    ws.alive = false;
    try {
      ws.ping();
    } catch (e) {}
  });
}, 25000);

wss.on('error', e => console.error('wss error', e));
server.on('error', e => console.error('http server error', e));
/* keep every room alive if one unexpected error slips through */
process.on('uncaughtException', e => console.error('uncaughtException', e));
process.on('unhandledRejection', e => console.error('unhandledRejection', e));

server.listen(PORT, () => {
  console.log('FALL RUSH server listening on ' + PORT);
});
