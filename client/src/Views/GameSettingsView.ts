import { UIManager } from '../UIManager.ts';
import { KeyMovementManager } from '../MovementManager/KeyMovementManager.ts';
import { MouseMovementManager } from '../MovementManager/MouseMovementManager.ts';
import type { MovementManager } from '../MovementManager/MovementManager.ts';

export class GameSettingsView {
	rootElement: Element;
	#keyboard: KeyMovementManager;
	#mouse: MouseMovementManager;
	movementManager: MovementManager;

	shootKey: string = ' ';

	currentRebindAction: string | null = null;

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
		this.setUpKeybinds();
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
			UIManager.animateAndNavigate(event.currentTarget as HTMLElement, 'view-accueil');
		});
	}

	getMovementManager() {
		return this.movementManager;
	}

	setUpKeybinds() {
		const keybindBtns = this.rootElement.querySelectorAll('.keybind-btn');

		keybindBtns.forEach(btn => {
			btn.addEventListener('click', e => {
				keybindBtns.forEach(b => b.classList.remove('waiting'));
				const target = e.currentTarget as HTMLButtonElement;
				target.classList.add('waiting');
				target.innerText = '...';
				this.currentRebindAction = target.getAttribute('data-action');
			});
		});

		window.addEventListener('keydown', e => {
			if (this.currentRebindAction) {
				e.preventDefault();

				let displayKey = e.key.toUpperCase();
				if (e.key === ' ') displayKey = 'ESPACE';

				const activeBtn = this.rootElement.querySelector(
					`.keybind-btn[data-action="${this.currentRebindAction}"]`
				) as HTMLButtonElement;

				if (activeBtn) {
					activeBtn.innerText = displayKey;
					activeBtn.classList.remove('waiting');

					if (this.currentRebindAction === 'shoot') {
						// change la touche de tir
						this.shootKey = e.key;
					} else {
						this.#keyboard.setKey(this.currentRebindAction, e.key); // change une touche de mouvement
					}
					this.currentRebindAction = null;
				}
			}
		});
	}
}
