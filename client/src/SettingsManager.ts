import type { MovementManager } from './MovementManager/MovementManager.ts';

export class SettingsManager {
	static movementManager: MovementManager;

	static setMovementManager(movementManager: MovementManager) {
		this.movementManager = movementManager;
	}

	static getMovementManager() {
		return this.movementManager;
	}
}
