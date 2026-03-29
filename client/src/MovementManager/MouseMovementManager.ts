import { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';
import MouseMovementInput from '../../../common/fr/univlille/MovementInputs/MouseMovementInput.ts';
import type { MovementInput } from '../../../common/fr/univlille/MovementInputs/MovementInput.ts';
import type { MovementManager } from './MovementManager.ts';

//https://stackoverflow.com/questions/75214983/why-is-my-drawing-canvas-offset-within-the-page

export class MouseMovementManager implements MovementManager {
	targetX: number | null;
	targetY: number | null;

	canvas: HTMLCanvasElement;

	readonly MIN_SPEED: number = 2;
	readonly MAX_SPEED: number = 15;
	readonly DISTANCE_FOR_MAX_SPEED: number = 300;
	readonly DISTANCE_FOR_MIN_SPEED: number = 10;

	constructor(canvas: HTMLCanvasElement) {
		this.targetX = null;
		this.targetY = null;
		this.canvas = canvas;
		canvas.addEventListener('mousemove', (event: MouseEvent) => {
			this.handleMouseMoveOnCanvas(event);
		});
	}

	handleMouseMoveOnCanvas(event: MouseEvent) {
		event.preventDefault();

		const limites: DOMRect = this.canvas.getBoundingClientRect();

		const target_x =
			(event.clientX - limites.left) * (this.canvas.width / limites.width);
		const target_y =
			(event.clientY - limites.top) * (this.canvas.height / limites.height);

		this.targetX = target_x;
		this.targetY = target_y;
	}

	getMoveInputs(): MovementInput | null {
		if (this.targetX && this.targetY) {
			return new MouseMovementInput(this.targetX, this.targetY);
		}
		return null;
	}
}
