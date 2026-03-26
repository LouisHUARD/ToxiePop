import { Monster } from '../common/fr/univlille/jsae/Monster.ts';
import type { GameLoop } from './Game.ts';
import { Bullet } from '../common/fr/univlille/jsae/Bullet.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

export class ShooterMonster extends Monster {
    shootTimer: number; 
    nextShootDelay: number;
    speedY: number;

    constructor(x: number, y: number, currentWave: number) {
        super(x, y, 70, 70);

        this.sprite_name = 'monster';
		this.totalFrames = 4;
        this.hp = 2 + (currentWave * 0.5); 
        this.speedX = -3;// Il avance vers la gauche
        this.speedY = (Math.random() * 4) - 2;
        
        this.shootTimer = 0;
        this.nextShootDelay = 30 + (Math.random() * 40);
    }

	tryShoot(gameLoop: GameLoop) {
		this.shootTimer++;

		if (this.shootTimer >= this.nextShootDelay) {
			this.shootTimer = 0; // On reset son chrono
			this.nextShootDelay = 50 + (Math.random() * 50);
			const bullet = new Bullet(
				this.x - 30, // Elle part un peu devant lui
				this.y,
				new Vector2D(-7, 0), 
				'monster' 
			);

			// On change le sprite de la balle
			bullet.sprite_name = 'badbullet';

			// On l'ajoute au jeu
			gameLoop.bulletList.push(bullet);
			gameLoop.entities.push(bullet);
		}
	}

	updateMovement(murGauche: number, serverWidth: number) {
        // Mouvement de base
        this.x += this.speedX;
        this.y += this.speedY;

        //  Rebonds horizontaux (gauche / droite)
        if (this.x < murGauche) {
            this.speedX = 2; // Il repart à droite
        } 
        if (this.x > serverWidth - 50) {
            this.speedX = -2; // Il repart à gauche
        }

        // Rebonds verticaux 
        if (this.y < 50) {
            this.speedY = 2; // Force à redescendre s'il touche le plafond
        }
        if (this.y > 650) {
            this.speedY = -2; // Force à remonter s'il touche le sol
        }

       
        
        if (Math.random() < 0.02) {
            // Nouvelle vitesse Y aléatoire entre -3 et 3
            this.speedY = (Math.random() * 6) - 3; 
        }
    }

}
