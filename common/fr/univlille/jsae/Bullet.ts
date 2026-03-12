import { Entity } from './Entity.ts';
import { Vector2D } from './Vector2D.ts';

export class Bullet extends Entity {
    velocity: Vector2D;
    ownerId: string;

    constructor(x: number, y: number, velocity: Vector2D, ownerId: string) {
        super(x, y, 24, 12);
        this.velocity = velocity;
        this.ownerId = ownerId;
    }
}
