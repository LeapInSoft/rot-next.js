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
import {composeTransitions, createStateStore, type StateTransition} from './game_state';

interface CounterState {
	value: number;
}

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
	CounterState,
	Action,
	CounterEvent,
	SaveEffect,
	Failure
>;

const increment: CounterTransition = ({value}, action) => {
	if (action.type !== 'increment') {
		return {status: 'unhandled'};
	}
	if (action.amount <= 0) {
		return {status: 'failed', failure: 'amount-must-be-positive'};
	}

	const next = value + action.amount;
	return {
		status: 'applied',
		state: {value: next},
		events: [{type: 'counter-changed', value: next}],
		effects: [{type: 'save-counter', value: next}],
	};
};

const decrement: CounterTransition = ({value}, action) => {
	if (action.type !== 'decrement') {
		return {status: 'unhandled'};
	}

	const next = value - action.amount;
	return {
		status: 'applied',
		state: {value: next},
		events: [{type: 'counter-changed', value: next}],
		effects: [{type: 'save-counter', value: next}],
	};
};

// The store owns the current state; transitions compute the next state.
const store = createStateStore({value: 10});
store.subscribe(({patch}) => {
	// Each patch entry carries the field path, e.g. ['value'], plus its old and new values.
	const [{path, previousValue, nextValue}] = patch;
	console.log(`${path.join('.')}: ${previousValue} -> ${nextValue}`);
});

const dispatch = (action: Action) => {
	const result = composeTransitions(store.getState(), action, [increment, decrement]);

	if (result.status === 'applied') {
		// Commit the new state; publish events and execute effects in your app layer.
		store.setState(result.state);
		console.log(result.events, result.effects);
	} else if (result.status === 'failed') {
		// The composition retains the original state when a transition fails.
		console.error(result.failure);
	} else {
		// No transition handled this action; state is unchanged.
	}
};

dispatch({type: 'increment', amount: 2}); // logs "value: 10 -> 12"
dispatch({type: 'decrement', amount: 5}); // logs "value: 12 -> 7"
```

Handlers must not mutate their inputs. A failed result from the composition
contains the original state, even if a handler reports a failure. Events and
effects are data returned to the caller; `composeTransitions` does not publish
or execute them. The store is optional: use it when you want change
notification and field-level patches, or keep the state yourself and call
`composeTransitions` with it directly.
