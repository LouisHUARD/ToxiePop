import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DefaultWeapon } from '../server/Weapons/DefaultWeapon.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';

describe('DefaultWeapon - Puissance de tir', () => {
    it('devrait tirer 1 seule balle si le joueur a 1 ou 2 HP', () => {
        const joueur = new Player('id', 'toxie', 0, 0, 50, 50, 'Testeur');
        joueur.hp = 2;
        
        const arme = new DefaultWeapon();
        const balles = arme.shoot(joueur);

        assert.strictEqual(balles.length, 1);
    });

    it('devrait tirer 3 balles en éventail si le joueur a 3 HP', () => {
        const joueur = new Player('id', 'toxie', 0, 0, 50, 50, 'Testeur');
        joueur.hp = 3;
        
        const arme = new DefaultWeapon();
        const balles = arme.shoot(joueur);

        assert.strictEqual(balles.length, 3);
    });

    it('devrait tirer 6 balles si le joueur a le 4 HP', () => {
        const joueur = new Player('id', 'toxie', 0, 0, 50, 50, 'Testeur');
        joueur.hp = 4;
        
        const arme = new DefaultWeapon();
        const balles = arme.shoot(joueur);

        assert.strictEqual(balles.length, 6);
    });
});