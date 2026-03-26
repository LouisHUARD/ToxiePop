import { Entity } from './Entity.ts';
import {Vector2D} from './Vector2D.ts';

export class Monster extends Entity {
	hp: number;
	speedX: number;
	speedY: number;

//	patern: number;
	direction : Vector2D;
	constructor(x: number, y: number, width: number, height: number) {
		super(x, y, width, height, 'mouche');
		this.hp = 1;// Les mouches meurent en 1 coup
		this.speedY = 2 + Math.random() * 2;
		this.speedX = -(1 + Math.random());
		this.totalFrames = 4;
		this.animationSpeed = 5;
		this.direction = new Vector2D(this.speedX, this.speedY);
	}
}
