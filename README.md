# maps-backend

NestJS backend with Socket.IO for live player tracking.

## Idea

- `player` client (game) sends coordinates in realtime.
- `viewer` client (browser) receives updates and renders markers on OpenStreetMap.
- Backend stores latest position per player in memory and broadcasts updates.

## Implemented API

HTTP:

- `GET /` - service info and websocket events.
- `GET /viewer` - ready web page with OSM map (OpenLayers).

WebSocket (`/tracking` namespace):

- `client:register`
  - payload for viewer: `{ "role": "viewer" }`
  - payload for player: `{ "role": "player", "playerId": "p1" }`
- `player:update`
  - payload: `{ "lat": 55.7, "lng": 37.6, "speed": 10, "heading": 120, "timestamp": 1710000000000 }`
  - if player was not registered with `playerId`, it may also include `playerId` in payload.

Server events:

- `players:snapshot` - full snapshot for viewer on register.
- `player:updated` - single player update broadcast.
- `player:removed` - when player disconnects.
- `server:error` - validation/runtime error.

## Run by commands

```bash
# 1) install deps
npm install

# 2) start backend (dev)
npm run start:dev
```

Open viewer map:

```text
http://localhost:3000/viewer
```

Start demo player stream in second terminal:

```bash
npm run simulate:player
```

Custom simulator params:

```bash
# PowerShell example
$env:PLAYER_ID='player-42'; $env:CENTER_LAT='59.93'; $env:CENTER_LNG='30.31'; npm run simulate:player
```

## Build and tests

```bash
npm run build
npm test
npm run test:e2e
```

## Run with Docker Compose

```bash
# build image and start container in background
docker compose up -d --build
```

If port `3000` is busy on your machine:

```bash
# PowerShell
$env:HOST_PORT='3001'; docker compose up -d --build
```

Check service:

```text
http://localhost:3000/      # or HOST_PORT
http://localhost:3000/viewer
```

Stop container:

```bash
docker compose down
```

## Notes

- Storage is in-memory (`Map`), so state resets after restart.
- CORS is enabled.
- Coordinate validation is enabled (`lat` range `-90..90`, `lng` range `-180..180`).
