// ============================================================================
// TOKENS & DATA TABLES — GAMIFICATION ECONOMY
// ============================================================================
// SAMPLE DATA, REPLACE WITH REAL DATA
// All sample rewards, shop items, chests, weekly events, season pass tiers,
// Pingus tips, achievements 2.0, and duel questions live in these plain data tables.
// ============================================================================

export type RarityTier = 'common' | 'rare' | 'epic' | 'legendary';
export type ChestTier = 'common' | 'rare' | 'epic' | 'legendary';
export type ShopCategory = 'frame' | 'banner' | 'nameColor' | 'badgeStyle' | 'title' | 'powerup';
export type DailyGoalPreset = 10 | 30 | 60 | 100;
export type LeagueTier = 'Bronze' | 'Silver' | 'Gold' | 'Diamond';
export type BossDifficulty = 'easy' | 'hard';

export const RARITY_COLORS: Record<
  RarityTier,
  { label: string; border: string; text: string; glow: string }
> = {
  common: {
    label: 'COMMON',
    border: '#9a93c9',
    text: '#c8cfe0',
    glow: '0 0 10px rgba(154,147,201,0.35)',
  },
  rare: {
    label: 'RARE',
    border: '#4fd8f0',
    text: '#4fd8f0',
    glow: '0 0 14px rgba(79,216,240,0.45)',
  },
  epic: {
    label: 'EPIC',
    border: '#9b82ff',
    text: '#9b82ff',
    glow: '0 0 16px rgba(155,130,255,0.55)',
  },
  legendary: {
    label: 'LEGENDARY',
    border: '#ffd24a',
    text: '#ffd24a',
    glow: '0 0 18px rgba(255,210,74,0.65)',
  },
};

export interface EconomyBalanceRow {
  activity: string;
  xp: string;
  coins: string;
  notes: string;
}

// Balance table used by How It Works & Admin Economy view (G16)
export const ECONOMY_BALANCE: ReadonlyArray<EconomyBalanceRow> = [
  { activity: 'Lesson Complete', xp: '+25 XP (+15 Video)', coins: '+5 🪙', notes: 'Streak & daily goal update' },
  { activity: 'Quiz Battle (per item)', xp: '10 / 20 / 30 XP × Combo', coins: '+2 🪙 (+5 pass bonus)', notes: 'x2 at 3+, x3 at 5+, x4 at 8+ combo' },
  { activity: 'Simulation Lab (2D / CMD)', xp: '10–120 XP', coins: '+10 🪙', notes: 'Awards Rare Chest on milestone' },
  { activity: 'Daily Quest Complete', xp: '+30 / +50 XP', coins: '+8 🪙', notes: 'Resets midnight Manila time' },
  { activity: 'Mistake Bank Review', xp: '+15 XP', coins: '+4 🪙', notes: 'Correctly replay wrong quiz item' },
  { activity: 'Daily Login Calendar', xp: '+10 to +100 XP', coins: '+5 to +25 🪙', notes: 'Day 7 grants Mystery Chest' },
  { activity: 'Friendly Quiz Duel Win', xp: '+35 XP (win) / +15 XP', coins: '+12 🪙 / +4 🪙', notes: '5-question async match' },
  { activity: 'Boss Exam (Easy / Hard)', xp: '+10 XP/item (+100 / +250 bonus)', coins: '+35 🪙 / +75 🪙', notes: 'Hard Boss drops Legendary Chest & Title' },
];

export interface DailyLoginRewardDef {
  day: number;
  xp: number;
  coins: number;
  chest?: ChestTier;
  label: string;
  emoji: string;
}

// G1: 7-Day Daily Login Reward Calendar
export const DAILY_LOGIN_REWARDS: ReadonlyArray<DailyLoginRewardDef> = [
  { day: 1, xp: 10, coins: 5, label: '+10 XP', emoji: '⚡' },
  { day: 2, xp: 15, coins: 8, label: '+15 XP', emoji: '⚡' },
  { day: 3, xp: 20, coins: 15, label: '+20 XP + Coin Pack', emoji: '🪙' },
  { day: 4, xp: 25, coins: 10, label: '+25 XP', emoji: '⚡' },
  { day: 5, xp: 30, coins: 12, label: '+30 XP', emoji: '💎' },
  { day: 6, xp: 40, coins: 15, label: '+40 XP', emoji: '🔥' },
  { day: 7, xp: 100, coins: 25, chest: 'epic', label: '🎁 Mystery Chest + 100 XP', emoji: '🎁' },
];

