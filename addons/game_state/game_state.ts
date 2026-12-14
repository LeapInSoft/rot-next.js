/**
 * @fileoverview State storage and ordered composition for consumer-defined game transitions.
 */

/** A transition decision that either applies, declines, or fails. */
export type StateTransitionDecision<State, Event, Effect, Failure> =
	| AppliedStateTransition<State, Event, Effect>
	| UnhandledStateTransition
	| FailedStateTransition<Failure>;

/** A transition that explicitly replaces state and returns events and effects. */
export interface AppliedStateTransition<State, Event, Effect> {
	readonly status: 'applied';
	readonly state: State;
	readonly events: readonly Event[];
	readonly effects: readonly Effect[];
}

/** A transition that declines to handle an action. */
export interface UnhandledStateTransition {
	readonly status: 'unhandled';
}

/** A terminal transition failure without replacement state. */
export interface FailedStateTransition<Failure> {
	readonly status: 'failed';
	readonly failure: Failure;
}

/**
 * A pure handler over consumer-owned state and action types. Implementations
 * must not mutate either input.
 */
export type StateTransition<State, Action, Event, Effect, Failure> = (
		state: State,
		action: Action,
	) => StateTransitionDecision<State, Event, Effect, Failure>;

/** A changed field, with its path and values before and after the change. */
export interface StatePatch {
	readonly path: readonly string[];
	readonly previousValue: unknown;
	readonly nextValue: unknown;
}

/** A committed state change and the immediately preceding state snapshot. */
export interface StateChange<State> {
	readonly previousState: State;
	readonly state: State;
	readonly patch: readonly StatePatch[];
}

/** A listener notified after the store commits a changed state. */
export type StateChangeListener<State> = (change: StateChange<State>) => void;

/** A state owner that keeps the current and immediately previous snapshots. */
export interface StateStore<State> {
	getState(): State;
	getPreviousState(): State | undefined;
	setState(nextState: State): void;
	subscribe(listener: StateChangeListener<State>): () => void;
}

/** The outcome of composing transitions, including unchanged state on decline or failure. */
export type StateCompositionResult<State, Event, Effect, Failure> =
	| AppliedStateTransition<State, Event, Effect>
	| UnhandledStateComposition<State>
	| FailedStateComposition<State, Failure>;

/** The composition had no transition that handled the action. */
export interface UnhandledStateComposition<State> {
	readonly status: 'unhandled';
	readonly state: State;
}

/** A transition failed; the original state is retained. */
export interface FailedStateComposition<State, Failure> {
	readonly status: 'failed';
	readonly state: State;
	readonly failure: Failure;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		return false;
	}
	const prototype = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
}

function getStatePatch(
	previousValue: unknown,
	nextValue: unknown,
	path: readonly string[] = [],
): StatePatch[] {
	if (Object.is(previousValue, nextValue)) {
		return [];
	}
	if (!isPlainObject(previousValue) || !isPlainObject(nextValue)) {
		return [{path, previousValue, nextValue}];
	}

	const keys = new Set([...Object.keys(previousValue), ...Object.keys(nextValue)]);
	const patch: StatePatch[] = [];
	for (const key of keys) {
		const previousHasKey = Object.prototype.hasOwnProperty.call(previousValue, key);
		const nextHasKey = Object.prototype.hasOwnProperty.call(nextValue, key);
		const fieldPatch = previousHasKey && nextHasKey
			? getStatePatch(previousValue[key], nextValue[key], [...path, key])
			: [{
				path: [...path, key],
				previousValue: previousValue[key],
				nextValue: nextValue[key],
			}];
		// side-effect: collect field changes in deterministic key order.
		patch.push(...fieldPatch);
	}
	return patch;
}

/**
 * Creates a state owner that publishes field-level patches for immutable updates.
 * Plain objects are diffed recursively; arrays and other values are treated as fields.
 */
export function createStateStore<State>(initialState: State): StateStore<State> {
	let state = initialState;
	let previousState: State | undefined;
	const listeners = new Set<StateChangeListener<State>>();

	return {
		getState: () => state,
		getPreviousState: () => previousState,
		setState(nextState) {
			const patch = getStatePatch(state, nextState);
			if (patch.length === 0) {
				state = nextState;
				return;
			}

			previousState = state;
			state = nextState;
			const change = {previousState, state, patch};
			// side-effect: notify subscribers after committing the state change.
			for (const listener of listeners) {
				listener(change);
			}
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	};
}

/**
 * Runs transitions in order. Each receives the same state and action; the first
 * applied or failed result is terminal. Returned effects are never executed.
 */
export function composeTransitions<State, Action, Event, Effect, Failure>(
	state: State,
	action: Action,
	transitions: readonly StateTransition<State, Action, Event, Effect, Failure>[],
): StateCompositionResult<State, Event, Effect, Failure> {
	for (const transition of transitions) {
		const decision = transition(state, action);
		if (decision.status === 'applied') {
			return decision;
		}
		if (decision.status === 'failed') {
			return {status: 'failed', state, failure: decision.failure};
		}
	}
	return {status: 'unhandled', state};
}
