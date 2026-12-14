import { Display } from 'rot-next.js/display';
import type { CanvasContextFactory, DisplayCanvas, DisplayOptions } from 'rot-next.js/display';

declare const options: Partial<DisplayOptions>;
declare const context: CanvasRenderingContext2D;
declare const contextFactory: CanvasContextFactory<CanvasRenderingContext2D>;
const display = new Display(options);
const injectedDisplay = new Display(options, context, contextFactory);
const canvas: DisplayCanvas | null = display.getContainer();
void canvas?.width;
display.eventToPosition({ clientX: 10, clientY: 20 });
display.draw(1, 1, '@');
display.draw(1, 1, '@', '#0f0');
display.destroy();
injectedDisplay.destroy();
