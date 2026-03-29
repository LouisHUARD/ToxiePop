import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HeartBonus } from '../server/bonuses/HeartBonus.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { GameLoop } from '../server/Game.ts';

describe('Bonus - HeartBonus (Coeur de soin)', () => {
    it('devrait soigner le joueur de +1 HP si il est blessé', () => {
        const joueur = new Player('id', 'toxie', 0, 0, 50, 50, 'Ilyes');
        joueur.hp = 2; 
        
        const coeur = new HeartBonus(100, 100);
        const vraiePartie = new GameLoop(); 
        
        const estRamasse = coeur.activate(joueur, vraiePartie); 

        assert.strictEqual(estRamasse, true); // Le bonus a bien été consommé
        assert.strictEqual(joueur.hp, 3);     // La vie est bien montée à 3
    });

    it('ne devrait PAS soigner le joueur si il a déjà 4 HP', () => {
        const joueur = new Player('id', 'toxie', 0, 0, 50, 50, 'Ilyes');
        joueur.hp = 4; // Vie au max
        
        const coeur = new HeartBonus(100, 100);
        const vraiePartie = new GameLoop(); 
        
        const estRamasse = coeur.activate(joueur, vraiePartie); 

        assert.strictEqual(estRamasse, false); 
        assert.strictEqual(joueur.hp, 4);      
    });
});