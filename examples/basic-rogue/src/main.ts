import { Display } from 'rot-next.js';
import { ComponentRegistry, EntityRegistry } from 'rot-next.js/addons/entities/registry.js';
import { createStateStore } from 'rot-next.js/addons/game_state/game_state.js';
import { TypedEventBus } from 'rot-next.js/addons/pubsub/event_bus.js';
import { TextBuffer } from 'rot-next.js/addons/text/text_buffer.js';
import { createInitialGameState, transitionGame } from './application/game_service.js';
import { gameActionForKey } from './adapters/keyboard_controls.js';
import { createSceneRenderer } from './adapters/browser_scene.js';
import type { GameState, GameAction } from './domain/types.js';

interface MessageEvent {
	readonly type: 'message';
	readonly message: string;
}

interface UpdatedEvent {
	readonly type: 'updated';
	readonly state: GameState;
}

type GameEvent = MessageEvent | UpdatedEvent;

export function createBasicAddonScene({ initialState = createInitialGameState() } = {}) {
	const displayOptions = {
		width: 38,
		height: 17,
	};
	const stateStore = createStateStore<GameState>(initialState);
	const entities = new EntityRegistry<{ id: string; name: string }>();
	const positions = new ComponentRegistry<{ entityId: string; x: number; y: number }>();
	const events = new TypedEventBus<GameEvent>();
	const messages = new TextBuffer(3);
	const { player, monster } = initialState;
	const hero = { id: player.id, name: player.name };
	const goblin = { id: monster.id, name: monster.name };
	entities.add(hero);
	entities.add(goblin);

	const updatePositions = (state: GameState) => {
		positions.set({ entityId: player.id, ...state.player.position });
		positions.set({ entityId: monster.id, ...state.monster.position });
	};
	updatePositions(initialState);
	stateStore.subscribe(({ state: nextState }) => {
		updatePositions(nextState);
	});

	const act = (action: GameAction) => {
		const transition = transitionGame(stateStore.getState(), action);
		stateStore.setState(transition.state);
		transition.messages.forEach(message => events.emit({ type: 'message', message }));
		events.emit({ type: 'updated', state: stateStore.getState() });
	};

	const display = new Display(displayOptions);
	const container = display.getContainer() as unknown as HTMLElement;
	document.body.appendChild(container);

	const drawScene = createSceneRenderer(display, entities, positions, messages);
	events.subscribe('message', event => {
		if (event.type === 'message') {
			messages.append(event.message);
		}
	});
	events.subscribe('updated', event => {
		if (event.type === 'updated') {
			drawScene(event.state);
		}
	});

	const handleKeyDown = (event: KeyboardEvent) => {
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
			container.remove();
		},
	};
}

export const basicAddonScene = typeof document === 'undefined'
	? undefined
	: createBasicAddonScene();