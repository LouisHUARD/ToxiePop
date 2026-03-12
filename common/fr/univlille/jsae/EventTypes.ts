import type { Entity } from './Entity.ts';
import type { Vector2D } from './Vector2D.ts';

export interface ServerToClientEvents {
	sendEntitiesPositions: (entities: Entity[]) => void;
}

export interface ClientToServerEvents {
	playerRequestsMove: (moveRequest: Vector2D) => void;
}

export interface InterServerEvents {
	ping: () => void;
}

export interface SocketData {
	author: string;
	text: string;
}
