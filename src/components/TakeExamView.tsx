import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { MODULES, getXpRankInfo } from '../data/curriculum';
import type { BossDifficulty } from '../data/gamificationData';
import { ALL_QUIZZES, MODULE_EXAMS, getExamQuestions } from '../data/quizzes';
import type { Module, QuizItem, UserProfile, UserProgress } from '../types';
import type { GameState } from '../utils/gameState';
import { isModuleExamUnlocked } from '../utils/progression';
import { Card, PageHeader } from './ui/Primitives';

interface TakeExamViewProps {
  modules?: Module[];
  quizzes?: QuizItem[];
  user: UserProfile;
  progress: UserProgress;
  gameState?: GameState;
  effectiveTotalPoints?: number;
  launchModuleId?: string | null;
  onClearLaunchModuleId?: () => void;
  onLockedExamClick?: (msg: string) => void;
  onProgressUpdated: (next: UserProgress) => void;
  onChangeBossDifficulty?: (difficulty: BossDifficulty) => void;
  onBossExamCompleted?: (info: {
    difficulty: BossDifficulty;
    passed: boolean;
    percentage: number;
    moduleId: string;
  }) => void;
}

type ExamFilterTab = 'all' | 'available' | 'passed' | 'locked';
type ReviewFilter = 'all' | 'incorrect' | 'correct';

interface ActiveExamSession {
  examId: string;
  moduleId: string;
  moduleOrder: number;
  moduleTitle: string;
  title: string;
  difficulty: BossDifficulty;
  questions: QuizItem[];
}

