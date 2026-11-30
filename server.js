
'use strict';

/* FALL RUSH Multiplayer Server
   Node.js + ws | In-memory | Single instance
*/

const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;

const MAX = 4;

const COLORS = [
  0xff4f6d,
  0xffc928,
  0x3ddc97,
  0x4cc9f0,
  0xb072ff,
  0xff8fab,
  0xff9a3c
];

const COUNTDOWN_MS = 3600;
const QUICK_WAIT = 8000;
const QUICK_FULL = 1500;
const CAP_AFTER_FIRST = 120000;
const MAX_RACE = 600000;
const MIN_TIME = 6;
const NEXT_DELAY = 5000;

const rooms = new Map();
let nextId = 1;

const server = http.createServer((req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/plain',
    'Access-Control-Allow-Origin': '*'
  });

  res.end(
    req.url === '/health'
      ? 'ok'
      : 'FALL RUSH Multiplayer Server Online'
  );
});

const wss = new WebSocketServer({
  server,
  maxPayload: 2048
});
server.on('upgrade', (req) => {
  console.log('WEBSOCKET UPGRADE REQUEST:', req.url);
});

wss.on('error', (err) => {
  console.log('WEBSOCKET SERVER ERROR:', err.message);
});

const send = (ws, data) => {
  try {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(data));
    }
  } catch (e) {}
};

const connected = room =>
  room.players.filter(player => player.on);

const broadcast = (room, data, exceptId = null) => {
  for (const player of room.players) {
    if (player.on && player.id !== exceptId) {
      send(player.ws, data);
    }
  }
};

function roomInfo(room) {
  return {
    t: 'room',
    code: room.code,
    quick: room.quick,
    max: MAX,
    host: room.host,
    level: room.level,
    state: room.state,
    awaitingNext: room.awaitingNext,

    startIn: room.deadline
      ? Math.max(0, room.deadline - Date.now())
      : null,

    players: room.players.map(player => ({
      id: player.id,
      name: player.name,
      color: player.color,
      on: player.on,
      fin: player.time !== null,
      next: !!player.next
    }))
  };
}

const pushRoom = room =>
  broadcast(room, roomInfo(room));

function genCode() {
  for (let i = 0; i < 100; i++) {
    const code = String(
      Math.floor(100000 + Math.random() * 900000)
    );

    if (!rooms.has(code)) return code;
  }

  return null;
}

function cleanName(name) {
  name = String(name == null ? '' : name)
    .replace(/[^\w \-.!]/g, '')
    .trim()
    .slice(0, 12);

  return name || 'Player';
}

function uniqueName(room, name) {
  let result = name;
  let number = 2;

  while (room.players.some(p => p.name === result)) {
    result = name.slice(0, 10) + ' ' + number++;
  }

  return result;
}

function cleanLevel(level) {
  const value = Number.parseInt(level, 10);

  if (!Number.isSafeInteger(value) || value < 1) {
    return 1;
  }

  return Math.min(value, 1000000);
}

function cleanColor(color) {
  return COLORS.includes(color) ? color : COLORS[0];
}

function makeRoom(quick, level) {
  const code = genCode();

  if (!code) return null;

  const room = {
    code,
    quick,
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
    hard: null
  };

  rooms.set(code, room);

  return room;
}

function cancelTimer(room) {
  clearTimeout(room.timer);

  room.timer = null;
  room.auto = false;
  room.deadline = 0;
}

function destroyRoom(room) {
  cancelTimer(room);

  clearTimeout(room.cap);
  clearTimeout(room.hard);

  room.cap = null;
  room.hard = null;

  rooms.delete(room.code);
}

function addPlayer(room, player, name, color) {
  player.name = uniqueName(room, name);
  player.color = color;

  player.on = true;
  player.time = null;
  player.next = false;

  player.room = room;

  room.players.push(player);

  if (!room.host) {
    room.host = player.id;
  }

  send(player.ws, {
    t: 'hello',
    id: player.id
  });
}

/* QUICK MATCH */

