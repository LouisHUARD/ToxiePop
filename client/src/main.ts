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
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';
import type { ScoreEntry } from '../../common/fr/univlille/jsae/EventTypes.ts';
import { GameSettingsView } from './Views/GameSettingsView.ts';
import { SettingsManager } from './SettingsManager.ts';
import type { MovementManager } from './MovementManager/MovementManager.ts';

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

const canvas = document.querySelector<HTMLCanvasElement>('.gameCanvas')!,
	context = canvas.getContext('2d')!;

function updateCharImage() {
	if (charDisplayLogin) charDisplayLogin.src = characters[globalCharIndex];
	if (charDisplayProfil) charDisplayProfil.src = characters[globalCharIndex];
}

// bouton fleche droite dans login 
document.getElementById('btn-next-login')?.addEventListener('click', () => {
	globalCharIndex = (globalCharIndex + 1) % characters.length;
	updateCharImage();
});

// bouton fleche gauche dans login 
document.getElementById('btn-prev-login')?.addEventListener('click', () => {
	globalCharIndex =
		(globalCharIndex - 1 + characters.length) % characters.length;
	updateCharImage();
});

// bouton fleche droite dans profil 
document.getElementById('btn-next-profil')?.addEventListener('click', () => {
	globalCharIndex = (globalCharIndex + 1) % characters.length;
	updateCharImage();
});

// bouton fleche gauche dans profil 
document.getElementById('btn-prev-profil')?.addEventListener('click', () => {
	globalCharIndex =
		(globalCharIndex - 1 + characters.length) % characters.length;
	updateCharImage();
});
//

