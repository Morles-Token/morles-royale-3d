// node_modules/.nitro/vite/services/ssr/assets/combat-diagnostics-CB5bb1AN.js
function projectileDamage(totalDamage, projectileCount) {
	return projectileCount > 0 ? totalDamage / projectileCount : 0;
}
function isDebugFpsEnabled(search) {
	return new URLSearchParams(search).get("debug") === "1";
}
function shouldUseAimAssist(isAiming) {
	return isAiming;
}
function spreadOffset(sample, spread) {
	return (sample - .5) * spread;
}
function isWithinWeaponRange(distance, range) {
	return distance >= 0 && distance <= range;
}
function isBlockedByObstacle(obstacleDistance, targetDistance, clearance = .6) {
	return obstacleDistance !== void 0 && obstacleDistance < targetDistance - clearance;
}
function damageAfterObstacleCheck(damage, obstacleDistance, targetDistance, clearance = .6) {
	return isBlockedByObstacle(obstacleDistance, targetDistance, clearance) ? 0 : damage;
}
function botAccuracy(spread, distance, range) {
	if (range <= 0) return .08;
	return Math.max(.08, Math.min(.65, .72 - spread * 3 - distance / range * .35));
}
export { botAccuracy, damageAfterObstacleCheck, isBlockedByObstacle, isDebugFpsEnabled, isWithinWeaponRange, projectileDamage, shouldUseAimAssist, spreadOffset };
