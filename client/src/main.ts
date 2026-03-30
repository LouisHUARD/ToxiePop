import type { Socket } from 'socket.io-client';
import { navigateTo } from './router.ts';
import { io } from 'socket.io-client';
import type {
	ClientToServerEvents,
	ServerToClientEvents,
} from '../../common/fr/univlille/jsae/EventTypes.ts';
import { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import { AssetManager } from './AssetManager.ts';
import { KeyMovementManager } from './MovementManager/KeyMovementManager.ts';
import { MouseMovementManager } from './MovementManager/MouseMovementManager.ts';
import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import { GameSettingsView } from './Views/GameSettingsView.ts';
import type { MovementManager } from './MovementManager/MovementManager.ts';
import { EntityRenderer } from './Renderers/EntityRenderes.ts';
import { LeaderboardView } from './Views/LeaderboardView.ts';
import { UIManager } from './UIManager.ts';

AssetManager.loadAll();

const canvas = document.querySelector<HTMLCanvasElement>('.gameCanvas')!,
	context = canvas.getContext('2d')!;

const entityRenderer = new EntityRenderer(context);

const settings = document.querySelector('#view-settings')!;
const kmm = new KeyMovementManager(window);
const mmm = new MouseMovementManager(canvas);
const gameSettingsView = new GameSettingsView(settings, kmm, mmm);

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	window.location.hostname + ':8080'
);

UIManager.initEvents(socket);
new LeaderboardView(socket);

// met à jour la liste des rooms disponibles et gère si on la rejoint
socket.on('updateRoomsList', rooms => {
	const container = document.getElementById('rooms-list');
	if (!container) return;

	container.innerHTML = ''; // On vide l'ancienne liste

	rooms.forEach(room => {
		const roomDiv = document.createElement('div');
		roomDiv.className = 'room-card';
		const isFull = room.currentPlayers >= room.maxPlayers; // si la partie est full
		let statusText;
		if (isFull) {
			statusText = `<span>COMPLET</span>`; // on affiche complet si elle est full
		} else {
			statusText = `${room.currentPlayers} / ${room.maxPlayers} JOUEURS`; // sinon on affiche le nombre de joueur en parti/NbMaxJoueur
		}

		let diffText = 'MOYEN (4 ❤️)';
        if (room.difficulty === 'easy') diffText = 'FACILE (5 ❤️)';
        if (room.difficulty === 'hard') diffText = 'DIFFICILE (3 ❤️)';

		roomDiv.innerHTML = `
            <h3>ROOM DE<br>${room.creatorName}</h3>
            <p>${statusText}</p>
			<p>${diffText}</p>
            <img src="${room.sprite}" alt="Sprite" width="80">
        `; // création du html de l'affichage de la liste de room

		if (isFull) {
			roomDiv.style.filter = 'grayscale(100%)'; // On met la carte en noir et blanc
			roomDiv.style.opacity = '0.5'; // On la rend un peu transparente
			roomDiv.style.cursor = 'not-allowed'; // On met un curseur "interdit"
		}

		roomDiv.onclick = () => {
			// au click sur la room
			if (isFull) {
				alert('Cette room est déjà pleine !'); // envoie une alerte si on veut rejoindre une game full
				return;
			}
			UIManager.isPlaying = true;
			UIManager.hasSpawned = false;
			socket.emit(
				'joinRoom',
				room.roomId,
				UIManager.globalPseudo,
				'perso' + UIManager.globalCharIndex
			);
			navigateTo('view-game');
			// initGame();
		};

		container.appendChild(roomDiv);
	});
});

let entities: Entity[] = new Array<Entity>();
let player: Player;
let currentScore = 0;
let hp = 1;

socket.on('sendEntitiesPositions', (serverEntites, playerList) => {
	entities = serverEntites;

	if (UIManager.isPlaying) {
		let playerReceived = playerList.find(p => p.id === socket.id);

		if (playerReceived) {
			player = playerReceived;
			currentScore = player.score;
			hp = player.hp;
			UIManager.hasSpawned = true;
		} else if (UIManager.hasSpawned) {
			hp = 0; // au lieu de faire la gameOver on met les hp à 0 comme si il est spectateur
		}
	}
});

