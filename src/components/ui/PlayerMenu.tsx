import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Home,
  Images,
  LogOut,
  Menu,
  Music,
  Palette,
  Radio,
  SkipForward,
  Sliders,
  Trophy,
  Tv,
  Type,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { THEME_PRESETS } from '../../shared/arcadeConstants';
import type { PlayerPublic, ThemePreset } from '../../shared/types';
import {
  getAutoMuteHidden,
  getMusicVolume,
  getSfxVolume,
  getSoundPack,
  setAutoMuteHidden,
  setMusicVolume,
  setSfxVolume,
  setSoundPack,
  skipMusicTrack,
  soundFx,
} from '../../lib/sound';
import { bgMusic, BG_MUSIC_TRACKS } from '../../lib/bgMusic';
import { loadPrefs, markAchievementsSeen, savePrefs } from '../../lib/preferences';
import { PlayerAvatar } from './PlayerAvatar';
import { PWAInstallButton } from './PWAInstallButton';

interface PlayerMenuProps {
  me?: PlayerPublic;
  roomCode?: string;
  inRoom: boolean;
  isHost: boolean;
  isPlaying: boolean;
  hasSouvenirs: boolean;
  muted: boolean;
  musicMuted: boolean;
  liteMode: boolean;
  onToggleMuted: () => void;
  onToggleMusic: () => void;
  onToggleLiteMode: () => void;
  onOpenSettingsHub: () => void;
  onOpenRules: () => void;
  onOpenScores: () => void;
  onOpenSouvenirs: () => void;
  onEnterTv: () => void;
  onOpenRemote: () => void;
  onReturnLobby: () => void;
  onLeaveRoom: () => void;
  onThemeChange?: (theme: ThemePreset) => void;
}

type PackId = 'classic' | 'cartoon' | 'retro' | 'minimal';

const PACK_OPTIONS: Array<{ id: PackId; label: string }> = [
  { id: 'classic', label: 'Classique' },
  { id: 'cartoon', label: 'Cartoon' },
  { id: 'retro', label: '8-bit' },
  { id: 'minimal', label: 'Doux' },
];

