import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Vector2D } from '../common/fr/univlille/jsae/Vector2D.ts';

describe('Vector2D', () => {
    it('devrait additionner deux vecteurs correctement', () => {
        const v1 = new Vector2D(10, 5);
        const v2 = new Vector2D(-3, 2);
        const result = v1.add(v2);
        
        assert.strictEqual(result.x, 7);
        assert.strictEqual(result.y, 7);
    });

    it('devrait normaliser un vecteur', () => {
        const v = new Vector2D(0, 10);
        const result = v.normalize();
        
        // Si on va tout droit vers le bas à vitesse 10, la direction pure est juste (0, 1)
        assert.strictEqual(result.x, 0);
        assert.strictEqual(result.y, 1);
    });

    it('pas de crash si on normalise un vecteur nul', () => {
        const v = new Vector2D(0, 0);
        const result = v.normalize();
        
        assert.strictEqual(result.isNull(), true);
    });
});