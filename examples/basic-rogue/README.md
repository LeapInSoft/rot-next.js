# Basic Rogue — TypeScript Game Template

This example shows how to build a small browser game with `rot-next.js`
addons using **TypeScript** and **Vite**. It uses `ROT.Display` for rendering
and the entity registry, component registry, typed event bus, and text buffer
addons to keep the scene and interface organized.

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

## Quick Start

This is a standalone project — copy it as a template for a new game:

```sh
cd examples/basic-rogue
npm install
npm run dev
```

Open the URL shown by Vite (typically `http://localhost:5173`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm test` | Run unit tests with Vitest |
| `npm run typecheck` | Type-check without emitting |

## Architecture

The project is organized as a small layered application:

```text
basic-rogue/
  package.json
  tsconfig.json
  vite.config.ts
  vitest.config.ts
  index.html
  src/
    main.ts              ← composition root
    domain/
      types.ts           ← all game types
      combat.ts          ← damage resolution
      game_state.ts      ← initial state factory
      inventory.ts       ← loot, pickup, use, equip
    application/
      game_service.ts    ← turn flow and action dispatch
    adapters/
      browser_scene.ts   ← rendering with ROT.Display
      keyboard_controls.ts ← input → action mapping
    content/
      basic_scenario.ts  ← room, player, monster data
  tests/
    combat.test.ts
    inventory.test.ts
    game_service.test.ts
    keyboard_controls.test.ts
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

### `src/main.ts`

Acts as the composition root for the runnable example. It creates the initial
game state and addon registries, wires state transitions and events, then passes
those dependencies to the browser scene.

### `src/adapters/`

Connects the application to external systems and framework services:

- `browser_scene.ts` creates the `ROT.Display`, renders from game state and the
  supplied registries, handles browser keyboard events, and exposes the scene
  lifecycle.
- `keyboard_controls.ts` translates keyboard input into game actions.

The entity, component, event, and text-buffer addons are assembled by
`main.ts`; game rules do not depend directly on the browser.

### `src/content/`

Contains scenario and content data. `basic_scenario.ts` defines the room,
player, monster, starting equipment, and monster loot. Move content such as
new rooms, monsters, items, or starting loadouts here instead of hardcoding
them into rendering or application code.

### `tests/`

Unit tests for the domain, application, and adapters. Tests protect the state
transitions while the project grows.

## Expanding the project

To add a feature, start at the layer that owns it:

1. Add immutable state and rules to `src/domain/`.
2. Add or update the action flow in `src/application/`.
3. Add scenario data to `src/content/`.
4. Add keyboard, mouse, or UI input handling in `src/adapters/`.
5. Update the browser rendering in `src/adapters/browser_scene.ts`.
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
