import { Entity } from './Entity.ts';

export class Monster extends Entity {
    hp: number;
    speedX: number;
    patern: number;

    constructor(x: number, y: number, width: number, height: number) {
        super(x, y, width, height);
        this.hp = 3;
        this.speedX = 2 + Math.random() * 2;
        this.patern = Math.random() * 100;
    }
}