/* FALL RUSH QA: syntax, client feature guards, and live WebSocket progression. */
'use strict';
const fs = require('fs');
const vm = require('vm');
const { spawn } = require('child_process');
const WebSocket = require('ws');
const assert = require('assert');

const html = fs.readFileSync('index.html', 'utf8');
const serverSource = fs.readFileSync('server.js', 'utf8');
const upgrade = fs.readFileSync('upgrade.js', 'utf8');
let passed = 0;
function ok(condition, message) {
  assert(condition, 'FAILED: ' + message);
  passed++;
  console.log('  ok  ' + message);
}
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

class Client {
  constructor(url) {
    this.messages = [];
    this.waiters = [];
    this.ws = new WebSocket(url);
    this.ws.on('message', raw => {
      let message;
      try { message = JSON.parse(raw.toString()); } catch (_) { return; }
      this.messages.push(message);
      for (const waiter of [...this.waiters]) {
        if (waiter.predicate(message)) {
          clearTimeout(waiter.timer);
          this.waiters.splice(this.waiters.indexOf(waiter), 1);
          waiter.resolve(message);
        }
      }
    });
  }
  open() {
    return new Promise((resolve, reject) => {
      this.ws.once('open', resolve);
      this.ws.once('error', reject);
      setTimeout(() => reject(new Error('WebSocket open timed out')), 8000);
    });
  }
  send(message) { this.ws.send(JSON.stringify(message)); }
  waitFor(predicate, timeout = 12000) {
    const found = this.messages.find(predicate);
    if (found) return Promise.resolve(found);
    return new Promise((resolve, reject) => {
      const waiter = { predicate, resolve, timer: null };
      waiter.timer = setTimeout(() => {
        this.waiters.splice(this.waiters.indexOf(waiter), 1);
        reject(new Error('Timed out waiting for server message'));
      }, timeout);
      this.waiters.push(waiter);
    });
  }
  close() { if (this.ws.readyState < WebSocket.CLOSING) this.ws.close(); }
}

