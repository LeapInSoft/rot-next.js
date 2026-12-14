import { describe, expect, it } from 'vitest';
import { resolveDamage } from '../src/domain/combat.js';

describe('resolveDamage', () => {
	it('applies damage and returns remaining HP', () => {
		const result = resolveDamage(10, 4);
		expect(result.damage).toBe(4);
		expect(result.remainingHp).toBe(6);
		expect(result.defeated).toBe(false);
	});

	it('clamps remaining HP to zero', () => {
		const result = resolveDamage(5, 10);
		expect(result.remainingHp).toBe(0);
		expect(result.defeated).toBe(true);
	});

	it('respects minimum damage', () => {
		const result = resolveDamage(10, 0, 2);
		expect(result.damage).toBe(2);
		expect(result.remainingHp).toBe(8);
	});

	it('does not go below zero damage', () => {
		const result = resolveDamage(10, -5);
		expect(result.damage).toBe(0);
		expect(result.remainingHp).toBe(10);
	});
});