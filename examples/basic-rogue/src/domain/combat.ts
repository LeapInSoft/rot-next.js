import type { DamageResult } from './types.js';

export function resolveDamage(targetHp: number, damage: number, minimumDamage = 0): DamageResult {
	const resolvedDamage = Math.max(0, minimumDamage, damage);
	return {
		damage: resolvedDamage,
		remainingHp: Math.max(0, targetHp - resolvedDamage),
		defeated: targetHp - resolvedDamage <= 0,
	};
}