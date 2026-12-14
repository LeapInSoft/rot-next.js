import {Display} from '../../../../lib/index.js';
import {gameActionForKey} from './keyboard_controls.js';

const displayOptions = {width: 38, height: 17};
const mapOptions = {width: 11, height: 9, top: 1};

export function createBrowserScene({entities, positions, events, messages, stateStore, act}) {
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

function draw(display, entities, positions, messages) {
	return state => {
		for (let x = 0; x < mapOptions.width; x++) {
			for (let y = 0; y < mapOptions.height; y++) {
				// side-effect: draw the room into the display.
				const isBorder = x === 0
					|| y === 0
					|| x + 1 === mapOptions.width
					|| y + 1 === mapOptions.height;
				const screenY = y + mapOptions.top;
				isBorder
					? display.draw(x, screenY, '#', 'gray')
					: display.draw(x, screenY, '.', '#666');
			}
		}

		state.groundLoot.forEach(({position}) => {
			display.draw(position.x, position.y + mapOptions.top, '!', 'chartreuse');
		});

		const {player, monster} = state;
		const hero = entities.get(player.id);
		const goblin = entities.get(monster.id);
		if (!hero || !goblin) {
			throw new Error('The player and monster must be registered before drawing the scene');
		}

		const playerPosition = positions.get(player.id);
		const monsterPosition = positions.get(monster.id);
		if (playerPosition && player.alive) {
			display.draw(playerPosition.x, playerPosition.y + mapOptions.top, '@', 'goldenrod');
		}
		if (monsterPosition && monster.alive) {
			display.draw(monsterPosition.x, monsterPosition.y + mapOptions.top, 'g', 'orangered');
		}

		display.drawText(13, 1, '**THE GOBLIN CAVE**');
		display.drawText(13, 3, `${hero.name}  HP ${player.hp}/${player.maxHp}`);
		display.drawText(13, 4, `XP ${player.xp}   Turns ${state.turn}`);
		display.drawText(13, 6, `Weapon: ${player.equipment.weapon?.name ?? 'none'}`);
		display.drawText(13, 7, `Armor:  ${player.equipment.armor?.name ?? 'none'}`);
		display.drawText(13, 9, `${goblin.name}: ${monster.alive ? `${monster.hp} HP` : 'defeated'}`);
		display.drawText(13, 11, 'Items:');
		const inventory = player.inventory.length
			? player.inventory.map(({name}) => name).join(', ')
			: '(empty)';
		display.drawText(13, 12, inventory);
		display.drawText(0, 12, 'Messages:');
		messages.getLines().forEach((message, index) => {
			display.drawText(0, 13 + index, message);
		});
	};
}
