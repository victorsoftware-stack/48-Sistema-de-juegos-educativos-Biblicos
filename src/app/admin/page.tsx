'use client';

import { useEffect, useState } from 'react';
import { Database, ShieldCheck } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { getCopy } from '@/lib/i18n';
import type { PublicChallengeDTO } from '@/lib/types';

export default function AdminPage() {
  const { lang } = useApp();
  const t = getCopy(lang);
  const [challenges, setChallenges] = useState<PublicChallengeDTO[]>([]);
  const [dbMode, setDbMode] = useState<string>('loading');

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setDbMode(d.database || 'demo-memory'))
      .catch(() => setDbMode('demo-memory'));

    fetch('/api/challenges')
      .then((r) => r.json())
      .then((d) => setChallenges(d.challenges || []))
      .catch(() => setChallenges([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-serene-600 text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {lang === 'es' ? 'Panel CMS Educativo' : 'Educational CMS Panel'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {lang === 'es'
                ? 'Banco de retos bilingües (ES/EN). La creación/edición está protegida por RBAC.'
                : 'Bilingual challenge bank (ES/EN). Creation/editing is protected by RBAC.'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-parchment-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold">
          <Database className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          {dbMode === 'neon-postgres' ? 'Neon PostgreSQL' : 'Demo Seed Mode'}
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-parchment-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-parchment-200 dark:border-slate-800 bg-parchment-50 dark:bg-slate-800/60 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">{lang === 'es' ? 'Modo' : 'Mode'}</th>
              <th className="px-4 py-3">{lang === 'es' ? 'Categoría' : 'Category'}</th>
              <th className="px-4 py-3">{lang === 'es' ? 'Pregunta' : 'Prompt'}</th>
              <th className="px-4 py-3">{lang === 'es' ? 'Cita' : 'Ref'}</th>
              <th className="px-4 py-3 text-right">XP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-parchment-100 dark:divide-slate-800">
            {challenges.map((ch) => (
              <tr key={ch.externalId} className="hover:bg-parchment-50/70 dark:hover:bg-slate-800/40">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{ch.externalId}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="rounded-full bg-serene-50 dark:bg-serene-900/60 px-2.5 py-0.5 text-xs font-semibold text-serene-700 dark:text-serene-200">
                    {t.modeNames[ch.mode]}
                  </span>
                </td>
                <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300">
                  {ch.categorySlug}
                </td>
                <td className="px-4 py-3 max-w-md truncate font-medium text-slate-900 dark:text-white">
                  {lang === 'es' ? ch.promptEs : ch.promptEn}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-xs text-parchment-700 dark:text-parchment-300 font-semibold">
                  {ch.bibleRef}
                </td>
                <td className="px-4 py-3 text-right font-bold text-slate-700 dark:text-slate-200">
                  {ch.xpReward}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
