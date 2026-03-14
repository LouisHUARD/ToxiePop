import type { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';

export class Movement {
	direction: Vector2D;
	speed: number;

	constructor(direction: Vector2D, speed: number) {
		this.direction = direction;
		this.speed = speed;
	}
}
