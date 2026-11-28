const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const rooms = new Map();

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("FALL RUSH Multiplayer Server Online");
});

const wss = new WebSocket.Server({ server });

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcast(room, data) {
  for (const p of room.players.values()) {
    send(p.ws, data);
  }
}

function makeCode() {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (rooms.has(code));
  return code;
}

function roomInfo(room) {
  return {
    t: "room",
    code: room.code,
    host: room.host,
    max: 4,
    quick: room.quick,
    players: [...room.players.values()].map(p => ({
      id: p.id,
      name: p.name,
      color: p.color
    }))
  };
}

function removePlayer(ws) {
  if (!ws.roomCode) return;

  const room = rooms.get(ws.roomCode);
  if (!room) return;

  room.players.delete(ws.playerId);
  ws.roomCode = null;

  if (room.players.size === 0) {
    rooms.delete(room.code);
    return;
  }

  if (room.host === ws.playerId) {
    room.host = room.players.keys().next().value;
  }

  broadcast(room, roomInfo(room));
}

function joinRoom(ws, room, msg) {
  removePlayer(ws);

  room.players.set(ws.playerId, {
    id: ws.playerId,
    name: String(msg.name || "Player").slice(0, 16),
    color: Number(msg.color) || 0xff4f6d,
    ws,
    time: null
  });

  ws.roomCode = room.code;

  broadcast(room, roomInfo(room));
}

wss.on("connection", ws => {
  ws.playerId = Math.random().toString(36).slice(2, 10);
  ws.roomCode = null;

  send(ws, { t: "hello", id: ws.playerId });

  ws.on("message", raw => {
    let msg;

    try {
      msg = JSON.parse(raw.toString());
    } catch {
      send(ws, { t: "err", m: "Invalid message" });
      return;
    }

    if (msg.t === "quick") {
      let room = [...rooms.values()].find(
        r => r.quick && !r.started && r.players.size < 4
      );

      if (!room) {
        room = {
          code: makeCode(),
          host: ws.playerId,
          players: new Map(),
          started: false,
          quick: true
        };
        rooms.set(room.code, room);
      }

      joinRoom(ws, room, msg);
      return;
    }

    if (msg.t === "create") {
      const room = {
        code: makeCode(),
        host: ws.playerId,
        players: new Map(),
        started: false,
        quick: false
      };

      rooms.set(room.code, room);
      joinRoom(ws, room, msg);
      return;
    }

    if (msg.t === "join") {
      const room = rooms.get(String(msg.code || "").trim());

      if (!room) {
        send(ws, { t: "err", m: "Room not found" });
        return;
      }

      if (room.started) {
        send(ws, { t: "err", m: "Game already started" });
        return;
      }

      if (room.players.size >= 4) {
        send(ws, { t: "err", m: "Room is full" });
        return;
      }

      joinRoom(ws, room, msg);
      return;
    }

    if (msg.t === "leave") {
      removePlayer(ws);
      return;
    }

    const room = rooms.get(ws.roomCode);
    if (!room) return;

    if (msg.t === "start") {
      if (room.host !== ws.playerId) return;

      room.started = true;
      for (const p of room.players.values()) p.time = null;

      broadcast(room, { t: "start" });
      return;
    }

    if (msg.t === "s") {
      broadcast(room, {
        t: "s",
        id: ws.playerId,
        x: Number(msg.x) || 0,
        y: Number(msg.y) || 0,
        z: Number(msg.z) || 0,
        r: Number(msg.r) || 0,
        vx: Number(msg.vx) || 0,
        vz: Number(msg.vz) || 0,
        g: Number(msg.g) || 0,
        st: Number(msg.st) || 0
      });
      return;
    }

    if (msg.t === "fin") {
      const player = room.players.get(ws.playerId);
      if (!player || !room.started || player.time !== null) return;

      player.time = Date.now();

      const ranking = [...room.players.values()]
        .map(p => ({
          id: p.id,
          name: p.name,
          color: p.color,
          time: p.time
        }))
        .sort((a, b) => {
          if (a.time === null) return 1;
          if (b.time === null) return -1;
          return a.time - b.time;
        });

      broadcast(room, {
        t: "results",
        ranking
      });
      return;
    }
  });

  ws.on("close", () => removePlayer(ws));
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("FALL RUSH server running on port " + PORT);
});
