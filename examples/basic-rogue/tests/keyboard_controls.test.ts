import { describe, expect, it } from 'vitest';
import { gameActionForKey } from '../src/adapters/keyboard_controls.js';
import type { GameItem } from '../src/domain/types.js';

describe('gameActionForKey', () => {
	it('maps arrow keys to move actions', () => {
		expect(gameActionForKey('ArrowUp', [])).toEqual({ type: 'move', direction: 'north' });
		expect(gameActionForKey('ArrowDown', [])).toEqual({ type: 'move', direction: 'south' });
		expect(gameActionForKey('ArrowLeft', [])).toEqual({ type: 'move', direction: 'west' });
		expect(gameActionForKey('ArrowRight', [])).toEqual({ type: 'move', direction: 'east' });
	});

	it('maps space to wait', () => {
		expect(gameActionForKey(' ', [])).toEqual({ type: 'wait' });
	});

	it('maps g/G to pickup', () => {
		expect(gameActionForKey('g', [])).toEqual({ type: 'pickup' });
		expect(gameActionForKey('G', [])).toEqual({ type: 'pickup' });
	});

	it('maps 1 to use potion', () => {
		const inventory: GameItem[] = [{ id: 'potion', name: 'potion', type: 'potion', healing: 5 }];
		expect(gameActionForKey('1', inventory)).toEqual({ type: 'use', itemId: 'potion' });
	});

	it('maps 2 to equip weapon', () => {
		const inventory: GameItem[] = [{ id: 'sword', name: 'sword', type: 'weapon', attack: 3 }];
		expect(gameActionForKey('2', inventory)).toEqual({ type: 'equip', itemId: 'sword' });
	});

	it('maps 3 to equip armor', () => {
		const inventory: GameItem[] = [{ id: 'armor', name: 'armor', type: 'armor', defense: 2 }];
		expect(gameActionForKey('3', inventory)).toEqual({ type: 'equip', itemId: 'armor' });
	});

	it('returns undefined for unmapped keys', () => {
		expect(gameActionForKey('x', [])).toBeUndefined();
	});

	it('returns undefined when no matching item in inventory', () => {
		expect(gameActionForKey('1', [])).toBeUndefined();
	});
});