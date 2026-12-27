import { Suspense } from 'react';
import { GameClient } from '@/components/GameClient';
import type { Difficulty, GameMode } from '@/lib/types';

export default async function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; category?: string; difficulty?: string }>;
}) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="text-center py-12 text-sm text-slate-500">Cargando...</div>}>
      <GameClient
        initialMode={params.mode as GameMode | undefined}
        initialCategory={params.category}
        initialDifficulty={params.difficulty as Difficulty | undefined}
      />
    </Suspense>
  );
}
