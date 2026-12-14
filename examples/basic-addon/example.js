import {ComponentRegistry, EntityRegistry} from '../../lib/addons/entities/registry.js';
import {createStateStore} from '../../lib/addons/game_state/game_state.js';
import {TypedEventBus} from '../../lib/addons/pubsub/event_bus.js';
import {TextBuffer} from '../../lib/addons/text/text_buffer.js';
import {createInitialGameState, transitionGame} from './src/application/game_service.js';
import {createBrowserScene} from './src/adapters/browser_scene.js';

export function createBasicAddonScene({initialState = createInitialGameState()} = {}) {
	const stateStore = createStateStore(initialState);
	const entities = new EntityRegistry();
	const positions = new ComponentRegistry();
	const events = new TypedEventBus();
	const messages = new TextBuffer(3);
	const {player, monster} = initialState;
	const hero = {id: player.id, name: player.name};
	const goblin = {id: monster.id, name: monster.name};
	entities.add(hero);
	entities.add(goblin);

	const updatePositions = state => {
		positions.set({entityId: player.id, ...state.player.position});
		positions.set({entityId: monster.id, ...state.monster.position});
	};
	updatePositions(initialState);
	stateStore.subscribe(({state: nextState}) => {
		updatePositions(nextState);
	});

	const act = action => {
		const transition = transitionGame(stateStore.getState(), action);
		stateStore.setState(transition.state);
		transition.messages.forEach(message => events.emit({type: 'message', message}));
		events.emit({type: 'updated', state: stateStore.getState()});
	};

	return createBrowserScene({
		entities,
		positions,
		events,
		messages,
		stateStore,
		act,
	});
}

export const basicAddonScene = typeof document === 'undefined'
	? undefined
	: createBasicAddonScene();
