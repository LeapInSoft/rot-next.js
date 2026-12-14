import { resolveDamage } from '../domain/combat.js';
import { createInitialGameState } from '../domain/game_state.js';
import { dropLoot, equipItem, pickupLoot, useItem } from '../domain/inventory.js';
import { basicScenario } from '../content/basic_scenario.js';
import type { Direction, GameAction, GameState, GameTransition, GridCoordinate } from '../domain/types.js';

export { createInitialGameState };

const directions: Record<Direction, GridCoordinate> = {
	north: { x: 0, y: -1 },
	south: { x: 0, y: 1 },
	east: { x: 1, y: 0 },
	west: { x: -1, y: 0 },
};

function advanceMonster(state: GameState): GameTransition {
	const { monster, player } = state;
	if (!monster.alive || !player.alive) {
		return { state, messages: [] };
	}

	const distance = Math.abs(monster.position.x - player.position.x)
		+ Math.abs(monster.position.y - player.position.y);
	if (distance === 1) {
		const combat = resolveDamage(
			player.hp,
			monster.attack - (player.equipment.armor?.defense ?? 0),
			1,
		);
		const updatedPlayer = {
			...player,
			hp: combat.remainingHp,
			alive: !combat.defeated,
		};
		return {
			state: { ...state, player: updatedPlayer },
			messages: [
				`${monster.name} hits ${player.name} for ${combat.damage} damage.`,
				...(combat.defeated ? [`${player.name} falls in battle.`] : []),
			],
		};
	}

	const deltaX = player.position.x - monster.position.x;
	const deltaY = player.position.y - monster.position.y;
	const step = Math.abs(deltaX) >= Math.abs(deltaY)
		? { x: Math.sign(deltaX), y: 0 }
		: { x: 0, y: Math.sign(deltaY) };
	return {
		state: {
			...state,
			monster: {
				...monster,
				position: {
					x: monster.position.x + step.x,
					y: monster.position.y + step.y,
				},
			},
		},
		messages: [`${monster.name} moves toward ${player.name}.`],
	};
}

function finishTurn(state: GameState, messages: readonly string[]): GameTransition {
	const monsterTurn = advanceMonster(state);
	return {
		state: { ...monsterTurn.state, turn: state.turn + 1 },
		messages: [...messages, ...monsterTurn.messages],
	};
}

function movePlayer(state: GameState, direction: Direction): GameTransition {
	const { player, monster } = state;
	const delta = directions[direction];
	const target: GridCoordinate = {
		x: player.position.x + delta.x,
		y: player.position.y + delta.y,
	};
	if (target.x === monster.position.x && target.y === monster.position.y && monster.alive) {
		const damage = player.attack + (player.equipment.weapon?.attack ?? 0);
		const combat = resolveDamage(monster.hp, damage);
		const updatedMonster = { ...monster, hp: combat.remainingHp, alive: !combat.defeated };
		const messages = [
			`${player.name} hits ${monster.name} for ${combat.damage} damage.`,
			...(combat.defeated
				? [`${monster.name} dies. ${player.name} gains ${monster.xpReward} XP.`]
				: []),
		];
		return finishTurn({
			...state,
			player: combat.defeated
				? { ...player, xp: player.xp + monster.xpReward }
				: player,
			monster: updatedMonster,
			groundLoot: combat.defeated
				? dropLoot(monster.position, monster.drops)
				: state.groundLoot,
		}, messages);
	}

	const { width, height } = basicScenario.room;
	const isWall = target.x === 0
		|| target.y === 0
		|| target.x + 1 === width
		|| target.y + 1 === height;
	if (isWall) {
		return { state, messages: ['A wall blocks the way.'] };
	}
	return finishTurn(
		{ ...state, player: { ...player, position: target } },
		[`${player.name} moves ${direction}.`],
	);
}

export function transitionGame(state: GameState, action: GameAction): GameTransition {
	if (!state.player.alive) {
		return { state, messages: ['You cannot act while dead.'] };
	}

	switch (action.type) {
		case 'move':
			return movePlayer(state, action.direction);
		case 'wait':
			return finishTurn(state, [`${state.player.name} waits.`]);
		case 'pickup': {
			const result = pickupLoot(state);
			return result.changed
				? finishTurn(result.state, result.messages)
				: { state, messages: result.messages };
		}
		case 'use': {
			const result = useItem(state, action.itemId);
			return result.changed
				? finishTurn(result.state, result.messages)
				: { state, messages: result.messages };
		}
		case 'equip': {
			const result = equipItem(state, action.itemId);
			return result.changed
				? finishTurn(result.state, result.messages)
				: { state, messages: result.messages };
		}
		default:
			return { state, messages: [] };
	}
}