export interface ChestOddsEntry {
  rewardType: 'coins' | 'xp' | 'freeze' | 'cosmetic';
  label: string;
  chancePercent: number;
}

// G3: Visible Chest Drop Odds (no hidden randomness)
export const CHEST_ODDS_BY_TIER: Record<ChestTier, ReadonlyArray<ChestOddsEntry>> = {
  common: [
    { rewardType: 'coins', label: '15–30 🪙 Coins', chancePercent: 55 },
    { rewardType: 'xp', label: '+25–45 XP Boost', chancePercent: 30 },
    { rewardType: 'freeze', label: '🧊 Streak Freeze', chancePercent: 10 },
    { rewardType: 'cosmetic', label: 'Common/Rare Cosmetic', chancePercent: 5 },
  ],
  rare: [
    { rewardType: 'coins', label: '30–60 🪙 Coins', chancePercent: 45 },
    { rewardType: 'xp', label: '+50–80 XP Boost', chancePercent: 30 },
    { rewardType: 'freeze', label: '🧊 Streak Freeze', chancePercent: 15 },
    { rewardType: 'cosmetic', label: 'Rare Cosmetic', chancePercent: 10 },
  ],
  epic: [
    { rewardType: 'coins', label: '55–95 🪙 Coins', chancePercent: 35 },
    { rewardType: 'xp', label: '+85–130 XP Boost', chancePercent: 30 },
    { rewardType: 'freeze', label: '🧊 Streak Freeze', chancePercent: 15 },
    { rewardType: 'cosmetic', label: 'Epic Cosmetic', chancePercent: 20 },
  ],
  legendary: [
    { rewardType: 'coins', label: '100–160 🪙 Coins', chancePercent: 30 },
    { rewardType: 'xp', label: '+150–220 XP Boost', chancePercent: 30 },
    { rewardType: 'freeze', label: '🧊 2× Streak Freeze', chancePercent: 15 },
    { rewardType: 'cosmetic', label: 'Legendary Frame / Title', chancePercent: 25 },
  ],
};

export interface ShopItemDef {
  id: string;
  category: ShopCategory;
  name: string;
  description: string;
  emoji: string;
  price: number;
  rarity: RarityTier;
  requiredRankLevel?: number;
  requiredRankTitle?: string;
  previewValue?: string;
  powerUpKey?: 'freeze' | 'fiftyFifty' | 'skip' | 'plusTen' | 'hint';
}

