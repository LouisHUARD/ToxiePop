import { Bullet } from '../../common/fr/univlille/jsae/Bullet.ts';
import type { Player } from '../../common/fr/univlille/jsae/Player.ts';

export class Weapon {
	shootingDelay: number;
	ammoCount: number;

	lastTimeShot: number = 0;

	constructor(ammoCount: number, shootingDelay: number) {
		this.ammoCount = ammoCount;
		this.shootingDelay = shootingDelay;
	}

	shoot(_owner: Player): Array<Bullet> {
		const bullets: Array<Bullet> = new Array<Bullet>();
		return bullets;
	}
}
