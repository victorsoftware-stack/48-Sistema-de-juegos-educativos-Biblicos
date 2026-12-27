import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { submitSessionAnswer } from '@/lib/data-store';

const answerSchema = z.object({
  challengeExternalId: z.string().min(1).max(100),
  submittedAnswer: z.unknown(),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: 'Invalid session id' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = answerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid answer payload' }, { status: 400 });
    }

    const result = await submitSessionAnswer({
      sessionId: id,
      challengeExternalId: parsed.data.challengeExternalId,
      submittedAnswer: parsed.data.submittedAnswer,
    });

    if ('error' in result) {
      const status =
        result.error === 'ALREADY_ANSWERED'
          ? 409
          : result.error === 'SESSION_NOT_FOUND' || result.error === 'CHALLENGE_NOT_FOUND'
            ? 404
            : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
