import {describe, expect, it} from 'vitest';

import {createStateStore} from '@/addons/game_state/game_state.js';

interface GameState {
	readonly turn: number;
	readonly player: {
		readonly hp: number;
		readonly inventory: readonly string[];
	};
}

const initialState: GameState = {
	turn: 1,
	player: {hp: 10, inventory: ['potion']},
};

describe('game state store', () => {
	it('publishes the previous state and changed fields when state changes', () => {
		const store = createStateStore(initialState);
		const nextState: GameState = {
			turn: 2,
			player: {hp: 8, inventory: []},
		};
		const changes: unknown[] = [];

		store.subscribe(change => changes.push(change));
		store.setState(nextState);

		expect(store.getState()).toBe(nextState);
		expect(store.getPreviousState()).toBe(initialState);
		expect(changes).toEqual([{
			previousState: initialState,
			state: nextState,
			patch: [
				{path: ['turn'], previousValue: 1, nextValue: 2},
				{path: ['player', 'hp'], previousValue: 10, nextValue: 8},
				{
					path: ['player', 'inventory'],
					previousValue: ['potion'],
					nextValue: [],
				},
			],
		}]);
	});

	it('keeps only the immediately previous state and supports unsubscribe', () => {
		const store = createStateStore(initialState);
		const nextState: GameState = {...initialState, turn: 2};
		const finalState: GameState = {...nextState, turn: 3};
		const changes: unknown[] = [];
		const unsubscribe = store.subscribe(change => changes.push(change));

		store.setState(nextState);
		unsubscribe();
		store.setState(finalState);

		expect(store.getState()).toBe(finalState);
		expect(store.getPreviousState()).toBe(nextState);
		expect(changes).toHaveLength(1);
	});

	it('does not publish a patch for an unchanged state', () => {
		const store = createStateStore(initialState);
		const equivalentState: GameState = {
			turn: 1,
			player: {hp: 10, inventory: initialState.player.inventory},
		};
		const changes: unknown[] = [];

		store.subscribe(change => changes.push(change));
		store.setState(equivalentState);

		expect(store.getState()).toBe(equivalentState);
		expect(store.getPreviousState()).toBeUndefined();
		expect(changes).toEqual([]);
	});
});
