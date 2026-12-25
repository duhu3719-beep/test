import { useEffect, useState } from 'react';
import {
  Award,
  Download,
  Maximize2,
  Palette,
  Plus,
  ShoppingBag,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  Wifi,
  X,
} from 'lucide-react';
import type {
  ContentPack,
  CustomQuizItem,
  PlaylistId,
  RoomPublicState,
  RoomSettings,
  SeasonalFx,
  SoundPack,
  ThemePreset,
} from '../../shared/types';
import {
  ACHIEVEMENTS_LIST,
  COSMETIC_SHOP_ITEMS,
  EXTRA_CONTENT_PACKS,
  PLAYLISTS,
  SEASONAL_FX_OPTIONS,
  THEME_PRESETS,
} from '../../shared/arcadeConstants';
import { CONTENT_PACKS } from '../../shared/constants';
import {
  getPlayerLevel,
  loadPrefs,
  purchaseCosmetic,
  savePrefs,
  unlockAchievement,
  type LocalProfileStats,
} from '../../lib/preferences';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsHubModalProps {
  room: RoomPublicState | null;
  isHost: boolean;
  onClose: () => void;
  onUpdateSettings?: (patch: Partial<RoomSettings>) => void;
  onApplyPlaylist?: (playlistId: PlaylistId) => void;
  onImportQuizzes?: (items: CustomQuizItem[]) => void;
  onUnbanPlayer?: (playerId: string) => void;
}

type HubTab = 'confort' | 'profil' | 'editeur';

const ALL_PACKS = [...CONTENT_PACKS, ...EXTRA_CONTENT_PACKS];

