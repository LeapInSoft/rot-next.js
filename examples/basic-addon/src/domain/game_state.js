import {basicScenario} from '../content/basic_scenario.js';

export function createInitialGameState() {
	const {player, monster} = basicScenario;
	return {
		turn: 0,
		player: {
			...player,
			position: {...player.position},
			inventory: [],
			equipment: {...player.equipment},
		},
		monster: {
			...monster,
			position: {...monster.position},
			drops: [...monster.drops],
		},
		groundLoot: [],
	};
}