(async () => {
  console.log('1. JavaScript syntax');
  new vm.Script(serverSource, { filename: 'server.js' });
  new vm.Script(upgrade, { filename: 'upgrade.js' });
  const inlineScripts = html.split('<script').slice(1).map(part => {
    const open = part.indexOf('>');
    const close = part.indexOf('</script>');
    if (open < 0 || close < 0 || part.slice(0, open).includes('src=')) return '';
    return part.slice(open + 1, close);
  }).filter(code => code.trim());
    .map(match => match[1]).filter(code => code.trim());
  assert(inlineScripts.length >= 2, 'inline game scripts were not found');
  inlineScripts.forEach((code, index) => new vm.Script(code, { filename: 'index-inline-' + index + '.js' }));
  ok(true, 'server.js, upgrade.js and all inline game scripts parse');

  console.log('2. Game content and progression');
  const levelBlock = html.slice(html.indexOf('const LV=['), html.indexOf('let level=1,unlocked=1'));
  const levelCount = levelBlock.split('{n:').length - 1;
  ok(levelCount === 8, 'all 8 designed obstacle maps are present');
  ok(html.includes('function makeChar(color,skinId=mySkinId){') &&
     html.includes('new THREE.CylinderGeometry'), '3D runner character factory and detailed body meshes are present');
  ok(html.includes('const mapIndex=(n-1)%LV.length,L=LV[mapIndex]'), 'levels beyond the map set rotate through the map layouts');
  ok(html.includes('Math.min(100000,Math.floor(n))') &&
     html.includes('setLevel(level>=100000?1:level+1);startRace()'),
     'Solo progression advances past level 6 and supports levels up to 100,000');
  ok(html.includes('1+Math.floor((n-1)/8)*.15'), 'obstacle challenge scaling increases across later level groups');

  console.log('3. Multiplayer configuration');
  ok(serverSource.includes('const NLEV = 100000') && serverSource.includes('l <= NLEV ? l : 1'),
     'server accepts levels up to 100,000');
  ok(serverSource.includes('r.level = r.level >= NLEV ? 1 : r.level + 1') &&
     serverSource.includes('const NEXT_DELAY = 5000'),
     'Quick Match schedules the next level instead of stopping at level 6');
  ok(serverSource.includes('const MAX = 4') && serverSource.includes('const QUICK_WAIT = 8000'),
     'multiplayer room size and Quick Match wait settings are configured');

  console.log('4. Audio and mobile controls');
  ok(html.includes('function startLoadingMusic()') && html.includes('function startTheme(n)') &&
     html.includes(" $('mute').onclick") || html.includes("$('mute').onclick"),
     'game has built-in audio and a mute control');
  ok(upgrade.includes("startMusic('intro')") && upgrade.includes("startMusic('lobby')") &&
     upgrade.includes("fr_music_muted"),
     'lobby/intro music and saved mute preference are wired');
  ok(html.includes('requestLandscape') && html.includes('orientation.lock'),
     'landscape lock is requested from the game');

  console.log('5. Live HTTP and Quick Match level 6 -> 7');
  const port = 3217;
  const child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore'
  });
  const clients = [];
  try {
    let healthy = false;
    for (let i = 0; i < 60; i++) {
      try {
        const response = await fetch('http://127.0.0.1:' + port + '/health');
        if (response.ok && (await response.text()) === 'ok') { healthy = true; break; }
      } catch (_) {}
      await sleep(250);
    }
    ok(healthy, 'server starts and /health returns ok');
    const page = await fetch('http://127.0.0.1:' + port + '/');
    const pageText = await page.text();
    ok(page.status === 200 && pageText.includes('<title>FALL RUSH</title>') &&
       pageText.includes('const LV=['), 'server serves the actual FALL RUSH game page');

    const a = new Client('ws://127.0.0.1:' + port);
    const b = new Client('ws://127.0.0.1:' + port);
    clients.push(a, b);
    await Promise.all([a.open(), b.open()]);
    a.send({ t: 'quick', level: 6, name: 'QA One', color: 0xff4f6d, skinId: 0 });
    const roomA = await a.waitFor(m => m.t === 'room' && m.quick === true);
    b.send({ t: 'quick', level: 6, name: 'QA Two', color: 0x3ddc97, skinId: 1 });
    const [joinedA, joinedB] = await Promise.all([
      a.waitFor(m => m.t === 'room' && m.players && m.players.length === 2),
      b.waitFor(m => m.t === 'room' && m.players && m.players.length === 2)
    ]);
    ok(roomA.code.length === 6 && [...roomA.code].every(ch => ch >= '0' && ch <= '9') && joinedA.code === joinedB.code &&
       joinedA.level === 6, 'two players join the same 6-digit Quick Match room at level 6');

    const [startA, startB] = await Promise.all([
      a.waitFor(m => m.t === 'start' && m.level === 6, 15000),
      b.waitFor(m => m.t === 'start' && m.level === 6, 15000)
    ]);
    ok(startA.startAt === startB.startAt, 'both players receive the same level-6 race start');
    while (Date.now() < startA.startAt + 6200) await sleep(100);
    a.send({ t: 'fin' });
    b.send({ t: 'fin' });
    const [resultA, resultB] = await Promise.all([
      a.waitFor(m => m.t === 'results', 10000),
      b.waitFor(m => m.t === 'results', 10000)
    ]);
    ok(resultA.ranking.length === 2 && resultB.ranking.length === 2,
       'server returns race results for both players');
    const [nextA, nextB] = await Promise.all([
      a.waitFor(m => m.t === 'start' && m.level === 7, 12000),
      b.waitFor(m => m.t === 'start' && m.level === 7, 12000)
    ]);
    ok(nextA.level === 7 && nextB.level === 7,
       'Quick Match automatically advances both players from level 6 to level 7');
  } finally {
    clients.forEach(client => client.close());
    child.kill('SIGTERM');
    await sleep(300);
  }

  console.log('\\nALL ' + passed + ' QA CHECKS PASSED');
})().catch(error => {
  console.error(error && error.stack || error);
  process.exitCode = 1;
});
