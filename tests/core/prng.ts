import * as ROT from "@/src";
import { describe, expect, it } from "vitest";

describe("PRNG", function() {
	describe("shared random source API", function() {
		it("should provide a deterministic sequence for a seed", function() {
			const first = ROT.createPRNG(123);
			const second = ROT.createPRNG(123);

			expect(first.getUniform()).toEqual(0.7872516233474016);
			expect(second.getUniform()).toEqual(0.7872516233474016);
		});

		it("should implement the minimal RandomSource contract", function() {
			const source: ROT.RandomSource = ROT.createPRNG(123);

			expect(source.getUniform()).toBeGreaterThanOrEqual(0);
			expect(source.getUniform()).toBeLessThan(1);
		});

		it("should support the RNG helper methods", function() {
			const source = ROT.createPRNG(123);

			expect(source.getSeed()).toBe(123);
			expect(source.getUniformInt(2, 7)).toBeGreaterThanOrEqual(2);
			expect(source.getUniformInt(7, 2)).toBeLessThanOrEqual(7);
			expect(Number.isFinite(source.getNormal())).toBe(true);
			expect(source.getPercentage()).toBeGreaterThanOrEqual(1);
			expect(source.getPercentage()).toBeLessThanOrEqual(100);
			expect(source.getItem([])).toBeNull();
			expect([1, 2]).toContain(source.getItem([1, 2]));
			expect(source.getWeightedValue({common: 10, rare: 1})).toMatch(/common|rare/);
			expect(source.getWeightedValue({})).toBeUndefined();
		});

		it("should preserve items when shuffling without mutating the input", function() {
			const source = ROT.createPRNG(123);
			const items = [1, 2, 3, 4, 5];

			const shuffled = source.shuffle(items);

			expect(items).toEqual([1, 2, 3, 4, 5]);
			expect(shuffled).toHaveLength(items.length);
			expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
		});

		it("should reset and clone its state", function() {
			const source = ROT.createPRNG(123);
			source.getUniform();
			const state = source.getState();
			const clone = source.clone();
			const expected = source.getUniform();

			source.setState(state);
			expect(source.getUniform()).toBe(expected);
			expect(clone.getUniform()).toBe(expected);

			source.setSeed(123);
			expect(source.getUniform()).toBe(0.7872516233474016);
		});
	});
});
