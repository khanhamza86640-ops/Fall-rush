
const http = require("http");
const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const rooms = new Map();

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ status: "ok", game: "FALL RUSH" }));
  }

  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("FALL RUSH multiplayer server is running");
});

const wss = new WebSocket.Server({ server });

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

function broadcast(room, data) {
  for (const player of room.players.values()) {
    send(player.ws, data);
  }
}

function roomInfo(room) {
  return {
    type: "room",
    code: room.code,
    host: room.host,
    players: [...room.players.values()].map(p => ({
      id: p.id,
      name: p.name
    })),
    started: room.started
  };
}

function makeCode() {
  let code;
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (rooms.has(code));
  return code;
}

function removePlayer(ws) {
  const roomCode = ws.roomCode;
  if (!roomCode) return;

  const room = rooms.get(roomCode);
  if (!room) return;

  room.players.delete(ws.playerId);
  ws.roomCode = null;

  if (room.players.size === 0) {
    rooms.delete(roomCode);
    return;
  }

  if (room.host === ws.playerId) {
    room.host = room.players.keys().next().value;
  }

  broadcast(room, roomInfo(room));
}

wss.on("connection", ws => {
  ws.playerId = Math.random().toString(36).slice(2, 10);
  ws.roomCode = null;

  send(ws, { type: "hello", id: ws.playerId });

  ws.on("message", raw => {
    let msg;

    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return send(ws, { type: "error", message: "Invalid message" });
    }

    if (msg.type === "quick") {
      let room = [...rooms.values()].find(
        r => !r.started && r.players.size < 4
      );

      if (!room) {
        const code = makeCode();
        room = {
          code,
          host: ws.playerId,
          players: new Map(),
          started: false
        };
        rooms.set(code, room);
      }

      joinRoom(ws, room, msg.name);
      return;
    }

    if (msg.type === "create") {
      removePlayer(ws);

      const code = makeCode();
      const room = {
        code,
        host: ws.playerId,
        players: new Map(),
        started: false
      };

      rooms.set(code, room);
      joinRoom(ws, room, msg.name);
      return;
    }

    if (msg.type === "join") {
      const code = String(msg.code || "").trim();
      const room = rooms.get(code);

      if (!room) {
        return send(ws, {
          type: "error",
          message: "Room not found"
        });
      }

      if (room.started) {
        return send(ws, {
          type: "error",
          message: "Game already started"
        });
      }

      if (room.players.size >= 4) {
        return send(ws, {
          type: "error",
          message: "Room is full"
        });
      }

      joinRoom(ws, room, msg.name);
      return;
    }

    if (msg.type === "leave") {
      removePlayer(ws);
      return;
    }

    const room = rooms.get(ws.roomCode);
    if (!room) return;

    if (msg.type === "start") {
      if (room.host !== ws.playerId) return;

      room.started = true;
      for (const p of room.players.values()) p.time = null;

      broadcast(room, { type: "start" });
      return;
    }

    if (msg.type === "s") {
      broadcast(room, {
        type: "s",
        id: ws.playerId,
        x: Number(msg.x) || 0,
        y: Number(msg.y) || 0,
        z: Number(msg.z) || 0
      });
      return;
    }

    if (msg.type === "fin") {
      const player = room.players.get(ws.playerId);
      if (!player || !room.started || player.time !== null) return;

      player.time = Number(msg.time) || Date.now();

      broadcast(room, {
        type: "fin",
        id: ws.playerId,
        time: player.time
      });

      const allFinished = [...room.players.values()].every(
        p => p.time !== null
      );

      if (allFinished) {
        broadcast(room, {
          type: "results",
          results: [...room.players.values()]
            .map(p => ({ id: p.id, name: p.name, time: p.time }))
            .sort((a, b) => a.time - b.time)
        });
      }
      return;
    }

    if (msg.type === "next") {
      if (room.host !== ws.playerId) return;

      room.started = false;
      for (const p of room.players.values()) p.time = null;

      broadcast(room, { type: "next" });
      broadcast(room, roomInfo(room));
    }
  });

  ws.on("close", () => removePlayer(ws));
});

function joinRoom(ws, room, name) {
  removePlayer(ws);

  room.players.set(ws.playerId, {
    id: ws.playerId,
    name: String(name || "Player").slice(0, 16),
    ws,
    time: null
  });

  ws.roomCode = room.code;

  send(ws, {
    type: "joined",
    code: room.code,
    id: ws.playerId
  });

  broadcast(room, roomInfo(room));
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`FALL RUSH server running on port ${PORT}`);
});
