import { useEffect, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS_V2,
  CHEST_ODDS_BY_TIER,
  DAILY_LOGIN_REWARDS,
  PINGU_TIPS,
  RARITY_COLORS,
  type ChestTier,
} from '../data/gamificationData';
import type { NotificationItem } from '../types';
import type { ChestOpenResult, GameState } from '../utils/gameState';

function isReducedMotionActive(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.getAttribute('data-reduce-motion') === 'true') return true;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

// ============================================================================
// G12: ANIMATED NUMBER COUNT-UP
// ============================================================================
export function AnimatedNumber({
  value,
  durationMs = 450,
  suffix = '',
}: {
  value: number;
  durationMs?: number;
  suffix?: string;
}) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (isReducedMotionActive() || shown === value) {
      setShown(value);
      return;
    }
    const startVal = shown;
    const delta = value - startVal;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(startVal + delta * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  return (
    <span className="tabular-nums">
      {shown.toLocaleString()}
      {suffix}
    </span>
  );
}

// ============================================================================
// G12: LIGHTWEIGHT PIXEL PARTICLE BURST / CONFETTI (< 550ms)
// ============================================================================
export function ParticleBurst({ triggerKey }: { triggerKey: number }) {
  const [visible, setVisible] = useState(false);

  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2;
        const dist = 48 + (i % 3) * 28;
        const colors = ['#ffd24a', '#4fd8f0', '#ff5ec8', '#9b82ff', '#39d090'];
        return {
          id: i,
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist - 16),
          color: colors[i % colors.length],
          size: i % 2 === 0 ? 7 : 5,
        };
      }),
    []
  );

  useEffect(() => {
    if (triggerKey <= 0 || isReducedMotionActive()) return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 540);
    return () => window.clearTimeout(t);
  }, [triggerKey]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[80] flex items-center justify-center overflow-hidden"
    >
      <div className="relative h-2 w-2">
        {particles.map((p) => (
          <span
            key={p.id}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 8px ${p.color}`,
              transform: `translate(${p.dx}px, ${p.dy}px)`,
              transition: 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1), opacity 500ms ease',
              opacity: 0.92,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// G1: DAILY LOGIN REWARD MODAL (DAYS 1-7)
// ============================================================================
export function DailyRewardModal({
  open,
  gameState,
  alreadyClaimedToday,
  onClaim,
  onClose,
}: {
  open: boolean;
  gameState: GameState;
  alreadyClaimedToday: boolean;
  onClaim: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const activeDay = gameState.dailyReward.dayIndex;
  const welcomeBack = gameState.dailyReward.missedOfferFreeze;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-reward-title"
      className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nw-arcade-screen-enter w-full max-w-2xl border-4 border-[var(--gold)] bg-[var(--panel)] p-5 sm:p-6 shadow-[8px_8px_0_#000,0_0_32px_rgba(255,210,74,0.28)] space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="nw-arcade-pixel text-[10px] text-[var(--link)]">
              📅 7-DAY STREAK CALENDAR
            </div>
            <h2
              id="daily-reward-title"
              className="nw-arcade-pixel mt-1.5 text-sm sm:text-base text-[var(--gold)]"
            >
              DAILY REWARD
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Daily Reward"
            className="h-[38px] border-2 border-[var(--line)] bg-[var(--field)] px-3 text-xs font-bold text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--text)] cursor-pointer"
          >
            ✕ ESC
          </button>
        </div>

        {welcomeBack && (
          <div className="border-2 border-[var(--link)] bg-[var(--field)] px-4 py-3 text-sm text-[var(--text)]">
            <span className="font-bold text-[var(--link)]">Welcome back!</span> You missed a day,
            so we gently reset to Day 1 and included{' '}
            <span className="font-bold text-[var(--gold)]">1 free 🧊 Streak Freeze</span> on today&apos;s
            claim.
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
          {DAILY_LOGIN_REWARDS.map((item) => {
            const isPastClaimed =
              alreadyClaimedToday
                ? activeDay === 1
                  ? item.day <= 7
                  : item.day < activeDay
                : item.day < activeDay;
            const isJustClaimedToday =
              alreadyClaimedToday &&
              (activeDay === 1 ? item.day === 7 : item.day === activeDay - 1);
            const isToday = !alreadyClaimedToday && item.day === activeDay;

            return (
              <div
                key={item.day}
                className={`relative flex flex-col items-center justify-between border-2 p-2.5 text-center ${
                  isToday
                    ? 'nw-arcade-node-pulse border-[var(--link)] bg-[var(--field)]'
                    : isPastClaimed || isJustClaimedToday
                      ? 'border-[var(--success)] bg-[var(--field)]/90'
                      : 'border-[var(--line)] bg-[var(--side)] opacity-55'
                }`}
              >
                <div className="nw-arcade-pixel text-[8px] text-[var(--muted)]">
                  DAY {item.day}
                </div>
                <div className="my-2 text-2xl leading-none" aria-hidden="true">
                  {item.emoji}
                </div>
                <div className="text-xs font-bold text-[var(--text)] leading-tight">
                  +{item.xp} XP
                </div>
                <div className="text-[11px] font-semibold text-[var(--gold)]">
                  +{item.coins} 🪙
                </div>
                {(isPastClaimed || isJustClaimedToday) && (
                  <span className="mt-1 nw-arcade-pixel text-[8px] text-[var(--success)]">
                    ✔ DONE
                  </span>
                )}
                {isToday && (
                  <span className="mt-1 nw-arcade-pixel text-[8px] text-[var(--link)]">
                    TODAY
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[var(--line)] pt-4">
          <div className="text-xs text-[var(--muted)]">
            Current Streak:{' '}
            <span className="nw-arcade-pixel text-[10px] text-[var(--gold)]">
              🔥 {gameState.streak}d
            </span>{' '}
            · Freezes:{' '}
            <span className="nw-arcade-pixel text-[10px] text-[var(--link)]">
              🧊 {gameState.freezeCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-[44px] border-2 border-[var(--line)] bg-[var(--field)] px-4 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            >
              Later
            </button>
            <button
              type="button"
              disabled={alreadyClaimedToday}
              onClick={onClaim}
              className={`h-[44px] px-5 whitespace-nowrap ${
                alreadyClaimedToday
                  ? 'border-2 border-[var(--success)] bg-[var(--field)] nw-arcade-pixel text-[9px] text-[var(--success)] cursor-not-allowed'
                  : 'nw-arcade-btn-3d text-[10px] cursor-pointer'
              }`}
            >
              {alreadyClaimedToday ? '✔ CLAIMED TODAY' : '▶ CLAIM'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// G3: MYSTERY REWARD CHESTS + VISIBLE ODDS TOOLTIP
// ============================================================================
export function ChestModal({
  open,
  gameState,
  lastResult,
  onOpenChest,
  onClose,
}: {
  open: boolean;
  gameState: GameState;
  lastResult: ChestOpenResult | null;
  onOpenChest: (tier: ChestTier) => void;
  onClose: () => void;
}) {
  const [selectedTier, setSelectedTier] = useState<ChestTier>('common');
  const [shaking, setShaking] = useState(false);
  const [showOdds, setShowOdds] = useState(false);

  useEffect(() => {
    if (!open) return;
    const tiers: ChestTier[] = ['legendary', 'epic', 'rare', 'common'];
    const firstWithStock = tiers.find((t) => (gameState.chests[t] || 0) > 0);
    if (firstWithStock) setSelectedTier(firstWithStock);
  }, [open, gameState.chests]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const tiers: Array<{ id: ChestTier; label: string; emoji: string }> = [
    { id: 'common', label: 'Common', emoji: '📦' },
    { id: 'rare', label: 'Rare', emoji: '💎' },
    { id: 'epic', label: 'Epic', emoji: '🟣' },
    { id: 'legendary', label: 'Legendary', emoji: '👑' },
  ];

  const stock = gameState.chests[selectedTier] || 0;
  const rarityStyle = RARITY_COLORS[selectedTier];

  const triggerOpen = () => {
    if (stock <= 0 || shaking) return;
    if (isReducedMotionActive()) {
      onOpenChest(selectedTier);
      return;
    }
    setShaking(true);
    window.setTimeout(() => {
      setShaking(false);
      onOpenChest(selectedTier);
    }, 420);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chest-modal-title"
      className="no-print fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nw-arcade-screen-enter w-full max-w-xl border-4 border-[var(--purple-light)] bg-[var(--panel)] p-5 sm:p-6 shadow-[8px_8px_0_#000,0_0_32px_rgba(155,130,255,0.3)] space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="nw-arcade-pixel text-[10px] text-[var(--link)]">
              🎁 TREASURE VAULT
            </div>
            <h2
              id="chest-modal-title"
              className="nw-arcade-pixel mt-1.5 text-sm sm:text-base text-[var(--gold)]"
            >
              MYSTERY CHESTS
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOdds((v) => !v)}
              className="h-[38px] border-2 border-[var(--line)] bg-[var(--field)] px-2.5 text-xs font-semibold text-[var(--link)] hover:border-[var(--link)] cursor-pointer"
            >
              ℹ️ {showOdds ? 'Hide Odds' : 'Drop Odds'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-[38px] border-2 border-[var(--line)] bg-[var(--field)] px-3 text-xs font-bold text-[var(--muted)] hover:border-[var(--link)] cursor-pointer"
            >
              ✕ ESC
            </button>
          </div>
        </div>

        {/* Tier Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {tiers.map((t) => {
            const count = gameState.chests[t.id] || 0;
            const r = RARITY_COLORS[t.id];
            const active = selectedTier === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTier(t.id)}
                style={{
                  borderColor: active ? r.border : undefined,
                  boxShadow: active ? r.glow : undefined,
                }}
                className={`border-2 p-2.5 text-center transition-colors cursor-pointer ${
                  active ? 'bg-[var(--field)]' : 'border-[var(--line)] bg-[var(--side)] opacity-75'
                }`}
              >
                <div className="text-xl leading-none">{t.emoji}</div>
                <div className="mt-1 text-xs font-bold text-[var(--text)]">{t.label}</div>
                <div className="nw-arcade-pixel text-[9px] text-[var(--gold)] tabular-nums">
                  x{count}
                </div>
              </button>
            );
          })}
        </div>

        {/* Visible Drop Odds */}
        {showOdds && (
          <div className="border-2 border-[var(--line)] bg-[var(--field)] p-3.5 space-y-2">
            <div className="nw-arcade-pixel text-[9px] text-[var(--link)]">
              {selectedTier.toUpperCase()} CHEST DROP ODDS (TRANSPARENT RATES)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
              {CHEST_ODDS_BY_TIER[selectedTier].map((o) => (
                <div
                  key={o.label}
                  className="flex items-center justify-between border border-[var(--line)] px-2.5 py-1.5"
                >
                  <span className="text-[var(--text)]">{o.label}</span>
                  <span className="mono font-bold text-[var(--gold)]">{o.chancePercent}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Chest Stage */}
        <div
          style={{ borderColor: rarityStyle.border, boxShadow: rarityStyle.glow }}
          className="border-2 bg-[var(--field)] p-6 text-center space-y-4"
        >
          <div className={`text-5xl leading-none inline-block ${shaking ? 'nw-arcade-chest-shake' : ''}`}>
            🎁
          </div>
          <div>
            <div className="nw-arcade-pixel text-xs" style={{ color: rarityStyle.text }}>
              {rarityStyle.label} CHEST ({stock} AVAILABLE)
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Earn chests from Day 7 login, Season Pass tiers, daily goals, and Boss Exams.
            </p>
          </div>

          <button
            type="button"
            disabled={stock <= 0 || shaking}
            onClick={triggerOpen}
            className={`h-[44px] px-6 ${
              stock <= 0 || shaking
                ? 'border-2 border-[var(--line)] bg-[var(--panel)] nw-arcade-pixel text-[9px] text-[var(--muted)] cursor-not-allowed'
                : 'nw-arcade-btn-3d text-[10px] cursor-pointer'
            }`}
          >
            {shaking ? 'OPENING...' : stock > 0 ? '▶ OPEN CHEST' : 'NONE IN BAG'}
          </button>
        </div>

        {/* Last Opened Loot Reveal */}
        {lastResult && (
          <div className="border-2 border-[var(--gold)] bg-[var(--side)] p-4 space-y-2.5">
            <div className="nw-arcade-pixel text-[10px] text-[var(--gold)]">
              ★ CHEST REWARDS UNLOCKED!
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {lastResult.rewards.map((rew, idx) => (
                <div
                  key={idx}
                  style={{ borderColor: rew.rarityColor }}
                  className="border-2 bg-[var(--panel)] px-3 py-2 text-sm font-bold text-[var(--text)]"
                >
                  {rew.label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// G12: LEVEL UP CELEBRATION MODAL
// ============================================================================
export function LevelUpModal({
  info,
  onClose,
}: {
  info: { level: number; title: string; bonusCoins: number; bonusChest?: ChestTier } | null;
  onClose: () => void;
}) {
  if (!info) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="levelup-title"
      className="no-print fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4"
    >
      <div className="nw-arcade-screen-enter w-full max-w-md border-4 border-[var(--gold)] bg-[var(--panel)] p-6 text-center shadow-[8px_8px_0_#000,0_0_36px_rgba(255,210,74,0.45)] space-y-4">
        <div className="text-4xl leading-none" aria-hidden="true">
          ⭐👑⭐
        </div>
        <div className="nw-arcade-pixel text-xs text-[var(--link)]">NEW RANK REACHED</div>
        <h2 id="levelup-title" className="nw-arcade-pixel text-lg sm:text-xl text-[var(--gold)]">
          LEVEL UP!
        </h2>
        <div className="border-2 border-[var(--line)] bg-[var(--field)] p-4 space-y-1.5">
          <div className="nw-arcade-pixel text-sm text-[var(--text)]">
            LV {info.level} · {info.title}
          </div>
          <div className="text-sm font-semibold text-[var(--gold)]">
            Reward: +{info.bonusCoins} 🪙{info.bonusChest ? ` + 1 🎁 ${info.bonusChest.toUpperCase()} Chest` : ''}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="nw-arcade-btn-3d h-[44px] w-full text-[10px] cursor-pointer"
        >
          ▶ CONTINUE
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// G8: ACHIEVEMENT UNLOCK SLIDE-IN BANNER
// ============================================================================
export function AchievementBanner({
  achievementId,
  onDismiss,
}: {
  achievementId: string | null;
  onDismiss: () => void;
}) {
  if (!achievementId) return null;
  const ach = ACHIEVEMENTS_V2.find((a) => a.id === achievementId);
  if (!ach) return null;
  const rarity = RARITY_COLORS[ach.rarity];

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print nw-arcade-banner-in fixed top-20 left-1/2 z-[85] w-[92vw] max-w-md border-2 bg-[var(--panel)] px-4 py-3 shadow-[6px_6px_0_#000]"
      style={{ borderColor: rarity.border, boxShadow: `6px 6px 0 #000, ${rarity.glow}` }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl leading-none shrink-0" aria-hidden="true">
            {ach.emoji}
          </span>
          <div className="min-w-0">
            <div className="nw-arcade-pixel text-[9px]" style={{ color: rarity.text }}>
              🏅 ACHIEVEMENT UNLOCKED · {rarity.label}
            </div>
            <div className="truncate text-sm font-bold text-[var(--text)]">{ach.title}</div>
            <div className="text-xs font-semibold text-[var(--gold)]">
              +{ach.rewardXp} XP · +{ach.rewardCoins} 🪙
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-bold text-[var(--muted)] hover:text-[var(--text)] px-2 py-1 cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// G13: 4-STEP ONBOARDING SPOTLIGHT TUTORIAL
// ============================================================================
const ONBOARDING_STEPS = [
  {
    step: 1,
    emoji: '📖',
    title: 'STEP 1: LEARN IN MODULES',
    body: 'Open any Module, study lessons page by page, and view the Level Map path to track stars across all 8 networking topics.',
  },
  {
    step: 2,
    emoji: '⚔️',
    title: 'STEP 2: QUIZ BATTLES & LABS',
    body: 'Build streaks & answer combos (x2–x4 XP!) in Quiz Battle, wire T568B cables in 2D Lab, and practice risk-free anytime.',
  },
  {
    step: 3,
    emoji: '🪙',
    title: 'STEP 3: COINS, CHESTS & SHOP',
    body: 'Earn 🪙 coins from lessons, quests, and chests. Spend coins in NetWise Shop on avatar frames, banners, titles, and power-ups.',
  },
  {
    step: 4,
    emoji: '🏆',
    title: 'STEP 4: LEAGUES & BOSS EXAM',
    body: 'Climb weekly Leagues, challenge classmates to 5-question Duels, and defeat Easy or Hard Final Boss Exams!',
  },
];

export function OnboardingOverlay({
  open,
  onComplete,
}: {
  open: boolean;
  onComplete: () => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    setStepIdx(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onComplete();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onComplete]);

  if (!open) return null;

  const step = ONBOARDING_STEPS[stepIdx] || ONBOARDING_STEPS[0];
  const isLast = stepIdx >= ONBOARDING_STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="no-print fixed inset-0 z-[72] flex items-center justify-center bg-black/75 p-4"
    >
      <div className="nw-arcade-screen-enter w-full max-w-lg border-4 border-[var(--link)] bg-[var(--panel)] p-6 shadow-[8px_8px_0_#000,0_0_28px_rgba(79,216,240,0.35)] space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="nw-arcade-pixel text-[10px] text-[var(--gold)]">
            WELCOME TO NETWISE · {step.step} / {ONBOARDING_STEPS.length}
          </span>
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-bold text-[var(--muted)] hover:text-[var(--link)] cursor-pointer"
          >
            Skip Tutorial
          </button>
        </div>

        <div className="border-2 border-[var(--line)] bg-[var(--field)] p-5 space-y-3">
          <div className="text-4xl leading-none">{step.emoji}</div>
          <h2 id="onboarding-title" className="nw-arcade-pixel text-xs sm:text-sm text-[var(--link)]">
            {step.title}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">{step.body}</p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {ONBOARDING_STEPS.map((s, idx) => (
              <span
                key={s.step}
                className={`h-2.5 w-6 border border-[var(--line)] ${
                  idx === stepIdx
                    ? 'bg-[var(--link)]'
                    : idx < stepIdx
                      ? 'bg-[var(--accent)]'
                      : 'bg-[var(--field)]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="h-[44px] border-2 border-[var(--line)] bg-[var(--field)] px-4 text-xs font-semibold text-[var(--text)] cursor-pointer"
              >
                Prev
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onComplete();
                else setStepIdx((i) => i + 1);
              }}
              className="nw-arcade-btn-3d h-[44px] px-5 text-[10px] cursor-pointer"
            >
              {isLast ? '▶ START PLAYING' : '▶ NEXT'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// G11: COMPANION MASCOT ("PINGU" PIXEL ROUTER BOT)
// ============================================================================
export function PinguMascotCard({
  streak,
  dailyXpEarned,
  dailyGoalTarget,
  mood = 'wave',
}: {
  streak: number;
  dailyXpEarned: number;
  dailyGoalTarget: number;
  mood?: 'wave' | 'cheer' | 'sleep';
}) {
  const [tipIdx, setTipIdx] = useState(0);
  const currentMood =
    mood === 'cheer' || dailyXpEarned >= dailyGoalTarget
      ? 'cheer'
      : streak === 0
        ? 'sleep'
        : mood;

  return (
    <div className="border-2 border-[var(--line)] bg-[var(--panel)] p-4 shadow-[5px_5px_0_#000] flex flex-col sm:flex-row items-start sm:items-center gap-4">
      {/* Lightweight pixel SVG router-bot "Pingu" */}
      <div className="shrink-0 flex flex-col items-center">
        <div className="relative flex h-16 w-16 items-center justify-center border-2 border-[var(--link)] bg-[var(--field)] shadow-[3px_3px_0_#000]">
          <svg viewBox="0 0 32 32" width="46" height="46" aria-hidden="true">
            <rect x="6" y="4" width="2" height="5" fill="#4fd8f0" />
            <rect x="24" y="4" width="2" height="5" fill="#4fd8f0" />
            <circle cx="7" cy="3" r="1.5" fill="#ff5ec8" />
            <circle cx="25" cy="3" r="1.5" fill="#ffd24a" />
            <rect x="4" y="9" width="24" height="17" fill="#6c4bf0" stroke="#9b82ff" strokeWidth="1.5" />
            <rect x="7" y="12" width="18" height="9" fill="#090718" />
            {currentMood === 'sleep' ? (
              <>
                <rect x="9" y="16" width="4" height="2" fill="#4fd8f0" />
                <rect x="19" y="16" width="4" height="2" fill="#4fd8f0" />
              </>
            ) : currentMood === 'cheer' ? (
              <>
                <rect x="10" y="14" width="3" height="3" fill="#ffd24a" />
                <rect x="19" y="14" width="3" height="3" fill="#ffd24a" />
                <rect x="13" y="18" width="6" height="2" fill="#39d090" />
              </>
            ) : (
              <>
                <rect x="10" y="14" width="3" height="4" fill="#4fd8f0" />
                <rect x="19" y="14" width="3" height="4" fill="#4fd8f0" />
                <rect x="13" y="19" width="6" height="1.5" fill="#ff5ec8" />
              </>
            )}
            <rect x="8" y="23" width="3" height="2" fill="#39d090" />
            <rect x="13" y="23" width="3" height="2" fill="#4fd8f0" />
            <rect x="18" y="23" width="3" height="2" fill="#ffd24a" />
          </svg>
        </div>
        <span className="mt-1 nw-arcade-pixel text-[8px] text-[var(--link)]">
          PINGU · {currentMood === 'cheer' ? 'HYPED' : currentMood === 'sleep' ? 'SLEEPY' : 'ONLINE'}
        </span>
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="nw-arcade-pixel text-[9px] text-[var(--gold)]">
            🤖 PINGU&apos;S STUDY TIP
          </span>
          <button
            type="button"
            onClick={() => setTipIdx((i) => (i + 1) % PINGU_TIPS.length)}
            className="text-xs font-bold text-[var(--link)] hover:underline cursor-pointer"
          >
            Next tip ▶
          </button>
        </div>
        <p className="text-sm text-[var(--text)] leading-relaxed">{PINGU_TIPS[tipIdx]}</p>
      </div>
    </div>
  );
}

// ============================================================================
// G15: NOTIFICATION CENTER BELL DROPDOWN
// ============================================================================
export function NotificationDropdown({
  open,
  localNotifications,
  serverNotifications,
  onMarkAllRead,
  onClose,
}: {
  open: boolean;
  localNotifications: GameState['notifications'];
  serverNotifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClose: () => void;
}) {
  if (!open) return null;

  const merged = [
    ...localNotifications.map((n) => ({
      id: n.id,
      emoji: n.emoji,
      title: n.title,
      message: n.message,
      createdAt: n.createdAt,
      read: n.read,
    })),
    ...serverNotifications.map((n) => ({
      id: n.id,
      emoji: '📣',
      title: n.title,
      message: n.message,
      createdAt: n.createdAt,
      read: n.read,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 12);

  return (
    <div
      role="region"
      aria-label="Notifications"
      className="no-print absolute right-0 top-full z-50 mt-2 w-[310px] sm:w-[360px] border-2 border-[var(--link)] bg-[var(--panel)] shadow-[6px_6px_0_#000]"
    >
      <div className="flex items-center justify-between border-b-2 border-[var(--line)] bg-[var(--side)] px-3.5 py-2.5">
        <span className="nw-arcade-pixel text-[9px] text-[var(--link)]">🔔 ACTIVITY FEED</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs font-bold text-[var(--gold)] hover:underline cursor-pointer"
          >
            Mark all read
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="text-xs font-bold text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-[var(--line)]">
        {merged.length === 0 ? (
          <div className="p-4 text-center text-xs text-[var(--muted)]">
            No notifications yet. Earn XP, open chests, or complete quests!
          </div>
        ) : (
          merged.map((item) => (
            <div
              key={item.id}
              className={`flex items-start gap-2.5 px-3.5 py-2.5 ${
                item.read ? 'opacity-65' : 'bg-[var(--field)]'
              }`}
            >
              <span className="text-base leading-none mt-0.5 shrink-0" aria-hidden="true">
                {item.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[var(--text)]">{item.title}</div>
                <div className="text-xs text-[var(--muted)] leading-snug">{item.message}</div>
              </div>
              {!item.read && (
                <span className="mt-1.5 h-2 w-2 shrink-0 bg-[var(--pink)]" aria-label="Unread" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
