import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createChallengeRecord, listPublicChallenges } from '@/lib/data-store';
import { getCurrentSession } from '@/lib/auth';
import type { Difficulty, GameMode } from '@/lib/types';

const createChallengeSchema = z.object({
  externalId: z.string().min(3).max(60).optional(),
  categorySlug: z.string().min(2).max(50),
  mode: z.enum(['TRIVIA', 'VERSE_FILL', 'GUESS_CLUES', 'TIMELINE', 'MEMORY', 'TRUE_FALSE']),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  promptEs: z.string().min(5).max(500),
  promptEn: z.string().min(5).max(500),
  optionsEs: z.array(z.string().min(1).max(200)).min(2).max(10),
  optionsEn: z.array(z.string().min(1).max(200)).min(2).max(10),
  answerKey: z.union([z.number(), z.string(), z.array(z.number()), z.record(z.string())]),
  cluesEs: z.array(z.string()).default([]),
  cluesEn: z.array(z.string()).default([]),
  explanationEs: z.string().min(5).max(800),
  explanationEn: z.string().min(5).max(800),
  bibleRef: z.string().min(2).max(100),
  xpReward: z.number().int().min(5).max(100).default(20),
});

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const mode = searchParams.get('mode') as GameMode | null;
  const categorySlug = searchParams.get('category') || undefined;
  const difficulty = searchParams.get('difficulty') as Difficulty | null;

  const list = await listPublicChallenges({
    mode: mode || undefined,
    categorySlug,
    difficulty: difficulty || undefined,
  });

  return NextResponse.json({ challenges: list });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session || (session.role !== 'ADMIN' && session.role !== 'TEACHER')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createChallengeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const externalId = parsed.data.externalId || `cms-${Date.now()}`;
    const created = await createChallengeRecord({
      ...parsed.data,
      externalId,
      status: 'PUBLISHED',
    });

    return NextResponse.json({ challenge: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
