import type { Entity } from './Entity.ts';

export interface ServerToClientEvents {
	sendEntitiesPositions: (entities: Entity[]) => void;
	startRendering: () => void;
}

export interface ClientToServerEvents {
	playerRequestsMove: (x: number, y:number) => void;
	playerShoots: () => void;
	restartGame: () => void; 
}

export interface InterServerEvents {
	ping: () => void;
}

export interface SocketData {
	author: string;
	text: string;
}
