// ============================================================================
// SOUND MODULE (G12)
// Pure Web Audio API 8-bit sound synthesizer — zero external audio files.
// OFF by default, persisted safely in localStorage, never autoplays loudly.
// ============================================================================

const SOUND_STORAGE_KEY = 'netwise_arcade_sound_v1';

export type SoundEffectType =
  | 'click'
  | 'correct'
  | 'wrong'
  | 'coin'
  | 'chest'
  | 'levelup'
  | 'badge';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function loadSoundEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage limits
  }
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  gainPeak = 0.045
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playGameSound(effect: SoundEffectType, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (effect) {
      case 'click':
        playTone(ctx, 520, 0, 0.045, 'square', 0.03);
        break;
      case 'correct':
        playTone(ctx, 523.25, 0, 0.08, 'square', 0.04);
        playTone(ctx, 659.25, 0.07, 0.09, 'square', 0.04);
        playTone(ctx, 783.99, 0.15, 0.14, 'square', 0.045);
        break;
      case 'wrong':
        playTone(ctx, 240, 0, 0.12, 'sawtooth', 0.04);
        playTone(ctx, 170, 0.11, 0.16, 'sawtooth', 0.04);
        break;
      case 'coin':
        playTone(ctx, 987.77, 0, 0.06, 'square', 0.04);
        playTone(ctx, 1318.51, 0.06, 0.16, 'square', 0.045);
        break;
      case 'chest':
        playTone(ctx, 440, 0, 0.08, 'triangle', 0.05);
        playTone(ctx, 554.37, 0.08, 0.08, 'triangle', 0.05);
        playTone(ctx, 659.25, 0.16, 0.08, 'triangle', 0.05);
        playTone(ctx, 880, 0.24, 0.22, 'square', 0.05);
        break;
      case 'levelup':
        playTone(ctx, 523.25, 0, 0.09, 'square', 0.05);
        playTone(ctx, 659.25, 0.09, 0.09, 'square', 0.05);
        playTone(ctx, 783.99, 0.18, 0.09, 'square', 0.05);
        playTone(ctx, 1046.5, 0.27, 0.28, 'square', 0.055);
        break;
      case 'badge':
        playTone(ctx, 659.25, 0, 0.08, 'triangle', 0.045);
        playTone(ctx, 880, 0.08, 0.08, 'triangle', 0.045);
        playTone(ctx, 1174.66, 0.16, 0.2, 'square', 0.045);
        break;
    }
  } catch {
    // ignore Web Audio playback errors on restricted contexts
  }
}
