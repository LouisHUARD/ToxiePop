import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MovementCalculator } from '../server/MovementCalculators/MovementCalculator.ts';
import { Player } from '../common/fr/univlille/jsae/Player.ts';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

describe('MovementCalculator, Limites du terrain', () => {
    it('devrait empêcher le joueur de sortir par la gauche de écran', () => {
        // Joueur placé au bord gauche
        const player = new Player('id1', 'toxie', 25, 100, 50, 50, 'Ilyes');
        
        // Il essaie d'aller encore plus à gauche
        const moveRequest = new Vector2D(-10, 0); 
        
        const canvas_width = 1280;
        const canvas_height = 720;

        const result = MovementCalculator.limitMovement(player, moveRequest, canvas_width, canvas_height);

        // Le mouvement X doit être mis à 0 pour bloquer le joueur
        assert.strictEqual(result.x, 0);
    });

    it('devrait autoriser un mouvement normal au milieu de écran', () => {
        const joueur = new Player('id2', 'toxie', 500, 300, 50, 50, 'Kalb el louz lover');
        const moveRequest = new Vector2D(10, 5); 
        
        const result = MovementCalculator.limitMovement(joueur, moveRequest, 1280, 720);

        // Le mouvement ne doit pas être bloqué
        assert.strictEqual(result.x, 10);
        assert.strictEqual(result.y, 5);
    });
});