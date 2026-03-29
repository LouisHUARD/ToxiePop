import type { MovementManager } from './MovementManager/MovementManager.ts';

export class SettingsManager {
	static movementManager: MovementManager;
	static shootKey: string = ' ';

	static setMovementManager(movementManager: MovementManager) {
		this.movementManager = movementManager;
	}

	static getMovementManager() {
		return this.movementManager;
	}

	static setShootKey(key: string) {
        this.shootKey = key;
    }

    static getShootKey() {
        return this.shootKey;
    }
}
