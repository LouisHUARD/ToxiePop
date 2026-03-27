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
	sendEntitiesPositions: (entities: Entity[], playerList: Player[]) => void;
	startRendering: () => void;
	updateLeaderboard: (leaderboard: { pseudo: string; score: number }[]) => void;
	sendFullLeaderboard: (scores: ScoreEntry[]) => void;
	gameOver: (kills: number, timeInSeconds: number) => void;
	updateRoomsList: (rooms: RoomInfo[]) => void;

	pauseRequested: (username: string) => void;
    gamePaused: () => void;
    gameResumed: () => void;
    pauseTimerUpdate: (timeLeft: number) => void;
}

export interface ClientToServerEvents {
	playerRequestsMove: (move: Vector2D) => void;
	playerShoots: () => void;
	restartGame: (username: string, sprite: string) => void;
	requestJoiningGame: (username: string, sprite: string) => void;
	leaveGame: () => void;
	requestFullLeaderboard: (filter: 'all' | 'weekly' | 'daily') => void;
	requestRooms: () => void;
    createRoom: (username: string, sprite: string, maxPlayers: number) => void;
    joinRoom: (roomId: string, username: string, sprite: string) => void;
	requestPause: () => void;
    requestContinue: () => void;
}

export interface InterServerEvents {
	ping: () => void;
}

export interface SocketData {
	author: string;
	text: string;
}

export interface RoomInfo {
    roomId: string;
    creatorName: string;
    sprite: string;
    currentPlayers: number;
    maxPlayers: number;
}