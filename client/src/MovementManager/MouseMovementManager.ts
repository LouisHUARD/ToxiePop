import { Movement } from '../../../common/fr/univlille/jsae/Movement.ts';
import { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';
import type { MovementManager } from './MovementManager.ts';

//https://stackoverflow.com/questions/75214983/why-is-my-drawing-canvas-offset-within-the-page

export class MouseMovementManager implements MovementManager {
	target: Vector2D | null;
	limites: DOMRect;

	constructor(canvas: HTMLCanvasElement) {
		this.target = null;
		this.limites = canvas.getBoundingClientRect();
		canvas.addEventListener('mousemove', (event: MouseEvent) => {
			// if ((event.target as HTMLElement).tagName === 'INPUT') return;
			this.handleMouseMoveOnCanvas(event);
		});
	}

	handleMouseMoveOnCanvas(event: MouseEvent) {
		// if (document.activeElement?.tagName === 'INPUT') return;
		event.preventDefault();

		const target_x = event.clientX - this.limites.left;
		const target_y = event.clientY - this.limites.top;
		this.target = new Vector2D(target_x, target_y);
	}

	getMoveRequest(position: Vector2D): Movement {
		if (this.target == null) {
			return new Movement(new Vector2D(0, 0));
		}
		const direction = this.target.substract(position);
		console.log(direction);
		return new Movement(direction);
	}
}
