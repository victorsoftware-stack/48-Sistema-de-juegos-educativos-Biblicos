'use client';

import Link from 'next/link';
import { BookOpen, Globe, Moon, Sun, Volume2, VolumeX, Type } from 'lucide-react';
import { useApp } from './AppProvider';
import { getCopy } from '@/lib/i18n';

export function Navbar() {
  const { lang, setLang, theme, toggleTheme, soundEnabled, toggleSound, cycleFontScale } = useApp();
  const t = getCopy(lang);

  return (
    <header className="sticky top-0 z-40 border-b border-parchment-200/80 dark:border-slate-800 bg-parchment-50/85 dark:bg-serene-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-parchment-500 to-serene-600 text-white shadow-sm group-hover:scale-105 transition-transform">
            <BookOpen className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="font-serif text-lg font-bold text-slate-900 dark:text-parchment-100">
              {t.brand}
            </div>
            <div className="hidden sm:block text-xs text-slate-500 dark:text-slate-400">
              {t.tagline}
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-200">
          <Link href="/" className="hover:text-serene-600 dark:hover:text-parchment-300 transition-colors">
            {t.nav.home}
          </Link>
          <Link href="/play" className="hover:text-serene-600 dark:hover:text-parchment-300 transition-colors">
            {t.nav.play}
          </Link>
          <Link href="/leaderboard" className="hover:text-serene-600 dark:hover:text-parchment-300 transition-colors">
            {t.nav.leaderboard}
          </Link>
          <Link href="/admin" className="hover:text-serene-600 dark:hover:text-parchment-300 transition-colors">
            {t.nav.admin}
          </Link>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={cycleFontScale}
            title="Font size"
            aria-label="Toggle font size"
            className="rounded-lg p-2 text-slate-600 hover:bg-parchment-200/70 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            <Type className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-label="Toggle sound"
            className="rounded-lg p-2 text-slate-600 hover:bg-parchment-200/70 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            className="flex items-center gap-1 rounded-lg border border-parchment-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-parchment-200/60 dark:hover:bg-slate-800 transition-colors"
            aria-label="Switch language"
          >
            <Globe className="h-3.5 w-3.5" />
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-parchment-300 dark:border-slate-700 p-2 text-slate-700 dark:text-parchment-200 hover:bg-parchment-200/60 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <nav className="flex md:hidden items-center justify-around border-t border-parchment-200/70 dark:border-slate-800 py-2 text-xs font-medium">
        <Link href="/" className="px-2 py-1 hover:text-serene-600 dark:hover:text-parchment-300">
          {t.nav.home}
        </Link>
        <Link href="/play" className="px-2 py-1 hover:text-serene-600 dark:hover:text-parchment-300">
          {t.nav.play}
        </Link>
        <Link href="/leaderboard" className="px-2 py-1 hover:text-serene-600 dark:hover:text-parchment-300">
          {t.nav.leaderboard}
        </Link>
        <Link href="/admin" className="px-2 py-1 hover:text-serene-600 dark:hover:text-parchment-300">
          {t.nav.admin}
        </Link>
      </nav>
    </header>
  );
}
