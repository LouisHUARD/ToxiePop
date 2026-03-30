import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import type { GameLoop } from '../Game.ts';
import { Bonus } from './Bonus.ts';

export class HeartBonus extends Bonus {
	constructor(x: number, y: number) {
		super(x, y, 50, 50, 'heart', 'heart');
	}

	activate(instigator: Player, _game: GameLoop): boolean {
		if (instigator.hp < instigator.maxHp) {
			instigator.hp += 1;
			return true;
		}
		return false;
	}
}
