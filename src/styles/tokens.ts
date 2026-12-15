export type RankTier =
  | 'gold'
  | 'silver'
  | 'bronze'
  | 'elite'
  | 'emerald'
  | 'sapphire'
  | 'mythic';

export const DESIGN_TOKENS = {
  spacing: {
    xs: 8,
    sm: 16,
    md: 24,
    lg: 32,
    xl: 48,
  },
  sizing: {
    inputHeight: 44,
    buttonHeight: 44,
    phoneControlHeight: 48,
    radius: 10,
    controlRadius: 8,
  },
  typography: {
    displayFont: '"Silkscreen", monospace',
    uiFont: '"Plus Jakarta Sans", system-ui, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
  },
  colors: {
    bg: '#0e0c1d',
    side: '#0a0816',
    panel: '#14112a',
    field: '#1a1636',
    line: '#2d2858',
    text: '#f3f1fb',
    muted: '#a8a3c8',
    accent: '#6b4bf0',
    link: '#5ddcf2',
    gold: '#f2c14e',
    silver: '#c8cfe0',
    bronze: '#d08a52',
    danger: '#f06277',
    success: '#39d090',
  },
} as const;

export const RANK_SHOWCASE_DATA: ReadonlyArray<{
  rank: number;
  tier: RankTier;
  place: string;
  title: string;
  accentHex: string;
  howToGet: string;
}> = [
  {
    rank: 1,
    tier: 'gold',
    place: '1ST PLACE',
    title: 'Gold Crown',
    accentHex: '#e8aa1e',
    howToGet: 'Hold Rank #1 on Global or BSIT Section Standings',
  },
  {
    rank: 2,
    tier: 'silver',
    place: '2ND PLACE',
    title: 'Silver Frost',
    accentHex: '#b2c2d8',
    howToGet: 'Hold Rank #2 on Standings',
  },
  {
    rank: 3,
    tier: 'bronze',
    place: '3RD PLACE',
    title: 'Bronze Flame',
    accentHex: '#c07034',
    howToGet: 'Hold Rank #3 on Standings',
  },
  {
    rank: 4,
    tier: 'elite',
    place: 'TOP 10',
    title: 'Elite Vanguard',
    accentHex: '#6c4bf0',
    howToGet: 'Finish Ranks #4 to #10 on Standings',
  },
];