// G4: Cosmetics & Utility Shop Items (No pay-to-win; earned via coins & rank)
export const SHOP_ITEMS: ReadonlyArray<ShopItemDef> = [
  // Avatar Frames
  {
    id: 'frame-cyan',
    category: 'frame',
    name: 'Neon Cyan Frame',
    description: 'Electric cyan pixel border glow around your avatar.',
    emoji: '💠',
    price: 45,
    rarity: 'rare',
    previewValue: '#4fd8f0',
  },
  {
    id: 'frame-gold',
    category: 'frame',
    name: 'Pixel Gold Frame',
    description: 'Royal gold arcade border with radiant shine.',
    emoji: '👑',
    price: 80,
    rarity: 'epic',
    requiredRankLevel: 2,
    requiredRankTitle: 'Cable Rookie',
    previewValue: '#ffd24a',
  },
  {
    id: 'frame-fire',
    category: 'frame',
    name: 'Firewall Flame Frame',
    description: 'Blazing amber-magenta ring forged for packet defenders.',
    emoji: '🔥',
    price: 120,
    rarity: 'epic',
    requiredRankLevel: 3,
    requiredRankTitle: 'Switch Pro',
    previewValue: '#ff5ec8',
  },
  {
    id: 'frame-rainbow',
    category: 'frame',
    name: 'Spectrum Prism Frame',
    description: 'Animated multicolor cyber spectrum border.',
    emoji: '🌈',
    price: 200,
    rarity: 'legendary',
    requiredRankLevel: 5,
    requiredRankTitle: 'Router',
    previewValue: 'rainbow',
  },
  // Profile Banners
  {
    id: 'banner-cyber',
    category: 'banner',
    name: 'Cyber Grid Banner',
    description: 'Synthwave neon lattice backdrop for your Profile hero.',
    emoji: '🌆',
    price: 50,
    rarity: 'rare',
    previewValue: 'linear-gradient(135deg, #1b1046 0%, #091d36 100%)',
  },
  {
    id: 'banner-matrix',
    category: 'banner',
    name: 'Packet Matrix Banner',
    description: 'Deep terminal green-cyan circuit header glow.',
    emoji: '🖥️',
    price: 95,
    rarity: 'epic',
    requiredRankLevel: 3,
    requiredRankTitle: 'Switch Pro',
    previewValue: 'linear-gradient(135deg, #0b2429 0%, #14102e 100%)',
  },
  {
    id: 'banner-champion',
    category: 'banner',
    name: 'Champion Aura Banner',
    description: 'Golden arcade hall spotlight header.',
    emoji: '🏆',
    price: 170,
    rarity: 'legendary',
    requiredRankLevel: 4,
    requiredRankTitle: 'Switcher',
    previewValue: 'linear-gradient(135deg, #2b1a0c 0%, #1b1046 100%)',
  },
  // Name Colors
  {
    id: 'color-cyan',
    category: 'nameColor',
    name: 'Cyber Cyan Name',
    description: 'Displays your player name in glowing cyan.',
    emoji: '🩵',
    price: 35,
    rarity: 'common',
    previewValue: '#4fd8f0',
  },
  {
    id: 'color-pink',
    category: 'nameColor',
    name: 'Arcade Magenta Name',
    description: 'Bright retro-arcade pink player name.',
    emoji: '🩷',
    price: 60,
    rarity: 'rare',
    previewValue: '#ff5ec8',
  },
  {
    id: 'color-gold',
    category: 'nameColor',
    name: 'Master Gold Name',
    description: 'Legendary gold champion player name.',
    emoji: '🌟',
    price: 130,
    rarity: 'legendary',
    requiredRankLevel: 4,
    requiredRankTitle: 'Switcher',
    previewValue: '#ffd24a',
  },
  // Badge Styles
  {
    id: 'badge-neon',
    category: 'badgeStyle',
    name: 'Neon Holo Badges',
    description: 'Adds cyan neon edges to your showcased badge tiles.',
    emoji: '✨',
    price: 55,
    rarity: 'rare',
    previewValue: 'neon',
  },
  {
    id: 'badge-gold',
    category: 'badgeStyle',
    name: 'Gilded Pixel Badges',
    description: 'Encases your showcased badges in gold trim.',
    emoji: '🥇',
    price: 110,
    rarity: 'epic',
    requiredRankLevel: 3,
    requiredRankTitle: 'Switch Pro',
    previewValue: 'gold',
  },
  // Titles
  {
    id: 'title-cable-wizard',
    category: 'title',
    name: 'Cable Wizard',
    description: 'Equippable title shown under your name.',
    emoji: '🧙',
    price: 40,
    rarity: 'rare',
    previewValue: 'Cable Wizard',
  },
  {
    id: 'title-packet-slayer',
    category: 'title',
    name: 'Packet Slayer',
    description: 'Equippable title earned by fearless quiz battlers.',
    emoji: '⚔️',
    price: 75,
    rarity: 'epic',
    requiredRankLevel: 2,
    requiredRankTitle: 'Cable Rookie',
    previewValue: 'Packet Slayer',
  },
  {
    id: 'title-subnet-ninja',
    category: 'title',
    name: 'Subnet Ninja',
    description: 'Silent master of CIDR blocks and masks.',
    emoji: '🥷',
    price: 115,
    rarity: 'epic',
    requiredRankLevel: 3,
    requiredRankTitle: 'Switch Pro',
    previewValue: 'Subnet Ninja',
  },
  {
    id: 'title-boss-conqueror',
    category: 'title',
    name: 'Final Boss Slayer',
    description: 'Rare title awarded or unlocked at senior mastery.',
    emoji: '👹',
    price: 220,
    rarity: 'legendary',
    requiredRankLevel: 5,
    requiredRankTitle: 'Router',
    previewValue: 'Final Boss Slayer',
  },
  // Consumables (Streak Freeze & Quiz Battle Power-ups)
  {
    id: 'consumable-freeze',
    category: 'powerup',
    name: 'Streak Freeze (🧊)',
    description: 'Protects your daily streak if you miss one day.',
    emoji: '🧊',
    price: 25,
    rarity: 'rare',
    powerUpKey: 'freeze',
  },
  {
    id: 'consumable-5050',
    category: 'powerup',
    name: '50/50 Scanner (🔎)',
    description: 'Removes 2 wrong answers in Quiz Battle (1 charge).',
    emoji: '🔎',
    price: 15,
    rarity: 'common',
    powerUpKey: 'fiftyFifty',
  },
  {
    id: 'consumable-skip',
    category: 'powerup',
    name: 'Packet Skip (⏭️)',
    description: 'Safely skip one tough Quiz Battle question (1 charge).',
    emoji: '⏭️',
    price: 20,
    rarity: 'rare',
    powerUpKey: 'skip',
  },
  {
    id: 'consumable-time',
    category: 'powerup',
    name: '+10s Boost (⏱️)',
    description: 'Adds 10 extra seconds to your Quiz Battle clock (1 charge).',
    emoji: '⏱️',
    price: 12,
    rarity: 'common',
    powerUpKey: 'plusTen',
  },
  {
    id: 'consumable-hint',
    category: 'powerup',
    name: 'Pingu Hint (💡)',
    description: 'Reveals an explanation clue during Quiz Battle (1 charge).',
    emoji: '💡',
    price: 14,
    rarity: 'common',
    powerUpKey: 'hint',
  },
];

