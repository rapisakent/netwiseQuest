import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Lock,
  Maximize2,
  MessageSquare,
  Minimize2,
  StickyNote,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import { CMD_SCENARIOS } from '../data/cmdScenarios';
import {
  PRACTICE_CMD_MODULES,
  PRACTICE_CMD_SCENARIOS,
  PRACTICE_WIRING_CHALLENGES,
} from '../data/practiceLabs';
import { getLessonStudyGuide } from '../data/studyGuides';
import type {
  LearnScreen,
  Lesson,
  LessonComment,
  Module,
  StudyGuideSection,
  UserProfile,
  UserProgress,
} from '../types';
import { CmdLabPanel, type LabSessionMode } from './CmdLabPanel';
import { LessonVisuals } from './LessonVisuals';
import { RankAvatar } from './RankAvatar';
import { SimulationView } from './SimulationView';
import { Card } from './ui/Primitives';

interface LessonPlayerViewProps {
  module: Module;
  lesson: Lesson;
  user: UserProfile;
  progress: UserProgress;
  totalPoints: number;
  onProgressUpdated: (next: UserProgress) => void;
  onBackToLessons: () => void;
  onTakeLessonQuiz: (lessonId: string) => void;
  onOpenSimulation: (challengeId: string, mode?: LabSessionMode) => void;
}

type StudyPage =
  | { id: string; kind: 'goal'; label: string; minSec: number }
  | {
      id: string;
      kind: 'concept';
      label: string;
      minSec: number;
      screen?: LearnScreen;
      guideSection?: StudyGuideSection;
      conceptNumber: number;
      totalConcepts: number;
    }
  | { id: string; kind: 'walkthrough'; label: string; minSec: number }
  | { id: string; kind: 'watch'; label: string; minSec: number }
  | { id: string; kind: 'try'; label: string; minSec: number }
  | { id: string; kind: 'recap'; label: string; minSec: number };

const MIN_LESSON_STUDY_SECONDS = 75;

function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    let videoId = '';
    if (parsed.hostname.includes('youtu.be')) {
      videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.slice(7).split('/')[0] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }
    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
    return `https://www.youtube.com/embed/${videoId}?rel=0`;
  } catch {
    return null;
  }
}