//Regrouper ?
export function animateAndNavigate(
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

// bouton continuer dans le login
document.getElementById('btn-continue')?.addEventListener('click', e => {
	if (inputPseudo.value.trim() !== '') globalPseudo = inputPseudo.value;
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

// bouton profil dans l'accueil
document.getElementById('btn-profil')?.addEventListener('click', e => {
	profilPseudoInput.value = globalPseudo;
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-profil');
});

// bouton valider et retour dans le profil
document.getElementById('btn-profile-menu')?.addEventListener('click', e => {
	if (profilPseudoInput.value.trim() !== '')
		globalPseudo = profilPseudoInput.value;
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

let isPlaying = false;
let hasSpawned = false; // le hasSpawned est la car j'avais un soucis pour l'affichage du gameOver

// bouton solo dans l'accueil
document.getElementById('btn-solo')?.addEventListener('click', e => {
	isPlaying = true;
	hasSpawned = false;
	socket.emit('requestJoiningGame', globalPseudo, 'perso' + globalCharIndex);
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-game', initGame);
});

// bouton multi dans l'accueil
document.getElementById('btn-multi')?.addEventListener('click', e => {
    socket.emit('requestRooms'); // On demande les rooms au serveur
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-multi');
});

// bouton menu dans le multi
document.getElementById('btn-menu-from-multi')?.addEventListener('click', e => {
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

// bouton creer room dans multi
document.getElementById('btn-create-room')?.addEventListener('click', e => {
    // On demande le nombre de joueurs max
    const max = prompt("Combien de joueurs maximum ?", "4"); // une petite fenêtre s'affiche et on répond
    if (max) {
        isPlaying = true;
        hasSpawned = false;
        socket.emit('createRoom', globalPseudo, 'perso' + globalCharIndex, parseInt(max));
        animateAndNavigate(e.currentTarget as HTMLElement, 'view-game', initGame);
    }
});

// bouton rejouer
document.getElementById('btn-replay')?.addEventListener('click', e => {
	isPlaying = true;
	hasSpawned = false;
	socket.emit('restartGame',globalPseudo, 'perso' + globalCharIndex);
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-game');
});

// bouton menu dans le game over
document.getElementById('btn-menu-from-game')?.addEventListener('click', e => {
	isPlaying = false; // On bloque les actions du joueur
	socket.emit('leaveGame'); // On envoie qu'on a quitté le jeu
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

// bouton paramètre dans l'accueil
document.querySelector('#btn-go-settings')!.addEventListener('click', event => {
	isPlaying = false;
	animateAndNavigate(event.currentTarget as HTMLElement, 'view-settings');
});

function loadLeaderboard(
	filter: 'all' | 'weekly' | 'daily',
	clickedBtnId: string
) {
	document
		.querySelectorAll('.tab-btn')
		.forEach(btn => btn.classList.remove('active'));
	const activeBtn = document.getElementById(clickedBtnId);
	if (activeBtn) activeBtn.classList.add('active');
	socket.emit('requestFullLeaderboard', filter);
}

// Les onglets dans le score
document
	.getElementById('btn-tab-weekly')
	?.addEventListener('click', () =>
		loadLeaderboard('weekly', 'btn-tab-weekly')
	);
document
	.getElementById('btn-tab-all')
	?.addEventListener('click', () => loadLeaderboard('all', 'btn-tab-all'));
document
	.getElementById('btn-tab-daily')
	?.addEventListener('click', () => loadLeaderboard('daily', 'btn-tab-daily'));

document.getElementById('btn-go-leaderboard')?.addEventListener('click', e => {
	// All time par default
	loadLeaderboard('all', 'btn-tab-all');
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-leaderboard');
});

// bouton classement dans l'accueil
document
	.getElementById('btn-menu-from-leaderboard')
	?.addEventListener('click', e => {
		animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
	});

// let image: HTMLImageElement;
// AssetManager.loadAll().then(() => (image = AssetManager.getImage('perso0')));

const settings = document.querySelector('#view-settings')!;
const kmm = new KeyMovementManager(window);
const mmm = new MouseMovementManager(canvas);
const gameSettingsView = new GameSettingsView(settings, kmm, mmm);

SettingsManager.setMovementManager(kmm);

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	window.location.hostname + ':8080'
);

socket.on('sendFullLeaderboard', scores => {
	const tbody = document.getElementById('leaderboard-tbody');
	if (tbody) {
		tbody.innerHTML = scores
			.map((entry: ScoreEntry, index: number) => {
				let dateStr = 'Date inconnue';

				if (entry.date) {
					// la date qu'on a dans la BDD est de format 2026-03-24 15:30:00
					// Mais nous on veut en js le format 2026-03-24T15:30:00Z c'est le format Zulu/UTC
					// Donc on remplace l'espace par T et on met Z a la fin
					const safeDate = entry.date.replace(' ', 'T') + 'Z';
					const dateObj = new Date(safeDate);
					// fr-FR c'est le format francais jour/mois/année
					dateStr = dateObj.toLocaleDateString('fr-FR', {
						day: '2-digit',
						month: '2-digit',
						year: 'numeric',
					});
				}
				// on met le toLocaleString('fr-FR') pour avoir 100 000 au lieu de 100000
				const scoreStr = entry.score.toLocaleString('fr-FR');

				return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${entry.pseudo}</td>
                    <td>${scoreStr}</td>
                    <td>${dateStr}</td>
                </tr>
            `;
			})
			.join('');
	}
});


// met à jour la liste des rooms disponibles et gère si on la rejoint
socket.on('updateRoomsList', (rooms) => {
    const container = document.getElementById('rooms-list');
    if (!container) return;
    
    container.innerHTML = ''; // On vide l'ancienne liste

    rooms.forEach(room => {
        const roomDiv = document.createElement('div');
        roomDiv.className = 'room-card';
		const isFull = room.currentPlayers >= room.maxPlayers; // si la partie est full
		let statusText;
		if(isFull){
			statusText = `<span>COMPLET</span>`; // on affiche complet si elle est full
		}
		else{
			statusText = `${room.currentPlayers} / ${room.maxPlayers} JOUEURS`; // sinon on affiche le nombre de joueur en parti/NbMaxJoueur
		}
        roomDiv.innerHTML = `
            <h3>ROOM DE<br>${room.creatorName}</h3>
            <p>${statusText}</p>
            <img src="${room.sprite}" alt="Sprite" width="80">
        `; // création du html de l'affichage de la liste de room
        
		if (isFull) {
            roomDiv.style.filter = "grayscale(100%)"; // On met la carte en noir et blanc
            roomDiv.style.opacity = "0.5";           // On la rend un peu transparente
            roomDiv.style.cursor = "not-allowed";    // On met un curseur "interdit"
        }

        roomDiv.onclick = () => { // au click sur la room
			if (isFull) {
                alert("Cette room est déjà pleine !"); // envoie une alerte si on veut rejoindre une game full
                return;
            }
            isPlaying = true;
            hasSpawned = false;
            socket.emit('joinRoom', room.roomId, globalPseudo, 'perso' + globalCharIndex);
            navigateTo('view-game');
            initGame();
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

	if (isPlaying) {
		let playerReceived = playerList.find(p => p.id === socket.id);

		if (playerReceived) {
			player = playerReceived;
			currentScore = player.score;
			hp = player.hp;
			hasSpawned = true;
		} else if (hasSpawned) {
			hp = 0; // au lieu de faire la gameOver on met les hp à 0 comme si il est spectateur
		}
	}
});


socket.on('gameOver', (kills, time) => { // c'est la vrai game over qui était gerer au dessus avant dans sendEntitiesPositions
    isPlaying = false; 
    hasSpawned = false;
	const statsHTML = document.getElementById('game-over-score');
    if (statsHTML) {
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
		let timeStr;
		if(minutes>0){
			timeStr = `${minutes}m ${seconds}s`;
		}
		else{
			timeStr = `${seconds}s`;
		}
		// affichage du score, temps en game, et nombre de kill
		statsHTML.innerHTML = `SCORE : ${currentScore} <br><br> TEMPS : ${timeStr} <br> ÉLIMINATIONS : ${kills}`;}
    navigateTo('view-game-over'); 
});

socket.on('startRendering', () => {
	render();
});

function movePlayer() {
	if (!isPlaying) return;
	if (player != null) {
		let mm: MovementManager = SettingsManager.getMovementManager();
		let move = mm.getMoveVector(new Vector2D(player.x, player.y));
		if (!move.isNull()) {
			socket.emit('playerRequestsMove', move);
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
		renderEntity(entity);
	});

	if (isPlaying) {
		if (infoGame) {
			let affichageCoeurs = '';
			const maxHp = 4; // La limite maximum qu'on a fixée qui est de 4

			for (let i = 0; i < maxHp; i++) {
				if (i < hp) {
					affichageCoeurs += '❤️ '; // des emojis pour l'instant
				} else {
					affichageCoeurs += '🤍 ';
				}
			}

			infoGame.innerText = `${globalPseudo} | Score: ${currentScore} | ${affichageCoeurs}`;
		}
	}
	requestAnimationFrame(render);
}


function renderEntity(entity: Entity) {
    const spritesheet = AssetManager.getImage(entity.sprite_name);

	// On considère que les coordonnées d'une entité correspondent à son centre, donc on calcule les coordonnées du coin supérieur gauche pour le dessin
    const topLeftX = entity.x - entity.width / 2;
    const topLeftY = entity.y - entity.height / 2;

    //Si l'image n'est pas chargée
    if (!spritesheet) {
        drawHitBox(entity);
        return; 
    }

	// on recupère le nombre de frames et la frame actuelle de l'entité
    const frames = entity.totalFrames || 1;
    const current = entity.currentFrame || 0;

    if (frames === 1) {
        // Dessin classique
        context.drawImage(spritesheet, topLeftX, topLeftY, entity.width, entity.height);
    } else {
        // Dessin de l'animation
        const frameWidth = spritesheet.width / frames;
        const frameHeight = spritesheet.height;
        const srcX = current * frameWidth;

        context.drawImage(
            spritesheet, 
            srcX, 0,                   
            frameWidth, frameHeight,    
            topLeftX, topLeftY,         
            entity.width, entity.height  
        );
    }

    drawHitBox(entity);
}

function drawHitBox(entity: Entity) {
    const topLeftX = entity.x - entity.width / 2;
    const topLeftY = entity.y - entity.height / 2;
    
    context.strokeRect(topLeftX, topLeftY, entity.width, entity.height);
}
window.addEventListener('keydown', event => {
	if (!isPlaying || event.repeat || hp <= 0) return; //le event.repeat empeche de tirer un laser en restant appuyé sur espace

	if (event.key === ' ') {
		event.preventDefault();
		socket.emit('playerShoots');
	}
});

function initGame() {
	requestAnimationFrame(render);
}

// gestion de la pause
const pauseView = document.getElementById('view-pause');
const pauseNotif = document.getElementById('pause-notification');
const pauseNotifText = document.getElementById('pause-notif-text');
const pauseTimerText = document.getElementById('pause-timer-text');
const btnContinuePause = document.getElementById('btn-continue-pause') as HTMLButtonElement;

// Appuyer sur ECHAP pour demander la pause
window.addEventListener('keydown', event => {
    if (!isPlaying || hp <= 0) return;
    
    if (event.key === 'Escape') { 
        socket.emit('requestPause');
    }
});

// Quelqu'un a demandé la pause
socket.on('pauseRequested', (username) => {
    if (pauseNotif && pauseNotifText) {
        pauseNotifText.innerText = `${username} demande une pause... (Échap pour accepter)`;
        pauseNotif.style.display = 'block';
        
        // On cache la notif après 5 secondes
        setTimeout(() => { pauseNotif.style.display = 'none'; }, 5000);
    }
});

// Tout le monde a fait pause
socket.on('gamePaused', () => {
    if (pauseNotif) pauseNotif.style.display = 'none';
    if (pauseView) pauseView.style.display = 'flex';
	if (pauseTimerText) pauseTimerText.innerText = "Reprise automatique dans 30s";
    if (btnContinuePause) {
        btnContinuePause.disabled = false;
    }
});

// Mise à jour du chrono des 30 secondes
socket.on('pauseTimerUpdate', (timeLeft) => {
    if (pauseTimerText) pauseTimerText.innerText = `Reprise automatique dans ${timeLeft}s`;
});

// La partie reprend
socket.on('gameResumed', () => {
    if (pauseView){
		pauseView.style.display = 'none';
		btnContinuePause.innerText = "CONTINUER";
	}
});

// Clic sur Continuer
btnContinuePause?.addEventListener('click', () => {
    socket.emit('requestContinue');
    btnContinuePause.innerText = "En attente des autres...";
    btnContinuePause.disabled = true;
});

// Clic sur Quitter depuis la pause
document.getElementById('btn-leave-pause')?.addEventListener('click', e => {
    if (pauseView) pauseView.style.display = 'none';
    isPlaying = false; 
    socket.emit('leaveGame'); 
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

// bouton crédits dans l'accueil
document.getElementById('btn-go-credits')?.addEventListener('click', e => {
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-credits');
});

// bouton retour au menu depuis les crédits
document.getElementById('btn-menu-from-credits')?.addEventListener('click', e => {
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});