import { Vector2D } from '../../../common/fr/univlille/jsae/Vector2D.ts';
import type { MovementManager } from './MovementManager.ts';

export class KeyMovementManager implements MovementManager {
	up: boolean = false;
	down: boolean = false;
	left: boolean = false;
	right: boolean = false;

	keyUp: string = 'z';
    keyDown: string = 's';
    keyLeft: string = 'q';
    keyRight: string = 'd';

	// vX: number = 0;
	// vY: number = 0;

	// readonly MIN_SPEED: number = 5;
	// readonly MAX_SPEED: number = 10;

	constructor(window: Window) {
		window.addEventListener('keydown', event =>
			this.handleKeyDownOnCanvas(event)
		);
		window.addEventListener('keyup', event => this.handleKeyUpOnCanvas(event));
	}

	setKey(action: string, key: string) {
        const lowerKey = key.toLowerCase();
        if (action === 'up') this.keyUp = lowerKey;
        if (action === 'down') this.keyDown = lowerKey;
        if (action === 'left') this.keyLeft = lowerKey;
        if (action === 'right') this.keyRight = lowerKey;
    }

	handleKeyDownOnCanvas(event: KeyboardEvent) {
        const k = event.key.toLowerCase();
        if (k === this.keyRight ) { event.preventDefault(); this.right = true; }
        if (k === this.keyLeft ) { event.preventDefault(); this.left = true; }
        if (k === this.keyUp ) { event.preventDefault(); this.up = true; }
        if (k === this.keyDown ) { event.preventDefault(); this.down = true; }
    }

	handleKeyUpOnCanvas(event: KeyboardEvent) {
        const k = event.key.toLowerCase();
        if (k === this.keyRight ) { event.preventDefault(); this.right = false; }
        if (k === this.keyLeft ) { event.preventDefault(); this.left = false; }
        if (k === this.keyUp ) { event.preventDefault(); this.up = false; }
        if (k === this.keyDown ) { event.preventDefault(); this.down = false; }
    }

	getMoveVector(_position: Vector2D) {
		let vx = 0;
		let vy = 0;

		if (this.up) {
			vy -= 1;
		}
		if (this.down) {
			vy += 1;
		}
		if (this.left) {
			vx -= 1;
		}
		if (this.right) {
			vx += 1;
		}
		const direction = new Vector2D(vx, vy).normalize();
		return direction.multiplyBy(5);
	}
}
