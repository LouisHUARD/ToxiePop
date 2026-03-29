import type { MovementInput } from './MovementInput.ts';

export default class KeyBoardMovementInput implements MovementInput {
	type: 'keyboard' = 'keyboard';
	up: boolean;
	down: boolean;
	left: boolean;
	right: boolean;

	constructor(up: boolean, down: boolean, left: boolean, right: boolean) {
		this.type = 'keyboard';
		this.up = up;
		this.down = down;
		this.left = left;
		this.right = right;
	}
}
