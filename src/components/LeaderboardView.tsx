import { AlertCircle, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import {
  buildSampleFallbackEntries,
  getRankEmoji,
} from '../data/arcadeEngagements';
import { DORSU_COHORTS } from '../data/assignments';
import { MODULES, getXpRankInfo } from '../data/curriculum';
import {
  DUEL_QUESTION_BANK,
  SHOP_ITEMS,
  getLeagueForPoints,
  getWeeklyResetCountdown,
} from '../data/gamificationData';
import type {
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardScope,
  UserProfile,
} from '../types';
import type { DuelRecord, GameState } from '../utils/gameState';
import { RankAvatar } from './RankAvatar';
import { Card, PageHeader } from './ui/Primitives';

interface LeaderboardViewProps {
  refreshTrigger?: number;
  user?: UserProfile;
  totalPoints?: number;
  gameState?: GameState;
  onMyRankComputed?: (rank: number) => void;
  onCompleteDuel?: (duel: DuelRecord) => void;
}

type LeaderboardTab = 'weekly' | 'global' | 'cohort' | 'module';

const isBsitSection = (val?: string) => Boolean(val && /^BSIT-[1-4][A-G]$/i.test(val));

const SCOPE_OPTIONS: ReadonlyArray<{ id: LeaderboardTab; label: string }> = [
  { id: 'weekly', label: 'THIS WEEK' },
  { id: 'global', label: 'ALL-TIME' },
  { id: 'cohort', label: 'Section' },
  { id: 'module', label: 'Module' },
];

const LEAGUE_EMOJIS = {
  Bronze: '🥉',
  Silver: '🥈',
  Gold: '🥇',
  Diamond: '💎',
} as const;

export function LeaderboardView({
  refreshTrigger = 0,
  user,
  totalPoints = 0,
  gameState,
  onMyRankComputed,
  onCompleteDuel,
}: LeaderboardViewProps) {
  const [tab, setTab] = useState<LeaderboardTab>('weekly');
  const [selectedCohort, setSelectedCohort] = useState<string>(
    user?.cohort && isBsitSection(user.cohort) ? user.cohort.toUpperCase() : DORSU_COHORTS[0]
  );
  const [selectedModuleId, setSelectedModuleId] = useState<string>(MODULES[0]?.id || 'mod-1');
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // G9: Async 5-Question Quiz Duel State
  const [duelOpponent, setDuelOpponent] = useState<LeaderboardEntry | null>(null);
  const [duelIdx, setDuelIdx] = useState(0);
  const [duelAnswers, setDuelAnswers] = useState<Record<string, number>>({});
  const [duelResult, setDuelResult] = useState<DuelRecord | null>(null);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const scope: LeaderboardScope = tab;
      const params = new URLSearchParams({ scope });
      if (tab === 'module') params.set('courseId', selectedModuleId);
      if (tab === 'cohort') params.set('cohort', selectedCohort);
      const res = await apiRequest<LeaderboardResponse>(`/api/leaderboard?${params.toString()}`);
      setData(res);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load standings right now.');
    } finally {
      setLoading(false);
    }
  }, [tab, selectedModuleId, selectedCohort]);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard, refreshTrigger]);

  const cohortOptions =
    data?.availableCohorts && data.availableCohorts.length > 0
      ? data.availableCohorts
      : DORSU_COHORTS;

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

  // Live-merge backend entries + optional sample peers when <3 exist, and reflect live totalPoints + synced avatarUrl
  const entries = useMemo<LeaderboardEntry[]>(() => {
    const raw = data?.entries || [];
    const withSamples = buildSampleFallbackEntries(tab, raw);
    const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : 'You';
    const currentRankInfo = getXpRankInfo(totalPoints);

    let hasCurrent = false;
    const mapped = withSamples.map((entry) => {
      if (entry.isCurrentUser || (user && entry.id === user.id)) {
        hasCurrent = true;
        const liveScoped = Math.max(entry.scopedPoints ?? 0, totalPoints);
        const liveTotal = Math.max(entry.totalPoints ?? 0, totalPoints);
        return {
          ...entry,
          isCurrentUser: true,
          avatarUrl: user?.avatarUrl ?? entry.avatarUrl,
          totalPoints: liveTotal,
          scopedPoints: tab === 'global' || tab === 'weekly' ? totalPoints : liveScoped,
          xpRankLevel: currentRankInfo.level,
          xpRankTitle: currentRankInfo.title,
        };
      }
      return entry;
    });

    if (!hasCurrent && user) {
      mapped.push({
        id: user.id,
        displayName: fullName,
        program: user.program || 'BSIT',
        yearLevel: user.yearLevel || '3rd Year',
        cohort: user.cohort || 'BSIT-3A',
        avatarUrl: user.avatarUrl,
        totalPoints,
        scopedPoints: totalPoints,
        rank: mapped.length + 1,
        xpRankTitle: currentRankInfo.title,
        xpRankLevel: currentRankInfo.level,
        badgesCount: 0,
        badges: [],
        rankAchievement: currentRankInfo.title,
        modulesCompleted: 0,
        isCurrentUser: true,
      });
    }

    const sorted = [...mapped].sort((a, b) => {
      const aPts = a.scopedPoints ?? a.totalPoints ?? 0;
      const bPts = b.scopedPoints ?? b.totalPoints ?? 0;
      return bPts - aPts;
    });

    return sorted.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));
  }, [data?.entries, tab, user, totalPoints]);

  const myEntry = entries.find((e) => e.isCurrentUser);
  const myRank = myEntry?.rank ?? data?.myRankCard?.rank;
  const topScore = Math.max(1, entries[0]?.scopedPoints ?? entries[0]?.totalPoints ?? 1);

  useEffect(() => {
    if (typeof myRank === 'number' && onMyRankComputed) {
      onMyRankComputed(myRank);
    }
  }, [myRank, onMyRankComputed]);

  const topThree = entries.slice(0, 3);
  const restEntries = entries.slice(3);
  const podiumOrder =
    topThree.length >= 3 ? [topThree[1], topThree[0], topThree[2]] : topThree;

  const entryAbove = myRank && myRank > 1 ? entries[myRank - 2] : null;
  const myPts = myEntry?.scopedPoints ?? myEntry?.totalPoints ?? totalPoints;
  const xpToPassAbove = entryAbove
    ? Math.max(1, (entryAbove.scopedPoints ?? entryAbove.totalPoints ?? 0) - myPts + 1)
    : 0;

  const currentLeague = getLeagueForPoints(totalPoints);
  const resetCountdown = getWeeklyResetCountdown();
  const totalCount = entries.length;

  function startDuel(opponent: LeaderboardEntry) {
    setDuelOpponent(opponent);
    setDuelIdx(0);
    setDuelAnswers({});
    setDuelResult(null);
  }

  function finishDuel() {
    if (!duelOpponent) return;
    let myScore = 0;
    for (const q of DUEL_QUESTION_BANK) {
      if (duelAnswers[q.id] === q.correctIndex) myScore += 1;
    }
    // Deterministic seeded opponent score (2..4)
    const oppHash = duelOpponent.displayName
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const opponentScore = 2 + (oppHash % 3);
    const status: DuelRecord['status'] =
      myScore > opponentScore ? 'won' : myScore < opponentScore ? 'lost' : 'tied';

    const record: DuelRecord = {
      id: `duel-${Date.now()}`,
      opponentName: duelOpponent.displayName,
      opponentCohort: duelOpponent.cohort || 'BSIT',
      myScore,
      opponentScore,
      status,
      createdAt: new Date().toISOString(),
    };
    setDuelResult(record);
    onCompleteDuel?.(record);
  }

  const recentDuels = gameState?.duels || [];
  const wonDuelsCount = recentDuels.filter((d) => d.status === 'won').length;

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Leaderboards"
        subtitle="Track top learners across weekly leagues, all-time, section, and module XP standings."
        action={
          <div
            role="tablist"
            aria-label="Leaderboard scope"
            className="inline-flex w-full sm:w-auto flex-wrap border-2 border-[var(--line)] bg-[var(--field)] p-1 gap-1 shadow-[4px_4px_0_#000]"
          >
            {SCOPE_OPTIONS.map((opt) => {
              const active = tab === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(opt.id)}
                  className={`min-h-[38px] flex-1 sm:flex-initial px-3 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white nw-arcade-pixel text-[9px] sm:text-[10px]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        }
      />

      {/* G9: Weekly League Header & Promotion/Demotion Legend */}
      <Card className="border-[var(--link)] p-4 flex flex-col gap-3 desk:flex-row desk:items-center desk:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-2xl leading-none" aria-hidden="true">
            {LEAGUE_EMOJIS[currentLeague]}
          </span>
          <div>
            <div className="nw-arcade-pixel text-[10px] text-[var(--gold)]">
              {currentLeague.toUpperCase()} LEAGUE · WEEKLY COMPETITION
            </div>
            <div className="text-xs text-[var(--muted)] mt-0.5">
              Tier ladder: 🥉 Bronze → 🥈 Silver → 🥇 Gold → 💎 Diamond ·{' '}
              <span className="text-[var(--success)] font-semibold">▲ Top 5 Promote</span> ·{' '}
              <span className="text-[var(--pink)] font-semibold">▼ Bottom Zone</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="nw-arcade-pixel border border-[var(--gold)] bg-[var(--field)] px-2.5 py-1.5 text-[9px] text-[var(--gold)] tabular-nums">
            ⏱️ ENDS IN {resetCountdown}
          </span>
          <span className="nw-arcade-pixel border border-[var(--line)] bg-[var(--field)] px-2.5 py-1.5 text-[9px] text-[var(--link)] tabular-nums">
            ⚔️ DUELS WON: {wonDuelsCount}
          </span>
        </div>
      </Card>

      {(tab === 'cohort' || tab === 'module') && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[var(--line)] bg-[var(--panel)] px-4 py-3 shadow-[4px_4px_0_#000]">
          <span className="text-sm font-medium text-[var(--muted)]">
            {tab === 'cohort' ? 'Viewing BSIT Section' : 'Viewing Module'}
          </span>
          {tab === 'cohort' ? (
            <select
              aria-label="Filter leaderboard by BSIT section"
              value={selectedCohort}
              onChange={(e) => setSelectedCohort(e.target.value)}
              className="h-[44px] min-w-[160px] border-2 border-[var(--line)] bg-[var(--field)] px-3 text-base text-[var(--text)] focus:border-[var(--link)] focus:outline-none"
            >
              {cohortOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          ) : (
            <select
              aria-label="Filter leaderboard by module"
              value={selectedModuleId}
              onChange={(e) => setSelectedModuleId(e.target.value)}
              className="h-[44px] w-full sm:w-auto min-w-[240px] border-2 border-[var(--line)] bg-[var(--field)] px-3 text-base text-[var(--text)] focus:border-[var(--link)] focus:outline-none"
            >
              {MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  Module {m.order}: {m.title}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {loadError && entries.length === 0 ? (
        <Card className="p-8 text-center space-y-4">
          <AlertCircle className="mx-auto h-6 w-6 text-[var(--danger)]" />
          <p className="text-sm text-[var(--muted)]">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadLeaderboard()}
            className="nw-arcade-btn-3d inline-flex h-[44px] items-center gap-2 px-4 text-xs cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </Card>
      ) : loading && entries.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted)]">
          Loading standings...
        </Card>
      ) : entries.length === 0 ? (
        <Card className="p-8 text-center space-y-2">
          <p className="text-base font-semibold text-[var(--text)]">No standings recorded yet</p>
          <p className="text-sm text-[var(--muted)]">
            {tab === 'cohort'
              ? `No learners in ${selectedCohort} have opted into public standings yet.`
              : 'Complete a lesson, quiz, or simulation lab to appear on the leaderboard.'}
          </p>
        </Card>
      ) : (
        <>
          {/* Podium (2nd / 1st / 3rd with distinct sizes & animated rank frames) */}
          <section
            aria-label="Top 3 Standings"
            className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_1.35fr_1fr] items-end pt-4"
          >
            {podiumOrder.map((entry) => {
              const isFirst = entry.rank === 1;
              const isSecond = entry.rank === 2;
              const medal = isFirst ? '🥇' : isSecond ? '🥈' : '🥉';
              const ringColor = isFirst
                ? 'border-[var(--gold)] shadow-[5px_5px_0_#000,0_0_24px_rgba(255,210,74,0.38)]'
                : isSecond
                  ? 'border-[var(--silver)] shadow-[5px_5px_0_#000]'
                  : 'border-[var(--bronze)] shadow-[5px_5px_0_#000]';
              const rankTextColor = isFirst
                ? 'text-[var(--gold)]'
                : isSecond
                  ? 'text-[var(--silver)]'
                  : 'text-[var(--bronze)]';
              const framePad = isFirst
                ? 'pt-11 pb-4 px-10'
                : isSecond
                  ? 'pt-7 pb-4 px-5'
                  : 'pt-8 pb-4 px-4';
              return (
                <div
                  key={entry.id}
                  className={`nw-arcade-hover-card relative flex flex-col items-center gap-3 border-2 ${ringColor} bg-[var(--panel)] p-4 sm:p-5 text-center ${
                    isFirst ? 'order-first sm:order-none sm:py-6' : ''
                  }`}
                >
                  <div className={`flex items-center justify-center ${framePad}`}>
                    <RankAvatar
                      name={entry.displayName}
                      avatarUrl={entry.isCurrentUser ? user?.avatarUrl ?? entry.avatarUrl : entry.avatarUrl}
                      totalPoints={entry.totalPoints}
                      leaderboardRank={entry.rank}
                      useCssRankFrame
                      podiumResponsive
                    />
                  </div>
                  <div className="min-w-0 w-full space-y-1">
                    <div className={`nw-arcade-pixel text-xs font-semibold tabular-nums ${rankTextColor}`}>
                      {medal} #{entry.rank}
                    </div>
                    <div
                      className="truncate text-base font-bold text-[var(--text)]"
                      style={entry.isCurrentUser && equippedNameColor ? { color: equippedNameColor } : undefined}
                    >
                      {entry.displayName}
                      {entry.isCurrentUser && (
                        <span className="ml-1.5 text-xs font-semibold text-[var(--link)]">(You)</span>
                      )}
                    </div>
                    {entry.isCurrentUser && equippedTitle && (
                      <div className="nw-arcade-pixel text-[8px] text-[var(--pink)]">★ {equippedTitle}</div>
                    )}
                    <div className="text-xs text-[var(--muted)] truncate">
                      {getRankEmoji(entry.xpRankLevel || 1)} {entry.xpRankTitle}
                      {isBsitSection(entry.cohort) ? (
                        <span className="mono"> · {entry.cohort}</span>
                      ) : null}
                    </div>
                    <div className={`nw-arcade-pixel text-xs font-semibold tabular-nums pt-1 ${rankTextColor}`}>
                      {(entry.scopedPoints ?? entry.totalPoints ?? 0).toLocaleString()} XP
                    </div>
                    {!entry.isCurrentUser && (
                      <button
                        type="button"
                        onClick={() => startDuel(entry)}
                        className="mt-2 border border-[var(--line)] bg-[var(--field)] px-2.5 py-1 nw-arcade-pixel text-[8px] text-[var(--link)] hover:border-[var(--link)] cursor-pointer"
                      >
                        ⚔️ CHALLENGE
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Gold YOUR RANK card */}
          {myEntry && (
            <div className="border-2 border-[var(--gold)] bg-[var(--field)] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-[5px_5px_0_#000,0_0_16px_rgba(255,210,74,0.22)]">
              <div className="flex items-center gap-3 min-w-0">
                <RankAvatar
                  name={myEntry.displayName}
                  avatarUrl={user?.avatarUrl ?? myEntry.avatarUrl}
                  totalPoints={myPts}
                  pxSize={50}
                  leaderboardRank={myEntry.rank <= 10 ? myEntry.rank : undefined}
                  useCssRankFrame
                  smallFrame
                  arcadeSquare
                />
                <div className="min-w-0">
                  <div className="nw-arcade-pixel text-[10px] sm:text-xs font-semibold text-[var(--gold)]">
                    YOUR RANK: #{myEntry.rank} · {LEAGUE_EMOJIS[currentLeague]} {currentLeague}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm font-medium text-[var(--text)]">
                    {myEntry.rank === 1
                      ? '👑 You are leading the class!'
                      : `${xpToPassAbove.toLocaleString()} XP to pass ${entryAbove?.displayName || 'next player'}`}
                  </div>
                </div>
              </div>
              <div className="nw-arcade-pixel text-xs sm:text-sm font-semibold tabular-nums text-[var(--link)]">
                {myPts.toLocaleString()} XP
              </div>
            </div>
          )}

          {/* Rank List with .small Rank Frames for #1-#10 and no frame for #11+ */}
          <section className="border-2 border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[5px_5px_0_#000]">
            <div className="border-b-2 border-[var(--line)] bg-[var(--side)] px-4 py-2.5 flex items-center justify-between">
              <span className="nw-arcade-pixel text-[10px] text-[var(--purple-light)]">
                CLASS STANDINGS
              </span>
              <span className="nw-arcade-pixel text-[9px] text-[var(--muted)]">
                {entries.length} PLAYERS
              </span>
            </div>

            <div className="divide-y-2 divide-[var(--line)]">
              {(restEntries.length > 0 ? restEntries : entries).map((entry) => {
                const pts = entry.scopedPoints ?? entry.totalPoints ?? 0;
                const barPct = Math.max(6, Math.min(100, Math.round((pts / topScore) * 100)));
                const isPromo = entry.rank <= 5;
                const isDemo = totalCount >= 8 && entry.rank > totalCount - 5;
                const rankCls =
                  entry.rank === 1
                    ? 'text-[var(--gold)]'
                    : entry.rank === 2
                      ? 'text-[var(--silver)]'
                      : entry.rank === 3
                        ? 'text-[var(--bronze)]'
                        : entry.rank <= 10
                          ? 'text-[var(--purple-light)]'
                          : 'text-[var(--muted)]';
                const rowHighlight =
                  entry.rank === 1
                    ? 'border-2 border-[var(--gold)] bg-[var(--field)] shadow-[inset_0_0_18px_rgba(255,205,70,0.16)]'
                    : entry.isCurrentUser
                      ? 'bg-[var(--field)]'
                      : 'hover:bg-[var(--field)]/50';
                return (
                  <div
                    key={entry.id}
                    className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3 ${rowHighlight}`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="flex items-center gap-1 w-12 shrink-0">
                        <span
                          className={`nw-arcade-pixel text-[10px] font-semibold tabular-nums ${rankCls}`}
                        >
                          #{entry.rank}
                        </span>
                        {isPromo && (
                          <span title="Promotion Zone" className="text-[10px] text-[var(--success)]">
                            ▲
                          </span>
                        )}
                        {!isPromo && isDemo && (
                          <span title="Demotion Zone" className="text-[10px] text-[var(--pink)]">
                            ▼
                          </span>
                        )}
                      </div>
                      <RankAvatar
                        name={entry.displayName}
                        avatarUrl={entry.isCurrentUser ? user?.avatarUrl ?? entry.avatarUrl : entry.avatarUrl}
                        totalPoints={entry.totalPoints}
                        pxSize={52}
                        leaderboardRank={entry.rank <= 10 ? entry.rank : undefined}
                        useCssRankFrame
                        smallFrame
                        arcadeSquare
                      />
                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate text-sm font-bold text-[var(--text)]"
                          style={
                            entry.isCurrentUser && equippedNameColor
                              ? { color: equippedNameColor }
                              : undefined
                          }
                        >
                          {entry.displayName}
                          {entry.isCurrentUser && (
                            <span className="ml-1.5 text-xs font-semibold text-[var(--link)]">(You)</span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--muted)] truncate">
                          {getRankEmoji(entry.xpRankLevel || 1)} {entry.xpRankTitle}
                          {isBsitSection(entry.cohort) ? (
                            <span className="mono"> · {entry.cohort}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                      {!entry.isCurrentUser && (
                        <button
                          type="button"
                          onClick={() => startDuel(entry)}
                          className="border border-[var(--line)] bg-[var(--field)] px-2.5 py-1.5 nw-arcade-pixel text-[8px] text-[var(--link)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
                        >
                          ⚔️ CHALLENGE
                        </button>
                      )}
                      <div className="nw-arcade-progress-track hidden md:block w-24 overflow-hidden">
                        <div className="nw-arcade-progress-fill" style={{ width: `${barPct}%` }} />
                      </div>
                      <span className="nw-arcade-pixel w-24 text-right shrink-0 text-[10px] font-semibold tabular-nums text-[var(--link)]">
                        {pts.toLocaleString()} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Duels Strip */}
          {recentDuels.length > 0 && (
            <Card className="p-4 space-y-2.5">
              <div className="nw-arcade-pixel text-[10px] text-[var(--link)]">
                ⚔️ RECENT ASYNC QUIZ DUELS
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {recentDuels.slice(0, 6).map((d) => (
                  <div
                    key={d.id}
                    className="border-2 border-[var(--line)] bg-[var(--field)] px-3 py-2 flex items-center justify-between text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--text)] truncate">vs {d.opponentName}</div>
                      <div className="text-[var(--muted)] tabular-nums">
                        Score: {d.myScore} – {d.opponentScore}
                      </div>
                    </div>
                    <span
                      className={`nw-arcade-pixel text-[8px] px-2 py-1 border ${
                        d.status === 'won'
                          ? 'border-[var(--success)] text-[var(--success)]'
                          : d.status === 'lost'
                            ? 'border-[var(--pink)] text-[var(--pink)]'
                            : 'border-[var(--gold)] text-[var(--gold)]'
                      }`}
                    >
                      {d.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* G9: 5-Question Async Quiz Duel Modal */}
      {duelOpponent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="duel-modal-title"
          className="no-print fixed inset-0 z-[72] flex items-center justify-center bg-black/80 p-4"
        >
          <div className="nw-arcade-screen-enter w-full max-w-xl border-4 border-[var(--link)] bg-[var(--panel)] p-6 shadow-[8px_8px_0_#000] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="nw-arcade-pixel text-[9px] text-[var(--gold)]">
                  ⚔️ FRIENDLY 5-QUESTION QUIZ DUEL
                </div>
                <h2 id="duel-modal-title" className="text-base font-bold text-[var(--text)] mt-1">
                  You vs {duelOpponent.displayName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDuelOpponent(null)}
                className="border border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-xs font-bold text-[var(--muted)] cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            {duelResult ? (
              <div className="border-2 border-[var(--gold)] bg-[var(--field)] p-5 text-center space-y-3">
                <div className="text-3xl leading-none">
                  {duelResult.status === 'won' ? '🏆' : duelResult.status === 'tied' ? '🤝' : '⚔️'}
                </div>
                <div className="nw-arcade-pixel text-xs text-[var(--gold)]">
                  {duelResult.status === 'won'
                    ? 'DUEL VICTORY!'
                    : duelResult.status === 'tied'
                      ? 'DUEL TIED!'
                      : 'CLOSE MATCH — TRY AGAIN!'}
                </div>
                <div className="text-sm text-[var(--text)]">
                  Your Score: <span className="font-bold text-[var(--link)]">{duelResult.myScore}/5</span> vs{' '}
                  {duelResult.opponentName}: <span className="font-bold">{duelResult.opponentScore}/5</span>
                </div>
                <div className="text-xs font-bold text-[var(--gold)]">
                  {duelResult.status === 'won' ? 'Earned +35 XP & +12 🪙!' : 'Earned +15 XP & +4 🪙!'}
                </div>
                <button
                  type="button"
                  onClick={() => setDuelOpponent(null)}
                  className="nw-arcade-btn-3d h-[42px] px-6 text-[9px] cursor-pointer"
                >
                  ▶ RETURN TO STANDINGS
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>Question {duelIdx + 1} of {DUEL_QUESTION_BANK.length}</span>
                  <span>+35 XP / +12 🪙 if you win</span>
                </div>
                <div className="border-2 border-[var(--line)] bg-[var(--field)] p-4 space-y-3">
                  <p className="text-base font-bold text-[var(--text)]">
                    {DUEL_QUESTION_BANK[duelIdx].prompt}
                  </p>
                  <div className="space-y-2">
                    {DUEL_QUESTION_BANK[duelIdx].options.map((opt, idx) => {
                      const qid = DUEL_QUESTION_BANK[duelIdx].id;
                      const picked = duelAnswers[qid] === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setDuelAnswers((p) => ({ ...p, [qid]: idx }))}
                          className={`flex w-full items-start gap-2.5 border-2 p-2.5 text-left text-sm cursor-pointer ${
                            picked
                              ? 'border-[var(--link)] bg-[var(--accent)]/25 font-bold text-white'
                              : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                          }`}
                        >
                          <span className="mono text-xs text-[var(--link)]">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={duelIdx === 0}
                    onClick={() => setDuelIdx((i) => Math.max(0, i - 1))}
                    className="h-[40px] border border-[var(--line)] bg-[var(--field)] px-4 text-xs font-bold text-[var(--text)] disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  {duelIdx < DUEL_QUESTION_BANK.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setDuelIdx((i) => i + 1)}
                      className="nw-arcade-btn-3d h-[40px] px-5 text-[9px] cursor-pointer"
                    >
                      NEXT ▶
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={finishDuel}
                      className="nw-arcade-btn-3d h-[40px] px-5 text-[9px] cursor-pointer"
                    >
                      ⚔️ FINISH DUEL
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
