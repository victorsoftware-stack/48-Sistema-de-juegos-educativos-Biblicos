import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, hasDatabase } from '@/db';
import { users } from '@/db/schema';
import { setSessionCookie, verifyPassword } from '@/lib/auth';
import { eq } from 'drizzle-orm';

const loginSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(1).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
    }

    if (!hasDatabase || !db) {
      return NextResponse.json(
        { error: 'DATABASE_URL not configured. You can play as Guest right now!' },
        { status: 503 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await setSessionCookie({
      userId: user.id,
      alias: user.alias,
      role: user.role,
      avatar: user.avatar,
    });

    return NextResponse.json({
      user: { id: user.id, alias: user.alias, role: user.role, avatar: user.avatar },
    });
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
