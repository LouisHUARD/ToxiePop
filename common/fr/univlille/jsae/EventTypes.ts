import type { Entity } from './Entity.ts';
import type { Movement } from './Movement.ts';
import type { Player } from './Player.ts';

export interface ServerToClientEvents {
	sendEntitiesPositions: (entities: Entity[]) => void;
	sendPlayerPosition: (player: Player) => void;
	startRendering: () => void;
}

export interface ClientToServerEvents {
	playerRequestsMove: (move: Movement) => void;
}

export interface InterServerEvents {
	ping: () => void;
}

export interface SocketData {
	author: string;
	text: string;
}
