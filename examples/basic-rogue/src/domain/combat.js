export function resolveDamage(targetHp, damage, minimumDamage = 0) {
	const resolvedDamage = Math.max(0, minimumDamage, damage);
	return {
		damage: resolvedDamage,
		remainingHp: Math.max(0, targetHp - resolvedDamage),
		defeated: targetHp - resolvedDamage <= 0,
	};
}
