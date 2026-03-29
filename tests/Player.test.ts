import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Player } from '../common/fr/univlille/jsae/Player.ts';

describe('Player - Système d\'évolution visuelle', () => {
    it('devrait garder le sprite de base si le joueur a 1 ou 2 HP', () => {
        const ilyes = new Player('id1', 'toxie2', 0, 0, 50, 50, 'Ilyes');
        
        ilyes.hp = 2;
        ilyes.updateEvolutionSprite();
        
        assert.strictEqual(ilyes.sprite_name, 'toxie2');
    });

    it('devrait passer en _evo2 si le joueur a 3 HP', () => {
        const ilyes = new Player('id1', 'toxie', 0, 0, 50, 50, 'Ilyes');
        
        ilyes.hp = 3;
        ilyes.updateEvolutionSprite();
        
        assert.strictEqual(ilyes.sprite_name, 'toxie_evo2');
    });

    it('devrait passer en _evo3 si le joueur a 4 HP', () => {
        const ilyes = new Player('id1', 'toxie3', 0, 0, 50, 50, 'Ilyes');
        
        ilyes.hp = 4;
        ilyes.updateEvolutionSprite();
        
        assert.strictEqual(ilyes.sprite_name, 'toxie3_evo3');
    });
});


