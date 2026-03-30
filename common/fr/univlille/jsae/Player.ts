import { DefaultWeapon } from '../../../../server/Weapons/DefaultWeapon.ts';
import type { Weapon } from '../../../../server/Weapons/Weapon.ts';
import type { MovementInput } from '../MovementInputs/MovementInput.ts';
import { Bullet } from './Bullet.ts';
import { Entity } from './Entity.ts';

export class Player extends Entity {
	id: string;
	hp: number;
	maxHp: number;
	score: number;
	doubleShotUntil: number;

	username: string;

	weapon: Weapon = new DefaultWeapon();

	baseSprite: string;

	readonly MAX_SPEED: number = 10;

	moveInput: MovementInput | null = null;

	constructor(
		id: string,
		sprite: string,
		x: number,
		y: number,
		width: number,
		height: number,
		username: string
	) {
		super(x, y, width, height, sprite);
		this.id = id;
		this.hp = 1;
		this.maxHp = 4;
		this.score = 0;
		this.doubleShotUntil = 0;
		this.username = username;
		this.baseSprite = sprite;
	}

	updateEvolutionSprite() {
		if (this.hp <= 2) {
			this.sprite_name = this.baseSprite; // Normal (ex: 'toxie')
		} else if (this.hp === 3) {
			this.sprite_name = this.baseSprite + '_evo2'; // Évolution 2 (ex: 'toxie_evo2')
		} else if (this.hp >= 4) {
			this.sprite_name = this.baseSprite + '_evo3'; // Évolution 3 (ex: 'toxie_evo3')
		}
	}

	shoots(currentTime: number): Array<Bullet> {
		let bullets: Array<Bullet> = new Array<Bullet>();
		if (currentTime > this.weapon.lastTimeShot + this.weapon.shootingDelay) {
			this.weapon.lastTimeShot = currentTime;
			bullets = this.weapon.shoot(this);
		}
		return bullets;
	}

	reset() {
		this.x = 50;
		this.y = 50;
		this.hp = 1;
		this.score = 0;
		this.weapon.lastTimeShot = 0;
	}
	softReset() {
		this.x = 50;
		this.y = 50;
		this.hp = 1;
		this.weapon.lastTimeShot = 0;
	}
}
