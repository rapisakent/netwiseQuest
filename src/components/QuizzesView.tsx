import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { MODULES } from '../data/curriculum';
import { ALL_QUIZZES } from '../data/quizzes';
import type { Module, QuizItem, UserProfile, UserProgress } from '../types';
import {
  computeBattleStars,
  getComboMultiplier,
  type GameState,
  type PowerUpBag,
} from '../utils/gameState';
import { isLessonQuizUnlocked } from '../utils/progression';
import { playGameSound } from '../utils/sound';
import { Card, PageHeader } from './ui/Primitives';

export type QuizLaunchRequest =
  | { mode: 'single'; quizId: string }
  | { mode: 'lesson'; lessonId: string }
  | { mode: 'review'; moduleId: string };

export interface QuizBattleSummary {
  quizId: string;
  correctCount: number;
  total: number;
  percentage: number;
  stars: number;
  maxCombo: number;
  comboBonusXp: number;
  coinsEarned: number;
  wrongQuizIds: string[];
}

interface QuizzesViewProps {
  modules?: Module[];
  quizzes?: QuizItem[];
  user: UserProfile;
  progress: UserProgress;
  gameState?: GameState;
  launchRequest?: QuizLaunchRequest | null;
  onClearLaunchRequest?: () => void;
  onProgressUpdated: (next: UserProgress) => void;
  onConsumePowerUp?: (key: keyof PowerUpBag) => boolean;
  onBattleComplete?: (summary: QuizBattleSummary) => void;
  onOpenLessonForReview?: (lessonId?: string, moduleId?: string) => void;
}

type FilterTab = 'all' | 'available' | 'completed' | 'locked';
type TimerOption = 20 | 30 | 0;

interface QuizGroupCard {
  id: string;
  kind: 'lesson' | 'review';
  moduleId: string;
  moduleOrder: number;
  moduleTitle: string;
  lessonId?: string;
  lessonCode?: string;
  title: string;
  topicLabel: string;
  questions: QuizItem[];
  totalPoints: number;
}

interface ActiveSession {
  title: string;
  subtitle: string;
  moduleId: string;
  lessonId?: string;
  quizId: string;
  kind: 'lesson' | 'review';
  questions: QuizItem[];
}

