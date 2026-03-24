import { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';
import type { MovementManager } from './MovementManager.ts';

import { socket } from '../main.ts';

//https://stackoverflow.com/questions/75214983/why-is-my-drawing-canvas-offset-within-the-page

export class MouseMovementManager implements MovementManager {
	target: Vector2D | null;
	canvas: HTMLCanvasElement;

	readonly MIN_SPEED: number = 5;
	readonly MAX_SPEED: number = 20;
	readonly DISTANCE_FOR_MAX_SPEED: number = 100;
	readonly DISTANCE_FOR_MIN_SPEED: number = 10;

	constructor(canvas: HTMLCanvasElement) {
		this.target = null;
		this.canvas = canvas;
		canvas.addEventListener('mousemove', (event: MouseEvent) => {
			this.handleMouseMoveOnCanvas(event);
		});
		canvas.addEventListener('click', () => {
			socket.emit('playerShoots');
		});
	}

	handleMouseMoveOnCanvas(event: MouseEvent) {
		event.preventDefault();

		const limites: DOMRect = this.canvas.getBoundingClientRect();

		const target_x =
			(event.clientX - limites.left) * (this.canvas.width / limites.width);
		const target_y =
			(event.clientY - limites.top) * (this.canvas.height / limites.height);

		this.target = new Vector2D(target_x, target_y);
	}

	getMoveVector(position: Vector2D): Vector2D {
		if (this.target == null) {
			return new Vector2D(0, 0);
		}
		const distanceVector = this.target.substract(position);
		const distance = distanceVector.r;

		if (distance <= 1) {
			return new Vector2D(0, 0);
		}

		const direction = distanceVector.normalize();

		let speed = this.getSpeed(distance);

		const speedVector = direction.multiplyBy(speed);
		return speedVector;
	}

	getSpeed(distance: number) {
		if (distance <= this.MIN_SPEED) {
			return distance;
		}
		if (distance > this.DISTANCE_FOR_MAX_SPEED) {
			return this.MAX_SPEED;
		}

		const t =
			(distance - this.DISTANCE_FOR_MIN_SPEED) /
			(this.DISTANCE_FOR_MAX_SPEED - this.DISTANCE_FOR_MIN_SPEED);

		return (
			this.MIN_SPEED + this.easeOutQuad(t) * (this.MAX_SPEED - this.MIN_SPEED)
		);
	}

	// https://easings.net/#easeOutQuad

	easeOutQuad(t: number) {
		//Donne pourcentage
		return 1 - (1 - t) ** 2;
	}
}
