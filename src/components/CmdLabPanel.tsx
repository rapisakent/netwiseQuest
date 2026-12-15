import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Maximize2,
  Minimize2,
  RotateCcw,
  Shield,
  Terminal,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest } from '../api';
import {
  CMD_MODULES,
  CMD_SCENARIOS,
  evaluateTypedCmdScenario,
  type CmdEvalResult,
  type CmdModuleGroup,
  type CmdScenario,
} from '../data/cmdScenarios';
import { MODULES } from '../data/curriculum';
import type { UserProgress } from '../types';

export type LabSessionMode = 'practice' | 'testing';

interface CmdLabPanelProps {
  progress: UserProgress;
  customModules?: CmdModuleGroup[];
  customScenarios?: CmdScenario[];
  initialCmdModuleOrder?: number;
  initialScenarioId?: string | null;
  initialMode?: LabSessionMode;
  lockedMode?: LabSessionMode;
  expanded?: boolean;
  onToggleExpand?: () => void;
  onTakeLab?: (scenarioId: string) => void;
  onProgressUpdated: (next: UserProgress) => void;
}

interface TerminalLine {
  type: 'cmd' | 'out' | 'err' | 'ok';
  text: string;
}

function deterministicScramble(items: string[]): string[] {
  if (items.length <= 1) return items;
  const copy = [...items];
  const rotated = [...copy.slice(1), copy[0]];
  if (rotated.length >= 3) {
    const tmp = rotated[0];
    rotated[0] = rotated[1];
    rotated[1] = tmp;
  }
  return rotated;
}