export type AchievementCategory =
  | 'Learning'
  | 'Practice'
  | 'Quiz'
  | 'Streak'
  | 'Social'
  | 'Secret';

export interface AchievementV2Def {
  id: string;
  category: AchievementCategory;
  rarity: RarityTier;
  emoji: string;
  title: string;
  description: string;
  target: number;
  metricKey:
    | 'login'
    | 'lessons'
    | 'videos'
    | 'modules'
    | 'minigames'
    | 'labs'
    | 'cmd'
    | 'quizzes'
    | 'perfectQuizzes'
    | 'combos'
    | 'streak'
    | 'coins'
    | 'xp'
    | 'duelsWon'
    | 'chestsOpened'
    | 'cosmeticsOwned'
    | 'examsPassed'
    | 'secretLateNight'
    | 'secretPhoto'
    | 'secretHardBoss';
  rewardXp: number;
  rewardCoins: number;
  secret?: boolean;
}

// G8: Achievements 2.0 (28 categorized badges with progress bars, rarity & secret ???)
export const ACHIEVEMENTS_V2: ReadonlyArray<AchievementV2Def> = [
  // Learning (5)
  { id: 'ach-first-login', category: 'Learning', rarity: 'common', emoji: '🚀', title: 'First Login', description: 'Sign into DOrSU NetWise.', target: 1, metricKey: 'login', rewardXp: 10, rewardCoins: 5 },
  { id: 'ach-lesson-1', category: 'Learning', rarity: 'common', emoji: '📖', title: 'Page Turner', description: 'Finish your first networking lesson.', target: 1, metricKey: 'lessons', rewardXp: 20, rewardCoins: 5 },
  { id: 'ach-lesson-10', category: 'Learning', rarity: 'rare', emoji: '📚', title: 'Scholar Node', description: 'Finish 10 lessons across modules.', target: 10, metricKey: 'lessons', rewardXp: 60, rewardCoins: 20 },
  { id: 'ach-video-5', category: 'Learning', rarity: 'common', emoji: '🎬', title: 'Visual Learner', description: 'Watch 5 lesson walkthrough videos.', target: 5, metricKey: 'videos', rewardXp: 35, rewardCoins: 10 },
  { id: 'ach-mod-1', category: 'Learning', rarity: 'epic', emoji: '🎓', title: 'Module Clear', description: 'Pass your first Module Exam.', target: 1, metricKey: 'examsPassed', rewardXp: 80, rewardCoins: 25 },

  // Practice (5)
  { id: 'ach-mg-1', category: 'Practice', rarity: 'common', emoji: '🕹️', title: 'Arcade Starter', description: 'Clear 1 quick Practice mini-game.', target: 1, metricKey: 'minigames', rewardXp: 20, rewardCoins: 8 },
  { id: 'ach-mg-all', category: 'Practice', rarity: 'rare', emoji: '👾', title: 'Arcade Sweeper', description: 'Clear all 3 Practice mini-games.', target: 3, metricKey: 'minigames', rewardXp: 50, rewardCoins: 20 },
  { id: 'ach-lab-1', category: 'Practice', rarity: 'common', emoji: '🔌', title: 'First Crimp', description: 'Complete 1 2D or CMD lab.', target: 1, metricKey: 'labs', rewardXp: 30, rewardCoins: 10 },
  { id: 'ach-lab-5', category: 'Practice', rarity: 'rare', emoji: '🛠️', title: 'Cable Artisan', description: 'Complete 5 Simulation Labs.', target: 5, metricKey: 'labs', rewardXp: 75, rewardCoins: 25 },
  { id: 'ach-cmd-5', category: 'Practice', rarity: 'epic', emoji: '💻', title: 'Terminal Operator', description: 'Pass 5 Windows CMD drills.', target: 5, metricKey: 'cmd', rewardXp: 90, rewardCoins: 30 },

  // Quiz (5)
  { id: 'ach-quiz-1', category: 'Quiz', rarity: 'common', emoji: '📋', title: 'Quiz Challenger', description: 'Pass 1 lesson or review quiz.', target: 1, metricKey: 'quizzes', rewardXp: 25, rewardCoins: 8 },
  { id: 'ach-quiz-10', category: 'Quiz', rarity: 'rare', emoji: '🎯', title: 'Tenacious Tester', description: 'Pass 10 quizzes cleanly.', target: 10, metricKey: 'quizzes', rewardXp: 70, rewardCoins: 25 },
  { id: 'ach-quiz-25', category: 'Quiz', rarity: 'epic', emoji: '🏅', title: 'Quiz Veteran', description: 'Pass 25 quizzes across DOrSU.', target: 25, metricKey: 'quizzes', rewardXp: 120, rewardCoins: 40 },
  { id: 'ach-perfect-3', category: 'Quiz', rarity: 'epic', emoji: '💯', title: 'Flawless Signal', description: 'Score 100% on 3 quizzes.', target: 3, metricKey: 'perfectQuizzes', rewardXp: 90, rewardCoins: 30 },
  { id: 'ach-combo-4', category: 'Quiz', rarity: 'rare', emoji: '⚡', title: 'Combo Breaker x4', description: 'Reach a x4 answer combo in Quiz Battle.', target: 1, metricKey: 'combos', rewardXp: 50, rewardCoins: 18 },

  // Streak (4)
  { id: 'ach-streak-3', category: 'Streak', rarity: 'common', emoji: '🔥', title: 'Spark Flame', description: 'Study 3 consecutive days.', target: 3, metricKey: 'streak', rewardXp: 35, rewardCoins: 12 },
  { id: 'ach-streak-7', category: 'Streak', rarity: 'rare', emoji: '🌋', title: 'Week Warrior', description: 'Hold a 7-day learning streak.', target: 7, metricKey: 'streak', rewardXp: 80, rewardCoins: 30 },
  { id: 'ach-streak-14', category: 'Streak', rarity: 'epic', emoji: '☄️', title: 'Fortnight Fire', description: 'Hold a 14-day learning streak.', target: 14, metricKey: 'streak', rewardXp: 140, rewardCoins: 50 },
  { id: 'ach-streak-30', category: 'Streak', rarity: 'legendary', emoji: '🌞', title: 'Unbroken Beacon', description: 'Hold a 30-day learning streak.', target: 30, metricKey: 'streak', rewardXp: 250, rewardCoins: 100 },

  // Social (5)
  { id: 'ach-xp-300', category: 'Social', rarity: 'common', emoji: '📦', title: 'Cable Rookie', description: 'Earn 300 total XP.', target: 300, metricKey: 'xp', rewardXp: 25, rewardCoins: 10 },
  { id: 'ach-xp-1600', category: 'Social', rarity: 'rare', emoji: '🔀', title: 'Switch Master', description: 'Earn 1,600 total XP.', target: 1600, metricKey: 'xp', rewardXp: 80, rewardCoins: 30 },
  { id: 'ach-duel-1', category: 'Social', rarity: 'rare', emoji: '⚔️', title: 'Friendly Challenger', description: 'Win 1 classmate Quiz Duel.', target: 1, metricKey: 'duelsWon', rewardXp: 45, rewardCoins: 18 },
  { id: 'ach-chest-3', category: 'Social', rarity: 'rare', emoji: '🎁', title: 'Treasure Hunter', description: 'Open 3 mystery reward chests.', target: 3, metricKey: 'chestsOpened', rewardXp: 50, rewardCoins: 20 },
  { id: 'ach-shop-3', category: 'Social', rarity: 'epic', emoji: '🛒', title: 'Style Collector', description: 'Own 3 cosmetics or frames.', target: 3, metricKey: 'cosmeticsOwned', rewardXp: 60, rewardCoins: 20 },

  // Secret (4 — masked as ??? until unlocked)
  { id: 'ach-sec-photo', category: 'Secret', rarity: 'rare', emoji: '📷', title: 'Face on the Grid', description: 'Upload a custom arcade profile photo.', target: 1, metricKey: 'secretPhoto', rewardXp: 30, rewardCoins: 15, secret: true },
  { id: 'ach-sec-coins', category: 'Secret', rarity: 'rare', emoji: '🪙', title: 'Vault Keeper', description: 'Save up 150 NetWise coins at once.', target: 150, metricKey: 'coins', rewardXp: 50, rewardCoins: 25, secret: true },
  { id: 'ach-sec-night', category: 'Secret', rarity: 'epic', emoji: '🦉', title: 'Night Shift Admin', description: 'Study or train past 9:00 PM local time.', target: 1, metricKey: 'secretLateNight', rewardXp: 45, rewardCoins: 20, secret: true },
  { id: 'ach-sec-boss', category: 'Secret', rarity: 'legendary', emoji: '👹', title: 'Final Boss Vanquisher', description: 'Defeat a Hard Boss Exam.', target: 1, metricKey: 'secretHardBoss', rewardXp: 150, rewardCoins: 60, secret: true },
];

