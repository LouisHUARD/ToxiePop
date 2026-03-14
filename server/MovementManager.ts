import type { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import type { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

export class MovementManager {
	readonly MAXSPEED: number;

	constructor(MAXSPEED: number) {
		this.MAXSPEED = MAXSPEED;
	}

	attemptMovement(entity: Entity, moveRequest: Vector2D): boolean {
		//Vecteur nul => Pas de calcul à faire
		if (moveRequest==null||moveRequest.isNull()){
			return false;
		}
		//Vecteur fait sortir de l'écran => On réduit à un vecteur
		const norm = moveRequest.normalize();
        if (norm) {
            entity.x += norm.x * this.MAXSPEED;
            entity.y += norm.y * this.MAXSPEED;
        }

		return true;
	}
}
