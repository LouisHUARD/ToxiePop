import { Player } from '../common/fr/univlille/jsae/Player.ts';

export class PlayerFactory {
    static createPlayer(id: string, username: string, sprite_received: string, diff: 'easy' | 'medium' | 'hard'): Player {
        let correct_spritesheet_name = 'perso0';
        let frames = 1;
        let speed = 10;

        switch (sprite_received) {
            case 'perso0':
                correct_spritesheet_name = 'toxie'; frames = 4; speed = 6; break;
            case 'perso1':
                correct_spritesheet_name = 'toxie2'; frames = 4; speed = 6; break;
            case 'perso2':
                correct_spritesheet_name = 'toxie3'; frames = 4; speed = 6; break;
        }

        let maxHp = 4;
        if (diff === 'easy') maxHp = 5;
        if (diff === 'hard') maxHp = 3;

        const player = new Player(id, correct_spritesheet_name, 50, 50, 100, 100, username);
        player.maxHp = maxHp;
        player.totalFrames = frames;
        player.animationSpeed = speed;

        return player;
    }
}