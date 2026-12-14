import type {RandomSource} from './rng.js';

const UINT32_RANGE = 0x100000000;
const MULBERRY32_INCREMENT = 0x6d2b79f5;

class PseudoRandomNumberGenerator implements RandomSource {
	private seed = 0;
	private state = 0;

	getSeed() { return this.seed; }

	setSeed(seed: number) {
		this.seed = seed >>> 0;
		this.state = this.seed;
		return this;
	}

	/**
	 * @returns Pseudorandom value [0,1), uniformly distributed
	 */
	getUniform() {
		this.state = (this.state + MULBERRY32_INCREMENT) >>> 0;
		let t = this.state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / UINT32_RANGE;
	}

	/**
	 * @param lowerBound The lower end of the range to return a value from, inclusive
	 * @param upperBound The upper end of the range to return a value from, inclusive
	 * @returns Pseudorandom integer in the requested range
	 */
	getUniformInt(lowerBound: number, upperBound: number) {
		const max = Math.max(lowerBound, upperBound);
		const min = Math.min(lowerBound, upperBound);
		return Math.floor(this.getUniform() * (max - min + 1)) + min;
	}

	/**
	 * @param mean Mean value
	 * @param stddev Standard deviation. ~95% of the absolute values will be lower than 2*stddev.
	 * @returns A normally distributed pseudorandom value
	 */
	getNormal(mean = 0, stddev = 1) {
		let u: number;
		let v: number;
		let r: number;
		do {
			u = 2 * this.getUniform() - 1;
			v = 2 * this.getUniform() - 1;
			r = u * u + v * v;
		} while (r > 1 || r === 0);

		return mean + u * Math.sqrt(-2 * Math.log(r) / r) * stddev;
	}

	/**
	 * @returns Pseudorandom value [1,100] inclusive, uniformly distributed
	 */
	getPercentage() {
		return 1 + Math.floor(this.getUniform() * 100);
	}

	/**
	 * @returns Randomly picked item, null when length=0
	 */
	getItem<T>(array: readonly T[]): T | null {
		if (!array.length) { return null; }
		return array[Math.floor(this.getUniform() * array.length)];
	}

	/**
	 * @returns New array with randomized items
	 */
	shuffle<T>(array: readonly T[]) {
		const result = array.slice();

		for (let i = result.length - 1; i > 0; i--) {
			const j = Math.floor(this.getUniform() * (i + 1));
			[result[i], result[j]] = [result[j], result[i]];
		}

		return result;
	}

	/**
	 * @param data key=whatever, value=weight (relative probability)
	 * @returns whatever
	 */
	getWeightedValue(data: Record<string, number>): string | undefined {
		let total = 0;
		const ids = Object.keys(data);

		for (const id of ids) {
			total += data[id];
		}
		const random = this.getUniform() * total;

		let part = 0;
		for (const id of ids) {
			part += data[id];
			if (random < part) { return id; }
		}

		return ids[ids.length - 1];
	}

	/** True with probability p. */
	chance(p: number) {
		return this.getUniform() < p;
	}

	/** Float in [min, max). */
	range(min: number, max: number) {
		return min + this.getUniform() * (max - min);
	}

	/** Fresh seed derived from this RNG to split independent streams. */
	fork() {
		return createPRNG(Math.floor(this.getUniform() * UINT32_RANGE));
	}

	/**
	 * Get RNG state. Useful for storing the state and re-setting it via setState.
	 * @returns Internal state
	 */
	getState() { return this.state; }

	/**
	 * Set a previously retrieved state.
	 */
	setState(state: number) {
		this.state = state >>> 0;
		return this;
	}

	/**
	 * Returns a cloned RNG
	 */
	clone() {
		const clone = new PseudoRandomNumberGenerator();
		clone.setSeed(this.seed);
		return clone.setState(this.state);
	}
}

/** Create an independent Mulberry32 PRNG seeded with the provided seed. */
export function createPRNG(seed: number): PseudoRandomNumberGenerator {
	return new PseudoRandomNumberGenerator().setSeed(seed);
}
