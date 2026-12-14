# Game state transitions

`game_state.ts` provides a generic state store and a helper for composing pure
game-state transitions. The store owns the current state and the immediately
previous snapshot. Transitions remain consumer-defined and side effects remain
the application's responsibility.

## State store

Create a store with an initial state, read its current or previous snapshot, and
subscribe to changes. `setState` publishes a change only when fields differ.
Each patch entry contains the changed field path and its previous and next
values. Plain objects are diffed recursively; arrays and other values are
treated as a single field. State updates should be immutable so the previous
snapshot remains intact.

```ts
import {createStateStore} from './game_state';

const store = createStateStore({player: {hp: 10}});
store.subscribe(({previousState, state, patch}) => {
	console.log(previousState, state, patch);
});
store.setState({player: {hp: 8}});
```

The store keeps only one previous snapshot. Unsubscribe by calling the function
returned from `subscribe`. `getPreviousState` returns `undefined` until the
first state change.

## Usage

Import `composeTransitions` and the `StateTransition` type, then define
handlers for the actions your game supports. Each handler returns one of:

- `applied`: the next state, plus events and effects for the caller to process.
- `unhandled`: this handler does not handle the action; try the next handler.
- `failed`: stop processing and return the failure without changing the state.

Pass handlers to `composeTransitions` in priority order. Each handler receives
the same original state and action. The first applied or failed decision ends
composition. If every handler declines, the result is `unhandled` and contains
the original state.

## Example

```ts
import {composeTransitions, type StateTransition} from './game_state';

type Action =
	| {type: 'increment'; amount: number}
	| {type: 'decrement'; amount: number};

interface CounterEvent {
	type: 'counter-changed';
	value: number;
}

interface SaveEffect {
	type: 'save-counter';
	value: number;
}

type Failure = 'amount-must-be-positive';

type CounterTransition = StateTransition<
	number,
	Action,
	CounterEvent,
	SaveEffect,
	Failure
>;

const increment: CounterTransition = (state, action) => {
	if (action.type !== 'increment') {
		return {status: 'unhandled'};
	}
	if (action.amount <= 0) {
		return {status: 'failed', failure: 'amount-must-be-positive'};
	}

	const value = state + action.amount;
	return {
		status: 'applied',
		state: value,
		events: [{type: 'counter-changed', value}],
		effects: [{type: 'save-counter', value}],
	};
};

const decrement: CounterTransition = (state, action) => {
	if (action.type !== 'decrement') {
		return {status: 'unhandled'};
	}

	const value = state - action.amount;
	return {
		status: 'applied',
		state: value,
		events: [{type: 'counter-changed', value}],
		effects: [{type: 'save-counter', value}],
	};
};

const result = composeTransitions(
	10,
	{type: 'increment', amount: 2},
	[increment, decrement],
);

if (result.status === 'applied') {
	// Use the new state and publish events; execute effects in your app layer.
	console.log(result.state, result.events, result.effects);
} else if (result.status === 'failed') {
	// The composition retains the original state when a transition fails.
	console.error(result.state, result.failure);
} else {
	// No transition handled this action; state is unchanged.
	console.log(result.state);
}
```

Handlers must not mutate their inputs. A failed result from the composition
contains the original state, even if a handler reports a failure. Events and
effects are data returned to the caller; `composeTransitions` does not publish
or execute them.
