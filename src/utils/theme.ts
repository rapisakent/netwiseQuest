export type PaletteId = 'netwise-arcade' | 'cyber-cyan' | 'violet-pulse' | 'midnight-steel';

export interface ColorPaletteDefinition {
  id: PaletteId;
  name: string;
  description: string;
  bg: string;
  side: string;
  panel: string;
  field: string;
  line: string;
  accent: string;
  accentHover: string;
  link: string;
}

export const COLOR_PALETTES: ColorPaletteDefinition[] = [
  {
    id: 'netwise-arcade',
    name: 'NetWise Arcade',
    description: 'Deep arcade obsidian (#0a0818), deep sidebar (#07051a), purple action (#6c4bf0), and neon cyan (#4fd8f0).',
    bg: '#0a0818',
    side: '#07051a',
    panel: '#14102e',
    field: '#0b0922',
    line: '#2f2670',
    accent: '#6c4bf0',
    accentHover: '#7c5df7',
    link: '#4fd8f0',
  },
  {
    id: 'cyber-cyan',
    name: 'Midnight Slate',
    description: 'Deep navy surfaces with crisp indigo lines and standard purple/cyan controls.',
    bg: '#0b0e1e',
    side: '#080a16',
    panel: '#11152c',
    field: '#171d3a',
    line: '#29335c',
    accent: '#6b4bf0',
    accentHover: '#7c5ff5',
    link: '#5ddcf2',
  },
  {
    id: 'violet-pulse',
    name: 'Deep Indigo',
    description: 'Rich dark violet backdrop with low-contrast border lines.',
    bg: '#100c20',
    side: '#0b0817',
    panel: '#16112d',
    field: '#1e173d',
    line: '#332861',
    accent: '#6b4bf0',
    accentHover: '#7c5ff5',
    link: '#5ddcf2',
  },
  {
    id: 'midnight-steel',
    name: 'Charcoal Ink',
    description: 'Neutral dark surface contrast for extended reading sessions.',
    bg: '#0d0d1a',
    side: '#090913',
    panel: '#131325',
    field: '#191930',
    line: '#2b2b4a',
    accent: '#6b4bf0',
    accentHover: '#7c5ff5',
    link: '#5ddcf2',
  },
];

const STORAGE_KEY = 'netwise_color_palette_v2';

export function getStoredPaletteId(): PaletteId {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as PaletteId | null;
    if (saved && COLOR_PALETTES.some((p) => p.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage restriction
  }
  return 'netwise-arcade';
}

export function applyPalette(paletteId: PaletteId): ColorPaletteDefinition {
  const palette = COLOR_PALETTES.find((p) => p.id === paletteId) || COLOR_PALETTES[0];
  const root = document.documentElement;
  root.style.setProperty('--bg', palette.bg);
  root.style.setProperty('--side', palette.side);
  root.style.setProperty('--panel', palette.panel);
  root.style.setProperty('--field', palette.field);
  root.style.setProperty('--line', palette.line);
  root.style.setProperty('--accent', palette.accent);
  root.style.setProperty('--accent-hover', palette.accentHover);
  root.style.setProperty('--link', palette.link);
  root.setAttribute('data-palette', palette.id);

  try {
    localStorage.setItem(STORAGE_KEY, palette.id);
  } catch {
    // ignore
  }
  return palette;
}

const REDUCE_MOTION_KEY = 'netwise_reduce_motion_v1';

export function getReduceMotionPreference(): boolean {
  try {
    const saved = localStorage.getItem(REDUCE_MOTION_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return false;
}

export function applyReduceMotion(enabled: boolean): boolean {
  if (typeof document !== 'undefined') {
    if (enabled) {
      document.documentElement.setAttribute('data-reduce-motion', 'true');
    } else {
      document.documentElement.removeAttribute('data-reduce-motion');
    }
  }
  try {
    localStorage.setItem(REDUCE_MOTION_KEY, enabled ? 'true' : 'false');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('netwise:reduce-motion', { detail: enabled }));
    }
  } catch {
    // ignore
  }
  return enabled;
}
