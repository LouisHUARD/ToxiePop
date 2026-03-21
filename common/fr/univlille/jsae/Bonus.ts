import { Entity } from './Entity.ts';

export class Bonus extends Entity {
    type: 'heart'; // on fait ça pour dire oe c'est un string mais c'est obligatoirement 'heart'
    speedX: number;

    constructor(x: number, y: number, type: 'heart') {
        super(x, y, 40, 40, "heart");
        this.type = type;
        this.speedX = 2; 
    }
}