export function SettingsHubModal({
  room,
  isHost,
  onClose,
  onUpdateSettings,
  onApplyPlaylist,
  onImportQuizzes,
  onUnbanPlayer,
}: SettingsHubModalProps) {
  const [tab, setTab] = useState<HubTab>('confort');
  const [prefs, setPrefs] = useState<LocalProfileStats>(() => loadPrefs());
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [shopMsg, setShopMsg] = useState<string | null>(null);
  const [quizGame, setQuizGame] = useState<CustomQuizItem['gameId']>('thermo-quiz');
  const [quizPrompt, setQuizPrompt] = useState('');
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizHint, setQuizHint] = useState('');
  const [quizPhoto, setQuizPhoto] = useState<string | undefined>(undefined);
  const [editorMsg, setEditorMsg] = useState<string | null>(null);

  useEffect(() => {
    const start = performance.now();
    fetch('/api/ping')
      .then((r) => (r.ok ? r.json() : null))
      .then(() => setPingMs(Math.max(1, Math.round(performance.now() - start))))
      .catch(() => setPingMs(-1));
  }, []);

  const updatePref = (patch: Partial<LocalProfileStats>) => {
    const next = savePrefs(patch);
    setPrefs(next);
  };

  const handleTheme = (preset: ThemePreset) => {
    updatePref({ themePreset: preset });
    unlockAchievement('theme_switch');
    if (isHost && onUpdateSettings) onUpdateSettings({ themePreset: preset });
  };

  const handleSeasonal = (fx: SeasonalFx) => {
    updatePref({ seasonalFx: fx });
    if (isHost && onUpdateSettings) onUpdateSettings({ seasonalFx: fx });
  };

  const handleSoundPack = (soundPack: SoundPack) => {
    updatePref({ soundPack });
    if (isHost && onUpdateSettings) onUpdateSettings({ soundPack });
  };

  const handleBuy = (id: string, cost: number) => {
    const res = purchaseCosmetic(id, cost);
    setPrefs(loadPrefs());
    setShopMsg(res.ok ? 'Équipé !' : res.error || 'Impossible');
    window.setTimeout(() => setShopMsg(null), 2000);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const togglePack = (id: ContentPack) => {
    if (!room || !onUpdateSettings) return;
    const current = room.settings.contentPacks?.length ? room.settings.contentPacks : [room.settings.contentPack];
    if (id === 'all') {
      onUpdateSettings({ contentPack: 'all', contentPacks: ['all'] });
      return;
    }
    const withoutAll = current.filter((p) => p !== 'all');
    const next = withoutAll.includes(id)
      ? withoutAll.filter((p) => p !== id)
      : [...withoutAll, id];
    const finalPacks: ContentPack[] = next.length ? next : ['all'];
    onUpdateSettings({ contentPacks: finalPacks, contentPack: finalPacks[0] });
  };

  const handleAddQuiz = () => {
    if (!quizPrompt.trim() || !quizAnswer.trim()) return;
    const numeric = ['thermo-quiz', 'juste-prix', 'chrono-frise'].includes(quizGame);
    const item: CustomQuizItem = {
      id: `cq_${Date.now().toString(36)}`,
      gameId: quizGame,
      prompt: quizPrompt.trim(),
      answer: numeric ? Number(quizAnswer) || 0 : quizAnswer.trim(),
      hint: quizHint.trim() || undefined,
      photoDataUrl: quizPhoto,
    };
    const existing = room?.settings.customQuizzes ?? [];
    if (onImportQuizzes) onImportQuizzes([...existing, item]);
    unlockAchievement('custom_quiz');
    setQuizPrompt('');
    setQuizAnswer('');
    setQuizHint('');
    setQuizPhoto(undefined);
    setEditorMsg('Question ajoutée !');
    window.setTimeout(() => setEditorMsg(null), 2000);
  };

  const handlePhotoUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setQuizPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const data = JSON.stringify(room?.settings.customQuizzes ?? [], null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'jeux1theodore-questions.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImportJson = (file: File | null) => {
    if (!file || !onImportQuizzes) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          onImportQuizzes(parsed as CustomQuizItem[]);
          setEditorMsg(`${parsed.length} question(s) importée(s)`);
        }
      } catch {
        setEditorMsg('JSON invalide');
      }
      window.setTimeout(() => setEditorMsg(null), 2500);
    };
    reader.readAsText(file);
  };

  const levelInfo = getPlayerLevel(prefs.xp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-2xl max-h-[88vh] flex-col rounded-3xl border border-white/15 bg-[#121629] text-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-sky-400" />
            <h2 className="font-display text-lg font-bold">Centre Réglages &amp; Profil</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-white/10 px-3 pt-2 gap-1 bg-black/20">
          {(
            [
              { id: 'confort', label: 'Confort & Thème', icon: Palette },
              { id: 'profil', label: 'Profil & Boutique', icon: Award },
              { id: 'editeur', label: 'Playlists & Éditeur', icon: Sparkles },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 rounded-t-xl px-3 py-2 text-xs font-bold transition border-b-2 ${
                tab === id
                  ? 'border-sky-400 bg-white/8 text-white'
                  : 'border-transparent text-white/55 hover:text-white/85'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {tab === 'confort' && (
            <>
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                  Thème visuel
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {THEME_PRESETS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleTheme(t.id)}
                      className={`rounded-2xl border p-2.5 text-center transition ${
                        prefs.themePreset === t.id
                          ? 'border-sky-400 bg-white/12'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span
                        className="mx-auto mb-1.5 block h-5 w-10 rounded-full border border-white/25"
                        style={{ background: `linear-gradient(90deg, ${t.bg}, ${t.accent})` }}
                      />
                      <span className="text-[11px] font-bold block truncate">
                        {t.emoji} {t.label}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="grid sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                    Ambiance saisonnière
                  </h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SEASONAL_FX_OPTIONS.map((fx) => (
                      <button
                        key={fx.id}
                        type="button"
                        onClick={() => handleSeasonal(fx.id)}
                        className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                          prefs.seasonalFx === fx.id
                            ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                            : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/10'
                        }`}
                      >
                        {fx.emoji} {fx.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                    Pack de bruitages
                  </h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'classic', label: 'Classique', emoji: '🔔' },
                        { id: 'cartoon', label: 'Cartoon', emoji: '🎺' },
                      ] as const
                    ).map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => handleSoundPack(sp.id)}
                        className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                          prefs.soundPack === sp.id
                            ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                            : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/10'
                        }`}
                      >
                        {sp.emoji} {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                  Accessibilité &amp; ergonomie
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      ['colorblindMode', 'Mode daltonien (symboles & contrastes)'],
                      ['oneHandMode', 'Mode une main (mobile compact)'],
                      ['largeTextMode', 'Police agrandie (confort lecture)'],
                      ['ttsEnabled', 'Lecture vocale des questions (TTS)'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold cursor-pointer hover:bg-white/8"
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(prefs[key])}
                        onChange={(e) => updatePref({ [key]: e.target.checked })}
                        className="h-4 w-4 accent-sky-400"
                      />
                    </label>
                  ))}
                </div>
              </section>

              <section className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center gap-2 text-xs">
                  <Wifi className={`h-4 w-4 ${pingMs && pingMs > 0 ? 'text-emerald-400' : 'text-amber-400'}`} />
                  <span className="font-semibold">
                    Latence serveur :{' '}
                    {pingMs === null ? '…' : pingMs < 0 ? 'hors ligne' : `${pingMs} ms`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-bold hover:bg-white/15"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Plein écran
                  </button>
                  <PWAInstallButton compact />
                </div>
              </section>
            </>
          )}

          {tab === 'profil' && (
            <>
              <section className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-indigo-500/20 to-amber-500/15 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Niveau {levelInfo.level} · {levelInfo.label}
                    </p>
                    <p className="text-xs text-white/75 mt-0.5">
                      {prefs.gamesPlayed} parties · {prefs.wins} victoires · {prefs.perfectHits} coups parfaits
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-400/20 px-3 py-1 text-sm font-black text-amber-200">
                    🪙 {prefs.gold} or
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full rounded-full bg-black/35 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-amber-300 transition-all"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/60">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Boutique cosmétique
                  </h3>
                  {shopMsg && <span className="text-xs font-bold text-emerald-300">{shopMsg}</span>}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COSMETIC_SHOP_ITEMS.map((item) => {
                    const owned = prefs.ownedCosmetics.includes(item.id);
                    const equipped = prefs.equippedCosmetic === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleBuy(item.id, item.cost)}
                        className={`rounded-2xl border p-2.5 text-left transition ${
                          equipped
                            ? 'border-emerald-400 bg-emerald-500/15'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg">{item.emoji}</span>
                          <span
                            className="h-4 w-8 rounded-full border border-white/25"
                            style={{ background: item.preview }}
                          />
                        </div>
                        <p className="mt-1.5 text-xs font-bold truncate">{item.label}</p>
                        <p className="text-[11px] text-amber-200/90">
                          {equipped ? 'Équipé' : owned ? 'Équiper' : `🪙 ${item.cost}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                  Trophées ({prefs.unlockedAchievements.length}/{ACHIEVEMENTS_LIST.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pr-1">
                  {ACHIEVEMENTS_LIST.map((a) => {
                    const ok = prefs.unlockedAchievements.includes(a.id);
                    return (
                      <div
                        key={a.id}
                        className={`rounded-xl border px-2.5 py-2 text-[11px] ${
                          ok
                            ? 'border-amber-400/40 bg-amber-500/12 text-white'
                            : 'border-white/8 bg-white/3 text-white/40'
                        }`}
                      >
                        <p className="font-bold truncate">
                          {ok ? a.emoji : '🔒'} {a.title}
                        </p>
                        <p className="text-[10px] opacity-80 leading-snug">{a.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {tab === 'editeur' && (
            <>
              <section>
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                  Playlists de soirée
                </h3>
                <div className="grid sm:grid-cols-3 gap-2">
                  {PLAYLISTS.map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      disabled={!isHost || !onApplyPlaylist}
                      onClick={() => {
                        onApplyPlaylist?.(pl.id);
                        unlockAchievement('party_host');
                      }}
                      className={`rounded-2xl border p-3 text-left transition disabled:opacity-50 ${
                        room?.settings.activePlaylist === pl.id
                          ? 'border-sky-400 bg-sky-500/20'
                          : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <p className="text-sm font-bold">
                        {pl.emoji} {pl.label}
                      </p>
                      <p className="mt-1 text-[11px] text-white/65 leading-snug">{pl.description}</p>
                    </button>
                  ))}
                </div>
              </section>

              {room && isHost && onUpdateSettings && (
                <>
                  <section>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                      Packs thématiques combinables
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_PACKS.map((p) => {
                        const active = (room.settings.contentPacks ?? [room.settings.contentPack]).includes(p.id);
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => togglePack(p.id)}
                            className={`rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                              active
                                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                                : 'border-white/10 bg-white/5 text-white/75 hover:bg-white/10'
                            }`}
                          >
                            {p.emoji} {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="grid sm:grid-cols-2 gap-2">
                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold">
                      <span>Mode sans chrono</span>
                      <input
                        type="checkbox"
                        checked={Boolean(room.settings.noTimer)}
                        onChange={(e) => onUpdateSettings({ noTimer: e.target.checked })}
                        className="h-4 w-4 accent-sky-400"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold">
                      <span>Filtre strict tout public</span>
                      <input
                        type="checkbox"
                        checked={Boolean(room.settings.strictFamilyFilter)}
                        onChange={(e) => onUpdateSettings({ strictFamilyFilter: e.target.checked })}
                        className="h-4 w-4 accent-sky-400"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold">
                      <span>Zéro doublon de questions</span>
                      <input
                        type="checkbox"
                        checked={Boolean(room.settings.zeroDuplicates)}
                        onChange={(e) => onUpdateSettings({ zeroDuplicates: e.target.checked })}
                        className="h-4 w-4 accent-sky-400"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold">
                      <span>Bonus dernier qui remonte</span>
                      <input
                        type="checkbox"
                        checked={Boolean(room.settings.handicapMode)}
                        onChange={(e) => onUpdateSettings({ handicapMode: e.target.checked })}
                        className="h-4 w-4 accent-sky-400"
                      />
                    </label>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                      <span className="font-semibold block mb-1">
                        Enchaînement auto : {room.settings.autoNextSeconds || 5} s
                      </span>
                      <input
                        type="range"
                        min={2}
                        max={12}
                        value={room.settings.autoNextSeconds || 5}
                        onChange={(e) => onUpdateSettings({ autoNextSeconds: Number(e.target.value) })}
                        className="w-full accent-sky-400"
                      />
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                      <span className="font-semibold block mb-1">
                        Multiplicateur finale : ×{room.settings.finalMultiplier || 2}
                      </span>
                      <input
                        type="range"
                        min={1}
                        max={3}
                        value={room.settings.finalMultiplier || 2}
                        onChange={(e) =>
                          onUpdateSettings({ finalMultiplier: Number(e.target.value) as 1 | 2 | 3 })
                        }
                        className="w-full accent-amber-400"
                      />
                    </div>
                  </section>
                </>
              )}

              <section className="rounded-2xl border border-white/10 bg-white/5 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white/75">
                    Questions perso ({room?.settings.customQuizzes?.length ?? 0})
                  </h3>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2 py-1 text-[11px] font-bold hover:bg-white/15"
                    >
                      <Download className="h-3 w-3" />
                      Export JSON
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2 py-1 text-[11px] font-bold hover:bg-white/15">
                      <Upload className="h-3 w-3" />
                      Import
                      <input
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={(e) => handleImportJson(e.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  <select
                    value={quizGame}
                    onChange={(e) => setQuizGame(e.target.value as CustomQuizItem['gameId'])}
                    className="rounded-xl border border-white/15 bg-black/30 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="thermo-quiz">Thermo-Quiz (°C)</option>
                    <option value="juste-prix">Juste Prix (€)</option>
                    <option value="chrono-frise">Chrono-Frise (année)</option>
                    <option value="ou-carte">C’est où sur la carte</option>
                    <option value="zoom-mystere">Zoom Mystère</option>
                  </select>
                  <input
                    type="text"
                    value={quizAnswer}
                    onChange={(e) => setQuizAnswer(e.target.value)}
                    placeholder="Réponse exacte (ex. 180 ou Paris)"
                    className="rounded-xl border border-white/15 bg-black/30 px-2.5 py-2 text-xs text-white placeholder:text-white/35"
                  />
                  <input
                    type="text"
                    value={quizPrompt}
                    onChange={(e) => setQuizPrompt(e.target.value)}
                    placeholder="Intitulé de la question"
                    className="sm:col-span-2 rounded-xl border border-white/15 bg-black/30 px-2.5 py-2 text-xs text-white placeholder:text-white/35"
                  />
                  <input
                    type="text"
                    value={quizHint}
                    onChange={(e) => setQuizHint(e.target.value)}
                    placeholder="Indice optionnel"
                    className="rounded-xl border border-white/15 bg-black/30 px-2.5 py-2 text-xs text-white placeholder:text-white/35"
                  />
                  <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/25 bg-black/20 px-2.5 py-2 text-[11px] font-semibold text-white/75 hover:border-sky-400">
                    {quizPhoto ? '📷 Photo prête' : '📷 Photo perso (optionnel)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!isHost || !onImportQuizzes || !quizPrompt.trim() || !quizAnswer.trim()}
                    onClick={handleAddQuiz}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3 py-2 text-xs font-black text-slate-950 disabled:opacity-40 hover:bg-sky-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Ajouter au salon
                  </button>
                  {editorMsg && <span className="text-xs font-bold text-emerald-300">{editorMsg}</span>}
                </div>
                {(room?.settings.customQuizzes?.length ?? 0) > 0 && isHost && onImportQuizzes && (
                  <div className="max-h-28 overflow-y-auto space-y-1 pt-1">
                    {room!.settings.customQuizzes.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-black/25 px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="truncate">
                          <strong>{q.gameId}</strong> · {q.prompt} ({q.answer})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onImportQuizzes(room!.settings.customQuizzes.filter((x) => x.id !== q.id))
                          }
                          className="text-rose-300 hover:text-rose-200"
                          aria-label="Supprimer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {room && isHost && room.bannedPlayerIds?.length > 0 && onUnbanPlayer && (
                <section className="rounded-2xl border border-rose-400/25 bg-rose-500/10 p-3">
                  <p className="text-xs font-bold text-rose-200 mb-1.5">
                    Joueurs exclus ({room.bannedPlayerIds.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {room.bannedPlayerIds.map((pid) => (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => onUnbanPlayer(pid)}
                        className="rounded-lg bg-white/10 px-2 py-1 text-[11px] font-bold text-white hover:bg-white/20"
                      >
                        Réautoriser {pid.slice(0, 6)}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
