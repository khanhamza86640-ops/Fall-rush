# FALL RUSH – Stage 2 (online multiplayer)

3D obstacle-race game: Three.js client + Node.js WebSocket server (`ws`).
One service serves the game page **and** the multiplayer backend, so hosting is a single deploy.

```
fall-rush/
├─ server.js        rooms, matchmaking, relay, results (WebSocket + static files)
├─ package.json     only dependency: ws
├─ render.yaml      one-click Render blueprint
└─ public/index.html  the game (Stage 1 physics/map/controls + online layer)
```

## Run locally
```bash
npm install
npm start            # http://localhost:3000
```
Open it in two browser tabs (or two phones on the same Wi-Fi: `http://<your-PC-LAN-IP>:3000`) and try Quick match or a private room.

## Deploy (GitHub → Render, free)
1. Create a GitHub repo and push this folder (`git init && git add . && git commit -m "FALL RUSH" && git push`).
2. On render.com: **New → Web Service** → pick the repo.
3. Runtime **Node**, Build command `npm install`, Start command `npm start`. (Or **New → Blueprint** and it reads `render.yaml`.)
4. No environment variables needed (Render sets `PORT`). Health check path: `/health`.
5. Open the `https://<name>.onrender.com` URL. HTTPS automatically makes the game use `wss://`.

Notes: the free tier sleeps after ~15 min idle, so the first visit can take ~30 s to wake. Railway, Fly.io, Koyeb or any VPS work the same way (`npm install && npm start`, WebSockets enabled, expose `PORT`).

### Static client elsewhere (optional)
You can host `public/index.html` on GitHub Pages and point it at your server:
`https://you.github.io/repo/?server=wss://your-app.onrender.com`

## How to play online
- **Quick match** – joins an open public lobby (or creates one). Starts 10 s after 2+ players are in, or 1.5 s once 10 are in.
- **Create private room** – you get a 6-digit code. Friends enter it under *Join*, or open the invite link (**Copy invite link**). Only the host sees **Start match**.
- First to the finish line wins; results show 20 s after the first finisher (or when everyone is done). Then everyone returns to the lobby.
- Leaving or losing connection removes your character for the others; the host passes to the next player.

## Protocol (JSON over WebSocket)
Client→server: `quick`, `create`, `join{code}`, `start`, `s{x,y,z,r,vx,vz,g,st}` (20 Hz), `fin`, `leave`.
Server→client: `hello{id}`, `room{code,players,host,startIn}`, `start`, `s`, `fin{pos,time}`, `results{ranking}`, `err{m}`.

## Known limits (honest notes)
- Movement is client-authoritative (each phone runs its own physics and shares position); the server validates inputs, rate-limits, and times finishes itself (rejects impossibly fast ones) but a determined cheater could still teleport.
- Players don't collide with each other.
- Rooms live in server memory; run a single instance (restarts drop active rooms).
- Stage 3 ideas: multi-round elimination, more maps, server-side movement checks, reconnect.
