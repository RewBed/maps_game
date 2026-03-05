import { Injectable } from '@nestjs/common';

export interface PlayerState {
  playerId: string;
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

@Injectable()
export class RealtimeService {
  private readonly players = new Map<string, PlayerState>();

  upsertPlayer(payload: Omit<PlayerState, 'timestamp'> & { timestamp?: number }): PlayerState {
    const next: PlayerState = {
      ...payload,
      timestamp: payload.timestamp ?? Date.now(),
    };
    this.players.set(next.playerId, next);
    return next;
  }

  removePlayer(playerId: string): boolean {
    return this.players.delete(playerId);
  }

  getSnapshot(): PlayerState[] {
    return [...this.players.values()];
  }
}
