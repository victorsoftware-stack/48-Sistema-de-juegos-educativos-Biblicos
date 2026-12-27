import { SEED_BADGES } from './seed-data';
import type {
  AnswerValidationResult,
  ChallengeRecord,
  PublicChallengeDTO,
} from './types';

/**
 * Strips the secret `answerKey` and internal fields before sending a challenge to the browser.
 * Anti-cheat requirement (OWASP): the client must never receive the correct answer in advance.
 */
export function toPublicChallenge(challenge: ChallengeRecord): PublicChallengeDTO {
  return {
    externalId: challenge.externalId,
    categorySlug: challenge.categorySlug,
    mode: challenge.mode,
    difficulty: challenge.difficulty,
    promptEs: challenge.promptEs,
    promptEn: challenge.promptEn,
    optionsEs: challenge.optionsEs,
    optionsEn: challenge.optionsEn,
    cluesEs: challenge.cluesEs,
    cluesEn: challenge.cluesEn,
    bibleRef: challenge.bibleRef,
    xpReward: challenge.xpReward,
  };
}

/**
 * Deterministic server-side answer validation for all 6 game modes.
 */
export function validateAnswer(
  challenge: ChallengeRecord,
  submittedAnswer: unknown,
  currentStreak = 0
): AnswerValidationResult {
  let isCorrect = false;
  let correctAnswerDisplayEs: string | undefined;
  let correctAnswerDisplayEn: string | undefined;

  switch (challenge.mode) {
    case 'TRIVIA':
    case 'VERSE_FILL':
    case 'GUESS_CLUES':
    case 'TRUE_FALSE': {
      const expectedIndex = Number(challenge.answerKey);
      const submittedIndex = typeof submittedAnswer === 'number' ? submittedAnswer : Number(submittedAnswer);
      isCorrect = Number.isInteger(submittedIndex) && submittedIndex === expectedIndex;
      correctAnswerDisplayEs = challenge.optionsEs[expectedIndex];
      correctAnswerDisplayEn = challenge.optionsEn[expectedIndex];
      break;
    }

    case 'TIMELINE': {
      const expected = challenge.answerKey as number[];
      if (Array.isArray(submittedAnswer) && submittedAnswer.length === expected.length) {
        isCorrect = expected.every((val, idx) => Number(submittedAnswer[idx]) === val);
      }
      correctAnswerDisplayEs = expected.map((i) => challenge.optionsEs[i]).join(' → ');
      correctAnswerDisplayEn = expected.map((i) => challenge.optionsEn[i]).join(' → ');
      break;
    }

    case 'MEMORY': {
      // For MEMORY mode, the client submits matchedPairs: number (number of valid pairs completed)
      // or an object map of pair indices
      const expectedMap = challenge.answerKey as Record<string, string>;
      const expectedKeys = Object.keys(expectedMap);
      if (submittedAnswer && typeof submittedAnswer === 'object' && !Array.isArray(submittedAnswer)) {
        const sub = submittedAnswer as Record<string, string>;
        isCorrect =
          expectedKeys.length > 0 &&
          expectedKeys.every((k) => String(sub[k]) === String(expectedMap[k]));
      }
      break;
    }

    default:
      isCorrect = false;
  }

  const streakBonus = isCorrect ? Math.min(currentStreak * 2, 10) : 0;
  const xpAwarded = isCorrect ? challenge.xpReward + streakBonus : 0;

  return {
    isCorrect,
    xpAwarded,
    explanationEs: challenge.explanationEs,
    explanationEn: challenge.explanationEn,
    bibleRef: challenge.bibleRef,
    correctAnswerDisplayEs,
    correctAnswerDisplayEn,
  };
}

/**
 * Computes player level from total XP (smooth progressive curve).
 */
export function calculateLevel(xp: number): number {
  if (xp <= 0) return 1;
  return Math.floor(xp / 100) + 1;
}

/**
 * Calculates daily streak update based on ISO date string (YYYY-MM-DD).
 */
export function computeNextStreak(lastPlayedDate: string | null, currentStreak: number, todayIso: string): number {
  if (!lastPlayedDate) return 1;
  if (lastPlayedDate === todayIso) return Math.max(currentStreak, 1);

  const last = new Date(`${lastPlayedDate}T00:00:00Z`).getTime();
  const today = new Date(`${todayIso}T00:00:00Z`).getTime();
  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return currentStreak + 1;
  return 1;
}

/**
 * Returns newly unlocked badge slugs based on player's new XP and existing badges.
 */
export function getNewlyUnlockedBadges(totalXp: number, existingBadges: string[]): string[] {
  const existing = new Set(existingBadges);
  return SEED_BADGES.filter((b) => totalXp >= b.minXp && !existing.has(b.slug)).map((b) => b.slug);
}
