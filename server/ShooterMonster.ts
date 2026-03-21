import { Monster } from '../common/fr/univlille/jsae/Monster.ts';
import type { GameLoop } from './GameLoop.ts';
import { Bullet } from '../common/fr/univlille/jsae/Bullet.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

export class ShooterMonster extends Monster {
    shootTimer: number; //chrono pour tirer
    SHOOT_DELAY: number = 180; 

    constructor(x: number, y: number) {
        super(x, y, 50, 50); 
        
        this.sprite_name = 'monster'; 
        this.hp = 5; 
        this.speedX = 1; 
        this.shootTimer = 0; 
    }

    tryShoot(gameLoop: GameLoop) {
        this.shootTimer++;

        if (this.shootTimer >= this.SHOOT_DELAY) {
            this.shootTimer = 0; // On reset son chrono


            const bullet = new Bullet(
                this.x - 30, // Elle part un peu devant lui
                this.y, 
                new Vector2D(-7, 0), // Vitesse négative vers la gauche
                'monster' // Important pour la collision après 
            );

            // On change le sprite de la balle pour pas que ce soit un coeur 
            bullet.sprite_name = 'badbullet';

            // On l'ajoute au jeu
            gameLoop.bulletList.push(bullet);
            gameLoop.entities.push(bullet);
        }
    }
}