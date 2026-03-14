import type { Socket } from 'socket.io-client';

import { io } from 'socket.io-client';
import type {
	ClientToServerEvents,
	ServerToClientEvents,
} from '../../common/fr/univlille/jsae/EventTypes.ts';
import { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import { AssetManager } from './AssetManager.ts';


const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	window.location.hostname + ':8080'
);

const canvas = document.querySelector<HTMLCanvasElement>('.gameCanvas')!,
	context = canvas.getContext('2d')!;

const canvasResizeObserver = new ResizeObserver(() => resampleCanvas());
canvasResizeObserver.observe(canvas);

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

let vx = 0;
let vy = 0;

window.addEventListener('keydown', handleKeyDownOnCanvas);
window.addEventListener('keyup', handleKeyUpOnCanvas);
function handleKeyDownOnCanvas(event: KeyboardEvent) {
	switch (event.key) {
		case 'ArrowRight':
			event.preventDefault();
			vx += 1;
			break;
		case 'ArrowLeft':
			event.preventDefault();
			vx -= 1;
			break;
		case 'ArrowUp':
			event.preventDefault();
			vy = 1;
			break;
		case 'ArrowDown':
			event.preventDefault();
			vy = -1;
			break;
	}
}

function handleKeyUpOnCanvas(event: KeyboardEvent) {
	switch (event.key) {
		case 'ArrowRight':
			event.preventDefault();
			vx -= 1;
			break;
		case 'ArrowLeft':
			event.preventDefault();
			vx += 1;
			break;
		case 'ArrowUp':
			event.preventDefault();
			vy -= 1;
			break;
		case 'ArrowDown': {
			event.preventDefault();
			vy += 1;
			break;
		}
	}
}

function moveMonster() {
	socket.emit('playerRequestsMove', vx,vy);
}

setInterval(moveMonster, 1000 / 60);


function render() {
	console.log("rendering...");
	context.clearRect(0, 0, canvas.width, canvas.height);

	entities.forEach(entity => {
		renderEntity(entity);
	});
	requestAnimationFrame(render);
}

// let image=AssetManager.getImage("perso0");
// console.log(image);
function renderEntity(entity: Entity) {
	// context.drawImage(image, entity.x, entity.y);
}
