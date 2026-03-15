//import process from 'node:process';
import http from 'http';
import { env } from 'node:process';
import 'dotenv/config'; // sert à avoir les variables d'environnement hors du mode debug
import { Server as IOServer } from 'socket.io';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

import type {
	ClientToServerEvents,
	InterServerEvents,
	ServerToClientEvents,
	SocketData,
} from '../common/fr/univlille/jsae/EventTypes.ts';
import { GameLoop } from './GameLoop.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { Movement } from '../common/fr/univlille/jsae/Movement.ts';

const gameLoop = new GameLoop();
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
	let player: Player | null = null;

	io.emit('sendEntitiesPositions', gameLoop.entities);
	io.emit('sendPlayerPosition', player);

	socket.emit('startRendering');

	socket.on('restartGame', () => {
		gameLoop.resetGame();
		player = new Player(socket.id, 50, 50, 100, 100);
		gameLoop.addPlayer(player);
	});

	socket.on('playerShoots', () => {
		gameLoop.playerShoot();
	});

	socket.on('playerRequestsMove', (vx: number, vy: number) => {
		// console.log(`(${vx},${vy}) pour ${socket.id}`);

		mm.attemptMovement(player, sentMove);
		io.emit('sendPlayerPosition', player);
		io.emit('sendEntitiesPositions', gameLoop.entities);
	});

	socket.on('disconnect', () => {
		console.log(`Déconnexion du client ${socket.id}`);

		// SANS CA, si on fait f5, le perso d'avant n'est pas supprimé, donc on le supp de la liste
		gameLoop.resetGame();
		io.emit('sendEntitiesPositions', gameLoop.entities);
	});
});

//fait apparaitre les monstre tous les 4s
setInterval(() => {
	gameLoop.spawnMonster();
}, 4000);

//fait avancer et enviue les nouvelles positions 60 fois/s
setInterval(() => {
	gameLoop.update(); //fait avancer
	io.emit('sendEntitiesPositions', gameLoop.entities); //envoie les nouvelles positions
}, 1000 / 60);

let port = env.PORT;
if (port == undefined || port?.length == 0) {
	port = '8080';
}
httpServer.listen(port, () => {
	console.log(`Server running at http://localhost:${port}/`);
});
