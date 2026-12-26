import { memo, useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Camera,
  Check,
  Copy,
  Crown,
  Dices,
  Gamepad2,
  HelpCircle,
  MessageSquare,
  Play,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Share2,
  Star,
  Trash2,
  Trophy,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { loadPrefs, toggleFavoriteGame } from '../lib/preferences';
import { soundFx } from '../lib/sound';
import {
  CONTENT_PACKS,
  GAME_CATALOG,
  PLAYER_AVATARS,
  PLAYER_COLORS,
  QUICK_CHAT_CHIPS,
  ROULETTE_COVER_IMAGE,
} from '../shared/constants';
import { LOUP_OPTIONAL_ROLES, LOUP_ROLES_META } from '../shared/loupGarouConstants';
import type {
  AvatarFrame,
  ChatBubbleEvent,
  GameId,
  PhotoFilter,
  PlaylistId,
  RoomPublicState,
  RoomSettings,
  TeamId,
} from '../shared/types';
import { PlayerAvatar } from './ui/PlayerAvatar';
import { AvatarFramePicker, PhotoAvatarPicker } from './ui/PhotoAvatarPicker';
import { FreeNumberControl } from './ui/FreeNumberControl';
import { QrCodeModal } from './ui/QrCodeModal';
import { GameActionDock } from './ui/GameActionDock';

interface LobbyScreenProps {
  room: RoomPublicState;
  chatBubbles: Record<string, ChatBubbleEvent>;
  onSendChat: (text: string) => Promise<string | null>;
  onEnterTv: () => void;
  onStartTournament: (totalStages: number, mode: 'random' | 'ordered') => Promise<string | null>;
  onUpdateSettings: (patch: Partial<RoomSettings>) => void;
  onUpdateProfile: (patch: {
    avatar?: string;
    photoUrl?: string | null;
    avatarFrame?: AvatarFrame;
    photoFilter?: PhotoFilter;
    color?: string;
  }) => Promise<string | null>;
  onAddCustom: (
    type: 'faux-word' | 'spectre-scale' | 'bourse-theme' | 'qui-prompt' | 'choc-word',
    a: string,
    b?: string
  ) => Promise<string | null>;
  onRemoveCustom: (
    type: 'faux-word' | 'spectre-scale' | 'bourse-theme' | 'qui-prompt' | 'choc-word',
    idOrIndex: string | number
  ) => void;
  onStartGame: (gameId: GameId) => Promise<string | null>;
  onStartRoulette: () => Promise<string | null>;
  onResetScores: () => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onOpenStationZero?: () => void;
  onSetTeam?: (playerId: string, team: TeamId) => void;
  onBalanceTeams?: () => void;
  onOpenSouvenirs?: () => void;
  onTransferHost?: (targetId: string) => void;
  onKickPlayer?: (targetId: string) => void;
  onApplyPlaylist?: (playlistId: PlaylistId) => void;
  onOpenRemote?: () => void;
  onOpenRulesForGame?: (gameId: GameId) => void;
}

export const LobbyScreen = memo(function LobbyScreen({
  room,
  chatBubbles,
  onSendChat,
  onStartTournament,
  onUpdateSettings,
  onUpdateProfile,
  onAddCustom,
  onRemoveCustom,
  onStartGame,
  onStartRoulette,
  onResetScores,
  onAddBot,
  onRemoveBot,
  onOpenStationZero,
  onSetTeam,
  onBalanceTeams,
  onTransferHost,
  onKickPlayer,
  onOpenRulesForGame,
}: LobbyScreenProps) {
  const isHost = room.hostId === room.myPlayerId;
  const me = room.players.find((p) => p.id === room.myPlayerId);
  const selectedGameId = room.settings.selectedGame;
  const selectedMeta = GAME_CATALOG.find((g) => g.id === selectedGameId) || GAME_CATALOG[0];
  const connectedCount = room.players.filter((p) => p.connected).length;
  const canStart = connectedCount >= selectedMeta.minPlayers;
  const activePack = CONTENT_PACKS.find((p) => p.id === room.settings.contentPack) || CONTENT_PACKS[0];

  const excludedSet = new Set(room.settings.rouletteExcludedGames);
  const eligibleRouletteGames = GAME_CATALOG.filter(
    (g) => connectedCount >= g.minPlayers && !excludedSet.has(g.id)
  );
  const canSpinRoulette = eligibleRouletteGames.length > 0;

  const [tab, setTab] = useState<'salon' | 'jeux'>('salon');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => loadPrefs().favorites);
  const [recentGames] = useState<string[]>(() => loadPrefs().recentGames);
  const [copied, setCopied] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [customA, setCustomA] = useState('');
  const [customB, setCustomB] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [gridHasSelection, setGridHasSelection] = useState(false);
  const [hoveredGameId, setHoveredGameId] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPlayersModal, setShowPlayersModal] = useState(false);
  const [showRouletteConfig, setShowRouletteConfig] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [chatText, setChatText] = useState('');
  const [tournamentStages, setTournamentStages] = useState(3);
  const [tournamentMode, setTournamentMode] = useState<'random' | 'ordered'>('random');
  const [startingTournament, setStartingTournament] = useState(false);

  const inviteUrl = `${window.location.origin}/?room=${room.code}`;
  const hasAnyScore = room.players.some((p) => p.score > 0 || p.gold > 0);
  const activeBubbleCount = Object.keys(chatBubbles).length;

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return GAME_CATALOG;
    return GAME_CATALOG.filter(
      (g) => g.title.toLowerCase().includes(q) || g.subtitle.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const showStationZeroInGrid = useMemo(() => {
    if (!onOpenStationZero) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return 'station zero station zéro déduction spatiale'.includes(q);
  }, [onOpenStationZero, searchQuery]);

  const handleToggleFav = (id: string) => {
    setFavorites(toggleFavoriteGame(id));
    soundFx.pop();
  };

  const switchTab = (next: 'salon' | 'jeux') => {
    if (next === tab) return;
    setTab(next);
    if (next === 'jeux') {
      setGridHasSelection(false);
      setHoveredGameId(null);
    }
    soundFx.tabSwitch();
  };

  const quickSettingsSummary = useMemo(() => {
    const parts = [activePack.label];
    if (room.settings.autoNextRound) parts.push('Auto');
    if (room.settings.speedrun) parts.push('Speed ÷2');
    if (room.settings.teamMode) parts.push('Équipes');
    if (room.settings.doubleFinalRound) parts.push('Final ×2');
    return parts.join(' · ');
  }, [
    activePack.label,
    room.settings.autoNextRound,
    room.settings.speedrun,
    room.settings.teamMode,
    room.settings.doubleFinalRound,
  ]);

  useEffect(() => {
    if (!showProfileModal && !showSettingsModal && !showPlayersModal) return;
    document.documentElement.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowProfileModal(false);
        setShowSettingsModal(false);
        setShowPlayersModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [showProfileModal, showSettingsModal, showPlayersModal]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = inviteUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShareInvite = () => {
    if (navigator.share) {
      navigator
        .share({ title: 'JEUX1THEODORE', text: `Rejoins mon salon ${room.code} !`, url: inviteUrl })
        .catch(() => {});
    } else {
      handleCopyInvite();
    }
  };

  const handleStart = async () => {
    setStartError(null);
    setStarting(true);
    const err = await onStartGame(selectedGameId);
    setStarting(false);
    if (err) setStartError(err);
  };

  const handleRoulette = async () => {
    setStartError(null);
    setSpinning(true);
    const err = await onStartRoulette();
    setSpinning(false);
    if (err) setStartError(err);
  };

  const handleLaunchTournament = async () => {
    setStartError(null);
    setStartingTournament(true);
    const err = await onStartTournament(tournamentStages, tournamentMode);
    setStartingTournament(false);
    if (err) setStartError(err);
    else setShowSettingsModal(false);
  };

  const handleSendChatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = chatText.trim();
    if (!clean) return;
    setChatText('');
    await onSendChat(clean);
  };

  const toggleExcluded = (id: GameId) => {
    if (!isHost) return;
    const next = excludedSet.has(id)
      ? room.settings.rouletteExcludedGames.filter((g) => g !== id)
      : [...room.settings.rouletteExcludedGames, id];
    onUpdateSettings({ rouletteExcludedGames: next });
  };

  const supportsCustom =
    selectedGameId === 'faux-artiste' ||
    selectedGameId === 'spectre' ||
    selectedGameId === 'mega-bourse' ||
    selectedGameId === 'qui-de-nous' ||
    selectedGameId === 'choc-des-mots';

  const handleAddCustom = async (e: FormEvent) => {
    e.preventDefault();
    setCustomError(null);
    const type =
      selectedGameId === 'faux-artiste'
        ? 'faux-word'
        : selectedGameId === 'spectre'
          ? 'spectre-scale'
          : selectedGameId === 'mega-bourse'
            ? 'bourse-theme'
            : selectedGameId === 'qui-de-nous'
              ? 'qui-prompt'
              : 'choc-word';
    const err = await onAddCustom(type, customA, customB);
    if (err) {
      setCustomError(err);
    } else {
      setCustomA('');
      setCustomB('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 sm:pt-5 ${
        tab === 'jeux' && isHost && gridHasSelection ? 'pb-[calc(5.5rem+env(safe-area-inset-bottom))]' : 'pb-[calc(1.75rem+env(safe-area-inset-bottom))]'
      } space-y-5`}
    >
      {/* Top Row: Calm Room Code + Share Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <button
            type="button"
            onClick={handleCopyInvite}
            title="Copier le lien d’invitation"
            className="font-mono text-2xl sm:text-3xl font-extrabold tracking-[0.2em] text-white hover:text-[#F5B841] transition-colors select-all"
          >
            {room.code}
          </button>
          <span className="text-xs sm:text-sm text-slate-400 tabular-nums">
            {connectedCount}/{room.players.length} joueur{room.players.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyInvite}
            aria-label="Copier le lien"
            className="min-h-[38px] px-3 rounded-xl bg-[#171B30] hover:bg-[#202540] border border-white/[0.08] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#34D399]" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copied ? 'Copié' : 'Copier'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            aria-label="Afficher le QR Code"
            title="QR Code"
            className="min-h-[38px] min-w-[38px] rounded-xl bg-[#171B30] hover:bg-[#202540] border border-white/[0.08] text-[#F5B841] inline-flex items-center justify-center"
          >
            <QrCode className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleShareInvite}
            aria-label="Partager"
            title="Partager"
            className="min-h-[38px] min-w-[38px] rounded-xl bg-[#171B30] hover:bg-[#202540] border border-white/[0.08] text-[#34D399] inline-flex items-center justify-center"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Simple 2-Tab Segmented Switcher */}
      <div
        role="tablist"
        aria-label="Navigation du salon"
        className="grid grid-cols-2 p-1 rounded-2xl bg-[#13172B] border border-white/[0.07] max-w-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'salon'}
          onClick={() => switchTab('salon')}
          className={`min-h-[40px] rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            tab === 'salon' ? 'bg-[#202646] text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Salon
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'jeux'}
          onClick={() => switchTab('jeux')}
          className={`min-h-[40px] rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            tab === 'jeux' ? 'bg-[#202646] text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          Jeux
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {GAME_CATALOG.length + (onOpenStationZero ? 1 : 0)}
          </span>
        </button>
      </div>

      {/* ============================================================
          TAB 1: SALON (SIMPLE, AIRY, ZERO CLUTTER)
          ============================================================ */}
      {tab === 'salon' && (
        <div className="space-y-5">
          {/* Selected Game Hero Card */}
          <section className="relative rounded-3xl overflow-hidden border border-white/[0.1] bg-[#14182D] shadow-xl">
            <div className="absolute inset-0" aria-hidden="true">
              {!imgErrors[selectedMeta.id] && (
                <img
                  src={selectedMeta.coverImage}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setImgErrors((prev) => ({ ...prev, [selectedMeta.id]: true }))}
                  className="w-full h-full object-cover opacity-40"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0C1022]/96 via-[#0C1022]/85 to-[#0C1022]/55" />
            </div>

            <div className="relative z-10 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div className="space-y-1.5 max-w-xl">
                <p className="text-xs font-medium text-slate-300 tabular-nums">
                  Jeu sélectionné · {selectedMeta.players} · {selectedMeta.duration}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  {selectedMeta.title}
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed line-clamp-2">
                  {selectedMeta.subtitle}
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-2 shrink-0 w-full sm:w-auto">
                {isHost ? (
                  <button
                    type="button"
                    onClick={handleStart}
                    disabled={!canStart || starting}
                    className="w-full sm:w-auto min-h-[50px] px-7 rounded-2xl bg-[#FF6B57] hover:bg-[#FF8270] disabled:opacity-45 text-[#0E101E] text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B57]/25 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {starting
                      ? 'Lancement…'
                      : !canStart
                        ? `Min ${selectedMeta.minPlayers} joueurs`
                        : 'Lancer la partie'}
                  </button>
                ) : (
                  <p className="text-sm font-medium text-slate-300 sm:text-right">
                    En attente de l’hôte pour lancer…
                  </p>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => switchTab('jeux')}
                    className="flex-1 sm:flex-none min-h-[38px] px-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Gamepad2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                    Changer de jeu
                  </button>
                  {isHost && room.lastGameId && room.lastGameId !== selectedGameId && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ selectedGame: room.lastGameId! })}
                      className="min-h-[38px] px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Dernier jeu
                    </button>
                  )}
                  {isHost && (
                    <button
                      type="button"
                      disabled={!canSpinRoulette || spinning}
                      onClick={handleRoulette}
                      className="min-h-[38px] px-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] disabled:opacity-40 text-xs font-semibold text-[#F5B841] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Dices className={`w-3.5 h-3.5 ${spinning ? 'animate-spin' : ''}`} />
                      Aléatoire
                    </button>
                  )}
                </div>
              </div>
            </div>

            {startError && (
              <p role="alert" className="relative z-10 px-5 sm:px-7 pb-4 text-xs sm:text-sm font-medium text-[#FDA4AF]">
                {startError}
              </p>
            )}
          </section>

          {/* Clean Players Section */}
          <section className="rounded-3xl bg-[#15192E]/90 border border-white/[0.07] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-white">
                Joueurs{' '}
                <span className="font-mono text-sm font-medium text-slate-400 tabular-nums">
                  {room.players.length}/12
                </span>
              </h2>
              <div className="flex items-center gap-1.5">
                {isHost && room.players.length < 12 && (
                  <button
                    type="button"
                    onClick={onAddBot}
                    className="min-h-[36px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] text-xs font-semibold text-[#7DD3FC] inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    + Bot
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowPlayersModal(true)}
                  className="relative min-h-[36px] px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-slate-300" />
                  Chat &amp; gestion
                  {activeBubbleCount > 0 && (
                    <span className="font-mono text-[10px] text-[#FF8270] tabular-nums">
                      ({activeBubbleCount})
                    </span>
                  )}
                </button>
              </div>
            </div>

            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {room.players.map((p) => {
                const isMe = p.id === room.myPlayerId;
                const bubble = chatBubbles[p.id];
                return (
                  <li key={p.id} className="relative">
                    <button
                      type="button"
                      onClick={() => (isMe ? setShowProfileModal(true) : setShowPlayersModal(true))}
                      className={`w-full flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-colors ${
                        isMe
                          ? 'bg-[#202646] border-[#F5B841]/45 hover:border-[#F5B841]/75'
                          : 'bg-[#0E1122]/80 border-white/[0.06] hover:border-white/20'
                      } ${p.connected ? '' : 'opacity-45'}`}
                    >
                      <AnimatePresence>
                        {bubble && (
                          <motion.span
                            key={bubble.id}
                            initial={{ opacity: 0, y: 6, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 z-20 max-w-[150px] rounded-lg bg-white px-2 py-0.5 text-[10px] font-bold text-[#0E101E] shadow-lg truncate"
                          >
                            {bubble.text}
                          </motion.span>
                        )}
                      </AnimatePresence>

                      <PlayerAvatar
                        avatar={p.avatar}
                        photoUrl={p.photoUrl}
                        frame={p.avatarFrame}
                        photoFilter={p.photoFilter}
                        isLeader={p.isLeader}
                        color={p.color}
                        name={p.name}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-sm font-semibold text-white truncate">{p.name}</span>
                          {p.isHost && <Crown className="w-3.5 h-3.5 text-[#F5B841] shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-400 truncate">
                          {isMe ? 'Modifier mon skin' : p.isBot ? 'Bot' : p.isHost ? 'Hôte' : 'Prêt'}
                          {hasAnyScore ? ` · ${p.score}` : ''}
                        </p>
                      </div>
                      {isMe && <Camera className="w-3.5 h-3.5 text-[#F5B841] shrink-0 opacity-80" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Clean Game Settings Row */}
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="w-full rounded-2xl bg-[#15192E]/90 hover:bg-[#1C213B] border border-white/[0.07] px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Settings2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white leading-tight">Réglages de la partie</p>
                <p className="text-xs text-slate-400 truncate mt-0.5">{quickSettingsSummary}</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        </div>
      )}

      {/* ============================================================
          TAB 2: JEUX (CLEAR, DEDICATED GAME BROWSER)
          ============================================================ */}
      {tab === 'jeux' && (
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un jeu…"
              className="w-full min-h-[42px] pl-9 pr-9 rounded-xl bg-[#15192E] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg text-slate-400 hover:text-white flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Spacious Games Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredGames.map((game) => {
              const active = gridHasSelection && selectedGameId === game.id;
              const isRevealed = hoveredGameId === game.id;
              const isFav = favorites.includes(game.id);
              const isRecent = recentGames.includes(game.id);
              const notEnoughPlayers = connectedCount < game.minPlayers;
              return (
                <div
                  key={game.id}
                  onMouseEnter={() => setHoveredGameId(game.id)}
                  onMouseLeave={() => setHoveredGameId((prev) => (prev === game.id ? null : prev))}
                  className={`group relative text-left rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col ${
                    active
                      ? 'bg-[#202646] border-[#FF6B57] ring-1 ring-[#FF6B57] shadow-[0_12px_30px_rgba(0,0,0,0.45)]'
                      : 'bg-[#15192E] border-white/[0.07] hover:border-white/30 hover:shadow-[0_12px_30px_rgba(0,0,0,0.45)]'
                  } ${notEnoughPlayers ? 'opacity-75' : ''}`}
                >
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (!isHost) return;
                      setStartError(null);
                      setGridHasSelection(true);
                      onUpdateSettings({ selectedGame: game.id });
                    }}
                    className={`relative w-full text-left flex flex-col flex-1 ${isHost ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <div
                      className={`aspect-[16/10] w-full bg-[#0E101E] relative overflow-hidden transition-all duration-300 ease-out ${
                        isRevealed ? 'blur-[6px] brightness-[0.5] scale-[1.08]' : 'blur-0 brightness-100 scale-100'
                      }`}
                    >
                      {!imgErrors[game.id] ? (
                        <img
                          src={game.coverImage}
                          alt={game.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setImgErrors((prev) => ({ ...prev, [game.id]: true }))}
                          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                            isRevealed ? 'scale-110' : 'scale-100'
                          } ${game.coverClass || ''}`}
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center p-2 text-center"
                          style={{ background: `linear-gradient(135deg, #171B30, ${game.accent}40)` }}
                        >
                          <span className="font-display font-bold text-white text-xs sm:text-sm">{game.title}</span>
                        </div>
                      )}
                      {isRecent && !active && !isRevealed && (
                        <span className="absolute bottom-2 left-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
                          Récent
                        </span>
                      )}
                    </div>

                    <div
                      className={`p-3 space-y-1 flex-1 flex flex-col justify-between transition-all duration-300 ease-out ${
                        isRevealed ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
                      }`}
                    >
                      <h3 className="text-xs sm:text-sm font-bold text-white leading-tight line-clamp-1">
                        {game.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 tabular-nums">
                        {game.players} · {game.duration}
                      </p>
                    </div>

                    {/* Centered floating title + short description strictly on hover, reverses on leave */}
                    <div
                      aria-hidden={!isRevealed}
                      className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center p-3.5 sm:p-4 text-center transition-all duration-300 ease-out ${
                        isRevealed
                          ? 'opacity-100 bg-[#0A0D1C]/62 backdrop-blur-[5px]'
                          : 'opacity-0 bg-transparent backdrop-blur-0'
                      }`}
                    >
                      <div
                        className={`flex flex-col items-center gap-1.5 transition-all duration-300 ease-out ${
                          isRevealed ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-8 scale-95 opacity-0'
                        }`}
                      >
                        <h3
                          className={`font-display text-sm sm:text-base font-extrabold text-white leading-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)] ${
                            isRevealed ? 'animate-game-title-float' : ''
                          }`}
                        >
                          {game.title}
                        </h3>
                        <p className="text-[11px] sm:text-xs font-medium text-slate-200/95 leading-snug line-clamp-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] max-w-[94%]">
                          {game.subtitle}
                        </p>
                      </div>
                    </div>

                    {active && (
                      <span className="absolute bottom-2 right-2 z-20 h-6 w-6 rounded-full bg-[#FF6B57] text-[#0E101E] flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>

                  {/* Top-left Favorite toggle + Top-right Rules shortcut */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFav(game.id);
                    }}
                    aria-label={isFav ? `Retirer ${game.title} des favoris` : `Ajouter ${game.title} aux favoris`}
                    className={`absolute top-2 left-2 z-20 h-7 w-7 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
                      isFav ? 'bg-[#F5B841] text-[#0E101E]' : 'bg-black/55 text-white/75 hover:text-[#F5B841]'
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                  {onOpenRulesForGame && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenRulesForGame(game.id);
                      }}
                      aria-label={`Règles de ${game.title}`}
                      className="absolute top-2 right-2 z-20 h-7 w-7 rounded-full bg-black/55 text-white/80 hover:text-white flex items-center justify-center backdrop-blur-sm transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {showStationZeroInGrid && onOpenStationZero && (() => {
              const szRevealed = hoveredGameId === 'station-zero';
              return (
                <button
                  type="button"
                  onMouseEnter={() => setHoveredGameId('station-zero')}
                  onMouseLeave={() => setHoveredGameId((prev) => (prev === 'station-zero' ? null : prev))}
                  onClick={onOpenStationZero}
                  className="group relative text-left rounded-2xl overflow-hidden border border-[#38BDF8]/50 bg-[#15192E] hover:border-[#7DD3FC] hover:shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-all duration-300 flex flex-col"
                >
                  <div
                    className={`aspect-[16/10] w-full bg-[#0E101E] relative overflow-hidden transition-all duration-300 ease-out ${
                      szRevealed ? 'blur-[6px] brightness-[0.5] scale-[1.08]' : 'blur-0 brightness-100 scale-100'
                    }`}
                  >
                    <img
                      src="/assets/aistudio/Plan_du_vaisseau_spatial_colore__6676c40e.png"
                      alt="Station Zéro"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                        szRevealed ? 'scale-110' : 'scale-100'
                      }`}
                    />
                  </div>
                  <div
                    className={`p-3 space-y-1 flex-1 flex flex-col justify-between transition-all duration-300 ease-out ${
                      szRevealed ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
                        Station Zéro
                      </h3>
                      <ArrowRight className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    </div>
                    <p className="text-[11px] text-[#7DD3FC] tabular-nums">
                      1–15 j. · Déduction
                    </p>
                  </div>

                  <div
                    aria-hidden={!szRevealed}
                    className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center p-3.5 sm:p-4 text-center transition-all duration-300 ease-out ${
                      szRevealed
                        ? 'opacity-100 bg-[#0A0D1C]/62 backdrop-blur-[5px]'
                        : 'opacity-0 bg-transparent backdrop-blur-0'
                    }`}
                  >
                    <div
                      className={`flex flex-col items-center gap-1.5 transition-all duration-300 ease-out ${
                        szRevealed ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-8 scale-95 opacity-0'
                      }`}
                    >
                      <h3
                        className={`font-display text-sm sm:text-base font-extrabold text-white leading-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)] ${
                          szRevealed ? 'animate-game-title-float' : ''
                        }`}
                      >
                        Station Zéro
                      </h3>
                      <p className="text-[11px] sm:text-xs font-medium text-sky-100/95 leading-snug line-clamp-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] max-w-[94%]">
                        Remplis tes missions à bord du vaisseau et démasque le saboteur avant qu’il soit trop tard.
                      </p>
                    </div>
                  </div>
                </button>
              );
            })()}
          </div>

          {filteredGames.length === 0 && !showStationZeroInGrid && (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-400">
                Aucun jeu ne correspond à « {searchQuery} ».
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-h-[38px] px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-white"
              >
                Effacer la recherche
              </button>
            </div>
          )}

          {/* Special Modes Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl border border-[#F5B841]/35 bg-[#15192E] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={ROULETTE_COVER_IMAGE}
                  alt="Mode Aléatoire"
                  loading="lazy"
                  className="h-12 w-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-extrabold text-white">Mode Aléatoire</h3>
                  <p className="text-xs text-slate-400 truncate">
                    {eligibleRouletteGames.length} jeux éligibles
                  </p>
                </div>
              </div>
              {isHost && (
                <button
                  type="button"
                  disabled={!canSpinRoulette || spinning}
                  onClick={handleRoulette}
                  className="min-h-[40px] px-4 rounded-xl bg-[#F5B841] hover:bg-[#F7C65E] disabled:opacity-45 text-xs font-extrabold text-[#0E101E] shrink-0 whitespace-nowrap"
                >
                  {spinning ? 'Lancement…' : 'Tirer au sort'}
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-[#A78BFA]/35 bg-[#15192E] p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-sm font-extrabold text-white flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#C4B5FD] shrink-0" />
                  Mode Tournoi
                </h3>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  {tournamentStages} jeux cumulés · podium final
                </p>
              </div>
              {isHost && (
                <button
                  type="button"
                  disabled={eligibleRouletteGames.length < 2 || startingTournament}
                  onClick={handleLaunchTournament}
                  className="min-h-[40px] px-4 rounded-xl bg-[#A78BFA] hover:bg-[#B9A3FC] disabled:opacity-45 text-xs font-extrabold text-[#0E101E] shrink-0 whitespace-nowrap"
                >
                  {startingTournament ? 'Lancement…' : 'Lancer'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slim Bottom Launch Bar while browsing Jeux tab */}
      {tab === 'jeux' && isHost && gridHasSelection && (
        <GameActionDock maxWidth="5xl">
          <div className="w-full flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-400 leading-tight truncate">
                {selectedMeta.players} · {selectedMeta.duration}
              </p>
              <p className="text-sm font-bold text-white leading-tight truncate">{selectedMeta.title}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowSettingsModal(true)}
                aria-label="Réglages de la partie"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#202540] hover:bg-[#2A3154] border border-white/[0.08] text-slate-200 flex items-center justify-center"
              >
                <Settings2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleStart}
                disabled={!canStart || starting}
                className="min-h-[44px] px-5 rounded-xl bg-[#FF6B57] hover:bg-[#FF8270] disabled:opacity-45 text-sm font-extrabold text-[#0E101E] inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                {starting ? 'Lancement…' : !canStart ? `Min ${selectedMeta.minPlayers} j.` : 'Lancer'}
              </button>
            </div>
          </div>
        </GameActionDock>
      )}

      {/* ============================================================
          MODAL: SKIN / PDP / COULEUR
          ============================================================ */}
      <AnimatePresence>
        {showProfileModal && me && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Modifier ma photo, mon avatar et ma couleur"
            onClick={() => setShowProfileModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#060914]/82 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#15192E] border border-white/[0.1] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                  Mon profil &amp; skin
                </h2>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  aria-label="Fermer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <PhotoAvatarPicker
                avatar={me.avatar}
                photoUrl={me.photoUrl}
                frame={me.avatarFrame}
                photoFilter={me.photoFilter}
                color={me.color}
                name={me.name}
                onChange={async (nextPhoto) => {
                  setProfileError(null);
                  const err = await onUpdateProfile({ photoUrl: nextPhoto ?? null });
                  if (err) setProfileError(err);
                }}
                onFilterChange={async (nextFilter) => {
                  setProfileError(null);
                  const err = await onUpdateProfile({ photoFilter: nextFilter });
                  if (err) setProfileError(err);
                }}
              />

              <AvatarFramePicker
                value={me.avatarFrame || 'none'}
                avatar={me.avatar}
                photoUrl={me.photoUrl}
                photoFilter={me.photoFilter}
                color={me.color}
                onChange={async (nextFrame) => {
                  setProfileError(null);
                  const err = await onUpdateProfile({ avatarFrame: nextFrame });
                  if (err) setProfileError(err);
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-300 mb-2">Émoji</p>
                  <div className="grid grid-cols-6 gap-1.5">
                    {PLAYER_AVATARS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        aria-pressed={me.avatar === em}
                        onClick={async () => {
                          setProfileError(null);
                          const err = await onUpdateProfile({ avatar: em });
                          if (err) setProfileError(err);
                        }}
                        className={`min-h-[40px] rounded-xl text-lg flex items-center justify-center transition ${
                          me.avatar === em ? 'bg-[#202540] ring-2 ring-[#FF6B57]' : 'bg-[#0A0D1C] hover:bg-[#202540]'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-300 mb-2">Couleur</p>
                  <div className="flex flex-wrap gap-2">
                    {PLAYER_COLORS.map((c) => {
                      const taken = room.players.some((p) => p.id !== me.id && p.color === c.hex);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-pressed={me.color === c.hex}
                          disabled={taken}
                          onClick={async () => {
                            setProfileError(null);
                            const err = await onUpdateProfile({ color: c.hex });
                            if (err) setProfileError(err);
                          }}
                          title={taken ? 'Déjà prise' : c.label}
                          className={`w-9 h-9 rounded-full transition ${
                            me.color === c.hex
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-[#15192E] scale-105'
                              : taken
                                ? 'opacity-20 cursor-not-allowed'
                                : 'opacity-85 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
              {profileError && <p className="text-xs text-[#FB7185] font-medium">{profileError}</p>}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================
          MODAL: RÉGLAGES DE LA PARTIE
          ============================================================ */}
      <AnimatePresence>
        {showSettingsModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Réglages de ${selectedMeta.title}`}
            onClick={() => setShowSettingsModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#060914]/82 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#15192E] border border-white/[0.1] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-5 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                  Réglages · {selectedMeta.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(false)}
                  aria-label="Fermer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-300">Ambiance / Pack de thèmes</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CONTENT_PACKS.map((pack) => {
                    const active = room.settings.contentPack === pack.id;
                    return (
                      <button
                        key={pack.id}
                        type="button"
                        disabled={!isHost}
                        aria-pressed={active}
                        onClick={() => onUpdateSettings({ contentPack: pack.id })}
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-left transition ${
                          active
                            ? 'border-[#38BDF8] bg-[#38BDF8]/18 text-white'
                            : 'border-white/[0.08] bg-[#0A0D1C] text-slate-300 hover:border-white/25'
                        } ${!isHost ? 'cursor-default opacity-80' : ''}`}
                      >
                        <div className="text-xs font-bold flex items-center gap-1.5 truncate">
                          <span>{pack.emoji}</span>
                          <span className="truncate">{pack.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer">
                  <span>Auto ({room.settings.autoNextSeconds || 5}s)</span>
                  <input
                    type="checkbox"
                    disabled={!isHost}
                    checked={room.settings.autoNextRound}
                    onChange={(e) => onUpdateSettings({ autoNextRound: e.target.checked })}
                    className="h-4 w-4 accent-[#34D399]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer">
                  <span>Speedrun ÷2</span>
                  <input
                    type="checkbox"
                    disabled={!isHost}
                    checked={room.settings.speedrun}
                    onChange={(e) => onUpdateSettings({ speedrun: e.target.checked })}
                    className="h-4 w-4 accent-[#FF6B57]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer">
                  <span>Équipes</span>
                  <input
                    type="checkbox"
                    disabled={!isHost}
                    checked={room.settings.teamMode}
                    onChange={(e) => onUpdateSettings({ teamMode: e.target.checked })}
                    className="h-4 w-4 accent-[#38BDF8]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3 py-2.5 text-xs font-semibold text-slate-200 cursor-pointer">
                  <span>Dernière ×2</span>
                  <input
                    type="checkbox"
                    disabled={!isHost}
                    checked={room.settings.doubleFinalRound}
                    onChange={(e) => onUpdateSettings({ doubleFinalRound: e.target.checked })}
                    className="h-4 w-4 accent-[#F5B841]"
                  />
                </label>
              </div>

              {selectedGameId === 'faux-artiste' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FreeNumberControl
                    label="Manches"
                    value={room.settings.fauxRounds}
                    min={1}
                    max={20}
                    disabled={!isHost}
                    presets={[{ label: 'Express (1)', value: 1 }, { label: 'Classique (2)', value: 2 }, { label: 'Long (5)', value: 5 }]}
                    onChange={(v) => onUpdateSettings({ fauxRounds: v })}
                  />
                  <FreeNumberControl
                    label="Temps par trait"
                    value={room.settings.fauxTurnSeconds}
                    min={5}
                    max={120}
                    unit="s"
                    disabled={!isHost}
                    presets={[{ label: 'Speed (10s)', value: 10 }, { label: 'Classique (15s)', value: 15 }, { label: 'Détendu (30s)', value: 30 }]}
                    onChange={(v) => onUpdateSettings({ fauxTurnSeconds: v })}
                  />
                </div>
              )}

              {selectedGameId === 'spectre' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <FreeNumberControl
                    label="Manches"
                    value={room.settings.spectreRounds}
                    min={1}
                    max={20}
                    disabled={!isHost}
                    presets={[{ label: 'Express (3)', value: 3 }, { label: 'Classique (5)', value: 5 }, { label: 'Long (10)', value: 10 }]}
                    onChange={(v) => onUpdateSettings({ spectreRounds: v })}
                  />
                  <FreeNumberControl
                    label="Temps de placement"
                    value={room.settings.spectreGuessSeconds}
                    min={5}
                    max={300}
                    step={5}
                    unit="s"
                    allowUnlimited
                    disabled={!isHost}
                    presets={[{ label: 'Express (20s)', value: 20 }, { label: 'Classique (45s)', value: 45 }, { label: 'Long (90s)', value: 90 }]}
                    onChange={(v) => onUpdateSettings({ spectreGuessSeconds: v })}
                  />
                </div>
              )}

              {selectedGameId === 'mega-bourse' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FreeNumberControl
                      label="Manches"
                      value={room.settings.bourseRounds}
                      min={1}
                      max={20}
                      disabled={!isHost}
                      presets={[{ label: 'Express (1)', value: 1 }, { label: 'Classique (2)', value: 2 }, { label: 'Long (4)', value: 4 }]}
                      onChange={(v) => onUpdateSettings({ bourseRounds: v })}
                    />
                    <FreeNumberControl
                      label="Temps de création"
                      value={room.settings.bourseBuildSeconds}
                      min={10}
                      max={300}
                      step={5}
                      unit="s"
                      disabled={!isHost}
                      presets={[{ label: 'Express (45s)', value: 45 }, { label: 'Classique (90s)', value: 90 }, { label: 'Long (150s)', value: 150 }]}
                      onChange={(v) => onUpdateSettings({ bourseBuildSeconds: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3.5 py-2.5">
                    <span className="text-xs sm:text-sm font-semibold text-white">Thème imposé par le jeu</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={room.settings.bourseUseTheme}
                      onChange={(e) => onUpdateSettings({ bourseUseTheme: e.target.checked })}
                      className="h-5 w-5 accent-[#34D399]"
                    />
                  </div>
                </div>
              )}

              {selectedGameId === 'qui-de-nous' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FreeNumberControl
                      label="Questions (manches)"
                      value={room.settings.quiRounds}
                      min={1}
                      max={20}
                      disabled={!isHost}
                      presets={[{ label: 'Express (3)', value: 3 }, { label: 'Classique (6)', value: 6 }, { label: 'Long (12)', value: 12 }]}
                      onChange={(v) => onUpdateSettings({ quiRounds: v })}
                    />
                    <FreeNumberControl
                      label="Temps pour voter"
                      value={room.settings.quiVoteSeconds}
                      min={5}
                      max={300}
                      step={5}
                      unit="s"
                      disabled={!isHost}
                      presets={[{ label: 'Express (15s)', value: 15 }, { label: 'Classique (25s)', value: 25 }, { label: 'Long (45s)', value: 45 }]}
                      onChange={(v) => onUpdateSettings({ quiVoteSeconds: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3.5 py-2.5">
                    <span className="text-xs sm:text-sm font-semibold text-white">Autoriser l’auto-vote</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={room.settings.quiAllowSelfVote}
                      onChange={(e) => onUpdateSettings({ quiAllowSelfVote: e.target.checked })}
                      className="h-5 w-5 accent-[#38BDF8]"
                    />
                  </div>
                </div>
              )}

              {selectedGameId === 'la-question' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FreeNumberControl
                    label="Manches"
                    value={room.settings.questionRounds}
                    min={1}
                    max={10}
                    disabled={!isHost}
                    presets={[{ label: '1', value: 1 }, { label: '2', value: 2 }, { label: '3', value: 3 }]}
                    onChange={(v) => onUpdateSettings({ questionRounds: v })}
                  />
                  <FreeNumberControl
                    label="Rédaction question"
                    value={room.settings.questionWriteSeconds}
                    min={10}
                    max={300}
                    step={5}
                    unit="s"
                    allowUnlimited
                    disabled={!isHost}
                    presets={[{ label: '30s', value: 30 }, { label: '45s', value: 45 }, { label: '90s', value: 90 }]}
                    onChange={(v) => onUpdateSettings({ questionWriteSeconds: v })}
                  />
                  <FreeNumberControl
                    label="Temps de réponse"
                    value={room.settings.questionTurnSeconds}
                    min={10}
                    max={300}
                    step={5}
                    unit="s"
                    allowUnlimited
                    disabled={!isHost}
                    presets={[{ label: '45s', value: 45 }, { label: '60s', value: 60 }, { label: '120s', value: 120 }]}
                    onChange={(v) => onUpdateSettings({ questionTurnSeconds: v })}
                  />
                </div>
              )}

              {selectedGameId === 'telephone-arabe' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FreeNumberControl
                      label="Nombre de tours"
                      value={room.settings.arabeTurns}
                      min={2}
                      max={10}
                      disabled={!isHost}
                      presets={[{ label: 'Court (3)', value: 3 }, { label: 'Classique (4)', value: 4 }, { label: 'Long (6)', value: 6 }]}
                      onChange={(v) => onUpdateSettings({ arabeTurns: v })}
                    />
                    <FreeNumberControl
                      label="Temps par tour"
                      value={room.settings.arabeWriteSeconds}
                      min={10}
                      max={300}
                      step={5}
                      unit="s"
                      allowUnlimited
                      disabled={!isHost}
                      presets={[{ label: '30s', value: 30 }, { label: '45s', value: 45 }, { label: '90s', value: 90 }]}
                      onChange={(v) => onUpdateSettings({ arabeWriteSeconds: v })}
                    />
                    <FreeNumberControl
                      label="Mots visibles"
                      value={room.settings.arabeSnippetWords}
                      min={3}
                      max={14}
                      disabled={!isHost}
                      presets={[{ label: 'Hard (4)', value: 4 }, { label: 'Normal (7)', value: 7 }, { label: 'Facile (10)', value: 10 }]}
                      onChange={(v) => onUpdateSettings({ arabeSnippetWords: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3.5 py-2.5">
                    <span className="text-xs sm:text-sm font-semibold text-white">Proposer une amorce au tour 1</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={room.settings.arabeUseStarter}
                      onChange={(e) => onUpdateSettings({ arabeUseStarter: e.target.checked })}
                      className="h-5 w-5 accent-[#A78BFA]"
                    />
                  </div>
                </div>
              )}

              {selectedGameId === 'choc-des-mots' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FreeNumberControl
                      label="Manches"
                      value={room.settings.chocRounds}
                      min={1}
                      max={20}
                      disabled={!isHost}
                      presets={[{ label: 'Express (2)', value: 2 }, { label: 'Classique (4)', value: 4 }, { label: 'Long (8)', value: 8 }]}
                      onChange={(v) => onUpdateSettings({ chocRounds: v })}
                    />
                    <FreeNumberControl
                      label="Temps d’écriture"
                      value={room.settings.chocWriteSeconds}
                      min={5}
                      max={180}
                      step={5}
                      unit="s"
                      disabled={!isHost}
                      presets={[{ label: '15s', value: 15 }, { label: '25s', value: 25 }, { label: '45s', value: 45 }]}
                      onChange={(v) => onUpdateSettings({ chocWriteSeconds: v })}
                    />
                    <FreeNumberControl
                      label="Vote par mot"
                      value={room.settings.chocRateSeconds}
                      min={5}
                      max={30}
                      unit="s"
                      disabled={!isHost}
                      presets={[{ label: 'Rapide (6s)', value: 6 }, { label: 'Classique (10s)', value: 10 }, { label: 'Cool (15s)', value: 15 }]}
                      onChange={(v) => onUpdateSettings({ chocRateSeconds: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3.5 py-2.5">
                    <span className="text-xs sm:text-sm font-semibold text-white">Pénaliser les doublons (-1 pt)</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={room.settings.chocPenalizeDuplicates}
                      onChange={(e) => onUpdateSettings({ chocPenalizeDuplicates: e.target.checked })}
                      className="h-5 w-5 accent-[#FB923C]"
                    />
                  </div>
                </div>
              )}

              {selectedGameId === 'thermo-quiz' && (
                <FreeNumberControl
                  label="Manches Thermo-Quiz"
                  value={room.settings.thermoRounds}
                  min={1}
                  max={15}
                  disabled={!isHost}
                  presets={[{ label: 'Express (3)', value: 3 }, { label: 'Classique (5)', value: 5 }, { label: 'Long (10)', value: 10 }]}
                  onChange={(v) => onUpdateSettings({ thermoRounds: v })}
                />
              )}

              {selectedGameId === 'juste-prix' && (
                <FreeNumberControl
                  label="Manches Juste Prix"
                  value={room.settings.prixRounds}
                  min={1}
                  max={15}
                  disabled={!isHost}
                  presets={[{ label: 'Express (3)', value: 3 }, { label: 'Classique (5)', value: 5 }, { label: 'Long (10)', value: 10 }]}
                  onChange={(v) => onUpdateSettings({ prixRounds: v })}
                />
              )}

              {selectedGameId === 'loup-garou' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FreeNumberControl
                      label="Durée de la nuit"
                      value={room.settings.loupNightSeconds}
                      min={15}
                      max={180}
                      step={5}
                      unit="s"
                      disabled={!isHost}
                      presets={[{ label: 'Rapide (25s)', value: 25 }, { label: 'Normal (35s)', value: 35 }, { label: 'Long (60s)', value: 60 }]}
                      onChange={(v) => onUpdateSettings({ loupNightSeconds: v })}
                    />
                    <FreeNumberControl
                      label="Temps débat / vote"
                      value={room.settings.loupDaySeconds}
                      min={20}
                      max={300}
                      step={5}
                      unit="s"
                      disabled={!isHost}
                      presets={[{ label: 'Rapide (45s)', value: 45 }, { label: 'Normal (75s)', value: 75 }, { label: 'Long (120s)', value: 120 }]}
                      onChange={(v) => onUpdateSettings({ loupDaySeconds: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3.5 py-2.5">
                    <span className="text-xs sm:text-sm font-semibold text-white">Révéler le rôle à l’élimination</span>
                    <input
                      type="checkbox"
                      disabled={!isHost}
                      checked={room.settings.loupRevealRoleOnDeath}
                      onChange={(e) => onUpdateSettings({ loupRevealRoleOnDeath: e.target.checked })}
                      className="h-5 w-5 accent-[#A78BFA]"
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-300">
                      Rôles spéciaux actifs (sans Petite Fille)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {LOUP_OPTIONAL_ROLES.map((roleId) => {
                        const meta = LOUP_ROLES_META[roleId];
                        const enabled = (room.settings.loupEnabledRoles || []).includes(roleId);
                        return (
                          <button
                            key={roleId}
                            type="button"
                            disabled={!isHost}
                            onClick={() => {
                              const current = room.settings.loupEnabledRoles || [];
                              const next = enabled
                                ? current.filter((r) => r !== roleId)
                                : [...current, roleId];
                              onUpdateSettings({ loupEnabledRoles: next });
                            }}
                            className={`rounded-xl border px-3 py-2 text-left transition ${
                              enabled
                                ? 'bg-[#A78BFA]/15 border-[#A78BFA]/70 text-white'
                                : 'bg-[#0A0D1C] border-white/[0.08] text-slate-400'
                            }`}
                          >
                            <p className="text-xs font-bold truncate" style={enabled ? { color: meta.accent } : undefined}>
                              {meta.name}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">{meta.shortPower}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {supportsCustom && (
                <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
                  <p className="text-xs font-semibold text-slate-300">
                    {selectedGameId === 'faux-artiste'
                      ? 'Ajouter un mot secret personnalisé'
                      : selectedGameId === 'spectre'
                        ? 'Ajouter une échelle personnalisée'
                        : selectedGameId === 'mega-bourse'
                          ? 'Ajouter un thème personnalisé'
                          : selectedGameId === 'qui-de-nous'
                            ? 'Ajouter une question « Qui de nous… »'
                            : 'Ajouter un mot de départ personnalisé'}
                  </p>
                  <form onSubmit={handleAddCustom} className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={customA}
                      onChange={(e) => setCustomA(e.target.value)}
                      maxLength={
                        selectedGameId === 'qui-de-nous'
                          ? 110
                          : selectedGameId === 'mega-bourse'
                            ? 75
                            : selectedGameId === 'choc-des-mots'
                              ? 32
                              : 42
                      }
                      placeholder={
                        selectedGameId === 'faux-artiste'
                          ? 'Thème (ex : Cinéma)'
                          : selectedGameId === 'spectre'
                            ? 'Extrême 1 (ex : Fade)'
                            : selectedGameId === 'mega-bourse'
                              ? 'Ex : Le sac d’un prof de maths'
                              : selectedGameId === 'qui-de-nous'
                                ? 'Ex : Qui oublierait son passeport ?'
                                : 'Ex : Raclette'
                      }
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#0A0D1C] border border-white/[0.1] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FF6B57]"
                    />
                    {(selectedGameId === 'faux-artiste' || selectedGameId === 'spectre') && (
                      <input
                        type="text"
                        value={customB}
                        onChange={(e) => setCustomB(e.target.value)}
                        maxLength={42}
                        placeholder={
                          selectedGameId === 'faux-artiste'
                            ? 'Mot (ex : Godzilla)'
                            : 'Extrême 10 (ex : Explosif)'
                        }
                        className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#0A0D1C] border border-white/[0.1] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FF6B57]"
                      />
                    )}
                    <button
                      type="submit"
                      className="min-h-[42px] px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] text-sm font-semibold text-white flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Ajouter
                    </button>
                  </form>
                  {customError && <p className="text-xs text-[#FB7185]">{customError}</p>}

                  {selectedGameId === 'faux-artiste' && room.settings.fauxCustomWords.length > 0 && (
                    <div className="divide-y divide-white/[0.06] text-xs text-slate-300">
                      {room.settings.fauxCustomWords.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-1.5 gap-2">
                          <span><strong className="text-white">{item.theme}</strong> · mot masqué ({item.addedBy})</span>
                          {isHost && (
                            <button type="button" onClick={() => onRemoveCustom('faux-word', item.id)} aria-label="Supprimer" className="text-slate-400 hover:text-[#FB7185] p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {selectedGameId === 'spectre' && room.settings.spectreCustomScales.length > 0 && (
                    <div className="divide-y divide-white/[0.06] text-xs text-slate-300">
                      {room.settings.spectreCustomScales.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-1.5 gap-2">
                          <span>{item.left} ↔ {item.right}</span>
                          {isHost && (
                            <button type="button" onClick={() => onRemoveCustom('spectre-scale', item.id)} aria-label="Supprimer" className="text-slate-400 hover:text-[#FB7185] p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {selectedGameId === 'mega-bourse' && room.settings.bourseCustomThemes.length > 0 && (
                    <div className="divide-y divide-white/[0.06] text-xs text-slate-300">
                      {room.settings.bourseCustomThemes.map((item, idx) => (
                        <div key={`${item}-${idx}`} className="flex items-center justify-between py-1.5 gap-2">
                          <span>{item}</span>
                          {isHost && (
                            <button type="button" onClick={() => onRemoveCustom('bourse-theme', idx)} aria-label="Supprimer" className="text-slate-400 hover:text-[#FB7185] p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {selectedGameId === 'qui-de-nous' && room.settings.quiCustomPrompts.length > 0 && (
                    <div className="divide-y divide-white/[0.06] text-xs text-slate-300">
                      {room.settings.quiCustomPrompts.map((item, idx) => (
                        <div key={`${item}-${idx}`} className="flex items-center justify-between py-1.5 gap-2">
                          <span>{item}</span>
                          {isHost && (
                            <button type="button" onClick={() => onRemoveCustom('qui-prompt', idx)} aria-label="Supprimer" className="text-slate-400 hover:text-[#FB7185] p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {selectedGameId === 'choc-des-mots' && room.settings.chocCustomWords.length > 0 && (
                    <div className="divide-y divide-white/[0.06] text-xs text-slate-300">
                      {room.settings.chocCustomWords.map((item, idx) => (
                        <div key={`${item}-${idx}`} className="flex items-center justify-between py-1.5 gap-2">
                          <span>{item}</span>
                          {isHost && (
                            <button type="button" onClick={() => onRemoveCustom('choc-word', idx)} aria-label="Supprimer" className="text-slate-400 hover:text-[#FB7185] p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {isHost && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/[0.08]">
                  <div className="rounded-2xl border border-[#F5B841]/30 bg-[#0A0D1C] p-3 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#F5B841]">Roulette</span>
                      <button
                        type="button"
                        onClick={() => setShowRouletteConfig((v) => !v)}
                        className="rounded-lg bg-white/[0.07] px-2 py-1 text-[11px] font-semibold text-slate-200"
                      >
                        {showRouletteConfig ? 'Masquer' : 'Jeux inclus'}
                      </button>
                    </div>
                    <label className="flex items-center justify-between gap-2 text-xs text-slate-200 cursor-pointer">
                      <span>Auto après chaque partie</span>
                      <input
                        type="checkbox"
                        checked={room.settings.rouletteAutoNext}
                        onChange={(e) => onUpdateSettings({ rouletteAutoNext: e.target.checked })}
                        className="h-4 w-4 accent-[#F5B841]"
                      />
                    </label>
                    {showRouletteConfig && (
                      <div className="flex flex-wrap gap-1 pt-1 max-h-32 overflow-y-auto">
                        {GAME_CATALOG.map((g) => {
                          const included = !excludedSet.has(g.id);
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => toggleExcluded(g.id)}
                              className={`rounded-md border px-2 py-1 text-[10px] font-semibold ${
                                included
                                  ? 'border-[#34D399]/60 bg-[#34D399]/15 text-[#34D399]'
                                  : 'border-white/[0.08] bg-[#131628] text-slate-500 line-through'
                              }`}
                            >
                              {g.title}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#A78BFA]/35 bg-[#0A0D1C] p-3 space-y-2.5">
                    <span className="text-xs font-bold text-[#DDD6FE] block">Tournoi</span>
                    <div className="flex items-center gap-1.5">
                      {[3, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setTournamentStages(n)}
                          className={`flex-1 min-h-[34px] rounded-lg border text-xs font-bold ${
                            tournamentStages === n
                              ? 'border-[#A78BFA] bg-[#A78BFA]/20 text-white'
                              : 'border-white/[0.08] bg-[#131628] text-slate-400'
                          }`}
                        >
                          {n} jeux
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setTournamentMode((m) => (m === 'random' ? 'ordered' : 'random'))}
                        className="min-h-[34px] rounded-lg border border-white/[0.08] bg-white/[0.06] px-2.5 text-xs font-semibold text-slate-200"
                      >
                        {tournamentMode === 'random' ? 'Aléatoire' : 'Dans l’ordre'}
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={eligibleRouletteGames.length < 2 || startingTournament}
                      onClick={handleLaunchTournament}
                      className="min-h-[38px] w-full rounded-xl bg-[#A78BFA] hover:bg-[#B9A3FC] disabled:opacity-45 text-xs font-extrabold text-[#0E101E]"
                    >
                      {startingTournament ? 'Lancement…' : `Lancer (${tournamentStages} jeux)`}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================
          MODAL: JOUEURS, ÉQUIPES & CHAT
          ============================================================ */}
      <AnimatePresence>
        {showPlayersModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Joueurs, équipes et discussion"
            onClick={() => setShowPlayersModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#060914]/82 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-3xl bg-[#15192E] border border-white/[0.1] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                  Joueurs ({room.players.length}/12)
                </h2>
                <div className="flex items-center gap-1.5">
                  {isHost && hasAnyScore && (
                    <button
                      type="button"
                      onClick={onResetScores}
                      className="min-h-[34px] px-2.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-xs font-semibold text-slate-300 hover:text-[#FF6B57] flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Zéro
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowPlayersModal(false)}
                    aria-label="Fermer"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] text-slate-300 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {room.settings.teamMode && onSetTeam && me && (
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0A0D1C] px-3 py-2">
                  <span className="text-xs font-bold text-slate-300 mr-1">Mon équipe :</span>
                  <button
                    type="button"
                    onClick={() => onSetTeam(me.id, 'red')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                      me.team === 'red' ? 'border-rose-400 bg-rose-500/25 text-rose-200' : 'border-white/[0.08] bg-[#171B30] text-slate-400'
                    }`}
                  >
                    Rouge
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetTeam(me.id, 'blue')}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                      me.team === 'blue' ? 'border-sky-400 bg-sky-500/25 text-sky-200' : 'border-white/[0.08] bg-[#171B30] text-slate-400'
                    }`}
                  >
                    Bleu
                  </button>
                  {room.settings.teamCount === 3 && (
                    <button
                      type="button"
                      onClick={() => onSetTeam(me.id, 'green')}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                        me.team === 'green' ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200' : 'border-white/[0.08] bg-[#171B30] text-slate-400'
                      }`}
                    >
                      Vert
                    </button>
                  )}
                  {isHost && (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ teamCount: room.settings.teamCount === 3 ? 2 : 3 })}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.06] px-2 py-1 text-[11px] font-bold text-slate-200"
                      >
                        {room.settings.teamCount === 3 ? '3 éq.' : '2 éq.'}
                      </button>
                      {onBalanceTeams && (
                        <button
                          type="button"
                          onClick={onBalanceTeams}
                          className="rounded-lg border border-[#F5B841]/40 bg-white/[0.06] px-2.5 py-1 text-xs font-bold text-[#F5B841]"
                        >
                          Équilibrer
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {room.players.map((p) => (
                  <li
                    key={p.id}
                    className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${
                      p.id === room.myPlayerId
                        ? 'bg-[#202540] border-[#FF6B57]/60'
                        : 'bg-[#0A0D1C]/80 border-white/[0.08]'
                    } ${p.connected ? '' : 'opacity-45'}`}
                  >
                    <PlayerAvatar
                      avatar={p.avatar}
                      photoUrl={p.photoUrl}
                      frame={p.avatarFrame}
                      photoFilter={p.photoFilter}
                      isLeader={p.isLeader}
                      color={p.color}
                      name={p.name}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-sm text-white truncate">{p.name}</span>
                        {p.isHost && <Crown className="w-3.5 h-3.5 text-[#F5B841] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {p.id === room.myPlayerId
                          ? 'Toi'
                          : p.isHost
                            ? 'Hôte'
                            : p.isBot
                              ? 'Bot'
                              : p.connected
                                ? 'Prêt'
                                : 'Hors ligne'}
                        {hasAnyScore ? ` · ${p.score} pts` : ''}
                      </p>
                    </div>
                    {isHost && p.isBot && (
                      <button
                        type="button"
                        onClick={() => onRemoveBot(p.id)}
                        aria-label={`Retirer ${p.name}`}
                        className="h-7 w-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#FB7185] hover:bg-white/[0.08]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    {isHost && !p.isBot && p.id !== room.myPlayerId && (
                      <div className="flex items-center gap-1 shrink-0">
                        {onTransferHost && (
                          <button
                            type="button"
                            onClick={() => onTransferHost(p.id)}
                            aria-label={`Nommer ${p.name} hôte`}
                            className="h-7 w-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#F5B841] hover:bg-white/[0.08]"
                          >
                            <Crown className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onKickPlayer && (
                          <button
                            type="button"
                            onClick={() => onKickPlayer(p.id)}
                            aria-label={`Exclure ${p.name}`}
                            className="h-7 w-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#FB7185] hover:bg-white/[0.08]"
                          >
                            <UserX className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-white/[0.08] space-y-2">
                <p className="text-xs font-bold text-slate-300">Envoyer une bulle dans le salon</p>
                <form onSubmit={handleSendChatSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    maxLength={48}
                    placeholder="Petit message rapide…"
                    className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-[#0A0D1C] border border-white/[0.1] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#38BDF8]"
                  />
                  <button
                    type="submit"
                    disabled={!chatText.trim()}
                    aria-label="Envoyer le message"
                    className="h-[42px] w-[42px] shrink-0 rounded-xl bg-[#38BDF8] hover:bg-[#5EC8F9] disabled:opacity-40 text-[#0E101E] flex items-center justify-center"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {QUICK_CHAT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => onSendChat(chip)}
                      className="min-h-[34px] shrink-0 rounded-lg border border-white/[0.08] bg-white/[0.06] hover:border-[#F5B841]/60 px-2.5 text-xs font-semibold text-slate-200 whitespace-nowrap"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <QrCodeModal
        open={showQrModal}
        onClose={() => setShowQrModal(false)}
        roomCode={room.code}
        inviteUrl={inviteUrl}
        playerCount={room.players.length}
        onCopyInvite={handleCopyInvite}
        copied={copied}
      />
    </motion.div>
  );
});
