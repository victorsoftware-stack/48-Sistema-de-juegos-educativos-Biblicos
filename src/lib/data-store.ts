import crypto from 'crypto';
import { db, hasDatabase } from '@/db';
import { challenges, gameSessions, sessionAnswers, users, userProgress } from '@/db/schema';
import { SEED_CHALLENGES } from './seed-data';
import { calculateLevel, computeNextStreak, toPublicChallenge, validateAnswer } from './game-engine';
import type {
  ChallengeRecord,
  Difficulty,
  GameMode,
  LeaderboardEntryDTO,
  PublicChallengeDTO,
} from './types';
import { and, desc, eq } from 'drizzle-orm';

// In-memory store used ONLY when DATABASE_URL is not configured (e.g., initial preview deploy).
// Uses globalThis to survive hot reloads during development.
interface MemorySession {
  id: string;
  userId: number | null;
  mode: GameMode | 'MIXED';
  categorySlug: string | null;
  difficulty: Difficulty;
  practiceMode: boolean;
  challengeIds: string[];
  answeredIds: Set<string>;
  score: number;
  xpEarned: number;
  correctCount: number;
  heartsLeft: number;
  streakInSession: number;
  startedAt: string;
}

const globalForStore = globalThis as unknown as {
  __sbChallenges?: ChallengeRecord[];
  __sbSessions?: Map<string, MemorySession>;
  __sbLeaderboard?: LeaderboardEntryDTO[];
};

function getMemoryChallenges(): ChallengeRecord[] {
  if (!globalForStore.__sbChallenges) {
    globalForStore.__sbChallenges = [...SEED_CHALLENGES];
  }
  return globalForStore.__sbChallenges;
}

function getMemorySessions(): Map<string, MemorySession> {
  if (!globalForStore.__sbSessions) {
    globalForStore.__sbSessions = new Map();
  }
  return globalForStore.__sbSessions;
}

function getMemoryLeaderboard(): LeaderboardEntryDTO[] {
  if (!globalForStore.__sbLeaderboard) {
    globalForStore.__sbLeaderboard = [
      { rank: 1, alias: 'LuzDeFe', avatar: 'sun', xp: 640, level: 7, streakDays: 12 },
      { rank: 2, alias: 'EscribaJoven', avatar: 'scroll', xp: 480, level: 5, streakDays: 8 },
      { rank: 3, alias: 'RamaDeOlivo', avatar: 'olive', xp: 350, level: 4, streakDays: 5 },
      { rank: 4, alias: 'ExploradorBíblico', avatar: 'compass', xp: 220, level: 3, streakDays: 3 },
      { rank: 5, alias: 'SalmistaPequeño', avatar: 'feather', xp: 140, level: 2, streakDays: 2 },
    ];
  }
  return globalForStore.__sbLeaderboard;
}

export async function listPublicChallenges(filters?: {
  mode?: GameMode;
  categorySlug?: string;
  difficulty?: Difficulty;
}): Promise<PublicChallengeDTO[]> {
  if (hasDatabase && db) {
    const conditions = [eq(challenges.status, 'PUBLISHED')];
    if (filters?.mode) conditions.push(eq(challenges.mode, filters.mode));
    if (filters?.categorySlug) conditions.push(eq(challenges.categorySlug, filters.categorySlug));
    if (filters?.difficulty) conditions.push(eq(challenges.difficulty, filters.difficulty));

    const rows = await db
      .select()
      .from(challenges)
      .where(and(...conditions));

    return rows.map((row) =>
      toPublicChallenge({
        externalId: row.externalId,
        categorySlug: row.categorySlug,
        mode: row.mode,
        difficulty: row.difficulty,
        status: row.status,
        promptEs: row.promptEs,
        promptEn: row.promptEn,
        optionsEs: row.optionsEs,
        optionsEn: row.optionsEn,
        answerKey: row.answerKey,
        cluesEs: row.cluesEs,
        cluesEn: row.cluesEn,
        explanationEs: row.explanationEs,
        explanationEn: row.explanationEn,
        bibleRef: row.bibleRef,
        xpReward: row.xpReward,
      })
    );
  }

  const list = getMemoryChallenges().filter((c) => {
    if (c.status !== 'PUBLISHED') return false;
    if (filters?.mode && c.mode !== filters.mode) return false;
    if (filters?.categorySlug && c.categorySlug !== filters.categorySlug) return false;
    if (filters?.difficulty && c.difficulty !== filters.difficulty) return false;
    return true;
  });

  return list.map(toPublicChallenge);
}

