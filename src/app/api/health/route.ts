import { NextResponse } from 'next/server';
import { hasDatabase } from '@/db';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'sistema-juegos-educativos-biblicos',
    database: hasDatabase ? 'neon-postgres' : 'demo-memory',
    timestamp: new Date().toISOString(),
  });
}
