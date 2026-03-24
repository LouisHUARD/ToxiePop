import { Entity } from './Entity.ts';

export class Player extends Entity {
	id: string;
	hp: number;
	score: number;
	doubleShotUntil: number;

	username: string;

	readonly MAX_SPEED: number = 10;

	constructor(
		id: string,
		sprite: string,
		x: number,
		y: number,
		width: number,
		height: number,
		username: string
	) {
		super(x, y, width, height, sprite);
		this.id = id;
		this.hp = 1;
		this.score = 0;
		this.doubleShotUntil = 0;
		this.username = username;
	}
}