function armQuick(room, ms) {
  if (!room.quick || room.state !== 'lobby') {
    return;
  }

  if (connected(room).length < 2) {
    return cancelTimer(room);
  }

  const deadline = Date.now() + ms;

  if (room.deadline && room.deadline <= deadline) {
    return;
  }

  cancelTimer(room);

  room.deadline = deadline;

  const timer = setTimeout(() => {
    if (
      room.timer !== timer ||
      !rooms.has(room.code)
    ) {
      return;
    }

    room.timer = null;
    room.deadline = 0;

    startRace(room);
  }, ms);

  room.timer = timer;
}

/* QUICK MATCH NEXT RACE */

function scheduleNext(room) {
  cancelTimer(room);

  if (
    room.state !== 'lobby' ||
    connected(room).length < 2
  ) {
    return;
  }

  room.auto = true;
  room.deadline = Date.now() + NEXT_DELAY;

  const timer = setTimeout(() => {
    if (
      room.timer !== timer ||
      !rooms.has(room.code)
    ) {
      return;
    }

    room.timer = null;
    room.auto = false;
    room.deadline = 0;

    if (
      room.state !== 'lobby' ||
      connected(room).length < 2
    ) {
      return pushRoom(room);
    }

    startRace(room);
  }, NEXT_DELAY);

  room.timer = timer;
}

/* START RACE */

function startRace(room) {
  if (
    room.state !== 'lobby' ||
    !rooms.has(room.code)
  ) {
    return;
  }

  const players = connected(room);

  if (players.length < (room.quick ? 2 : 1)) {
    return cancelTimer(room);
  }

  cancelTimer(room);

  room.players = players;

  if (!room.players.some(p => p.id === room.host)) {
    room.host = room.players[0].id;
  }

  room.awaitingNext = false;
  room.state = 'race';

  room.finished = 0;
  room.startAt = Date.now() + COUNTDOWN_MS;

  for (const player of room.players) {
    player.time = null;
    player.next = false;
  }

  broadcast(room, {
    t: 'start',
    level: room.level
  });

  pushRoom(room);

  clearTimeout(room.hard);

  room.hard = setTimeout(() => {
    endRace(room);
  }, MAX_RACE + COUNTDOWN_MS);
}

/* PRIVATE ROOM NEXT LEVEL */

function maybeStartNext(room) {
  if (
    !room ||
    room.quick ||
    !room.awaitingNext ||
    room.state !== 'lobby'
  ) {
    return;
  }

  const players = connected(room);

  if (!players.length) {
    return destroyRoom(room);
  }

  if (!players.every(player => player.next)) {
    return;
  }

  room.level = cleanLevel(room.level + 1);

  room.awaitingNext = false;

  startRace(room);
}

/* CHECK RACE COMPLETION */

function checkDone(room) {
  if (room.state !== 'race') return;

  const players = connected(room);

  if (!players.length) {
    return destroyRoom(room);
  }

  if (players.every(player => player.time !== null)) {
    endRace(room);
  }
}

/* END RACE AND RESULTS */

function endRace(room) {
  if (
    !room ||
    room.state !== 'race'
  ) {
    return;
  }

  clearTimeout(room.cap);
  clearTimeout(room.hard);

  room.cap = null;
  room.hard = null;

  const finished = room.players
    .filter(player => player.time !== null)
    .sort((a, b) => a.time - b.time);

  const unfinished = room.players
    .filter(player => player.time === null);

  const ranking = finished
    .concat(unfinished)
    .map(player => ({
      id: player.id,
      name: player.name,
      color: player.color,
      time: player.time
    }));

  room.state = 'lobby';

  broadcast(room, {
    t: 'results',
    ranking
  });

  room.players = connected(room);

  for (const player of room.players) {
    player.time = null;
    player.next = false;
  }

  if (!room.players.length) {
    return destroyRoom(room);
  }

  if (!room.players.some(p => p.id === room.host)) {
    room.host = room.players[0].id;
  }

  if (room.quick) {
    room.awaitingNext = false;
    scheduleNext(room);
  } else {
    cancelTimer(room);
    room.awaitingNext = true;
  }

  pushRoom(room);
}

