import { Entity } from './Entity.ts';

export class Player extends Entity {
	id: string;
	hp: number;
	score: number;
	doubleShotUntil: number;

	readonly MAX_SPEED: number = 10;

	constructor(id: string, x: number, y: number, width: number, height: number) {
		super(x, y, width, height, 'perso0');
		this.id = id;
		this.hp = 1;
		this.score = 0;
		this.doubleShotUntil = 0;
	}
}
