import { bgMusic } from './bgMusic';

const MUTE_KEY = 'lbaj_muted_v1';
const MUSIC_MUTE_KEY = 'lbaj_bgmusic_muted_v2';
const SFX_VOL_KEY = 'lbaj_sfx_vol_v1';
const MUSIC_VOL_KEY = 'lbaj_bgmusic_vol_v2';
const AUTO_MUTE_KEY = 'lbaj_automute_hidden_v1';

let audioCtx: AudioContext | null = null;
let muted = false;
let musicMuted = false;
let sfxVolume = 0.85;
let musicVolume = 0.38;
let autoMuteHidden = true;
let tabHidden = false;
let activeSoundPack: 'classic' | 'cartoon' | 'retro' | 'minimal' = 'classic';

try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
  const storedMusic = localStorage.getItem(MUSIC_MUTE_KEY);
  musicMuted = storedMusic === '1';
  const storedSfx = parseFloat(localStorage.getItem(SFX_VOL_KEY) || '');
  if (!Number.isNaN(storedSfx)) sfxVolume = Math.max(0, Math.min(1, storedSfx));
  const storedMusVol = parseFloat(localStorage.getItem(MUSIC_VOL_KEY) || '');
  if (!Number.isNaN(storedMusVol)) musicVolume = Math.max(0, Math.min(1, storedMusVol));
  const storedAuto = localStorage.getItem(AUTO_MUTE_KEY);
  if (storedAuto !== null) autoMuteHidden = storedAuto === '1';
} catch {
  muted = false;
  musicMuted = false;
}

if (typeof document !== 'undefined') {
  tabHidden = document.visibilityState === 'hidden';
  document.addEventListener('visibilitychange', () => {
    tabHidden = document.visibilityState === 'hidden';
  });
}

export function getSfxVolume(): number {
  return sfxVolume;
}

export function setSfxVolume(v: number): number {
  sfxVolume = Math.max(0, Math.min(1, v));
  try {
    localStorage.setItem(SFX_VOL_KEY, String(sfxVolume));
  } catch {
    // ignore
  }
  return sfxVolume;
}

export function getMusicVolume(): number {
  return musicVolume;
}

export function setMusicVolume(v: number): number {
  musicVolume = Math.max(0, Math.min(1, v));
  try {
    localStorage.setItem(MUSIC_VOL_KEY, String(musicVolume));
  } catch {
    // ignore
  }
  bgMusic.setVolume(musicVolume);
  return musicVolume;
}

export function getAutoMuteHidden(): boolean {
  return autoMuteHidden;
}

export function setAutoMuteHidden(next: boolean): boolean {
  autoMuteHidden = next;
  try {
    localStorage.setItem(AUTO_MUTE_KEY, next ? '1' : '0');
  } catch {
    // ignore
  }
  bgMusic.setAutoMuteHidden(next);
  return autoMuteHidden;
}

export function setSoundPack(pack: 'classic' | 'cartoon' | 'retro' | 'minimal'): void {
  activeSoundPack = pack;
}

export function getSoundPack(): 'classic' | 'cartoon' | 'retro' | 'minimal' {
  return activeSoundPack;
}

export function isSoundMuted(): boolean {
  return muted;
}

export function toggleSoundMute(): boolean {
  muted = !muted;
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore
  }
  return muted;
}

export function isMusicMuted(): boolean {
  return musicMuted;
}

export function initBackgroundMusic(): void {
  bgMusic.init({
    muted: musicMuted,
    volume: musicVolume,
    autoMuteHidden,
  });
}

export function toggleMusicMute(): boolean {
  musicMuted = !musicMuted;
  try {
    localStorage.setItem(MUSIC_MUTE_KEY, musicMuted ? '1' : '0');
  } catch {
    // Ignore
  }
  bgMusic.setMuted(musicMuted);
  return musicMuted;
}

export function setMusicMuted(next: boolean): boolean {
  musicMuted = next;
  try {
    localStorage.setItem(MUSIC_MUTE_KEY, musicMuted ? '1' : '0');
  } catch {
    // Ignore
  }
  bgMusic.setMuted(musicMuted);
  return musicMuted;
}

export function skipMusicTrack(): void {
  bgMusic.skipTrack();
}

export function setMusicDucked(ducked: boolean): void {
  bgMusic.setDucked(ducked);
}

export function setMusicMode(_next: 'off' | 'chill' | 'urgent'): void {
  // Retained as a no-op; background ambience is now handled by dual-deck MP3 crossfading
}

