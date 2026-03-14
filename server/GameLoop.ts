import { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { MovementManager } from './MovementManager.ts';
import { env } from 'node:process';

export class GameLoop {
	entities: Array<Entity>;
	playerList: Array<Player>;
	mm: MovementManager;

	constructor() {
		this.entities = new Array<Entity>();
		this.playerList = new Array<Player>();
		this.mm = new MovementManager(parseInt(env.MAXSPEED!));
	}

	addPlayer(player: Player) {
		this.playerList.push(player);
		this.entities.push(player);
	}
}
