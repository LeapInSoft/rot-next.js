import * as ROT from "@/src";
import { describe, expect, it } from "vitest";

describe("RandomSource", function() {
	describe("Alea RNG", function() {
		describe("seeding", function() {
			it("should return the seed and reproduce the same value", function() {
				const source: ROT.RandomSource = ROT.createRNG(123);
				const expected = source.getUniform();

				source.setSeed(123);

				expect(source.getSeed()).toBe(123);
				expect(source.getUniform()).toBe(expected);
			});
		});

		describe("distribution helpers", function() {
			it("should return values in the expected ranges", function() {
				const source: ROT.RandomSource = ROT.createRNG(123);

				expect(source.getUniform()).toBeGreaterThanOrEqual(0);
				expect(source.getUniform()).toBeLessThan(1);
				expect(source.getUniformInt(2, 7)).toBeGreaterThanOrEqual(2);
				expect(source.getUniformInt(2, 7)).toBeLessThanOrEqual(7);
				expect(Number.isFinite(source.getNormal())).toBe(true);
				expect(source.getPercentage()).toBeGreaterThanOrEqual(1);
				expect(source.getPercentage()).toBeLessThanOrEqual(100);
			});

			it("should honor chance probabilities and range bounds", function() {
				const source: ROT.RandomSource = ROT.createRNG(123);

				expect(source.chance(0)).toBe(false);
				expect(source.chance(1)).toBe(true);
				expect(source.range(3, 3)).toBe(3);

				const values = Array.from({length: 20}, () => source.range(-2, 5));
				expect(values.every(value => value >= -2 && value < 5)).toBe(true);
			});
		});

		describe("item helpers", function() {
			it("should select items and shuffle without mutating the input", function() {
				const source: ROT.RandomSource = ROT.createRNG(123);
				const items: readonly number[] = [1, 2, 3, 4, 5];

				expect(source.getItem([])).toBeNull();
				expect(items).toContain(source.getItem(items));

				const shuffled = source.shuffle(items);

				expect(items).toEqual([1, 2, 3, 4, 5]);
				expect(shuffled).toHaveLength(items.length);
				expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
			});
		});

		describe("weighted values", function() {
			it("should return a weighted key or undefined when empty", function() {
				const source: ROT.RandomSource = ROT.createRNG(123);

				expect(source.getWeightedValue({})).toBeUndefined();
				expect(["common", "rare"]).toContain(
					source.getWeightedValue({common: 10, rare: 1})
				);
			});
		});

		describe("forking", function() {
			it("should create reproducible forks", function() {
				const first: ROT.RandomSource = ROT.createRNG(123).fork();
				const second: ROT.RandomSource = ROT.createRNG(123).fork();

				expect(first.getUniform()).toBe(second.getUniform());
			});
		});
	});

	describe("Mulberry32 PRNG", function() {
		describe("seeding", function() {
			it("should return the seed and reproduce the same value", function() {
				const source: ROT.RandomSource = ROT.createPRNG(123);
				const expected = source.getUniform();

				source.setSeed(123);

				expect(source.getSeed()).toBe(123);
				expect(source.getUniform()).toBe(expected);
			});
		});

		describe("distribution helpers", function() {
			it("should return values in the expected ranges", function() {
				const source: ROT.RandomSource = ROT.createPRNG(123);

				expect(source.getUniform()).toBeGreaterThanOrEqual(0);
				expect(source.getUniform()).toBeLessThan(1);
				expect(source.getUniformInt(2, 7)).toBeGreaterThanOrEqual(2);
				expect(source.getUniformInt(2, 7)).toBeLessThanOrEqual(7);
				expect(Number.isFinite(source.getNormal())).toBe(true);
				expect(source.getPercentage()).toBeGreaterThanOrEqual(1);
				expect(source.getPercentage()).toBeLessThanOrEqual(100);
			});

			it("should honor chance probabilities and range bounds", function() {
				const source: ROT.RandomSource = ROT.createPRNG(123);

				expect(source.chance(0)).toBe(false);
				expect(source.chance(1)).toBe(true);
				expect(source.range(3, 3)).toBe(3);

				const values = Array.from({length: 20}, () => source.range(-2, 5));
				expect(values.every(value => value >= -2 && value < 5)).toBe(true);
			});
		});

		describe("item helpers", function() {
			it("should select items and shuffle without mutating the input", function() {
				const source: ROT.RandomSource = ROT.createPRNG(123);
				const items: readonly number[] = [1, 2, 3, 4, 5];

				expect(source.getItem([])).toBeNull();
				expect(items).toContain(source.getItem(items));

				const shuffled = source.shuffle(items);

				expect(items).toEqual([1, 2, 3, 4, 5]);
				expect(shuffled).toHaveLength(items.length);
				expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
			});
		});

		describe("weighted values", function() {
			it("should return a weighted key or undefined when empty", function() {
				const source: ROT.RandomSource = ROT.createPRNG(123);

				expect(source.getWeightedValue({})).toBeUndefined();
				expect(["common", "rare"]).toContain(
					source.getWeightedValue({common: 10, rare: 1})
				);
			});
		});

		describe("forking", function() {
			it("should create reproducible forks", function() {
				const first: ROT.RandomSource = ROT.createPRNG(123).fork();
				const second: ROT.RandomSource = ROT.createPRNG(123).fork();

				expect(first.getUniform()).toBe(second.getUniform());
			});
		});
	});
});
