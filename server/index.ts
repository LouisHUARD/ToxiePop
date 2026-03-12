import process from 'node:process';
import http from 'http';
import { env } from 'node:process';
import { Server as IOServer } from 'socket.io';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

import type {
	ClientToServerEvents,
	InterServerEvents,
	ServerToClientEvents,
	SocketData,
} from '../common/fr/univlille/jsae/EventTypes.ts';
import { GameLoop } from './GameLoop.ts';

const gameLoop = new GameLoop();
const player = gameLoop.player;
const mm = gameLoop.mm;

const httpServer = http.createServer((_req, res) => {
	res.statusCode = 200;
	res.setHeader('Content-Type', 'text/plain');
	const msg = `Serveur en ligne !`;
	res.end(msg);
});

const io = new IOServer<
	ClientToServerEvents,
	ServerToClientEvents,
	InterServerEvents,
	SocketData
>(httpServer, {
	cors: { origin: true },
});

io.on('connection', socket => {
	console.log(`Nouvelle connexion du client ${socket.id}`);

	//Envoie de l'historique à celui qui se connecte
	socket.emit('sendEntitiesPositions', gameLoop.entities);

	socket.on('playerRequestsMove', (moveRequest: Vector2D) => {
		mm.verifyMovement(player, moveRequest);
		io.emit('sendEntitiesPositions', gameLoop.entities);
	});

	socket.on('disconnect', () => {
		console.log(`Déconnexion du client ${socket.id}`);
	});
});

let port = env.PORT;
if (typeof port == undefined || port?.length == 0) {
	port = '8080';
}
httpServer.listen(port, () => {
	console.log(`Server running at http://localhost:${port}/`);
});
