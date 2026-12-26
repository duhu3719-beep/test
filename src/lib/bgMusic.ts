export interface BgMusicTrack {
  src: string;
  title: string;
}

export const BG_MUSIC_TRACKS: readonly BgMusicTrack[] = [
  {
    src: '/assets/aistudio/Conversational_Groove__1__4a6573b4.mp3',
    title: 'Ambiance 1',
  },
  {
    src: '/assets/aistudio/Conversational_Groove_f012adfb.mp3',
    title: 'Ambiance 2',
  },
];

export interface BgMusicSnapshot {
  trackIndex: number;
  trackTitle: string;
  isPlaying: boolean;
  isCrossfading: boolean;
  muted: boolean;
  volume: number;
  ducked: boolean;
}

const CROSSFADE_SECONDS = 4.5;
const CROSSFADE_MS = 4500;
const CONTROL_FADE_MS = 480;
const START_FADE_MS = 1100;
const POLL_INTERVAL_MS = 250;

type Listener = (snapshot: BgMusicSnapshot) => void;

class BackgroundMusicEngine {
  private decks: [HTMLAudioElement | null, HTMLAudioElement | null] = [null, null];
  private activeDeckIdx: 0 | 1 = 0;
  private trackIndex = 0;
  private muted = false;
  private volume = 0.38;
  private autoMuteHidden = true;
  private tabHidden = false;
  private ducked = false;
  private initialized = false;
  private unlocked = false;
  private isPlaying = false;
  private isCrossfading = false;
  private pollTimer: number | null = null;
  private fadeTimers = new Map<number, number>();
  private fadeTokens = new Map<number, number>();
  private listeners = new Set<Listener>();

  init(options?: { muted?: boolean; volume?: number; autoMuteHidden?: boolean }): void {
    if (options?.muted !== undefined) this.muted = options.muted;
    if (options?.volume !== undefined) this.volume = clamp01(options.volume);
    if (options?.autoMuteHidden !== undefined) this.autoMuteHidden = options.autoMuteHidden;

    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    if (this.initialized) {
      this.syncPlaybackState();
      return;
    }

    this.initialized = true;
    this.tabHidden = document.visibilityState === 'hidden';

    const deckA = this.createDeck(0);
    const deckB = this.createDeck(1);
    this.decks = [deckA, deckB];

    deckA.src = BG_MUSIC_TRACKS[this.trackIndex].src;
    deckA.load();
    this.preloadIdleDeck();

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('pointerdown', this.handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', this.handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', this.handleFirstGesture, { capture: true, passive: true });

    this.startPolling();
    this.emit();

    // Attempt immediate start (will succeed only if browser allows autoplay; otherwise waits for gesture)
    if (this.canPlayNow()) {
      this.playActiveWithFade(START_FADE_MS, true);
    }
  }

  private createDeck(deckIdx: 0 | 1): HTMLAudioElement {
    const el = new Audio();
    el.preload = 'auto';
    el.loop = false;
    el.volume = 0;

    el.addEventListener('timeupdate', () => {
      if (deckIdx !== this.activeDeckIdx || this.isCrossfading) return;
      this.maybeTriggerCrossfade(el);
    });

    el.addEventListener('ended', () => {
      if (deckIdx !== this.activeDeckIdx) return;
      if (this.canPlayNow() && !this.isCrossfading) {
        this.crossfadeToNext(2800);
      }
    });

    return el;
  }

  private handleFirstGesture = (): void => {
    this.unlocked = true;
    if (this.canPlayNow()) {
      const active = this.decks[this.activeDeckIdx];
      if (active && active.paused && !this.isCrossfading) {
        this.playActiveWithFade(START_FADE_MS, false);
      }
    }
    this.removeGestureListeners();
  };

  private removeGestureListeners(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', this.handleFirstGesture, { capture: true });
    window.removeEventListener('keydown', this.handleFirstGesture, { capture: true });
    window.removeEventListener('touchstart', this.handleFirstGesture, { capture: true });
  }

  private handleVisibilityChange = (): void => {
    this.tabHidden = document.visibilityState === 'hidden';
    this.syncPlaybackState();
  };

  private startPolling(): void {
    if (this.pollTimer !== null || typeof window === 'undefined') return;
    this.pollTimer = window.setInterval(() => {
      if (this.isCrossfading || !this.canPlayNow()) return;
      const active = this.decks[this.activeDeckIdx];
      if (!active || active.paused) return;
      this.maybeTriggerCrossfade(active);
    }, POLL_INTERVAL_MS);
  }

  private maybeTriggerCrossfade(active: HTMLAudioElement): void {
    const dur = active.duration;
    if (!Number.isFinite(dur) || dur <= CROSSFADE_SECONDS + 2) return;
    const remaining = dur - active.currentTime;
    if (remaining <= CROSSFADE_SECONDS) {
      this.crossfadeToNext(CROSSFADE_MS);
    }
  }

  private getEffectiveVolume(): number {
    if (this.muted || this.ducked || (this.autoMuteHidden && this.tabHidden)) return 0;
    return this.volume;
  }

