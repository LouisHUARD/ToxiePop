import type { MovementInput } from '../../../common/fr/univlille/MovementInputs/MovementInput.ts';

export interface MovementManager {
	getMoveInputs(): MovementInput | null;
}
