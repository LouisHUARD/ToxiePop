import type { Entity } from '../../common/fr/univlille/jsae/Entity.ts';
import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';
import type KeyBoardMovementInput from '../../common/fr/univlille/MovementInputs/KeyBoardMovementInput.ts';
import type MouseMovementInput from '../../common/fr/univlille/MovementInputs/MouseMovementInput.ts';
import type { MovementInput } from '../../common/fr/univlille/MovementInputs/MovementInput.ts';
import { keyboardMovementCalculator } from './KeyboardMovementCalculator.ts';
import { MouseMovementCalculator } from './MouseMovementCalculator.ts';

export class MovementCalculator {
	static mouseMovementCalculator: MouseMovementCalculator =
		new MouseMovementCalculator();
	static keyboardMovementCalculator: keyboardMovementCalculator =
		new keyboardMovementCalculator();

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

	static handleInput(player: Player, input: MovementInput): Vector2D {
		if (input.type == 'keyboard') {
			const keyboardInput = input as KeyBoardMovementInput;
			return this.keyboardMovementCalculator.handleInput(player, keyboardInput);
		} else if (input.type == 'mouse') {
			const mouseInput = input as MouseMovementInput;
			return this.mouseMovementCalculator.handleInput(player, mouseInput);
		} else {
			return new Vector2D(0, 0);
		}
	}
}
