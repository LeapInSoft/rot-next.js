import {ComponentRegistry, EntityRegistry} from '../../lib/addons/entities/registry.js';
import {createStateStore} from '../../lib/addons/game_state/game_state.js';
import {TypedEventBus} from '../../lib/addons/pubsub/event_bus.js';
import {TextBuffer} from '../../lib/addons/text/text_buffer.js';
import {createInitialGameState, transitionGame} from './src/application/game_service.js';
import {Display} from '../../../../lib/index.js';
import {gameActionForKey} from './src/adapters/keyboard_controls.js'
import { draw } from './src/adapters/browser_scene.js';



export function createBasicAddonScene({initialState = createInitialGameState()} = {}) {
	const displayOptions = {
		width: 38, 
		height: 17
	};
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

	const display = new Display(displayOptions);
	document.body.appendChild(display.getContainer());

	const drawScene = draw(display, entities, positions, messages);
	events.subscribe('message', event => {
		messages.append(event.message);
	});
	events.subscribe('updated', ({state}) => {
		drawScene(state);
	});

	const handleKeyDown = event => {
		// side-effect: translate keyboard input into a game action.
		const action = gameActionForKey(event.key, stateStore.getState().player.inventory);
		if (action) {
			event.preventDefault();
			act(action);
		}
	};
	document.addEventListener('keydown', handleKeyDown);

	messages.append('Find the goblin. Move with the arrow keys.');
	drawScene(stateStore.getState());

	return {
		display,
		entities,
		positions,
		events,
		messages,
		getState: () => stateStore.getState(),
		act,
		destroy() {
			document.removeEventListener('keydown', handleKeyDown);
			display.getContainer().remove();
		},
	};
}

export const basicAddonScene = typeof document === 'undefined'
	? undefined
	: createBasicAddonScene();
