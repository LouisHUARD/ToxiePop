import { Monster } from '../common/fr/univlille/jsae/Monster.ts';
import type { GameLoop } from './Game.ts'; // ou GameLoop.ts selon ton nom de fichier
import { Bullet } from '../common/fr/univlille/jsae/Bullet.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

export class BossMonster extends Monster {
    shootTimer: number; 
    nextShootDelay: number;

    constructor(x: number, y: number, currentWave: number) {
        super(x, y, 150, 150); 
        this.sprite_name = 'boss'; 
        this.totalFrames = 4;
        this.hp = 40 + (currentWave * 5); 
        this.shootTimer = 0; 
        this.direction = new Vector2D(0, 4); 
        // Un délai de tir de départ entre 20 et 50 frames
        this.nextShootDelay = 20 + (Math.random() * 30);

    }

    tryShoot(gameLoop: GameLoop) {
        this.shootTimer++;

        if (this.shootTimer >= this.nextShootDelay) {
            this.shootTimer = 0; 
            this.nextShootDelay = 40 + (Math.random() * 30);
            // Doubles tout droit
            this.createBossBullet(gameLoop, -10, -8, 0); 
            this.createBossBullet(gameLoop, 10, -8, 0); 

            // Doubles Diagonale Haut
            this.createBossBullet(gameLoop, -30, -8, -3); 
            this.createBossBullet(gameLoop, -10, -8, -3); 

            // Doubles Diagonale Bas
            this.createBossBullet(gameLoop, 10, -8, 3); 
            this.createBossBullet(gameLoop, 30, -8, 3); 
        }
    }

    createBossBullet(gameLoop: GameLoop, offsetY: number, vitesseX: number, vitesseY: number) {
        const bullet = new Bullet(
            this.x - 75, 
            this.y + offsetY,
            new Vector2D(vitesseX, vitesseY),
            'monster' 
        );
        bullet.sprite_name = 'badbullet';
        gameLoop.bulletList.push(bullet);
        gameLoop.entities.push(bullet);
    }
}