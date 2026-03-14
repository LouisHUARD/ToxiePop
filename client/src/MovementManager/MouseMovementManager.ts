import { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';
import type { MovementManager } from './MovementManager.ts';

export class MouseMovementManager implements MovementManager {
	pointer_x: number = 0;
	pointer_y: number = 0;

	constructor(window: Window) {
		window.addEventListener('mousedown', event =>
			this.handleMouseMoveOnCanvas(event)
		);
	}

	handleMouseMoveOnCanvas(event: MouseEvent) {
		event.preventDefault();
		this.pointer_x = event.clientX;
		this.pointer_y = event.clientY;
		console.log(this.pointer_x);
		console.log(this.pointer_y);
	}

	getDirection() {
		return new Vector2D(this.pointer_x, this.pointer_y);
	}
}
