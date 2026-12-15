import { Play } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DAILY_QUEST_DEFS,
  getHoursUntilManilaMidnight,
} from '../data/arcadeEngagements';
import { MODULES, getXpRankInfo } from '../data/curriculum';
import {
  DEFAULT_WEEKLY_EVENTS,
  SEASON_PASS_TIERS,
  SHOP_ITEMS,
  TOPIC_MASTERY_DEFS,
  type WeeklyEventDef,
} from '../data/gamificationData';
import { ALL_QUIZZES } from '../data/quizzes';
import type { Module, QuizItem, UserProfile, UserProgress } from '../types';
import type { GameState } from '../utils/gameState';
import {
  getActiveContinueLesson,
  getDailyGoalCount,
  getModuleCompletionPercent,
  getUserRankState,
  isModuleUnlocked,
} from '../utils/progression';
import { AnimatedNumber, PinguMascotCard } from './GamificationOverlays';
import { ProgressRing } from './ProgressRing';
import { RankAvatar } from './RankAvatar';
import { Card, PageHeader } from './ui/Primitives';

interface HomeViewProps {
  user: UserProfile;
  progress: UserProgress;
  modules?: Module[];
  quizzes?: QuizItem[];
  leaderboardRank?: number;
  effectiveTotalPoints?: number;
  searchQuery?: string;
  completedQuestIds?: string[];
  gameState?: GameState;
  activeWeeklyEvent?: WeeklyEventDef;
  onTriggerDailyQuest?: (questId: 'daily-lesson' | 'daily-quiz', xpReward: number) => void;
  onLockedModuleClick?: (mod: Module) => void;
  onContinueLesson: (moduleId: string, lessonId: string) => void;
  onOpenModule: (moduleId: string) => void;
  onQuickQuiz?: () => void;
  onClaimSeasonTier?: (tier: number) => void;
  onClaimEventReward?: (event: WeeklyEventDef) => void;
  onResolveMistake?: (quizId: string) => void;
}

