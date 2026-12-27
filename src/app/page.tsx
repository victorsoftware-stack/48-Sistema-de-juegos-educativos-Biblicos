'use client';

import Link from 'next/link';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Feather,
  HelpCircle,
  Layers,
  ListOrdered,
  Play,
  ScrollText,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { getCopy } from '@/lib/i18n';
import { SEED_BADGES, SEED_CATEGORIES, SEED_PATHS } from '@/lib/seed-data';
import type { GameMode } from '@/lib/types';

const MODE_META: { mode: GameMode; icon: React.ComponentType<{ className?: string }>; accent: string }[] = [
  { mode: 'TRIVIA', icon: HelpCircle, accent: 'from-serene-500 to-indigo-600' },
  { mode: 'VERSE_FILL', icon: BookOpen, accent: 'from-parchment-500 to-amber-600' },
  { mode: 'GUESS_CLUES', icon: Sparkles, accent: 'from-olive-500 to-emerald-600' },
  { mode: 'TIMELINE', icon: ListOrdered, accent: 'from-sky-500 to-blue-600' },
  { mode: 'MEMORY', icon: Layers, accent: 'from-violet-500 to-purple-600' },
  { mode: 'TRUE_FALSE', icon: CheckCircle2, accent: 'from-teal-500 to-emerald-600' },
];

export default function HomePage() {
  const { lang } = useApp();
  const t = getCopy(lang);

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-parchment-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/75 p-8 sm:p-12 shadow-sm">
        <div className="max-w-3xl space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-parchment-100 dark:bg-serene-900/80 border border-parchment-300/70 dark:border-slate-700 px-3.5 py-1 text-xs font-semibold text-parchment-800 dark:text-parchment-200">
            <Sparkles className="h-3.5 w-3.5 text-parchment-600 dark:text-parchment-300" />
            {t.hero.badge}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            {t.hero.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.hero.subtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/play"
              className="inline-flex items-center gap-2 rounded-xl bg-serene-600 hover:bg-serene-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors"
            >
              <Play className="h-4 w-4" />
              {t.hero.ctaPlay}
            </Link>
            <a
              href="#rutas"
              className="inline-flex items-center gap-2 rounded-xl border border-parchment-300 dark:border-slate-700 bg-parchment-50 dark:bg-slate-800 hover:bg-parchment-100 dark:hover:bg-slate-700 px-6 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors"
            >
              <Compass className="h-4 w-4" />
              {t.hero.ctaPaths}
            </a>
          </div>
        </div>
      </section>

      {/* 6 Game Modes */}
      <section className="space-y-5">
        <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
          {t.modesTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODE_META.map(({ mode, icon: Icon, accent }) => (
            <Link
              key={mode}
              href={`/play?mode=${mode}`}
              className="group rounded-2xl border border-parchment-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 p-5 shadow-sm hover:shadow-md hover:border-parchment-400 dark:hover:border-serene-600 transition-all"
            >
              <div className="flex items-start justify-between">
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-white shadow-sm`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-serene-600 dark:text-parchment-300 group-hover:translate-x-0.5 transition-transform">
                  {t.nav.play} →
                </span>
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-slate-900 dark:text-white">
                {t.modeNames[mode]}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {t.modeDesc[mode]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Learning Paths */}
      <section id="rutas" className="space-y-5">
        <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
          {t.pathsTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SEED_PATHS.map((path) => (
            <Link
              key={path.slug}
              href={`/play?mode=${path.recommendedMode}&category=${path.categorySlug}&difficulty=${path.difficulty}`}
              className="rounded-2xl border border-parchment-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 p-5 hover:border-olive-500 dark:hover:border-olive-500 transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                    {lang === 'es' ? path.titleEs : path.titleEn}
                  </h3>
                  <span className="rounded-full bg-olive-100 dark:bg-olive-700/30 px-2.5 py-0.5 text-xs font-semibold text-olive-700 dark:text-olive-100">
                    {t.difficultyNames[path.difficulty]}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {lang === 'es' ? path.descriptionEs : path.descriptionEn}
                </p>
              </div>
              <div className="text-xs font-semibold text-serene-600 dark:text-parchment-300">
                {t.modeNames[path.recommendedMode]} • {t.startGame} →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-5">
        <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
          {t.categoriesTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SEED_CATEGORIES.map((cat) => {
            const Icon =
              cat.icon === 'scroll'
                ? ScrollText
                : cat.icon === 'sun'
                  ? Sun
                  : cat.icon === 'users'
                    ? Users
                    : cat.icon === 'feather'
                      ? Feather
                      : Compass;
            return (
              <Link
                key={cat.slug}
                href={`/play?category=${cat.slug}`}
                className="rounded-xl border border-parchment-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-4 text-center hover:border-parchment-400 transition-colors"
              >
                <Icon className="mx-auto h-6 w-6 text-parchment-600 dark:text-parchment-300" />
                <div className="mt-2 font-semibold text-sm text-slate-900 dark:text-white">
                  {lang === 'es' ? cat.nameEs : cat.nameEn}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {cat.testament === 'OLD'
                    ? lang === 'es'
                      ? 'Antiguo Testamento'
                      : 'Old Testament'
                    : cat.testament === 'NEW'
                      ? lang === 'es'
                        ? 'Nuevo Testamento'
                        : 'New Testament'
                      : lang === 'es'
                        ? 'Ambos Testamentos'
                        : 'Both Testaments'}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Badges preview */}
      <section className="rounded-2xl border border-parchment-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Award className="h-5 w-5 text-parchment-600 dark:text-parchment-300" />
          <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
            {lang === 'es' ? 'Insignias y Logros' : 'Badges & Achievements'}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SEED_BADGES.map((badge) => (
            <div
              key={badge.slug}
              className="rounded-xl border border-parchment-200/80 dark:border-slate-800 bg-parchment-50/70 dark:bg-slate-800/50 p-3.5"
            >
              <div className="font-semibold text-sm text-slate-900 dark:text-white">
                {lang === 'es' ? badge.nameEs : badge.nameEn}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {lang === 'es' ? badge.descriptionEs : badge.descriptionEn}
              </div>
              <div className="mt-2 inline-block rounded-full bg-parchment-200/80 dark:bg-slate-700 px-2 py-0.5 text-[11px] font-semibold text-parchment-800 dark:text-parchment-200">
                {badge.minXp} XP
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
