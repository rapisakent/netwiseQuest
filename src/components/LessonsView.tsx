import { Check, ChevronDown, ChevronRight, Lock } from 'lucide-react';
import { useMemo, useState } from 'react';
import { MODULE_EXAMS, getQuizzesForModule } from '../data/quizzes';
import type { Module, UserProfile, UserProgress } from '../types';
import {
  getLessonProgressPercent,
  getModuleCompletionPercent,
  isLessonQuizUnlocked,
  isModuleExamUnlocked,
  isModuleUnlocked,
} from '../utils/progression';
import { ProgressRing } from './ProgressRing';
import { Card, PageHeader } from './ui/Primitives';

interface LessonsViewProps {
  modules: Module[];
  progress: UserProgress;
  user: UserProfile;
  initialExpandedModuleId?: string | null;
  searchQuery?: string;
  onLockedModuleClick?: (mod: Module) => void;
  onOpenLesson: (lessonId: string) => void;
  onStartModuleReview: (moduleId: string) => void;
  onStartModuleExam: (moduleId: string) => void;
  onOpenSimulation?: (challengeId?: string) => void;
}

type ModuleFilterTab = 'all' | 'in-progress' | 'completed';
type ViewLayoutMode = 'list' | 'map';

export function LessonsView({
  modules,
  progress,
  user,
  initialExpandedModuleId,
  searchQuery = '',
  onLockedModuleClick,
  onOpenLesson,
  onStartModuleReview,
  onStartModuleExam,
  onOpenSimulation,
}: LessonsViewProps) {
  const [expandedModuleId, setExpandedModuleId] = useState<string>(
    initialExpandedModuleId || modules[0]?.id || 'mod-1'
  );
  const [filterTab, setFilterTab] = useState<ModuleFilterTab>('all');
  const [viewMode, setViewMode] = useState<ViewLayoutMode>('list');

  const totalLessons = modules.reduce((sum, m) => sum + m.lessons.length, 0);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    return modules.filter((mod) => {
      const pct = getModuleCompletionPercent(mod, progress);
      if (filterTab === 'completed' && pct !== 100) return false;
      if (filterTab === 'in-progress' && pct === 100) return false;
      if (normalizedQuery) {
        const modMatch = `module ${mod.order} ${mod.title} ${mod.subtitle}`
          .toLowerCase()
          .includes(normalizedQuery);
        const lessonMatch = mod.lessons.some((l) =>
          `${l.code} ${l.title} ${l.goal}`.toLowerCase().includes(normalizedQuery)
        );
        return modMatch || lessonMatch;
      }
      return true;
    });
  }, [modules, progress, filterTab, normalizedQuery]);

  // First unlocked, incomplete module acts as the current stage on Level Map
  const currentStageId = useMemo(() => {
    const active = modules.find((m) => {
      const unlocked = isModuleUnlocked(m.order, modules, progress, user);
      const pct = getModuleCompletionPercent(m, progress);
      return unlocked && pct < 100;
    });
    return active?.id || modules[modules.length - 1]?.id;
  }, [modules, progress, user]);

  function getModuleStars(mod: Module, modPct: number): number {
    const examMeta = MODULE_EXAMS.find((e) => e.moduleId === mod.id);
    const examRec = examMeta ? progress.bestQuizScores[examMeta.id] : undefined;
    if (examRec?.passed && (examRec.percentage || 0) >= 90) return 3;
    if (modPct === 100 || examRec?.passed) return 2;
    if (modPct > 0) return 1;
    return 0;
  }

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Modules"
        subtitle="Select any module to open its timed page-by-page lessons, review quizzes, and exam."
        action={
          <div className="flex flex-wrap items-center gap-3">
            {/* G6: List vs Level Map Toggle */}
            <div className="inline-flex border-2 border-[var(--line)] bg-[var(--field)] p-0.5 shadow-[3px_3px_0_#000]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[var(--accent)] text-white nw-arcade-pixel text-[9px]'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                📋 LIST VIEW
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-[var(--accent)] text-white nw-arcade-pixel text-[9px]'
                    : 'text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                🗺️ MAP VIEW
              </button>
            </div>

            <span className="mono text-xs font-medium text-[var(--muted)] tabular-nums">
              {progress.completedLessons.length} / {totalLessons} completed
            </span>
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-6 border-b border-[var(--line)] text-sm">
        {(
          [
            ['all', 'All'],
            ['in-progress', 'In progress'],
            ['completed', 'Completed'],
          ] as Array<[ModuleFilterTab, string]>
        ).map(([key, label]) => {
          const active = filterTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilterTab(key)}
              className={`min-h-[44px] border-b-2 pb-2 font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--link)] text-[var(--text)] font-semibold'
                  : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* G6: Winding Level Map Stage Path */}
      {viewMode === 'map' ? (
        <Card className="p-4 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--line)] pb-3">
            <div>
              <h2 className="nw-arcade-pixel text-xs text-[var(--link)]">
                🗺️ NETWORKING OVERWORLD MAP
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Click any unlocked stage node to open that module&apos;s lessons &amp; exam.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
              <span className="text-[var(--gold)]">✔ Gold = Cleared</span>
              <span className="text-[var(--link)]">● Cyan = Current</span>
              <span>🔒 Dim = Locked</span>
            </div>
          </div>

          <div className="relative mx-auto max-w-2xl space-y-4 py-2">
            {modules.map((mod, idx) => {
              const unlocked = isModuleUnlocked(mod.order, modules, progress, user);
              const modPct = getModuleCompletionPercent(mod, progress);
              const isCurrent = mod.id === currentStageId;
              const isCompleted = modPct === 100;
              const stars = getModuleStars(mod, modPct);
              const stagger =
                idx % 3 === 1
                  ? 'sm:ml-12'
                  : idx % 3 === 2
                    ? 'sm:ml-24'
                    : 'sm:ml-0';

              return (
                <div key={mod.id} className={`relative ${stagger}`}>
                  {idx > 0 && (
                    <div
                      aria-hidden="true"
                      className="ml-6 h-4 w-1 bg-[var(--line)]"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!unlocked && onLockedModuleClick) {
                        onLockedModuleClick(mod);
                        return;
                      }
                      setExpandedModuleId(mod.id);
                      setViewMode('list');
                    }}
                    className={`w-full max-w-md flex items-center justify-between gap-3 border-2 p-3.5 text-left transition-colors cursor-pointer ${
                      isCurrent
                        ? 'nw-arcade-node-pulse border-[var(--link)] bg-[var(--field)]'
                        : isCompleted
                          ? 'border-[var(--gold)] bg-[var(--field)] shadow-[4px_4px_0_#000]'
                          : unlocked
                            ? 'border-[var(--accent)] bg-[var(--panel)] shadow-[4px_4px_0_#000]'
                            : 'border-[var(--line)] bg-[var(--side)] opacity-55'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center border-2 nw-arcade-pixel text-xs ${
                          isCompleted
                            ? 'border-[var(--gold)] bg-[var(--gold)] text-[#0a0818]'
                            : isCurrent
                              ? 'border-[var(--link)] bg-[var(--accent)] text-white'
                              : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]'
                        }`}
                      >
                        {isCompleted ? '✔' : unlocked ? `M${mod.order}` : '🔒'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="nw-arcade-pixel text-[9px] text-[var(--link)]">
                            STAGE {mod.order}
                          </span>
                          {isCurrent && (
                            <span className="nw-arcade-pixel text-[8px] text-[var(--pink)]">
                              🤖 YOU ARE HERE
                            </span>
                          )}
                        </div>
                        <div className="truncate text-sm font-bold text-[var(--text)]">
                          {mod.title}
                        </div>
                        <div className="text-xs text-[var(--muted)] tabular-nums">
                          {modPct}% complete ·{' '}
                          <span aria-label={`${stars} of 3 stars`}>
                            {'★'.repeat(stars)}
                            {'☆'.repeat(3 - stars)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}

            {/* Final Boss Map Node */}
            <div className="sm:ml-12">
              <div aria-hidden="true" className="ml-6 h-4 w-1 bg-[var(--pink)]" />
              <div className="w-full max-w-md flex items-center justify-between gap-3 border-2 border-[var(--pink)] bg-[var(--field)] p-3.5 shadow-[5px_5px_0_#000,0_0_16px_rgba(255,94,200,0.3)]">
                <div className="flex items-center gap-3">
                  <span className="text-2xl leading-none" aria-hidden="true">
                    👹
                  </span>
                  <div>
                    <div className="nw-arcade-pixel text-[9px] text-[var(--pink)]">
                      FINAL BOSS STAGE
                    </div>
                    <div className="text-sm font-bold text-[var(--text)]">
                      Take Exam · Comprehensive Boss Battle
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartModuleExam(modules[modules.length - 1]?.id || 'mod-8')}
                  className="nw-arcade-btn-3d h-[38px] px-3 text-[9px] shrink-0 cursor-pointer"
                >
                  ▶ EXAM
                </button>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredModules.length === 0 ? (
            <Card className="p-8 text-center text-sm text-[var(--muted)]">
              No modules match this filter yet.
            </Card>
          ) : (
            filteredModules.map((mod) => {
              const expanded = expandedModuleId === mod.id;
              const unlocked = isModuleUnlocked(mod.order, modules, progress, user);
              const modPct = getModuleCompletionPercent(mod, progress);
              const doneLessons = mod.lessons.filter((l) =>
                progress.completedLessons.includes(l.id)
              ).length;
              const reviewGate = isLessonQuizUnlocked(
                undefined,
                mod.id,
                'review',
                modules,
                progress,
                user
              );
              const examGate = isModuleExamUnlocked(mod.id, modules, progress, user);
              const examMeta = MODULE_EXAMS.find((e) => e.moduleId === mod.id);
              const examRecord = examMeta ? progress.bestQuizScores[examMeta.id] : undefined;
              const examSubmitted = Boolean(examRecord);
              const modQuizzes = getQuizzesForModule(mod.id);
              const passedQuizCount = modQuizzes.filter(
                (q) => progress.bestQuizScores[q.id]?.passed
              ).length;

              return (
                <section
                  key={mod.id}
                  className={`overflow-hidden border-2 border-[var(--line)] bg-[var(--panel)] shadow-[5px_5px_0_#000] transition-opacity ${
                    unlocked ? '' : 'opacity-70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!unlocked && onLockedModuleClick) {
                        onLockedModuleClick(mod);
                      }
                      setExpandedModuleId(expanded ? '' : mod.id);
                    }}
                    className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left hover:bg-[var(--field)]/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <ProgressRing
                        percent={modPct}
                        size={48}
                        stroke={4}
                        color={modPct === 100 ? 'var(--success)' : 'var(--accent)'}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)] tabular-nums">
                          <span className="mono font-medium text-[var(--text)]">
                            Module {mod.order}
                          </span>
                          <span>·</span>
                          <span className="mono">
                            {doneLessons}/{mod.lessons.length} lessons
                          </span>
                          <span>·</span>
                          <span>{mod.estimatedHours}</span>
                          {!unlocked && (
                            <>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                                <Lock className="h-3.5 w-3.5" /> Locked
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1 text-base font-semibold text-[var(--text)]">
                          {mod.title}
                        </h2>
                        <p className="mt-0.5 text-sm text-[var(--muted)]">{mod.subtitle}</p>
                        <div className="mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[var(--field)]">
                          <div
                            className="h-full rounded-full bg-[var(--accent)]"
                            style={{ width: `${Math.max(4, modPct)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center shrink-0 text-[var(--muted)]">
                      {expanded ? (
                        <ChevronDown className="h-5 w-5 text-[var(--text)]" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-[var(--line)] divide-y divide-[var(--line)]">
                      {mod.lessons.map((lesson) => {
                        const isDone = progress.completedLessons.includes(lesson.id);
                        const pct = getLessonProgressPercent(lesson, progress);
                        const simCid =
                          lesson.tryActivity.kind === 'simulation'
                            ? lesson.tryActivity.challengeId
                            : lesson.wiringChallengeId || null;

                        return (
                          <div
                            key={lesson.id}
                            className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <span
                                className={`mono flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border text-xs font-semibold tabular-nums ${
                                  isDone
                                    ? 'border-[var(--success)] text-[var(--success)] bg-[var(--field)]'
                                    : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)]'
                                }`}
                              >
                                {isDone ? <Check className="h-4 w-4" /> : lesson.code}
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-sm font-semibold text-[var(--text)]">
                                  {lesson.code} {lesson.title}
                                </div>
                                <div className="text-xs text-[var(--muted)] tabular-nums">
                                  Page-by-page study · {lesson.durationMin} min · {lesson.quizCount} quizzes
                                  {pct > 0 && !isDone ? ` · ${pct}% read` : ''}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              {simCid && onOpenSimulation && (
                                <button
                                  type="button"
                                  disabled={!unlocked}
                                  onClick={() => onOpenSimulation(simCid)}
                                  className={`min-h-[44px] px-2 text-xs font-semibold whitespace-nowrap ${
                                    unlocked
                                      ? 'text-[var(--link)] hover:underline cursor-pointer'
                                      : 'cursor-not-allowed text-[var(--muted)]/50'
                                  }`}
                                >
                                  {simCid.startsWith('cmd-') ? 'CMD' : '2D Lab'}
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={!unlocked}
                                onClick={() => onOpenLesson(lesson.id)}
                                className={`inline-flex h-[48px] desk:h-[44px] items-center justify-center rounded-[8px] px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                                  !unlocked
                                    ? 'cursor-not-allowed border border-[var(--line)] bg-[var(--field)] text-[var(--muted)]'
                                    : isDone
                                      ? 'border border-[var(--line)] bg-[var(--field)] text-[var(--text)] hover:border-[var(--link)] cursor-pointer'
                                      : 'bg-[var(--accent)] text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer'
                                }`}
                              >
                                {isDone ? 'Review' : 'Start'}
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {mod.reviewQuizCount > 0 && (
                        <div className="flex flex-col gap-3 bg-[var(--field)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                          <div>
                            <div className="text-sm font-semibold text-[var(--text)]">
                              Module {mod.order} Wrap-Up
                            </div>
                            <div className="text-xs text-[var(--muted)] tabular-nums">
                              {passedQuizCount}/{modQuizzes.length} quizzes done · Exam unlocks at{' '}
                              {examGate.neededCount} quizzes
                              {examRecord
                                ? ` · Exam ${examRecord.passed ? 'Passed' : 'Submitted'} (${examRecord.percentage}%)`
                                : ''}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              disabled={!reviewGate.unlocked}
                              onClick={() => onStartModuleReview(mod.id)}
                              className={`min-h-[44px] px-2 text-xs font-semibold whitespace-nowrap ${
                                reviewGate.unlocked
                                  ? 'text-[var(--link)] hover:underline cursor-pointer'
                                  : 'cursor-not-allowed text-[var(--muted)]/50'
                              }`}
                            >
                              Review Quiz
                            </button>
                            <button
                              type="button"
                              disabled={!examGate.unlocked || examSubmitted}
                              onClick={() => onStartModuleExam(mod.id)}
                              className={`inline-flex h-[48px] desk:h-[44px] items-center justify-center rounded-[8px] px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
                                examGate.unlocked && !examSubmitted
                                  ? 'bg-[var(--accent)] text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer'
                                  : 'cursor-not-allowed border border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]'
                              }`}
                            >
                              {examSubmitted
                                ? examRecord?.passed
                                  ? 'Completed'
                                  : 'Submitted'
                                : 'Take Exam'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
