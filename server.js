'use strict';
// FALL RUSH multiplayer server: serves /public and runs rooms over WebSocket.
const http = require('http'), fs = require('fs'), path = require('path');
const { randomInt } = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const MAX = 10;          // players per room
const AUTO = 10000;      // quick match: ms to wait once 2+ players are in
const GRACE = 20000;     // ms after first finisher before results
const CAP = 150000;      // hard cap for a race
const LEAD = 2800;       // client countdown length (ms) before racing starts
const MIN_TIME = 15;     // faster than this is rejected as impossible

const pub = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/health') { res.writeHead(200); return res.end('ok'); }
  const fp = path.join(pub, path.normalize(url === '/' ? '/index.html' : url));
  if (!fp.startsWith(pub)) { res.writeHead(403); return res.end(); }
  fs.readFile(fp, (e, d) => {
    if (e) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    res.end(d);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 2048 });
const rooms = new Map();
let nid = 1;

const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
const bc = (r, o, except) => { const s = JSON.stringify(o); for (const p of r.players.values()) if (p !== except && p.ws.readyState === 1) p.ws.send(s); };
const newCode = () => { let c; do { c = String(randomInt(0, 1000000)).padStart(6, '0'); } while (rooms.has(c)); return c; };

function push(r) {
  bc(r, { t: 'room', code: r.code, quick: r.quick, state: r.state, host: r.host, max: MAX,
    startIn: r.autoAt ? Math.max(0, r.autoAt - Date.now()) : null,
    players: [...r.players.values()].map(p => ({ id: p.id, name: p.name, color: p.color })) });
}
function mkRoom(quick) {
  const r = { code: newCode(), quick, state: 'lobby', players: new Map(), host: null, fins: [], autoAt: 0 };
  rooms.set(r.code, r); return r;
}
function sched(r) {
  if (!r.quick || r.state !== 'lobby') return;
  const n = r.players.size;
  if (n < 2) { clearTimeout(r.timer); r.autoAt = 0; return; }
  const at = Date.now() + (n >= MAX ? 1500 : AUTO);
  if (r.autoAt && r.autoAt <= at) return;
  clearTimeout(r.timer); r.autoAt = at; r.timer = setTimeout(() => begin(r), at - Date.now());
}
function begin(r) {
  clearTimeout(r.timer); r.autoAt = 0;
  if (r.state !== 'lobby' || !r.players.size) return;
  r.state = 'race'; r.fins = []; r.t0 = Date.now() + LEAD;
  bc(r, { t: 'start' });
  r.end = setTimeout(() => endRace(r), CAP);
}
function endRace(r) {
  if (r.state !== 'race') return;
  clearTimeout(r.end); r.state = 'lobby';
  const done = new Set(r.fins.map(f => f.id));
  const dnf = [...r.players.values()].filter(p => !done.has(p.id)).map(p => ({ id: p.id, name: p.name, color: p.color, time: null }));
  bc(r, { t: 'results', ranking: r.fins.concat(dnf) });
  r.fins = []; sched(r); push(r);
}
function check(r) {
  if (r.state === 'race' && r.players.size && [...r.players.values()].every(q => r.fins.some(f => f.id === q.id))) endRace(r);
}
function join(p, r) {
  r.players.set(p.id, p); p.room = r;
  if (!r.host) r.host = p.id;
  sched(r); push(r);
}
function leave(p) {
  const r = p.room; if (!r) return;
  p.room = null; r.players.delete(p.id);
  if (!r.players.size) { clearTimeout(r.timer); clearTimeout(r.end); rooms.delete(r.code); return; }
  if (r.host === p.id) r.host = r.players.keys().next().value;
  sched(r); check(r); push(r);
}

wss.on('connection', ws => {
  const p = { id: String(nid++), ws, name: 'Player', color: 0xff4f6d, room: null, last: 0 };
  ws.isAlive = true; ws.on('pong', () => { ws.isAlive = true; });
  send(ws, { t: 'hello', id: p.id });
  ws.on('message', d => {
    let m; try { m = JSON.parse(d); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    if (m.name !== undefined) p.name = String(m.name).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 12) || 'Player';
    if (Number.isInteger(m.color) && m.color >= 0 && m.color <= 0xffffff) p.color = m.color;
    switch (m.t) {
      case 'quick': {
        leave(p);
        let best = null;
        for (const r of rooms.values()) if (r.quick && r.state === 'lobby' && r.players.size < MAX && (!best || r.players.size > best.players.size)) best = r;
        join(p, best || mkRoom(true)); break;
      }
      case 'create': leave(p); { const r = mkRoom(false); join(p, r); } break;
      case 'join': {
        const r = /^\d{6}$/.test(String(m.code)) ? rooms.get(String(m.code)) : null;
        if (!r || r.quick) return send(ws, { t: 'err', m: 'Room not found' });
        if (r.state !== 'lobby') return send(ws, { t: 'err', m: 'That race is already running' });
        if (r.players.size >= MAX) return send(ws, { t: 'err', m: 'Room is full' });
        leave(p); join(p, r); break;
      }
      case 'start': { const r = p.room; if (r && r.host === p.id && (!r.quick || r.players.size >= 2)) begin(r); break; }
      case 's': {
        const r = p.room; if (!r || r.state !== 'race') break;
        const n = Date.now(); if (n - p.last < 35) break; p.last = n;
        if (![m.x, m.y, m.z, m.r, m.vx, m.vz].every(Number.isFinite)) break;
        bc(r, { t: 's', id: p.id, x: m.x, y: m.y, z: m.z, r: m.r, vx: m.vx, vz: m.vz, g: m.g ? 1 : 0, st: m.st ? 1 : 0 }, p); break;
      }
      case 'fin': {
        const r = p.room; if (!r || r.state !== 'race' || r.fins.some(f => f.id === p.id)) break;
        const time = +((Date.now() - r.t0) / 1000).toFixed(2); if (time < MIN_TIME) break;
        r.fins.push({ id: p.id, name: p.name, color: p.color, time });
        bc(r, { t: 'fin', id: p.id, pos: r.fins.length, time });
        if (r.fins.length === 1) { clearTimeout(r.end); r.end = setTimeout(() => endRace(r), GRACE); }
        check(r); break;
      }
      case 'leave': leave(p); break;
    }
  });
  ws.on('close', () => leave(p));
  ws.on('error', () => {});
});

setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 30000);
server.listen(PORT, '0.0.0.0', () => console.log('FALL RUSH server on :' + PORT));
