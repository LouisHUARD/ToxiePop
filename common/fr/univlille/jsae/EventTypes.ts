import type { Entity } from './Entity.ts';
import type { Player } from './Player.ts';
import type { Vector2D } from './Vector2D.ts';

// l'interface pour les scores
export interface ScoreEntry {
    pseudo: string;
    score: number;
    date: string;
}

export interface ServerToClientEvents {
	sendEntitiesPositions: (entities: Entity[]) => void;
	sendPlayerPosition: (player: Player) => void;
	startRendering: () => void;
	updateLeaderboard: (leaderboard: { pseudo: string, score: number }[]) => void;
	sendFullLeaderboard: (scores: ScoreEntry[]) => void;
}

export interface ClientToServerEvents {
	playerRequestsMove: (move: Vector2D) => void;
	playerShoots: () => void;
	restartGame: () => void;
	requestJoiningGame: (username: string, sprite: string) => void;
	leaveGame: () => void;
	requestFullLeaderboard: (filter: 'all' | 'weekly' | 'daily') => void;
}

export interface InterServerEvents {
	ping: () => void;
}

export interface SocketData {
	author: string;
	text: string;
}
