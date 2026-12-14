import { describe, expect, it } from 'vitest';
import { dropLoot, pickupLoot, useItem, equipItem } from '../src/domain/inventory.js';
import { createInitialGameState } from '../src/domain/game_state.js';
import type { GameState, GridCoordinate, GameItem } from '../src/domain/types.js';

describe('dropLoot', () => {
	it('pairs each item with the position', () => {
		const pos: GridCoordinate = { x: 5, y: 3 };
		const items: GameItem[] = [
			{ id: 'a', name: 'A', type: 'potion', healing: 5 },
			{ id: 'b', name: 'B', type: 'weapon', attack: 3 },
		];
		const result = dropLoot(pos, items);
		expect(result).toHaveLength(2);
		expect(result[0]).toEqual({ item: items[0], position: pos });
		expect(result[1]).toEqual({ item: items[1], position: pos });
	});
});

describe('pickupLoot', () => {
	it('returns unchanged state when nothing to pick up', () => {
		const state = createInitialGameState();
		const result = pickupLoot(state);
		expect(result.changed).toBe(false);
		expect(result.messages).toContain('There is nothing here to pick up.');
	});

	it('picks up loot at player position', () => {
		const state = createInitialGameState();
		const lootPos = state.player.position;
		const withLoot: GameState = {
			...state,
			groundLoot: [{ item: { id: 'potion', name: 'potion', type: 'potion', healing: 5 }, position: lootPos }],
		};
		const result = pickupLoot(withLoot);
		expect(result.changed).toBe(true);
		expect(result.state.player.inventory).toHaveLength(1);
		expect(result.state.groundLoot).toHaveLength(0);
	});
});

describe('useItem', () => {
	it('heals the player and removes the potion', () => {
		const state = createInitialGameState();
		const withPotion: GameState = {
			...state,
			player: {
				...state.player,
				hp: 10,
				inventory: [{ id: 'potion', name: 'potion', type: 'potion', healing: 5 }],
			},
		};
		const result = useItem(withPotion, 'potion');
		expect(result.changed).toBe(true);
		expect(result.state.player.hp).toBe(15);
		expect(result.state.player.inventory).toHaveLength(0);
	});

	it('does not exceed maxHp', () => {
		const state = createInitialGameState();
		const withPotion: GameState = {
			...state,
			player: {
				...state.player,
				hp: 18,
				inventory: [{ id: 'potion', name: 'potion', type: 'potion', healing: 5 }],
			},
		};
		const result = useItem(withPotion, 'potion');
		expect(result.state.player.hp).toBe(20);
	});

	it('returns unchanged for non-potion items', () => {
		const state = createInitialGameState();
		const withSword: GameState = {
			...state,
			player: {
				...state.player,
				inventory: [{ id: 'sword', name: 'sword', type: 'weapon', attack: 3 }],
			},
		};
		const result = useItem(withSword, 'sword');
		expect(result.changed).toBe(false);
	});
});

describe('equipItem', () => {
	it('equips a weapon and swaps previous to inventory', () => {
		const state = createInitialGameState();
		const withSword: GameState = {
			...state,
			player: {
				...state.player,
				inventory: [{ id: 'iron-sword', name: 'iron sword', type: 'weapon', attack: 5 }],
			},
		};
		const result = equipItem(withSword, 'iron-sword');
		expect(result.changed).toBe(true);
		expect(result.state.player.equipment.weapon?.id).toBe('iron-sword');
		expect(result.state.player.inventory.map(i => i.id)).toContain('oak-sword');
	});

	it('returns unchanged for potions', () => {
		const state = createInitialGameState();
		const withPotion: GameState = {
			...state,
			player: {
				...state.player,
				inventory: [{ id: 'potion', name: 'potion', type: 'potion', healing: 5 }],
			},
		};
		const result = equipItem(withPotion, 'potion');
		expect(result.changed).toBe(false);
	});
});