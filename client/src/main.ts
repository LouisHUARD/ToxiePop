import type { Socket } from 'socket.io-client';
import { navigateTo } from './router.ts';
import { io } from 'socket.io-client';
import type {
	ClientToServerEvents,
	ServerToClientEvents,
} from '../../common/fr/univlille/jsae/EventTypes.ts';
import { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import { AssetManager } from './AssetManager.ts';
import type { MovementManager } from './MovementManager/MovementManager.ts';
import { KeyMovementManager } from './MovementManager/KeyMovementManager.ts';
import { MouseMovementManager } from './MovementManager/MouseMovementManager.ts';
import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';

let image: HTMLImageElement;

AssetManager.loadAll();

let globalPseudo = 'JOUEUR 1';
let globalCharIndex = 0;
const characters = [
	'/image/perso1.png',
	'/image/perso2.png',
	'/image/perso3.png',
];
const charDisplayLogin = document.getElementById(
	'character-display-login'
) as HTMLImageElement;
const charDisplayProfil = document.getElementById(
	'character-display-profil'
) as HTMLImageElement;
const inputPseudo = document.getElementById('pseudo-input') as HTMLInputElement;
const profilPseudoInput = document.getElementById(
	'profil-pseudo-input'
) as HTMLInputElement;

//Regrouper en un objet
function updateCharImage() {
	if (charDisplayLogin) charDisplayLogin.src = characters[globalCharIndex];
	if (charDisplayProfil) charDisplayProfil.src = characters[globalCharIndex];
}

document.getElementById('btn-next-login')?.addEventListener('click', () => {
	globalCharIndex = (globalCharIndex + 1) % characters.length;
	updateCharImage();
});
document.getElementById('btn-prev-login')?.addEventListener('click', () => {
	globalCharIndex =
		(globalCharIndex - 1 + characters.length) % characters.length;
	updateCharImage();
});
document.getElementById('btn-next-profil')?.addEventListener('click', () => {
	globalCharIndex = (globalCharIndex + 1) % characters.length;
	updateCharImage();
});
document.getElementById('btn-prev-profil')?.addEventListener('click', () => {
	globalCharIndex =
		(globalCharIndex - 1 + characters.length) % characters.length;
	updateCharImage();
});
//

//Regrouper ?
function animateAndNavigate(
	buttonElement: HTMLElement,
	viewId: string,
	callback: Function | null = null
) {
	buttonElement.classList.add('bubble-explode');
	buttonElement.blur(); // on retire le focus sur le bouton sinon y'avais des bug après dans la partie
	setTimeout(() => {
		if (viewId === 'view-game' && !isPlaying) return; // Sans ca, bug quand on clique sur solo, le mode rejouer peut apparaitre 1 sec
		navigateTo(viewId);
		buttonElement.classList.remove('bubble-explode');
		if (callback) callback();
	}, 300);
}

document.getElementById('btn-continue')?.addEventListener('click', e => {
	if (inputPseudo.value.trim() !== '') globalPseudo = inputPseudo.value;
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

document.getElementById('btn-profil')?.addEventListener('click', e => {
	profilPseudoInput.value = globalPseudo;
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-profil');
});

document.getElementById('btn-profile-menu')?.addEventListener('click', e => {
	if (profilPseudoInput.value.trim() !== '')
		globalPseudo = profilPseudoInput.value;
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

let isPlaying = false;
let hasSpawned = false; // le hasSpawned est la car j'avais un soucis pour l'affichage du gameOver

document.getElementById('btn-solo')?.addEventListener('click', e => {
	isPlaying = true;
	hasSpawned = false;
	socket.emit('requestJoiningGame', globalPseudo, '');
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-game', initGame);
});

document.getElementById('btn-replay')?.addEventListener('click', e => {
	isPlaying = true;
	hasSpawned = false;
	socket.emit('restartGame');
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-game');
});

document.getElementById('btn-menu-from-game')?.addEventListener('click', e => {
    isPlaying = false; // On bloque les actions du joueur
    socket.emit('leaveGame'); // On envoie que on a quitté le jeu
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

// let image: HTMLImageElement;
// AssetManager.loadAll().then(() => (image = AssetManager.getImage('perso0')));

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	window.location.hostname + ':8080'
);

const canvas = document.querySelector<HTMLCanvasElement>('.gameCanvas')!,
	context = canvas.getContext('2d')!;

function resampleCanvas() {
	canvas.width = canvas.clientWidth;
	canvas.height = canvas.clientHeight;
}

let mmm: MouseMovementManager;
let kmm: KeyMovementManager;
let movementManager: MovementManager;

let entities: Entity[] = new Array<Entity>();
let player: Player;
let currentScore = 0;
let hp = 1;

socket.on('sendEntitiesPositions', serverEntites => {
    entities = serverEntites;

    if (isPlaying && player) {
        const myPlayer = entities.find(e => e.id === player.id) as Player; 

        if (myPlayer) {
            currentScore = myPlayer.score;
            hp = myPlayer.hp;
            hasSpawned = true; 
            
            const scoreHTML = document.getElementById('game-over-score');
            if (scoreHTML && myPlayer.score !== undefined) {
                scoreHTML.innerText = `SCORE : ${currentScore}`;
            }
        } else if (hasSpawned) {
            isPlaying = false; 
            hasSpawned = false;
            navigateTo('view-game-over'); 
        }
    }
});

socket.on('sendPlayerPosition', serverPlayer => {
	player = serverPlayer;
});

socket.on('startRendering', () => {
	mmm = new MouseMovementManager(canvas);
	kmm = new KeyMovementManager(window);
	movementManager = kmm;
	render();
});

function movePlayer() {
	if (!isPlaying) return;
	if (player != null) {
		let move = movementManager.getMoveVector(new Vector2D(player.x, player.y));
		if (!move.isNull()) {
			socket.emit('playerRequestsMove', move);
		}
	}
}

setInterval(movePlayer, 1000 / 60);
const infoGame = document.getElementById('info-game');

function render() {
	context.clearRect(0, 0, canvas.width, canvas.height);
	// image = AssetManager.getImage(`perso${globalCharIndex}`);
	console.log(canvas.width);
	entities.forEach(entity => {
		renderEntity(entity);
	});
	if (isPlaying) {
		if (infoGame) {
			let affichageCoeurs = "";
            const maxHp = 4; // La limite maximum qu'on a fixée qui est de 4
            
            for (let i = 0; i < maxHp; i++) {
                if (i < hp) {
                    affichageCoeurs += "❤️ "; // des emojis pour l'instant
                } else {
                    affichageCoeurs += "🤍 ";
                }
            }

            infoGame.innerText = `${globalPseudo} | Score: ${currentScore} | ${affichageCoeurs}`;
		}
	}
	requestAnimationFrame(render);
}

// function renderEntity(entity: Entity) {
// 	let img = image;
// 	if (entity.patern !== undefined) {
// 		img = AssetManager.getImage('enemy');
// 	} else if (entity.velocity !== undefined) {
// 		context.fillStyle = 'purple';
// 		context.fillRect(entity.x, entity.y, entity.width, entity.height);
// 		return;
// 	} else if (entity.type === 'heart') {
// 		img = AssetManager.getImage('heart');
// 	}

// 	const topLeftX = entity.x - entity.width / 2;
// 	const topLeftY = entity.y - entity.height / 2;
// 	context.drawImage(img, topLeftX, topLeftY, entity.width, entity.height);
// }

function renderEntity(entity: Entity) {
	const img = AssetManager.getImage(entity.sprite_name);
	const topLeftX = entity.x - entity.width / 2;
	const topLeftY = entity.y - entity.height / 2;
	context.drawImage(img, topLeftX, topLeftY, entity.width, entity.height);
	drawHitBox(entity);
	//drawMove(entity);
}

function drawHitBox(entity: Entity) {
	const topLeftX = entity.x - entity.width / 2;
	const topLeftY = entity.y - entity.height / 2;
	context.strokeRect(topLeftX, topLeftY, entity.width, entity.height);
}

// function drawMove(entity: Entity) {
// 	context.beginPath();
// 	context.moveTo(entity.x, entity.y);
// 	context.lineTo(
// 		entity.x + entity.velocity.x * 50,
// 		entity.y + entity.velocity.y * 50
// 	);
// 	context.stroke();
// 	context.closePath();
// }

window.addEventListener('keydown', event => {
	if (!isPlaying || event.repeat) return; //le event.repeat empeche de tirer un laser en restant appuyé sur espace

	if (event.key === ' ') {
		event.preventDefault();
		socket.emit('playerShoots');
	}
});

function initGame() {
	const canvasResizeObserver = new ResizeObserver(() => resampleCanvas());
	canvasResizeObserver.observe(canvas);
	requestAnimationFrame(render);
}
