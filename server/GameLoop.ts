import { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { MovementManager } from './MovementManager.ts';
import { env } from 'node:process';
import { Monster } from '../common/fr/univlille/jsae/Monster.ts';
import{ Bullet } from '../common/fr/univlille/jsae/Bullet.ts';
import{ Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

export class GameLoop {
	entities: Array<Entity>;
	playerList: Array<Player>;
	monsterList: Array<Monster>;
	mm: MovementManager;
	bulletList: Array<Bullet>;


	constructor() {
		this.entities = new Array<Entity>();
		this.playerList = new Array<Player>();
		this.monsterList = new Array<Monster>();
		this.bulletList = new Array<Bullet>();

		this.mm = new MovementManager(parseInt(env.MAXSPEED!));
	}

	addPlayer(player: Player) {
		this.playerList.push(player);
		this.entities.push(player);
	}

    resetGame() {
        this.playerList = [];
        this.monsterList = [];
        this.bulletList = [];
        this.entities = [];
    }

	spawnMonster() {
        const monstre = new Monster(800, 50 + Math.random() * 300, 50, 50);
        this.monsterList.push(monstre);
        this.entities.push(monstre);
    }


	playerShoot() {
		if (this.playerList.length === 0) return;
        const player = this.playerList[0]; // On prend Toxie

        
        const bullet = new Bullet(player.x + 30, player.y, new Vector2D(7, 0), player.id);
        
        this.bulletList.push(bullet);
        this.entities.push(bullet);
	}

    checkCollision(entity1: Entity, entity2: Entity): boolean {
        return (entity1.x < entity2.x + entity2.width &&
                entity1.x + entity1.width > entity2.x &&
                entity1.y < entity2.y + entity2.height &&
                entity1.y + entity1.height > entity2.y);
    }

    removeEntityFromGlobals(entity: Entity) {
        const index = this.entities.indexOf(entity);
        if (index !== -1) {
            this.entities.splice(index, 1);
        }
    }

    updateMonsters() {
        for (let j = this.monsterList.length - 1; j >= 0; j--) {
            const m = this.monsterList[j];
            
            if (m.x > 300) m.x -= m.speedX; 
            m.y += Math.sin(Date.now() / 300 + m.patern) * 2;

            let monsterDied = false;

            for (let pIndex = this.playerList.length - 1; pIndex >= 0; pIndex--) {
                const p = this.playerList[pIndex];

                if (this.checkCollision(p, m)) {
                    this.playerList.splice(pIndex, 1);
                    this.removeEntityFromGlobals(p);
                    monsterDied = true;
                    break;
                }
            }

            if (monsterDied) {
                this.monsterList.splice(j, 1);
                this.removeEntityFromGlobals(m);
            }
        }
    }

    updateBullets() {
        for (let i = this.bulletList.length - 1; i >= 0; i--) {
            const b = this.bulletList[i];
            b.x += b.velocity.x;
            
            let bulletHit = false;

            for (let j = this.monsterList.length - 1; j >= 0; j--) {
                const m = this.monsterList[j];
                
                if (this.checkCollision(b, m)) {
                    this.monsterList.splice(j, 1);
                    this.removeEntityFromGlobals(m);
                    bulletHit = true;
                    break;
                }
            }

            if (bulletHit || b.x > 1000) {
                this.bulletList.splice(i, 1);
                this.removeEntityFromGlobals(b);
            }
        }
    }

	update() {
        this.updateMonsters();
        this.updateBullets();
    }
}
