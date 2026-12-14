# Equipment

`equipment.ts` provides immutable equipment slots and equip/unequip
transitions. It uses the shared `Item` contract (`id` and `name`) while
allowing your application to add its own item and player-state fields.

## Usage

Create equipment with the slot names supported by your game, then include it
in state with an `equipment` property. `equipItem` takes a predicate so your
application can decide whether an item is allowed in the requested slot.
`unequipItem` removes the item from a slot.

Both functions return a new state on success and the original state on
failure. They do not mutate your input state or perform inventory changes,
publish events, or run other side effects. Handle returned events and items in
your application.

## Example

```ts
import {createEquipment, equipItem, unequipItem} from './equipment.js';
import type {EquipmentState} from './equipment.js';
import type {Item} from '../items/items.js';

interface Weapon extends Item {
	damage: number;
}

interface PlayerState extends EquipmentState<Weapon> {
	health: number;
}

const state: PlayerState = {
	health: 100,
	equipment: createEquipment<Weapon>(['hand', 'off-hand']),
};

const sword: Weapon = {
	id: 'iron-sword',
	name: 'Iron Sword',
	damage: 5,
};

const equipResult = equipItem(
	state,
	'hand',
	sword,
	(player, item) => player.health > 0 && item.damage > 0,
);

if (equipResult.status === 'success') {
	// Keep the returned state; the input state remains unchanged.
	const equippedState = equipResult.state;
	console.log(equipResult.events);

	const unequipResult = unequipItem(equippedState, 'hand');
	if (unequipResult.status === 'success') {
		console.log(unequipResult.item, unequipResult.events);
	}
} else {
	console.error(equipResult.reason);
}
```

Equipping into an occupied slot replaces the current item. The result's
`displacedItem` contains that item, and its events list an `unequipped` event
before the new item's `equipped` event. An invalid slot or a rejected item
returns a failure (`invalid-slot` or `invalid-item`) with the unchanged state.
Unequipping an unknown slot or an empty slot returns `invalid-slot` or
`empty-slot`, respectively.
