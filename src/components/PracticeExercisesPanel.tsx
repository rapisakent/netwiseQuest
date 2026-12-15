import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  PRACTICE_EXERCISES,
  PRACTICE_TOPICS,
  type PracticeExercise,
} from '../data/practiceExercises';
import { Card } from './ui/Primitives';

interface PracticeExercisesPanelProps {
  expanded?: boolean;
  onToggleExpand?: () => void;
}

function deterministicScramble(items: string[]): string[] {
  if (items.length <= 1) return items;
  const rotated = [...items.slice(1), items[0]];
  if (rotated.length >= 3) {
    const tmp = rotated[0];
    rotated[0] = rotated[1];
    rotated[1] = tmp;
  }
  return rotated;
}

export function PracticeExercisesPanel({
  expanded = false,
  onToggleExpand,
}: PracticeExercisesPanelProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(PRACTICE_TOPICS[0].id);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(PRACTICE_EXERCISES[0].id);
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = onToggleExpand ? expanded : internalExpanded;

  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [orderList, setOrderList] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [clearedMap, setClearedMap] = useState<Record<string, boolean>>({});

  const topicExercises = useMemo(
    () => PRACTICE_EXERCISES.filter((e) => e.topicId === selectedTopicId),
    [selectedTopicId]
  );

  const activeTopic = useMemo(
    () => PRACTICE_TOPICS.find((t) => t.id === selectedTopicId) || PRACTICE_TOPICS[0],
    [selectedTopicId]
  );

  const exercise: PracticeExercise = useMemo(
    () =>
      PRACTICE_EXERCISES.find((e) => e.id === selectedExerciseId) ||
      topicExercises[0] ||
      PRACTICE_EXERCISES[0],
    [selectedExerciseId, topicExercises]
  );

  useEffect(() => {
    resetExercise(exercise);
  }, [exercise]);

  function resetExercise(target: PracticeExercise) {
    setSelectedChoice(null);
    setInputValue('');
    setOrderList(target.orderItems ? deterministicScramble(target.orderItems) : []);
    setShowHint(false);
    setFeedback(null);
  }

  function handleSelectTopic(topicId: string) {
    setSelectedTopicId(topicId);
    const first = PRACTICE_EXERCISES.find((e) => e.topicId === topicId);
    if (first) setSelectedExerciseId(first.id);
  }

  const globalIdx = PRACTICE_EXERCISES.findIndex((e) => e.id === exercise.id);
  const hasPrev = globalIdx > 0;
  const hasNext = globalIdx >= 0 && globalIdx < PRACTICE_EXERCISES.length - 1;

  function handleStep(delta: -1 | 1) {
    if (globalIdx < 0) return;
    const nextIdx = Math.max(0, Math.min(PRACTICE_EXERCISES.length - 1, globalIdx + delta));
    const target = PRACTICE_EXERCISES[nextIdx];
    setSelectedTopicId(target.topicId);
    setSelectedExerciseId(target.id);
  }

  function moveOrderItem(idx: number, dir: -1 | 1) {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= orderList.length) return;
    setOrderList((prev) => {
      const copy = [...prev];
      const tmp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = tmp;
      return copy;
    });
    setFeedback(null);
  }

  function handleCheck() {
    if (exercise.kind === 'choice') {
      if (selectedChoice === null) {
        setFeedback({ ok: false, text: 'Select one answer option first.' });
        return;
      }
      if (selectedChoice === exercise.correctIndex) {
        setClearedMap((prev) => ({ ...prev, [exercise.id]: true }));
        setFeedback({ ok: true, text: `Correct! ${exercise.explanation}` });
      } else {
        setFeedback({ ok: false, text: 'Not quite. Review the hint or try another option.' });
      }
      return;
    }

    if (exercise.kind === 'input') {
      const normalized = inputValue.trim().toLowerCase();
      if (!normalized) {
        setFeedback({ ok: false, text: 'Type your answer before checking.' });
        return;
      }
      const accepted = (exercise.acceptedAnswers || []).map((a) => a.toLowerCase());
      if (accepted.includes(normalized)) {
        setClearedMap((prev) => ({ ...prev, [exercise.id]: true }));
        setFeedback({ ok: true, text: `Correct! ${exercise.explanation}` });
      } else {
        setFeedback({ ok: false, text: 'Incorrect value. Check the hint and try again.' });
      }
      return;
    }

    if (exercise.kind === 'order' && exercise.orderItems) {
      const exact = exercise.orderItems.every((item, idx) => orderList[idx] === item);
      if (exact) {
        setClearedMap((prev) => ({ ...prev, [exercise.id]: true }));
        setFeedback({ ok: true, text: `Correct sequence! ${exercise.explanation}` });
      } else {
        const matched = exercise.orderItems.filter((item, idx) => orderList[idx] === item).length;
        setFeedback({
          ok: false,
          text: `${matched}/${exercise.orderItems.length} positions matched. Adjust the order and check again.`,
        });
      }
    }
  }

  const clearedCount = Object.values(clearedMap).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>
                Module {activeTopic.moduleOrder} · {activeTopic.lessonCode} {activeTopic.title}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="text-base font-semibold text-[var(--text)]">
                Topic {activeTopic.order}: {activeTopic.title}
              </h2>
              <span className="mono text-xs text-[var(--muted)] tabular-nums">
                {clearedCount}/{PRACTICE_EXERCISES.length} checked
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (onToggleExpand ? onToggleExpand() : setInternalExpanded((v) => !v))}
            className="inline-flex h-[48px] desk:h-[44px] items-center gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExpanded ? (
              <>
                <Minimize2 className="h-4 w-4" />
                <span>Collapse</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" />
                <span>Expand</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--line)] pt-4 desk:flex-row desk:items-center desk:justify-between">
          <div className="min-w-0 flex-1">
            <select
              aria-label="Select practice topic"
              value={selectedTopicId}
              onChange={(e) => handleSelectTopic(e.target.value)}
              className="nw-input h-[48px] desk:h-[44px] w-full desk:max-w-md px-3 text-base"
            >
              {PRACTICE_TOPICS.map((t) => {
                const tExs = PRACTICE_EXERCISES.filter((ex) => ex.topicId === t.id);
                const tDone = tExs.filter((ex) => clearedMap[ex.id]).length;
                return (
                  <option key={t.id} value={t.id}>
                    Topic {t.order}: {t.title} ({tDone}/{tExs.length})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 desk:justify-end">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => handleStep(-1)}
              className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--link)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>

            <div className="flex flex-wrap items-center gap-1">
              {topicExercises.map((ex, idx) => {
                const active = ex.id === exercise.id;
                const done = Boolean(clearedMap[ex.id]);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => setSelectedExerciseId(ex.id)}
                    className={`mono flex h-9 w-9 items-center justify-center rounded-[8px] border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                        : done
                          ? 'border-[var(--success)] bg-[var(--field)] text-[var(--success)]'
                          : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--link)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => handleStep(1)}
              className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-xs font-semibold text-[var(--text)] hover:border-[var(--link)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>

      <Card className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--muted)] tabular-nums">
            <span>
              Question {exercise.exerciseNumber} of {topicExercises.length} ·{' '}
              {exercise.difficulty.toUpperCase()}
            </span>
            {clearedMap[exercise.id] && (
              <span className="inline-flex items-center gap-1 text-[var(--success)]">
                <Check className="h-3.5 w-3.5" /> Practiced
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex min-h-[40px] items-center gap-1 text-[var(--link)] hover:underline whitespace-nowrap cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
            </button>
            <button
              type="button"
              onClick={() => resetExercise(exercise)}
              className="inline-flex min-h-[40px] items-center gap-1 text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-semibold text-[var(--text)]">{exercise.title}</h3>
          <p className="text-sm leading-relaxed text-[var(--muted)]">{exercise.prompt}</p>
        </div>

        {exercise.contextLines && exercise.contextLines.length > 0 && (
          <pre className="mono overflow-x-auto rounded-[8px] border border-[var(--line)] bg-[var(--side)] p-4 text-xs leading-relaxed text-[var(--text)]">
            {exercise.contextLines.join('\n')}
          </pre>
        )}

        {showHint && (
          <div className="rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 py-3 text-sm text-[var(--text)]">
            <span className="font-semibold text-[var(--link)]">Hint:</span> {exercise.hint}
          </div>
        )}

        {exercise.kind === 'choice' && exercise.options && (
          <div className="space-y-2">
            {exercise.options.map((opt, idx) => {
              const selected = selectedChoice === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedChoice(idx);
                    setFeedback(null);
                  }}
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
        )}

        {exercise.kind === 'input' && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-[var(--muted)]">Your Answer</label>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setFeedback(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheck();
              }}
              placeholder={exercise.inputPlaceholder || 'Type answer...'}
              className="nw-input mono h-[48px] desk:h-[44px] w-full max-w-md px-3.5 text-base"
            />
          </div>
        )}

        {exercise.kind === 'order' && orderList.length > 0 && (
          <div className="space-y-2">
            {orderList.map((item, idx) => (
              <div
                key={item}
                className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--text)] tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-medium text-[var(--text)]">{item}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOrderItem(idx, -1)}
                    aria-label={`Move step ${idx + 1} up`}
                    className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--link)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderList.length - 1}
                    onClick={() => moveOrderItem(idx, 1)}
                    aria-label={`Move step ${idx + 1} down`}
                    className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--link)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {feedback && (
          <div
            className={`rounded-[8px] border px-4 py-3 text-sm font-medium leading-relaxed ${
              feedback.ok
                ? 'border-[var(--success)] bg-[var(--field)] text-[var(--success)]'
                : 'border-[var(--danger)] bg-[var(--field)] text-[var(--danger)]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => handleStep(-1)}
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCheck}
              className="inline-flex h-[48px] desk:h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
            >
              Check
            </button>
            {hasNext && (
              <button
                type="button"
                onClick={() => handleStep(1)}
                className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 text-sm font-semibold text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
