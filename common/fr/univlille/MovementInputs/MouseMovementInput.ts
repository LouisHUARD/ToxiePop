import type { MovementInput } from './MovementInput.ts';

export default class MouseMovementInput implements MovementInput {
	type: 'mouse';
	targetX: number;
	targetY: number;

	constructor(targetX: number, targetY: number) {
		this.type = 'mouse';
		this.targetX = targetX;
		this.targetY = targetY;
	}
}
