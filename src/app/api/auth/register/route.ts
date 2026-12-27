import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, hasDatabase } from '@/db';
import { users, userProgress } from '@/db/schema';
import { hashPassword, setSessionCookie } from '@/lib/auth';
import { eq } from 'drizzle-orm';

const registerSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(100),
  alias: z.string().min(2).max(24).regex(/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_ -]+$/),
  avatar: z.string().max(30).default('dove'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid registration data' }, { status: 400 });
    }

    if (!hasDatabase || !db) {
      return NextResponse.json(
        { error: 'DATABASE_URL not configured. You can play as Guest right now!' },
        { status: 503 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const [created] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        alias: parsed.data.alias,
        avatar: parsed.data.avatar,
        role: 'PLAYER',
      })
      .returning();

    await db.insert(userProgress).values({ userId: created.id });

    await setSessionCookie({
      userId: created.id,
      alias: created.alias,
      role: created.role,
      avatar: created.avatar,
    });

    return NextResponse.json(
      { user: { id: created.id, alias: created.alias, role: created.role, avatar: created.avatar } },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