  private canPlayNow(): boolean {
    if (!this.initialized) return false;
    if (this.muted || this.ducked) return false;
    if (this.autoMuteHidden && this.tabHidden) return false;
    if (this.volume <= 0.005) return false;
    return true;
  }

  private cancelFade(deckIdx: number): void {
    const timer = this.fadeTimers.get(deckIdx);
    if (timer !== undefined) {
      window.clearInterval(timer);
      this.fadeTimers.delete(deckIdx);
    }
    this.fadeTokens.set(deckIdx, (this.fadeTokens.get(deckIdx) || 0) + 1);
  }

  private rampDeckVolume(
    deckIdx: 0 | 1,
    to: number,
    durationMs: number,
    options?: {
      from?: number;
      curve?: 'linear' | 'easeOut' | 'equalIn' | 'equalOut';
      onComplete?: () => void;
    },
  ): void {
    const el = this.decks[deckIdx];
    if (!el) return;

    this.cancelFade(deckIdx);
    const token = this.fadeTokens.get(deckIdx) || 0;
    const startVol = options?.from !== undefined ? clamp01(options.from) : clamp01(el.volume);
    const targetVol = clamp01(to);
    const curve = options?.curve ?? 'linear';

    if (durationMs <= 16 || Math.abs(targetVol - startVol) < 0.002) {
      el.volume = targetVol;
      options?.onComplete?.();
      return;
    }

    el.volume = startVol;
    const startedAt = performance.now();
    const stepMs = 30;

    const timer = window.setInterval(() => {
      if (this.fadeTokens.get(deckIdx) !== token) {
        window.clearInterval(timer);
        return;
      }
      const elapsed = performance.now() - startedAt;
      const t = Math.min(1, elapsed / durationMs);

      let factor = t;
      if (curve === 'easeOut') {
        factor = 1 - Math.pow(1 - t, 2);
      } else if (curve === 'equalIn') {
        factor = Math.sin(t * (Math.PI / 2));
      } else if (curve === 'equalOut') {
        factor = 1 - Math.cos(t * (Math.PI / 2));
      }

      el.volume = clamp01(startVol + (targetVol - startVol) * factor);

      if (t >= 1) {
        window.clearInterval(timer);
        this.fadeTimers.delete(deckIdx);
        el.volume = targetVol;
        options?.onComplete?.();
      }
    }, stepMs);

    this.fadeTimers.set(deckIdx, timer);
  }

  private preloadIdleDeck(): void {
    const idleIdx: 0 | 1 = this.activeDeckIdx === 0 ? 1 : 0;
    const idle = this.decks[idleIdx];
    if (!idle) return;
    const nextTrackIdx = (this.trackIndex + 1) % BG_MUSIC_TRACKS.length;
    const nextSrc = BG_MUSIC_TRACKS[nextTrackIdx].src;
    if (!idle.src.endsWith(nextSrc)) {
      idle.pause();
      idle.currentTime = 0;
      idle.volume = 0;
      idle.src = nextSrc;
      idle.load();
    }
  }

  private playActiveWithFade(durationMs: number, silentOnAutoplayBlock: boolean): void {
    const activeIdx = this.activeDeckIdx;
    const active = this.decks[activeIdx];
    if (!active) return;

    const target = this.getEffectiveVolume();
    if (target <= 0.005) return;

    const startFrom = active.paused ? 0 : active.volume;
    if (active.paused) {
      active.volume = 0;
    }

    active
      .play()
      .then(() => {
        this.unlocked = true;
        this.isPlaying = true;
        this.emit();
        this.rampDeckVolume(activeIdx, this.getEffectiveVolume(), durationMs, {
          from: startFrom,
          curve: 'easeOut',
        });
      })
      .catch(() => {
        if (!silentOnAutoplayBlock && !this.unlocked) {
          // Keep gesture listeners attached so the next click/tap unlocks playback
          window.addEventListener('pointerdown', this.handleFirstGesture, { capture: true, passive: true });
          window.addEventListener('keydown', this.handleFirstGesture, { capture: true, passive: true });
        }
        this.isPlaying = false;
        this.emit();
      });
  }

