import { animateAndNavigate } from '../main.ts';
import { KeyMovementManager } from '../MovementManager/KeyMovementManager.ts';
import { MouseMovementManager } from '../MovementManager/MouseMovementManager.ts';
import type { MovementManager } from '../MovementManager/MovementManager.ts';

export class GameSettingsView {
	rootElement: Element;
	#keyboard: KeyMovementManager;
	#mouse: MouseMovementManager;
	movementManager: MovementManager;

	constructor(
		element: Element,
		keyboardManager: KeyMovementManager,
		mouseManager: MouseMovementManager
	) {
		this.rootElement = element;
		this.#keyboard = keyboardManager;
		this.#mouse = mouseManager;
		this.movementManager = keyboardManager;
		this.setUpButtons();
	}

	setUpButtons() {
		const mouseChoice = this.rootElement.querySelector('.mouseChoice')!;
		const keyboardChoice = this.rootElement.querySelector('.keyboardChoice')!;
		const saveChoice = this.rootElement.querySelector('.saveButton')!;
		mouseChoice.addEventListener('click', event => {
			event.preventDefault();
			this.movementManager = this.#mouse;

			mouseChoice.classList.add('selected');
			keyboardChoice.classList.remove('selected');
		});

		keyboardChoice.addEventListener('click', event => {
			event.preventDefault();
			this.movementManager = this.#keyboard;

			keyboardChoice.classList.add('selected');
			mouseChoice.classList.remove('selected');
		});
		saveChoice.addEventListener('click', event => {
			event.preventDefault();
			animateAndNavigate(event.currentTarget as HTMLElement, 'view-accueil');
		});
	}

	getMovementManager() {
		return this.movementManager;
	}
}
