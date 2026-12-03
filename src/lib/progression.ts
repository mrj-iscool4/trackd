export const BASE_LEVEL_XP = 500;
export const LEVEL_XP_GROWTH = 100;

export function getRequiredXP(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));

  return BASE_LEVEL_XP
    + (safeLevel - 1) * LEVEL_XP_GROWTH;
}

export function getTotalRequiredXP(level: number): number {
  const completedLevels = Math.max(
    0,
    Math.floor(level) - 1
  );

  return (
    completedLevels *
    (
      2 * BASE_LEVEL_XP +
      (completedLevels - 1) * LEVEL_XP_GROWTH
    )
  ) / 2;
}

export function getLevelProgress(totalXP: number) {
  const xp = Math.max(0, Math.floor(totalXP));

  const level = Math.floor(
    (
      -9 + Math.sqrt(81 + (8 * xp) / 100)
    ) / 2
  ) + 1;

  const previousThreshold = getTotalRequiredXP(level);
  const nextThreshold = getTotalRequiredXP(level + 1);

  const currentXP = xp - previousThreshold;
  const requiredXP = nextThreshold - previousThreshold;

  return {
    level,
    totalXP: xp,
    currentXP,
    requiredXP,
    remainingXP: requiredXP - currentXP,
    progress: (currentXP / requiredXP) * 100,
    nextLevel: level + 1,
  };
}