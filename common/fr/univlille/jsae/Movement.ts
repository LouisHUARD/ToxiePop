import type { Vector2D } from './Vector2D.ts';

export class Movement {
	direction: Vector2D;

	constructor(direction: Vector2D) {
		this.direction = direction;
	}
}
