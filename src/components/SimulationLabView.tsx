import { BookOpen, Cable, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  PRACTICE_ARCADE_GAMES,
  type PracticeMiniGameDef,
} from '../data/arcadeEngagements';
import { CMD_SCENARIOS, type CmdScenario } from '../data/cmdScenarios';
import {
  PRACTICE_CMD_MODULES,
  PRACTICE_CMD_SCENARIOS,
  PRACTICE_WIRING_CHALLENGES,
} from '../data/practiceLabs';
import type { UserProgress, WiringChallenge } from '../types';
import { CmdLabPanel, type LabSessionMode } from './CmdLabPanel';
import { PracticeExercisesPanel } from './PracticeExercisesPanel';
import { SimulationView } from './SimulationView';
import { Card, PageHeader } from './ui/Primitives';

export type SimulationSubTab = 'drills' | 'wiring' | 'cmd';

interface SimulationLabViewProps {
  mode: LabSessionMode;
  progress: UserProgress;
  wiringChallenges?: WiringChallenge[];
  cmdScenarios?: CmdScenario[];
  initialSubTab?: SimulationSubTab;
  initialChallengeId?: string | null;
  completedMiniGames?: string[];
  module2Unlocked?: boolean;
  onCompleteMiniGame?: (
    gameId: PracticeMiniGameDef['id'],
    xpReward: number,
    title: string
  ) => void;
  onLockedLabClick?: (message: string) => void;
  onTakeLab?: (challengeId: string, subTab: 'wiring' | 'cmd') => void;
  onProgressUpdated: (next: UserProgress) => void;
}

