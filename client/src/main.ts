import type { Socket } from 'socket.io-client';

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
AssetManager.loadAll().then(() => (image = AssetManager.getImage('perso0')));

let mmm = new MouseMovementManager(window);
let kmm = new KeyMovementManager(window);
let movementManager: MovementManager;

movementManager = kmm;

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

function moveMonster() {
	let direction = movementManager.getDirection();
	socket.emit('playerRequestsMove', direction.x, direction.y);
}

setInterval(moveMonster, 1000 / 60);

function render() {
	context.clearRect(0, 0, canvas.width, canvas.height);

	entities.forEach(entity => {
		renderEntity(entity);
	});
	requestAnimationFrame(render);
}

function renderEntity(entity: Entity) {
	const topLeftX = entity.x - entity.width / 2;
	const topLeftY = entity.y - entity.height / 2;
	context.drawImage(image, topLeftX, topLeftY, entity.width, entity.height);
}
