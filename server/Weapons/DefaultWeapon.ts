import { Bullet } from '../../common/fr/univlille/jsae/Bullet.ts';
import type { Player } from '../../common/fr/univlille/jsae/Player.ts';
import { Vector2D } from '../../common/fr/univlille/jsae/Vector2D.ts';
import { Weapon } from './Weapon.ts';

export class DefaultWeapon extends Weapon {
	constructor() {
		super(-1, 0);
	}

	shoot(owner: Player): Array<Bullet> {
		const bullets = new Array<Bullet>();
		switch (owner.hp) {
			case 1:
			case 2:
				return this.shootLevel1(owner);
			case 3:
				return this.shootLevel2(owner);
			case 4:
				return this.shootLevel3(owner);
			case 5:
				return this.shootLevel3(owner);
			default:
				return bullets;
		}
	}

	createPlayerBullet(
		player: Player,
		offsetY: number,
		vitesseX: number,
		vitesseY: number
	) {
		const startX = player.x + 30;
		const startY = player.y + offsetY;

		const bullet = new Bullet(
			startX,
			startY,
			new Vector2D(vitesseX, vitesseY),
			player.id
		);

		return bullet;
	}

	shootLevel1(player: Player) {
		const bulletList = new Array<Bullet>();
		bulletList.push(this.createPlayerBullet(player, 0, 7, 0));
		return bulletList;
	}

	shootLevel2(player: Player) {
		const bulletList = new Array<Bullet>();

		bulletList.push(...this.shootLevel1(player));

		// Diagonale Haut
		bulletList.push(this.createPlayerBullet(player, -10, 7, -3));

		// Diagonale Bas
		bulletList.push(this.createPlayerBullet(player, 10, 7, 3));

		return bulletList;
	}

	shootLevel3(player: Player) {
		const bulletList = new Array<Bullet>();

		// Doubles tout droit
		bulletList.push(this.createPlayerBullet(player, -10, 7, 0));
		bulletList.push(this.createPlayerBullet(player, 10, 7, 0));

		// Doubles Diagonale Haut
		bulletList.push(this.createPlayerBullet(player, -20, 7, -3));
		bulletList.push(this.createPlayerBullet(player, 0, 7, -3));

		// Doubles Diagonale Bas
		bulletList.push(this.createPlayerBullet(player, 0, 7, 3));
		bulletList.push(this.createPlayerBullet(player, 20, 7, 3));

		return bulletList;
	}
}
