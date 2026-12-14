import {
	createInitialGameState,
} from 'rot-next.js/addons/game/game.js';
import {
	Arena,
	BaseMap,
	Backend,
	ComputeCallback,
	CreateCallback,
	Display,
	DisplayOptions,
	Dungeon,
	LightPassesCallback,
	PassableCallback,
	VisibilityCallback,
	Maps,
	Map as MapNamespace,
	Room,
	Path,
	RNG,
	createRNG,
	type RandomSource,
} from 'rot-next.js';

RNG.getUniform();
const randomSource: RandomSource = createRNG(1234);
randomSource.getUniform();
new Path.AStar(1, 1, () => true).compute(0, 0, () => undefined);
new Display().destroy();
const map: BaseMap = new Arena(20, 20);
const mapNamespace: typeof Maps = MapNamespace;
const displayOptions: DisplayOptions = new Display().getOptions();
const createMap: CreateCallback = () => undefined;
const callbacks: [ComputeCallback, LightPassesCallback, PassableCallback, VisibilityCallback] = [
	() => true,
	() => true,
	() => true,
	() => undefined,
];
const dungeonType: Dungeon | null = null;
const roomType: Room | null = null;
const backend: Backend | null = null;
const addonState = createInitialGameState();
void [map, mapNamespace, displayOptions, createMap, callbacks, dungeonType, roomType, backend, addonState];
