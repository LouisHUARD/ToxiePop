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
	RoomInfo
} from '../common/fr/univlille/jsae/EventTypes.ts';
import { GameLoop } from './Game.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import type { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';
import { getTopScores } from './database.ts';
import { MovementCalculator } from './MovementCalculator.ts';

const activeGames = new Map<string, GameLoop>(); // une map avec toutes les games en cour que ce soit solo ou multi, le string est l'id de la room (socket.id) et gameloop c'est le jeu en soit
const publicRooms = new Map<string, RoomInfo>(); // une map avec toutes les rooms en cour, le string est l'id de la room (socket.id) et RoomInfo les infos(maxPlayer, host ...)

// la fonction affiche pour tous la liste des rooms
function broadcastRooms() {
    const availableRooms = Array.from(publicRooms.values()).filter(room => {
        const game = activeGames.get(room.roomId);
        return game && !game.isGameOver; // Si la game existe et qu'elle n'est PAS en Game Over on l'affiche
    });
    io.emit('updateRoomsList', availableRooms);
}

// Fonction qui gère quand on quitte une partie (on ferme la fenêtre par exemple)
function handlePlayerLeave(socketId: string, roomId: string | null) {
    if (!roomId) return;

    const game = activeGames.get(roomId);
    if (game) {
        // On cherche le joueur qui part et on le retire de la GameLoop
        const pIndex = game.playerList.findIndex(p => p.id === socketId);
        if (pIndex !== -1) { // si on trouve le player
            const p = game.playerList[pIndex];
            game.playerList.splice(pIndex, 1);
            game.removeEntityFromGlobals(p);
        }

        const actualRoom = publicRooms.get(roomId);
        if (actualRoom) {
            actualRoom.currentPlayers--; // si un quitte on reduit le nombre de joueur dedans
        }

        if (game.playerList.length === 0) { // Si il n'y a plus personne dans la game on la delete
            activeGames.delete(roomId);
            publicRooms.delete(roomId);
        }

        broadcastRooms(); 
    }
}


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

	let currentRoomId: string | null = null;
	let player: Player;


	// Rejoindre la partie la partie solo
	socket.on('requestJoiningGame', (username, sprite) => {
		currentRoomId = `solo_${socket.id}`; // L'ID unique de la game solo
		const newGame = new GameLoop();
        player = newGame.addOnePlayer(socket.id,username,sprite);
		activeGames.set(currentRoomId, newGame); // j'ajoute la nouvelle partie a la map
		socket.join(currentRoomId); // je join MA room solo
		socket.emit('startRendering');
	});

	// Rejoindre une room
	socket.on('requestRooms', () => {
        broadcastRooms();
    });

	// Creer une room
	socket.on('createRoom', (username, sprite, maxPlayers) => {
        currentRoomId = `room_${socket.id}`; // L'ID unique de la room
        
        const newGame = new GameLoop();
        player = newGame.addOnePlayer(socket.id, username, sprite);
        activeGames.set(currentRoomId, newGame); // on met la room dans la liste des rooms
        
        let imageUrl = '/image/perso1.png';
        if (sprite === 'perso1') imageUrl = '/image/perso2.png';
        if (sprite === 'perso2') imageUrl = '/image/perso3.png';

        // On enregistre les infos de la room
        publicRooms.set(currentRoomId, {
            roomId: currentRoomId,
            creatorName: username,
            sprite: imageUrl, // marche pas jsp pq à regarder
            currentPlayers: 1,
            maxPlayers: maxPlayers
        });

        socket.join(currentRoomId);
        socket.emit('startRendering');
        broadcastRooms(); // On met à jour la liste pour tout le monde
    });

    // Quand un joueur clique sur une carte Room existante
    socket.on('joinRoom', (roomId, username, sprite) => {
        const game = activeGames.get(roomId);
        const roomInfo = publicRooms.get(roomId);

        // Si la game existe et qu'il y a de la place
        if (game && roomInfo && roomInfo.currentPlayers < roomInfo.maxPlayers) {
            currentRoomId = roomId;
            
            player = game.addOnePlayer(socket.id, username, sprite); // on ajoute le joueur qui veut rejoindre
            roomInfo.currentPlayers++; // Un joueur de plus dans les infos
            
            socket.join(roomId);
            socket.emit('startRendering');

            if (game.isPaused) {
                socket.emit('gamePaused'); // On lui affiche le menu pause
                socket.emit('pauseTimerUpdate', Math.floor(game.pauseTimeLeft / 60));
            }

            broadcastRooms(); // on met à jour qu'il y a un joueur de plus
        }
    });

	
	// on veut le classement
	socket.on('requestFullLeaderboard', filter => {
		getTopScores(filter, (err, rows) => {
			if (!err) {
				socket.emit('sendFullLeaderboard', rows);
			}
		});
	});

	// Le joueur veut bouger
	socket.on('playerRequestsMove', (sentMove: Vector2D) => {
		if (player && currentRoomId) {
            const myGame = activeGames.get(currentRoomId); // je recup la gameloop du player qui a demande de bouger
            if (myGame) {
                if (MovementCalculator.limitMovement(player, sentMove, canvas_width, canvas_height)) {
                    player.setVelocity(sentMove);
                }
            }
        }
	});

	// Le joueur veut tirer
	socket.on('playerShoots', () => {
		if (currentRoomId) {
            const myGame = activeGames.get(currentRoomId);
            if (myGame) myGame.playerShoot(socket.id);
        }
	});

     // Le joueur appuie sur Echap
    socket.on('requestPause', () => {
        if (currentRoomId) {
            const myGame = activeGames.get(currentRoomId);
            if (myGame && !myGame.isGameOver && !myGame.isPaused) {
                const result = myGame.requestPause(socket.id);
                
                if (result.started) {
                    io.to(currentRoomId).emit('gamePaused'); // On commence la pause
                } else if (result.requesterName) {
                    io.to(currentRoomId).emit('pauseRequested', result.requesterName); // On envoie une notif aux autres
                }
            }
        }
    });

    // Le joueur clique sur Continuer
    socket.on('requestContinue', () => {
        if (currentRoomId) {
            const myGame = activeGames.get(currentRoomId);
            if (myGame && myGame.isPaused) {
                const everyoneReady = myGame.requestContinue(socket.id);
                if (everyoneReady) {
                    io.to(currentRoomId).emit('gameResumed'); // On reprend la partie
                }
            }
        }
    });

	// Click sur le bouton menu quand on est sur la page game over
	socket.on('leaveGame', () => {
        handlePlayerLeave(socket.id, currentRoomId); // on appelle ca pour le supp de la liste de joueur et réduire le nb de joueur dans la room
		if (currentRoomId) {
            socket.leave(currentRoomId); // On a join avant ducoup la on doit la leave 
            currentRoomId = null;
        }
	});

	// relancer la partie
    socket.on('restartGame', (username, sprite) => {
        if (currentRoomId) {
            console.log(`Partie relancée dans la room : ${currentRoomId}`);
            const myGame = activeGames.get(currentRoomId);
            
            if (myGame) {
                if (myGame.isGameOver) { // Est-ce qu'on est le PREMIER à relancer la partie ou quelqu'un a deja relancé cette partie, si oui on reset tout
                    myGame.monsterList = [];
                    myGame.bulletList = [];
                    myGame.bonusList = [];
                    myGame.entities = []; 
                    myGame.moucheTimer = 0;
                    myGame.shooterTimer = 0;
                    myGame.currentWave = 1;
                    myGame.monstersKilled = 0;
                    myGame.shooterDelay = 300;
					myGame.waveTimer = 0;
                    myGame.killsNeed = 7;
                    myGame.survivalTime = 0;
                    myGame.isGameOver = false; // la partie reprend
                    if (publicRooms.has(currentRoomId)) { // on r'affiche la room
                        broadcastRooms();
                    }
                }
                let existingPlayer = myGame.playerList.find(p => p.id === socket.id);
                
                if (existingPlayer) {
                    existingPlayer.hp = 1;
                    existingPlayer.score = 0;
                    existingPlayer.x = 50;
                    existingPlayer.y = 50;
                    
                    if (!myGame.entities.includes(existingPlayer)) {
                        myGame.entities.push(existingPlayer);
                    }
                } else {
                    // Si c'est un nouveau joueur qui rejoint
                    myGame.addOnePlayer(socket.id, username, sprite);
                }
            }
        }
    });

	// quitte la page
	socket.on('disconnect', () => {
		console.log(`Déconnexion du client ${socket.id}`);
        handlePlayerLeave(socket.id, currentRoomId); // on appelle la fonction qui supp le perso
	});
});

