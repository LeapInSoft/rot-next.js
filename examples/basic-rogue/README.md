# Basic addon example

This example shows how to build a small browser game with `rot-next.js`
addons. It uses `ROT.Display` for rendering and the entity registry,
component registry, typed event bus, and text buffer addons to keep the scene
and interface organized.

The example is a deterministic Goblin Cave combat slice:

- Move the player with the arrow keys.
- Attack the Goblin by moving into it.
- Wait with Space.
- Pick up loot with `G`.
- Use a potion with `1`.
- Equip a weapon with `2`.
- Equip armor with `3`.

The HUD shows health, XP, turns, equipment, inventory, loot, and recent
messages.

## Run the example

From the repository root, install dependencies and build the library:

```sh
npm install
npm run build
npm run examples:serve
```

Open:

```text
http://localhost:8080/examples/basic-addon/
```

The build creates the `lib/` modules used by the browser entry point.

## Architecture

The project is organized as a small layered application:

```text
basic-addon/
  example.js
  index.html
  src/
    domain/
    application/
    adapters/
    content/
  tests/
```

### `src/domain/`

Contains game-independent rules and data transformations:

- State creation.
- Combat damage resolution.
- Loot dropping and pickup.
- Potion use and equipment changes.

Domain code should describe what happens in the game, not how it is displayed
or which browser event triggered it.

### `src/application/`

Coordinates the domain operations and owns the turn flow. The game service:

- Applies player actions.
- Advances the monster turn.
- Produces state transitions and messages.
- Defines the public state-transition boundary used by the browser adapter.

### `example.js`

Acts as the composition root for the runnable example. It creates the initial
game state and addon registries, wires state transitions and events, then passes
those dependencies to the browser scene.

### `src/adapters/`

Connects the application to external systems and framework services:

- `browser_scene.js` creates the `ROT.Display`, renders from game state and the
  supplied registries, handles browser keyboard events, and exposes the scene
  lifecycle.
- `keyboard_controls.js` translates keyboard input into game actions.

The entity, component, event, and text-buffer addons are assembled by
`example.js`; game rules do not depend directly on the browser.

### `src/content/`

Contains scenario and content data. `basic_scenario.js` defines the room,
player, monster, starting equipment, and monster loot. Move content such as
new rooms, monsters, items, or starting loadouts here instead of hardcoding
them into rendering or application code.

### `tests/`

Reserved for tests of the example's domain, application, and browser
integration. Tests should keep the example behavior explicit and protect the
state transitions while the project grows.

## Expanding the project

To add a feature, start at the layer that owns it:

1. Add immutable state and rules to `src/domain/`.
2. Add or update the action flow in `src/application/`.
3. Add scenario data to `src/content/`.
4. Add keyboard, mouse, or UI input handling in `src/adapters/`.
5. Update the browser rendering in `src/adapters/browser_scene.js`.
6. Add focused tests under `tests/`.

For example:

- Add a new item by defining its shape and inventory behavior in the domain,
  adding content data, and then adding an input mapping.
- Add a second monster by extending the state and turn coordinator, using
  content data for its identity and stats.
- Replace the keyboard controls with buttons or touch controls by implementing
  another adapter. The domain and application code can remain unchanged.
- Add a map generator or persistent save system by creating a domain module
  and an adapter at the boundary where the external data enters the game.

Keep the dependency direction inward: adapters and content may use application
and domain code, but domain code should not import browser APIs or addons.
