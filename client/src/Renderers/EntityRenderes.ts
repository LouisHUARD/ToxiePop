import type { Entity } from '../../../common/fr/univlille/jsae/Entity.ts';
import type { Player } from '../../../common/fr/univlille/jsae/Player.ts';
import type { Monster } from '../../../server/Monsters/Monster.ts';
import { AssetManager } from '../AssetManager.ts';

export class EntityRenderer {
	context: CanvasRenderingContext2D;

	constructor(context: CanvasRenderingContext2D) {
		this.context = context;
	}

	renderEntity(entity: Entity) {
		const spritesheet = AssetManager.getImage(entity.sprite_name);

		// On considère que les coordonnées d'une entité correspondent à son centre, donc on calcule les coordonnées du coin supérieur gauche pour le dessin
		const topLeftX = entity.x - entity.width / 2;
		const topLeftY = entity.y - entity.height / 2;

		//Si l'image n'est pas chargée
		/*
		if (!spritesheet) {
			this.drawHitBox(entity);
			return;
		}
		*/
		// on recupère le nombre de frames et la frame actuelle de l'entité
		const frames = entity.totalFrames || 1;
		const current = entity.currentFrame || 0;

		if (frames === 1) {
			// Dessin classique
			this.context.drawImage(
				spritesheet,
				topLeftX,
				topLeftY,
				entity.width,
				entity.height
			);
		} else {
			// Dessin de l'animation
			const frameWidth = spritesheet.width / frames;
			const frameHeight = spritesheet.height;
			const srcX = current * frameWidth;

			this.context.drawImage(
				spritesheet,
				srcX,
				0,
				frameWidth,
				frameHeight,
				topLeftX,
				topLeftY,
				entity.width,
				entity.height
			);
		}

		if ((entity as Player).username != undefined) {
			const player = entity as Player;
			this.drawName(player);
		} else if ((entity as Monster).MAXHP != undefined) {
			const monster = entity as Monster;
			this.drawHPBar(monster);
		}

		//this.drawHitBox(entity);
	}
/*
	drawHitBox(entity: Entity) {
		const topLeftX = entity.x - entity.width / 2;
		const topLeftY = entity.y - entity.height / 2;

		this.context.strokeRect(topLeftX, topLeftY, entity.width, entity.height);
	}
*/
	drawName(player: Player) {
		const x = player.x;
		const y = player.y - player.height / 2 - 10;

		this.context.textAlign = 'center';
		this.context.textBaseline = 'middle';

		this.context.fillText(player.username, x, y, player.width);
	}

	drawHPBar(monster: Monster) {
		const topLeftX = monster.x - monster.width / 2;
		const topLeftY = monster.y - monster.height / 2;

		this.context.strokeStyle = 'black';
		this.context.lineWidth = 2;

		const barHeight = 20;
		const maxWidth = monster.width;
		this.context.fillStyle = 'red';
		this.context.fillRect(topLeftX, topLeftY, maxWidth, barHeight);

		const hpWidht = maxWidth * (monster.hp / monster.MAXHP);

		this.context.fillStyle = 'green';
		this.context.fillRect(topLeftX, topLeftY, hpWidht, barHeight);

		this.context.fillStyle = 'black';
		this.context.lineWidth = 1;
	}
}
