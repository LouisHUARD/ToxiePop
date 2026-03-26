import { Vector2D } from './Vector2D.ts';

export class Entity {
	x: number;
	y: number;

	width: number;
	height: number;

	velocity: Vector2D;

	sprite_name: string;
	currentFrame: number; // L'image actuelle (de 0 à totalFrames-1)
    totalFrames: number;   // Le nombre total d'images dans l'animation
	animationCounter: number; // Chrono interne pour faire avancer l'animation
    animationSpeed: number;  // Combien de frames de jeu on attend avant de changer d'image


	constructor(
		x: number,
		y: number,
		width: number,
		height: number,
		sprite_name: string
	) {
		this.x = x;
		this.y = y;
		this.width = width;
		this.height = height;
		this.velocity = new Vector2D(0, 0);
		this.sprite_name = sprite_name;
		this.currentFrame = 0;
        this.totalFrames = 1; // Par défaut, 1 seule frame (pas d'animation)
		this.animationCounter = 0;
		this.animationSpeed = 5; // Par défaut, on change d'image toutes les 5 frames de jeu

	}

	move() {
		this.x += this.velocity.x;
		this.y += this.velocity.y;
		this.velocity.x = 0;
		this.velocity.y = 0;
	}

	setVelocity(velocity: Vector2D) {
		this.velocity = velocity;
	}

	collidesWith(other: Entity) {
		const topLeftX1 = this.x - this.width / 2;
		const topLeftY1 = this.y - this.height / 2;
		const topLeftX2 = other.x - other.width / 2;
		const topLeftY2 = other.y - other.height / 2;

		return (
			topLeftX1 < topLeftX2 + other.width &&
			topLeftX1 + this.width > topLeftX2 &&
			topLeftY1 < topLeftY2 + other.height &&
			topLeftY1 + this.height > topLeftY2
		);
	}
}