export function SimulationLabView({
  mode,
  progress,
  wiringChallenges,
  cmdScenarios,
  initialSubTab,
  initialChallengeId,
  completedMiniGames = [],
  module2Unlocked = false,
  onCompleteMiniGame,
  onLockedLabClick,
  onTakeLab,
  onProgressUpdated,
}: SimulationLabViewProps) {
  const isPractice = mode === 'practice';
  const activeGradedCmd = cmdScenarios && cmdScenarios.length > 0 ? cmdScenarios : CMD_SCENARIOS;

  const [subTab, setSubTab] = useState<SimulationSubTab>(() => {
    if (initialChallengeId?.startsWith('cmd-') || initialChallengeId?.startsWith('prac-cmd-')) {
      return 'cmd';
    }
    if (initialChallengeId) return 'wiring';
    if (initialSubTab && (isPractice || initialSubTab !== 'drills')) return initialSubTab;
    return isPractice ? 'drills' : 'wiring';
  });
  const [expanded, setExpanded] = useState(false);

  // B5: Interactive arcade mini-game drawer state
  const [activeGame, setActiveGame] = useState<PracticeMiniGameDef | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [gameFeedback, setGameFeedback] = useState<string>('');
  const [gameShake, setGameShake] = useState(false);

  useEffect(() => {
    if (initialChallengeId?.startsWith('cmd-') || initialChallengeId?.startsWith('prac-cmd-')) {
      setSubTab('cmd');
    } else if (initialChallengeId) {
      setSubTab('wiring');
    } else if (initialSubTab && (isPractice || initialSubTab !== 'drills')) {
      setSubTab(initialSubTab);
    } else {
      setSubTab(isPractice ? 'drills' : 'wiring');
    }
  }, [initialSubTab, initialChallengeId, isPractice]);

  const rawCmdModuleOrder = initialChallengeId?.startsWith('cmd-mod-')
    ? Number(initialChallengeId.replace('cmd-mod-', '')) || 1
    : 1;

  const pracCmdModuleOrder = (() => {
    if (!initialChallengeId) return 1;
    if (initialChallengeId.startsWith('prac-cmd-')) {
      return (
        PRACTICE_CMD_SCENARIOS.find((s) => s.id === initialChallengeId)?.cmdModuleOrder || 1
      );
    }
    if (initialChallengeId.startsWith('cmd-')) {
      const gradedMatch = activeGradedCmd.find(
        (s) => s.id === initialChallengeId || s.cmdModuleOrder === rawCmdModuleOrder
      );
      if (gradedMatch) {
        const byLesson = PRACTICE_CMD_SCENARIOS.find(
          (s) => s.lessonId === gradedMatch.lessonId
        );
        if (byLesson) return byLesson.cmdModuleOrder;
      }
      return Math.max(1, Math.min(PRACTICE_CMD_MODULES.length, rawCmdModuleOrder));
    }
    return 1;
  })();

  const cmdScenarioId =
    initialChallengeId &&
    (/^cmd-/i.test(initialChallengeId) || initialChallengeId.startsWith('prac-cmd-'))
      ? initialChallengeId
      : null;

  const isCmdId = Boolean(
    initialChallengeId &&
      (initialChallengeId.startsWith('cmd-') || initialChallengeId.startsWith('prac-cmd-'))
  );

  const handleAnswerMiniGame = () => {
    if (!activeGame || pickedOption === null) return;
    if (pickedOption === activeGame.correctIndex) {
      onCompleteMiniGame?.(activeGame.id, activeGame.xpReward, activeGame.title);
      setGameFeedback(`✔ CORRECT! +${activeGame.xpReward} XP EARNED`);
    } else {
      setGameFeedback('► NOT QUITE — CHECK THE PINOUT / CIDR AND TRY AGAIN.');
      setGameShake(true);
      window.setTimeout(() => setGameShake(false), 380);
    }
  };

  return (
    <div className={`space-y-6 pb-8 ${expanded ? 'max-w-[1440px]' : ''}`}>
      <PageHeader
        title={isPractice ? 'Practice' : 'Simulation Lab'}
        subtitle={
          isPractice
            ? 'Ungraded topic drills, 2D wiring warm-ups, and CMD exercises.'
            : 'Graded 2D wiring topologies and Windows CMD lab assessments.'
        }
        action={
          <div className="inline-flex items-center flex-wrap gap-1 border-2 border-[var(--line)] bg-[var(--panel)] p-1 shadow-[4px_4px_0_#000]">
            {isPractice && (
              <button
                type="button"
                onClick={() => setSubTab('drills')}
                className={`inline-flex h-[40px] items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  subTab === 'drills'
                    ? 'bg-[var(--accent)] text-[var(--text)]'
                    : 'text-[var(--muted)] hover:bg-[var(--field)] hover:text-[var(--text)]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>Practice Quizzes</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSubTab('wiring')}
              className={`inline-flex h-[40px] items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                subTab === 'wiring'
                  ? 'bg-[var(--accent)] text-[var(--text)]'
                  : 'text-[var(--muted)] hover:bg-[var(--field)] hover:text-[var(--text)]'
              }`}
            >
              <Cable className="h-3.5 w-3.5 shrink-0" />
              <span>{isPractice ? '2D Wiring' : '2D Wiring Lab'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('cmd')}
              className={`inline-flex h-[40px] items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                subTab === 'cmd'
                  ? 'bg-[var(--accent)] text-[var(--text)]'
                  : 'text-[var(--muted)] hover:bg-[var(--field)] hover:text-[var(--text)]'
              }`}
            >
              <Terminal className="h-3.5 w-3.5 shrink-0" />
              <span>{isPractice ? 'CMD Drills' : 'CMD Lab'}</span>
            </button>
          </div>
        }
      />

      {/* B5: Interactive Arcade Mini-Games in Practice mode */}
      {isPractice && (
        <section aria-label="Arcade Mini-Games" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="nw-arcade-pixel text-xs uppercase tracking-wider text-[var(--pink)]">
              🕹️ QUICK PRACTICE MINI-GAMES
            </h2>
            <span className="nw-arcade-pixel text-[9px] text-[var(--muted)] tabular-nums">
              {completedMiniGames.length} / {PRACTICE_ARCADE_GAMES.length} CLEARED
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 desk:grid-cols-3">
            {PRACTICE_ARCADE_GAMES.map((game) => {
              const isDone = completedMiniGames.includes(game.id);
              const isOpen = activeGame?.id === game.id;
              return (
                <Card
                  key={game.id}
                  className={`nw-arcade-hover-card p-4 flex flex-col justify-between gap-3 ${
                    isOpen ? 'border-[var(--link)]' : ''
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex w-[22px] h-[22px] items-center justify-center text-lg leading-none"
                        aria-hidden="true"
                      >
                        {game.emoji}
                      </span>
                      <span className="nw-arcade-pixel text-[9px] text-[var(--gold)]">
                        +{game.xpReward} XP
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[var(--text)]">{game.title}</h3>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">
                      {game.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveGame(game);
                      setPickedOption(null);
                      setGameFeedback('');
                    }}
                    className={
                      isDone
                        ? 'inline-flex h-[42px] w-full items-center justify-center border-2 border-[var(--success)] bg-[var(--field)] nw-arcade-pixel text-[9px] text-[var(--success)] hover:border-[var(--link)] cursor-pointer'
                        : 'nw-arcade-btn-3d inline-flex h-[42px] w-full items-center justify-center text-[10px] cursor-pointer'
                    }
                  >
                    {isDone ? '✔ DONE · REPLAY' : '▶ PLAY'}
                  </button>
                </Card>
              );
            })}
          </div>

          {activeGame && (
            <Card
              className={`border-[var(--link)] p-4 sm:p-5 space-y-4 ${
                gameShake ? 'animate-arcade-shake' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="nw-arcade-pixel text-[10px] text-[var(--link)]">
                  {activeGame.emoji} {activeGame.title} (+{activeGame.xpReward} XP)
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGame(null)}
                  className="nw-arcade-pixel text-[9px] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                >
                  CLOSE ✕
                </button>
              </div>
              <p className="text-base font-bold text-[var(--text)]">{activeGame.question}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeGame.options.map((opt, idx) => {
                  const selected = pickedOption === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setPickedOption(idx);
                        setGameFeedback('');
                      }}
                      className={`flex min-h-[44px] items-center gap-2.5 border-2 px-3 py-2 text-left text-sm font-semibold cursor-pointer ${
                        selected
                          ? 'border-[var(--link)] bg-[var(--accent)]/20 text-[var(--text)]'
                          : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--text)]'
                      }`}
                    >
                      <span className="nw-arcade-pixel text-[9px] text-[var(--link)]">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  role="status"
                  className={`nw-arcade-pixel text-[9px] ${
                    gameFeedback.startsWith('✔')
                      ? 'text-[var(--success)]'
                      : 'text-[var(--pink)]'
                  }`}
                >
                  {gameFeedback}
                </span>
                <button
                  type="button"
                  disabled={pickedOption === null}
                  onClick={handleAnswerMiniGame}
                  className="nw-arcade-btn-3d h-[42px] px-5 text-[10px] disabled:opacity-50 cursor-pointer"
                >
                  SUBMIT ANSWER
                </button>
              </div>
            </Card>
          )}
        </section>
      )}

      {/* B6: Featured Simulation Labs Strip in Testing mode */}
      {!isPractice && (
        <section aria-label="Featured Arcade Labs" className="grid grid-cols-1 gap-4 desk:grid-cols-2">
          <Card className="nw-arcade-hover-card p-4 flex flex-col justify-between gap-3 border-[var(--accent)]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="nw-arcade-pixel text-[9px] text-[var(--gold)]">
                  🔌 FEATURED LAB · +60 XP
                </div>
                <h2 className="text-base font-bold text-[var(--text)]">Cable Wiring Lab</h2>
                <p className="text-xs text-[var(--muted)]">
                  Connect Ethernet straight-through &amp; crossover links in the 2D lab canvas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubTab('wiring')}
                className="nw-arcade-btn-3d shrink-0 px-3.5 py-2.5 text-[9px] whitespace-nowrap cursor-pointer"
              >
                ▶ LAUNCH
              </button>
            </div>
          </Card>

          <Card
            className={`p-4 flex flex-col justify-between gap-3 ${
              module2Unlocked ? 'nw-arcade-hover-card border-[var(--link)]' : 'opacity-70'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="nw-arcade-pixel text-[9px] text-[var(--muted)]">
                  🖧 ADVANCED LAB · MODULE 2
                </div>
                <h2 className="text-base font-bold text-[var(--text)]">Build a LAN</h2>
                <p className="text-xs text-[var(--muted)]">
                  Wire a multi-host switch &amp; router LAN topology under graded grading rules.
                </p>
              </div>
              {module2Unlocked ? (
                <button
                  type="button"
                  onClick={() => setSubTab('wiring')}
                  className="nw-arcade-btn-3d shrink-0 px-3.5 py-2.5 text-[9px] whitespace-nowrap cursor-pointer"
                >
                  ▶ LAUNCH
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onLockedLabClick?.('FINISH MODULE 2 TO UNLOCK BUILD A LAN')
                  }
                  className="nw-arcade-pixel shrink-0 border-2 border-[var(--line)] bg-[var(--field)] px-3 py-2.5 text-[8px] text-[var(--gold)] whitespace-nowrap cursor-pointer"
                >
                  🔒 FINISH MODULE 2
                </button>
              )}
            </div>
          </Card>
        </section>
      )}

      {isPractice && subTab === 'drills' ? (
        <PracticeExercisesPanel
          expanded={expanded}
          onToggleExpand={() => setExpanded((v) => !v)}
        />
      ) : subTab === 'wiring' ? (
        <SimulationView
          key={`${mode}-${initialChallengeId && !isCmdId ? initialChallengeId : 'wiring'}`}
          progress={progress}
          challenges={isPractice ? PRACTICE_WIRING_CHALLENGES : wiringChallenges}
          initialChallengeId={initialChallengeId && !isCmdId ? initialChallengeId : null}
          initialMode={mode}
          lockedMode={mode}
          expanded={expanded}
          onToggleExpand={() => setExpanded((v) => !v)}
          onTakeLab={onTakeLab ? (cid) => onTakeLab(cid, 'wiring') : undefined}
          onProgressUpdated={onProgressUpdated}
        />
      ) : (
        <CmdLabPanel
          key={`${mode}-${isCmdId ? initialChallengeId : 'cmd'}`}
          progress={progress}
          customModules={isPractice ? PRACTICE_CMD_MODULES : undefined}
          customScenarios={isPractice ? PRACTICE_CMD_SCENARIOS : activeGradedCmd}
          initialCmdModuleOrder={isPractice ? pracCmdModuleOrder : rawCmdModuleOrder}
          initialScenarioId={cmdScenarioId}
          initialMode={mode}
          lockedMode={mode}
          expanded={expanded}
          onToggleExpand={() => setExpanded((v) => !v)}
          onTakeLab={onTakeLab ? (sid) => onTakeLab(sid, 'cmd') : undefined}
          onProgressUpdated={onProgressUpdated}
        />
      )}
    </div>
  );
}
