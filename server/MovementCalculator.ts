import type { Entity } from '../common/fr/univlille/jsae/Entity.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

export class MovementCalculator {
	// 	static attemptMovement(
	// 		entity: Entity,
	// 		moveRequest: Vector2D,
	// 		canvas_width: number,
	// 		canvas_height: number
	// 	): boolean {
	// 		// if (moveRequest.isNull()) {
	// 		// 	return false;
	// 		// }
	// 		const newX = entity.x + moveRequest.x;
	// 		const newY = entity.y + moveRequest.y;
	// 		if (newX - entity.width / 2 < 0 || newY - entity.height / 2 < 0) {
	// 			return false;
	// 		}
	// 		if (
	// 			newX + entity.width / 2 > canvas_width ||
	// 			newY + entity.height / 2 > canvas_height
	// 		) {
	// 			return false;
	// 		}
	// 		return true;
	// 	}

	static limitMovement(
		entity: Entity,
		moveRequest: Vector2D,
		canvas_width: number,
		canvas_height: number
	) {
		const fixedMoveRequest = moveRequest;

		const target_x = entity.x + moveRequest.x;
		const target_y = entity.y + moveRequest.y;

		if (
			target_x - entity.width / 2 < 0 ||
			target_x + entity.width / 2 > canvas_width
		) {
			fixedMoveRequest.x = 0;
		}

		if (
			target_y - entity.height / 2 < 0 ||
			target_y + entity.height / 2 > canvas_height
		) {
			fixedMoveRequest.y = 0;
		}

		return fixedMoveRequest;
	}
}
