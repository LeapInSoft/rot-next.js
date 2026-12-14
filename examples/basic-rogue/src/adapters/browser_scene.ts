import type { Display } from 'rot-next.js';
import type { EntityRegistry, ComponentRegistry } from 'rot-next.js/addons/entities/registry.js';
import type { TextBuffer } from 'rot-next.js/addons/text/text_buffer.js';
import type { GameState } from '../domain/types.js';

interface IdentifiedEntity {
	readonly id: string;
	readonly name: string;
}

interface PositionComponent {
	readonly entityId: string;
	readonly x: number;
	readonly y: number;
}

const mapOptions = { width: 11, height: 9, top: 1 } as const;

const panel = { x: 13, titleY: 1, nameY: 3, statsY: 4, weaponY: 6, armorY: 7, monsterY: 9, itemsY: 11, inventoryY: 12 };

export function createSceneRenderer(
	display: Display,
	entities: EntityRegistry<IdentifiedEntity>,
	positions: ComponentRegistry<PositionComponent>,
	messages: TextBuffer,
) {
	return (state: GameState) => {
		const drawAt = (x: number, y: number, char: string, color: string) =>
			display.draw(x, y + mapOptions.top, char, color);

		const isBorder = (x: number, y: number) =>
			x === 0 || y === 0 || x + 1 === mapOptions.width || y + 1 === mapOptions.height;

		const tiles = Array.from({ length: mapOptions.width }, (_, x) =>
			Array.from({ length: mapOptions.height }, (_, y) => ({ x, y, isBorder: isBorder(x, y) }))
		).flat();

		tiles.forEach(({ x, y, isBorder: border }) => {
			// side-effect: draw the room into the display.
			const screenY = y + mapOptions.top;
			border
				? display.draw(x, screenY, '#', 'gray')
				: display.draw(x, screenY, '.', '#666');
		});

		state.groundLoot.forEach(({ position }) => {
			// side-effect: draw the loot into the display.
			drawAt(position.x, position.y, '!', 'chartreuse');
		});

		const { player, monster } = state;
		const hero = entities.get(player.id);
		const goblin = entities.get(monster.id);
		if (!hero || !goblin) {
			throw new Error('The player and monster must be registered before drawing the scene');
		}

		const playerPosition = positions.get(player.id);
		const monsterPosition = positions.get(monster.id);
		if (!playerPosition || !monsterPosition) {
			throw new Error('The player and monster must have a position component before drawing the scene');
		}
		if (player.alive) {
			// side-effect: draw the player into the display.
			drawAt(playerPosition.x, playerPosition.y, '@', 'goldenrod');
		}
		if (monster.alive) {
			// side-effect: draw the monster into the display.
			drawAt(monsterPosition.x, monsterPosition.y, 'g', 'orangered');
		}

		// side-effect: draw the right-hand panel into the display.
		display.drawText(panel.x, panel.titleY, '**THE GOBLIN CAVE**');
		display.drawText(panel.x, panel.nameY, `${hero.name}  HP ${player.hp}/${player.maxHp}`);
		display.drawText(panel.x, panel.statsY, `XP ${player.xp}   Turns ${state.turn}`);
		display.drawText(panel.x, panel.weaponY, `Weapon: ${player.equipment.weapon?.name ?? 'none'}`);
		display.drawText(panel.x, panel.armorY, `Armor:  ${player.equipment.armor?.name ?? 'none'}`);
		display.drawText(panel.x, panel.monsterY, `${goblin.name}: ${monster.alive ? `${monster.hp} HP` : 'defeated'}`);
		display.drawText(panel.x, panel.itemsY, 'Items:');
		const inventory = player.inventory.length
			? player.inventory.map(({ name }) => name).join(', ')
			: '(empty)';
		display.drawText(panel.x, panel.inventoryY, inventory);
		display.drawText(0, 12, 'Messages:');
		messages.getLines().forEach((message, index) => {
			display.drawText(0, 13 + index, message);
		});
	};
}