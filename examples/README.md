# Examples

The examples in this directory demonstrate the supported ways to consume
`rot-next.js`. They render the same basic 11x5 room and `@` player marker.

Most examples are demonstrations. The [`basic-rogue/`](basic-rogue/) example
is a standalone TypeScript template you can copy-paste to start a new game.
Use the public package entry points below instead of imports from
`src/` or generated implementation files.

## Setup

Requirements:

- Node.js and npm
- A local HTTP server for the browser examples

From the repository root, install dependencies and build the library:

```sh
npm install
npm run build
```

The build creates `lib/` ES modules and declarations, `dist/rot.cjs` for Node.js
CommonJS, and the `dist/rot.js` and `dist/rot.min.js` browser bundles.

To serve the browser examples on Node.js:

```sh
npm run examples:serve
```

Then open one of the URLs listed below. Stop the server with `Ctrl+C`.

## Node.js CommonJS entry point

[`node/example.cjs`](node/example.cjs) loads the package through
`require("../..")` and uses the terminal display layout.

Run it from the repository root:

```sh
node examples/node/example.cjs
```

This entry point uses the package's published `main` field and does not import
library implementation files.

## Browser native ES modules

[`native-modules/index.html`](native-modules/index.html) imports
`lib/index.js` directly through a native ES module script.

Open:

```text
http://localhost:8080/examples/native-modules/
```

Native modules require `npm run build` so that `lib/` exists. Modern browsers
load the HTML and module files without a bundler.

## Browser prebuilt bundle

[`dist/index.html`](dist/index.html) loads `dist/rot.js` with a traditional
`<script>` tag. The bundle exposes the library through the global `ROT`
namespace.

Open:

```text
http://localhost:8080/examples/dist/
```

Run `npm run build` after source changes to refresh the prebuilt bundle.

## Browser bundled modules

[`bundled-modules/index.html`](bundled-modules/index.html) demonstrates an
application bundle created from `example.source.js` and `lib/index.js`.

Build the example with Rollup and Babel from the repository root:

```text
npm run examples:bundle
```

This cross-platform npm script rebuilds `lib/` and writes
`examples/bundled-modules/dist/example.bundle.js`. Then open:

```text
http://localhost:8080/examples/bundled-modules/
```

Regenerate `dist/example.bundle.js` after changing `example.source.js` or rebuilding
`lib/`.

## Basic Rogue — TypeScript game template

[`basic-rogue/`](basic-rogue/) is a standalone TypeScript + Vite project that
demonstrates a complete, deterministic combat slice rendered with `ROT.Display`.
It combines entity and component registries, typed events, and a bounded message
buffer in a layered `domain`, `application`, `adapters`, `content`, and `tests`
structure. The slice includes player movement, melee combat, HP, death, XP,
loot, inventory, a healing potion, and weapon/armor slots.

This is a **copy-paste template** — it has its own `package.json` and can be
extracted to start a new game independently of this repository:

```sh
cd examples/basic-rogue
npm install
npm run dev
```

Open the URL shown by Vite (typically `http://localhost:5173`).

Use the arrow keys to move or attack, Space to wait, and `G` to pick up loot.
Press `1` to use a potion, `2` to equip a weapon, or `3` to equip armor. The HUD
shows player/monster health, XP, equipment, inventory, and recent messages.

Run tests with:

```sh
cd examples/basic-rogue
npm test
```

## Automated smoke tests

Build the required artifacts and run all example smoke tests with:

```text
npm run test:examples
```
