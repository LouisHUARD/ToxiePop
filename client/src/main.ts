import type { Socket } from 'socket.io-client';

import { io } from 'socket.io-client';
import type {
	ClientToServerEvents,
	ServerToClientEvents,
} from '../../common/fr/univlille/jsae/EventTypes.ts';
import { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import { AssetManager } from './AssetManager.ts';

let image:HTMLImageElement;
AssetManager.loadAll().then(()=>
	image=AssetManager.getImage("perso0")
);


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
