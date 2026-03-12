import { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { MovementManager } from './MovementManager.ts';
import { env } from 'node:process';

export class GameLoop {
	entities: Array<Entity>;
	player: Player;
	mm: MovementManager;

	constructor() {
		this.entities = new Array<Entity>();
		this.mm = new MovementManager(parseInt(env.MAXSPEED!));

		const player = new Player(10, 10, 10, 10);
		this.player = player;
		this.entities.push(player);
	}
}
