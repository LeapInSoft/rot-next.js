import { createCanvas, type Canvas as NativeCanvas, type SKRSContext2D } from "@napi-rs/canvas";

const canvases = new WeakMap<HTMLCanvasElement, { nativeCanvas: NativeCanvas; context: SKRSContext2D }>();
const contextCanvases = new WeakMap<object, HTMLCanvasElement>();

Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
	value: function(this: HTMLCanvasElement, contextType: string) {
	if (contextType !== "2d") { return null; }
	const existing = canvases.get(this);
	if (existing) { return existing.context; }

	const nativeCanvas = createCanvas(this.width, this.height);
	Object.defineProperties(this, {
		width: {
			configurable: true,
			get: () => nativeCanvas.width,
			set: value => { nativeCanvas.width = value; }
		},
		height: {
			configurable: true,
			get: () => nativeCanvas.height,
			set: value => { nativeCanvas.height = value; }
		}
	});

	const context = new Proxy(nativeCanvas.getContext("2d"), {
		get(target, property, receiver) {
			if (property === "canvas") { return contextCanvases.get(receiver); }
			const value = Reflect.get(target, property, target);
			return typeof value === "function" ? value.bind(target) : value;
		},
		set(target, property, value) {
			return Reflect.set(target, property, value, target);
		}
	});
	canvases.set(this, { nativeCanvas, context });
	contextCanvases.set(context, this);
	return context;
	}
});
