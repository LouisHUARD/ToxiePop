import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';
import type KeyBoardMovementInput from '../../common/fr/univlille/MovementInputs/KeyBoardMovementInput.ts';

export class keyboardMovementCalculator {
	handleInput(_player: Player, input: KeyBoardMovementInput): Vector2D {
		let vx = 0;
		let vy = 0;

		if (input.up) {
			vy -= 1;
		}
		if (input.down) {
			vy += 1;
		}
		if (input.left) {
			vx -= 1;
		}
		if (input.right) {
			vx += 1;
		}
		const direction = new Vector2D(vx, vy).normalize();
		return direction.multiplyBy(5);
	}
}
