import type { Socket } from 'socket.io-client';
import { navigateTo } from './router.ts';
import { io } from 'socket.io-client';
import type {
	ClientToServerEvents,
	ServerToClientEvents,
} from '../../common/fr/univlille/jsae/EventTypes.ts';
import { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import { AssetManager } from './AssetManager.ts';

let image:HTMLImageElement;

AssetManager.loadAll();

let globalPseudo = "JOUEUR 1";
let globalCharIndex = 0;
const characters = ['/image/perso1.png', '/image/perso2.png', '/image/perso3.png'];
const charDisplayLogin = document.getElementById('character-display-login') as HTMLImageElement;
const charDisplayProfil = document.getElementById('character-display-profil') as HTMLImageElement;
const inputPseudo = document.getElementById('pseudo-input') as HTMLInputElement;
const profilPseudoInput = document.getElementById('profil-pseudo-input') as HTMLInputElement;


function updateCharImage() {
    if(charDisplayLogin) charDisplayLogin.src = characters[globalCharIndex];
    if(charDisplayProfil) charDisplayProfil.src = characters[globalCharIndex];
}

document.getElementById('btn-next-login')?.addEventListener('click', () => { globalCharIndex = (globalCharIndex + 1) % characters.length; updateCharImage(); });
document.getElementById('btn-prev-login')?.addEventListener('click', () => { globalCharIndex = (globalCharIndex - 1 + characters.length) % characters.length; updateCharImage(); });
document.getElementById('btn-next-profil')?.addEventListener('click', () => { globalCharIndex = (globalCharIndex + 1) % characters.length; updateCharImage(); });
document.getElementById('btn-prev-profil')?.addEventListener('click', () => { globalCharIndex = (globalCharIndex - 1 + characters.length) % characters.length; updateCharImage(); });


function animateAndNavigate(buttonElement: HTMLElement, viewId: string, callback: Function | null = null) {
    buttonElement.classList.add('bubble-explode');
    setTimeout(() => {
        navigateTo(viewId);
        buttonElement.classList.remove('bubble-explode');
        if (callback) callback();
    }, 300);
}

document.getElementById('btn-continue')?.addEventListener('click', (e) => {
    if(inputPseudo.value.trim() !== "") globalPseudo = inputPseudo.value;
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

document.getElementById('btn-profil')?.addEventListener('click', (e) => {
    profilPseudoInput.value = globalPseudo;
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-profil');
});

document.getElementById('btn-profile-menu')?.addEventListener('click', (e) => {
    if(profilPseudoInput.value.trim() !== "") globalPseudo = profilPseudoInput.value;
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-accueil');
});

let isPlaying = false; 

document.getElementById('btn-solo')?.addEventListener('click', (e) => {
    isPlaying = true;
    animateAndNavigate(e.currentTarget as HTMLElement, 'view-game', initGame);
});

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
});

socket.on('startRendering', () => {
	render();
});



let up:boolean=false;
let down:boolean=false;
let left:boolean=false;
let right:boolean=false;

window.addEventListener('keydown', handleKeyDownOnCanvas);
window.addEventListener('keyup', handleKeyUpOnCanvas);
function handleKeyDownOnCanvas(event: KeyboardEvent) {
	switch (event.key) {
		case 'ArrowRight':
			event.preventDefault();
			right=true;
			break;
		case 'ArrowLeft':
			event.preventDefault();
			left=true;
			break;
		case 'ArrowUp':
			event.preventDefault();
			up=true;
			break;
		case 'ArrowDown':
			event.preventDefault();
			down=true;
			break;
	}
}

function handleKeyUpOnCanvas(event: KeyboardEvent) {
	switch (event.key) {
		case 'ArrowRight':
			event.preventDefault();
			right=false;
			break;
		case 'ArrowLeft':
			event.preventDefault();
			left=false;
			break;
		case 'ArrowUp':
			event.preventDefault();
			up=false;
			break;
		case 'ArrowDown': {
			event.preventDefault();
			down=false;
			break;
		}
	}
}

function moveMonster() {
	let vx = 0;
	let vy = 0;
	
	if(up){
		vy-=1;
	}
	if(down){
		vy+=1;
	}
	if(left){
		vx-=1;
	}
	if(right){
		vx+=1;
	}
	
	socket.emit('playerRequestsMove', vx,vy);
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
	const topLeftX=entity.x-(entity.width/2);
	const topLeftY=entity.y-(entity.height/2)
	context.drawImage(image, topLeftX, topLeftY, entity.width, entity.height);
}

function initGame() {
    const canvasResizeObserver = new ResizeObserver(() => resampleCanvas());
	canvasResizeObserver.observe(canvas);
    requestAnimationFrame(render); 
}