import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'maps-backend',
      status: 'ok',
      websocket: {
        namespace: '/tracking',
        registerEvent: 'client:register',
        playerUpdateEvent: 'player:update',
        snapshotEvent: 'players:snapshot',
        playerUpdatedEvent: 'player:updated',
        playerRemovedEvent: 'player:removed',
      },
      viewerUrl: '/viewer',
    };
  }
}
