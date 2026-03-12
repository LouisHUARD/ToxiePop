import { Entity } from './Entity.ts';

export class Player extends Entity {
    id: string;
    hp: number;
    score: number;
    doubleShotUntil: number;

    constructor(id: string, x: number, y: number, width: number, height: number) {
        super(x, y, width, height);
        this.id = id;
        this.hp = 4;
        this.score = 0;
        this.doubleShotUntil = 0;
    }
}