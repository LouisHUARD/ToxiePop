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

	removePlayer() {
		this.playerList = []; //pour eviter que un joueur fantome tire a notre place
		this.monsterList = [];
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


	update() {
        this.monsterList.forEach(m => {
			if(m.x>300){
				m.x -= m.speedX; 
			}
			m.y += Math.sin(Date.now() / 300 + m.patern) * 2; //mouvement
		});

		for (let i = this.bulletList.length - 1; i >= 0; i--) {
			const b = this.bulletList[i];
			b.x += b.velocity.x;

            let bulletHit = false;

            for (let j = this.monsterList.length - 1; j >= 0; j--) {
                const m = this.monsterList[j];
                
                if (b.x < m.x + m.width && b.x + b.width > m.x && b.y < m.y + m.height && b.y + b.height > m.y) { // 2 premiere conditions pour la balle de droite a gauche et les 2 dernières de haut en bas
                    
                    bulletHit = true;
                    
                    this.monsterList.splice(j, 1); // supprime le monstre de la liste
                    
                    const mIndex = this.entities.indexOf(m); 
                    if (mIndex !== -1) this.entities.splice(mIndex, 1); // supprime le monstre de la liste
                    
                    break; 
                }
            }

			// Si la balle sort de l'écran on la supprime
			if (bulletHit || b.x > 1000) {
				// On retire la balle de la liste bullet
				this.bulletList.splice(i, 1);

				// On cherche où est la balle dans entities pour la retirer de là aussi
				const indexGlobal = this.entities.indexOf(b);

				if (indexGlobal !== -1) {
					this.entities.splice(indexGlobal, 1);
				}
			}
		}   
    }
}