export function CmdLabPanel({
  progress,
  customModules,
  customScenarios,
  initialCmdModuleOrder = 1,
  initialScenarioId,
  initialMode = 'practice',
  lockedMode,
  expanded = false,
  onToggleExpand,
  onTakeLab,
  onProgressUpdated,
}: CmdLabPanelProps) {
  const activeModules = useMemo(
    () => (customModules && customModules.length > 0 ? customModules : CMD_MODULES),
    [customModules]
  );
  const activeScenarios = useMemo(
    () => (customScenarios && customScenarios.length > 0 ? customScenarios : CMD_SCENARIOS),
    [customScenarios]
  );

  const clampedInitOrder = Math.max(1, Math.min(activeModules.length, initialCmdModuleOrder));

  const [selectedModuleOrder, setSelectedModuleOrder] = useState<number>(clampedInitOrder);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(() => {
    if (initialScenarioId && activeScenarios.some((s) => s.id === initialScenarioId)) {
      return initialScenarioId;
    }
    const first = activeScenarios.find((s) => s.cmdModuleOrder === clampedInitOrder);
    return first?.id || activeScenarios[0].id;
  });
  const [internalLabMode, setInternalLabMode] = useState<LabSessionMode>(lockedMode || initialMode);
  const labMode: LabSessionMode = lockedMode || internalLabMode;
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = onToggleExpand ? expanded : internalExpanded;

  useEffect(() => {
    if (!lockedMode) setInternalLabMode(initialMode);
  }, [initialMode, lockedMode]);

  useEffect(() => {
    if (initialScenarioId && activeScenarios.some((s) => s.id === initialScenarioId)) {
      const target = activeScenarios.find((s) => s.id === initialScenarioId)!;
      setSelectedModuleOrder(target.cmdModuleOrder);
      setSelectedScenarioId(target.id);
      return;
    }
    const order = Math.max(1, Math.min(activeModules.length, initialCmdModuleOrder));
    setSelectedModuleOrder(order);
    const first = activeScenarios.find((s) => s.cmdModuleOrder === order);
    if (first) setSelectedScenarioId(first.id);
  }, [initialCmdModuleOrder, initialScenarioId, activeModules, activeScenarios]);

  const moduleScenarios = useMemo(
    () => activeScenarios.filter((s) => s.cmdModuleOrder === selectedModuleOrder),
    [selectedModuleOrder, activeScenarios]
  );

  const scenario: CmdScenario = useMemo(
    () => activeScenarios.find((s) => s.id === selectedScenarioId) || moduleScenarios[0] || activeScenarios[0],
    [selectedScenarioId, moduleScenarios, activeScenarios]
  );

  const activeModuleMeta = useMemo(
    () => activeModules.find((m) => m.order === scenario.cmdModuleOrder) || activeModules[0],
    [scenario.cmdModuleOrder, activeModules]
  );

  const topicInfo = useMemo(() => {
    for (const mod of MODULES) {
      const les = mod.lessons.find((l) => l.id === scenario.lessonId);
      if (les) {
        return {
          moduleOrder: mod.order,
          moduleTitle: mod.title,
          lessonCode: les.code,
          lessonTitle: les.title,
        };
      }
    }
    return {
      moduleOrder: 7,
      moduleTitle: 'Windows CMD Networking Lab',
      lessonCode: `7.${scenario.cmdModuleOrder}`,
      lessonTitle: activeModuleMeta.title,
    };
  }, [scenario.lessonId, scenario.cmdModuleOrder, activeModuleMeta.title]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [cmdInput, setCmdInput] = useState('');
  const [history, setHistory] = useState<TerminalLine[]>([]);
  const [evalResult, setEvalResult] = useState<CmdEvalResult | null>(null);
  const [commandsCount, setCommandsCount] = useState(0);
  const [hintStep, setHintStep] = useState<0 | 1 | 2>(0);
  const [saving, setSaving] = useState(false);
  const [practicedIds, setPracticedIds] = useState<Record<string, boolean>>({});
  const [practiceJustCleared, setPracticeJustCleared] = useState(false);

  // Interactive drill states
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [orderList, setOrderList] = useState<string[]>([]);
  const [drillFeedback, setDrillFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const terminalEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    resetScenarioState(scenario);
  }, [scenario, labMode]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [history]);

  function resetScenarioState(target: CmdScenario) {
    setIsAdmin(false);
    setCmdInput('');
    setCommandsCount(0);
    setEvalResult(null);
    setHintStep(0);
    setSelectedChoice(null);
    setDrillFeedback(null);
    setPracticeJustCleared(false);
    setOrderList(target.orderSteps ? deterministicScramble(target.orderSteps) : []);
    setHistory([
      {
        type: 'out',
        text:
          target.shellMode === 'powershell'
            ? `Windows PowerShell · ${labMode === 'practice' ? 'Practice Mode' : 'Graded Lab'}`
            : `Microsoft Windows CMD · ${labMode === 'practice' ? 'Practice Mode' : 'Graded Lab'}`,
      },
    ]);
  }

  function handleSelectModule(order: number) {
    const clamped = Math.max(1, Math.min(activeModules.length, order));
    setSelectedModuleOrder(clamped);
    const first = activeScenarios.find((s) => s.cmdModuleOrder === clamped);
    if (first) setSelectedScenarioId(first.id);
  }

  function handleStepScenario(delta: -1 | 1) {
    const idx = activeScenarios.findIndex((s) => s.id === scenario.id);
    if (idx < 0) return;
    const nextIdx = Math.max(0, Math.min(activeScenarios.length - 1, idx + delta));
    const next = activeScenarios[nextIdx];
    setSelectedModuleOrder(next.cmdModuleOrder);
    setSelectedScenarioId(next.id);
  }

  function handleSwitchToTestingLab() {
    if (onTakeLab) {
      const isDirectGraded = CMD_SCENARIOS.some((s) => s.id === scenario.id);
      const matchedGraded = isDirectGraded
        ? scenario.id
        : CMD_SCENARIOS.find((s) => s.lessonId === scenario.lessonId)?.id || CMD_SCENARIOS[0].id;
      onTakeLab(matchedGraded);
    } else {
      setInternalLabMode('testing');
    }
    setPracticeJustCleared(false);
  }

  async function saveCmdCompletion(target: CmdScenario, attemptsUsed: number) {
    if (labMode === 'practice') {
      setPracticedIds((prev) => ({ ...prev, [target.id]: true }));
      setPracticeJustCleared(true);
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest<{ progress: UserProgress }>('/api/progress/cmd', {
        method: 'POST',
        body: {
          challengeId: target.id,
          score: target.points,
          commandsCount: Math.max(1, attemptsUsed),
        },
      });
      onProgressUpdated(res.progress);
    } catch {
      // Keep console usable offline
    } finally {
      setSaving(false);
    }
  }

  const promptPrefix =
    scenario.shellMode === 'powershell'
      ? isAdmin
        ? 'PS C:\\Windows\\System32>'
        : 'PS C:\\Users\\Student>'
      : isAdmin
        ? 'C:\\Windows\\System32>'
        : 'C:\\Users\\Student>';

  async function handleRunTypedCommand(e: React.FormEvent) {
    e.preventDefault();
    const raw = cmdInput.trim();
    if (!raw) return;

    if (raw.toLowerCase() === 'cls' || raw.toLowerCase() === 'clear') {
      setHistory([]);
      setCmdInput('');
      return;
    }

    const nextCount = commandsCount + 1;
    setCommandsCount(nextCount);
    const result = evaluateTypedCmdScenario(scenario, raw, isAdmin);
    setEvalResult(result);

    const newLines: TerminalLine[] = [{ type: 'cmd', text: `${promptPrefix} ${raw}` }];
    for (const line of result.outputLines) {
      newLines.push({
        type: result.passed ? 'ok' : result.needsAdminBlocked || result.pct === 0 ? 'err' : 'out',
        text: line,
      });
    }
    setHistory((prev) => [...prev, ...newLines]);
    setCmdInput('');

    if (result.passed) {
      await saveCmdCompletion(scenario, nextCount);
    }
  }

  async function handleCheckChoose() {
    if (selectedChoice === null) {
      setDrillFeedback({ ok: false, text: 'Select one option first.' });
      return;
    }
    const nextCount = commandsCount + 1;
    setCommandsCount(nextCount);
    if (selectedChoice === scenario.correctChoiceIndex) {
      setDrillFeedback({
        ok: true,
        text:
          labMode === 'practice'
            ? `Practice passed! ${scenario.explanation}`
            : `Correct! +${scenario.points} XP earned. ${scenario.explanation}`,
      });
      await saveCmdCompletion(scenario, nextCount);
    } else {
      setDrillFeedback({
        ok: false,
        text:
          labMode === 'practice'
            ? 'Not quite — review the output and hints above.'
            : 'Not quite — review the command output and select the best diagnosis.',
      });
    }
  }

  function moveOrderItem(index: number, dir: -1 | 1) {
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= orderList.length) return;
    setOrderList((prev) => {
      const next = [...prev];
      const tmp = next[index];
      next[index] = next[targetIdx];
      next[targetIdx] = tmp;
      return next;
    });
    setDrillFeedback(null);
  }

  async function handleCheckOrder() {
    if (!scenario.orderSteps) return;
    const nextCount = commandsCount + 1;
    setCommandsCount(nextCount);
    const isExact = scenario.orderSteps.every((step, i) => orderList[i] === step);
    if (isExact) {
      setDrillFeedback({
        ok: true,
        text:
          labMode === 'practice'
            ? `Practice passed! ${scenario.explanation}`
            : `Sequence verified! +${scenario.points} XP earned. ${scenario.explanation}`,
      });
      await saveCmdCompletion(scenario, nextCount);
    } else {
      const matched = scenario.orderSteps.filter((step, i) => orderList[i] === step).length;
      const pct = Math.round((matched / scenario.orderSteps.length) * 100);
      setDrillFeedback({
        ok: false,
        text: `${matched}/${scenario.orderSteps.length} steps matched (${pct}%).`,
      });
    }
  }

  const totalCmdSolved = activeScenarios.filter((s) => Boolean(progress.cmdScores?.[s.id])).length;
  const totalPracticed = activeScenarios.filter((s) => Boolean(practicedIds[s.id])).length;
  const totalCmdXp = activeScenarios.reduce(
    (sum, s) => sum + (progress.cmdScores?.[s.id]?.score || 0),
    0
  );
  const currentSolved = progress.cmdScores?.[scenario.id];
  const activeScenarioIdx = Math.max(
    0,
    activeScenarios.findIndex((s) => s.id === scenario.id)
  );
  const scenarioIndexInMod = Math.max(
    0,
    moduleScenarios.findIndex((s) => s.id === scenario.id)
  );

  return (
    <div className="space-y-4">
      {/* Top Bar: Topic Identification + Practice/Testing Toggle + Expand */}
      <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 desk:flex-row desk:items-center desk:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
              <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--link)]" />
              <span>
                Module {topicInfo.moduleOrder} ·{' '}
                <span className="mono">{topicInfo.lessonCode}</span> {topicInfo.lessonTitle}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-base font-bold text-[var(--text)]">
                {labMode === 'practice'
                  ? activeModuleMeta.title
                  : `CMD ${activeModuleMeta.order}: ${activeModuleMeta.title}`}
              </h2>
              <span className="mono text-xs text-[var(--muted)]">
                {labMode === 'practice'
                  ? `${totalPracticed}/${activeScenarios.length} practiced`
                  : `${totalCmdSolved}/${activeScenarios.length} labs · ${totalCmdXp} XP`}
              </span>
            </div>
          </div>

          {/* Mode Navigation (Practice vs Testing) & Expand */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!lockedMode && (
              <div className="inline-flex rounded-[8px] border border-[var(--line)] bg-[var(--field)] p-1">
                <button
                  type="button"
                  onClick={() => setInternalLabMode('practice')}
                  className={`h-[36px] rounded-[6px] px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    labMode === 'practice'
                      ? 'bg-[var(--accent)] text-[var(--text)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Practice
                </button>
                <button
                  type="button"
                  onClick={() => setInternalLabMode('testing')}
                  className={`h-[36px] rounded-[6px] px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    labMode === 'testing'
                      ? 'bg-[var(--accent)] text-[var(--text)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Testing
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => (onToggleExpand ? onToggleExpand() : setInternalExpanded((v) => !v))}
              className="inline-flex h-[48px] desk:h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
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
        </div>

        {/* Arrow Selection Bar: Module Selector + Scenario Arrow Stepper */}
        <div className="flex flex-col gap-3 border-t border-[var(--line)] pt-4 desk:flex-row desk:items-center desk:justify-between">
          {/* Module Arrow + Dropdown */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={selectedModuleOrder <= 1}
              onClick={() => handleSelectModule(selectedModuleOrder - 1)}
              aria-label="Previous CMD module"
              className="inline-flex h-[48px] desk:h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--field)] text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer shrink-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <select
              aria-label="Select CMD module"
              value={selectedModuleOrder}
              onChange={(e) => handleSelectModule(Number(e.target.value))}
              className="nw-input h-[48px] desk:h-[44px] min-w-0 flex-1 desk:w-64 px-3 text-base font-medium"
            >
              {activeModules.map((m) => {
                const modScens = activeScenarios.filter((s) => s.cmdModuleOrder === m.order);
                const modDone = modScens.filter((s) =>
                  labMode === 'practice'
                    ? Boolean(practicedIds[s.id])
                    : Boolean(progress.cmdScores?.[s.id])
                ).length;
                return (
                  <option key={m.id} value={m.order}>
                    {labMode === 'practice' ? m.title : `CMD ${m.order}: ${m.title}`} ({modDone}/
                    {modScens.length})
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              disabled={selectedModuleOrder >= activeModules.length}
              onClick={() => handleSelectModule(selectedModuleOrder + 1)}
              aria-label="Next CMD module"
              className="inline-flex h-[48px] desk:h-[44px] w-[44px] items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--field)] text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer shrink-0"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Scenario Arrow Selection */}
          <div className="flex flex-wrap items-center justify-between gap-2 desk:justify-end">
            <button
              type="button"
              disabled={activeScenarioIdx <= 0}
              onClick={() => handleStepScenario(-1)}
              aria-label="Previous scenario"
              className="inline-flex h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {moduleScenarios.map((sc, idx) => {
                const active = sc.id === scenario.id;
                const solved = Boolean(progress.cmdScores?.[sc.id]);
                const practiced = Boolean(practicedIds[sc.id]);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedScenarioId(sc.id)}
                    title={`#${sc.scenarioNumber} (${sc.difficulty})`}
                    className={`flex h-9 w-9 items-center justify-center rounded-[8px] border mono text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                        : solved
                          ? 'border-[var(--success)]/50 bg-[var(--success)]/15 text-[var(--success)]'
                          : practiced
                            ? 'border-[var(--link)]/50 bg-[var(--link)]/15 text-[var(--link)]'
                            : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={activeScenarioIdx >= activeScenarios.length - 1}
              onClick={() => handleStepScenario(1)}
              aria-label="Next scenario"
              className="inline-flex h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Active Scenario Prompt + Terminal / Drill (Full Width) */}
      <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="mono text-xs font-medium text-[var(--muted)]">
            Scenario {scenarioIndexInMod + 1} of {moduleScenarios.length} (#{activeScenarioIdx + 1}/
            {activeScenarios.length})
            {' · '}
            {scenario.difficulty.toUpperCase()}
            {labMode !== 'practice' ? ` · ${scenario.points} XP` : ''}
            {' · '}
            {labMode === 'practice' ? 'Practice' : 'Testing'}
            {scenario.needsAdmin ? ' · Admin' : ''}
            {labMode === 'practice'
              ? practicedIds[scenario.id]
                ? ' · Practiced'
                : ''
              : currentSolved
                ? ` · Solved (${currentSolved.score} XP)`
                : ''}
          </div>

          <div className="flex items-center gap-3 text-sm font-semibold">
            {labMode === 'practice' && (
              <button
                type="button"
                onClick={() => setHintStep((s) => (s === 2 ? 0 : ((s + 1) as 0 | 1 | 2)))}
                className="inline-flex h-[36px] items-center gap-1.5 text-[var(--link)] hover:underline whitespace-nowrap cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" />
                {hintStep === 0 ? 'Hint' : hintStep === 1 ? 'More' : 'Hide'}
              </button>
            )}
            <button
              type="button"
              onClick={() => resetScenarioState(scenario)}
              className="inline-flex h-[36px] items-center gap-1.5 text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        <h3 className="text-base font-bold text-[var(--text)]">{scenario.prompt}</h3>

        {labMode === 'practice' && (
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-4 py-3 text-sm text-[var(--text)]">
            <span className="font-semibold text-[var(--link)]">Guide:</span> {scenario.hints[0]}
            {scenario.kind === 'type' && (
              <>
                {' · '}
                <code className="mono font-semibold text-[var(--text)]">
                  {scenario.expectedCommand}
                </code>
              </>
            )}
          </div>
        )}

        {scenario.outputDisplay && scenario.outputDisplay.length > 0 && (
          <pre className="overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--side)] p-4 mono text-xs leading-relaxed text-[var(--text)]">
            {scenario.outputDisplay.join('\n')}
          </pre>
        )}

        {labMode === 'practice' && hintStep > 0 && (
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 text-sm text-[var(--text)] space-y-1.5">
            <div>
              <span className="font-semibold text-[var(--link)]">Hint 1:</span> {scenario.hints[0]}
            </div>
            {hintStep === 2 && (
              <div>
                <span className="font-semibold text-[var(--link)]">Hint 2:</span>{' '}
                <code className="mono text-[var(--text)]">{scenario.hints[1]}</code>
              </div>
            )}
          </div>
        )}

        {practiceJustCleared && labMode === 'practice' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--success)]/40 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">
            <span className="font-semibold">
              Practice complete. Ready to take the graded CMD Lab?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchToTestingLab}
                className="inline-flex h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                Take Lab
              </button>
              {activeScenarioIdx < activeScenarios.length - 1 && (
                <button
                  type="button"
                  onClick={() => handleStepScenario(1)}
                  className="inline-flex h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* TYPE SCENARIO: WINDOWS TERMINAL */}
      {scenario.kind === 'type' && (
        <section className="space-y-3">
          <div
            onClick={() => inputRef.current?.focus()}
            className="overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--side)] text-[var(--text)]"
          >
            {/* Title Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--panel)] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs mono font-semibold text-[var(--text)]">
                <Terminal className="h-4 w-4 text-[var(--link)]" />
                <span>
                  {scenario.shellMode === 'powershell'
                    ? isAdmin
                      ? 'Administrator: PowerShell'
                      : 'Windows PowerShell'
                    : isAdmin
                      ? 'Administrator: CMD'
                      : 'Command Prompt'}
                </span>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsAdmin((v) => !v);
                }}
                className={`inline-flex h-[36px] items-center gap-1.5 rounded-[8px] px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isAdmin
                    ? 'bg-[var(--accent)] text-[var(--text)]'
                    : 'border border-[var(--line)] bg-[var(--field)] text-[var(--text)] hover:border-[var(--accent)]'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                {isAdmin ? 'Admin On' : 'Run Admin'}
              </button>
            </div>

            {/* Output Buffer */}
            <div
              className={`overflow-y-auto p-4 mono text-xs sm:text-sm space-y-1.5 leading-relaxed ${
                isExpanded ? 'min-h-[300px] max-h-[460px]' : 'min-h-[200px] max-h-[300px]'
              }`}
            >
              {history.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.type === 'cmd'
                      ? 'font-semibold text-[var(--text)]'
                      : line.type === 'ok'
                        ? 'text-[var(--success)]'
                        : line.type === 'err'
                          ? 'text-[var(--danger)]'
                          : 'text-[var(--muted)]'
                  }
                >
                  {line.text}
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>

            {/* Command Input */}
            <form
              onSubmit={handleRunTypedCommand}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 border-t border-[var(--line)] bg-[var(--field)] px-4 py-2.5"
            >
              <span className="shrink-0 mono text-xs font-semibold text-[var(--link)]">
                {promptPrefix}
              </span>
              <input
                ref={inputRef}
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                placeholder="Type command and press Enter..."
                autoComplete="off"
                spellCheck={false}
                className="min-w-[140px] h-[44px] flex-1 bg-transparent mono text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="shrink-0 inline-flex h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                {saving ? 'Saving...' : 'Run'}
              </button>
            </form>
          </div>

          {evalResult && (
            <div
              className={`rounded-[10px] border p-4 space-y-2 ${
                evalResult.passed
                  ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
                  : 'border-[var(--line)] bg-[var(--panel)] text-[var(--text)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mono text-xs font-semibold">
                <span>
                  {evalResult.passed
                    ? labMode === 'practice'
                      ? 'Practice Passed'
                      : `Cleared · +${scenario.points} XP`
                    : `Match · ${evalResult.pct}%`}
                </span>
                <span className="text-[var(--muted)]">
                  Command {evalResult.breakdown.commandMatch}/50 · Flags{' '}
                  {evalResult.breakdown.flagsMatch}/30 · Target {evalResult.breakdown.targetMatch}/20
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm">{evalResult.feedback}</p>
                {evalResult.passed && activeScenarioIdx < activeScenarios.length - 1 && (
                  <button
                    type="button"
                    onClick={() => handleStepScenario(1)}
                    className="inline-flex h-[44px] items-center gap-1 rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
                  >
                    <span>Next Lab</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* CHOOSE DRILL */}
      {scenario.kind === 'choose' && scenario.choices && (
        <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-5 space-y-4">
          <div className="space-y-2">
            {scenario.choices.map((choice, idx) => {
              const selected = selectedChoice === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedChoice(idx);
                    setDrillFeedback(null);
                  }}
                  className={`flex w-full min-h-[48px] items-start gap-3 rounded-[8px] border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)]/15 font-semibold text-[var(--text)]'
                      : 'border-[var(--line)] bg-[var(--field)] text-[var(--text)] hover:border-[var(--accent)]/60'
                  }`}
                >
                  <span className="mono text-xs font-bold text-[var(--link)] pt-0.5">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{choice}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {drillFeedback ? (
              <p
                className={`text-sm font-medium ${
                  drillFeedback.ok ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                }`}
              >
                {drillFeedback.text}
              </p>
            ) : (
              <span className="text-sm text-[var(--muted)]">Pick the best diagnosis above.</span>
            )}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={saving}
                onClick={handleCheckChoose}
                className="inline-flex h-[48px] desk:h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                Check
              </button>
              {activeScenarioIdx < activeScenarios.length - 1 && (
                <button
                  type="button"
                  onClick={() => handleStepScenario(1)}
                  className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ORDER DRILL */}
      {scenario.kind === 'order' && orderList.length > 0 && (
        <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5 space-y-3">
          <div className="text-xs font-semibold text-[var(--muted)]">
            Order commands from step 1 to step {orderList.length}:
          </div>

          <div className="space-y-2">
            {orderList.map((stepText, idx) => (
              <div
                key={stepText}
                className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-[var(--accent)] mono text-xs font-bold text-[var(--text)]">
                    {idx + 1}
                  </span>
                  <span className="mono text-xs sm:text-sm font-medium text-[var(--text)]">
                    {stepText}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOrderItem(idx, -1)}
                    aria-label={`Move step ${idx + 1} up`}
                    className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderList.length - 1}
                    onClick={() => moveOrderItem(idx, 1)}
                    aria-label={`Move step ${idx + 1} down`}
                    className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--panel)] text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {drillFeedback ? (
              <p
                className={`flex-1 text-sm font-medium ${
                  drillFeedback.ok ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                }`}
              >
                {drillFeedback.text}
              </p>
            ) : (
              <span className="text-sm text-[var(--muted)]">Use arrows to reorder steps.</span>
            )}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={saving}
                onClick={handleCheckOrder}
                className="inline-flex h-[48px] desk:h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                Check
              </button>
              {activeScenarioIdx < activeScenarios.length - 1 && (
                <button
                  type="button"
                  onClick={() => handleStepScenario(1)}
                  className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
