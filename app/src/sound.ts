// Zero-dependency 16-bit retro Web Audio synthesizer (Stardew / GBA inspired)

const STORAGE_KEY = "keitasu_rpg_sfx_muted";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  return ctx;
}

export function isSfxMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSfxMuted(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
  } catch {
    /* ignore */
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "triangle",
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number,
) {
  if (isSfxMuted()) return;
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Crisp wooden parchment click for tabs and menu switches */
export function playTabClick(): void {
  playTone(520, 0.055, "triangle", 0.06, 0, 380);
}

/** Pleasant retro coin sparkle for equipping cosmetics or simulator toggles */
export function playCoinTick(): void {
  playTone(880, 0.07, "triangle", 0.06, 0);
  playTone(1318.5, 0.11, "triangle", 0.055, 0.055);
}

/** Sword lunge swoosh + impact thud when Hero strikes the Boss */
export function playSlashHit(): void {
  // Quick rising blade swoosh
  playTone(320, 0.11, "sawtooth", 0.045, 0, 920);
  // Impact punch on contact (200ms after lunge starts)
  playTone(170, 0.16, "square", 0.07, 0.19, 55);
  playTone(620, 0.09, "triangle", 0.05, 0.2, 240);
}

/** Warm 4-note Stardew-style arpeggio when unlocking gear, auras, or titles */
export function playUnlockFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((n, i) => {
    playTone(n, 0.18, "triangle", 0.075, i * 0.085);
  });
}

/** Soft parchment page-flip chime when opening or browsing the Chronicle Book */
export function playPageTurn(): void {
  playTone(340, 0.06, "triangle", 0.055, 0, 520);
  playTone(620, 0.08, "triangle", 0.045, 0.045, 760);
}

/** Triumphant 5-note RPG level-up / tier promotion chime */
export function playLevelUp(): void {
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5]; // C5 E5 G5 B5 C6
  notes.forEach((n, i) => {
    playTone(n, i === notes.length - 1 ? 0.34 : 0.14, "triangle", 0.08, i * 0.09);
  });
}