export function LessonPlayerView({
  module,
  lesson,
  user,
  progress,
  totalPoints,
  onProgressUpdated,
  onBackToLessons,
  onTakeLessonQuiz,
  onOpenSimulation,
}: LessonPlayerViewProps) {
  const studyGuide = useMemo(() => getLessonStudyGuide(lesson), [lesson]);
  const isCompleted = progress.completedLessons.includes(lesson.id);
  const isReviewMode = isCompleted || user.role === 'instructor';

  const pages = useMemo<StudyPage[]>(() => {
    const conceptCount = Math.max(lesson.learnScreens.length, studyGuide.sections.length);
    const list: StudyPage[] = [
      { id: 'goal', kind: 'goal', label: 'Overview & Goal', minSec: 12 },
    ];
    for (let i = 0; i < conceptCount; i++) {
      list.push({
        id: `concept-${i}`,
        kind: 'concept',
        label: `Concept ${i + 1} of ${conceptCount}`,
        minSec: 16,
        screen: lesson.learnScreens[i],
        guideSection: studyGuide.sections[i],
        conceptNumber: i + 1,
        totalConcepts: conceptCount,
      });
    }
    list.push({
      id: 'walkthrough',
      kind: 'walkthrough',
      label: 'Reference Table & Walkthrough',
      minSec: 15,
    });
    list.push({
      id: 'watch',
      kind: 'watch',
      label: 'Video Lecture & Transcript',
      minSec: 15,
    });
    list.push({
      id: 'try',
      kind: 'try',
      label: 'Hands-On Self-Check',
      minSec: 10,
    });
    list.push({
      id: 'recap',
      kind: 'recap',
      label: 'Key Takeaways & Quiz',
      minSec: 0,
    });
    return list;
  }, [lesson, studyGuide]);

  const totalPages = pages.length;
  const [stepIndex, setStepIndex] = useState(0);
  const [pageTimeElapsed, setPageTimeElapsed] = useState<Record<number, number>>({});
  const [totalStudySeconds, setTotalStudySeconds] = useState<number>(
    progress.lessonVerification?.[lesson.id]?.studySeconds || 0
  );
  const [tabVisible, setTabVisible] = useState<boolean>(
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );

  const [flippedTerms, setFlippedTerms] = useState<Record<string, boolean>>({});
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [matchError, setMatchError] = useState('');
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [inspectedHotspots, setInspectedHotspots] = useState<string[]>([]);

  const [showWorkspace, setShowWorkspace] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteSavedMsg, setNoteSavedMsg] = useState('');
  const [comments, setComments] = useState<LessonComment[]>([]);
  const [commentInput, setCommentInput] = useState('');
  const [savingStep, setSavingStep] = useState(false);
  const [saveError, setSaveError] = useState('');

  const linkedSimId =
    lesson.tryActivity.kind === 'simulation'
      ? lesson.tryActivity.challengeId
      : lesson.wiringChallengeId || null;
  const [lessonMode, setLessonMode] = useState<'study' | 'practice' | 'testing'>('study');
  const [simExpanded, setSimExpanded] = useState(false);

  useEffect(() => {
    setStepIndex(0);
    setPageTimeElapsed({});
    setTotalStudySeconds(progress.lessonVerification?.[lesson.id]?.studySeconds || 0);
    setFlippedTerms({});
    setSelectedLeft(null);
    setMatchedPairIds([]);
    setMatchError('');
    setSelectedHotspotId(null);
    setInspectedHotspots([]);
    setSaveError('');
    setLessonMode('study');
    setSimExpanded(false);
  }, [lesson.id]);

  useEffect(() => {
    const onVisibilityChange = () => {
      setTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    if (isReviewMode) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setPageTimeElapsed((prev) => ({
        ...prev,
        [stepIndex]: (prev[stepIndex] || 0) + 1,
      }));
      setTotalStudySeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stepIndex, isReviewMode]);

  useEffect(() => {
    let active = true;
    apiRequest<{ note: string; comments: LessonComment[] }>(`/api/lessons/${lesson.id}/workspace`)
      .then((res) => {
        if (!active) return;
        setNoteText(res.note || '');
        setComments(res.comments || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lesson.id]);

  const currentPage = pages[stepIndex] || pages[0];
  const currentPageSpent = pageTimeElapsed[stepIndex] || 0;
  const pageRemainingSec = isReviewMode ? 0 : Math.max(0, currentPage.minSec - currentPageSpent);
  const isBeforeRecap = stepIndex === totalPages - 2;
  const totalStudyRemainingSec =
    isReviewMode || !isBeforeRecap
      ? 0
      : Math.max(0, MIN_LESSON_STUDY_SECONDS - totalStudySeconds);

  const shuffledRightOptions = useMemo(() => {
    if (lesson.tryActivity.kind !== 'match') return [];
    const items = lesson.tryActivity.pairs.map((p) => ({ id: p.id, right: p.right }));
    return [...items].sort((a, b) => a.right.localeCompare(b.right));
  }, [lesson]);

  const tryActivityDone = useMemo(() => {
    if (isReviewMode || progress.lessonVerification?.[lesson.id]?.interactiveDone) return true;
    if (lesson.tryActivity.kind === 'match') {
      return matchedPairIds.length >= lesson.tryActivity.pairs.length;
    }
    if (lesson.tryActivity.kind === 'label') {
      return inspectedHotspots.length >= Math.min(2, lesson.tryActivity.items.length);
    }
    if (lesson.tryActivity.kind === 'simulation') {
      const cid = lesson.tryActivity.challengeId;
      if (cid.startsWith('cmd-mod-')) {
        const modNum = Number(cid.replace('cmd-mod-', ''));
        const scenarios = CMD_SCENARIOS.filter((s) => s.cmdModuleOrder === modNum);
        return scenarios.some((s) => Boolean(progress.cmdScores?.[s.id]));
      }
      return Boolean(progress.wiringScores[cid]);
    }
    return true;
  }, [isReviewMode, lesson, matchedPairIds, inspectedHotspots, progress]);

  const tryGateBlocked =
    currentPage.kind === 'try' &&
    !tryActivityDone &&
    (lesson.tryActivity.kind === 'match' || lesson.tryActivity.kind === 'label');

  const canAdvance =
    pageRemainingSec === 0 && totalStudyRemainingSec === 0 && !tryGateBlocked && !savingStep;

  async function syncLessonMilestone(payload: {
    videoWatched?: boolean;
    interactiveDone?: boolean;
    recapDone?: boolean;
    completed?: boolean;
  }): Promise<boolean> {
    try {
      setSavingStep(true);
      setSaveError('');
      const res = await apiRequest<{ progress: UserProgress }>('/api/progress/lesson', {
        method: 'POST',
        body: {
          lessonId: lesson.id,
          studySeconds: Math.max(totalStudySeconds, MIN_LESSON_STUDY_SECONDS),
          ...payload,
        },
      });
      onProgressUpdated(res.progress);
      return true;
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save lesson milestone.');
      return false;
    } finally {
      setSavingStep(false);
    }
  }

  async function handleNext() {
    if (!canAdvance) return;

    if (currentPage.kind === 'watch') {
      await syncLessonMilestone({ videoWatched: true });
    } else if (currentPage.kind === 'try') {
      const ok = await syncLessonMilestone({
        interactiveDone: true,
        recapDone: true,
        completed: true,
      });
      if (!ok) return;
    }

    setStepIndex((prev) => Math.min(totalPages - 1, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleTakeQuizClick() {
    const ok = await syncLessonMilestone({
      videoWatched: true,
      interactiveDone: true,
      recapDone: true,
      completed: true,
    });
    if (ok || isReviewMode) {
      onTakeLessonQuiz(lesson.id);
    }
  }

  function handlePairClickRight(pairId: string) {
    if (!selectedLeft) {
      setMatchError('Pick a term on the left first.');
      return;
    }
    if (selectedLeft === pairId) {
      setMatchedPairIds((prev) => (prev.includes(pairId) ? prev : [...prev, pairId]));
      setSelectedLeft(null);
      setMatchError('');
    } else {
      setMatchError('Not quite a match — try another definition.');
      setSelectedLeft(null);
    }
  }

  async function saveNote() {
    try {
      await apiRequest(`/api/lessons/${lesson.id}/note`, {
        method: 'PUT',
        body: { note: noteText },
      });
      setNoteSavedMsg('Saved');
      setTimeout(() => setNoteSavedMsg(''), 2000);
    } catch {
      setNoteSavedMsg('Failed to save');
    }
  }

  async function postComment() {
    const trimmed = commentInput.trim();
    if (trimmed.length < 2) return;
    try {
      const res = await apiRequest<{ comments: LessonComment[] }>(
        `/api/lessons/${lesson.id}/comments`,
        {
          method: 'POST',
          body: { body: trimmed },
        }
      );
      setComments(res.comments);
      setCommentInput('');
    } catch {
      // ignore
    }
  }

  const embedUrl = getYouTubeEmbedUrl(
    progress.customVideoLinks?.[lesson.id] || lesson.youtubeUrl
  );
  const progressPct = Math.round(((stepIndex + 1) / totalPages) * 100);

  function renderTryActivity() {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[var(--muted)]">{lesson.tryActivity.prompt}</p>

        {lesson.tryActivity.kind === 'match' && (() => {
          const pairs = lesson.tryActivity.pairs;
          return (
            <div className="space-y-3">
              <div className="grid gap-3 desk:grid-cols-2">
                <div className="space-y-2">
                  {pairs.map((p) => {
                    const isMatched = matchedPairIds.includes(p.id);
                    const isSelected = selectedLeft === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={isMatched}
                        onClick={() => {
                          setSelectedLeft(p.id);
                          setMatchError('');
                        }}
                        className={`min-h-[48px] w-full rounded-[8px] border px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                          isMatched
                            ? 'border-[var(--success)] bg-[var(--field)] text-[var(--success)]'
                            : isSelected
                              ? 'border-[var(--link)] bg-[var(--accent)]/20 text-[var(--text)]'
                              : 'border-[var(--line)] bg-[var(--field)] text-[var(--text)] hover:border-[var(--link)]'
                        }`}
                      >
                        {p.left}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  {shuffledRightOptions.map((item) => {
                    const isMatched = matchedPairIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isMatched}
                        onClick={() => handlePairClickRight(item.id)}
                        className={`min-h-[48px] w-full rounded-[8px] border px-4 py-3 text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                          isMatched
                            ? 'border-[var(--success)] bg-[var(--field)] text-[var(--success)]'
                            : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--text)]'
                        }`}
                      >
                        {item.right}
                      </button>
                    );
                  })}
                </div>
              </div>
              {matchError && <p className="text-xs font-medium text-[var(--danger)]">{matchError}</p>}
              {matchedPairIds.length === pairs.length && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--success)]">
                  <Check className="h-4 w-4" /> All pairs matched!
                </p>
              )}
            </div>
          );
        })()}

        {lesson.tryActivity.kind === 'label' && (
          <div className="space-y-3">
            <LessonVisuals
              type={lesson.tryActivity.visualType}
              interactiveItems={lesson.tryActivity.items}
              selectedHotspotId={selectedHotspotId}
              onSelectHotspot={(id) => {
                setSelectedHotspotId(id);
                setInspectedHotspots((prev) => (prev.includes(id) ? prev : [...prev, id]));
              }}
            />
            <p className="text-xs text-[var(--muted)]">
              Inspect at least 2 items above to verify your understanding ({inspectedHotspots.length} inspected).
            </p>
          </div>
        )}

        {lesson.tryActivity.kind === 'simulation' && (() => {
          const cid = lesson.tryActivity.challengeId;
          const isCmd = cid.startsWith('cmd-mod-');
          const modNum = isCmd ? Number(cid.replace('cmd-mod-', '')) || 1 : 1;
          const scenarios = isCmd ? CMD_SCENARIOS.filter((s) => s.cmdModuleOrder === modNum) : [];
          const solvedCount = isCmd
            ? scenarios.filter((s) => Boolean(progress.cmdScores?.[s.id])).length
            : progress.wiringScores[cid]
              ? 1
              : 0;
          return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-4 py-3">
                <div className="mono text-xs font-semibold text-[var(--text)] tabular-nums">
                  {isCmd
                    ? `CMD Module ${modNum} · ${solvedCount}/${scenarios.length} solved`
                    : `2D Wiring Lab · ${solvedCount ? 'Completed' : 'Ready'}`}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSimExpanded((v) => !v)}
                    className="inline-flex h-[40px] items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--panel)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
                  >
                    {simExpanded ? (
                      <>
                        <Minimize2 className="h-3.5 w-3.5" />
                        <span>Collapse</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-3.5 w-3.5" />
                        <span>Expand</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSimulation(cid, 'practice')}
                    className="inline-flex h-[40px] items-center rounded-[8px] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
                  >
                    Open Lab
                  </button>
                </div>
              </div>

              {isCmd ? (
                <CmdLabPanel
                  key={`embedded-cmd-${modNum}`}
                  progress={progress}
                  customModules={PRACTICE_CMD_MODULES}
                  customScenarios={PRACTICE_CMD_SCENARIOS}
                  initialCmdModuleOrder={Math.max(1, Math.min(PRACTICE_CMD_MODULES.length, modNum))}
                  initialMode="practice"
                  lockedMode="practice"
                  expanded={simExpanded}
                  onToggleExpand={() => setSimExpanded((v) => !v)}
                  onTakeLab={(sid) => onOpenSimulation(sid, 'testing')}
                  onProgressUpdated={onProgressUpdated}
                />
              ) : (
                <SimulationView
                  key={`embedded-sim-${cid}`}
                  progress={progress}
                  challenges={PRACTICE_WIRING_CHALLENGES}
                  initialChallengeId={cid}
                  initialMode="practice"
                  lockedMode="practice"
                  expanded={simExpanded}
                  onToggleExpand={() => setSimExpanded((v) => !v)}
                  onTakeLab={(challengeId) => onOpenSimulation(challengeId, 'testing')}
                  onProgressUpdated={onProgressUpdated}
                />
              )}
            </div>
          );
        })()}
      </div>
    );
  }

  const isWideWorkspace =
    simExpanded ||
    lessonMode !== 'study' ||
    (currentPage.kind === 'try' && lesson.tryActivity.kind === 'simulation');

  return (
    <div className={`mx-auto space-y-5 pb-10 ${isWideWorkspace ? 'max-w-[1400px]' : 'max-w-3xl'}`}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToLessons}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--link)] hover:underline whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>
              Module {module.order} · {lesson.code} {lesson.title}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium tabular-nums">
            {linkedSimId && (
              <div className="inline-flex items-center rounded-[8px] border border-[var(--line)] bg-[var(--panel)] p-1">
                {(['study', 'practice', 'testing'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLessonMode(m)}
                    className={`h-[34px] rounded-[6px] px-3 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      lessonMode === m
                        ? 'bg-[var(--accent)] text-[var(--text)]'
                        : 'text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {m === 'study' ? 'Lesson' : m === 'practice' ? 'Practice' : 'Testing'}
                  </button>
                ))}
              </div>
            )}

            <span className="mono inline-flex items-center gap-1.5 text-[var(--muted)]">
              <Clock className="h-3.5 w-3.5" />
              {isReviewMode ? (
                <span>Review</span>
              ) : !tabVisible ? (
                <span className="text-[var(--danger)]">Paused</span>
              ) : (
                <span>
                  {formatDuration(totalStudySeconds)} / {formatDuration(MIN_LESSON_STUDY_SECONDS)}
                </span>
              )}
            </span>
            {lessonMode === 'study' && (
              <span className="mono font-semibold text-[var(--text)]">
                {stepIndex + 1}/{totalPages}
              </span>
            )}
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--field)] border border-[var(--line)]">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {linkedSimId && lessonMode !== 'study' ? (
        <div className="space-y-4">
          {linkedSimId.startsWith('cmd-') ? (
            <CmdLabPanel
              key={`lesson-cmd-${linkedSimId}-${lessonMode}`}
              progress={progress}
              customModules={lessonMode === 'practice' ? PRACTICE_CMD_MODULES : undefined}
              customScenarios={lessonMode === 'practice' ? PRACTICE_CMD_SCENARIOS : undefined}
              initialCmdModuleOrder={(() => {
                const rawOrder = linkedSimId.startsWith('cmd-mod-')
                  ? Number(linkedSimId.replace('cmd-mod-', '')) || 1
                  : 1;
                return lessonMode === 'practice'
                  ? Math.max(1, Math.min(PRACTICE_CMD_MODULES.length, rawOrder))
                  : rawOrder;
              })()}
              initialScenarioId={
                lessonMode === 'testing' && /^cmd-\d+$/i.test(linkedSimId) ? linkedSimId : null
              }
              initialMode={lessonMode}
              lockedMode={lessonMode}
              expanded={simExpanded}
              onToggleExpand={() => setSimExpanded((v) => !v)}
              onTakeLab={() => setLessonMode('testing')}
              onProgressUpdated={onProgressUpdated}
            />
          ) : (
            <SimulationView
              key={`lesson-wiring-${linkedSimId}-${lessonMode}`}
              progress={progress}
              challenges={lessonMode === 'practice' ? PRACTICE_WIRING_CHALLENGES : undefined}
              initialChallengeId={linkedSimId}
              initialMode={lessonMode}
              lockedMode={lessonMode}
              expanded={simExpanded}
              onToggleExpand={() => setSimExpanded((v) => !v)}
              onTakeLab={() => setLessonMode('testing')}
              onProgressUpdated={onProgressUpdated}
            />
          )}
        </div>
      ) : (
        <article className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-6 space-y-5">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              {currentPage.label}
            </span>
            {!isReviewMode && pageRemainingSec > 0 && (
              <span className="mono inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-[var(--muted)]">
                <Lock className="h-3.5 w-3.5" />
                Minimum page reading: {pageRemainingSec}s
              </span>
            )}
          </header>

          {currentPage.kind === 'goal' && (
            <div className="space-y-4">
              <h1 className="text-[20px] sm:text-[24px] leading-snug text-[var(--text)]">
                {lesson.code} {lesson.title}
              </h1>
              <LessonVisuals type={lesson.learnScreens[0]?.visualType || 'network-overview'} />
              <div className="space-y-2.5">
                <p className="text-base font-medium leading-relaxed text-[var(--text)]">
                  {lesson.goal}
                </p>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{studyGuide.overview}</p>
              </div>
              <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 space-y-1.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                  Timed Study Commitment
                </div>
                <p className="text-sm leading-relaxed text-[var(--muted)]">
                  Work through all {totalPages} pages at your own pace. Each study page includes an active reading timer (and pauses if you leave this tab) so you build real mastery before taking the lesson quiz.
                </p>
              </div>
            </div>
          )}

          {currentPage.kind === 'concept' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[var(--text)]">
                {currentPage.screen?.title || currentPage.guideSection?.heading}
              </h2>

              {currentPage.screen?.visualType && (
                <LessonVisuals type={currentPage.screen.visualType} />
              )}

              {currentPage.screen?.body && (
                <p className="text-base leading-relaxed text-[var(--text)]">
                  {currentPage.screen.body}
                </p>
              )}

              {currentPage.guideSection && (
                <div className="space-y-3 rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 sm:p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                    In-Depth Study Guide · {currentPage.guideSection.heading}
                  </div>
                  {currentPage.guideSection.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm leading-relaxed text-[var(--muted)]">
                      {p}
                    </p>
                  ))}
                  {currentPage.guideSection.bulletPoints &&
                    currentPage.guideSection.bulletPoints.length > 0 && (
                      <ul className="space-y-2 pt-1 text-sm text-[var(--muted)]">
                        {currentPage.guideSection.bulletPoints.map((bp, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                            <span>{bp}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              )}

              {currentPage.screen && currentPage.screen.keyTerms.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <div className="text-xs font-semibold text-[var(--muted)]">
                    Key Terms (tap any card to reveal definition)
                  </div>
                  <div className="grid gap-3 desk:grid-cols-2">
                    {currentPage.screen.keyTerms.map((kt) => {
                      const k = `${stepIndex}:${kt.term}`;
                      const flipped = Boolean(flippedTerms[k]);
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() =>
                            setFlippedTerms((prev) => ({ ...prev, [k]: !prev[k] }))
                          }
                          className={`min-h-[84px] rounded-[10px] border p-4 text-left transition-colors cursor-pointer ${
                            flipped
                              ? 'border-[var(--link)] bg-[var(--field)]'
                              : 'border-[var(--line)] bg-[var(--field)] hover:border-[var(--link)]'
                          }`}
                        >
                          {!flipped ? (
                            <div className="flex h-full flex-col justify-between">
                              <span className="text-sm font-semibold text-[var(--text)]">{kt.term}</span>
                              <span className="mt-2 text-xs text-[var(--muted)]">Tap for definition</span>
                            </div>
                          ) : (
                            <div className="text-xs leading-relaxed text-[var(--text)]">
                              <span className="font-semibold text-[var(--link)]">{kt.term}: </span>
                              {kt.definition}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {currentPage.kind === 'walkthrough' && (
            <div className="space-y-5">
              <h2 className="text-lg font-semibold text-[var(--text)]">
                Applied Reference &amp; Troubleshooting
              </h2>

              {studyGuide.comparisonTable && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[var(--text)]">
                    {studyGuide.comparisonTable.title}
                  </h3>
                  <div className="overflow-x-auto rounded-[10px] border border-[var(--line)]">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="border-b border-[var(--line)] bg-[var(--field)] text-[var(--text)]">
                        <tr>
                          {studyGuide.comparisonTable.headers.map((h, i) => (
                            <th key={i} className="px-4 py-3 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)] text-[var(--muted)]">
                        {studyGuide.comparisonTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-3 align-top ${
                                  cIdx === 0 ? 'font-semibold text-[var(--text)]' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 space-y-3">
                <h3 className="text-sm font-semibold text-[var(--text)]">
                  {studyGuide.walkthroughTitle}
                </h3>
                <ol className="space-y-2.5 text-sm text-[var(--muted)]">
                  {studyGuide.walkthroughSteps.map((st, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--text)] tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{st}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {studyGuide.commonMistakes.length > 0 && (
                <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 space-y-2">
                  <h3 className="text-sm font-semibold text-[var(--text)]">Common Mistakes to Avoid</h3>
                  <ul className="space-y-1.5 text-sm text-[var(--muted)]">
                    {studyGuide.commonMistakes.map((m, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--danger)]" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {currentPage.kind === 'watch' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[var(--text)]">{lesson.videoTitle}</h2>
                <span className="mono text-xs font-medium tabular-nums text-[var(--muted)]">
                  {lesson.videoDuration}
                </span>
              </div>

              {embedUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--side)]">
                  <iframe
                    src={embedUrl}
                    title={lesson.videoTitle}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 text-sm text-[var(--muted)]">
                  Read the full lesson transcript below to complete this lecture step.
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Lecture Transcript
                </div>
                <p className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 text-sm leading-relaxed text-[var(--muted)]">
                  {lesson.transcript}
                </p>
              </div>
            </div>
          )}

          {currentPage.kind === 'try' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[var(--text)]">Hands-On Self-Check</h2>
              {renderTryActivity()}
            </div>
          )}

          {currentPage.kind === 'recap' && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-[var(--text)]">3 Key Takeaways</h2>
              <p className="text-sm text-[var(--muted)]">
                Great work completing your timed study (<span className="mono">{formatDuration(totalStudySeconds)}</span> recorded). You are ready for the {lesson.code} lesson quiz.
              </p>
              <ul className="space-y-2.5">
                {lesson.recapPoints.map((pt, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 text-sm leading-relaxed text-[var(--text)]"
                  >
                    <span className="mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--text)] tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {saveError && (
            <div className="rounded-[8px] border border-[var(--danger)] bg-[var(--field)] px-4 py-3 text-sm font-medium text-[var(--danger)]">
              {saveError}
            </div>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            {stepIndex > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setStepIndex((prev) => Math.max(0, prev - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToLessons}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Modules</span>
              </button>
            )}

            {currentPage.kind !== 'recap' ? (
              <button
                type="button"
                disabled={!canAdvance}
                onClick={() => void handleNext()}
                className={`inline-flex h-[48px] desk:h-[44px] items-center justify-center gap-1.5 rounded-[8px] px-5 text-sm font-semibold transition-colors tabular-nums whitespace-nowrap ${
                  !canAdvance
                    ? 'cursor-not-allowed border border-[var(--line)] bg-[var(--field)] text-[var(--muted)]'
                    : 'bg-[var(--accent)] text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer'
                }`}
              >
                {savingStep ? (
                  'Saving...'
                ) : tryGateBlocked ? (
                  'Complete Check'
                ) : pageRemainingSec > 0 ? (
                  `Wait (${pageRemainingSec}s)`
                ) : totalStudyRemainingSec > 0 ? (
                  `Study (${totalStudyRemainingSec}s)`
                ) : (
                  <>
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled={savingStep}
                onClick={() => void handleTakeQuizClick()}
                className="inline-flex h-[48px] desk:h-[44px] items-center justify-center rounded-[8px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                {savingStep
                  ? 'Loading...'
                  : progress.lessonVerification?.[lesson.id]?.quizPassed
                    ? 'View Quiz Result'
                    : 'Take Quiz'}
              </button>
            )}
          </footer>
        </article>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowWorkspace((v) => !v)}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[var(--link)] hover:underline whitespace-nowrap cursor-pointer"
        >
          <StickyNote className="h-4 w-4" />
          <span>{showWorkspace ? 'Hide Notes' : `Notes (${comments.length})`}</span>
        </button>
      </div>

      {showWorkspace && (
        <Card className="p-4 sm:p-6 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--text)]">Personal Notes</h3>
              {noteSavedMsg && <span className="text-xs text-[var(--success)]">{noteSavedMsg}</span>}
            </div>
            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={`Write personal study notes for ${lesson.code} ${lesson.title}...`}
              className="nw-input w-full px-3.5 py-2.5 text-base"
            />
            <button
              type="button"
              onClick={saveNote}
              className="inline-flex h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Save Notes
            </button>
          </div>

          <div className="space-y-4 border-t border-[var(--line)] pt-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
              <MessageSquare className="h-4 w-4 text-[var(--muted)]" />
              <span>Lesson Q&amp;A</span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <RankAvatar
                  name={`${user.firstName} ${user.lastName}`}
                  avatarUrl={user.avatarUrl}
                  totalPoints={totalPoints}
                  size="xs"
                />
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') postComment();
                  }}
                  placeholder="Ask a question about this lesson..."
                  className="nw-input flex-1 px-3.5 text-base"
                />
              </div>
              <button
                type="button"
                onClick={postComment}
                className="inline-flex h-[48px] desk:h-[44px] items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 text-sm font-semibold text-[var(--link)] hover:border-[var(--link)] cursor-pointer"
              >
                Post
              </button>
            </div>

            {comments.length > 0 && (
              <div className="space-y-3 pt-1">
                {comments.map((c) => (
                  <div key={c.id} className="flex items-start gap-3">
                    <RankAvatar
                      name={c.authorName}
                      avatarUrl={c.authorAvatarUrl}
                      totalPoints={c.authorTotalPoints || 0}
                      size="xs"
                    />
                    <div className="min-w-0 flex-1 rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-4 py-3">
                      <div className="text-xs font-semibold text-[var(--text)]">
                        {c.authorName}
                        <span className="ml-2 font-normal text-[var(--muted)]">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[var(--muted)]">{c.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