function getCtx(): AudioContext | null {
  if (muted || (autoMuteHidden && tabHidden) || sfxVolume <= 0.005) return null;
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => undefined);
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const effectiveType: OscillatorType =
    activeSoundPack === 'retro'
      ? 'square'
      : activeSoundPack === 'minimal'
        ? 'sine'
        : type;
  const pitchMult = activeSoundPack === 'cartoon' ? 1.18 : 1;
  const scaledPeak = Math.max(0.0002, gainPeak * sfxVolume * (activeSoundPack === 'minimal' ? 0.68 : 1));
  osc.type = effectiveType;
  osc.frequency.setValueAtTime(freq * pitchMult, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(scaledPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function haptic(pattern: number | number[] = 18): void {
  if (muted || typeof navigator === 'undefined') return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // unsupported
  }
}

let lastFootstepAt = 0;
let lastDrawSoundAt = 0;
let lastProximityAt = 0;
let lastHumAt = 0;

function playNoiseBurst(
  duration: number,
  filterType: BiquadFilterType,
  freq: number,
  gainPeak: number,
  q = 1.2
): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const size = Math.max(128, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * 0.32));
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, now);
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

export const soundFx = {
  turnStart() {
    playTone(523.25, 0.14, 'triangle', 0.09, 0);
    playTone(659.25, 0.2, 'triangle', 0.09, 0.09);
  },
  lock() {
    playTone(392, 0.09, 'sine', 0.07, 0);
    playTone(587.33, 0.12, 'sine', 0.07, 0.05);
    haptic(14);
  },
  tick() {
    playTone(880, 0.05, 'sine', 0.04, 0);
  },
  urgentTick() {
    playTone(1046.5, 0.06, 'triangle', 0.06, 0);
    haptic(22);
  },
  pop() {
    playTone(460, 0.08, 'triangle', 0.07, 0);
  },
  reveal() {
    playTone(392, 0.15, 'triangle', 0.08, 0);
    playTone(493.88, 0.15, 'triangle', 0.08, 0.09);
    playTone(587.33, 0.28, 'triangle', 0.09, 0.18);
    haptic([20, 30, 35]);
  },
  victory() {
    playTone(523.25, 0.16, 'triangle', 0.09, 0);
    playTone(659.25, 0.16, 'triangle', 0.09, 0.1);
    playTone(783.99, 0.18, 'triangle', 0.09, 0.2);
    playTone(1046.5, 0.36, 'triangle', 0.1, 0.32);
    haptic([35, 45, 55]);
  },
  countdownBeep(step: 3 | 2 | 1) {
    const freq = step === 3 ? 440 : step === 2 ? 523.25 : 659.25;
    playTone(freq, 0.22, 'triangle', 0.11, 0);
    playTone(freq * 2, 0.12, 'sine', 0.04, 0);
    haptic(16);
  },
  countdownGo() {
    playTone(523.25, 0.28, 'triangle', 0.1, 0);
    playTone(659.25, 0.28, 'triangle', 0.1, 0.04);
    playTone(783.99, 0.32, 'triangle', 0.11, 0.08);
    playTone(1046.5, 0.45, 'triangle', 0.12, 0.12);
    playTone(1318.5, 0.38, 'sine', 0.05, 0.14);
    haptic([40, 30, 60]);
  },
  glassShatter() {
    const ctx = getCtx();
    if (!ctx) return;
    haptic([70, 30, 45]);
    const shards = [1480, 1890, 2320, 2760, 1120, 3100];
    shards.forEach((f, i) => {
      playTone(f, 0.12 + (i % 3) * 0.06, 'sine', 0.045, i * 0.022);
    });
    playNoiseBurst(0.24, 'highpass', 1800, 0.09);
  },
  hydraulicPress() {
    const ctx = getCtx();
    if (!ctx) return;
    haptic([45, 25, 90]);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 1.15);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.3);
  },
  missionDone(stepIndex = 0) {
    // Evolving pitch as player completes more missions
    const mult = Math.pow(1.06, Math.min(stepIndex, 10));
    playTone(587.33 * mult, 0.12, 'triangle', 0.085, 0);
    playTone(783.99 * mult, 0.16, 'triangle', 0.09, 0.07);
    playTone(1046.5 * mult, 0.28, 'sine', 0.075, 0.15);
    haptic([25, 25, 40]);
  },
  voteStamp(count = 1) {
    const mult = Math.pow(1.055, Math.min(count, 10));
    playTone(190 * mult, 0.08, 'square', 0.04, 0);
    playTone(340 * mult, 0.06, 'triangle', 0.055, 0.02);
    haptic(20);
  },
  pointGain(combo = 1) {
    const mult = Math.pow(1.065, Math.min(combo, 12));
    playTone(440 * mult, 0.11, 'triangle', 0.07, 0);
    playTone(659.25 * mult, 0.18, 'sine', 0.06, 0.06);
    haptic(15);
  },
  sparkSnap() {
    playTone(1320, 0.05, 'triangle', 0.06, 0);
    playNoiseBurst(0.06, 'bandpass', 3200, 0.05, 3);
    haptic(16);
  },
  errorBuzz() {
    playTone(170, 0.12, 'sawtooth', 0.055, 0);
    playTone(145, 0.16, 'sawtooth', 0.05, 0.09);
    haptic([35, 25, 35]);
  },
  stampSlam() {
    playNoiseBurst(0.09, 'lowpass', 620, 0.09);
    playTone(130, 0.14, 'triangle', 0.09, 0);
    haptic([40, 20, 25]);
  },
  coinChime(idx = 0) {
    const mult = Math.pow(1.07, Math.min(idx, 8));
    playTone(987.77 * mult, 0.09, 'sine', 0.055, 0);
    playTone(1318.5 * mult, 0.16, 'triangle', 0.06, 0.05);
  },
  feltDraw() {
    const now = performance.now();
    if (now - lastDrawSoundAt < 110) return;
    lastDrawSoundAt = now;
    playNoiseBurst(0.055, 'bandpass', 1650 + Math.random() * 450, 0.022, 1.8);
  },
  spectreProximity(ratio: number) {
    // ratio 0..1 where 1 is closest to center/snap tick
    const now = performance.now();
    if (now - lastProximityAt < 75) return;
    lastProximityAt = now;
    playTone(320 + ratio * 420, 0.05, 'sine', 0.028, 0);
  },
  footstep(roomName: string) {
    const now = performance.now();
    if (now - lastFootstepAt < 285) return;
    lastFootstepAt = now;
    if (roomName === 'Maintenance' || roomName === 'Réacteur') {
      // Metallic deck tap
      playTone(210 + Math.random() * 40, 0.045, 'triangle', 0.022, 0);
      playNoiseBurst(0.035, 'bandpass', 2400, 0.016, 4);
    } else if (roomName === 'Serre') {
      // Soft grass/foliage rustle
      playNoiseBurst(0.06, 'bandpass', 920 + Math.random() * 200, 0.018, 0.8);
    } else if (roomName === 'Infirmerie' || roomName === 'Navigation' || roomName === 'Communication') {
      // Clean glass/ceramic tile click
      playTone(460 + Math.random() * 55, 0.03, 'sine', 0.014, 0);
    } else {
      // Warm deck thump
      playTone(135 + Math.random() * 20, 0.04, 'sine', 0.018, 0);
    }
  },
  reactorHumTick() {
    const now = performance.now();
    if (now - lastHumAt < 950) return;
    lastHumAt = now;
    playTone(72, 0.55, 'sawtooth', 0.016, 0);
    playTone(108, 0.45, 'triangle', 0.012, 0.05);
  },
  emergencyAlarm() {
    playTone(620, 0.18, 'square', 0.04, 0);
    playTone(465, 0.18, 'square', 0.04, 0.2);
    playTone(620, 0.22, 'square', 0.04, 0.4);
    haptic([55, 35, 55, 35, 80]);
  },
  steamHiss() {
    playNoiseBurst(0.55, 'bandpass', 2400, 0.075, 0.7);
    playNoiseBurst(0.45, 'highpass', 3800, 0.035, 0.5);
  },
  dialClick(step = 5) {
    const pitch = 520 + step * 55;
    playTone(pitch, 0.025, 'triangle', 0.045, 0);
    playNoiseBurst(0.018, 'highpass', 3200, 0.022, 2);
    haptic(8);
  },
  marketBell() {
    playTone(1396.91, 0.55, 'sine', 0.08, 0);
    playTone(2793.83, 0.42, 'triangle', 0.035, 0);
    playTone(1396.91, 0.45, 'sine', 0.06, 0.18);
    haptic([25, 20, 40]);
  },
  heartbeat() {
    playTone(62, 0.11, 'sine', 0.085, 0);
    playTone(54, 0.14, 'sine', 0.065, 0.14);
    haptic([18, 80, 14]);
  },
  roleReveal(isSaboteur: boolean) {
    if (isSaboteur) {
      playTone(146.83, 0.55, 'sawtooth', 0.055, 0.12);
      playTone(155.56, 0.65, 'sawtooth', 0.05, 0.14);
      haptic([55, 45, 95]);
    } else {
      playTone(392, 0.25, 'triangle', 0.07, 0.12);
      playTone(523.25, 0.35, 'triangle', 0.075, 0.22);
      playTone(783.99, 0.45, 'sine', 0.06, 0.34);
      haptic([25, 35, 40]);
    }
  },
  typewriterTick() {
    playTone(740 + Math.random() * 140, 0.018, 'square', 0.016, 0);
  },
  drumroll() {
    for (let i = 0; i < 6; i++) {
      playTone(180 + i * 26, 0.045, 'triangle', 0.03 + i * 0.006, i * 0.055);
    }
  },
  stepTick(ratio = 0.5) {
    playTone(420 + Math.max(0, Math.min(1, ratio)) * 360, 0.022, 'sine', 0.028, 0);
    haptic(6);
  },
  tempCue(ratio: number) {
    const r = Math.max(0, Math.min(1, ratio));
    const now = performance.now();
    if (now - lastProximityAt < 85) return;
    lastProximityAt = now;
    if (r < 0.25) {
      // Icy crystal shimmer
      playTone(1450 + (1 - r) * 520, 0.09, 'sine', 0.03, 0);
      playTone(2180, 0.06, 'sine', 0.015, 0.02);
    } else if (r > 0.72) {
      // Sizzle / rising heat whistle
      playNoiseBurst(0.08, 'highpass', 1800 + r * 2400, 0.028 + (r - 0.72) * 0.08, 1.4);
      playTone(300 + r * 480, 0.05, 'triangle', 0.022, 0);
    } else {
      playTone(360 + r * 320, 0.035, 'sine', 0.022, 0);
    }
    haptic(r > 0.85 || r < 0.15 ? 12 : 6);
  },
  bullseye() {
    playTone(587.33, 0.14, 'triangle', 0.11, 0);
    playTone(880, 0.16, 'triangle', 0.12, 0.08);
    playTone(1174.66, 0.24, 'triangle', 0.12, 0.16);
    playTone(1567.98, 0.42, 'sine', 0.08, 0.24);
    haptic([35, 25, 45, 25, 80]);
  },
  comboReaction() {
    playTone(523.25, 0.12, 'triangle', 0.09, 0);
    playTone(659.25, 0.12, 'triangle', 0.09, 0.06);
    playTone(1046.5, 0.25, 'sine', 0.08, 0.12);
    haptic([30, 20, 45]);
  },
  gameJingle(seed = 0) {
    const base = 330 + (Math.abs(seed) % 5) * 44;
    playTone(base, 0.1, 'triangle', 0.075, 0);
    playTone(base * 1.25, 0.12, 'triangle', 0.075, 0.08);
    playTone(base * 1.5, 0.22, 'sine', 0.08, 0.16);
  },
  coinRegister() {
    playTone(988, 0.09, 'square', 0.04, 0);
    playTone(1319, 0.28, 'triangle', 0.09, 0.07);
    playNoiseBurst(0.08, 'highpass', 3000, 0.04, 2);
  },
  sonarPing(ratio = 0.5) {
    playTone(600 + ratio * 700, 0.18, 'sine', 0.055, 0);
  },
  turnChime() {
    playTone(660, 0.12, 'sine', 0.06, 0);
    playTone(990, 0.18, 'sine', 0.055, 0.09);
    haptic([18, 25, 18]);
  },
  cartoonBoing() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.34);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  },
  applauseWave() {
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        playNoiseBurst(0.09, 'bandpass', 1400 + Math.random() * 1400, 0.035, 1.2);
      }, i * 75);
    }
    haptic([20, 40, 20]);
  },
  slowMoDrop() {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.65);
    g.gain.setValueAtTime(0.07, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  },
  playSynthMelody(notes: number[]) {
    notes.forEach((hz, i) => {
      playTone(hz, 0.22, 'square', 0.04, i * 0.26);
    });
  },
  playStereoPing(pan = 0, freq = 520) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }
    osc.start(now);
    osc.stop(now + 0.48);
  },
  tabSwitch() {
    playTone(540, 0.045, 'sine', 0.03, 0);
    haptic(6);
  },
  testSound() {
    playTone(523.25, 0.09, 'triangle', 0.08, 0);
    playTone(659.25, 0.14, 'triangle', 0.09, 0.07);
    haptic(14);
  },
};

