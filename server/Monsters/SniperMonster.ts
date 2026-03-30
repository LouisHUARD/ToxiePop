import { Monster } from './Monster.ts';
import type { GameLoop } from '../Game.ts';
import { Bullet } from '../../common/fr/univlille/jsae/Bullet.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';

export class SniperMonster extends Monster {
    shootTimer: number;
    nextShootDelay: number;
    speedY: number;

    constructor(x: number, y: number, currentWave: number) {
        super(x, y, 70, 70);
        this.sprite_name = 'mechantsniper';
        this.totalFrames = 4; // Animation à 4 frames
        this.hp = 2 + currentWave * 0.5; // Vie normale
        this.MAXHP = this.hp;
        this.speedX = -2;
        this.speedY = Math.random() * 2 - 1;

        this.shootTimer = 0;
        // Recharge très longue
        this.nextShootDelay = 150 + Math.random() * 100;
    }

    tryShoot(gameLoop: GameLoop) {
        this.shootTimer++;

        if (this.shootTimer >= this.nextShootDelay) {
            this.shootTimer = 0;
            this.nextShootDelay = 100 + Math.random() * 100;

            // Tir de 3 balles comme un pompe
            const b1 = new Bullet(this.x - 30, this.y, new Vector2D(-10, 0), 'monster');
            const b2 = new Bullet(this.x - 30, this.y, new Vector2D(-9, -2), 'monster');
            const b3 = new Bullet(this.x - 30, this.y, new Vector2D(-9, 2), 'monster');

            b1.sprite_name = 'badbullet';
            b2.sprite_name = 'badbullet';
            b3.sprite_name = 'badbullet';

            gameLoop.bulletList.push(b1, b2, b3);
            gameLoop.entities.push(b1, b2, b3);
        }
    }

    updateMovement(murGauche: number, serverWidth: number) {
        this.x += this.speedX;
        this.y += this.speedY;

        // Il reste un peu plus loin que les autres monstres (murGauche + 100)
        if (this.x < murGauche + 100) this.speedX = 2;
        if (this.x > serverWidth - 50) this.speedX = -2;
        if (this.y < 50) this.speedY = 2;
        if (this.y > 650) this.speedY = -2;

        if (Math.random() < 0.02) this.speedY = Math.random() * 4 - 2;
    }
}