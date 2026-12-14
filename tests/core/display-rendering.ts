import * as ROT from '@/src';
import { describe, expect, it, vi } from 'vitest';
import { Hex } from '@/src/display/hex.js';
import { Rect } from '@/src/display/rect.js';
import { Tile } from '@/src/display/tile.js';

const createCanvasContext = () => {
	const context = document.createElement('canvas').getContext('2d');
	if (!context) { throw new Error('2D canvas context is unavailable'); }
	return context;
};

describe('Display rendering', () => {
	it('uses the injected canvas context in each canvas backend', () => {
		const context = createCanvasContext();
		const colorizationContext = createCanvasContext();
		const contextFactory = vi.fn(() => colorizationContext);
		const createElement = vi.spyOn(document, 'createElement');
		createElement.mockClear();

		try {
			expect(new Rect(context, contextFactory).ctx).toBe(context);
			expect(new Hex(context, contextFactory).ctx).toBe(context);
			const tile = new Tile(context, contextFactory);
			expect(tile.ctx).toBe(context);
			expect(tile.colorCanvas).toBe(colorizationContext.canvas);
			expect(contextFactory).toHaveBeenCalledOnce();
			expect(createElement).not.toHaveBeenCalled();
		} finally {
			createElement.mockRestore();
		}
	});

	it('uses the injected context factory for rectangular cache canvases', () => {
		const context = createCanvasContext();
		const cacheContext = createCanvasContext();
		const contextFactory = vi.fn(() => cacheContext);
		const display = new ROT.Display({ width: 1, height: 1 }, context, contextFactory);
		const backend = new Rect(context, contextFactory);
		const drawImage = vi.spyOn(context, 'drawImage').mockImplementation(() => undefined);

		try {
			backend.setOptions(display.getOptions());
			backend.drawWithCache([0, 0, 'a', '#fff', '#000']);

			expect(contextFactory).toHaveBeenCalledOnce();
			expect(drawImage).toHaveBeenCalledWith(cacheContext.canvas, 0, 0);
		} finally {
			drawImage.mockRestore();
			display.destroy();
		}
	});

	it('reuses the injected context after changing canvas layouts', () => {
		const context = createCanvasContext();
		const display = new ROT.Display({ width: 3, height: 2 }, context);

		try {
			expect(display.getContainer()).toBe(context.canvas);
			display.setOptions({ layout: 'hex' });
			expect(display.getContainer()).toBe(context.canvas);
		} finally {
			display.destroy();
		}
	});

	it('rejects an invalid injected canvas context', () => {
		expect(() => new ROT.Display({}, {})).toThrow('A 2D canvas context is required');
	});

	it('uses default colors when drawing without explicit colors', () => {
		const schedule = vi.spyOn(ROT.Display.Rect.prototype, 'schedule').mockImplementation(() => undefined);
		const draw = vi.spyOn(ROT.Display.Rect.prototype, 'draw');
		const display = new ROT.Display({ width: 3, height: 2, fg: '#fff', bg: '#000' });

		try {
			display.draw(1, 1, '@');
			display.draw(2, 1, '@', '#0f0');
			schedule.mock.calls[0][0]();

			expect(draw).toHaveBeenNthCalledWith(1, [1, 1, '@', '#fff', '#000'], false);
			expect(draw).toHaveBeenNthCalledWith(2, [2, 1, '@', '#0f0', '#000'], false);
		} finally {
			schedule.mockRestore();
			draw.mockRestore();
		}
	});

	it('renders cells on the initial frame and redraws an overlaid cell', () => {
		const schedule = vi.spyOn(ROT.Display.Rect.prototype, 'schedule').mockImplementation(() => undefined);
		const draw = vi.spyOn(ROT.Display.Rect.prototype, 'draw');
		const display = new ROT.Display({ width: 3, height: 2 });

		try {
			display.draw(1, 1, 'a', null, null);
			schedule.mock.calls[0][0]();

			expect(draw).toHaveBeenNthCalledWith(1, [1, 1, 'a', '#ccc', '#000'], false);

			display.drawOver(1, 1, 'b', '#f00', null);
			schedule.mock.calls[1][0]();

			expect(draw).toHaveBeenNthCalledWith(2, [1, 1, 'b', '#f00', '#000'], true);
		} finally {
			schedule.mockRestore();
			draw.mockRestore();
		}
	});

	it('clears and redraws all stored cells after clearing the display', () => {
		const schedule = vi.spyOn(ROT.Display.Rect.prototype, 'schedule').mockImplementation(() => undefined);
		const clear = vi.spyOn(ROT.Display.Rect.prototype, 'clear');
		const draw = vi.spyOn(ROT.Display.Rect.prototype, 'draw');
		const display = new ROT.Display({ width: 3, height: 2 });

		try {
			display.draw(2, 1, 'x', null, null);
			schedule.mock.calls[0][0]();
			display.clear();
			schedule.mock.calls[1][0]();

			expect(clear).toHaveBeenCalledTimes(2);
			expect(draw).toHaveBeenCalledTimes(1);
		} finally {
			schedule.mockRestore();
			clear.mockRestore();
			draw.mockRestore();
		}
	});
});