export interface WeeklyEventDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  bonusMultiplier: number;
  targetActivityCount: number;
  rewardCoins: number;
  rewardChest: ChestTier;
  focusModuleId?: string;
}

// G10: Weekly Events (admin-configurable hook merges with defaults)
export const DEFAULT_WEEKLY_EVENTS: ReadonlyArray<WeeklyEventDef> = [
  {
    id: 'evt-cyber-safety',
    title: 'Cyber Safety Week',
    description: '2x XP on Digital Safety lessons & quizzes! Complete 5 activities to claim bonus chest.',
    emoji: '🛡️',
    bonusMultiplier: 2,
    targetActivityCount: 5,
    rewardCoins: 45,
    rewardChest: 'epic',
    focusModuleId: 'mod-6',
  },
  {
    id: 'evt-cable-master',
    title: 'Cable Master Weekend',
    description: 'Extra coins on 2D T568B cabling & topology labs.',
    emoji: '🔌',
    bonusMultiplier: 1.5,
    targetActivityCount: 4,
    rewardCoins: 35,
    rewardChest: 'rare',
    focusModuleId: 'mod-3',
  },
];

export interface SeasonTierDef {
  tier: number;
  xpRequired: number;
  rewardLabel: string;
  coins?: number;
  chest?: ChestTier;
  shopItemId?: string;
  emoji: string;
}

