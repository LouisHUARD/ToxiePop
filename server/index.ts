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

const gameLoop = new GameLoop();

const canvas_width = 1280;
const canvas_height = 720;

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

    let player: Player | null = null;

	// Rejoindre la partie
    socket.on('requestJoiningGame', (username, sprite) => {
        gameLoop.resetGame();
        player = gameLoop.addOnePlayer(socket.id); 
        
        socket.emit('startRendering');
        socket.emit('sendPlayerPosition', player);
    });
    
	// Le joueur veut bouger
    socket.on('playerRequestsMove', (sentMove: Vector2D) => {
        if (player) {
            if (MovementManager.attemptMovement(player, sentMove, canvas_width, canvas_height)) {
                player.setVelocity(sentMove);
                socket.emit('sendPlayerPosition', player);
            }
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
        player = gameLoop.addOnePlayer(socket.id);
        socket.emit('sendPlayerPosition', player);
    });

	// quitte la page
    socket.on('disconnect', () => {
        console.log(`Déconnexion du client ${socket.id}`);
        gameLoop.resetGame();
    });
});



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
