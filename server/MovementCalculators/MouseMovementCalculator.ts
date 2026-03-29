import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';
import type MouseMovementInput from '../../common/fr/univlille/MovementInputs/MouseMovementInput.ts';

export class MouseMovementCalculator {
	readonly MIN_SPEED: number = 2;
	readonly MAX_SPEED: number = 15;
	readonly DISTANCE_FOR_MAX_SPEED: number = 300;
	readonly DISTANCE_FOR_MIN_SPEED: number = 10;

	handleInput(player: Player, input: MouseMovementInput): Vector2D {
		console.log('SOURIS');
		if (input == null) {
			return new Vector2D(0, 0);
		}

		console.log('Mouve souris : ' + input);

		const target = new Vector2D(input.targetX, input.targetY);
		const position = new Vector2D(player.x, player.y);
		const distanceVector = target.substract(position);
		const distance = distanceVector.r;

		if (distance <= 2) {
			return new Vector2D(0, 0);
		}

		const direction = distanceVector.normalize();

		let speed = this.getSpeed(distance);

		const speedVector = direction.multiplyBy(speed);
		console.log(speedVector);
		return speedVector;
	}

	getSpeed(distance: number) {
		if (distance <= this.MIN_SPEED) {
			return distance;
		}
		if (distance > this.DISTANCE_FOR_MAX_SPEED) {
			return this.MAX_SPEED;
		}

		const t =
			(distance - this.DISTANCE_FOR_MIN_SPEED) /
			(this.DISTANCE_FOR_MAX_SPEED - this.DISTANCE_FOR_MIN_SPEED);

		return (
			this.MIN_SPEED + this.easeOutQuad(t) * (this.MAX_SPEED - this.MIN_SPEED)
		);
	}

	// https://easings.net/#easeOutQuad

	easeOutQuad(t: number) {
		//Donne pourcentage
		return 1 - (1 - t) ** 2;
	}
}
