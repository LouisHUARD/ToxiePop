import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import type { Game } from '../Game.ts';
import { Bonus } from './Bonus.ts';

export class RespawnBonus extends Bonus {
	constructor(x: number, y: number) {
		super(x, y, 50, 50, 'respawn', 'respawn');
	}

	activate(_instigator: Player, game: Game): boolean {
		if (game.hasDeadPlayers()) {
			game.respawnFirstDeadPlayer();
			return true;
		}
		return false;
	}
}
