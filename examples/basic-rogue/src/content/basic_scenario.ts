import type { Player, Monster } from '../domain/types.js';

interface Scenario {
	readonly room: { readonly width: number; readonly height: number };
	readonly player: Player;
	readonly monster: Monster;
}

export const basicScenario: Scenario = {
	room: { width: 11, height: 9 },
	player: {
		id: 'hero',
		name: 'Ada',
		position: { x: 3, y: 4 },
		hp: 20,
		maxHp: 20,
		attack: 3,
		xp: 0,
		alive: true,
		inventory: [],
		equipment: {
			weapon: { id: 'oak-sword', name: 'oak sword', type: 'weapon', attack: 1 },
			armor: { id: 'leather-armor', name: 'leather armor', type: 'armor', defense: 1 },
		},
	},
	monster: {
		id: 'goblin',
		name: 'Goblin',
		position: { x: 7, y: 4 },
		hp: 12,
		attack: 3,
		xpReward: 10,
		drops: [
			{ id: 'healing-potion', name: 'healing potion', type: 'potion', healing: 8 },
			{ id: 'iron-sword', name: 'iron sword', type: 'weapon', attack: 5 },
			{ id: 'iron-armor', name: 'iron armor', type: 'armor', defense: 2 },
		],
		alive: true,
	},
};