export function QuizzesView({
  modules = MODULES,
  quizzes = ALL_QUIZZES,
  user,
  progress,
  gameState,
  launchRequest,
  onClearLaunchRequest,
  onProgressUpdated,
  onConsumePowerUp,
  onBattleComplete,
  onOpenLessonForReview,
}: QuizzesViewProps) {
  const [tab, setTab] = useState<FilterTab>('all');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('all');
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sessionResult, setSessionResult] = useState<{
    correctCount: number;
    total: number;
    percentage: number;
    passed: boolean;
    pointsEarned: number;
    stars: number;
    coinsEarned: number;
    comboBonusXp: number;
    isNewBest: boolean;
  } | null>(null);
  const [startedAtMs, setStartedAtMs] = useState(Date.now());

  // G5 Quiz Battle State
  const [timerChoice, setTimerChoice] = useState<TimerOption>(20);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [shakeTrigger, setShakeTrigger] = useState(false);
  const [usedPowerUps, setUsedPowerUps] = useState<{
    fiftyFifty: boolean;
    skip: boolean;
    plusTen: boolean;
    hint: boolean;
  }>({ fiftyFifty: false, skip: false, plusTen: false, hint: false });
  const [hiddenOptionsByQ, setHiddenOptionsByQ] = useState<Record<string, number[]>>({});
  const [revealedHintByQ, setRevealedHintByQ] = useState<Record<string, boolean>>({});
  const [evaluatedItems, setEvaluatedItems] = useState<Record<string, boolean>>({});
  const [battleBanner, setBattleBanner] = useState<string | null>(null);

  const soundOn = Boolean(gameState?.soundEnabled);

  const quizGroups = useMemo<QuizGroupCard[]>(() => {
    const groups: QuizGroupCard[] = [];
    const sortedModules = [...modules].sort((a, b) => a.order - b.order);

    for (const mod of sortedModules) {
      for (const les of mod.lessons) {
        const lessonQs = quizzes.filter(
          (q) => q.moduleId === mod.id && q.lessonId === les.id && q.kind === 'lesson'
        );
        if (lessonQs.length > 0) {
          groups.push({
            id: `lesson-${les.id}`,
            kind: 'lesson',
            moduleId: mod.id,
            moduleOrder: mod.order,
            moduleTitle: mod.title,
            lessonId: les.id,
            lessonCode: les.code,
            title: `${les.code} ${les.title}`,
            topicLabel: `Module ${mod.order} · Lesson ${les.code}`,
            questions: lessonQs,
            totalPoints: lessonQs.reduce((s, q) => s + q.points, 0),
          });
        }
      }

      const reviewQs = quizzes.filter((q) => q.moduleId === mod.id && q.kind === 'review');
      if (reviewQs.length > 0) {
        groups.push({
          id: `review-${mod.id}`,
          kind: 'review',
          moduleId: mod.id,
          moduleOrder: mod.order,
          moduleTitle: mod.title,
          title: `Module ${mod.order} Review Quiz`,
          topicLabel: `Module ${mod.order} · ${mod.title}`,
          questions: reviewQs,
          totalPoints: reviewQs.reduce((s, q) => s + q.points, 0),
        });
      }
    }

    return groups;
  }, [modules, quizzes]);

  function getQuizTopicLabel(quiz: QuizItem): string {
    const mod = modules.find((m) => m.id === quiz.moduleId);
    if (!mod) return quiz.moduleId;
    if (quiz.lessonId) {
      const les = mod.lessons.find((l) => l.id === quiz.lessonId);
      if (les) return `Module ${mod.order} · ${les.code} ${les.title}`;
    }
    if (quiz.kind === 'review') {
      return `Module ${mod.order} · Review (${mod.title})`;
    }
    return `Module ${mod.order} · ${mod.title}`;
  }

  function resetBattleState(customSec: TimerOption = timerChoice) {
    setHearts(3);
    setCombo(0);
    setMaxCombo(0);
    setTimeLeft(customSec);
    setUsedPowerUps({ fiftyFifty: false, skip: false, plusTen: false, hint: false });
    setHiddenOptionsByQ({});
    setRevealedHintByQ({});
    setEvaluatedItems({});
    setBattleBanner(null);
  }

  function beginSession(session: ActiveSession) {
    setActiveSession(session);
    setCurrentIdx(0);
    setAnswers({});
    setSessionResult(null);
    setStartedAtMs(Date.now());
    resetBattleState(timerChoice);
  }

  function launchGroup(group: QuizGroupCard) {
    const pending = group.questions.filter((q) => !progress.bestQuizScores[q.id]);
    setSelectedModuleId(group.moduleId);

    if (pending.length > 0) {
      beginSession({
        title: group.title,
        subtitle: `${group.topicLabel} · ${pending.length} items`,
        moduleId: group.moduleId,
        lessonId: group.lessonId,
        quizId: group.id,
        kind: group.kind,
        questions: pending,
      });
    } else {
      const correctCount = group.questions.filter(
        (q) => progress.bestQuizScores[q.id]?.passed
      ).length;
      const pointsEarned = group.questions.reduce(
        (sum, q) => sum + (progress.bestQuizScores[q.id]?.pointsEarned ?? 0),
        0
      );
      const pct = Math.round((correctCount / group.questions.length) * 100);
      beginSession({
        title: group.title,
        subtitle: `${group.topicLabel} · Submitted`,
        moduleId: group.moduleId,
        lessonId: group.lessonId,
        quizId: group.id,
        kind: group.kind,
        questions: group.questions,
      });
      setSessionResult({
        correctCount,
        total: group.questions.length,
        percentage: pct,
        passed: pct >= 75,
        pointsEarned,
        stars: computeBattleStars(pct, 3),
        coinsEarned: 0,
        comboBonusXp: 0,
        isNewBest: false,
      });
    }
  }

  useEffect(() => {
    if (!launchRequest) return;
    if (launchRequest.mode === 'lesson') {
      const group = quizGroups.find(
        (g) => g.kind === 'lesson' && g.lessonId === launchRequest.lessonId
      );
      if (group) launchGroup(group);
    } else if (launchRequest.mode === 'review') {
      const group = quizGroups.find(
        (g) => g.kind === 'review' && g.moduleId === launchRequest.moduleId
      );
      if (group) launchGroup(group);
    } else if (launchRequest.mode === 'single') {
      const q = quizzes.find((item) => item.id === launchRequest.quizId);
      if (q) {
        const group = q.lessonId
          ? quizGroups.find((g) => g.kind === 'lesson' && g.lessonId === q.lessonId)
          : quizGroups.find((g) => g.kind === 'review' && g.moduleId === q.moduleId);
        if (group) launchGroup(group);
      }
    }
    onClearLaunchRequest?.();
  }, [launchRequest, quizGroups, quizzes]);

  // Countdown tick for Quiz Battle
  useEffect(() => {
    if (!activeSession || sessionResult || timerChoice === 0 || hearts <= 0) return;
    const currentQ = activeSession.questions[currentIdx];
    if (!currentQ || answers[currentQ.id] !== undefined) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time out deducts 1 heart calmly
          setHearts((h) => Math.max(0, h - 1));
          setCombo(0);
          setShakeTrigger(true);
          window.setTimeout(() => setShakeTrigger(false), 360);
          playGameSound('wrong', soundOn);
          setBattleBanner('⏱️ Time ran out (-1 ❤️)! Pick an answer or move to the next item.');
          return timerChoice;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSession, sessionResult, timerChoice, currentIdx, answers, hearts, soundOn]);

  useEffect(() => {
    if (timerChoice > 0) setTimeLeft(timerChoice);
  }, [currentIdx, timerChoice]);

  const filteredGroups = useMemo(() => {
    return quizGroups.filter((group) => {
      if (selectedModuleId !== 'all' && group.moduleId !== selectedModuleId) return false;
      const attemptedCount = group.questions.filter((q) =>
        Boolean(progress.bestQuizScores[q.id])
      ).length;
      const allAttempted = attemptedCount === group.questions.length;
      const gate = isLessonQuizUnlocked(
        group.lessonId,
        group.moduleId,
        group.kind,
        modules,
        progress,
        user
      );

      if (tab === 'completed') return allAttempted;
      if (tab === 'available') return gate.unlocked && !allAttempted;
      if (tab === 'locked') return !gate.unlocked && !allAttempted;
      return true;
    });
  }, [quizGroups, selectedModuleId, tab, modules, progress, user]);

  function handleSelectBattleOption(q: QuizItem, optionIndex: number) {
    setAnswers((prev) => ({ ...prev, [q.id]: optionIndex }));
    if (evaluatedItems[q.id]) return;

    setEvaluatedItems((prev) => ({ ...prev, [q.id]: true }));
    if (optionIndex === q.correctIndex) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      const mult = getComboMultiplier(nextCombo);
      setBattleBanner(
        mult > 1
          ? `⚡ COMBO x${mult} STREAK (${nextCombo} in a row)!`
          : '✔ Direct hit! Keep the combo going.'
      );
      playGameSound('correct', soundOn);
    } else {
      setCombo(0);
      setHearts((h) => Math.max(0, h - 1));
      setShakeTrigger(true);
      window.setTimeout(() => setShakeTrigger(false), 360);
      setBattleBanner('💔 Wrong choice (-1 ❤️). Keep going or review the lesson!');
      playGameSound('wrong', soundOn);
    }
  }

  function handlePowerUp(kind: 'fiftyFifty' | 'skip' | 'plusTen' | 'hint', q: QuizItem) {
    if (usedPowerUps[kind]) return;
    if (onConsumePowerUp && !onConsumePowerUp(kind)) {
      setBattleBanner('No charges left for that power-up — buy more in 🛒 Shop!');
      return;
    }
    setUsedPowerUps((prev) => ({ ...prev, [kind]: true }));
    playGameSound('click', soundOn);

    if (kind === 'fiftyFifty') {
      const wrongIndices = q.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== q.correctIndex)
        .slice(0, 2);
      setHiddenOptionsByQ((prev) => ({ ...prev, [q.id]: wrongIndices }));
      setBattleBanner('🔎 50/50 removed 2 wrong options!');
    } else if (kind === 'plusTen') {
      setTimeLeft((t) => t + 10);
      setBattleBanner('⏱️ Added +10 seconds to your battle clock!');
    } else if (kind === 'hint') {
      setRevealedHintByQ((prev) => ({ ...prev, [q.id]: true }));
      setBattleBanner('💡 Pingu Hint revealed below!');
    } else if (kind === 'skip') {
      setAnswers((prev) => ({ ...prev, [q.id]: q.correctIndex }));
      setEvaluatedItems((prev) => ({ ...prev, [q.id]: true }));
      setBattleBanner('⏭️ Skipped safely without losing a heart!');
      if (activeSession && currentIdx < activeSession.questions.length - 1) {
        setCurrentIdx((i) => i + 1);
      }
    }
  }

  async function handleSubmitSession() {
    if (!activeSession || submitting) return;
    setSubmitting(true);
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));

    try {
      let latestProgress = progress;
      let correctCount = 0;
      let earnedTotal = 0;
      const wrongQuizIds: string[] = [];

      for (const q of activeSession.questions) {
        const correct = answers[q.id] === q.correctIndex;
        if (correct) {
          correctCount += 1;
          earnedTotal += q.points;
        } else {
          wrongQuizIds.push(q.id);
        }
        const res = await apiRequest<{ progress: UserProgress }>('/api/progress/quiz', {
          method: 'POST',
          body: {
            quizId: q.id,
            moduleId: q.moduleId,
            kind: q.kind,
            level: q.level,
            score: correct ? 1 : 0,
            total: 1,
            pointsEarned: correct ? q.points : 0,
            durationSec,
          },
        });
        latestProgress = res.progress;
      }

      onProgressUpdated(latestProgress);
      const total = activeSession.questions.length;
      const pct = Math.round((correctCount / total) * 100);
      const stars = computeBattleStars(pct, hearts);
      const mult = getComboMultiplier(maxCombo);
      const comboBonusXp = mult > 1 ? Math.round(earnedTotal * (mult - 1) * 0.25) : 0;
      const coinsEarned = correctCount * 2 + (pct >= 75 ? 5 : 0);

      setSessionResult({
        correctCount,
        total,
        percentage: pct,
        passed: pct >= 75,
        pointsEarned: earnedTotal,
        stars,
        coinsEarned,
        comboBonusXp,
        isNewBest: stars >= 2,
      });

      onBattleComplete?.({
        quizId: activeSession.quizId,
        correctCount,
        total,
        percentage: pct,
        stars,
        maxCombo,
        comboBonusXp,
        coinsEarned,
        wrongQuizIds,
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (activeSession) {
    const q = activeSession.questions[currentIdx];
    const answeredCount = activeSession.questions.filter(
      (item) => answers[item.id] !== undefined
    ).length;
    const totalQ = activeSession.questions.length;
    const allAnswered = answeredCount === totalQ;

    if (sessionResult) {
      const currentGroupIdx = quizGroups.findIndex((g) => g.id === activeSession.quizId);
      const nextGroup =
        currentGroupIdx >= 0 && currentGroupIdx + 1 < quizGroups.length
          ? quizGroups[currentGroupIdx + 1]
          : null;

      return (
        <div className="mx-auto max-w-2xl space-y-5 pb-10">
          <Card className="p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[var(--muted)]">
                    {activeSession.subtitle}
                  </span>
                  {sessionResult.isNewBest && (
                    <span className="nw-arcade-pixel border border-[var(--gold)] bg-[var(--field)] px-2 py-0.5 text-[8px] text-[var(--gold)]">
                      ★ NEW BEST!
                    </span>
                  )}
                </div>
                <h1 className="mt-1 text-[20px] sm:text-[24px] leading-snug text-[var(--text)]">
                  {activeSession.title}
                </h1>
                <div
                  className="mt-1 text-xl text-[var(--gold)]"
                  aria-label={`${sessionResult.stars} out of 3 stars`}
                >
                  {'★'.repeat(sessionResult.stars)}
                  {'☆'.repeat(3 - sessionResult.stars)}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSession(null)}
                  className="inline-flex h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Quizzes</span>
                </button>
                {nextGroup && (
                  <button
                    type="button"
                    onClick={() => launchGroup(nextGroup)}
                    className="nw-arcade-btn-3d inline-flex h-[44px] items-center gap-1.5 px-4 text-[9px] whitespace-nowrap cursor-pointer"
                  >
                    <span>▶ NEXT QUIZ</span>
                  </button>
                )}
              </div>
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
                <div className="mono mt-1 text-lg font-semibold text-[var(--link)]">
                  +{(sessionResult.pointsEarned + sessionResult.comboBonusXp).toLocaleString()} XP
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--muted)]">Coins Won</div>
                <div className="mono mt-1 text-lg font-semibold text-[var(--gold)]">
                  +{sessionResult.coinsEarned} 🪙
                </div>
              </div>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {activeSession.questions.map((item, idx) => {
                const picked = answers[item.id];
                const savedRec = progress.bestQuizScores[item.id];
                const isRight =
                  picked !== undefined ? picked === item.correctIndex : Boolean(savedRec?.passed);
                return (
                  <div
                    key={item.id}
                    className={`rounded-[10px] border p-4 text-sm ${
                      isRight
                        ? 'border-[var(--success)] bg-[var(--field)]'
                        : 'border-[var(--danger)] bg-[var(--field)]'
                    }`}
                  >
                    <div className="font-semibold text-[var(--text)]">
                      {idx + 1}. {item.prompt}
                    </div>
                    <div className="mt-1.5 text-xs text-[var(--text)]">
                      Answer:{' '}
                      <span className="font-semibold text-[var(--success)]">
                        {item.options[item.correctIndex]}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">{item.explanation}</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      );
    }

    const comboMult = getComboMultiplier(combo);
    const hiddenOpts = hiddenOptionsByQ[q.id] || [];
    const bag = gameState?.powerUps || { fiftyFifty: 1, skip: 1, plusTen: 1, hint: 1 };

    return (
      <div className={`mx-auto max-w-2xl space-y-4 pb-10 ${shakeTrigger ? 'animate-arcade-shake' : ''}`}>
        {/* G5: Quiz Battle HUD */}
        <Card className="p-4 space-y-3 border-[var(--accent)]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold text-[var(--text)]">{activeSession.title}</span>
              <span aria-label={`${hearts} of 3 hearts`} className="text-sm tracking-widest">
                {'❤️'.repeat(hearts)}
                {'🖤'.repeat(Math.max(0, 3 - hearts))}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {comboMult > 1 && (
                <span className="nw-arcade-pixel border border-[var(--gold)] bg-[var(--field)] px-2 py-1 text-[9px] text-[var(--gold)] shadow-[0_0_10px_rgba(255,210,74,0.4)]">
                  🔥 COMBO x{comboMult}
                </span>
              )}
              <select
                aria-label="Quiz battle timer setting"
                value={timerChoice}
                onChange={(e) => {
                  const val = Number(e.target.value) as TimerOption;
                  setTimerChoice(val);
                  setTimeLeft(val);
                }}
                className="border border-[var(--line)] bg-[var(--field)] px-2 py-1 text-xs text-[var(--text)]"
              >
                <option value={20}>⏱️ 20s / Q</option>
                <option value={30}>⏱️ 30s / Q</option>
                <option value={0}>⏱️ Timer Off</option>
              </select>
              {timerChoice > 0 && (
                <span
                  className={`nw-arcade-pixel text-[10px] tabular-nums px-2 py-1 border ${
                    timeLeft <= 5
                      ? 'border-[var(--pink)] text-[var(--pink)]'
                      : 'border-[var(--link)] text-[var(--link)]'
                  }`}
                >
                  {timeLeft}s
                </span>
              )}
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--field)] border border-[var(--line)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${Math.round((answeredCount / totalQ) * 100)}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap gap-1.5">
              {activeSession.questions.map((item, idx) => {
                const isCurrent = idx === currentIdx;
                const isDone = answers[item.id] !== undefined;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`mono h-9 min-w-[36px] rounded-[8px] border px-2 text-xs font-semibold tabular-nums cursor-pointer ${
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
            <span className="mono text-xs text-[var(--muted)] tabular-nums">
              {answeredCount}/{totalQ} answered
            </span>
          </div>

          {/* Power-ups Bar */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-2.5">
            <span className="nw-arcade-pixel text-[8px] text-[var(--muted)]">POWER-UPS:</span>
            <button
              type="button"
              disabled={usedPowerUps.fiftyFifty || bag.fiftyFifty <= 0}
              onClick={() => handlePowerUp('fiftyFifty', q)}
              className="border border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-xs font-bold text-[var(--link)] disabled:opacity-40 cursor-pointer"
            >
              🔎 50/50 ({bag.fiftyFifty})
            </button>
            <button
              type="button"
              disabled={usedPowerUps.skip || bag.skip <= 0}
              onClick={() => handlePowerUp('skip', q)}
              className="border border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-xs font-bold text-[var(--link)] disabled:opacity-40 cursor-pointer"
            >
              ⏭️ Skip ({bag.skip})
            </button>
            <button
              type="button"
              disabled={usedPowerUps.plusTen || bag.plusTen <= 0 || timerChoice === 0}
              onClick={() => handlePowerUp('plusTen', q)}
              className="border border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-xs font-bold text-[var(--link)] disabled:opacity-40 cursor-pointer"
            >
              ⏱️ +10s ({bag.plusTen})
            </button>
            <button
              type="button"
              disabled={usedPowerUps.hint || bag.hint <= 0}
              onClick={() => handlePowerUp('hint', q)}
              className="border border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-xs font-bold text-[var(--link)] disabled:opacity-40 cursor-pointer"
            >
              💡 Hint ({bag.hint})
            </button>
          </div>
        </Card>

        {/* Gentle Out-of-Hearts Prompt (zero lockouts) */}
        {hearts === 0 && (
          <Card className="border-[var(--pink)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-[var(--text)]">
              <span className="font-bold text-[var(--pink)]">Out of hearts</span>, review the lesson
              and try again whenever you&apos;re ready! (You can still finish or jump back to study.)
            </div>
            {onOpenLessonForReview && (
              <button
                type="button"
                onClick={() => onOpenLessonForReview(activeSession.lessonId, activeSession.moduleId)}
                className="nw-arcade-btn-3d h-[40px] px-4 text-[9px] shrink-0 cursor-pointer"
              >
                📖 REVIEW LESSON
              </button>
            )}
          </Card>
        )}

        {battleBanner && (
          <div className="border-2 border-[var(--link)] bg-[var(--field)] px-4 py-2 text-xs font-bold text-[var(--link)]">
            {battleBanner}
          </div>
        )}

        <Card className="p-4 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[var(--muted)]">{getQuizTopicLabel(q)}</div>
            <div className="mono text-xs text-[var(--muted)] tabular-nums">
              Item {currentIdx + 1} of {totalQ} · {q.level.toUpperCase()} · +{q.points} XP
            </div>
          </div>
          <h2 className="text-base font-semibold leading-snug text-[var(--text)]">{q.prompt}</h2>

          {revealedHintByQ[q.id] && (
            <div className="border-2 border-[var(--gold)] bg-[var(--field)] p-3 text-xs text-[var(--gold)]">
              💡 Pingu Hint: {q.explanation}
            </div>
          )}

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              if (hiddenOpts.includes(idx)) return null;
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectBattleOption(q, idx)}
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
                onClick={handleSubmitSession}
                className={`h-[48px] desk:h-[44px] rounded-[8px] px-5 text-xs font-semibold whitespace-nowrap ${
                  !allAnswered || submitting
                    ? 'cursor-not-allowed border border-[var(--line)] bg-[var(--field)] text-[var(--muted)]'
                    : 'bg-[var(--accent)] text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer'
                }`}
              >
                {submitting
                  ? 'Submitting...'
                  : allAnswered
                    ? 'Submit Quiz'
                    : `${totalQ - answeredCount} left`}
              </button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const completedGroupsCount = quizGroups.filter((g) =>
    g.questions.every((q) => Boolean(progress.bestQuizScores[q.id]))
  ).length;
  const pendingGroupsCount = Math.max(0, quizGroups.length - completedGroupsCount);

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Quizzes"
        subtitle={`${pendingGroupsCount} pending · Each card runs a lesson quiz or module review quiz. Single attempt per quiz — use Practice for warm-ups.`}
        action={
          <span className="nw-arcade-pixel text-[10px] font-medium text-[var(--link)] tabular-nums">
            {completedGroupsCount} / {quizGroups.length} completed
          </span>
        }
      />

      <div className="flex flex-col gap-3 desk:flex-row desk:items-center desk:justify-between border-b border-[var(--line)] pb-3">
        <div className="flex flex-wrap items-center gap-5 text-sm">
          {(
            [
              ['all', 'All'],
              ['available', 'Available'],
              ['completed', 'Completed'],
              ['locked', 'Locked'],
            ] as Array<[FilterTab, string]>
          ).map(([key, label]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`min-h-[44px] border-b-2 pb-1.5 font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--link)] font-semibold text-[var(--text)]'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Filter by module"
          value={selectedModuleId}
          onChange={(e) => setSelectedModuleId(e.target.value)}
          className="nw-input h-[48px] desk:h-[44px] w-full desk:w-auto desk:min-w-[260px] px-3 text-base"
        >
          <option value="all">
            All {modules.length} Modules ({quizGroups.length} quizzes)
          </option>
          {modules.map((m) => (
            <option key={m.id} value={m.id}>
              Module {m.order}: {m.title}
            </option>
          ))}
        </select>
      </div>

      {filteredGroups.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted)]">
          No lesson quizzes match this filter.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 desk:grid-cols-2 xl:grid-cols-3">
          {filteredGroups.map((group) => {
            const attemptedCount = group.questions.filter((q) =>
              Boolean(progress.bestQuizScores[q.id])
            ).length;
            const correctCount = group.questions.filter(
              (q) => progress.bestQuizScores[q.id]?.passed
            ).length;
            const earnedXp = group.questions.reduce(
              (sum, q) => sum + (progress.bestQuizScores[q.id]?.pointsEarned ?? 0),
              0
            );
            const allAttempted = attemptedCount === group.questions.length;
            const gate = isLessonQuizUnlocked(
              group.lessonId,
              group.moduleId,
              group.kind,
              modules,
              progress,
              user
            );

            return (
              <Card
                key={group.id}
                className="nw-arcade-hover-card flex flex-col justify-between p-4 sm:p-5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-[var(--muted)] tabular-nums">
                    <span className="font-medium">{group.topicLabel}</span>
                    {allAttempted ? (
                      <Check className="h-4 w-4 text-[var(--success)]" />
                    ) : !gate.unlocked ? (
                      <Lock className="h-4 w-4 text-[var(--muted)]" />
                    ) : (
                      <span className="nw-arcade-pixel text-[8px] text-[var(--pink)]">PENDING</span>
                    )}
                  </div>
                  <div className="text-base font-semibold text-[var(--text)]">{group.title}</div>
                  <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                    <span className="mono text-[var(--muted)]">{group.questions.length} items</span>
                    <span className="nw-arcade-pixel text-[9px] text-[var(--gold)]">
                      +{group.totalPoints} XP
                    </span>
                  </div>
                  <div className="pt-1 text-xs text-[var(--muted)] tabular-nums">
                    {allAttempted
                      ? `Score: ${correctCount}/${group.questions.length} (${Math.round(
                          (correctCount / group.questions.length) * 100
                        )}%) · +${earnedXp} XP`
                      : attemptedCount > 0
                        ? `${attemptedCount}/${group.questions.length} items answered`
                        : !gate.unlocked && gate.reason
                          ? gate.reason
                          : 'Ready · Battle Mode'}
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    disabled={!gate.unlocked && !allAttempted}
                    onClick={() => launchGroup(group)}
                    className={`h-[48px] desk:h-[44px] w-full text-sm font-semibold transition-colors whitespace-nowrap ${
                      !gate.unlocked && !allAttempted
                        ? 'cursor-not-allowed border-2 border-[var(--line)] bg-[var(--field)] text-[var(--muted)]'
                        : allAttempted
                          ? 'border-2 border-[var(--line)] bg-[var(--field)] text-[var(--link)] hover:border-[var(--link)] cursor-pointer'
                          : 'nw-arcade-btn-3d text-[10px] cursor-pointer'
                    }`}
                  >
                    {!gate.unlocked && !allAttempted
                      ? '🔒 Locked'
                      : allAttempted
                        ? 'View Result'
                        : attemptedCount > 0
                          ? '▶ Continue Quiz'
                          : '⚔️ Start Quiz Battle'}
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