export async function createChallengeRecord(record: ChallengeRecord): Promise<PublicChallengeDTO> {
  if (hasDatabase && db) {
    await db.insert(challenges).values({
      externalId: record.externalId,
      categorySlug: record.categorySlug,
      mode: record.mode,
      difficulty: record.difficulty,
      status: record.status,
      promptEs: record.promptEs,
      promptEn: record.promptEn,
      optionsEs: record.optionsEs,
      optionsEn: record.optionsEn,
      answerKey: record.answerKey,
      cluesEs: record.cluesEs,
      cluesEn: record.cluesEn,
      explanationEs: record.explanationEs,
      explanationEn: record.explanationEn,
      bibleRef: record.bibleRef,
      xpReward: record.xpReward,
    });
    return toPublicChallenge(record);
  }

  getMemoryChallenges().unshift(record);
  return toPublicChallenge(record);
}

export async function startGameSession(params: {
  userId: number | null;
  mode?: GameMode;
  categorySlug?: string;
  difficulty?: Difficulty;
  practiceMode?: boolean;
  limit?: number;
}) {
  const limit = Math.min(Math.max(params.limit ?? 8, 1), 20);
  const all = await listPublicChallenges({
    mode: params.mode,
    categorySlug: params.categorySlug,
    difficulty: params.difficulty,
  });

  // If filter is too narrow, fall back to same mode or all published challenges
  const pool =
    all.length > 0
      ? all
      : await listPublicChallenges({ mode: params.mode });

  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, limit);
  const sessionId = crypto.randomUUID();
  const modeToStore: GameMode = params.mode ?? (shuffled[0]?.mode || 'TRIVIA');
  const difficultyToStore: Difficulty = params.difficulty ?? 'BEGINNER';

  if (hasDatabase && db) {
    await db.insert(gameSessions).values({
      id: sessionId,
      userId: params.userId,
      mode: modeToStore,
      categorySlug: params.categorySlug ?? null,
      difficulty: difficultyToStore,
      practiceMode: Boolean(params.practiceMode),
      challengeIds: shuffled.map((c) => c.externalId),
      totalQuestions: shuffled.length,
      heartsLeft: params.practiceMode ? 99 : 3,
    });
  } else {
    getMemorySessions().set(sessionId, {
      id: sessionId,
      userId: params.userId,
      mode: modeToStore,
      categorySlug: params.categorySlug ?? null,
      difficulty: difficultyToStore,
      practiceMode: Boolean(params.practiceMode),
      challengeIds: shuffled.map((c) => c.externalId),
      answeredIds: new Set(),
      score: 0,
      xpEarned: 0,
      correctCount: 0,
      heartsLeft: params.practiceMode ? 99 : 3,
      streakInSession: 0,
      startedAt: new Date().toISOString(),
    });
  }

  return {
    sessionId,
    practiceMode: Boolean(params.practiceMode),
    heartsLeft: params.practiceMode ? 99 : 3,
    challenges: shuffled,
  };
}

