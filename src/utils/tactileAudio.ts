/**
 * FIELD MASTER v7 · Synthesized Tactile Instrument Audio (Web Audio API)
 * Zero external asset files. Muted by default; user toggles in the left rail / top bar.
 */

const STORAGE_AUDIO_KEY = 'hvac_field_master_v7_audio';

let audioCtx: AudioContext | null = null;
let enabled = false;
const listeners = new Set<(on: boolean) => void>();

try {
  enabled = localStorage.getItem(STORAGE_AUDIO_KEY) === 'on';
} catch {
  enabled = false;
}

function getContext(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isAudioEnabled(): boolean {
  return enabled;
}

/** A short, user-triggered comparison, not a recording of the photographed plant. */
export function listenPlant(chatter: boolean) {
  const ctx = getContext();
  if (!ctx) return;
  const t = ctx.currentTime;
  const out = ctx.createGain();
  out.connect(ctx.destination);
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(.045, t + .06);
  out.gain.linearRampToValueAtTime(0, t + 2.4);
  const tone = (f: number, offset: number, duration: number, volume: number) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.frequency.value = f;
    amp.gain.setValueAtTime(volume, t + offset);
    amp.gain.exponentialRampToValueAtTime(.0001, t + offset + duration);
    osc.connect(amp).connect(out);
    osc.start(t + offset);
    osc.stop(t + offset + duration);
  };
  for (const f of [50, 100, 150, 301]) tone(f, 0, 5, .9);
  if (chatter) for (let i = 0; i < 8; i++) {
    tone(760, .5 + i * .11, .085, 1);
    tone(1830, .5 + i * .11, .04, .6);
  }
  return () => out.disconnect();
}

export function setAudioEnabled(next: boolean): void {
  enabled = next;
  try {
    localStorage.setItem(STORAGE_AUDIO_KEY, next ? 'on' : 'off');
  } catch {
    // ignore storage errors
  }
  for (const fn of listeners) fn(enabled);
  if (next) {
    playDetent();
  }
}

export function subscribeAudioEnabled(fn: (on: boolean) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Crisp Braun / Teenage Engineering tactile key detent (14ms) */
export function playDetent(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1650, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.014);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.018);
}

/** Subtle rotary range-switch / slider detent (10ms) */
export function playRotaryTick(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2200, now);
  osc.frequency.exponentialRampToValueAtTime(860, now + 0.01);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.014);
}

/** Fluke 87V style 2.4 kHz piezo continuity beep (80ms) */
export function playContinuityBeep(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(2420, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.006);
  gain.gain.setValueAtTime(0.055, now + 0.068);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.092);
}

/** Mechanical lock-in stamp / stage confirmation */
export function playStamp(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(115, now + 0.055);
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

/** Subtle dual-pulse IEC alarm tone for trip / fault injection */
export function playAlarm(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [0, 0.085].forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(idx === 0 ? 880 : 660, now + offset);
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(0.05, now + offset + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.07);
  });
}