// G10: Free 30-Tier Season Pass Track
export const SEASON_PASS_TIERS: ReadonlyArray<SeasonTierDef> = Array.from({ length: 30 }, (_, i) => {
  const tier = i + 1;
  const xpRequired = tier * 120;
  if (tier === 5) {
    return { tier, xpRequired, rewardLabel: 'Cyan Frame', shopItemId: 'frame-cyan', coins: 20, emoji: '💠' };
  }
  if (tier === 10) {
    return { tier, xpRequired, rewardLabel: 'Rare Chest', chest: 'rare', coins: 25, emoji: '🎁' };
  }
  if (tier === 15) {
    return { tier, xpRequired, rewardLabel: 'Packet Slayer Title', shopItemId: 'title-packet-slayer', coins: 30, emoji: '⚔️' };
  }
  if (tier === 20) {
    return { tier, xpRequired, rewardLabel: 'Epic Chest', chest: 'epic', coins: 40, emoji: '🎁' };
  }
  if (tier === 25) {
    return { tier, xpRequired, rewardLabel: 'Grid Banner', shopItemId: 'banner-cyber', coins: 45, emoji: '🌆' };
  }
  if (tier === 30) {
    return { tier, xpRequired, rewardLabel: 'Legendary Chest + 100 🪙', chest: 'legendary', coins: 100, emoji: '👑' };
  }
  return {
    tier,
    xpRequired,
    rewardLabel: `+${10 + (tier % 3) * 5} 🪙`,
    coins: 10 + (tier % 3) * 5,
    emoji: tier % 2 === 0 ? '🪙' : '⚡',
  };
});

