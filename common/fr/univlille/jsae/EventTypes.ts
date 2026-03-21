import type { Entity } from './Entity.ts';
import type { Player } from './Player.ts';
import type { Vector2D } from './Vector2D.ts';

export interface ServerToClientEvents {
	sendEntitiesPositions: (entities: Entity[]) => void;
	sendPlayerPosition: (player: Player) => void;
	startRendering: () => void;
}

export interface ClientToServerEvents {
	playerRequestsMove: (move: Vector2D) => void;
	playerShoots: () => void;
	restartGame: () => void;
	requestJoiningGame: (username: string, sprite: string) => void;
	leaveGame: () => void;
}

export interface InterServerEvents {
	ping: () => void;
}

export interface SocketData {
	author: string;
	text: string;
}