function TogglePill({ active, accent = '#34D399' }: { active: boolean; accent?: string }) {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors"
      style={{
        backgroundColor: active ? `${accent}33` : 'rgba(255,255,255,0.06)',
        borderColor: active ? `${accent}99` : 'rgba(255,255,255,0.14)',
      }}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full transition-transform duration-150 ${
          active ? 'translate-x-[17px]' : 'translate-x-[2px]'
        }`}
        style={{ backgroundColor: active ? accent : '#64748B' }}
      />
    </span>
  );
}

export function PlayerMenu({
  me,
  roomCode,
  inRoom,
  isHost,
  isPlaying,
  hasSouvenirs,
  muted,
  musicMuted,
  liteMode,
  onToggleMuted,
  onToggleMusic,
  onToggleLiteMode,
  onOpenSettingsHub,
  onOpenRules,
  onOpenScores,
  onOpenSouvenirs,
  onEnterTv,
  onOpenRemote,
  onReturnLobby,
  onLeaveRoom,
  onThemeChange,
}: PlayerMenuProps) {
  const [open, setOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [sfxVol, setSfxVol] = useState(() => getSfxVolume());
  const [musVol, setMusVol] = useState(() => getMusicVolume());
  const [trackIndex, setTrackIndex] = useState(() => bgMusic.getSnapshot().trackIndex);
  const [pack, setPack] = useState<PackId>(() => getSoundPack());
  const [autoMute, setAutoMute] = useState(() => getAutoMuteHidden());
  const [largeText, setLargeText] = useState(() => loadPrefs().largeTextMode);
  const [dyslexiaFont, setDyslexiaFont] = useState(() => loadPrefs().dyslexiaFont);
  const [activeTheme, setActiveTheme] = useState<ThemePreset>(() => loadPrefs().themePreset);
  const [hasNewBadge, setHasNewBadge] = useState(() => {
    const p = loadPrefs();
    return p.unlockedAchievements.length > p.lastSeenAchievementCount;
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const confirmTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmLeave(false);
      return;
    }
    const p = loadPrefs();
    setLargeText(p.largeTextMode);
    setDyslexiaFont(p.dyslexiaFont);
    setActiveTheme(p.themePreset);
    setHasNewBadge(p.unlockedAchievements.length > p.lastSeenAchievementCount);

    document.documentElement.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.documentElement.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    const unsub = bgMusic.subscribe((snap) => {
      setTrackIndex(snap.trackIndex);
    });
    return () => {
      unsub();
      if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
    };
  }, []);

  const runAndClose = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  const handleCopyCode = async () => {
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?room=${roomCode}`);
    } catch {
      // ignore
    }
    setCopiedCode(true);
    soundFx.pop();
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleLeaveClick = () => {
    if (!confirmLeave) {
      setConfirmLeave(true);
      if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = window.setTimeout(() => setConfirmLeave(false), 3200);
      return;
    }
    setConfirmLeave(false);
    runAndClose(onLeaveRoom);
  };

  const handleSelectTheme = (id: ThemePreset) => {
    setActiveTheme(id);
    savePrefs({ themePreset: id });
    onThemeChange?.(id);
    soundFx.tabSwitch();
  };

  const handleSelectPack = (nextPack: PackId) => {
    setPack(nextPack);
    setSoundPack(nextPack);
    savePrefs({ soundPack: nextPack === 'retro' || nextPack === 'minimal' ? 'classic' : nextPack });
    soundFx.testSound();
  };

  const toggleLargeText = () => {
    const next = !largeText;
    setLargeText(next);
    savePrefs({ largeTextMode: next });
  };

  const toggleDyslexia = () => {
    const next = !dyslexiaFont;
    setDyslexiaFont(next);
    savePrefs({ dyslexiaFont: next });
  };

  const toggleAutoMute = () => {
    const next = !autoMute;
    setAutoMute(next);
    setAutoMuteHidden(next);
    savePrefs({});
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Ouvrir le menu joueur"
        className={`relative flex items-center gap-2 min-h-[38px] sm:min-h-[40px] rounded-full sm:rounded-xl border px-2 sm:px-2.5 transition-colors ${
          open
            ? 'bg-[#202540] border-[#F5B841]/60 text-white'
            : 'bg-[#171B30]/90 hover:bg-[#202540] border-white/[0.1] text-slate-200'
        }`}
      >
        {me ? (
          <>
            <PlayerAvatar
              avatar={me.avatar}
              photoUrl={me.photoUrl}
              frame={me.avatarFrame}
              photoFilter={me.photoFilter}
              color={me.color}
              name={me.name}
              size="xs"
            />
            <span className="hidden sm:inline max-w-[110px] truncate text-xs font-semibold text-white">
              {me.name}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                open ? 'rotate-180 text-[#F5B841]' : ''
              }`}
            />
          </>
        ) : (
          <>
            <Menu className="w-4 h-4 text-slate-200" />
            <span className="hidden sm:inline text-xs font-semibold text-white">Menu</span>
          </>
        )}
        {hasNewBadge && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#FF6B57] ring-2 ring-[#0E101E]"
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Menu joueur et réglages"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1rem)] max-h-[82dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#15192E]/98 border border-white/[0.1] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl z-50"
          >
            {/* Header identity (when in room) */}
            {me && (
              <div className="flex items-center gap-2.5 px-2 py-2 mb-1 border-b border-white/[0.07]">
                <PlayerAvatar
                  avatar={me.avatar}
                  photoUrl={me.photoUrl}
                  frame={me.avatarFrame}
                  photoFilter={me.photoFilter}
                  color={me.color}
                  name={me.name}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-white truncate">{me.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {isHost ? 'Hôte du salon' : 'Joueur'}
                    {me.score > 0 ? ` · ${me.score} pts` : ''}
                  </p>
                </div>
                {roomCode && (
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-white/[0.09] bg-white/[0.05] hover:bg-white/[0.1] px-2 py-1 text-[11px] font-mono font-bold text-[#F5B841]"
                    title="Copier le lien d’invitation"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-[#34D399]" /> : <Copy className="w-3 h-3" />}
                    {copiedCode ? 'Copié' : roomCode}
                  </button>
                )}
              </div>
            )}

            {/* Section 1: Audio */}
            <div className="py-1 space-y-1">
              <p className="px-2 pt-0.5 text-[11px] font-semibold text-slate-400">Audio</p>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={!muted}
                onClick={onToggleMuted}
                className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-2 text-xs font-medium text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  {muted ? (
                    <VolumeX className="w-4 h-4 text-slate-500" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#34D399]" />
                  )}
                  Bruitages
                </span>
                <TogglePill active={!muted} accent="#34D399" />
              </button>

              {!muted && (
                <div className="px-2 pb-1 flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(sfxVol * 100)}
                    aria-label="Volume des bruitages"
                    onChange={(e) => {
                      const v = Number(e.target.value) / 100;
                      setSfxVol(v);
                      setSfxVolume(v);
                    }}
                    className="flex-1 h-1.5 accent-[#34D399] cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => soundFx.testSound()}
                    className="rounded-md bg-white/[0.07] hover:bg-white/[0.12] px-2 py-0.5 text-[11px] font-semibold text-slate-200"
                  >
                    Test
                  </button>
                </div>
              )}

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={!musicMuted}
                onClick={onToggleMusic}
                className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-2 text-xs font-medium text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Music className={`w-4 h-4 ${musicMuted ? 'text-slate-500' : 'text-[#38BDF8]'}`} />
                  Musique d’ambiance
                </span>
                <TogglePill active={!musicMuted} accent="#38BDF8" />
              </button>

              {!musicMuted && (
                <div className="px-2 pb-1 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(musVol * 100)}
                      aria-label="Volume de la musique"
                      onChange={(e) => {
                        const v = Number(e.target.value) / 100;
                        setMusVol(v);
                        setMusicVolume(v);
                      }}
                      className="flex-1 h-1.5 accent-[#38BDF8] cursor-pointer"
                    />
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums w-8 text-right">
                      {Math.round(musVol * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="truncate">
                      Piste {trackIndex + 1}/{BG_MUSIC_TRACKS.length} · fondu auto
                    </span>
                    <button
                      type="button"
                      onClick={() => skipMusicTrack()}
                      className="inline-flex items-center gap-1 rounded-md bg-white/[0.07] hover:bg-white/[0.12] px-2 py-0.5 font-semibold text-slate-200 transition-colors"
                      title="Passer à l’autre musique avec fondu"
                    >
                      <SkipForward className="w-3 h-3 text-[#38BDF8]" />
                      Suivante
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-4 gap-1 px-2 pt-1">
                {PACK_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectPack(opt.id)}
                    className={`rounded-lg py-1 text-[11px] font-semibold border transition-colors ${
                      pack === opt.id
                        ? 'border-[#34D399]/60 bg-[#34D399]/18 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={autoMute}
                onClick={toggleAutoMute}
                className="w-full min-h-[36px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-2 text-xs text-slate-300 transition-colors"
              >
                <span>Couper si onglet masqué</span>
                <TogglePill active={autoMute} accent="#A78BFA" />
              </button>
            </div>

            {/* Section 2: Affichage & Thème rapide */}
            <div className="py-1.5 mt-1 border-t border-white/[0.07] space-y-1">
              <p className="px-2 pt-0.5 text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                Affichage &amp; thème
              </p>

              <div className="flex items-center gap-1.5 px-2 py-1">
                {THEME_PRESETS.map((t) => {
                  const selected = activeTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectTheme(t.id)}
                      title={t.label}
                      aria-label={`Thème ${t.label}`}
                      aria-pressed={selected}
                      className={`flex-1 h-7 rounded-lg border flex items-center justify-center text-xs transition-transform ${
                        selected
                          ? 'border-white scale-105 ring-1 ring-white/50'
                          : 'border-white/15 opacity-75 hover:opacity-100'
                      }`}
                      style={{ background: `linear-gradient(135deg, ${t.bg}, ${t.accent})` }}
                    >
                      {t.emoji}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={largeText}
                onClick={toggleLargeText}
                className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-2 text-xs font-medium text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Type className={`w-4 h-4 ${largeText ? 'text-[#38BDF8]' : 'text-slate-400'}`} />
                  Mode grand texte (canapé)
                </span>
                <TogglePill active={largeText} accent="#38BDF8" />
              </button>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={dyslexiaFont}
                onClick={toggleDyslexia}
                className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-2 text-xs font-medium text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Type className={`w-4 h-4 ${dyslexiaFont ? 'text-[#A78BFA]' : 'text-slate-400'}`} />
                  Lisibilité renforcée
                </span>
                <TogglePill active={dyslexiaFont} accent="#A78BFA" />
              </button>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={liteMode}
                onClick={onToggleLiteMode}
                className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-2 text-xs font-medium text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <Zap className={`w-4 h-4 ${liteMode ? 'text-[#F5B841]' : 'text-slate-400'}`} />
                  Mode éco batterie
                </span>
                <TogglePill active={liteMode} accent="#F5B841" />
              </button>
            </div>

            {/* Section 3: Salon (if connected) */}
            {inRoom && (
              <div className="py-1.5 mt-1 border-t border-white/[0.07] space-y-0.5">
                <p className="px-2 pt-0.5 pb-0.5 text-[11px] font-semibold text-slate-400">
                  Salon &amp; TV
                </p>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runAndClose(onOpenScores)}
                  className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center gap-2.5 text-xs font-medium text-slate-200"
                >
                  <Trophy className="w-4 h-4 text-[#F5B841]" />
                  Scores &amp; classement
                </button>
                {hasSouvenirs && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runAndClose(onOpenSouvenirs)}
                    className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center gap-2.5 text-xs font-medium text-slate-200"
                  >
                    <Images className="w-4 h-4 text-[#A78BFA]" />
                    Album souvenirs
                  </button>
                )}
                <div className={`grid gap-1.5 pt-0.5 ${isHost ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runAndClose(onEnterTv)}
                    className="min-h-[36px] px-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] flex items-center justify-center gap-1.5 text-xs font-medium text-[#7DD3FC]"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    Écran TV
                  </button>
                  {isHost && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => runAndClose(onOpenRemote)}
                      className="min-h-[36px] px-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] flex items-center justify-center gap-1.5 text-xs font-medium text-[#C4B5FD]"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      Télécommande
                    </button>
                  )}
                </div>
                {isHost && isPlaying && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runAndClose(onReturnLobby)}
                    className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center gap-2.5 text-xs font-medium text-slate-200"
                  >
                    <Home className="w-4 h-4 text-slate-300" />
                    Retour au salon
                  </button>
                )}
              </div>
            )}

            {/* Section 4: Compte, Aide & Application */}
            <div className="py-1.5 mt-1 border-t border-white/[0.07] space-y-0.5">
              <p className="px-2 pt-0.5 pb-0.5 text-[11px] font-semibold text-slate-400">
                Préférences &amp; aide
              </p>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  markAchievementsSeen();
                  setHasNewBadge(false);
                  runAndClose(onOpenSettingsHub);
                }}
                className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center justify-between gap-2 text-xs font-medium text-slate-200"
              >
                <span className="flex items-center gap-2.5">
                  <Sliders className="w-4 h-4 text-[#38BDF8]" />
                  Profil, badges &amp; quiz perso
                </span>
                {hasNewBadge && (
                  <span className="h-2 w-2 rounded-full bg-[#FF6B57]" aria-label="Nouveau badge" />
                )}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAndClose(onOpenRules)}
                className="w-full min-h-[38px] px-2 rounded-xl hover:bg-white/[0.06] flex items-center gap-2.5 text-xs font-medium text-slate-200"
              >
                <BookOpen className="w-4 h-4 text-slate-300" />
                Règles du jeu
              </button>
              <div className="px-1 pt-1">
                <PWAInstallButton compact />
              </div>
            </div>

            {/* Leave Room Action with 2-step confirmation */}
            {inRoom && (
              <div className="pt-1.5 mt-1 border-t border-white/[0.07]">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLeaveClick}
                  className={`w-full min-h-[38px] px-2 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                    confirmLeave
                      ? 'bg-[#E11D48] text-white'
                      : 'hover:bg-[#3A1F2D] text-[#FDA4AF]'
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  {confirmLeave ? 'Cliquer encore pour quitter' : 'Quitter le salon'}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
