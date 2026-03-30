import { Monster } from './Monsters/Monster.ts';
import { SniperMonster } from './Monsters/SniperMonster.ts';
import { LifeMonster } from './Monsters/LifeMonster.ts';
import { ShooterMonster } from './Monsters/ShooterMonster.ts';
import { BossMonster } from './Monsters/BossMonster.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

const SERVER_WIDTH = 1280;
const MUR_INVISIBLE_GAUCHE = 1280 / 2 + 100;

export class MonsterSpawner {
    static spawnMoucheCluster(): Monster[] {
        const newMonsters: Monster[] = [];
        const nbMouches = Math.floor(Math.random() * 4) + 3;
        const sharedSpeedY = 1 + Math.random() * 1.5;
        const sharedSpeedX = -(2 + Math.random() * 2);
        const zoneDispo = SERVER_WIDTH - MUR_INVISIBLE_GAUCHE;
        const startX = MUR_INVISIBLE_GAUCHE + 50 + Math.random() * (zoneDispo - 50);
        const startY = -100;

        for (let i = 0; i < nbMouches; i++) {
            const spawnX = startX - sharedSpeedX * (i * 40);
            const spawnY = startY - sharedSpeedY * (i * 40);
            const monstre = new Monster(spawnX, spawnY, 50, 50);
            monstre.speedX = sharedSpeedX;
            monstre.speedY = sharedSpeedY;
            monstre.direction = new Vector2D(sharedSpeedX, sharedSpeedY);
            newMonsters.push(monstre);
        }
        return newMonsters;
    }

    static spawnShooter(currentWave: number): Monster {
        const spawnX = SERVER_WIDTH;
        const spawnY = 50 + Math.random() * 600;
        const randomChance = Math.random();

        if (randomChance < 0.33) return new SniperMonster(spawnX, spawnY, currentWave);
        if (randomChance < 0.66) return new LifeMonster(spawnX, spawnY, currentWave);
        return new ShooterMonster(spawnX, spawnY, currentWave);
    }

    static spawnBoss(currentWave: number): BossMonster {
        return new BossMonster(SERVER_WIDTH + 150, 360, currentWave);
    }
}