import { basicScenario } from '../content/basic_scenario.js';
import type { GameState } from './types.js';

export function createInitialGameState(): GameState {
	const { player, monster } = basicScenario;
	return {
		turn: 0,
		player: {
			...player,
			position: { ...player.position },
			inventory: [],
			equipment: { ...player.equipment },
		},
		monster: {
			...monster,
			position: { ...monster.position },
			drops: [...monster.drops],
		},
		groundLoot: [],
	};
}