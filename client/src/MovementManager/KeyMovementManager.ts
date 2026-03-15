import { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';
import type { MovementManager } from './MovementManager.ts';
import { Movement } from '../../../common/fr/univlille/jsae/Movement.ts';

export class KeyMovementManager implements MovementManager {
	up: boolean;
	down: boolean;
	left: boolean;
	right: boolean;

	constructor(window: Window) {
		this.up = false;
		this.down = false;
		this.left = false;
		this.right = false;
		window.addEventListener('keydown', event =>
			this.handleKeyDownOnCanvas(event)
		);
		window.addEventListener('keyup', event => this.handleKeyUpOnCanvas(event));
	}

	handleKeyDownOnCanvas(event: KeyboardEvent) {
		switch (event.key) {
			case 'ArrowRight':
				event.preventDefault();
				this.right = true;
				break;
			case 'ArrowLeft':
				event.preventDefault();
				this.left = true;
				break;
			case 'ArrowUp':
				event.preventDefault();
				this.up = true;
				break;
			case 'ArrowDown':
				event.preventDefault();
				this.down = true;
				break;
		}
	}

	handleKeyUpOnCanvas(event: KeyboardEvent) {
		switch (event.key) {
			case 'ArrowRight':
				event.preventDefault();
				this.right = false;
				break;
			case 'ArrowLeft':
				event.preventDefault();
				this.left = false;
				break;
			case 'ArrowUp':
				event.preventDefault();
				this.up = false;
				break;
			case 'ArrowDown': {
				event.preventDefault();
				this.down = false;
				break;
			}
		}
	}

	getMoveRequest(_position: Vector2D) {
		let vx = 0;
		let vy = 0;

		if (this.up) {
			vy -= 1;
		}
		if (this.down) {
			vy += 1;
		}
		if (this.left) {
			vx -= 1;
		}
		if (this.right) {
			vx += 1;
		}
		return new Movement(new Vector2D(vx, vy));
	}
}
