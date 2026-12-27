import { describe, expect, it } from 'vitest';
import {
  calculateLevel,
  computeNextStreak,
  getNewlyUnlockedBadges,
  toPublicChallenge,
  validateAnswer,
} from '../game-engine';
import { SEED_CHALLENGES } from '../seed-data';

describe('game-engine anti-cheat & scoring', () => {
  it('never leaks answerKey in toPublicChallenge payload', () => {
    const ch = SEED_CHALLENGES[0];
    const pub = toPublicChallenge(ch) as unknown as Record<string, unknown>;
    expect(pub.answerKey).toBeUndefined();
    expect(pub.externalId).toBe(ch.externalId);
  });

  it('validates TRIVIA answers deterministically and awards streak bonus', () => {
    const trivia = SEED_CHALLENGES.find((c) => c.mode === 'TRIVIA')!;
    const ok = validateAnswer(trivia, trivia.answerKey, 3);
    expect(ok.isCorrect).toBe(true);
    expect(ok.xpAwarded).toBe(trivia.xpReward + 6);

    const bad = validateAnswer(trivia, 99, 3);
    expect(bad.isCorrect).toBe(false);
    expect(bad.xpAwarded).toBe(0);
  });

  it('validates TIMELINE ordering strictly', () => {
    const tl = SEED_CHALLENGES.find((c) => c.mode === 'TIMELINE')!;
    const ok = validateAnswer(tl, tl.answerKey, 0);
    expect(ok.isCorrect).toBe(true);

    const wrongOrder = [...(tl.answerKey as number[])].reverse();
    const bad = validateAnswer(tl, wrongOrder, 0);
    expect(bad.isCorrect).toBe(false);
  });

  it('validates MEMORY pairs map strictly', () => {
    const mem = SEED_CHALLENGES.find((c) => c.mode === 'MEMORY')!;
    const ok = validateAnswer(mem, mem.answerKey, 0);
    expect(ok.isCorrect).toBe(true);

    const bad = validateAnswer(mem, { '0': '2', '2': '1' }, 0);
    expect(bad.isCorrect).toBe(false);
  });

  it('calculates levels, streaks, and newly unlocked badges accurately', () => {
    expect(calculateLevel(0)).toBe(1);
    expect(calculateLevel(150)).toBe(2);
    expect(calculateLevel(300)).toBe(4);

    expect(computeNextStreak(null, 0, '2026-12-27')).toBe(1);
    expect(computeNextStreak('2026-12-26', 4, '2026-12-27')).toBe(5);
    expect(computeNextStreak('2026-12-27', 4, '2026-12-27')).toBe(4);
    expect(computeNextStreak('2026-12-20', 4, '2026-12-27')).toBe(1);

    const unlocked = getNewlyUnlockedBadges(120, ['first-step']);
    expect(unlocked).toContain('seeker-100');
    expect(unlocked).not.toContain('first-step');
  });
});
