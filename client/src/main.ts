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

function animateAndNavigate(
	buttonElement: HTMLElement,
	viewId: string,
	callback: Function | null = null
) {
	buttonElement.classList.add('bubble-explode');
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

document.getElementById('btn-solo')?.addEventListener('click', e => {
	isPlaying = true;
	socket.emit('restartGame');
	animateAndNavigate(e.currentTarget as HTMLElement, 'view-game', initGame);
});

document.getElementById('btn-replay')?.addEventListener('click', e => {
    isPlaying = true;
    socket.emit('restartGame');
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-game');
});

document.getElementById('btn-menu-from-game')?.addEventListener('click', e => {
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

// let image: HTMLImageElement;
// AssetManager.loadAll().then(() => (image = AssetManager.getImage('perso0')));

let mmm = new MouseMovementManager(window);
let kmm = new KeyMovementManager(window);
let movementManager: MovementManager;

movementManager = kmm;

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	window.location.hostname + ':8080'
);

const canvas = document.querySelector<HTMLCanvasElement>('.gameCanvas')!,
	context = canvas.getContext('2d')!;

function resampleCanvas() {
	canvas.width = canvas.clientWidth;
	canvas.height = canvas.clientHeight;
}

let entities: Entity[] = new Array<Entity>();

socket.on('sendEntitiesPositions', serverEntites => {
    entities = serverEntites;

    if (isPlaying && socket.id) {
        const amIAlive = entities.some(e => e.id === socket.id);
        if (!amIAlive) {
            isPlaying = false; 
            navigateTo('view-game-over'); 
        }
    }
});

socket.on('startRendering', () => {
	render();
});

function moveMonster() {
	let direction = movementManager.getDirection();
	socket.emit('playerRequestsMove', direction.x, direction.y);
}

setInterval(moveMonster, 1000 / 60);

function render() {
	context.clearRect(0, 0, canvas.width, canvas.height);
	image = AssetManager.getImage(`perso${globalCharIndex}`);
	entities.forEach(entity => {
		renderEntity(entity);
	});
	requestAnimationFrame(render);
}

function renderEntity(entity: Entity) {
	let img=image;
	if(entity.patern!==undefined){
		img=AssetManager.getImage("enemy");
	}

	else if(entity.velocity!==undefined){
        context.fillStyle = "purple";
        context.fillRect(entity.x, entity.y, entity.width, entity.height);
        return;
	}

	const topLeftX = entity.x - entity.width / 2;
	const topLeftY = entity.y - entity.height / 2;
	context.drawImage(img, topLeftX, topLeftY, entity.width, entity.height);
}


window.addEventListener('keydown', (event) => {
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

