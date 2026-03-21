import { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { Monster } from '../common/fr/univlille/jsae/Monster.ts';
import { Bullet } from '../common/fr/univlille/jsae/Bullet.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';
import { Bonus } from '../common/fr/univlille/jsae/Bonus.ts';
import { ShooterMonster } from './ShooterMonster.ts';

export class GameLoop {
	entities: Array<Entity>;
	playerList: Array<Player>;
	monsterList: Array<Monster>;
	bulletList: Array<Bullet>;
	bonusList: Array<Bonus>;
    spawnTimer: number;
    currentWave: number;    // La vague actuelle
    monstersKilled: number; // Le compteur de kills
    spawnDelay: number;     // Le temps entre chaque monstre

	constructor() {
		this.entities = new Array<Entity>();
		this.playerList = new Array<Player>();
		this.monsterList = new Array<Monster>();
		this.bulletList = new Array<Bullet>();
		this.bonusList = new Array<Bonus>();
        this.spawnTimer = 0;
        this.currentWave = 1;
        this.monstersKilled = 0;
        this.spawnDelay = 120; // 2 secondes pour commencer
	}

	addPlayer(player: Player) {
		this.playerList.push(player);
		this.entities.push(player);
	}

	addOnePlayer(id: string) {
		const player = new Player(id, 50, 50, 100, 100);
		this.entities.push(player);
		this.playerList.push(player);
		return player;
	}

	removePlayer() {
		this.monsterList = [];
		this.entities = [];
	}
	resetGame() {
		this.playerList = [];
		this.monsterList = [];
		this.bulletList = [];
		this.entities = [];
		this.bonusList = [];

        this.spawnTimer = 0;
        this.currentWave = 1;
        this.monstersKilled = 0;
        this.spawnDelay = 120;
	}

	spawnMonster() {
        // On définit la position de spawn (toujours à droite)
        const spawnX = 800;
        const spawnY = 50 + Math.random() * 300;

        let monstre: Monster;

        if (this.currentWave === 1) {
            // Vague 1 : 100% de monstres normaux
            monstre = new Monster(spawnX, spawnY, 50, 50);
        } else {
            // Vague 2+ : On fait un mix (50% de chance pour chaque)
            if (Math.random() < 0.5) {
                monstre = new Monster(spawnX, spawnY, 50, 50);
            } else {
                monstre = new ShooterMonster(spawnX, spawnY);
            }
        }

        this.monsterList.push(monstre);
        this.entities.push(monstre);
    }

	playerShoot(playerId?: string) {
		if (this.playerList.length === 0) return;
		let player = this.playerList[0];
		const test = this.playerList.find(p => p.id === playerId);
		if(test){
			player = test;
		}

		if (player.hp <= 2) { // si on a 1 ou 2 coeur on tir normal
            this.shootLevel1(player);
        } else if (player.hp === 3) { // si on a 3 coeur on tir 3 balles
            this.shootLevel2(player);
        } else if (player.hp >= 4) { // si on a 4 coeur on tir 6 balles
            this.shootLevel3(player);
        }	
	}

    createPlayerBullet(player: Player, offsetY: number, vitesseX: number, vitesseY: number) {
        const startX = player.x + 30;
        const startY = player.y + offsetY;
        
        const bullet = new Bullet(startX, startY, new Vector2D(vitesseX, vitesseY), player.id);
        
        this.bulletList.push(bullet);
        this.entities.push(bullet);
    }

    shootLevel1(player: Player) {
		// Tout droit
        this.createPlayerBullet(player, 0, 7, 0);
    }

    shootLevel2(player: Player) {
		this.shootLevel1(player);
		
		// Diagonale Haut
        this.createPlayerBullet(player, -10, 7, -3);

		// Diagonale Bas
        this.createPlayerBullet(player, 10, 7, 3);
    }

    shootLevel3(player: Player) {
        // Doubles tout droit
        this.createPlayerBullet(player, -10, 7, 0);
        this.createPlayerBullet(player, 10, 7, 0);
        
        // Doubles Diagonale Haut
        this.createPlayerBullet(player, -20, 7, -3);
        this.createPlayerBullet(player, 0, 7, -3);
        
        // Doubles Diagonale Bas
        this.createPlayerBullet(player, 0, 7, 3);
        this.createPlayerBullet(player, 20, 7, 3);
    }

	checkCollision(entity1: Entity, entity2: Entity): boolean {
		return (
			entity1.x < entity2.x + entity2.width &&
			entity1.x + entity1.width > entity2.x &&
			entity1.y < entity2.y + entity2.height &&
			entity1.y + entity1.height > entity2.y
		);
	}

	removeEntityFromGlobals(entity: Entity) {
		const index = this.entities.indexOf(entity);
		if (index !== -1) {
			this.entities.splice(index, 1);
		}
	}

	updatePlayers() {
		this.playerList.forEach(player => {
			player.move();
		});
	}

	updateMonsters() {
		for (let j = this.monsterList.length - 1; j >= 0; j--) {
			const m = this.monsterList[j];

			if (m.x > 300) m.x -= m.speedX;
			m.y += Math.sin(Date.now() / 300 + m.patern) * 2;

            // On vérifie si c'est bien un ShooterMonster avant de l'appeler
            if (m instanceof ShooterMonster) {
                m.tryShoot(this); 
            }

			let monsterDied = false;

			for (let pIndex = this.playerList.length - 1; pIndex >= 0; pIndex--) {
				const p = this.playerList[pIndex];

				if (this.checkCollision(p, m)) {
					p.hp -= 1;
					monsterDied = true;
					if (p.hp <= 0) {
						// on meurt seulement si on a 0 hp
						this.playerList.splice(pIndex, 1);
						this.removeEntityFromGlobals(p);
					}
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
			b.y += b.velocity.y;
			
			let bulletHit = false;

            // si c'est une balle de monstre, on check la collision avec les joueurs
            if (b.ownerId === 'monster') {
                for (let pIndex = this.playerList.length - 1; pIndex >= 0; pIndex--) {
                    const p = this.playerList[pIndex];
                    if (this.checkCollision(b, p)) {
                        p.hp -= 1; 
                        bulletHit = true;
                        
                        if (p.hp <= 0) {
                            this.playerList.splice(pIndex, 1);
                            this.removeEntityFromGlobals(p);
                        }
                        break;
                    }
                }
            }else{

                for (let j = this.monsterList.length - 1; j >= 0; j--) {
                    const m = this.monsterList[j];

                    if (this.checkCollision(b, m)) {
                        this.monsterList.splice(j, 1);
                        this.removeEntityFromGlobals(m);
                        bulletHit = true;

                        const tireur = this.playerList.find(p => p.id === b.ownerId); // on cherche l'origine du tireur pour mettre des points au bon joueur pour le multi
                        if (tireur) {
                            tireur.score += 10; // +10 de score pour l'instant car on a que 1 monstre
                        }

                        this.monstersKilled++; // +1 kill a chaque monstre tué

                        if (this.currentWave === 1 && this.monstersKilled >= 5) {
                            this.currentWave = 2;
                            this.spawnDelay = 90; // Plus rapide a la vague 2
                            console.log("VAGUE 2 !");
                        }

                        if (this.currentWave === 2 && this.monstersKilled >= 15) {
                            this.currentWave = 3;
                            this.spawnDelay = 60; // Encore plus rapide
                            console.log("VAGUE 3 !");
                        }

                        if (Math.random() < 0.5) {
                            // 20% de change de spawn en tuant un monstre
                            const bonus = new Bonus(m.x, m.y, 'heart');
                            this.bonusList.push(bonus);
                            this.entities.push(bonus);
                        }
                        break;
                    }
                }
            }
			if (bulletHit || b.x > 1000 || b.x < -50 || b.y < -50 || b.y > 600) {
                this.bulletList.splice(i, 1);
                this.removeEntityFromGlobals(b);
            }
		}
	}

	updateBonuses() {
		for (let i = this.bonusList.length - 1; i >= 0; i--) {
			const bonus = this.bonusList[i];

			bonus.x -= bonus.speedX; // on bouge le bonus vers la gauche

			let collected = false;

			for (let p of this.playerList) {
				// pour tous les joueurs dans la liste pour l'instant on en a que 1 parce que ya que solo mais pour plus tard c'est mieux
				if (this.checkCollision(p, bonus)) {
					if (p.hp < 4) {
                        p.hp += 1;
                    }
					collected = true;
					break;
				}
			}

			if (collected || bonus.x < -50) {
				// on supp le bonus de la map
				this.bonusList.splice(i, 1);
				this.removeEntityFromGlobals(bonus);
			}
		}
	}

    updateSpawns() {
        if (this.playerList.length > 0) {
            this.spawnTimer++;
            
            // On utilise spawnDelay au lieu de 120 !
            if (this.spawnTimer >= this.spawnDelay) { 
                this.spawnMonster();
                this.spawnTimer = 0;
            }
        }
    }

	update() {
		this.updatePlayers();
		this.updateMonsters();
		this.updateBullets();
		this.updateBonuses();
        this.updateSpawns();
	}
}
