import { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';
import { HeartBonus } from '../Bonuses/HeartBonus.ts';
import { RespawnBonus } from '../Bonuses/RespawnBonus.ts';

export class Monster extends Entity {
	hp: number;
	speedX: number;
	speedY: number;

	MAXHP: number;

	//	patern: number;
	direction: Vector2D;
	constructor(x: number, y: number, width: number, height: number) {
		super(x, y, width, height, 'mouche');
		this.hp = 1; // Les mouches meurent en 1 coup
		this.MAXHP = this.hp;
		this.speedY = 2 + Math.random() * 2;
		this.speedX = -(1 + Math.random());
		this.totalFrames = 4;
		this.animationSpeed = 5;
		this.direction = new Vector2D(this.speedX, this.speedY);
	}

	dropBonus() {
		const roll = Math.random();
		if (roll < 0.05) {
			return new RespawnBonus(this.x, this.y);
		} else if (roll < 0.2) {
			return new HeartBonus(this.x, this.y);
		} else {
			return null;
		}
	}
}