// G11: Editable Companion Mascot ("Pingu" router bot) tips & moods
export const PINGU_TIPS: ReadonlyArray<string> = [
  'Pin order for TIA/EIA-568B: White-Orange, Orange, White-Green, Blue, White-Blue, Green, White-Brown, Brown.',
  'Always check HTTPS + padlock before entering credentials on public DOrSU or café Wi-Fi.',
  'A /26 subnet splits 256 addresses into 4 blocks of 64 — leaving 62 usable host IPs!',
  'Routers connect different networks at Layer 3 (IP), while switches forward frames at Layer 2 (MAC).',
  'Use `ipconfig /all` in Windows CMD to inspect your default gateway and DNS server.',
  'Two consecutive wrong clicks in Practice? Open the Mistake Bank on Home to earn +15 XP!',
  'Keep a Streak Freeze in your backpack so an unexpected brownout never breaks your streak.',
];

// G14: Topic Mastery Tracks derived from real quiz categories
export interface TopicMasteryDef {
  id: string;
  label: string;
  moduleIds: string[];
  emoji: string;
}

export const TOPIC_MASTERY_DEFS: ReadonlyArray<TopicMasteryDef> = [
  { id: 'basics', label: 'Networking Basics', moduleIds: ['mod-1', 'mod-2'], emoji: '🌐' },
  { id: 'devices', label: 'Devices', moduleIds: ['mod-3'], emoji: '🔀' },
  { id: 'cabling', label: 'Cabling', moduleIds: ['mod-3', 'mod-5'], emoji: '🔌' },
  { id: 'ip', label: 'IP Addressing', moduleIds: ['mod-4', 'mod-7'], emoji: '📡' },
  { id: 'safety', label: 'Digital Safety', moduleIds: ['mod-6', 'mod-8'], emoji: '🛡️' },
];

// G9: Sample Weekly Duel Questions (SAMPLE DATA, REPLACE WITH REAL DATA)
export interface DuelQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export const DUEL_QUESTION_BANK: ReadonlyArray<DuelQuestion> = [
  {
    id: 'dq-1',
    prompt: 'Which OSI layer handles logical IP addressing and packet routing?',
    options: ['Data Link (Layer 2)', 'Network (Layer 3)', 'Transport (Layer 4)', 'Physical (Layer 1)'],
    correctIndex: 1,
  },
  {
    id: 'dq-2',
    prompt: 'Which cable connects a PC directly to a Switch port cleanly?',
    options: ['Console Rollover', 'Straight-Through UTP', 'Fiber Single-Mode', 'Coaxial RG-6'],
    correctIndex: 1,
  },
  {
    id: 'dq-3',
    prompt: 'What is the default port used by DNS lookups?',
    options: ['Port 21', 'Port 53', 'Port 80', 'Port 443'],
    correctIndex: 1,
  },
  {
    id: 'dq-4',
    prompt: 'Which security practice protects accounts even if a password leaks?',
    options: ['Two-Factor Authentication (2FA)', 'Public Wi-Fi Auto-Join', 'Plaintext HTTP', 'Disabling Firewalls'],
    correctIndex: 0,
  },
  {
    id: 'dq-5',
    prompt: 'Which Windows CMD tool tests end-to-end reachability using ICMP echo?',
    options: ['mkdir', 'ping', 'dir', 'cls'],
    correctIndex: 1,
  },
];

// G9: Weekly League promotion/demotion zone helper
export function getLeagueForPoints(xp: number): LeagueTier {
  if (xp >= 2800) return 'Diamond';
  if (xp >= 1200) return 'Gold';
  if (xp >= 400) return 'Silver';
  return 'Bronze';
}

export function getWeeklyResetCountdown(): string {
  try {
    const now = new Date();
    const day = now.getDay(); // 0=Sun..6=Sat
    const daysLeft = day === 0 ? 0 : 7 - day;
    const hoursLeft = Math.max(1, 23 - now.getHours());
    return `${daysLeft}d ${hoursLeft}h`;
  } catch {
    return '3d 4h';
  }
}
