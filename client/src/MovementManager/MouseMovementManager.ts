import { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';
import type { MovementManager } from './MovementManager.ts';

//https://stackoverflow.com/questions/75214983/why-is-my-drawing-canvas-offset-within-the-page

export class MouseMovementManager implements MovementManager {
	target: Vector2D | null;
	limites: DOMRect;

	readonly MIN_SPEED: number = 5;
	readonly MAX_SPEED: number = 10;

	constructor(canvas: HTMLCanvasElement) {
		this.target = null;
		this.limites = canvas.getBoundingClientRect();
		canvas.addEventListener('mousemove', (event: MouseEvent) => {
			this.handleMouseMoveOnCanvas(event);
		});
	}

	handleMouseMoveOnCanvas(event: MouseEvent) {
		event.preventDefault();

		const target_x = event.clientX - this.limites.left;
		const target_y = event.clientY - this.limites.top;
		this.target = new Vector2D(target_x, target_y);
	}

	getMoveVector(position: Vector2D): Vector2D {
		if (this.target == null) {
			return new Vector2D(0, 0);
		}
		const distance = this.target.substract(position);
		const direction = distance.normalize();
		const speed = this.getSpeed(distance.r);
		const speedVector = direction.multiplyBy(speed);
		return speedVector;
	}

	getSpeed(distance: number) {
		if (distance < this.MIN_SPEED) {
			return distance;
		}
		if (distance > this.MAX_SPEED) {
			return this.MAX_SPEED;
		}
		return this.MIN_SPEED + distance / this.MAX_SPEED;
	}
}
