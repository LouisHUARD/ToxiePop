import type { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import type { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

export class MovementManager {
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

	// attemptMovement(entity: Entity, moveRequest: Movement): boolean {
	// 	//Vecteur nul => Pas de calcul à faire
	// 	let direction = moveRequest.direction;
	// 	let speed = this.MAXSPEED;
	// 	if (direction == null || direction.isNull()) {
	// 		return false;
	// 	}
	// 	let distanceLeft = direction.r;
	// 	if (distanceLeft < speed) {
	// 		speed = distanceLeft;
	// 	}
	// 	const norm = direction.normalize();

	// 	entity.x = entity.x + norm.x * speed;
	// 	entity.y = entity.y + norm.y * speed;
	// 	return true;
	// }
	static attemptMovement(
		entity: Entity,
		moveRequest: Vector2D,
		canvas_width: number,
		canvas_height: number
	): boolean {
		// if (moveRequest.isNull()) {
		// 	return false;
		// }
		const newX = entity.x + moveRequest.x;
		const newY = entity.y + moveRequest.y;
		if (newX - entity.width / 2 < 0 || newY - entity.height / 2 < 0) {
			console.log('Mouvement ferait sortir du bord gauche ou du bord haut');
			return false;
		}
		if (
			newX + entity.width / 2 > canvas_width ||
			newY + entity.height / 2 > canvas_height
		) {
			return false;
		}
		return true;
	}
}
