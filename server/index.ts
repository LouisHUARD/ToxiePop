//import process from 'node:process';
import http from 'http';
import { env } from 'node:process';
//import 'dotenv/config'; // sert à avoir les variables d'environnement hors du mode debug
import { Server as IOServer } from 'socket.io';

import type {
	ClientToServerEvents,
	InterServerEvents,
	ServerToClientEvents,
	SocketData,
} from '../common/fr/univlille/jsae/EventTypes.ts';
import { GameLoop } from './GameLoop.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import type { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';
import { MovementManager } from './MovementCalculator.ts';
import { getTopScores } from './database.ts';

const canvas_width = 1280;
const canvas_height = 720;

const httpServer = http.createServer((_req, res) => {
	res.statusCode = 200;
	res.setHeader('Content-Type', 'text/plain');
	const msg = `Serveur en ligne !`;
	res.end(msg);
});

let allGames: Map<string, GameLoop> = new Map();

const io = new IOServer<
	ClientToServerEvents,
	ServerToClientEvents,
	InterServerEvents,
	SocketData
>(httpServer, {
	cors: { origin: true },
});

let gameLoop: GameLoop;

io.on('connection', socket => {
	console.log(`Nouvelle connexion du client ${socket.id}`);

	let username: string;
	let sprite: string;
	let multi: boolean;

	socket.on('chooseUserNameAndSprite', (username, sprite) => {
		username = username;
		sprite = sprite;
	});

	let player: Player;

	// Rejoindre la partie
	socket.on('requestJoiningGame', (username, sprite) => {
		if (!gameLoop) {
			gameLoop = new GameLoop();
		}

		player = gameLoop.addPlayer(
			new Player(socket.id, sprite, 50, 50, 100, 100, username)
		);

		socket.emit('startRendering');
		socket.emit('sendPlayerInfos', player);
	});

	// on veut le classement
	socket.on('requestFullLeaderboard', (filter) => {
        getTopScores(filter,(err, rows) => {
            if (!err) {
                socket.emit('sendFullLeaderboard', rows);
            }
        });
    });
	
	// Le joueur veut bouger
	socket.on('playerRequestsMove', (sentMove: Vector2D) => {
		if (player) {
			let limitedMove = MovementManager.limitMovement(
				player,
				sentMove,
				canvas_width,
				canvas_height
			);
			player.setVelocity(limitedMove);
			socket.emit('sendPlayerInfos', player);
		}
	});

	// Le joueur veut tirer
	socket.on('playerShoots', () => {
		gameLoop.playerShoot(socket.id);
	});

	// Click sur le bouton menu quand on est sur la page game over
	socket.on('leaveGame', () => {
		console.log('Retour au menu !');
		gameLoop.resetGame();
	});

	// relancer la partie
	socket.on('restartGame', () => {
		console.log('Partie relancée');
		gameLoop.resetGame();
		player.x = 50;
		player.y = 50;
		player = gameLoop.addPlayer(player);
		socket.emit('sendPlayerInfos', player);
	});

	// quitte la page
	socket.on('disconnect', () => {
		console.log(`Déconnexion du client ${socket.id}`);
		if (gameLoop) {
			gameLoop.resetGame();
		}
	});
});

//fait avancer et enviue les nouvelles positions 60 fois/s
setInterval(() => {
	if (gameLoop) {
		gameLoop.update(); //fait avancer
		io.emit('sendEntitiesPositions', gameLoop.entities); //envoie les nouvelles positions
	}
}, 1000 / 60);

let port = env.PORT;
if (port == undefined || port?.length == 0) {
	port = '8080';
}
httpServer.listen(port, () => {
	console.log(`Server running at http://localhost:${port}/`);
});

function updateAllGameLoops() {
	allGames.forEach((gameLoop, ip) => {
		gameLoop.update();
	});
}