socket.on('gameOver', (kills, time) => {
	// c'est la vrai game over qui était gerer au dessus avant dans sendEntitiesPositions
	UIManager.isPlaying = false;
	UIManager.hasSpawned = false;
	const statsHTML = document.getElementById('game-over-score');
	if (statsHTML) {
		const minutes = Math.floor(time / 60);
		const seconds = time % 60;
		let timeStr;
		if (minutes > 0) {
			timeStr = `${minutes}m ${seconds}s`;
		} else {
			timeStr = `${seconds}s`;
		}
		// affichage du score, temps en game, et nombre de kill
		statsHTML.innerHTML = `SCORE : ${currentScore} <br><br> TEMPS : ${timeStr} <br> ÉLIMINATIONS : ${kills}`;
	}
	navigateTo('view-game-over');
});

socket.on('startRendering', () => {
	render();
});

function movePlayer() {
	if (!UIManager.isPlaying) return;
	if (player != null) {
		let mm: MovementManager = gameSettingsView.getMovementManager();
		let moveInput = mm.getMoveInputs();
		if (moveInput) {
			socket.emit('playerRequestsMove', moveInput);
		}
	}
}

setInterval(movePlayer, 1000 / 60);
const infoGame = document.getElementById('info-game');

// Variables pour faire défiler le fond et donner une impression de mouvement
let defillement = 0;
//vitesse de defilement du fond
const BG_SPEED = 0.5;

function render() {
	const bgImg = AssetManager.getImage('background');

	if (bgImg) {
		// On récupère la vraie largeur de l'image
		const imgWidth = bgImg.width;

		defillement -= BG_SPEED;

		// Si l'image sort totalement à gauche, on la relance
		if (defillement <= -imgWidth) {
			defillement = 0;
		}

		// On dessine l'image
		context.drawImage(bgImg, defillement, 0, imgWidth, 720);
		context.drawImage(bgImg, defillement + imgWidth, 0, imgWidth, 720);
	} else {
		context.clearRect(0, 0, canvas.width, canvas.height);
	}
	// image = AssetManager.getImage(`perso${globalCharIndex}`);
	entities.forEach(entity => {
		entityRenderer.renderEntity(entity);
	});

	if (UIManager.isPlaying) {
		if (infoGame) {
			if (player) {
                let affichageCoeurs = '';
                const maxCapacity = player.maxHp;

                for (let i = 0; i < maxCapacity; i++) {
                    if (i < hp) {
                        affichageCoeurs += '❤️ ';
                    } else {
                        affichageCoeurs += '🤍 ';
                    }
                }
                infoGame.innerText = `${UIManager.globalPseudo} | Score: ${currentScore} | ${affichageCoeurs}`;
            } else {
                infoGame.innerText = `${UIManager.globalPseudo} | Score: 0 | ❤️ ❤️ ❤️ ❤️`;
            }
		}
	}
	requestAnimationFrame(render);
}

window.addEventListener('keydown', event => {
	if (!UIManager.isPlaying || event.repeat || hp <= 0) return; //le event.repeat empeche de tirer un laser en restant appuyé sur espace
	// if (!isPlaying || hp <= 0) return;

	if (event.key === gameSettingsView.shootKey) {
		event.preventDefault();
		socket.emit('playerShoots');
	}

	if (event.key === 'Escape') {
		socket.emit('requestPause');
	}
});

// function initGame() {
// 	requestAnimationFrame(render);
// }

// gestion de la pause
const pauseView = document.getElementById('view-pause');
const pauseNotif = document.getElementById('pause-notification');
const pauseNotifText = document.getElementById('pause-notif-text');
const pauseTimerText = document.getElementById('pause-timer-text');
const btnContinuePause = document.getElementById(
	'btn-continue-pause'
) as HTMLButtonElement;

// Quelqu'un a demandé la pause
socket.on('pauseRequested', username => {
	if (pauseNotif && pauseNotifText) {
		pauseNotifText.innerText = `${username} demande une pause... (Échap pour accepter)`;
		pauseNotif.style.display = 'block';

		// On cache la notif après 5 secondes
		setTimeout(() => {
			pauseNotif.style.display = 'none';
		}, 5000);
	}
});

// Tout le monde a fait pause
socket.on('gamePaused', () => {
	if (pauseNotif) pauseNotif.style.display = 'none';
	if (pauseView) pauseView.style.display = 'flex';
	if (pauseTimerText) pauseTimerText.innerText = 'Reprise automatique dans 30s';
	if (btnContinuePause) {
		btnContinuePause.disabled = false;
	}
});

// Mise à jour du chrono des 30 secondes
socket.on('pauseTimerUpdate', timeLeft => {
	if (pauseTimerText)
		pauseTimerText.innerText = `Reprise automatique dans ${timeLeft}s`;
});

// La partie reprend
socket.on('gameResumed', () => {
	if (pauseView) {
		pauseView.style.display = 'none';
		btnContinuePause.innerText = 'CONTINUER';
	}
});