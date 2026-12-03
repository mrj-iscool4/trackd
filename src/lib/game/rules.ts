export const GAME_RULES = {
  MAX_ATTEMPTS: 6,

  ATTEMPT_MULTIPLIERS: [
    100,
    90,
    80,
    70,
    60,
    50,
  ],

  DAILY_COMPLETION_BONUS: 500,
  PERFECT_DAILY_BONUS: 1000,
} as const;

export function calculateXPReward(
  baseXP: number,
  attemptNumber: number
): number {
  if (
    !Number.isInteger(attemptNumber) ||
    attemptNumber < 1 ||
    attemptNumber > GAME_RULES.MAX_ATTEMPTS
  ) {
    return 0;
  }

  const multiplier =
    GAME_RULES.ATTEMPT_MULTIPLIERS[
      attemptNumber - 1
    ];

  return Math.max(
    0,
    Math.floor((baseXP * multiplier) / 100)
  );
}

export function getAudioDuration(
  durations: number[],
  attemptsUsed: number
): number {
  const index = Math.min(
    Math.max(0, Math.floor(attemptsUsed)),
    durations.length - 1
  );

  return durations[index] ?? 0;
}

export function getUTCDate(
  date = new Date()
): string {
  return date.toISOString().slice(0, 10);
}

export function getNextDailyReset(
  date = new Date()
): string {
  const reset = new Date(date);

  reset.setUTCHours(24, 0, 0, 0);

  return reset.toISOString();
}

export function getRemainingAttempts(
  attemptsUsed: number
): number {
  return Math.max(
    0,
    GAME_RULES.MAX_ATTEMPTS - attemptsUsed
  );
}