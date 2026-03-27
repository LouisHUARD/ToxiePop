import { Entity } from './Entity.ts';

export class Player extends Entity {
	id: string;
	hp: number;
	score: number;
	doubleShotUntil: number;

	username: string;

	baseSprite: string;

	readonly MAX_SPEED: number = 10;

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
		this.score = 0;
		this.doubleShotUntil = 0;
		this.username = username;
		this.baseSprite=sprite;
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
}
