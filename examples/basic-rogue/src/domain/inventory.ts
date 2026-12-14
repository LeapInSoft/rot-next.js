import type { GameState, GridCoordinate, GameItem, InventoryResult } from './types.js';

export function dropLoot(position: GridCoordinate, loot: readonly GameItem[]): ReadonlyArray<{ item: GameItem; position: GridCoordinate }> {
	return loot.map(item => ({ item, position }));
}

export function pickupLoot(state: GameState): InventoryResult {
	const { player, groundLoot } = state;
	const pickedUp = groundLoot.filter(({ position }) =>
		position.x === player.position.x && position.y === player.position.y,
	);
	if (pickedUp.length === 0) {
		return { state, messages: ['There is nothing here to pick up.'], changed: false };
	}

	const pickedUpIds = new Set(pickedUp.map(({ item }) => item.id));
	const names = pickedUp.map(({ item }) => item.name).join(', ');
	return {
		state: {
			...state,
			player: { ...player, inventory: [...player.inventory, ...pickedUp.map(({ item }) => item)] },
			groundLoot: groundLoot.filter(({ item }) => !pickedUpIds.has(item.id)),
		},
		messages: [`${player.name} picks up ${names}.`],
		changed: true,
	};
}

export function useItem(state: GameState, itemId: string): InventoryResult {
	const { player } = state;
	const item = player.inventory.find(candidate => candidate.id === itemId);
	if (!item || item.type !== 'potion') {
		return { state, messages: ['That item cannot be used.'], changed: false };
	}

	const hp = Math.min(player.maxHp, player.hp + item.healing);
	return {
		state: {
			...state,
			player: {
				...player,
				hp,
				inventory: player.inventory.filter(candidate => candidate.id !== itemId),
			},
		},
		messages: [`${player.name} uses ${item.name} and recovers ${hp - player.hp} HP.`],
		changed: true,
	};
}

export function equipItem(state: GameState, itemId: string): InventoryResult {
	const { player } = state;
	const item = player.inventory.find(candidate => candidate.id === itemId);
	if (!item || item.type === 'potion') {
		return { state, messages: ['That item cannot be equipped.'], changed: false };
	}

	const slot = item.type;
	const previousItem = player.equipment[slot];
	const inventory = player.inventory.filter(candidate => candidate.id !== itemId);
	return {
		state: {
			...state,
			player: {
				...player,
				inventory: previousItem ? [...inventory, previousItem] : inventory,
				equipment: { ...player.equipment, [slot]: item },
			},
		},
		messages: [`${player.name} equips ${item.name}.`],
		changed: true,
	};
}