export async function submitSessionAnswer(params: {
  sessionId: string;
  challengeExternalId: string;
  submittedAnswer: unknown;
}) {
  if (hasDatabase && db) {
    const [session] = await db
      .select()
      .from(gameSessions)
      .where(eq(gameSessions.id, params.sessionId))
      .limit(1);

    if (!session) return { error: 'SESSION_NOT_FOUND' as const };
    if (!session.challengeIds.includes(params.challengeExternalId)) {
      return { error: 'CHALLENGE_NOT_IN_SESSION' as const };
    }

    const existingAns = await db
      .select()
      .from(sessionAnswers)
      .where(
        and(
          eq(sessionAnswers.sessionId, params.sessionId),
          eq(sessionAnswers.challengeExternalId, params.challengeExternalId)
        )
      )
      .limit(1);

    if (existingAns.length > 0) {
      return { error: 'ALREADY_ANSWERED' as const };
    }

    const [ch] = await db
      .select()
      .from(challenges)
      .where(eq(challenges.externalId, params.challengeExternalId))
      .limit(1);

    if (!ch) return { error: 'CHALLENGE_NOT_FOUND' as const };

    const result = validateAnswer(
      {
        externalId: ch.externalId,
        categorySlug: ch.categorySlug,
        mode: ch.mode,
        difficulty: ch.difficulty,
        status: ch.status,
        promptEs: ch.promptEs,
        promptEn: ch.promptEn,
        optionsEs: ch.optionsEs,
        optionsEn: ch.optionsEn,
        answerKey: ch.answerKey,
        cluesEs: ch.cluesEs,
        cluesEn: ch.cluesEn,
        explanationEs: ch.explanationEs,
        explanationEn: ch.explanationEn,
        bibleRef: ch.bibleRef,
        xpReward: ch.xpReward,
      },
      params.submittedAnswer,
      session.correctCount
    );

    await db.insert(sessionAnswers).values({
      sessionId: params.sessionId,
      challengeExternalId: params.challengeExternalId,
      submittedAnswer: params.submittedAnswer as Record<string, unknown>,
      isCorrect: result.isCorrect,
      xpAwarded: result.xpAwarded,
    });

    const newHearts = session.practiceMode
      ? session.heartsLeft
      : result.isCorrect
        ? session.heartsLeft
        : Math.max(0, session.heartsLeft - 1);

    const newXp = session.xpEarned + result.xpAwarded;
    const newCorrect = session.correctCount + (result.isCorrect ? 1 : 0);

    await db
      .update(gameSessions)
      .set({
        score: session.score + (result.isCorrect ? 10 : 0),
        xpEarned: newXp,
        correctCount: newCorrect,
        heartsLeft: newHearts,
      })
      .where(eq(gameSessions.id, params.sessionId));

    if (session.userId) {
      const [prog] = await db
        .select()
        .from(userProgress)
        .where(eq(userProgress.userId, session.userId))
        .limit(1);

      const todayIso = new Date().toISOString().slice(0, 10);
      if (prog) {
        const updatedXp = prog.xp + result.xpAwarded;
        await db
          .update(userProgress)
          .set({
            xp: updatedXp,
            level: calculateLevel(updatedXp),
            streakDays: computeNextStreak(prog.lastPlayedDate, prog.streakDays, todayIso),
            totalCorrect: prog.totalCorrect + (result.isCorrect ? 1 : 0),
            totalPlayed: prog.totalPlayed + 1,
            lastPlayedDate: todayIso,
          })
          .where(eq(userProgress.userId, session.userId));
      }
    }

    return {
      ...result,
      heartsLeft: newHearts,
      sessionXp: newXp,
      sessionCorrect: newCorrect,
    };
  }

  // In-memory demo mode
  const session = getMemorySessions().get(params.sessionId);
  if (!session) return { error: 'SESSION_NOT_FOUND' as const };
  if (!session.challengeIds.includes(params.challengeExternalId)) {
    return { error: 'CHALLENGE_NOT_IN_SESSION' as const };
  }
  if (session.answeredIds.has(params.challengeExternalId)) {
    return { error: 'ALREADY_ANSWERED' as const };
  }

  const ch = getMemoryChallenges().find((c) => c.externalId === params.challengeExternalId);
  if (!ch) return { error: 'CHALLENGE_NOT_FOUND' as const };

  const result = validateAnswer(ch, params.submittedAnswer, session.streakInSession);
  session.answeredIds.add(params.challengeExternalId);
  if (result.isCorrect) {
    session.streakInSession += 1;
    session.correctCount += 1;
    session.score += 10;
    session.xpEarned += result.xpAwarded;
  } else {
    session.streakInSession = 0;
    if (!session.practiceMode) {
      session.heartsLeft = Math.max(0, session.heartsLeft - 1);
    }
  }

  return {
    ...result,
    heartsLeft: session.heartsLeft,
    sessionXp: session.xpEarned,
    sessionCorrect: session.correctCount,
  };
}

export async function getLeaderboard(): Promise<LeaderboardEntryDTO[]> {
  if (hasDatabase && db) {
    const rows = await db
      .select({
        alias: users.alias,
        avatar: users.avatar,
        xp: userProgress.xp,
        level: userProgress.level,
        streakDays: userProgress.streakDays,
      })
      .from(userProgress)
      .innerJoin(users, eq(userProgress.userId, users.id))
      .orderBy(desc(userProgress.xp))
      .limit(25);

    if (rows.length > 0) {
      return rows.map((r, i) => ({
        rank: i + 1,
        alias: r.alias,
        avatar: r.avatar,
        xp: r.xp,
        level: r.level,
        streakDays: r.streakDays,
      }));
    }
  }

  return getMemoryLeaderboard();
}
