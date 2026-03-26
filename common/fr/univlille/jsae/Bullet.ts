import { Entity } from './Entity.ts';
import { Vector2D } from './Vector2D.ts';

export class Bullet extends Entity {
	velocity: Vector2D;
	ownerId: string;

	constructor(x: number, y: number, velocity: Vector2D, ownerId: string) {
		super(x, y, 48, 24, 'bullet1');
		this.velocity = velocity;
		this.ownerId = ownerId;
		this.totalFrames = 1; 
	}
}