export function HomeView({
  user,
  progress,
  modules = MODULES,
  quizzes = ALL_QUIZZES,
  leaderboardRank,
  effectiveTotalPoints,
  searchQuery = '',
  completedQuestIds = [],
  gameState,
  activeWeeklyEvent = DEFAULT_WEEKLY_EVENTS[0],
  onTriggerDailyQuest,
  onLockedModuleClick,
  onContinueLesson,
  onOpenModule,
  onQuickQuiz,
  onClaimSeasonTier,
  onClaimEventReward,
  onResolveMistake,
}: HomeViewProps) {
  const [seasonOpen, setSeasonOpen] = useState(false);
  const [mistakeModalOpen, setMistakeModalOpen] = useState(false);
  const [mistakeIdx, setMistakeIdx] = useState(0);
  const [mistakeFeedback, setMistakeFeedback] = useState<string | null>(null);

  const active = getActiveContinueLesson(modules, progress);
  const baseRankState = getUserRankState(progress);
  const totalPoints = effectiveTotalPoints ?? baseRankState.totalPoints;
  const rank = getXpRankInfo(totalPoints);
  const progressPercent =
    rank.nextPoints === null
      ? 100
      : Math.min(
          100,
          Math.round(
            (Math.max(0, totalPoints - rank.minPoints) /
              Math.max(1, rank.nextPoints - rank.minPoints)) *
              100
          )
        );

  const streakDays = Math.max(progress.streakDays || 0, gameState?.streak || 0);
  const realDailyDone = getDailyGoalCount(progress);
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  const equippedNameColor = useMemo(() => {
    const id = gameState?.equipped.nameColor;
    if (!id) return undefined;
    return SHOP_ITEMS.find((it) => it.id === id)?.previewValue;
  }, [gameState?.equipped.nameColor]);

  const equippedTitle = useMemo(() => {
    const id = gameState?.equipped.title;
    if (!id) return null;
    return SHOP_ITEMS.find((it) => it.id === id)?.previewValue || null;
  }, [gameState?.equipped.title]);

  const questDoneMap: Record<'daily-lesson' | 'daily-quiz', boolean> = {
    'daily-lesson': completedQuestIds.includes('daily-lesson') || realDailyDone >= 1,
    'daily-quiz': completedQuestIds.includes('daily-quiz') || realDailyDone >= 2,
  };
  const completedQuestsCount = DAILY_QUEST_DEFS.filter((q) => questDoneMap[q.id]).length;
  const effectiveDailyDone = Math.max(Math.min(realDailyDone, 2), completedQuestsCount);
  const hoursLeft = getHoursUntilManilaMidnight();

  const dailyGoalTarget = gameState?.dailyGoalTarget || 30;
  const dailyXpEarned = gameState?.dailyXpEarned || 0;
  const dailyXpPct = Math.min(100, Math.round((dailyXpEarned / Math.max(1, dailyGoalTarget)) * 100));
  const currentHour = new Date().getHours();
  const streakAtRisk = currentHour >= 19 && dailyXpEarned === 0 && streakDays > 1;

  // Weekly event status (G10)
  const eventCount = gameState?.eventProgress[activeWeeklyEvent.id] || 0;
  const eventClaimed = Boolean(gameState?.claimedEvents.includes(activeWeeklyEvent.id));
  const eventReady = eventCount >= activeWeeklyEvent.targetActivityCount && !eventClaimed;

  // Weakest topic & Mistake Bank (G14)
  const weakestTopic = useMemo(() => {
    let bestPick = TOPIC_MASTERY_DEFS[0];
    let lowestScore = 999;
    for (const def of TOPIC_MASTERY_DEFS) {
      const topicScores = Object.values(progress.bestQuizScores || {}).filter((rec) =>
        def.moduleIds.includes(rec.moduleId)
      );
      const avg =
        topicScores.length === 0
          ? 0
          : Math.round(
              topicScores.reduce((s, r) => s + r.percentage, 0) / topicScores.length
            );
      if (avg < lowestScore) {
        lowestScore = avg;
        bestPick = def;
      }
    }
    return { def: bestPick, avg: lowestScore === 999 ? 0 : lowestScore };
  }, [progress.bestQuizScores]);

  const mistakeQuestions = useMemo(() => {
    const ids = gameState?.mistakeBank || [];
    return ids
      .map((id) => quizzes.find((q) => q.id === id))
      .filter((q): q is QuizItem => Boolean(q));
  }, [gameState?.mistakeBank, quizzes]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleModules = normalizedQuery
    ? modules.filter((mod) => {
        const modText = `module ${mod.order} ${mod.title} ${mod.subtitle}`.toLowerCase();
        if (modText.includes(normalizedQuery)) return true;
        return mod.lessons.some((l) =>
          `${l.code} ${l.title} ${l.goal}`.toLowerCase().includes(normalizedQuery)
        );
      })
    : modules;

  const activeMistakeQ = mistakeQuestions[mistakeIdx % Math.max(1, mistakeQuestions.length)];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title={`Hello, ${user.firstName}`}
        subtitle="Resume your active lesson or open any module below."
        action={
          <div className="nw-arcade-pixel inline-flex items-center border-2 border-[var(--link)] bg-[var(--field)] px-3 py-2 text-[9px] sm:text-[10px] font-medium text-[var(--link)] tabular-nums shadow-[4px_4px_0_#000,0_0_12px_rgba(79,216,240,0.28)]">
            {user.cohort} ·{' '}
            <span className="ml-1 text-[var(--text)]">
              <AnimatedNumber value={totalPoints} suffix=" XP" />
            </span>
          </div>
        }
      />

      {/* Calm Streak-at-Risk Hint (G2) */}
      {streakAtRisk && (
        <div className="border-2 border-[var(--gold)] bg-[var(--field)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span>
            🔥 Friendly reminder: earn any XP tonight to keep your{' '}
            <span className="font-bold text-[var(--gold)]">{streakDays}-day streak</span> alive
            {gameState && gameState.freezeCount > 0 ? ' (1 🧊 Freeze ready if needed).' : '.'}
          </span>
          <button
            type="button"
            onClick={() => onContinueLesson(active.module.id, active.lesson.id)}
            className="nw-arcade-pixel text-[9px] text-[var(--link)] hover:underline cursor-pointer"
          >
            QUICK LESSON ▶
          </button>
        </div>
      )}

      {/* Primary Continue Learning Card */}
      <Card className="border-[var(--accent)] p-4 sm:p-6 shadow-[5px_5px_0_#000,0_0_22px_rgba(108,75,240,0.3)]">
        <div className="flex flex-col gap-4 desk:flex-row desk:items-center desk:justify-between">
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="nw-arcade-pixel text-[9px] sm:text-[10px] font-medium text-[var(--pink)] truncate">
              Module {active.module.order}: {active.module.title}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text)]">
              Continue: {active.lesson.code} {active.lesson.title}
            </h2>
            <div className="flex items-center gap-3">
              <div className="nw-arcade-progress-track flex-1 overflow-hidden">
                <div
                  className="nw-arcade-progress-fill"
                  style={{ width: `${Math.max(4, active.percent)}%` }}
                />
              </div>
              <span className="nw-arcade-pixel text-[10px] font-medium tabular-nums text-[var(--link)]">
                {active.percent}%
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onContinueLesson(active.module.id, active.lesson.id)}
            className="nw-arcade-btn-3d inline-flex h-[48px] desk:h-[44px] w-full desk:w-auto shrink-0 items-center justify-center gap-2 px-5 whitespace-nowrap cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Continue</span>
          </button>
        </div>
      </Card>

      {/* Player Standing + Streak + Daily Goal */}
      <Card className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={
                leaderboardRank === 1
                  ? 'pt-5 pb-2 px-7'
                  : leaderboardRank && leaderboardRank <= 10
                    ? 'pt-3 pb-2 px-2'
                    : ''
              }
            >
              <RankAvatar
                name={fullName}
                avatarUrl={user.avatarUrl}
                totalPoints={totalPoints}
                pxSize={leaderboardRank === 1 ? 84 : 76}
                leaderboardRank={leaderboardRank}
                useCssRankFrame
                arcadeSquare
                showLevelBadge
              />
            </div>
            <div className="min-w-0">
              <div
                className="text-lg font-bold text-[var(--text)] truncate"
                style={equippedNameColor ? { color: equippedNameColor } : undefined}
              >
                {fullName}
              </div>
              {equippedTitle && (
                <div className="nw-arcade-pixel text-[9px] text-[var(--pink)] mt-0.5">
                  ★ {equippedTitle}
                </div>
              )}
              <div className="mt-0.5 text-sm text-[var(--muted)]">
                Level <span className="nw-arcade-pixel text-[10px] text-[var(--link)]">{rank.level}</span> · {rank.title}
                {leaderboardRank ? (
                  <>
                    {' '}· <span className="nw-arcade-pixel text-[10px] text-[var(--gold)]">#{leaderboardRank}</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="nw-arcade-pixel text-sm sm:text-base font-semibold tabular-nums text-[var(--gold)] drop-shadow-[0_0_10px_rgba(255,210,74,0.5)]">
              <AnimatedNumber value={totalPoints} suffix=" XP" />
            </div>
            <div className="mt-1 text-xs font-medium text-[var(--muted)]">Total experience</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="nw-arcade-progress-track w-full overflow-hidden">
            <div
              className="nw-arcade-progress-fill"
              style={{ width: `${Math.max(3, progressPercent)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)] tabular-nums">
            <span>
              {rank.nextPoints !== null ? (
                <>
                  <span className="nw-arcade-pixel text-[10px] text-[var(--text)]">
                    {Math.max(0, rank.nextPoints - totalPoints).toLocaleString()}
                  </span>{' '}
                  XP to {rank.nextTitle}
                </>
              ) : (
                'Maximum rank reached'
              )}
            </span>
            <span className="nw-arcade-pixel text-[10px] font-medium text-[var(--link)]">{progressPercent}%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t-2 border-[var(--line)] pt-4 desk:grid-cols-3">
          <div className="flex items-center gap-3 rounded-none border-2 border-[var(--line)] bg-[var(--field)] px-4 py-3 shadow-[3px_3px_0_#000]">
            <span className="inline-flex w-[22px] h-[22px] shrink-0 items-center justify-center text-base leading-none" aria-hidden="true">
              🔥
            </span>
            <div className="text-sm text-[var(--muted)]">
              Streak:{' '}
              <span className="nw-arcade-pixel text-[10px] font-semibold tabular-nums text-[var(--link)] drop-shadow-[0_0_8px_rgba(79,216,240,0.55)]">
                {streakDays} {streakDays === 1 ? 'day' : 'days'}
              </span>
              {gameState && gameState.freezeCount > 0 && (
                <span className="ml-2 text-xs font-semibold text-[var(--link)]">
                  · 🧊 {gameState.freezeCount}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-none border-2 border-[var(--line)] bg-[var(--field)] px-4 py-3 shadow-[3px_3px_0_#000]">
            <ProgressRing
              percent={dailyXpPct}
              size={34}
              stroke={4}
              color={dailyXpPct >= 100 ? 'var(--success)' : 'var(--link)'}
            />
            <div className="min-w-0 text-sm text-[var(--muted)]">
              <div>
                Today:{' '}
                <span className="nw-arcade-pixel text-[10px] font-semibold tabular-nums text-[var(--link)] drop-shadow-[0_0_8px_rgba(79,216,240,0.55)]">
                  {effectiveDailyDone} / 2
                </span>
                {effectiveDailyDone >= 2 && (
                  <span className="ml-2 nw-arcade-pixel text-[9px] font-medium text-[var(--success)]">Goal met</span>
                )}
              </div>
              <div className="text-[11px] text-[var(--muted)] tabular-nums">
                Goal: {dailyXpEarned}/{dailyGoalTarget} XP today
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-none border-2 border-[var(--line)] bg-[var(--field)] px-4 py-3 shadow-[3px_3px_0_#000]">
            <span className="inline-flex w-[22px] h-[22px] shrink-0 items-center justify-center text-base leading-none" aria-hidden="true">
              🏆
            </span>
            <div className="text-sm text-[var(--muted)]">
              Standings:{' '}
              <span className="nw-arcade-pixel text-[10px] font-semibold tabular-nums text-[var(--link)] drop-shadow-[0_0_8px_rgba(79,216,240,0.55)]">
                {leaderboardRank ? `#${leaderboardRank}` : 'Unranked'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* G10: Weekly Event Banner & Season Pass Toggle */}
      <Card className="border-[var(--link)] p-4 sm:p-5 space-y-3 shadow-[5px_5px_0_#000,0_0_16px_rgba(79,216,240,0.2)]">
        <div className="flex flex-col gap-3 desk:flex-row desk:items-center desk:justify-between">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="nw-arcade-pixel text-[10px] text-[var(--link)]">
                {activeWeeklyEvent.emoji} WEEKLY EVENT: {activeWeeklyEvent.title.toUpperCase()}
              </span>
              <span className="nw-arcade-pixel border border-[var(--pink)] bg-[var(--field)] px-2 py-0.5 text-[8px] text-[var(--pink)]">
                {activeWeeklyEvent.bonusMultiplier}x XP ACTIVE
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--muted)]">{activeWeeklyEvent.description}</p>
            <div className="flex items-center gap-2.5 pt-1 max-w-md">
              <div className="nw-arcade-progress-track flex-1 overflow-hidden">
                <div
                  className="nw-arcade-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((eventCount / Math.max(1, activeWeeklyEvent.targetActivityCount)) * 100)
                    )}%`,
                  }}
                />
              </div>
              <span className="mono text-xs font-bold text-[var(--gold)] tabular-nums">
                {Math.min(eventCount, activeWeeklyEvent.targetActivityCount)}/
                {activeWeeklyEvent.targetActivityCount}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {eventReady && onClaimEventReward ? (
              <button
                type="button"
                onClick={() => onClaimEventReward(activeWeeklyEvent)}
                className="nw-arcade-btn-3d h-[42px] px-4 text-[9px] cursor-pointer"
              >
                🎁 CLAIM EVENT REWARD
              </button>
            ) : eventClaimed ? (
              <span className="nw-arcade-pixel border-2 border-[var(--success)] bg-[var(--field)] px-3 py-2 text-[9px] text-[var(--success)]">
                ✔ EVENT CLAIMED
              </span>
            ) : null}

            <button
              type="button"
              onClick={() => setSeasonOpen((v) => !v)}
              className="h-[42px] border-2 border-[var(--gold)] bg-[var(--field)] px-3.5 nw-arcade-pixel text-[9px] text-[var(--gold)] hover:bg-[var(--panel)] cursor-pointer"
            >
              🎁 SEASON PASS ({gameState?.seasonClaimedTiers.length || 0}/30)
            </button>
          </div>
        </div>

        {/* 30-Tier Horizontal Season Pass Track */}
        {seasonOpen && (
          <div className="border-t-2 border-[var(--line)] pt-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--muted)]">
              <span className="nw-arcade-pixel text-[9px] text-[var(--purple-light)]">
                30-TIER FREE SEASON PASS (EARNS XP NATURALLY)
              </span>
              <span className="mono font-bold text-[var(--link)]">{totalPoints.toLocaleString()} XP</span>
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {SEASON_PASS_TIERS.map((tier) => {
                const unlocked = totalPoints >= tier.xpRequired;
                const claimed = Boolean(gameState?.seasonClaimedTiers.includes(tier.tier));
                return (
                  <div
                    key={tier.tier}
                    className={`min-w-[132px] shrink-0 border-2 p-2.5 text-center space-y-1.5 ${
                      claimed
                        ? 'border-[var(--success)] bg-[var(--field)]'
                        : unlocked
                          ? 'border-[var(--gold)] bg-[var(--field)]'
                          : 'border-[var(--line)] bg-[var(--side)] opacity-60'
                    }`}
                  >
                    <div className="nw-arcade-pixel text-[8px] text-[var(--muted)]">
                      TIER {tier.tier} · {tier.xpRequired} XP
                    </div>
                    <div className="text-xl leading-none">{tier.emoji}</div>
                    <div className="text-xs font-bold text-[var(--text)] truncate" title={tier.rewardLabel}>
                      {tier.rewardLabel}
                    </div>
                    {claimed ? (
                      <div className="nw-arcade-pixel text-[8px] text-[var(--success)]">✔ CLAIMED</div>
                    ) : unlocked && onClaimSeasonTier ? (
                      <button
                        type="button"
                        onClick={() => onClaimSeasonTier(tier.tier)}
                        className="w-full border border-[var(--gold)] bg-[var(--accent)] py-1 nw-arcade-pixel text-[8px] text-white cursor-pointer"
                      >
                        CLAIM
                      </button>
                    ) : (
                      <div className="nw-arcade-pixel text-[8px] text-[var(--muted)]">🔒 LOCKED</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Daily Quests Arcade Card (B3) */}
      <Card className="p-4 sm:p-5 space-y-3 border-[var(--line)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="nw-arcade-pixel text-xs uppercase tracking-wider text-[var(--gold)]">
            ⚔️ DAILY QUESTS
          </h2>
          <span className="nw-arcade-pixel text-[9px] text-[var(--muted)] tabular-nums">
            RESETS IN {hoursLeft}H
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 desk:grid-cols-2">
          {DAILY_QUEST_DEFS.map((quest) => {
            const done = questDoneMap[quest.id];
            return (
              <div
                key={quest.id}
                className={`flex items-center justify-between gap-3 border-2 px-3.5 py-3 shadow-[3px_3px_0_#000] ${
                  done
                    ? 'border-[var(--success)] bg-[var(--field)]'
                    : 'border-[var(--line)] bg-[var(--field)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="inline-flex w-[22px] h-[22px] shrink-0 items-center justify-center text-base leading-none"
                    aria-hidden="true"
                  >
                    {quest.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text)] truncate">
                      {quest.label}
                    </div>
                    <div className="nw-arcade-pixel mt-0.5 text-[9px] text-[var(--gold)]">
                      +{quest.xpReward} XP · +8 🪙
                    </div>
                  </div>
                </div>

                {done ? (
                  <span className="nw-arcade-pixel shrink-0 border-2 border-[var(--success)] bg-[var(--panel)] px-2.5 py-1.5 text-[9px] text-[var(--success)]">
                    ✔ DONE
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onTriggerDailyQuest?.(quest.id, quest.xpReward)}
                    className="nw-arcade-btn-3d shrink-0 px-3 py-2 text-[9px] whitespace-nowrap cursor-pointer"
                  >
                    ▶ GO
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* G13 & G14: Quick Win + Recommended For You (Weakest Topic & Mistake Bank) */}
      <section aria-label="Smart Recommendations" className="grid grid-cols-1 gap-4 desk:grid-cols-3">
        {/* Quick Win (< 2 min) */}
        <Card className="p-4 space-y-2.5 border-[var(--gold)]/70">
          <div className="nw-arcade-pixel text-[9px] text-[var(--gold)]">⚡ 2-MIN QUICK WIN</div>
          <h3 className="text-base font-bold text-[var(--text)]">Fast Quiz Battle</h3>
          <p className="text-xs text-[var(--muted)]">
            Jump into an available quiz for instant XP, answer combos, and +2 🪙 coins per question.
          </p>
          <button
            type="button"
            onClick={() => (onQuickQuiz ? onQuickQuiz() : onContinueLesson(active.module.id, active.lesson.id))}
            className="nw-arcade-btn-3d h-[40px] w-full text-[9px] cursor-pointer"
          >
            ▶ QUICK START
          </button>
        </Card>

        {/* Recommended Weakest Topic */}
        <Card className="p-4 space-y-2.5">
          <div className="nw-arcade-pixel text-[9px] text-[var(--link)]">🧠 RECOMMENDED FOR YOU</div>
          <h3 className="text-base font-bold text-[var(--text)]">
            {weakestTopic.def.emoji} {weakestTopic.def.label}
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Current mastery: <span className="mono font-bold text-[var(--text)]">{weakestTopic.avg}%</span>.
            Boost this topic in Modules to level up faster.
          </p>
          <button
            type="button"
            onClick={() => onOpenModule(weakestTopic.def.moduleIds[0] || 'mod-1')}
            className="h-[40px] w-full border-2 border-[var(--line)] bg-[var(--field)] text-xs font-bold text-[var(--link)] hover:border-[var(--link)] cursor-pointer"
          >
            ▶ TRAIN {weakestTopic.def.label.toUpperCase()}
          </button>
        </Card>

        {/* Mistake Bank Review */}
        <Card className="p-4 space-y-2.5">
          <div className="nw-arcade-pixel text-[9px] text-[var(--pink)]">🔄 MISTAKE BANK</div>
          <h3 className="text-base font-bold text-[var(--text)]">
            {mistakeQuestions.length} {mistakeQuestions.length === 1 ? 'Item' : 'Items'} to Review
          </h3>
          <p className="text-xs text-[var(--muted)]">
            Replay past wrong quiz items anytime to earn{' '}
            <span className="font-bold text-[var(--gold)]">+15 XP &amp; +4 🪙</span>!
          </p>
          <button
            type="button"
            disabled={mistakeQuestions.length === 0}
            onClick={() => {
              setMistakeIdx(0);
              setMistakeFeedback(null);
              setMistakeModalOpen(true);
            }}
            className={`h-[40px] w-full border-2 text-xs font-bold ${
              mistakeQuestions.length === 0
                ? 'border-[var(--line)] bg-[var(--side)] text-[var(--muted)] cursor-not-allowed'
                : 'border-[var(--pink)] bg-[var(--field)] text-[var(--pink)] hover:bg-[var(--panel)] cursor-pointer'
            }`}
          >
            {mistakeQuestions.length === 0 ? '✔ ZERO MISTAKES QUEUED' : '▶ REPLAY MISTAKES'}
          </button>
        </Card>
      </section>

      {/* G11: Companion Mascot ("Pingu") */}
      {!gameState?.mascotHidden && (
        <PinguMascotCard
          streak={streakDays}
          dailyXpEarned={dailyXpEarned}
          dailyGoalTarget={dailyGoalTarget}
          mood={dailyXpEarned >= dailyGoalTarget ? 'cheer' : 'wave'}
        />
      )}

      {/* Module Progress Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="nw-arcade-pixel text-xs uppercase tracking-wider text-[var(--purple-light)]">
            Modules
          </h2>
          {normalizedQuery && (
            <span className="nw-arcade-pixel text-[9px] text-[var(--link)]">
              {visibleModules.length} MATCH{visibleModules.length === 1 ? '' : 'ES'}
            </span>
          )}
        </div>
        {visibleModules.length === 0 ? (
          <Card className="p-6 text-center text-sm text-[var(--muted)]">
            No modules match &ldquo;{searchQuery.trim()}&rdquo;.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleModules.map((mod) => {
              const pct = getModuleCompletionPercent(mod, progress);
              const unlocked = isModuleUnlocked(mod.order, modules, progress, user);
              const ringColor = pct === 100 ? 'var(--success)' : 'var(--accent)';
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    if (!unlocked && onLockedModuleClick) {
                      onLockedModuleClick(mod);
                    } else {
                      onOpenModule(mod.id);
                    }
                  }}
                  className={`nw-arcade-hover-card flex items-center gap-4 rounded-none border-2 border-[var(--line)] bg-[var(--panel)] p-4 text-left shadow-[5px_5px_0_#000] cursor-pointer ${
                    unlocked ? '' : 'opacity-60'
                  }`}
                >
                  <ProgressRing percent={pct} size={56} stroke={5} color={ringColor} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="nw-arcade-pixel text-[9px] font-medium text-[var(--link)]">
                        Module {mod.order}
                      </span>
                      {!unlocked && (
                        <span className="text-xs text-[var(--gold)]" aria-label="Locked">
                          🔒
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 line-clamp-2 text-sm sm:text-base font-bold text-[var(--text)]">
                      {mod.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Mistake Bank Replay Modal */}
      {mistakeModalOpen && activeMistakeQ && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mistake-modal-title"
          className="no-print fixed inset-0 z-[72] flex items-center justify-center bg-black/80 p-4"
        >
          <div className="nw-arcade-screen-enter w-full max-w-xl border-4 border-[var(--pink)] bg-[var(--panel)] p-6 shadow-[8px_8px_0_#000] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="mistake-modal-title" className="nw-arcade-pixel text-xs text-[var(--pink)]">
                🔄 MISTAKE BANK REVIEW ({mistakeQuestions.length} LEFT)
              </h2>
              <button
                type="button"
                onClick={() => setMistakeModalOpen(false)}
                className="border border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-xs font-bold text-[var(--muted)] cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-base font-bold text-[var(--text)]">{activeMistakeQ.prompt}</p>
            <div className="space-y-2">
              {activeMistakeQ.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (idx === activeMistakeQ.correctIndex) {
                      setMistakeFeedback(`✔ Correct! +15 XP & +4 🪙 earned. ${activeMistakeQ.explanation}`);
                      onResolveMistake?.(activeMistakeQ.id);
                    } else {
                      setMistakeFeedback(`Not quite — clue: ${activeMistakeQ.explanation}`);
                    }
                  }}
                  className="flex w-full items-start gap-2.5 border-2 border-[var(--line)] bg-[var(--field)] p-3 text-left text-sm text-[var(--text)] hover:border-[var(--link)] cursor-pointer"
                >
                  <span className="mono font-bold text-[var(--link)]">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt}</span>
                </button>
              ))}
            </div>
            {mistakeFeedback && (
              <div className="border-2 border-[var(--link)] bg-[var(--field)] p-3 text-xs text-[var(--text)]">
                {mistakeFeedback}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
