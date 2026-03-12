import type { Socket } from 'socket.io-client';

import { io } from 'socket.io-client';
import type {
	ClientToServerEvents,
	ServerToClientEvents,
} from '../../common/fr/univlille/jsae/EventTypes.ts';
import type { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	window.location.hostname + ':8080'
);

socket.on('sendEntitiesPositions', entities => {
	render(entities);
});


let vx = 0;
let vy = 0;

window.addEventListener('keydown', handleKeyDownOnCanvas);
window.addEventListener('keyup', handleKeyUpOnCanvas);
function handleKeyDownOnCanvas(event: KeyboardEvent) {
	event.preventDefault();
	switch (event.key) {
		case 'ArrowRight':
			vx += 1;
			break;
		case 'ArrowLeft':
			vx -= 1;
			break;
		case 'ArrowUp':
			vy = 1;
			break;
		case 'ArrowDown':
			vy = -1;
			break;
	}
}


function handleKeyUpOnCanvas(event: KeyboardEvent) {
	event.preventDefault();
	switch (event.key) {
		case 'ArrowRight':
			vx -= 1;
			break;
		case 'ArrowLeft':
			vx += 1;
			break;
		case 'ArrowUp':
			vy -= 1;
			break;
		case 'ArrowDown': {
			vy += 1;
			break;
		}
	}
}

function moveMonster() {
	socket.emit('playerRequestsMove', new Vector2D(vx, vy));
}

setInterval(moveMonster, 1000 / 60);


const canvas = document.querySelector<HTMLCanvasElement>('.gameCanvas')!,
	context = canvas.getContext('2d')!;

const canvasResizeObserver = new ResizeObserver(() => resampleCanvas());
canvasResizeObserver.observe(canvas);

function resampleCanvas() {
	canvas.width = canvas.clientWidth;
	canvas.height = canvas.clientHeight;
}

function render() {
	context.clearRect(0, 0, canvas.width, canvas.height);

	context.drawImage(image, x, y);
	requestAnimationFrame(render);
}

const image = new Image();
image.src = '/images/monster.png';
image.addEventListener('load', event => {
	render();
});