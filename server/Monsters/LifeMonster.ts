import { Monster } from './Monster.ts';
import type { GameLoop } from '../Game.ts';
import { Bullet } from '../../common/fr/univlille/jsae/Bullet.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';

export class LifeMonster extends Monster {
    shootTimer: number;
    nextShootDelay: number;
    speedY: number;

    constructor(x: number, y: number, currentWave: number) {
        super(x, y, 80, 80); 
        this.sprite_name = 'mechantvie';
        this.totalFrames = 4;
        
        // Il a 3 FOIS PLUS DE VIE que les autres
        this.hp = Math.floor((2 + currentWave * 0.5) * 3);
        this.MAXHP = this.hp;
        
        this.speedX = -1.5; // Il avance plus lentement
        this.speedY = Math.random() * 2 - 1;

        this.shootTimer = 0;
        this.nextShootDelay = 100 + Math.random() * 40; // Recharge plus longue que les autres
    }

    tryShoot(gameLoop: GameLoop) {
        this.shootTimer++;

        if (this.shootTimer >= this.nextShootDelay) {
            this.shootTimer = 0;
            this.nextShootDelay = 50 + Math.random() * 50;
            
            const bullet = new Bullet(this.x - 30, this.y, new Vector2D(-6, 0), 'monster');
            bullet.sprite_name = 'badbullet';

            gameLoop.bulletList.push(bullet);
            gameLoop.entities.push(bullet);
        }
    }

    updateMovement(murGauche: number, serverWidth: number) {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < murGauche) this.speedX = 1.5;
        if (this.x > serverWidth - 50) this.speedX = -1.5;
        if (this.y < 50) this.speedY = 1.5;
        if (this.y > 650) this.speedY = -1.5;

        if (Math.random() < 0.02) this.speedY = Math.random() * 3 - 1.5;
    }
}