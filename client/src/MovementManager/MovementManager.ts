import type { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';

export interface MovementManager {
	// dx: number = 0;
	// dy: number = 0;

	getDirection(): Vector2D;
}
