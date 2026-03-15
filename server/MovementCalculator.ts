import type { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import type { Movement } from '../common/fr/univlille/jsae/Movement.ts';

export class MovementManager {
	readonly MAXSPEED: number;

	constructor(MAXSPEED: number) {
		this.MAXSPEED = MAXSPEED;
	}

	// attemptMovement(entity: Entity, moveRequest: Movement): boolean {
	// 	//Vecteur nul => Pas de calcul à faire
	// 	let direction = moveRequest.direction;
	// 	if (direction == null || direction.isNull()) {
	// 		return false;
	// 	}
	// 	let distanceLeft = direction.r;
	// 	if (distanceLeft > this.MAXSPEED) {
	// 		entity.x += direction.x;
	// 		entity.y += direction.y;
	// 		return true;
	// 	}

	// 	//Vecteur fait sortir de l'écran => On réduit à un vecteur
	// 	const norm = direction.normalize();
	// 	if (norm) {
	// 		console.log(entity.x + ' vers ' + norm.x);
	// 		entity.x += norm.x * this.MAXSPEED;
	// 		entity.y += norm.y * this.MAXSPEED;
	// 	}

	// 	return true;
	// }

	attemptMovement(entity: Entity, moveRequest: Movement): boolean {
		//Vecteur nul => Pas de calcul à faire
		let direction = moveRequest.direction;
		let speed = this.MAXSPEED;
		if (direction == null || direction.isNull()) {
			return false;
		}
		let distanceLeft = direction.r;
		if (distanceLeft < speed) {
			speed = distanceLeft;
		}
		const norm = direction.normalize();

		entity.x = entity.x + norm.x * speed;
		entity.y = entity.y + norm.y * speed;
		return true;
	}
}