function formatElapsed(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TakeExamView({
  modules = MODULES,
  quizzes = ALL_QUIZZES,
  user,
  progress,
  gameState,
  effectiveTotalPoints,
  launchModuleId,
  onClearLaunchModuleId,
  onLockedExamClick,
  onProgressUpdated,
  onChangeBossDifficulty,
  onBossExamCompleted,
}: TakeExamViewProps) {
  const [filterTab, setFilterTab] = useState<ExamFilterTab>('all');
  const [bossDifficulty, setBossDifficulty] = useState<BossDifficulty>(
    gameState?.bossDifficulty || 'hard'
  );
  const [activeSession, setActiveSession] = useState<ActiveExamSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [showNavigator, setShowNavigator] = useState(true);
  const [sessionResult, setSessionResult] = useState<{
    correctCount: number;
    total: number;
    percentage: number;
    passed: boolean;
    pointsEarned: number;
    durationSec: number;
    liveReview: boolean;
    difficulty: BossDifficulty;
  } | null>(null);

  useEffect(() => {
    if (gameState?.bossDifficulty) {
      setBossDifficulty(gameState.bossDifficulty);
    }
  }, [gameState?.bossDifficulty]);

  const handleSelectDifficulty = (diff: BossDifficulty) => {
    setBossDifficulty(diff);
    onChangeBossDifficulty?.(diff);
  };

  function getQuestionTopicLabel(q: QuizItem): string {
    const mod = modules.find((m) => m.id === q.moduleId);
    if (!mod) return q.moduleId;
    if (q.lessonId) {
      const les = mod.lessons.find((l) => l.id === q.lessonId);
      if (les) return `Module ${mod.order} · ${les.code} ${les.title}`;
    }
    if (q.kind === 'review') {
      return `Module ${mod.order} · Review (${mod.title})`;
    }
    return `Module ${mod.order} · Comprehensive Exam`;
  }

  function getExamQuestionsForModule(moduleId: string): QuizItem[] {
    const base = getExamQuestions(moduleId);
    const quizMap = new Map(quizzes.map((q) => [q.id, q]));
    const updatedBase = base.map((q) => quizMap.get(q.id) || q);
    const baseIds = new Set(updatedBase.map((q) => q.id));
    const extras = quizzes.filter((q) => q.moduleId === moduleId && !baseIds.has(q.id));
    return [...updatedBase, ...extras];
  }

  function openExamForModule(moduleId: string, overrideDiff?: BossDifficulty) {
    const exam = MODULE_EXAMS.find((e) => e.moduleId === moduleId);
    const mod = modules.find((m) => m.id === moduleId);
    const qs = getExamQuestionsForModule(moduleId);
    if (!exam || !mod || qs.length === 0) return;

    const existing = progress.bestQuizScores[exam.id];
    const gate = isModuleExamUnlocked(moduleId, modules, progress, user);
    if (!existing && !gate.unlocked) return;

    const diff = overrideDiff || bossDifficulty;
    setActiveSession({
      examId: exam.id,
      moduleId,
      moduleOrder: mod.order,
      moduleTitle: mod.title,
      title: exam.title,
      difficulty: diff,
      questions: qs,
    });
    setCurrentIdx(0);
    setAnswers({});
    setSubmitError(null);
    setReviewFilter('all');
    setStartedAtMs(Date.now());
    setElapsedSec(0);
    setTabSwitches(0);

    if (existing) {
      setSessionResult({
        correctCount: existing.score,
        total: existing.total,
        percentage: existing.percentage,
        passed: existing.passed,
        pointsEarned: existing.pointsEarned ?? existing.score * 10,
        durationSec: existing.durationSec ?? 0,
        liveReview: false,
        difficulty: diff,
      });
    } else {
      setSessionResult(null);
    }
  }

  useEffect(() => {
    if (!launchModuleId) return;
    openExamForModule(launchModuleId);
    onClearLaunchModuleId?.();
  }, [launchModuleId]);

  useEffect(() => {
    if (!activeSession || sessionResult) return;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.max(0, Math.round((Date.now() - startedAtMs) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSession, sessionResult, startedAtMs]);

  useEffect(() => {
    if (!activeSession || sessionResult) return;
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => prev + 1);
        void apiRequest('/api/integrity/event', {
          method: 'POST',
          body: {
            quizId: activeSession.examId,
            type: 'tab_switch',
            detail: `Focus left ${activeSession.title} window during 100-item exam.`,
          },
        }).catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [activeSession, sessionResult]);

  async function handleSubmitExam() {
    if (!activeSession || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));

    let correctCount = 0;
    for (const q of activeSession.questions) {
      if (answers[q.id] === q.correctIndex) correctCount += 1;
    }
    const total = activeSession.questions.length;
    const percentage = Math.round((correctCount / total) * 100);
    const passed = percentage >= 75;
    const pointsEarned = correctCount * 10;

    try {
      const res = await apiRequest<{ progress: UserProgress }>('/api/progress/quiz', {
        method: 'POST',
        body: {
          quizId: activeSession.examId,
          moduleId: activeSession.moduleId,
          kind: 'exam',
          score: correctCount,
          total,
          pointsEarned,
          durationSec,
          tabSwitches,
        },
      });
      onProgressUpdated(res.progress);
      setSessionResult({
        correctCount,
        total,
        percentage,
        passed,
        pointsEarned,
        durationSec,
        liveReview: true,
        difficulty: activeSession.difficulty,
      });
      onBossExamCompleted?.({
        difficulty: activeSession.difficulty,
        passed,
        percentage,
        moduleId: activeSession.moduleId,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit exam.');
    } finally {
      setSubmitting(false);
    }
  }

  function jumpToNextUnanswered() {
    if (!activeSession) return;
    const qs = activeSession.questions;
    for (let offset = 1; offset <= qs.length; offset++) {
      const idx = (currentIdx + offset) % qs.length;
      if (answers[qs[idx].id] === undefined) {
        setCurrentIdx(idx);
        return;
      }
    }
  }

  const filteredExams = useMemo(() => {
    return MODULE_EXAMS.filter((exam) => {
      const gate = isModuleExamUnlocked(exam.moduleId, modules, progress, user);
      const best = progress.bestQuizScores[exam.id];
      const attempted = Boolean(best);
      if (filterTab === 'passed') return Boolean(best?.passed);
      if (filterTab === 'available') return gate.unlocked && !attempted;
      if (filterTab === 'locked') return !gate.unlocked && !attempted;
      return true;
    });
  }, [filterTab, modules, progress, user]);

  if (activeSession) {
    const totalQ = activeSession.questions.length;
    const isEasyBoss = activeSession.difficulty === 'easy';
    const maxHearts = isEasyBoss ? 5 : 3;

    // Live Boss HP & Student Hearts derived from answered questions
    const wrongAnsweredCount = activeSession.questions.filter(
      (item) => answers[item.id] !== undefined && answers[item.id] !== item.correctIndex
    ).length;
    const correctAnsweredCount = activeSession.questions.filter(
      (item) => answers[item.id] === item.correctIndex
    ).length;
    const bossHpPct = Math.max(
      0,
      Math.round(((totalQ - correctAnsweredCount) / Math.max(1, totalQ)) * 100)
    );
    const heartsLeft = Math.max(0, maxHearts - Math.floor(wrongAnsweredCount / (isEasyBoss ? 6 : 4)));

    if (sessionResult) {
      const reviewItems = activeSession.questions
        .map((item, idx) => {
          const picked = answers[item.id];
          const isRight = picked !== undefined ? picked === item.correctIndex : null;
          return { item, idx, picked, isRight };
        })
        .filter((row) => {
          if (!sessionResult.liveReview) return true;
          if (reviewFilter === 'correct') return row.isRight === true;
          if (reviewFilter === 'incorrect') return row.isRight === false;
          return true;
        });

      return (
        <div className="mx-auto max-w-3xl space-y-5 pb-10">
          <Card className="p-4 sm:p-6 space-y-5">
            {/* Boss Victory / Defeat Header (G7) */}
            <div
              className={`border-2 p-4 flex flex-wrap items-center justify-between gap-3 ${
                sessionResult.passed
                  ? 'border-[var(--gold)] bg-[var(--field)] shadow-[0_0_20px_rgba(255,210,74,0.28)]'
                  : 'border-[var(--pink)] bg-[var(--field)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl leading-none" aria-hidden="true">
                  {sessionResult.passed ? '🏆' : sessionResult.difficulty === 'easy' ? '🐣' : '👹'}
                </span>
                <div>
                  <div className="nw-arcade-pixel text-xs text-[var(--gold)]">
                    {sessionResult.passed
                      ? sessionResult.difficulty === 'hard'
                        ? 'HARD FINAL BOSS DEFEATED!'
                        : 'EASY BOSS DEFEATED!'
                      : 'BOSS SURVIVED — KEEP TRAINING'}
                  </div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">
                    {sessionResult.passed
                      ? sessionResult.difficulty === 'hard'
                        ? 'Reward: +250 Bonus XP · +75 🪙 · Legendary Chest & Final Boss Slayer Title!'
                        : 'Reward: +100 Bonus XP · +35 🪙 · Rare Chest!'
                      : 'Review weak topics below and return to Take Exam or Practice.'}
                  </div>
                </div>
              </div>
              <span className="nw-arcade-pixel text-[9px] text-[var(--link)] border border-[var(--link)] px-2 py-1">
                {sessionResult.difficulty === 'easy' ? '🐣 EASY BOSS' : '👹 HARD BOSS'}
              </span>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[var(--muted)]">
                  Module {activeSession.moduleOrder} · {activeSession.moduleTitle}
                </div>
                <h1 className="mt-1 text-[20px] sm:text-[24px] leading-snug text-[var(--text)]">
                  {activeSession.title}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="inline-flex h-[44px] items-center gap-1.5 rounded-[8px] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Take Exam</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[var(--line)] py-4 tabular-nums">
              <div>
                <div className="text-xs text-[var(--muted)]">Score</div>
                <div className="mono mt-1 text-lg font-semibold text-[var(--text)]">
                  {sessionResult.correctCount}/{sessionResult.total}
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted)]">Accuracy</div>
                <div
                  className={`mono mt-1 text-lg font-semibold ${
                    sessionResult.passed ? 'text-[var(--success)]' : 'text-[var(--text)]'
                  }`}
                >
                  {sessionResult.percentage}%
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted)]">Points Earned</div>
                <div className="mono mt-1 text-lg font-semibold text-[var(--text)]">
                  +{sessionResult.pointsEarned.toLocaleString()} XP
                </div>
                <div className="text-xs text-[var(--muted)]">10 XP per correct</div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted)]">Time</div>
                <div className="mono mt-1 text-lg font-semibold text-[var(--text)]">
                  {sessionResult.durationSec > 0 ? formatElapsed(sessionResult.durationSec) : 'Recorded'}
                </div>
              </div>
            </div>

            <div
              className={`rounded-[8px] border px-4 py-3 text-sm font-medium ${
                sessionResult.passed
                  ? 'border-[var(--success)] bg-[var(--field)] text-[var(--success)]'
                  : 'border-[var(--line)] bg-[var(--field)] text-[var(--text)]'
              }`}
            >
              {sessionResult.passed
                ? `Passed (${sessionResult.percentage}% meets the 75% threshold). Next module and Module ${activeSession.moduleOrder} Certificate are unlocked.`
                : `Submitted at ${sessionResult.percentage}% (below the 75% pass threshold). You earned +${sessionResult.pointsEarned.toLocaleString()} XP for your ${sessionResult.correctCount} correct answers.`}
            </div>

            {sessionResult.liveReview && (
              <div className="flex flex-wrap items-center gap-5 border-b border-[var(--line)] text-sm">
                {(['all', 'incorrect', 'correct'] as ReviewFilter[]).map((rf) => (
                  <button
                    key={rf}
                    type="button"
                    onClick={() => setReviewFilter(rf)}
                    className={`min-h-[40px] border-b-2 pb-1.5 font-medium cursor-pointer ${
                      reviewFilter === rf
                        ? 'border-[var(--link)] font-semibold text-[var(--text)]'
                        : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {rf === 'all'
                      ? `All (${activeSession.questions.length})`
                      : rf === 'incorrect'
                        ? `Incorrect (${sessionResult.total - sessionResult.correctCount})`
                        : `Correct (${sessionResult.correctCount})`}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {reviewItems.map(({ item, idx, picked, isRight }) => (
                <div
                  key={item.id}
                  className={`rounded-[10px] border p-4 text-sm ${
                    isRight === true
                      ? 'border-[var(--success)] bg-[var(--field)]'
                      : isRight === false
                        ? 'border-[var(--danger)] bg-[var(--field)]'
                        : 'border-[var(--line)] bg-[var(--field)]'
                  }`}
                >
                  <div className="text-xs font-medium text-[var(--muted)]">
                    Item {idx + 1} · {getQuestionTopicLabel(item)}
                  </div>
                  <div className="mt-1 font-semibold text-[var(--text)]">{item.prompt}</div>
                  {picked !== undefined && picked !== item.correctIndex && (
                    <div className="mt-1 text-xs text-[var(--danger)]">
                      Your answer: <span className="font-semibold">{item.options[picked]}</span>
                    </div>
                  )}
                  <div className="mt-1 text-xs text-[var(--success)]">
                    Correct answer: <span className="font-semibold">{item.options[item.correctIndex]}</span>
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">{item.explanation}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      );
    }

    const q = activeSession.questions[currentIdx];
    const answeredCount = activeSession.questions.filter(
      (item) => answers[item.id] !== undefined
    ).length;
    const allAnswered = answeredCount === totalQ;
    const remainingCount = totalQ - answeredCount;

    return (
      <div className="mx-auto max-w-3xl space-y-4 pb-10">
        {/* G7: Boss HP Bar + Player Hearts Arena HUD */}
        <Card className="border-[var(--pink)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-3xl leading-none" aria-hidden="true">
                {isEasyBoss ? '🐣' : '👹'}
              </span>
              <div>
                <div className="nw-arcade-pixel text-[10px] text-[var(--pink)]">
                  {isEasyBoss ? 'EASY BOSS: TRAINING BOT' : 'HARD FINAL BOSS: PACKET TITAN'}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  Every correct answer deals damage to Boss HP!
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span aria-label={`${heartsLeft} of ${maxHearts} hearts`}>
                {'❤️'.repeat(heartsLeft)}
                {'🖤'.repeat(Math.max(0, maxHearts - heartsLeft))}
              </span>
              <span className="nw-arcade-pixel text-[10px] text-[var(--pink)] tabular-nums">
                BOSS HP {bossHpPct}%
              </span>
            </div>
          </div>

          <div className="h-3 w-full border-2 border-[var(--pink)] bg-[#060410] p-0.5">
            <div
              className="h-full bg-[var(--pink)] transition-all"
              style={{ width: `${Math.max(2, bossHpPct)}%` }}
            />
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-medium text-[var(--muted)]">
                Module {activeSession.moduleOrder} · {activeSession.moduleTitle}
              </div>
              <h1 className="mt-0.5 text-[18px] sm:text-[22px] leading-snug text-[var(--text)]">
                {activeSession.title}
              </h1>
            </div>

            <div className="flex items-center gap-3 text-xs tabular-nums">
              <span className="mono font-semibold text-[var(--text)]">
                {formatElapsed(elapsedSec)}
              </span>
              <span className="mono font-medium text-[var(--muted)]">
                {answeredCount}/{totalQ}
              </span>
              <button
                type="button"
                onClick={() => setShowNavigator((v) => !v)}
                className="h-[40px] rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
              >
                {showNavigator ? 'Hide Grid' : 'Question Grid'}
              </button>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--field)] border border-[var(--line)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${Math.round((answeredCount / totalQ) * 100)}%` }}
            />
          </div>

          {showNavigator && (
            <div className="border-t border-[var(--line)] pt-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Select any item (1–{totalQ})</span>
                {!allAnswered && (
                  <button
                    type="button"
                    onClick={jumpToNextUnanswered}
                    className="font-semibold text-[var(--link)] hover:underline cursor-pointer"
                  >
                    Jump to Next Unanswered
                  </button>
                )}
              </div>
              <div className="grid grid-cols-10 sm:grid-cols-[repeat(20,minmax(0,1fr))] gap-1">
                {activeSession.questions.map((item, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isDone = answers[item.id] !== undefined;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`mono h-8 rounded-[6px] border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                          : isDone
                            ? 'border-[var(--success)] bg-[var(--field)] text-[var(--success)]'
                            : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--link)]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        <Card className="p-4 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[var(--muted)]">{getQuestionTopicLabel(q)}</div>
            <div className="mono text-xs text-[var(--muted)] tabular-nums">
              Item {currentIdx + 1} of {totalQ} · +10 XP if correct · 75% to pass
            </div>
          </div>

          <h2 className="text-base font-semibold leading-snug text-[var(--text)]">{q.prompt}</h2>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                  className={`flex min-h-[48px] w-full items-start gap-3 rounded-[8px] border p-3.5 text-left text-sm transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)]/15 font-semibold text-[var(--text)]'
                      : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--text)]'
                  }`}
                >
                  <span
                    className={`mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                        : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {submitError && (
            <div className="rounded-[8px] border border-[var(--danger)] bg-[var(--field)] px-4 py-3 text-xs font-medium text-[var(--danger)]">
              {submitError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveSession(null)}
                className="min-h-[44px] px-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                Exit
              </button>
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className={`inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] px-4 text-xs font-semibold ${
                  currentIdx === 0
                    ? 'cursor-not-allowed bg-[var(--panel)] text-[var(--muted)]/50'
                    : 'bg-[var(--field)] text-[var(--text)] hover:border-[var(--link)] cursor-pointer'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {currentIdx < totalQ - 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))}
                  className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--link)] cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                disabled={!allAnswered || submitting}
                onClick={handleSubmitExam}
                className={`h-[48px] desk:h-[44px] rounded-[8px] px-5 text-xs font-semibold whitespace-nowrap ${
                  !allAnswered || submitting
                    ? 'cursor-not-allowed border border-[var(--line)] bg-[var(--field)] text-[var(--muted)]'
                    : 'bg-[var(--accent)] text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer'
                }`}
              >
                {submitting
                  ? 'Submitting...'
                  : allAnswered
                    ? 'Submit Exam'
                    : `${remainingCount} left`}
              </button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const passedCount = MODULE_EXAMS.filter((ex) => progress.bestQuizScores[ex.id]?.passed).length;
  const attemptedCount = MODULE_EXAMS.filter((ex) => Boolean(progress.bestQuizScores[ex.id])).length;
  const currentRank = getXpRankInfo(effectiveTotalPoints ?? 0);
  const completedModsCount = modules.filter((m) =>
    m.lessons.every((l) => progress.completedLessons.includes(l.id))
  ).length;
  const bossLevelPct = Math.min(100, Math.round((currentRank.level / 5) * 100));
  const bossModsPct =
    modules.length > 0 ? Math.min(100, Math.round((completedModsCount / modules.length) * 100)) : 0;
  const bossProgressPct = Math.round((bossLevelPct + bossModsPct) / 2);
  const bossReady =
    Boolean(user.openAccessMode) ||
    (currentRank.level >= 5 && completedModsCount >= modules.length);
  const firstOpenExam =
    MODULE_EXAMS.find((ex) => isModuleExamUnlocked(ex.moduleId, modules, progress, user).unlocked) ||
    MODULE_EXAMS[0];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Take Exam"
        subtitle="100-item comprehensive assessment per module · +10 XP per correct answer (max 1,000 XP) · 75% unlocks the next module and certificate."
        action={
          <span className="mono text-xs font-medium text-[var(--muted)] tabular-nums">
            {passedCount} / {MODULE_EXAMS.length} passed · {attemptedCount} attempted
          </span>
        }
      />

      {/* B8 + G7: Final Boss Exam Card with Easy Boss & Hard Boss Toggle */}
      <Card className="border-[var(--pink)] p-4 sm:p-5 space-y-4 shadow-[5px_5px_0_#000,0_0_20px_rgba(255,94,200,0.22)]">
        <div className="flex flex-col gap-4 desk:flex-row desk:items-center desk:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="nw-arcade-pixel text-xs uppercase text-[var(--pink)]">
                {bossDifficulty === 'easy' ? '🐣 EASY BOSS' : '👹 FINAL BOSS'}
              </span>
              <span className="nw-arcade-pixel text-[9px] text-[var(--gold)] tabular-nums">
                LV {currentRank.level}/5 · {completedModsCount}/{modules.length} MODULES
              </span>
            </div>
            <p className="text-sm font-medium text-[var(--text)]">
              Reach Level 5 and clear every module to unlock the exam
            </p>
            <div className="flex items-center gap-3">
              <div className="nw-arcade-progress-track flex-1 overflow-hidden">
                <div
                  className="nw-arcade-progress-fill"
                  style={{ width: `${Math.max(5, bossProgressPct)}%` }}
                />
              </div>
              <span className="nw-arcade-pixel text-[10px] text-[var(--link)] tabular-nums">
                {bossProgressPct}%
              </span>
            </div>
          </div>

          {bossReady && firstOpenExam ? (
            <button
              type="button"
              onClick={() => openExamForModule(firstOpenExam.moduleId, bossDifficulty)}
              className="nw-arcade-btn-3d h-[44px] px-5 text-[10px] shrink-0 whitespace-nowrap cursor-pointer"
            >
              ▶ LAUNCH {bossDifficulty === 'easy' ? 'EASY BOSS' : 'HARD BOSS'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onLockedExamClick?.('REACH LEVEL 5 AND CLEAR EVERY MODULE TO UNLOCK FINAL BOSS')
              }
              className="nw-arcade-pixel h-[44px] border-2 border-[var(--line)] bg-[var(--field)] px-4 text-[9px] text-[var(--gold)] shrink-0 whitespace-nowrap cursor-pointer"
            >
              🔒 LOCKED
            </button>
          )}
        </div>

        {/* Selectable Boss Difficulty Mode: Easy Boss vs Hard Final Boss */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t-2 border-[var(--line)] pt-3">
          <button
            type="button"
            onClick={() => handleSelectDifficulty('easy')}
            className={`border-2 p-3 text-left transition-colors cursor-pointer ${
              bossDifficulty === 'easy'
                ? 'border-[var(--link)] bg-[var(--field)] shadow-[0_0_12px_rgba(79,216,240,0.3)]'
                : 'border-[var(--line)] bg-[var(--side)] opacity-75 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="nw-arcade-pixel text-[9px] text-[var(--link)]">
                🐣 EASY BOSS MODE
              </span>
              {bossDifficulty === 'easy' && (
                <span className="nw-arcade-pixel text-[8px] text-[var(--success)]">SELECTED</span>
              )}
            </div>
            <div className="mt-1 text-xs text-[var(--muted)]">
              5 ❤️ Shield Hearts · Forgiving pace · Rewards +100 Bonus XP, +35 🪙 &amp; Rare Chest.
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectDifficulty('hard')}
            className={`border-2 p-3 text-left transition-colors cursor-pointer ${
              bossDifficulty === 'hard'
                ? 'border-[var(--pink)] bg-[var(--field)] shadow-[0_0_14px_rgba(255,94,200,0.3)]'
                : 'border-[var(--line)] bg-[var(--side)] opacity-75 hover:opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="nw-arcade-pixel text-[9px] text-[var(--pink)]">
                👹 HARD FINAL BOSS MODE
              </span>
              {bossDifficulty === 'hard' && (
                <span className="nw-arcade-pixel text-[8px] text-[var(--success)]">SELECTED</span>
              )}
            </div>
            <div className="mt-1 text-xs text-[var(--muted)]">
              3 ❤️ Hearts gauntlet · Rewards +250 Bonus XP, +75 🪙, Legendary Chest &amp; &ldquo;Final Boss Slayer&rdquo; Title!
            </div>
          </button>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-6 border-b border-[var(--line)] text-sm">
        {(
          [
            ['all', 'All Exams'],
            ['available', 'Available'],
            ['passed', 'Passed'],
            ['locked', 'Locked'],
          ] as Array<[ExamFilterTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilterTab(key)}
            className={`min-h-[44px] border-b-2 pb-2 font-medium transition-colors cursor-pointer ${
              filterTab === key
                ? 'border-[var(--link)] font-semibold text-[var(--text)]'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {filteredExams.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted)]">
          No exams match this filter yet.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 desk:grid-cols-2 xl:grid-cols-3">
          {filteredExams.map((exam) => {
            const mod = modules.find((m) => m.id === exam.moduleId);
            const gate = isModuleExamUnlocked(exam.moduleId, modules, progress, user);
            const best = progress.bestQuizScores[exam.id];
            const attempted = Boolean(best);
            const earnedXp = best ? (best.pointsEarned ?? best.score * 10) : 0;

            return (
              <Card key={exam.id} className="flex flex-col justify-between p-4 sm:p-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[var(--muted)] tabular-nums">
                    <span className="mono font-medium">
                      Module {mod?.order || ''} · {getExamQuestionsForModule(exam.moduleId).length} items
                    </span>
                    {best?.passed ? (
                      <Check className="h-4 w-4 text-[var(--success)]" />
                    ) : !gate.unlocked && !attempted ? (
                      <Lock className="h-4 w-4 text-[var(--muted)]" />
                    ) : null}
                  </div>

                  <div className="text-base font-semibold text-[var(--text)]">{exam.title}</div>
                  <div className="text-xs text-[var(--muted)]">{mod?.title || ''}</div>

                  <div className="pt-1 text-xs text-[var(--muted)] tabular-nums">
                    {best
                      ? `Score: ${best.score}/${best.total} (${best.percentage}%) · +${earnedXp.toLocaleString()} XP · ${
                          best.passed ? 'Passed' : 'Submitted'
                        }`
                      : gate.unlocked
                        ? `+10 XP per correct answer · ${bossDifficulty === 'easy' ? 'Easy Boss' : 'Hard Boss'}`
                        : `Pass ${gate.doneCount}/${gate.neededCount} module quizzes to unlock`}
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    disabled={!gate.unlocked && !attempted}
                    onClick={() => openExamForModule(exam.moduleId, bossDifficulty)}
                    className={`h-[48px] desk:h-[44px] w-full rounded-[8px] text-sm font-semibold transition-colors whitespace-nowrap ${
                      !gate.unlocked && !attempted
                        ? 'cursor-not-allowed border border-[var(--line)] bg-[var(--field)] text-[var(--muted)]'
                        : attempted
                          ? 'border border-[var(--line)] bg-[var(--field)] text-[var(--link)] hover:border-[var(--link)] cursor-pointer'
                          : 'bg-[var(--accent)] text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer'
                    }`}
                  >
                    {!gate.unlocked && !attempted
                      ? 'Locked'
                      : attempted
                        ? 'View Result'
                        : `Start Exam (${bossDifficulty === 'easy' ? 'Easy Boss' : 'Hard Boss'})`}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
