import { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { MovementManager } from './MovementManager.ts';
import { env } from 'node:process';
import { Monster } from '../common/fr/univlille/jsae/Monster.ts';


export class GameLoop {
	entities: Array<Entity>;
	playerList: Array<Player>;
	monsterList: Array<Monster>;
	mm: MovementManager;

	constructor() {
		this.entities = new Array<Entity>();
		this.playerList = new Array<Player>();
		this.monsterList = new Array<Monster>();
		this.mm = new MovementManager(parseInt(env.MAXSPEED!));
	}

	addPlayer(player: Player) {
		this.playerList.push(player);
		this.entities.push(player);
	}

	removePlayer() {
		this.monsterList = [];
		this.entities = [];
    }

	spawnMonster() {
        const monstre = new Monster(800, 50 + Math.random() * 300, 50, 50);
        this.monsterList.push(monstre);
        this.entities.push(monstre);
    }

	update() {
        this.monsterList.forEach(m => {
			if(m.x>300){
				m.x -= m.speedX; 
			}
			m.y += Math.sin(Date.now() / 300 + m.patern) * 2; //mouvement
		});
	}


}
