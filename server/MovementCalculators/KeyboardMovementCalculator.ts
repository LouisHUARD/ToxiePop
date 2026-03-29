import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';
import type KeyBoardMovementInput from '../../common/fr/univlille/MovementInputs/KeyBoardMovementInput.ts';

export class keyboardMovementCalculator {
	vX: number = 0;
	vY: number = 0;

	readonly ACCELERATION: number = 1.2;
	readonly FRICTION: number = 0.92;
	readonly MAX_SPEED: number = 15;

	handleInput(_player: Player, input: KeyBoardMovementInput): Vector2D {
		let dX = 0;
		let dY = 0;
		if (input.up) {
			dY -= 1;
		}
		if (input.down) {
			dY += 1;
		}
		if (input.left) {
			dX -= 1;
		}
		if (input.right) {
			dX += 1;
		}

		const direction = new Vector2D(dX, dY).normalize();

		this.vX += direction.x * this.ACCELERATION;
		this.vY += direction.y * this.ACCELERATION;

		this.vX *= this.FRICTION;
		this.vY *= this.FRICTION;

		if (Math.abs(this.vX) < 0.01) this.vX = 0;
		if (Math.abs(this.vY) < 0.01) this.vY = 0;

		let velocity = new Vector2D(this.vX, this.vY);

		if (velocity.r > this.MAX_SPEED) {
			velocity = velocity.normalize().multiplyBy(this.MAX_SPEED);
		}

		return velocity;
	}
}
