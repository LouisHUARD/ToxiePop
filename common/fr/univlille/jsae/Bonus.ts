import { Entity } from './Entity.ts';

export class Bonus extends Entity {
    type: 'heart';
    speedX: number;

    constructor(x: number, y: number, type: 'heart') {
        super(x, y, 40, 40);
        this.type = type;
        this.speedX = 2; 
    }
}