  private crossfadeToNext(durationMs: number): void {
    if (!this.initialized || this.isCrossfading) return;

    const outIdx = this.activeDeckIdx;
    const inIdx: 0 | 1 = outIdx === 0 ? 1 : 0;
    const outDeck = this.decks[outIdx];
    const inDeck = this.decks[inIdx];
    if (!outDeck || !inDeck) return;

    const nextTrackIdx = (this.trackIndex + 1) % BG_MUSIC_TRACKS.length;
    const nextSrc = BG_MUSIC_TRACKS[nextTrackIdx].src;
    if (!inDeck.src.endsWith(nextSrc)) {
      inDeck.src = nextSrc;
      inDeck.load();
    }

    this.isCrossfading = true;
    inDeck.currentTime = 0;
    inDeck.volume = 0;

    inDeck
      .play()
      .then(() => {
        this.unlocked = true;
        this.trackIndex = nextTrackIdx;
        this.activeDeckIdx = inIdx;
        this.isPlaying = true;
        this.emit();

        const targetVol = this.getEffectiveVolume();
        // Equal-power crossfade so energy stays smooth between tracks
        this.rampDeckVolume(outIdx, 0, durationMs, {
          from: outDeck.volume,
          curve: 'equalOut',
          onComplete: () => {
            outDeck.pause();
            outDeck.currentTime = 0;
            this.isCrossfading = false;
            this.preloadIdleDeck();
            this.emit();
          },
        });

        this.rampDeckVolume(inIdx, targetVol, durationMs, {
          from: 0,
          curve: 'equalIn',
        });
      })
      .catch(() => {
        this.isCrossfading = false;
      });
  }

  private syncPlaybackState(): void {
    if (!this.initialized) return;

    if (this.canPlayNow()) {
      if (this.unlocked) {
        this.playActiveWithFade(CONTROL_FADE_MS, true);
      }
      return;
    }

    // Fade both decks out cleanly and pause them
    let pausedAny = false;
    ([0, 1] as const).forEach((idx) => {
      const deck = this.decks[idx];
      if (!deck) return;
      if (!deck.paused || deck.volume > 0.005) {
        pausedAny = true;
        this.rampDeckVolume(idx, 0, CONTROL_FADE_MS, {
          from: deck.volume,
          curve: 'easeOut',
          onComplete: () => {
            if (!this.canPlayNow()) {
              deck.pause();
              if (idx === this.activeDeckIdx) {
                this.isPlaying = false;
                this.emit();
              }
            }
          },
        });
      }
    });

    if (!pausedAny) {
      this.isPlaying = false;
      this.emit();
    }
  }

  setMuted(nextMuted: boolean): void {
    this.muted = nextMuted;
    if (!nextMuted) {
      this.unlocked = true;
    }
    this.syncPlaybackState();
    this.emit();
  }

  setVolume(nextVol: number): void {
    const clamped = clamp01(nextVol);
    this.volume = clamped;

    if (!this.initialized) {
      this.emit();
      return;
    }

    if (clamped <= 0.005) {
      this.syncPlaybackState();
      this.emit();
      return;
    }

    if (this.canPlayNow()) {
      const active = this.decks[this.activeDeckIdx];
      if (active) {
        if (active.paused) {
          this.playActiveWithFade(CONTROL_FADE_MS, true);
        } else if (!this.isCrossfading) {
          this.cancelFade(this.activeDeckIdx);
          active.volume = clamped;
        }
      }
    }

    this.emit();
  }

  setAutoMuteHidden(enabled: boolean): void {
    this.autoMuteHidden = enabled;
    this.syncPlaybackState();
    this.emit();
  }

  setDucked(nextDucked: boolean): void {
    if (this.ducked === nextDucked) return;
    this.ducked = nextDucked;
    this.syncPlaybackState();
    this.emit();
  }

  skipTrack(): void {
    if (!this.initialized) return;
    this.unlocked = true;

    if (this.muted || this.volume <= 0.005) {
      // Advance track index silently so unmuting starts on the next track
      this.trackIndex = (this.trackIndex + 1) % BG_MUSIC_TRACKS.length;
      const active = this.decks[this.activeDeckIdx];
      if (active) {
        active.pause();
        active.src = BG_MUSIC_TRACKS[this.trackIndex].src;
        active.currentTime = 0;
        active.load();
      }
      this.preloadIdleDeck();
      this.emit();
      return;
    }

    const active = this.decks[this.activeDeckIdx];
    if (!active || active.paused) {
      this.trackIndex = (this.trackIndex + 1) % BG_MUSIC_TRACKS.length;
      if (active) {
        active.src = BG_MUSIC_TRACKS[this.trackIndex].src;
        active.currentTime = 0;
        active.load();
      }
      this.preloadIdleDeck();
      this.playActiveWithFade(900, false);
      this.emit();
      return;
    }

    // Cancel any ongoing fades before jumping cleanly
    if (this.isCrossfading) {
      this.cancelFade(0);
      this.cancelFade(1);
      const idleIdx: 0 | 1 = this.activeDeckIdx === 0 ? 1 : 0;
      const idleDeck = this.decks[idleIdx];
      if (idleDeck) {
        idleDeck.pause();
        idleDeck.currentTime = 0;
        idleDeck.volume = 0;
      }
      this.isCrossfading = false;
    }
    this.crossfadeToNext(1800);
  }

  getSnapshot(): BgMusicSnapshot {
    return {
      trackIndex: this.trackIndex,
      trackTitle: BG_MUSIC_TRACKS[this.trackIndex]?.title || 'Ambiance 1',
      isPlaying: this.isPlaying,
      isCrossfading: this.isCrossfading,
      muted: this.muted,
      volume: this.volume,
      ducked: this.ducked,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export const bgMusic = new BackgroundMusicEngine();
