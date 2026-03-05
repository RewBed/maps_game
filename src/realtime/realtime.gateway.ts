import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { RealtimeService } from './realtime.service';
import { ClientRole, RegisterClientDto } from './dto/register-client.dto';
import { PlayerUpdateDto } from './dto/player-update.dto';

interface SocketContext {
  role?: ClientRole;
  playerId?: string;
}

@WebSocketGateway({
  namespace: '/tracking',
  cors: {
    origin: '*',
  },
})
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }),
)
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly socketContext = new Map<string, SocketContext>();

  constructor(private readonly realtimeService: RealtimeService) {}

  handleConnection(client: Socket): void {
    this.socketContext.set(client.id, {});
    client.emit('server:hello', {
      message: 'Connected. Register as player/viewer via client:register',
    });
  }

  handleDisconnect(client: Socket): void {
    const context = this.socketContext.get(client.id);
    this.socketContext.delete(client.id);

    if (context?.role === ClientRole.PLAYER && context.playerId) {
      const removed = this.realtimeService.removePlayer(context.playerId);
      if (removed) {
        this.server.emit('player:removed', { playerId: context.playerId });
      }
    }
  }

  @SubscribeMessage('client:register')
  registerClient(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: RegisterClientDto,
  ): { ok: true; role: ClientRole; playerId?: string } {
    if (payload.role === ClientRole.PLAYER && !payload.playerId) {
      client.emit('server:error', {
        code: 'PLAYER_ID_REQUIRED',
        message: 'playerId is required for role=player',
      });
      return { ok: true, role: payload.role };
    }

    this.socketContext.set(client.id, {
      role: payload.role,
      playerId: payload.playerId,
    });

    if (payload.role === ClientRole.VIEWER) {
      client.emit('players:snapshot', this.realtimeService.getSnapshot());
    }

    return { ok: true, role: payload.role, playerId: payload.playerId };
  }

  @SubscribeMessage('player:update')
  updatePlayer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: PlayerUpdateDto,
  ): { ok: true; playerId: string } {
    const context = this.socketContext.get(client.id);
    const playerId = context?.playerId ?? payload.playerId;

    if (!playerId) {
      client.emit('server:error', {
        code: 'PLAYER_ID_REQUIRED',
        message: 'playerId is required in register or player:update payload',
      });
      return { ok: true, playerId: '' };
    }

    if (
      typeof payload.lat !== 'number' ||
      payload.lat < -90 ||
      payload.lat > 90 ||
      typeof payload.lng !== 'number' ||
      payload.lng < -180 ||
      payload.lng > 180
    ) {
      client.emit('server:error', {
        code: 'INVALID_COORDINATES',
        message: 'lat must be [-90..90], lng must be [-180..180]',
      });
      return { ok: true, playerId };
    }

    const state = this.realtimeService.upsertPlayer({
      playerId,
      lat: payload.lat,
      lng: payload.lng,
      heading: payload.heading,
      speed: payload.speed,
      timestamp: payload.timestamp,
    });

    this.server.emit('player:updated', state);
    return { ok: true, playerId };
  }
}
