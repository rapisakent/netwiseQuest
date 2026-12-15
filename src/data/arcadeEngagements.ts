import type { LeaderboardEntry } from '../types';

// ============================================================================
// SAMPLE DATA, REPLACE WITH REAL DATA
// Centralized placeholder leaderboard entries & engagement defs when backend
// standings or optional mini-game progress are not yet populated.
// ============================================================================

export interface SamplePeer {
  id: string;
  displayName: string;
  cohort: string;
  allTimePoints: number;
  weeklyPoints: number;
}

// SAMPLE DATA, REPLACE WITH REAL DATA
export const SAMPLE_LEADERBOARD_PEERS: ReadonlyArray<SamplePeer> = [
  { id: 'sample-ana', displayName: 'Ana Reyes', cohort: 'BSIT-3A', allTimePoints: 1240, weeklyPoints: 260 },
  { id: 'sample-mark', displayName: 'Mark Lim', cohort: 'BSIT-3A', allTimePoints: 980, weeklyPoints: 210 },
  { id: 'sample-jo', displayName: 'Jo Santos', cohort: 'BSIT-3A', allTimePoints: 760, weeklyPoints: 150 },
  { id: 'sample-kyle', displayName: 'Kyle Cruz', cohort: 'BSIT-3A', allTimePoints: 540, weeklyPoints: 120 },
  { id: 'sample-lea', displayName: 'Lea Tan', cohort: 'BSIT-3A', allTimePoints: 410, weeklyPoints: 90 },
  { id: 'sample-paolo', displayName: 'Paolo Diaz', cohort: 'BSIT-3A', allTimePoints: 300, weeklyPoints: 60 },
];

export interface PracticeMiniGameDef {
  id: 'subnet-sprint' | 'cable-color-match' | 'port-number-rush';
  emoji: string;
  title: string;
  description: string;
  xpReward: number;
  question: string;
  options: string[];
  correctIndex: number;
}

// SAMPLE DATA, REPLACE WITH REAL DATA (simulated mini-games until graded API endpoints added)
export const PRACTICE_ARCADE_GAMES: ReadonlyArray<PracticeMiniGameDef> = [
  {
    id: 'subnet-sprint',
    emoji: '⚡',
    title: 'Subnet Sprint',
    description: 'Calculate usable host addresses from a CIDR prefix before the clock runs out.',
    xpReward: 20,
    question: 'How many usable host IPv4 addresses are in a /26 subnet?',
    options: ['62 hosts', '30 hosts', '126 hosts', '64 hosts'],
    correctIndex: 0,
  },
  {
    id: 'cable-color-match',
    emoji: '🎨',
    title: 'Cable Color Match',
    description: 'Lock in the exact TIA/EIA-568B straight-through Ethernet pinout order.',
    xpReward: 25,
    question: 'Which wire pair starts Pins 1 & 2 in TIA/EIA-568B?',
    options: [
      'Green-White / Green',
      'Orange-White / Orange',
      'Blue-White / Blue',
      'Brown-White / Brown',
    ],
    correctIndex: 1,
  },
  {
    id: 'port-number-rush',
    emoji: '🔢',
    title: 'Port Number Rush',
    description: 'Match core TCP/UDP network protocols to their well-known port numbers.',
    xpReward: 15,
    question: 'Which port does HTTPS use by default for encrypted web traffic?',
    options: ['Port 22', 'Port 80', 'Port 443', 'Port 53'],
    correctIndex: 2,
  },
];

export interface DailyQuestDef {
  id: 'daily-lesson' | 'daily-quiz';
  emoji: string;
  label: string;
  xpReward: number;
}

export const DAILY_QUEST_DEFS: ReadonlyArray<DailyQuestDef> = [
  { id: 'daily-lesson', emoji: '📖', label: 'Finish 1 lesson', xpReward: 30 },
  { id: 'daily-quiz', emoji: '📋', label: 'Pass 1 quiz', xpReward: 50 },
];

export function getRankEmoji(level: number): string {
  const map: Record<number, string> = {
    1: '📦',
    2: '🔌',
    3: '🔀',
    4: '🔁',
    5: '📡',
    6: '🛡️',
    7: '🌐',
    8: '⚙️',
    9: '🔒',
    10: '👑',
  };
  return map[level] || '📦';
}

export function getHoursUntilManilaMidnight(): number {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const hr = Number(parts.find((p) => p.type === 'hour')?.value || 0);
    return Math.max(1, 24 - hr);
  } catch {
    return 14;
  }
}

export function buildSampleFallbackEntries(
  scope: 'global' | 'cohort' | 'module' | 'weekly',
  existing: LeaderboardEntry[]
): LeaderboardEntry[] {
  if (existing.length >= 3) return existing;
  const existingIds = new Set(existing.map((e) => e.displayName.toLowerCase()));
  const extras: LeaderboardEntry[] = SAMPLE_LEADERBOARD_PEERS.filter(
    (p) => !existingIds.has(p.displayName.toLowerCase())
  ).map((p, idx) => {
    const pts = scope === 'weekly' ? p.weeklyPoints : p.allTimePoints;
    const rankTitle =
      p.allTimePoints >= 1600
        ? 'Switcher'
        : p.allTimePoints >= 800
          ? 'Node'
          : p.allTimePoints >= 300
            ? 'Cable Rookie'
            : 'Packet';
    const rankLevel =
      p.allTimePoints >= 1600 ? 4 : p.allTimePoints >= 800 ? 3 : p.allTimePoints >= 300 ? 2 : 1;
    return {
      id: p.id,
      displayName: p.displayName,
      program: 'BSIT',
      yearLevel: '3rd Year',
      cohort: p.cohort,
      totalPoints: p.allTimePoints,
      scopedPoints: pts,
      rank: idx + 1,
      xpRankTitle: rankTitle,
      xpRankLevel: rankLevel,
      badgesCount: rankLevel,
      badges: [],
      rankAchievement: rankTitle,
      modulesCompleted: Math.max(0, rankLevel - 1),
      isCurrentUser: false,
    };
  });
  return [...existing, ...extras];
}

export interface EngagementStorageState {
  bonusXp: number;
  dailyDate: string;
  completedQuests: string[];
  completedMiniGames: string[];
}

export function loadEngagementState(userId?: string): EngagementStorageState {
  const empty: EngagementStorageState = {
    bonusXp: 0,
    dailyDate: '',
    completedQuests: [],
    completedMiniGames: [],
  };
  try {
    if (typeof window === 'undefined' || !window.localStorage) return empty;
    const raw = window.localStorage.getItem(`netwise_arcade_engage_${userId || 'default'}`);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<EngagementStorageState>;
    return {
      bonusXp: typeof parsed.bonusXp === 'number' && parsed.bonusXp >= 0 ? parsed.bonusXp : 0,
      dailyDate: typeof parsed.dailyDate === 'string' ? parsed.dailyDate : '',
      completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
      completedMiniGames: Array.isArray(parsed.completedMiniGames) ? parsed.completedMiniGames : [],
    };
  } catch {
    return empty;
  }
}

export function saveEngagementState(state: EngagementStorageState, userId?: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      `netwise_arcade_engage_${userId || 'default'}`,
      JSON.stringify(state)
    );
  } catch {
    // ignore storage limits
  }
}