/* PLAYER LEAVE / DISCONNECT */

function leaveRoom(player) {
  const room = player.room;

  if (!room) return;

  player.room = null;
  player.on = false;

  if (room.state === 'lobby') {
    room.players = room.players.filter(
      p => p !== player
    );
  }

  const players = connected(room);

  if (!players.length) {
    return destroyRoom(room);
  }

  if (room.host === player.id) {
    room.host = players[0].id;
  }

  if (room.state === 'race') {
    pushRoom(room);
    checkDone(room);
    return;
  }

  if (room.awaitingNext && !room.quick) {
    maybeStartNext(room);

    if (room.state !== 'race') {
      pushRoom(room);
    }

    return;
  }

  if (players.length < 2) {
    cancelTimer(room);
  } else if (room.quick && !room.auto) {
    armQuick(room, QUICK_WAIT);
  }

  pushRoom(room);
}

/* MESSAGE HANDLER */

function onMessage(player, message) {
  switch (message.t) {

    case 'ping':
      return send(player.ws, {
        t: 'pong'
      });

    /* CREATE PRIVATE ROOM */

    case 'create': {
      if (player.room) {
        return send(player.ws, {
          t: 'err',
          m: 'You are already in a room'
        });
      }

      const room = makeRoom(
        false,
        cleanLevel(message.level)
      );

      if (!room) {
        return send(player.ws, {
          t: 'err',
          m: 'Server is busy, try again'
        });
      }

      addPlayer(
        room,
        player,
        cleanName(message.name),
        cleanColor(message.color)
      );

      return pushRoom(room);
    }

    /* JOIN PRIVATE ROOM */

    case 'join': {
      if (player.room) {
        return send(player.ws, {
          t: 'err',
          m: 'You are already in a room'
        });
      }

      const code = String(message.code || '')
        .replace(/\D/g, '');

      const room = code.length === 6
        ? rooms.get(code)
        : null;

      if (!room || room.quick) {
        return send(player.ws, {
          t: 'err',
          m: 'Room not found. Check the 6-digit code.'
        });
      }

      if (room.state !== 'lobby') {
        return send(player.ws, {
          t: 'err',
          m: 'That race has already started'
        });
      }

      if (room.awaitingNext) {
        return send(player.ws, {
          t: 'err',
          m: 'This room is between levels. Please wait.'
        });
      }

      if (connected(room).length >= MAX) {
        return send(player.ws, {
          t: 'err',
          m: 'Room is full (4 players max)'
        });
      }

      addPlayer(
        room,
        player,
        cleanName(message.name),
        cleanColor(message.color)
      );

      return pushRoom(room);
    }

    /* QUICK MATCH */

    case 'quick': {
      if (player.room) {
        return send(player.ws, {
          t: 'err',
          m: 'You are already in a room'
        });
      }

      let room = null;

      for (const existing of rooms.values()) {
        if (
          existing.quick &&
          existing.state === 'lobby' &&
          connected(existing).length < MAX
        ) {
          room = existing;
          break;
        }
      }

      if (!room) {
        room = makeRoom(
          true,
          cleanLevel(message.level)
        );
      }

      if (!room) {
        return send(player.ws, {
          t: 'err',
          m: 'Server is busy, try again'
        });
      }

      addPlayer(
        room,
        player,
        cleanName(message.name),
        cleanColor(message.color)
      );

      armQuick(
        room,
        connected(room).length >= MAX
          ? QUICK_FULL
          : QUICK_WAIT
      );

      return pushRoom(room);
    }

    /* CHANGE PRIVATE ROOM LEVEL */

    case 'setlevel': {
      const room = player.room;

      if (
        !room ||
        room.state !== 'lobby' ||
        room.host !== player.id
      ) {
        return;
      }

      if (room.auto || room.awaitingNext) {
        return send(player.ws, {
          t: 'err',
          m: 'Next race is starting - same level'
        });
      }

      room.level = cleanLevel(message.level);

      return pushRoom(room);
    }

    /* MANUAL START */

    case 'start': {
      const room = player.room;

      if (!room || room.host !== player.id) {
        return;
      }

      if (room.state !== 'lobby') {
        return send(player.ws, {
          t: 'err',
          m: 'Race already started'
        });
      }

      if (room.awaitingNext) {
        return send(player.ws, {
          t: 'err',
          m: 'Choose Next Level first'
        });
      }

      if (
        room.quick &&
        connected(room).length < 2
      ) {
        return send(player.ws, {
          t: 'err',
          m: 'Waiting for more players'
        });
      }

      return startRace(room);
    }

    /* NEXT LEVEL BUTTON */

    case 'next': {
      const room = player.room;

      if (
        !room ||
        room.quick ||
        room.state !== 'lobby' ||
        !room.awaitingNext
      ) {
        return;
      }

      if (
        !player.on ||
        !room.players.includes(player)
      ) {
        return;
      }

      player.next = true;

      pushRoom(room);

      return maybeStartNext(room);
    }

    /* PLAYER POSITION SYNC */

    case 's': {
      const room = player.room;

      if (!room || room.state !== 'race') {
        return;
      }

      const safeNumber = value => {
        return (
          typeof value === 'number' &&
          Number.isFinite(value)
        )
          ? Math.max(-10000, Math.min(10000, value))
          : 0;
      };

      broadcast(room, {
        t: 's',
        id: player.id,

        x: safeNumber(message.x),
        y: safeNumber(message.y),
        z: safeNumber(message.z),

        r: safeNumber(message.r),

        vx: safeNumber(message.vx),
        vz: safeNumber(message.vz),

        g: message.g ? 1 : 0,
        st: message.st ? 1 : 0
      }, player.id);

      return;
    }

    /* PLAYER FINISH */

    case 'fin': {
      const room = player.room;

      if (
        !room ||
        room.state !== 'race' ||
        player.time !== null
      ) {
        return;
      }

      const time =
        (Date.now() - room.startAt) / 1000;

      if (time < MIN_TIME) {
        return;
      }

      player.time =
        Math.round(time * 100) / 100;

      room.finished++;

      const info = {
        t: 'fin',
        id: player.id,
        pos: room.finished,
        time: player.time
      };

      if (
        room.finished === 1 &&
        connected(room).some(p => p.time === null)
      ) {
        info.cap = CAP_AFTER_FIRST / 1000;

        clearTimeout(room.cap);

        room.cap = setTimeout(() => {
          endRace(room);
        }, CAP_AFTER_FIRST);
      }

      broadcast(room, info);

      pushRoom(room);

      return checkDone(room);
    }

    /* LEAVE ROOM */

    case 'leave':
      return leaveRoom(player);

    default:
      return;
  }
}

