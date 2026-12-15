// ============================================================================
// STATE + EVENTS — SHARED GAMIFICATION ENGINE
// Single shared game-state object with get/set helpers, event bus (emit),
// deterministic pure reducers, and unified save() (backend + localStorage).
// ============================================================================

import { apiRequest } from '../api';
import {
  ACHIEVEMENTS_V2,
  CHEST_ODDS_BY_TIER,
  DAILY_LOGIN_REWARDS,
  SEASON_PASS_TIERS,
  SHOP_ITEMS,
  type BossDifficulty,
  type ChestTier,
  type DailyGoalPreset,
  type LeagueTier,
  type ShopItemDef,
} from '../data/gamificationData';
import type { Module, UserProfile, UserProgress } from '../types';
import { getManilaTodayString } from './progression';

export interface DuelRecord {
  id: string;
  opponentName: string;
  opponentCohort: string;
  myScore: number;
  opponentScore: number;
  status: 'pending' | 'won' | 'lost' | 'tied';
  createdAt: string;
}

export interface LocalGameNotification {
  id: string;
  emoji: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface EquippedCosmetics {
  frame: string | null;
  banner: string | null;
  nameColor: string | null;
  badgeStyle: string | null;
  title: string | null;
}

export interface PowerUpBag {
  fiftyFifty: number;
  skip: number;
  plusTen: number;
  hint: number;
}

export interface GameState {
  bonusXp: number;
  coins: number;
  streak: number;
  longestStreak: number;
  freezeCount: number;
  lastActiveDate: string;
  streakHistory: string[]; // YYYY-MM-DD strings
  chests: Record<ChestTier, number>;
  chestsOpened: number;
  inventory: string[];
  equipped: EquippedCosmetics;
  powerUps: PowerUpBag;
  dailyReward: {
    dayIndex: number; // 1..7
    lastClaimDate: string;
    missedOfferFreeze: boolean;
  };
  achievementsUnlocked: Record<string, string>; // id -> ISO date
  pinnedBadges: string[]; // max 3
  dailyGoalTarget: DailyGoalPreset;
  dailyXpEarned: number;
  dailyDate: string;
  completedQuests: string[];
  completedMiniGames: string[];
  mistakeBank: string[]; // wrong quiz item IDs awaiting review
  resolvedMistakes: string[];
  duels: DuelRecord[];
  seasonClaimedTiers: number[];
  eventProgress: Record<string, number>;
  claimedEvents: string[];
  maxComboAchieved: number;
  hardBossDefeated: boolean;
  easyBossDefeated: boolean;
  bossDifficulty: BossDifficulty;
  league: LeagueTier;
  tutorialDone: boolean;
  mascotHidden: boolean;
  soundEnabled: boolean;
  notifications: LocalGameNotification[];
}

export interface ChestOpenResult {
  tier: ChestTier;
  rewards: Array<{
    type: 'coins' | 'xp' | 'freeze' | 'cosmetic';
    label: string;
    amount?: number;
    itemId?: string;
    rarityColor: string;
  }>;
  nextState: GameState;
}

export const DEFAULT_GAME_STATE: GameState = {
  bonusXp: 0,
  coins: 25, // Friendly starter pocket coins
  streak: 1,
  longestStreak: 1,
  freezeCount: 1, // 1 free starter streak freeze
  lastActiveDate: '',
  streakHistory: [],
  chests: {
    common: 1, // First 2-min rewarding starter chest
    rare: 0,
    epic: 0,
    legendary: 0,
  },
  chestsOpened: 0,
  inventory: [],
  equipped: {
    frame: null,
    banner: null,
    nameColor: null,
    badgeStyle: null,
    title: null,
  },
  powerUps: {
    fiftyFifty: 1,
    skip: 1,
    plusTen: 1,
    hint: 1,
  },
  dailyReward: {
    dayIndex: 1,
    lastClaimDate: '',
    missedOfferFreeze: false,
  },
  achievementsUnlocked: {
    'ach-first-login': new Date().toISOString(),
  },
  pinnedBadges: ['ach-first-login'],
  dailyGoalTarget: 30,
  dailyXpEarned: 0,
  dailyDate: '',
  completedQuests: [],
  completedMiniGames: [],
  mistakeBank: [],
  resolvedMistakes: [],
  duels: [],
  seasonClaimedTiers: [],
  eventProgress: {},
  claimedEvents: [],
  maxComboAchieved: 0,
  hardBossDefeated: false,
  easyBossDefeated: false,
  bossDifficulty: 'hard',
  league: 'Bronze',
  tutorialDone: false,
  mascotHidden: false,
  soundEnabled: false,
  notifications: [],
};

// ============================================================================
// SMALL EVENT SYSTEM (emit / subscribe)
// ============================================================================

export type GameEventType =
  | 'quiz_completed'
  | 'lesson_completed'
  | 'lab_completed'
  | 'quest_completed'
  | 'minigame_completed'
  | 'mistake_reviewed'
  | 'duel_finished'
  | 'boss_defeated'
  | 'photo_uploaded';

export type GameEventPayload = Record<string, unknown>;
type GameEventListener = (type: GameEventType, payload: GameEventPayload) => void;

const listeners = new Set<GameEventListener>();

export function emitGameEvent(type: GameEventType, payload: GameEventPayload = {}): void {
  listeners.forEach((fn) => {
    try {
      fn(type, payload);
    } catch {
      // keep event dispatch resilient
    }
  });
}

export function subscribeGameEvent(listener: GameEventListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// ============================================================================
// DATE & STREAK HELPERS
// ============================================================================

export function addDaysYmd(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  if (!y || !m || !d) return ymd;
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDaysYmd(fromYmd: string, toYmd: string): number {
  if (!fromYmd || !toYmd) return 0;
  const [fy, fm, fd] = fromYmd.split('-').map(Number);
  const [ty, tm, td] = toYmd.split('-').map(Number);
  if (!fy || !ty) return 0;
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.round((b - a) / 86400000);
}

/**
 * Normalizes daily rollover on app open: checks missed days, consumes Streak Freeze
 * or offers a gentle "Welcome back!" free freeze reset if >1 day was missed.
 */
export function normalizeGameStateForToday(
  raw: GameState,
  today: string = getManilaTodayString()
): GameState {
  let next: GameState = {
    ...DEFAULT_GAME_STATE,
    ...raw,
    chests: { ...DEFAULT_GAME_STATE.chests, ...(raw.chests || {}) },
    equipped: { ...DEFAULT_GAME_STATE.equipped, ...(raw.equipped || {}) },
    powerUps: { ...DEFAULT_GAME_STATE.powerUps, ...(raw.powerUps || {}) },
    dailyReward: { ...DEFAULT_GAME_STATE.dailyReward, ...(raw.dailyReward || {}) },
  };

  if (next.dailyDate !== today) {
    next = {
      ...next,
      dailyDate: today,
      dailyXpEarned: 0,
      completedQuests: [],
    };
  }

  if (!next.lastActiveDate) {
    next = {
      ...next,
      lastActiveDate: today,
      streakHistory: Array.from(new Set([...next.streakHistory, today])).slice(-60),
    };
  } else {
    const gap = diffDaysYmd(next.lastActiveDate, today);
    if (gap === 1) {
      next = {
        ...next,
        lastActiveDate: today,
        streak: Math.max(1, next.streak + 1),
        longestStreak: Math.max(next.longestStreak, next.streak + 1),
        streakHistory: Array.from(new Set([...next.streakHistory, today])).slice(-60),
      };
    } else if (gap === 2 && next.freezeCount > 0) {
      // Streak Freeze automatically saves a single missed day calmly
      next = {
        ...next,
        freezeCount: next.freezeCount - 1,
        lastActiveDate: today,
        streak: Math.max(1, next.streak + 1),
        longestStreak: Math.max(next.longestStreak, next.streak + 1),
        streakHistory: Array.from(new Set([...next.streakHistory, today])).slice(-60),
        notifications: pushLocalNotification(
          next.notifications,
          '🧊',
          'Streak Freeze Activated',
          'Your Streak Freeze protected your streak yesterday!'
        ),
      };
    } else if (gap >= 2) {
      // Gentle reset to Day 1 + welcome back + 1 free freeze offered
      next = {
        ...next,
        streak: 1,
        lastActiveDate: today,
        streakHistory: Array.from(new Set([...next.streakHistory, today])).slice(-60),
        dailyReward: {
          dayIndex: 1,
          lastClaimDate: '',
          missedOfferFreeze: true,
        },
      };
    }
  }

  return next;
}

export function pushLocalNotification(
  list: LocalGameNotification[],
  emoji: string,
  title: string,
  message: string
): LocalGameNotification[] {
  const entry: LocalGameNotification = {
    id: `gnot-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    emoji,
    title,
    message,
    createdAt: new Date().toISOString(),
    read: false,
  };
  return [entry, ...list].slice(0, 30);
}

// ============================================================================
// CORE GAMEPLAY MECHANIC MUTATORS (PURE & UNIT TESTABLE)
// ============================================================================

export function claimDailyLoginReward(
  state: GameState,
  today: string = getManilaTodayString()
): { nextState: GameState; rewardLabel: string; claimedDay: number } | null {
  if (state.dailyReward.lastClaimDate === today) return null;

  const currentDay = state.dailyReward.dayIndex >= 1 && state.dailyReward.dayIndex <= 7
    ? state.dailyReward.dayIndex
    : 1;
  const reward = DAILY_LOGIN_REWARDS.find((r) => r.day === currentDay) || DAILY_LOGIN_REWARDS[0];
  const nextDay = currentDay >= 7 ? 1 : currentDay + 1;

  const extraFreeze = state.dailyReward.missedOfferFreeze ? 1 : 0;
  const nextChests = { ...state.chests };
  if (reward.chest) {
    nextChests[reward.chest] = (nextChests[reward.chest] || 0) + 1;
  }

  const nextState: GameState = {
    ...state,
    bonusXp: state.bonusXp + reward.xp,
    coins: state.coins + reward.coins,
    dailyXpEarned: state.dailyXpEarned + reward.xp,
    freezeCount: state.freezeCount + extraFreeze,
    chests: nextChests,
    streakHistory: Array.from(new Set([...state.streakHistory, today])).slice(-60),
    dailyReward: {
      dayIndex: nextDay,
      lastClaimDate: today,
      missedOfferFreeze: false,
    },
    notifications: pushLocalNotification(
      state.notifications,
      reward.emoji,
      `Day ${currentDay} Daily Reward Claimed`,
      `Earned +${reward.xp} XP and +${reward.coins} 🪙${reward.chest ? ' + Mystery Chest!' : ''}${
        extraFreeze ? ' (+1 free Streak Freeze!)' : ''
      }`
    ),
  };

  return {
    nextState,
    rewardLabel: reward.label,
    claimedDay: currentDay,
  };
}

export function openChest(
  state: GameState,
  tier: ChestTier,
  rng: () => number = Math.random
): ChestOpenResult | null {
  const count = state.chests[tier] || 0;
  if (count <= 0) return null;

  const mult = tier === 'legendary' ? 3.5 : tier === 'epic' ? 2.2 : tier === 'rare' ? 1.5 : 1;
  const rewards: ChestOpenResult['rewards'] = [];
  let addedCoins = 0;
  let addedXp = 0;
  let addedFreeze = 0;
  let updatedInventory = [...state.inventory];

  // Primary coin roll
  const coinRoll = Math.round((15 + rng() * 15) * mult);
  addedCoins += coinRoll;
  rewards.push({
    type: 'coins',
    label: `+${coinRoll} Coins`,
    amount: coinRoll,
    rarityColor: '#ffd24a',
  });

  // Secondary roll based on published CHEST_ODDS_BY_TIER
  const roll = rng() * 100;
  const odds = CHEST_ODDS_BY_TIER[tier];
  const xpThreshold = odds[0].chancePercent + odds[1].chancePercent;
  const freezeThreshold = xpThreshold + odds[2].chancePercent;

  if (roll < xpThreshold) {
    const xpAmt = Math.round((25 + rng() * 20) * mult);
    addedXp += xpAmt;
    rewards.push({
      type: 'xp',
      label: `+${xpAmt} XP Boost`,
      amount: xpAmt,
      rarityColor: '#4fd8f0',
    });
  } else if (roll < freezeThreshold) {
    const fr = tier === 'legendary' ? 2 : 1;
    addedFreeze += fr;
    rewards.push({
      type: 'freeze',
      label: `🧊 +${fr} Streak Freeze`,
      amount: fr,
      rarityColor: '#4fd8f0',
    });
  } else {
    const unownedCosmetic = SHOP_ITEMS.find(
      (it) => it.category !== 'powerup' && !updatedInventory.includes(it.id)
    );
    if (unownedCosmetic) {
      updatedInventory.push(unownedCosmetic.id);
      rewards.push({
        type: 'cosmetic',
        label: `${unownedCosmetic.emoji} ${unownedCosmetic.name}`,
        itemId: unownedCosmetic.id,
        rarityColor: '#ff5ec8',
      });
    } else {
      const bonusCoins = Math.round(25 * mult);
      addedCoins += bonusCoins;
      rewards.push({
        type: 'coins',
        label: `+${bonusCoins} Duplicate Coins`,
        amount: bonusCoins,
        rarityColor: '#ffd24a',
      });
    }
  }

  const nextState: GameState = {
    ...state,
    coins: state.coins + addedCoins,
    bonusXp: state.bonusXp + addedXp,
    dailyXpEarned: state.dailyXpEarned + addedXp,
    freezeCount: state.freezeCount + addedFreeze,
    inventory: updatedInventory,
    chestsOpened: state.chestsOpened + 1,
    chests: {
      ...state.chests,
      [tier]: Math.max(0, count - 1),
    },
    notifications: pushLocalNotification(
      state.notifications,
      '🎁',
      `${tier.toUpperCase()} Chest Opened`,
      rewards.map((r) => r.label).join(' · ')
    ),
  };

  return { tier, rewards, nextState };
}

export function purchaseShopItem(
  state: GameState,
  item: ShopItemDef,
  playerRankLevel: number
): { ok: true; nextState: GameState; message: string } | { ok: false; error: string } {
  if (item.requiredRankLevel && playerRankLevel < item.requiredRankLevel) {
    return {
      ok: false,
      error: `Unlocks at ${item.requiredRankTitle || `Level ${item.requiredRankLevel}`}.`,
    };
  }
  if (item.category !== 'powerup' && state.inventory.includes(item.id)) {
    return { ok: false, error: 'Already owned in your inventory.' };
  }
  if (state.coins < item.price) {
    return {
      ok: false,
      error: `Need ${item.price - state.coins} more 🪙 coins.`,
    };
  }

  let nextState: GameState = {
    ...state,
    coins: state.coins - item.price,
  };

  if (item.category === 'powerup') {
    if (item.powerUpKey === 'freeze') {
      nextState.freezeCount += 1;
    } else if (item.powerUpKey) {
      nextState.powerUps = {
        ...nextState.powerUps,
        [item.powerUpKey]: (nextState.powerUps[item.powerUpKey] || 0) + 1,
      };
    }
    return {
      ok: true,
      nextState,
      message: `Bought ${item.name}!`,
    };
  }

  nextState = {
    ...nextState,
    inventory: [...state.inventory, item.id],
    equipped: {
      ...nextState.equipped,
      [item.category]: item.id,
    },
    notifications: pushLocalNotification(
      nextState.notifications,
      item.emoji,
      'New Cosmetic Equipped',
      `${item.name} unlocked from NetWise Shop!`
    ),
  };

  return {
    ok: true,
    nextState,
    message: `Unlocked & equipped ${item.name}!`,
  };
}

export function toggleEquipItem(state: GameState, item: ShopItemDef): GameState {
  if (item.category === 'powerup' || !state.inventory.includes(item.id)) return state;
  const current = state.equipped[item.category];
  return {
    ...state,
    equipped: {
      ...state.equipped,
      [item.category]: current === item.id ? null : item.id,
    },
  };
}

export function getComboMultiplier(comboCount: number): number {
  if (comboCount >= 8) return 4;
  if (comboCount >= 5) return 3;
  if (comboCount >= 3) return 2;
  return 1;
}

export function computeBattleStars(accuracyPercent: number, heartsRemaining: number): number {
  if (accuracyPercent >= 90 && heartsRemaining >= 2) return 3;
  if (accuracyPercent >= 75) return 2;
  if (accuracyPercent >= 50) return 1;
  return 0;
}

export function claimSeasonPassTier(
  state: GameState,
  tierNumber: number,
  totalPoints: number
): GameState | null {
  if (state.seasonClaimedTiers.includes(tierNumber)) return null;
  const def = SEASON_PASS_TIERS.find((t) => t.tier === tierNumber);
  if (!def || totalPoints < def.xpRequired) return null;

  const nextChests = { ...state.chests };
  if (def.chest) nextChests[def.chest] = (nextChests[def.chest] || 0) + 1;
  const nextInventory =
    def.shopItemId && !state.inventory.includes(def.shopItemId)
      ? [...state.inventory, def.shopItemId]
      : state.inventory;

  return {
    ...state,
    coins: state.coins + (def.coins || 0),
    chests: nextChests,
    inventory: nextInventory,
    seasonClaimedTiers: [...state.seasonClaimedTiers, tierNumber],
    notifications: pushLocalNotification(
      state.notifications,
      def.emoji,
      `Season Tier ${tierNumber} Claimed`,
      `Received ${def.rewardLabel}!`
    ),
  };
}

// Evaluates all 28 Achievements 2.0 against live progress + game state
export function evaluateAchievementsV2(
  state: GameState,
  progress: UserProgress,
  modules: Module[],
  user: UserProfile,
  totalPoints: number
): { nextState: GameState; newlyUnlockedIds: string[]; metricValues: Record<string, number> } {
  const bestScores = Object.values(progress.bestQuizScores || {});
  const passedQuizzes = bestScores.filter((q) => q.passed).length;
  const passedExams = bestScores.filter((q) => q.kind === 'exam' && q.passed).length;
  const perfectQuizzes = progress.perfectQuizCount || bestScores.filter((q) => q.percentage === 100).length;
  const labsCount =
    Object.keys(progress.wiringScores || {}).length + Object.keys(progress.cmdScores || {}).length;
  const cmdCount = Object.keys(progress.cmdScores || {}).length;
  const completedModules = modules.filter(
    (m) => m.lessons.length > 0 && m.lessons.every((l) => progress.completedLessons.includes(l.id))
  ).length;
  const currentHour = new Date().getHours();

  const metricValues: Record<string, number> = {
    login: 1,
    lessons: progress.completedLessons.length,
    videos: progress.watchedVideos.length,
    modules: completedModules,
    minigames: state.completedMiniGames.length,
    labs: labsCount,
    cmd: cmdCount,
    quizzes: passedQuizzes,
    perfectQuizzes,
    combos: state.maxComboAchieved >= 4 ? 1 : 0,
    streak: Math.max(state.streak, progress.streakDays || 0),
    coins: state.coins,
    xp: totalPoints,
    duelsWon: state.duels.filter((d) => d.status === 'won').length,
    chestsOpened: state.chestsOpened,
    cosmeticsOwned: state.inventory.length,
    examsPassed: passedExams,
    secretLateNight: currentHour >= 21 || currentHour < 4 ? 1 : 0,
    secretPhoto: user.avatarUrl ? 1 : 0,
    secretHardBoss: state.hardBossDefeated ? 1 : 0,
  };

  const newlyUnlockedIds: string[] = [];
  let bonusXpAdded = 0;
  let coinsAdded = 0;
  const updatedUnlocked = { ...state.achievementsUnlocked };
  let updatedNotifications = state.notifications;

  for (const ach of ACHIEVEMENTS_V2) {
    if (updatedUnlocked[ach.id]) continue;
    const val = metricValues[ach.metricKey] ?? 0;
    if (val >= ach.target) {
      updatedUnlocked[ach.id] = new Date().toISOString();
      newlyUnlockedIds.push(ach.id);
      bonusXpAdded += ach.rewardXp;
      coinsAdded += ach.rewardCoins;
      updatedNotifications = pushLocalNotification(
        updatedNotifications,
        ach.emoji,
        `Badge Unlocked: ${ach.title}`,
        `+${ach.rewardXp} XP · +${ach.rewardCoins} 🪙`
      );
    }
  }

  if (newlyUnlockedIds.length === 0) {
    return { nextState: state, newlyUnlockedIds: [], metricValues };
  }

  return {
    nextState: {
      ...state,
      achievementsUnlocked: updatedUnlocked,
      bonusXp: state.bonusXp + bonusXpAdded,
      coins: state.coins + coinsAdded,
      dailyXpEarned: state.dailyXpEarned + bonusXpAdded,
      notifications: updatedNotifications,
    },
    newlyUnlockedIds,
    metricValues,
  };
}

// ============================================================================
// PERSISTENCE (single save() that writes to backend if available + localStorage)
// ============================================================================

const STORAGE_PREFIX = 'netwise_gamestate_v2_';

export function loadLocalGameState(userId?: string): GameState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return { ...DEFAULT_GAME_STATE };
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId || 'default'}`);
    if (!raw) return { ...DEFAULT_GAME_STATE };
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return normalizeGameStateForToday({
      ...DEFAULT_GAME_STATE,
      ...parsed,
    });
  } catch {
    return normalizeGameStateForToday({ ...DEFAULT_GAME_STATE });
  }
}

export async function fetchBackendGameState(userId?: string): Promise<GameState> {
  const local = loadLocalGameState(userId);
  try {
    const res = await apiRequest<{ gameState?: Partial<GameState> | null }>('/api/game/state');
    if (res?.gameState) {
      const merged = normalizeGameStateForToday({
        ...DEFAULT_GAME_STATE,
        ...res.gameState,
        bonusXp: Math.max(local.bonusXp, res.gameState.bonusXp ?? 0),
        coins: Math.max(local.coins, res.gameState.coins ?? 0),
      });
      saveLocalOnlyGameState(merged, userId);
      return merged;
    }
  } catch {
    // offline or unauthenticated fallback to localStorage cleanly
  }
  return local;
}

function saveLocalOnlyGameState(state: GameState, userId?: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId || 'default'}`, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

let backendSaveTimer: number | null = null;

export function saveGameState(state: GameState, userId?: string): void {
  saveLocalOnlyGameState(state, userId);
  if (typeof window === 'undefined' || !userId || userId === 'default') return;
  if (backendSaveTimer) {
    window.clearTimeout(backendSaveTimer);
  }
  backendSaveTimer = window.setTimeout(() => {
    void apiRequest('/api/game/state', {
      method: 'PUT',
      body: { gameState: state },
    }).catch(() => {
      // localStorage already persisted cleanly
    });
  }, 350);
}
