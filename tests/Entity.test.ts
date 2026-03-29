import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Entity } from '../common/fr/univlille/jsae/Entity.ts';

describe('Logique de Collision', () => {
    it('collision quand deux entités se superposent', () => {
        const player = new Entity(100, 100, 50, 50, 'toxie');
        const mouche = new Entity(120, 110, 50, 50, 'mouche'); 
        
        assert.strictEqual(player.collidesWith(mouche), true);
    });

    it('pas de collision si elles sont loin', () => {
        const player = new Entity(100, 100, 50, 50, 'toxie');
        const sniper = new Entity(500, 500, 70, 70, 'mechantsniper'); 
        
        assert.strictEqual(player.collidesWith(sniper), false);
    });

    it('devrait détecter une collision si elles se frôlent juste sur les bords', () => {
        // Le joueur est en x=100, largeur 50 
        const player = new Entity(100, 100, 50, 50, 'toxie');
        // Le bonus est en x=140, largeur 40 
        const bonus = new Entity(140, 100, 40, 40, 'heart'); 
        
        assert.strictEqual(player.collidesWith(bonus), true);
    });
});