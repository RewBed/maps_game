import { io } from 'socket.io-client';

const serverUrl = process.env.SERVER_URL ?? 'http://localhost:3000/tracking';
const playerId = process.env.PLAYER_ID ?? 'player-demo-1';

const centerLat = Number(process.env.CENTER_LAT ?? 55.751244);
const centerLng = Number(process.env.CENTER_LNG ?? 37.618423);
const radius = Number(process.env.RADIUS ?? 0.01);
const intervalMs = Number(process.env.INTERVAL_MS ?? 1000);

const socket = io(serverUrl, {
  transports: ['websocket'],
});

socket.on('connect', () => {
  console.log(`[simulator] connected ${socket.id}`);
  socket.emit('client:register', { role: 'player', playerId });
});

socket.on('server:error', (err) => {
  console.error('[simulator] server error', err);
});

socket.on('disconnect', () => {
  console.log('[simulator] disconnected');
});

let angle = 0;
setInterval(() => {
  if (!socket.connected) {
    return;
  }

  angle += Math.PI / 30;
  const lat = centerLat + Math.sin(angle) * radius;
  const lng = centerLng + Math.cos(angle) * radius;

  socket.emit('player:update', {
    lat,
    lng,
    speed: 12,
    heading: (angle * 180) / Math.PI,
    timestamp: Date.now(),
  });

  console.log(`[simulator] ${playerId} => ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
}, intervalMs);
