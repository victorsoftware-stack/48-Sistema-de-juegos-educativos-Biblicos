'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  CheckCircle2,
  Heart,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from './AppProvider';
import { getCopy } from '@/lib/i18n';
import { SEED_CATEGORIES } from '@/lib/seed-data';
import type { AnswerValidationResult, Difficulty, GameMode, PublicChallengeDTO } from '@/lib/types';

interface GameClientProps {
  initialMode?: GameMode;
  initialCategory?: string;
  initialDifficulty?: Difficulty;
}

const ALL_MODES: GameMode[] = [
  'TRIVIA',
  'VERSE_FILL',
  'GUESS_CLUES',
  'TIMELINE',
  'MEMORY',
  'TRUE_FALSE',
];

export function GameClient({ initialMode, initialCategory, initialDifficulty }: GameClientProps) {
  const { lang, playTone, speakText } = useApp();
  const t = getCopy(lang);

  const [selectedMode, setSelectedMode] = useState<GameMode | ''>(initialMode || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || '');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | ''>(initialDifficulty || '');
  const [practiceMode, setPracticeMode] = useState(true);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [challenges, setChallenges] = useState<PublicChallengeDTO[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [heartsLeft, setHeartsLeft] = useState(99);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<AnswerValidationResult | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [cluesShown, setCluesShown] = useState(1);

  // Timeline state
  const [timelineOrder, setTimelineOrder] = useState<number[]>([]);

  // Memory state
  const [memorySelected, setMemorySelected] = useState<number | null>(null);
  const [memoryPairs, setMemoryPairs] = useState<Record<string, string>>({});

  const currentChallenge = challenges[currentIndex] || null;

  useEffect(() => {
    if (!currentChallenge) return;
    setFeedback(null);
    setSelectedOption(null);
    setCluesShown(1);
    setMemorySelected(null);
    setMemoryPairs({});
    if (currentChallenge.mode === 'TIMELINE') {
      const opts = lang === 'es' ? currentChallenge.optionsEs : currentChallenge.optionsEn;
      setTimelineOrder(opts.map((_, idx) => idx));
    }
  }, [currentIndex, currentChallenge, lang]);

  const startGame = async () => {
    playTone('click');
    setLoading(true);
    setErrorMsg(null);
    setFinished(false);
    setSessionXp(0);
    setSessionCorrect(0);
    setCurrentIndex(0);
    setFeedback(null);

    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: selectedMode || undefined,
          categorySlug: selectedCategory || undefined,
          difficulty: selectedDifficulty || undefined,
          practiceMode,
          limit: 6,
        }),
      });
      if (!res.ok) throw new Error('Failed to start session');
      const data = await res.json();
      setSessionId(data.sessionId);
      setChallenges(data.challenges || []);
      setHeartsLeft(data.heartsLeft ?? 3);
    } catch {
      setErrorMsg(lang === 'es' ? 'No se pudo iniciar la partida.' : 'Could not start game session.');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async (answerPayload: unknown) => {
    if (!sessionId || !currentChallenge || feedback) return;
    try {
      const res = await fetch(`/api/sessions/${sessionId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeExternalId: currentChallenge.externalId,
          submittedAnswer: answerPayload,
        }),
      });
      if (!res.ok) throw new Error('Validation error');
      const data = await res.json();
      setFeedback(data);
      setSessionXp(data.sessionXp ?? sessionXp);
      setSessionCorrect(data.sessionCorrect ?? sessionCorrect);
      setHeartsLeft(data.heartsLeft ?? heartsLeft);
      playTone(data.isCorrect ? 'correct' : 'wrong');
    } catch {
      setErrorMsg(lang === 'es' ? 'Error validando la respuesta.' : 'Error validating answer.');
    }
  };

  const handleNext = () => {
    playTone('click');
    if (currentIndex + 1 >= challenges.length || (!practiceMode && heartsLeft <= 0)) {
      setFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  const moveTimelineItem = (pos: number, direction: -1 | 1) => {
    const nextPos = pos + direction;
    if (nextPos < 0 || nextPos >= timelineOrder.length) return;
    const copy = [...timelineOrder];
    const tmp = copy[pos];
    copy[pos] = copy[nextPos];
    copy[nextPos] = tmp;
    setTimelineOrder(copy);
  };

  const handleMemoryCardClick = (idx: number) => {
    if (feedback) return;
    const alreadyMatched = Object.entries(memoryPairs).some(
      ([k, v]) => Number(k) === idx || Number(v) === idx
    );
    if (alreadyMatched) return;

    playTone('click');
    if (memorySelected === null) {
      setMemorySelected(idx);
      return;
    }
    if (memorySelected === idx) {
      setMemorySelected(null);
      return;
    }

    const low = Math.min(memorySelected, idx);
    const high = Math.max(memorySelected, idx);
    const updated = { ...memoryPairs, [String(low)]: String(high) };
    setMemoryPairs(updated);
    setMemorySelected(null);

    const totalPairs = Math.floor(
      (lang === 'es' ? currentChallenge!.optionsEs.length : currentChallenge!.optionsEn.length) / 2
    );
    if (Object.keys(updated).length === totalPairs) {
      void submitAnswer(updated);
    }
  };

  // SETUP SCREEN
  if (!sessionId) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-parchment-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {lang === 'es' ? 'Configurar Partida' : 'Configure Session'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {lang === 'es'
              ? 'Elige una modalidad, categoría y dificultad, o deja todo en aleatorio.'
              : 'Choose a mode, category, and difficulty, or leave blank for a mixed session.'}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              {lang === 'es' ? 'Modalidad' : 'Game Mode'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedMode('')}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  selectedMode === ''
                    ? 'border-serene-600 bg-serene-50 dark:bg-serene-900/60 text-serene-700 dark:text-parchment-200'
                    : 'border-parchment-200 dark:border-slate-700 hover:bg-parchment-50 dark:hover:bg-slate-800'
                }`}
              >
                {lang === 'es' ? 'Todas (Mixto)' : 'All (Mixed)'}
              </button>
              {ALL_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSelectedMode(m)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    selectedMode === m
                      ? 'border-serene-600 bg-serene-50 dark:bg-serene-900/60 text-serene-700 dark:text-parchment-200'
                      : 'border-parchment-200 dark:border-slate-700 hover:bg-parchment-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.modeNames[m]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                {lang === 'es' ? 'Categoría' : 'Category'}
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-xl border border-parchment-300 dark:border-slate-700 bg-parchment-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
              >
                <option value="">{lang === 'es' ? 'Todas las categorías' : 'All categories'}</option>
                {SEED_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {lang === 'es' ? c.nameEs : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                {lang === 'es' ? 'Dificultad' : 'Difficulty'}
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value as Difficulty | '')}
                className="w-full rounded-xl border border-parchment-300 dark:border-slate-700 bg-parchment-50 dark:bg-slate-800 px-3 py-2.5 text-sm"
              >
                <option value="">{lang === 'es' ? 'Todos los niveles' : 'All levels'}</option>
                <option value="BEGINNER">{t.difficultyNames.BEGINNER}</option>
                <option value="INTERMEDIATE">{t.difficultyNames.INTERMEDIATE}</option>
                <option value="ADVANCED">{t.difficultyNames.ADVANCED}</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-parchment-200 dark:border-slate-800 bg-parchment-50/70 dark:bg-slate-800/50 p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={practiceMode}
              onChange={(e) => setPracticeMode(e.target.checked)}
              className="h-4 w-4 rounded accent-serene-600"
            />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {t.practiceMode}
            </span>
          </label>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 p-3 text-sm text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          onClick={startGame}
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-serene-600 hover:bg-serene-700 disabled:opacity-60 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors"
        >
          <Play className="h-4 w-4" />
          {loading ? t.loading : t.startGame}
        </button>
      </div>
    );
  }

  // SUMMARY SCREEN
  if (finished) {
    const accuracy = challenges.length > 0 ? Math.round((sessionCorrect / challenges.length) * 100) : 0;
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-parchment-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-8 text-center shadow-sm space-y-6">
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-parchment-400 to-serene-600 text-white shadow">
          <Award className="h-8 w-8" />
        </span>
        <h2 className="font-serif text-3xl font-bold text-slate-900 dark:text-white">
          {t.summaryTitle}
        </h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-parchment-50 dark:bg-slate-800 p-4">
            <div className="text-2xl font-bold text-parchment-700 dark:text-parchment-300">
              +{sessionXp}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.xpEarned}</div>
          </div>
          <div className="rounded-2xl bg-parchment-50 dark:bg-slate-800 p-4">
            <div className="text-2xl font-bold text-olive-600 dark:text-emerald-400">
              {accuracy}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{t.accuracy}</div>
          </div>
          <div className="rounded-2xl bg-parchment-50 dark:bg-slate-800 p-4">
            <div className="text-2xl font-bold text-serene-600 dark:text-sky-400">
              {sessionCorrect}/{challenges.length}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'es' ? 'Aciertos' : 'Correct'}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setSessionId(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-serene-600 hover:bg-serene-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            {t.playAgain}
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-parchment-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-parchment-100 dark:hover:bg-slate-800 transition-colors"
          >
            {t.backHome}
          </Link>
        </div>
      </div>
    );
  }

  if (!currentChallenge) return null;

  const prompt = lang === 'es' ? currentChallenge.promptEs : currentChallenge.promptEn;
  const options = lang === 'es' ? currentChallenge.optionsEs : currentChallenge.optionsEn;
  const clues = lang === 'es' ? currentChallenge.cluesEs : currentChallenge.cluesEn;
  const progressPct = ((currentIndex + (feedback ? 1 : 0)) / Math.max(challenges.length, 1)) * 100;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Top status bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-parchment-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-serene-100 dark:bg-serene-900/70 px-2.5 py-1 text-serene-700 dark:text-serene-100">
            {t.modeNames[currentChallenge.mode]}
          </span>
          <span className="rounded-full bg-parchment-100 dark:bg-slate-800 px-2.5 py-1 text-parchment-800 dark:text-parchment-200">
            {t.difficultyNames[currentChallenge.difficulty]}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold">
          <span className="inline-flex items-center gap-1 text-parchment-700 dark:text-parchment-300">
            <Sparkles className="h-4 w-4" /> {sessionXp} XP
          </span>
          {!practiceMode && (
            <span className="inline-flex items-center gap-1 text-rose-500">
              <Heart className="h-4 w-4 fill-rose-500" /> {heartsLeft}
            </span>
          )}
          <span className="text-slate-500 dark:text-slate-400">
            {currentIndex + 1}/{challenges.length}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-parchment-200/80 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-parchment-500 to-serene-600 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Challenge card */}
      <div className="rounded-3xl border border-parchment-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/80 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            {prompt}
          </h2>
          <button
            type="button"
            onClick={() => speakText(prompt)}
            className="shrink-0 rounded-xl border border-parchment-200 dark:border-slate-700 p-2.5 text-slate-600 hover:bg-parchment-100 dark:text-slate-300 dark:hover:bg-slate-800"
            title={t.readAloud}
            aria-label={t.readAloud}
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        {/* Progressive Clues for GUESS_CLUES */}
        {currentChallenge.mode === 'GUESS_CLUES' && clues.length > 0 && (
          <div className="space-y-2 rounded-2xl bg-parchment-50 dark:bg-slate-800/60 border border-parchment-200 dark:border-slate-700 p-4">
            {clues.slice(0, cluesShown).map((clue, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                <Lightbulb className="h-4 w-4 mt-0.5 shrink-0 text-parchment-600 dark:text-parchment-300" />
                <span>
                  <strong>{lang === 'es' ? `Pista ${idx + 1}:` : `Clue ${idx + 1}:`}</strong> {clue}
                </span>
              </div>
            ))}
            {cluesShown < clues.length && !feedback && (
              <button
                type="button"
                onClick={() => setCluesShown((c) => c + 1)}
                className="text-xs font-semibold text-serene-600 dark:text-parchment-300 hover:underline pt-1"
              >
                + {t.hint}
              </button>
            )}
          </div>
        )}

        {/* Multiple choice / Verse fill / Guess clues / True-False */}
        {(['TRIVIA', 'VERSE_FILL', 'GUESS_CLUES', 'TRUE_FALSE'] as GameMode[]).includes(
          currentChallenge.mode
        ) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => {
                    setSelectedOption(idx);
                    void submitAnswer(idx);
                  }}
                  className={`rounded-2xl border p-4 text-left text-sm sm:text-base font-medium transition-all ${
                    feedback
                      ? isSelected
                        ? feedback.isCorrect
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100'
                          : 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100'
                        : 'border-parchment-200 dark:border-slate-800 opacity-70'
                      : 'border-parchment-300 dark:border-slate-700 bg-parchment-50/50 dark:bg-slate-800/50 hover:border-serene-500 hover:bg-serene-50/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="inline-flex h-6 w-6 mr-2.5 items-center justify-center rounded-full bg-white dark:bg-slate-700 border border-parchment-300 dark:border-slate-600 text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {/* Timeline Ordering */}
        {currentChallenge.mode === 'TIMELINE' && (
          <div className="space-y-3">
            {timelineOrder.map((optIdx, pos) => (
              <div
                key={optIdx}
                className="flex items-center justify-between gap-3 rounded-2xl border border-parchment-300 dark:border-slate-700 bg-parchment-50/60 dark:bg-slate-800/60 px-4 py-3"
              >
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-serene-600 text-white text-xs font-bold">
                    {pos + 1}
                  </span>
                  <span>{options[optIdx]}</span>
                </div>
                {!feedback && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveTimelineItem(pos, -1)}
                      disabled={pos === 0}
                      className="rounded-lg p-1.5 hover:bg-parchment-200 dark:hover:bg-slate-700 disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveTimelineItem(pos, 1)}
                      disabled={pos === timelineOrder.length - 1}
                      className="rounded-lg p-1.5 hover:bg-parchment-200 dark:hover:bg-slate-700 disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
            {!feedback && (
              <button
                type="button"
                onClick={() => void submitAnswer(timelineOrder)}
                className="mt-2 rounded-xl bg-serene-600 hover:bg-serene-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                {t.submitOrder}
              </button>
            )}
          </div>
        )}

        {/* Memory Pairs */}
        {currentChallenge.mode === 'MEMORY' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'es'
                ? 'Haz clic en dos tarjetas para formar cada pareja.'
                : 'Click two cards to form each pair.'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {options.map((opt, idx) => {
                const isSelected = memorySelected === idx;
                const isMatched = Object.entries(memoryPairs).some(
                  ([k, v]) => Number(k) === idx || Number(v) === idx
                );
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleMemoryCardClick(idx)}
                    className={`rounded-2xl border p-4 text-center text-sm font-semibold transition-all ${
                      isMatched
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                        : isSelected
                          ? 'border-serene-600 bg-serene-50 dark:bg-serene-900/60 ring-2 ring-serene-400'
                          : 'border-parchment-300 dark:border-slate-700 bg-parchment-50 dark:bg-slate-800 hover:border-parchment-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {Object.keys(memoryPairs).length > 0 && !feedback && (
              <button
                type="button"
                onClick={() => {
                  setMemoryPairs({});
                  setMemorySelected(null);
                }}
                className="text-xs font-semibold text-slate-500 hover:underline"
              >
                {lang === 'es' ? 'Reiniciar parejas' : 'Reset pairs'}
              </button>
            )}
          </div>
        )}

        {/* Didactic Feedback & Bible Reference */}
        {feedback && (
          <div
            className={`rounded-2xl border p-5 space-y-2.5 ${
              feedback.isCorrect
                ? 'border-emerald-300 bg-emerald-50/90 dark:border-emerald-800 dark:bg-emerald-950/40'
                : 'border-amber-300 bg-amber-50/90 dark:border-amber-800 dark:bg-amber-950/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                )}
                <span className="text-slate-900 dark:text-white">
                  {feedback.isCorrect ? `${t.correct} (+${feedback.xpAwarded} XP)` : t.incorrect}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 dark:bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <BookOpen className="h-3.5 w-3.5 text-parchment-600 dark:text-parchment-300" />
                {feedback.bibleRef}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {lang === 'es' ? feedback.explanationEs : feedback.explanationEn}
            </p>
            {!feedback.isCorrect && (feedback.correctAnswerDisplayEs || feedback.correctAnswerDisplayEn) && (
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {lang === 'es' ? 'Respuesta correcta: ' : 'Correct answer: '}
                {lang === 'es' ? feedback.correctAnswerDisplayEs : feedback.correctAnswerDisplayEn}
              </p>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleNext}
                className="rounded-xl bg-serene-600 hover:bg-serene-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                {currentIndex + 1 >= challenges.length ? t.finish : t.next} →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
