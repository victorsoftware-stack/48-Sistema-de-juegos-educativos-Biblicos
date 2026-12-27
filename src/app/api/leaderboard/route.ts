import { NextResponse } from 'next/server';
import { getLeaderboard } from '@/lib/data-store';

export async function GET() {
  const entries = await getLeaderboard();
  return NextResponse.json({ leaderboard: entries });
}
