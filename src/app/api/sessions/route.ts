import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { startGameSession } from '@/lib/data-store';
import { getCurrentSession } from '@/lib/auth';

const startSessionSchema = z.object({
  mode: z
    .enum(['TRIVIA', 'VERSE_FILL', 'GUESS_CLUES', 'TIMELINE', 'MEMORY', 'TRUE_FALSE'])
    .optional(),
  categorySlug: z.string().max(60).optional(),
  difficulty: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  practiceMode: z.boolean().optional(),
  limit: z.number().int().min(1).max(20).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = startSessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    const userSession = await getCurrentSession();
    const game = await startGameSession({
      userId: userSession?.userId ?? null,
      ...parsed.data,
    });

    return NextResponse.json(game, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Could not start session' }, { status: 500 });
  }
}
