import type { Movement } from '../../../common/fr/univlille/jsae/Movement.ts';
import type { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';

export interface MovementManager {
	// dx: number = 0;
	// dy: number = 0;

	getMoveRequest(position: Vector2D): Movement; //??
}
