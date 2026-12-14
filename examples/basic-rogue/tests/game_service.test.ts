import { describe, expect, it } from 'vitest';
import { createInitialGameState, transitionGame } from '../src/application/game_service.js';
import type { GameState, GameAction } from '../src/domain/types.js';

function act(state: GameState, action: GameAction): GameState {
	return transitionGame(state, action).state;
}

describe('transitionGame', () => {
	it('defeats the goblin and collects its loot', () => {
		const initialState = createInitialGameState();
		const defeatedState = Array.from({ length: 5 }).reduce(
			(state: GameState) => act(state, { type: 'move', direction: 'east' }),
			initialState,
		);
		const lootTileState = act(defeatedState, { type: 'move', direction: 'east' });
		const collectedState = act(lootTileState, { type: 'pickup' });

		expect(defeatedState.monster.alive).toBe(false);
		expect(defeatedState.player.xp).toBe(10);
		expect(collectedState.groundLoot).toHaveLength(0);
		expect(collectedState.player.inventory.map(item => item.id)).toEqual([
			'healing-potion',
			'iron-sword',
			'iron-armor',
		]);
	});

	it('blocks movement into walls', () => {
		const state = createInitialGameState();
		// Player starts at x=3, move west twice to reach x=1, then west again hits wall at x=0
		const moved1 = act(state, { type: 'move', direction: 'west' });
		const moved2 = act(moved1, { type: 'move', direction: 'west' });
		const result = transitionGame(moved2, { type: 'move', direction: 'west' });
		expect(result.messages).toContain('A wall blocks the way.');
		expect(result.state.player.position).toEqual(moved2.player.position);
	});

	it('increments turn on wait', () => {
		const state = createInitialGameState();
		const result = transitionGame(state, { type: 'wait' });
		expect(result.state.turn).toBe(1);
	});

	it('prevents actions when dead', () => {
		const state = createInitialGameState();
		const deadState: GameState = {
			...state,
			player: { ...state.player, alive: false },
		};
		const result = transitionGame(deadState, { type: 'wait' });
		expect(result.messages).toContain('You cannot act while dead.');
	});
});