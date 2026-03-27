import { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { Monster } from '../common/fr/univlille/jsae/Monster.ts';
import { Bullet } from '../common/fr/univlille/jsae/Bullet.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';
import { Bonus } from '../common/fr/univlille/jsae/Bonus.ts';
import { ShooterMonster } from './ShooterMonster.ts';
import { saveScore } from './database.ts';
import { BossMonster } from './BossMonster.ts';

const SERVER_WIDTH = 1280;
const MUR_INVISIBLE_GAUCHE = 1280 / 2 + 100;

export class GameLoop {
	entities: Array<Entity>;
	playerList: Array<Player>;
	monsterList: Array<Monster>;
	bulletList: Array<Bullet>;
	bonusList: Array<Bonus>;
	moucheTimer: number;
	shooterTimer: number;
	currentWave: number; // La vague actuelle
	monstersKilled: number; // Le compteur de kills
	shooterDelay: number; // Le temps entre chaque monstre
	waveTimer: number;
	killsNeed: number;
	isGameOver: boolean; // Pour savoir si tous les joueurs sont morts
	survivalTime: number;
	animationCounter: number;

	isPaused: boolean;
    pauseRequests: Set<string>;
    continueRequests: Set<string>;
    pauseTimeLeft: number;

	constructor() {
		this.entities = new Array<Entity>();
		this.playerList = new Array<Player>();
		this.monsterList = new Array<Monster>();
		this.bulletList = new Array<Bullet>();
		this.bonusList = new Array<Bonus>();
		this.moucheTimer = 0; //c'est le temps entre chaque vague de mouche
		this.shooterTimer = 0;
		this.currentWave = 1;
		this.monstersKilled = 0;
		this.shooterDelay = 300; // 2 secondes pour commencer
		this.waveTimer = 0;
		this.killsNeed = 7;

		this.animationCounter = 0;
		this.isGameOver = false;
		this.survivalTime = 0;

		this.isPaused = false;
        this.pauseRequests = new Set();
        this.continueRequests = new Set();
        this.pauseTimeLeft = 0;
	}

	addPlayer(player: Player) {
		this.playerList.push(player);
		this.entities.push(player);
		return player;
	}


    addOnePlayer(id: string, username: string, sprite_received: string) {
        //configuration par défaut
        let correct_spritesheet_name = 'perso0'; 
        let frames = 1;                         
        let speed = 10;                         

        switch(sprite_received) {
            case 'perso0': 
                correct_spritesheet_name = 'toxie';
                frames = 4; 
                speed = 6;
                break;
            case 'perso1':
                correct_spritesheet_name = 'toxie2';
                frames = 4; 
                speed = 6;
                break;
            case 'perso2':
                correct_spritesheet_name = 'toxie3';
                frames = 4;
                speed = 6;
                break;
        }

        // On crée le joueur avec le  nom de spritesheet
        const player = new Player(id, correct_spritesheet_name, 50, 50, 100, 100, username);

        // configure animation SPÉCIFIQUE
        player.totalFrames = frames;
        player.animationSpeed = speed;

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

		this.moucheTimer = 0;
		this.shooterTimer = 0;
		this.currentWave = 1;
		this.monstersKilled = 0;
		this.shooterDelay = 300;
		this.shooterDelay = 250;
		this.waveTimer = 0;
		this.killsNeed = 7;
		this.isGameOver = false;
	}

	createPlayerBullet(
		player: Player,
		offsetY: number,
		vitesseX: number,
		vitesseY: number
	) {
		const startX = player.x + 30;
		const startY = player.y + offsetY;

		const bullet = new Bullet(
			startX,
			startY,
			new Vector2D(vitesseX, vitesseY),
			player.id
		);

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
		// return (
		// 	entity1.x < entity2.x + entity2.width &&
		// 	entity1.x + entity1.width > entity2.x &&
		// 	entity1.y < entity2.y + entity2.height &&
		// 	entity1.y + entity1.height > entity2.y
		// );
		return entity1.collidesWith(entity2);
	}

	removeEntityFromGlobals(entity: Entity) {
		const index = this.entities.indexOf(entity);
		if (index !== -1) {
			this.entities.splice(index, 1);
		}
	}

	updatePlayers() {
        this.playerList.forEach(player => {
            if (player.hp > 0){
				player.move();
				player.updateEvolutionSprite();	
			} 
        });
    }

	playerShoot(playerId?: string) {
		if (this.playerList.length === 0) return;
		let player = this.playerList[0];
		const test = this.playerList.find(p => p.id === playerId);
		if (test) {
			player = test;
		}

		if (player.hp <= 0) return;
		
		if (player.hp <= 2) {
			// si on a 1 ou 2 coeur on tir normal
			this.shootLevel1(player);
		} else if (player.hp === 3) {
			// si on a 3 coeur on tir 3 balles
			this.shootLevel2(player);
		} else if (player.hp >= 4) {
			// si on a 4 coeur on tir 6 balles
			this.shootLevel3(player);
		}
	}

spawnMoucheCluster() {
        const nbMouches = Math.floor(Math.random() * 4) + 3;

        // La vitesse de tout le groupe
        const sharedSpeedY = 1 + Math.random() * 1.5;
        const sharedSpeedX = -(2 + Math.random() * 2);

        // On choisit un X de départ aléatoire MAIS strictement à droite du mur invisible
        const zoneDispo = SERVER_WIDTH - MUR_INVISIBLE_GAUCHE;
        const startX = MUR_INVISIBLE_GAUCHE + 50 + (Math.random() * (zoneDispo - 50));
        
        const startY = -100; 

        for (let i = 0; i < nbMouches; i++) {
            // On reprend ta logique d'écart pour la file indienne
            const ecart = i * 40; 

            // On décale chaque mouche vers le haut et la droite par rapport à la première
            // (Comme sharedSpeedX est négatif, le "-" la repousse bien vers la droite)
            const spawnX = startX - (sharedSpeedX * ecart); 
            const spawnY = startY - (sharedSpeedY * ecart);

            const monstre = new Monster(spawnX, spawnY, 50, 50);

            monstre.speedX = sharedSpeedX;
            monstre.speedY = sharedSpeedY;
            monstre.direction = new Vector2D(sharedSpeedX, sharedSpeedY);

            this.monsterList.push(monstre);
            this.entities.push(monstre);
        }
    }

	spawnShooter() {
		// Le tireur spawn tout seul sur le bord droit, n'importe où en hauteur
		const spawnX = SERVER_WIDTH;
		const spawnY = 50 + Math.random() * 600;

		const shooter = new ShooterMonster(spawnX, spawnY, this.currentWave);
		this.monsterList.push(shooter);
		this.entities.push(shooter);
	}

	// savoir si il reste des gens avec des pv en partie
	gameOver(){
        if (this.playerList.every(p => p.hp <= 0)) {
            this.isGameOver = true;
        }
    }

	updateMonsters() {


		for (let j = this.monsterList.length - 1; j >= 0; j--) {
			const m = this.monsterList[j];


			if (m instanceof BossMonster) {
                
                // il avance vers la gauche
                if (m.x > SERVER_WIDTH - 250) {
                    m.x -= 3; // Vitesse d'arrivée du boss
                } 
                // Puishaut en bas
                else {
                    m.y += m.direction.y;
                    
                    // Rebond sur les bords haut et bas
                    if (m.y < 100 || m.y > 620) {
                        m.direction.y *= -1;
                    }
                }
                
                // Il peut commencer à tirer même pendant son entrée !
                m.tryShoot(this);
                
            }  else if (m instanceof ShooterMonster) {
                // On appelle la fonction de mouvement
                m.updateMovement(MUR_INVISIBLE_GAUCHE, SERVER_WIDTH);
                
                m.tryShoot(this);
            } else {
				m.y += m.direction.y;

				m.x += m.direction.x;
			}

			// Destruction s'ils sortent en bas
			if (m.y > 1000 || m.x < -100) {
				this.monsterList.splice(j, 1);
				this.removeEntityFromGlobals(m);
				continue;
			}

			let monsterDied = false;

			for (let pIndex = this.playerList.length - 1; pIndex >= 0; pIndex--) {
				const p = this.playerList[pIndex];

				if (p.hp > 0 && this.checkCollision(p, m)) {
                    p.hp -= 1;
                    monsterDied = true;
                    if (p.hp <= 0) {
                        saveScore(p.username, p.score);
                        this.removeEntityFromGlobals(p);
                        this.gameOver(); 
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
                    if (p.hp > 0 && this.checkCollision(b, p)) {
                        p.hp -= 1;
                        bulletHit = true;
                        if (p.hp <= 0) {
                            this.removeEntityFromGlobals(p);
                            this.gameOver(); 
                        }
                        break;
                    }
				}
			} else {
				for (let j = this.monsterList.length - 1; j >= 0; j--) {
					const m = this.monsterList[j];

					if (this.checkCollision(b, m)) {
                        bulletHit = true;
                        m.hp -= 1;

                        // On vérifie si le monstre est MORT
                        if (m.hp <= 0) {
                            this.monsterList.splice(j, 1);
                            this.removeEntityFromGlobals(m);

                            // On attribue le score SEULEMENT à la mort du monstre
                            const tireur = this.playerList.find(p => p.id === b.ownerId); 
                            if (tireur) {
                                if (m instanceof BossMonster) {
                                    tireur.score += 30; // 30 pts pour le Boss
                                } else if (m instanceof ShooterMonster) {
                                    tireur.score += 10; // 10 pts pour le Shooter
                                } else {
                                    tireur.score += 5;  // 5 pts pour la Mouche (Monster de base)
                                }
                            }

                            this.monstersKilled++; // On compte le kill uniquement à la mort

                            // 20% de chance de loot un coeur
                            if (Math.random() < 0.2) {
                                const bonus = new Bonus(m.x, m.y, 'heart');
                                this.bonusList.push(bonus);
                                this.entities.push(bonus);
                            }
                        }
                        break;
                    }
				}
			}
			if (bulletHit || b.x > 1350 || b.x < -50 || b.y < -50 || b.y > 770) {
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
                if (p.hp > 0 && this.checkCollision(p, bonus)) {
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

			this.waveTimer++;
			if(this.waveTimer>=1000 || this.monstersKilled>=this.killsNeed){
				console.log("vagne numero"+this.currentWave+" infos : "+ this.monstersKilled+" "+this.waveTimer);
				this.currentWave++;
				this.waveTimer=0;
				this.killsNeed+=12;

				// Apparition du boss toutes les 5 vagues
                if (this.currentWave % 5 === 0) {
                    this.spawnBoss();
                }

				//on diminue le temps d'apparition
				this.shooterDelay = Math.max(20, this.shooterDelay-40);
			}

			this.moucheTimer++;
			//mouche arrive plus vite avec les vagues, mais jamais moins de 200 (3.3 sec)
			const currentMoucheDelay = Math.max(200, 800 - (this.currentWave * 80));
			if (this.moucheTimer >= currentMoucheDelay) {
				//a adapter plus tard
				this.spawnMoucheCluster();
				this.moucheTimer = 0;
			}

			// shooter par rapport a la vague
			this.shooterTimer++;
			
			if (this.shooterTimer >= this.shooterDelay) {
				this.spawnShooter();
				this.shooterTimer = 0;
			}
		}
	}

	// Fonction pour faire spawn le boss
	spawnBoss() {
        const spawnX = SERVER_WIDTH + 150; // Reste sur la droite
        const spawnY = 360; // Au milieu verticalement
        const boss = new BossMonster(spawnX, spawnY, this.currentWave);
        this.monsterList.push(boss);
        this.entities.push(boss);
    }

	updateAnimations() {
        // On avance le compteur d'animation
        this.animationCounter++;

        // Pour chaque entité qui a une animation (totalFrames > 1), on met à jour sa frame actuelle
        this.entities.forEach(e => {
            if (e.totalFrames && e.totalFrames > 1) {
                
                const speed = e.animationSpeed || 10;
                
				// Math.floor() coupe tout ce qu'il y a après la virgule pour forcer le nbr à l'entier inférieur (ex: 3.9 devient 3).
                // On calcule la frame actuelle en fonction du compteur d'animation et de la vitesse d'animation
                e.currentFrame = Math.floor(this.animationCounter / speed) % e.totalFrames;
            }
        });
    }

		// Un joueur demande la pause
    requestPause(playerId: string){
        this.pauseRequests.add(playerId); // liste des gens qui ont demandé la pause
        const p = this.playerList.find(p => p.id === playerId);
		
		const alivePlayersCount = this.playerList.filter(joueur => joueur.hp > 0).length;

        // Si tout le monde a demandé la pause
        if (this.pauseRequests.size >= alivePlayersCount) {
            this.isPaused = true;
            this.pauseTimeLeft = 30 * 60;
            return { started: true }; // la pause a commencé
        }
        return { started: false, requesterName: p?.username }; // la pause n'a pas commencé mais le joueur demande la pause
    }

    // Un joueur veut reprendre 
    requestContinue(playerId: string){
		const p = this.playerList.find(p => p.id === playerId);
        if (!p || p.hp <= 0) return false; // on peut pas continuer si on est mort
        this.continueRequests.add(playerId); // liste des gens qui veulent relancé la game
		const alivePlayersCount = this.playerList.filter(joueur => joueur.hp > 0).length;
        // Si tout le monde a cliqué sur Continuer
        if (this.continueRequests.size >= alivePlayersCount) {
            this.resumeGame(); // relancé partie
            return true;
        }
        return false;
    }

	// Relancé la partie après la pause
    resumeGame() {
        this.isPaused = false;
        this.pauseRequests.clear();
        this.continueRequests.clear();
        this.pauseTimeLeft = 0;
    }

	update() {
		this.survivalTime++;
		this.updatePlayers();
		this.updateMonsters();
		this.updateBullets();
		this.updateBonuses();
		this.updateSpawns();
		this.updateAnimations();
	}
}