/* WEBSOCKET CONNECTION */

wss.on('connection', ws => {
  console.log('MULTIPLAYER CLIENT CONNECTED');
  const player = {
    id: 'p' + nextId++,

    ws,
    room: null,

    name: 'Player',
    color: COLORS[0],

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

  ws.on('message', data => {
    ws.alive = true;

    const now = Date.now();

    if (now - tick > 1000) {
      tick = now;
      count = 0;
    }

    if (++count > 60) {
      return;
    }

    let message;

    try {
      message = JSON.parse(data);
    } catch (e) {
      return send(ws, {
        t: 'err',
        m: 'Bad message'
      });
    }

    if (
      !message ||
      typeof message.t !== 'string'
    ) {
      return;
    }

    try {
      onMessage(player, message);
    } catch (error) {
      console.error('Handler error:', error);

      send(ws, {
        t: 'err',
        m: 'Server error'
      });
    }
  });

  ws.on('close', () => {
    try {
      leaveRoom(player);
    } catch (error) {
      console.error('Disconnect error:', error);
    }
  });

  ws.on('error', () => {});
});

/* CONNECTION HEALTH CHECK */

setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.alive) {
      return ws.terminate();
    }

    ws.alive = false;

    try {
      ws.ping();
    } catch (e) {}
  });
}, 25000);

/* START SERVER */

server.listen(PORT, () => {
  console.log(
    'FALL RUSH server listening on ' + PORT
  );
});

