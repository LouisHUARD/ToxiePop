import { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import type { Game } from '../Game.ts';

export class Bonus extends Entity {
	type: string;
	speedX: number;

	constructor(
		x: number,
		y: number,
		width: number,
		height: number,
		sprite_name: string,
		type: string
	) {
		super(x, y, width, height, sprite_name);
		this.type = type;
		this.speedX = 2;
	}

	activate(_instigator: Player, _game: Game): boolean {
		return false;
	}
}
