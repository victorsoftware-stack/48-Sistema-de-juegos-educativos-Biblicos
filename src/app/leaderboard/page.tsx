'use client';

import { useEffect, useState } from 'react';
import { Crown, Flame, Trophy } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import type { LeaderboardEntryDTO } from '@/lib/types';

export default function LeaderboardPage() {
  const { lang } = useApp();
  const [entries, setEntries] = useState<LeaderboardEntryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((data) => setEntries(data.leaderboard || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-parchment-400 to-amber-600 text-white shadow-sm">
          <Trophy className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {lang === 'es' ? 'Tabla de Clasificación' : 'Leaderboard'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {lang === 'es'
              ? 'Solo se muestran alias públicos y avatares (cero datos personales).'
              : 'Only public aliases and avatars are shown (zero personal data).'}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-parchment-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {lang === 'es' ? 'Cargando ranking...' : 'Loading leaderboard...'}
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-parchment-200 dark:border-slate-800 bg-parchment-50 dark:bg-slate-800/60 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">{lang === 'es' ? 'Jugador' : 'Player'}</th>
                <th className="px-4 py-3">{lang === 'es' ? 'Nivel' : 'Level'}</th>
                <th className="px-4 py-3">{lang === 'es' ? 'Racha' : 'Streak'}</th>
                <th className="px-4 py-3 text-right">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-100 dark:divide-slate-800">
              {entries.map((e) => (
                <tr key={e.rank} className="hover:bg-parchment-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3.5 font-bold text-slate-700 dark:text-slate-200">
                    {e.rank === 1 ? (
                      <Crown className="h-5 w-5 text-amber-500" />
                    ) : (
                      e.rank
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                    {e.alias}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                    Lv. {e.level}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                      <Flame className="h-4 w-4" /> {e.streakDays}d
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold text-serene-600 dark:text-parchment-300">
                    {e.xp} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