//fait avancer et envoie les nouvelles positions 60 fois/s
setInterval(() => {
    activeGames.forEach((game, roomId) => { // pour toute les games en cours
        if (!game.isGameOver) { // check si tout le monde est mort ou non
            if (game.isPaused) { // si on a mit pause
                game.pauseTimeLeft--; // on fait le déconte de 30 sec
                
                // Si les 30 secondes sont passées on reprend la game
                if (game.pauseTimeLeft <= 0) {
                    game.resumeGame();
                    io.to(roomId).emit('gameResumed');
                } 
                else if (game.pauseTimeLeft % 60 === 0) {
                    io.to(roomId).emit('pauseTimerUpdate', Math.floor(game.pauseTimeLeft / 60));
                }
                return; // on fait return pour pas faire l'update
            }
            
            game.update(); 
            io.to(roomId).emit('sendEntitiesPositions', game.entities, game.playerList); // io.to c'est pour envoyer des infos au room donc quand on fait le JOIN si on fait pas de join ya pas de io.to

            if (game.isGameOver) {
                const timeInSeconds = Math.floor(game.survivalTime / 60); // diviser par 60 car on fais +1 au timer a chaque update qui est 60 fois par seconde
                io.to(roomId).emit('gameOver', game.monstersKilled, timeInSeconds);
                if (publicRooms.has(roomId)) { // si la room était en multi
                    broadcastRooms(); // On met à jour l'écran de tous les joueurs dans le menu pour enlever la room si la partie est finit
                }
            }
        }
    });
}, 1000 / 60);

let port = env.PORT;
if (port == undefined || port?.length == 0) {
	port = '8080';
}
httpServer.listen(port, () => {
	console.log(`Server running at http://localhost:${port}/`);
});
