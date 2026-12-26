import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, Trophy } from 'lucide-react';
import type {
  ArcadeGamePublicState,
  AvatarFrame,
  BourseItem,
  ChatBubbleEvent,
  CreateJoinResponse,
  CustomQuizItem,
  GameId,
  PhotoFilter,
  PlaylistId,
  RoomPublicState,
  RoomSettings,
  StrokePoint,
  TeamId,
} from './shared/types';
import { GAME_CATALOG } from './shared/constants';
import { emitAck, getSocket, loadSession, saveSession } from './lib/socket';
import {
  getAutoMuteHidden,
  initBackgroundMusic,
  isMusicMuted,
  isSoundMuted,
  setSoundPack,
  soundFx,
  toggleMusicMute,
  toggleSoundMute,
} from './lib/sound';
import { applyLiteModeClass, isLiteMode, toggleLiteMode } from './lib/liteMode';
import { loadPrefs, recordGameMatch, recordRecentGame, savePrefs, unlockAchievement } from './lib/preferences';
import { useGamepad } from './lib/gamepad';
import { HomeScreen } from './components/HomeScreen';
import { RulesModal } from './components/ui/RulesModal';
import { ScoreboardDrawer } from './components/ui/ScoreboardDrawer';
import { PodiumView } from './components/ui/PodiumView';
import { RouletteOverlay } from './components/ui/RouletteOverlay';
import { CountdownOverlay } from './components/ui/CountdownOverlay';
import { ReactionsOverlay } from './components/ui/ReactionsOverlay';
import { PerfectHitOverlay } from './components/ui/PerfectHitOverlay';
import { SouvenirGalleryModal } from './components/ui/SouvenirGalleryModal';
import { SettingsHubModal } from './components/ui/SettingsHubModal';
import { SeasonalOverlay } from './components/ui/SeasonalOverlay';
import { TvRemoteModal } from './components/ui/TvRemoteModal';
import { PodiumShareModal } from './components/ui/PodiumShareModal';
import { OfflineIndicator } from './components/ui/PWAInstallButton';
import { PlayerMenu } from './components/ui/PlayerMenu';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

const LobbyScreen = lazy(() =>
  import('./components/LobbyScreen').then((m) => ({ default: m.LobbyScreen }))
);
const TvScreen = lazy(() =>
  import('./components/TvScreen').then((m) => ({ default: m.TvScreen }))
);
const StationZeroRoot = lazy(() =>
  import('./components/station/StationZeroRoot').then((m) => ({ default: m.StationZeroRoot }))
);

const FauxArtisteGame = lazy(() =>
  import('./components/games/FauxArtisteGame').then((m) => ({ default: m.FauxArtisteGame }))
);
const SpectreGame = lazy(() =>
  import('./components/games/SpectreGame').then((m) => ({ default: m.SpectreGame }))
);
const MegaBourseGame = lazy(() =>
  import('./components/games/MegaBourseGame').then((m) => ({ default: m.MegaBourseGame }))
);
const QuiDeNousGame = lazy(() =>
  import('./components/games/QuiDeNousGame').then((m) => ({ default: m.QuiDeNousGame }))
);
const LaQuestionGame = lazy(() =>
  import('./components/games/LaQuestionGame').then((m) => ({ default: m.LaQuestionGame }))
);
const TelephoneArabeGame = lazy(() =>
  import('./components/games/TelephoneArabeGame').then((m) => ({ default: m.TelephoneArabeGame }))
);
const ChocDesMotsGame = lazy(() =>
  import('./components/games/ChocDesMotsGame').then((m) => ({ default: m.ChocDesMotsGame }))
);
const ThermoQuizGame = lazy(() =>
  import('./components/games/ThermoQuizGame').then((m) => ({ default: m.ThermoQuizGame }))
);
const JustePrixGame = lazy(() =>
  import('./components/games/JustePrixGame').then((m) => ({ default: m.JustePrixGame }))
);
const LoupGarouGame = lazy(() =>
  import('./components/games/LoupGarouGame').then((m) => ({ default: m.LoupGarouGame }))
);
const ArcadeGamesView = lazy(() =>
  import('./components/games/ArcadeGamesView').then((m) => ({ default: m.ArcadeGamesView }))
);

function readInitialRoomFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('room') || '';
    return raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  } catch {
    return '';
  }
}

function readInitialTvFlag(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('tv') === '1';
  } catch {
    return false;
  }
}

function readInitialStationFlag(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('mode') === 'station';
  } catch {
    return false;
  }
}

export default function App() {
  const [stationMode, setStationMode] = useState(() => readInitialStationFlag());
  const [room, setRoom] = useState<RoomPublicState | null>(null);
  const [tvMode, setTvMode] = useState(false);
  const [chatBubbles, setChatBubbles] = useState<Record<string, ChatBubbleEvent>>({});
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [booting, setBooting] = useState(true);
  const [disconnected, setDisconnected] = useState(false);
  const [notice, setNotice] = useState<{ message: string; tone: 'info' | 'warn' | 'success' } | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [scoresOpen, setScoresOpen] = useState(false);
  const [souvenirsOpen, setSouvenirsOpen] = useState(false);
  const [settingsHubOpen, setSettingsHubOpen] = useState(false);
  const [remoteOpen, setRemoteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [muted, setMuted] = useState(() => isSoundMuted());
  const [musicMuted, setMusicMuted] = useState(() => isMusicMuted());
  const [liteMode, setLiteMode] = useState(() => isLiteMode());
  const [localSeasonalFx, setLocalSeasonalFx] = useState(() => loadPrefs().seasonalFx);
  const [perfectTrigger, setPerfectTrigger] = useState<string | null>(null);
  const lastPerfectKeyRef = useRef<string | null>(null);
  const lastGameStartedRef = useRef<string | null>(null);
  const lastGameOverRecordedRef = useRef<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const chatTimersRef = useRef<Map<string, number>>(new Map());

  const initialRoomCode = useMemo(() => readInitialRoomFromUrl(), []);
  const initialTvFlag = useMemo(() => readInitialTvFlag(), []);

  const showNotice = useCallback((message: string, tone: 'info' | 'warn' | 'success' = 'info') => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice({ message, tone });
    noticeTimerRef.current = window.setTimeout(() => {
      noticeTimerRef.current = null;
      setNotice(null);
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
        noticeTimerRef.current = null;
      }
    };
  }, []);

  const applyRoomState = useCallback((next: RoomPublicState) => {
    setRoom(next);
    setServerOffsetMs(next.serverTime - Date.now());
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const tryAutoRejoin = async () => {
      if (initialTvFlag && initialRoomCode.length === 4) {
        const res = await emitAck<{ roomCode: string; state: RoomPublicState }>('room:join-tv', {
          roomCode: initialRoomCode,
        });
        if (res.ok && res.data) {
          setTvMode(true);
          applyRoomState(res.data.state);
          setBooting(false);
          return;
        }
      }
      const saved = loadSession();
      if (!saved) {
        setBooting(false);
        return;
      }
      const res = await emitAck<CreateJoinResponse>('room:rejoin', {
        roomCode: saved.roomCode,
        playerToken: saved.playerToken,
      });
      if (res.ok && res.data) {
        applyRoomState(res.data.state);
      } else {
        saveSession(null);
      }
      setBooting(false);
    };

    const handleConnect = () => {
      setDisconnected(false);
      tryAutoRejoin();
    };

    const handleDisconnect = () => {
      setDisconnected(true);
    };

    const handleRoomState = (next: RoomPublicState) => {
      applyRoomState(next);
    };

    const handleNotice = (payload: { message: string; tone?: 'info' | 'warn' | 'success' }) => {
      if (payload?.message) showNotice(payload.message, payload.tone || 'info');
    };

    const handleChat = (event: ChatBubbleEvent) => {
      if (!event?.playerId || !event?.text) return;
      setChatBubbles((prev) => ({ ...prev, [event.playerId]: event }));
      const prevTimer = chatTimersRef.current.get(event.playerId);
      if (prevTimer) window.clearTimeout(prevTimer);
      const tid = window.setTimeout(() => {
        chatTimersRef.current.delete(event.playerId);
        setChatBubbles((prev) => {
          if (prev[event.playerId]?.id !== event.id) return prev;
          const copy = { ...prev };
          delete copy[event.playerId];
          return copy;
        });
      }, 4800);
      chatTimersRef.current.set(event.playerId, tid);
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('room:state', handleRoomState);
    socket.on('room:notice', handleNotice);
    socket.on('room:chat', handleChat);

    if (socket.connected) {
      handleConnect();
    } else {
      // Avoid hanging on booting forever if initial handshake is slow
      const fallback = window.setTimeout(() => setBooting(false), 1800);
      socket.once('connect', () => window.clearTimeout(fallback));
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('room:state', handleRoomState);
      socket.off('room:notice', handleNotice);
      socket.off('room:chat', handleChat);
      for (const tid of chatTimersRef.current.values()) {
        window.clearTimeout(tid);
      }
      chatTimersRef.current.clear();
    };
  }, [applyRoomState, showNotice, initialTvFlag, initialRoomCode]);

  // Keep URL query param synced with room code for easy sharing/refresh
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (room?.code) {
        if (url.searchParams.get('room') !== room.code) {
          url.searchParams.set('room', room.code);
          window.history.replaceState({}, '', url.toString());
        }
      }
    } catch {
      // Ignore history API restrictions
    }
  }, [room?.code]);

  // Apply battery-saver / lite mode class on document + sync sound pack
  useEffect(() => {
    applyLiteModeClass(liteMode);
  }, [liteMode]);

  useEffect(() => {
    const p = loadPrefs();
    setSoundPack(p.soundPack);
    void getAutoMuteHidden();
  }, []);

  // Keep screen awake during active game sessions
  useEffect(() => {
    if (!room || room.status !== 'playing') return;
    let wakeLock: { release?: () => Promise<void> } | null = null;
    const nav = navigator as unknown as { wakeLock?: { request: (type: 'screen') => Promise<{ release?: () => Promise<void> }> } };
    if (nav.wakeLock?.request) {
      nav.wakeLock.request('screen').then((lock) => { wakeLock = lock; }).catch(() => {});
    }
    return () => {
      wakeLock?.release?.().catch(() => {});
    };
  }, [room?.status]);

  // Instant resume when phone unlocks or tab returns to foreground
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const socket = getSocket();
      if (!socket.connected) {
        socket.connect();
        return;
      }
      const saved = loadSession();
      if (!saved) return;
      emitAck<CreateJoinResponse>('room:rejoin', {
        roomCode: saved.roomCode,
        playerToken: saved.playerToken,
      }).then((res) => {
        if (res.ok && res.data) applyRoomState(res.data.state);
      });
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [applyRoomState]);

  // Start dual-deck crossfading background music across all views (waits for first gesture if blocked)
  useEffect(() => {
    initBackgroundMusic();
  }, []);

  // Full-screen confetti + flash on personal perfect hit
  useEffect(() => {
    if (!room || room.status !== 'playing' || !room.activeGame) return;
    const g = room.activeGame;
    if (
      g.gameId !== 'thermo-quiz' &&
      g.gameId !== 'juste-prix'
    ) {
      return;
    }
    if (g.phase !== 'round_result') return;
    if (!g.perfectIds?.includes(room.myPlayerId)) return;
    const key = `${g.gameId}-${g.round}-${room.myPlayerId}`;
    if (lastPerfectKeyRef.current === key) return;
    lastPerfectKeyRef.current = key;
    setPerfectTrigger(key);
    const tid = window.setTimeout(() => setPerfectTrigger(null), 2400);
    return () => window.clearTimeout(tid);
  }, [room]);

  // Play game jingle when a game starts & record XP/achievements on game_over
  useEffect(() => {
    if (!room) return;
    if (room.status === 'playing' && room.activeGame) {
      const key = `${room.code}:${room.activeGame.gameId}`;
      if (lastGameStartedRef.current !== key) {
        lastGameStartedRef.current = key;
        recordRecentGame(room.activeGame.gameId);
        const seed = room.activeGame.gameId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        soundFx.gameJingle(seed);
      }
    }
    if (room.status === 'game_over') {
      const key = `${room.code}:${room.lastGameId}:${room.players.map((p) => p.score).join(',')}`;
      if (lastGameOverRecordedRef.current !== key) {
        lastGameOverRecordedRef.current = key;
        const ranked = [...room.players].sort((a, b) => b.score - a.score);
        const me = room.players.find((p) => p.id === room.myPlayerId);
        const winner = ranked[0];
        const title = GAME_CATALOG.find((g) => g.id === room.lastGameId)?.title || 'Partie';
        if (me && winner) {
          recordGameMatch(
            title,
            winner.name,
            me.score,
            winner.id === me.id,
            me.stats?.perfectHits ?? 0,
            room.lastGameId || undefined,
          );
        }
      }
    }
  }, [room]);

  const handleCreateRoom = async (profile: {
    name: string;
    avatar: string;
    photoUrl?: string;
    avatarFrame?: AvatarFrame;
    photoFilter?: PhotoFilter;
    color: string;
  }) => {
    const res = await emitAck<CreateJoinResponse>('room:create', profile);
    if (!res.ok || !res.data) {
      return res.error || 'Impossible de créer le salon.';
    }
    saveSession({
      roomCode: res.data.roomCode,
      playerId: res.data.playerId,
      playerToken: res.data.playerToken,
    });
    savePrefs({ lastRoomCode: res.data.roomCode });
    applyRoomState(res.data.state);
    return null;
  };

  const handleJoinRoom = async (
    roomCode: string,
    profile: {
      name: string;
      avatar: string;
      photoUrl?: string;
      avatarFrame?: AvatarFrame;
      photoFilter?: PhotoFilter;
      color: string;
    }
  ) => {
    const res = await emitAck<CreateJoinResponse>('room:join', { roomCode, ...profile });
    if (!res.ok || !res.data) {
      return res.error || 'Impossible de rejoindre ce salon.';
    }
    saveSession({
      roomCode: res.data.roomCode,
      playerId: res.data.playerId,
      playerToken: res.data.playerToken,
    });
    savePrefs({ lastRoomCode: res.data.roomCode });
    applyRoomState(res.data.state);
    return null;
  };

  const handleLeaveRoom = async () => {
    await emitAck('room:leave');
    saveSession(null);
    setRoom(null);
    setScoresOpen(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore
    }
  };

  const handleUpdateSettings = useCallback((patch: Partial<RoomSettings>) => {
    emitAck('room:update-settings', patch).then((res) => {
      if (!res.ok && res.error) showNotice(res.error, 'warn');
    });
  }, [showNotice]);

  const handleUpdateProfile = useCallback(async (patch: {
    avatar?: string;
    photoUrl?: string | null;
    avatarFrame?: AvatarFrame;
    photoFilter?: PhotoFilter;
    color?: string;
  }) => {
    const res = await emitAck('room:update-profile', patch);
    if (!res.ok) return res.error || 'Mise à jour impossible.';
    return null;
  }, []);

  const handleAddCustom = useCallback(async (
    type: 'faux-word' | 'spectre-scale' | 'bourse-theme' | 'qui-prompt' | 'choc-word',
    a: string,
    b?: string
  ) => {
    const res = await emitAck('room:add-custom', { type, a, b });
    if (!res.ok) return res.error || 'Erreur lors de l’ajout.';
    showNotice('Ajouté à la liste du salon !', 'success');
    return null;
  }, [showNotice]);

  const handleRemoveCustom = useCallback((
    type: 'faux-word' | 'spectre-scale' | 'bourse-theme' | 'qui-prompt' | 'choc-word',
    idOrIndex: string | number
  ) => {
    emitAck('room:remove-custom', { type, idOrIndex });
  }, []);

  const handleStartGame = useCallback(async (gameId: GameId) => {
    const res = await emitAck('game:start', { gameId });
    if (!res.ok) return res.error || 'Impossible de lancer la partie.';
    return null;
  }, []);

  const handleStartRoulette = useCallback(async () => {
    const res = await emitAck('room:roulette');
    if (!res.ok) return res.error || 'Impossible de lancer la roulette.';
    return null;
  }, []);

  const handleResetScores = useCallback(() => {
    emitAck('room:reset-scores');
  }, []);

  const handleAddBot = useCallback(async () => {
    const res = await emitAck('room:add-bot');
    if (!res.ok) showNotice(res.error || 'Impossible d’ajouter un bot.', 'warn');
  }, [showNotice]);

  const handleRemoveBot = useCallback((botId: string) => {
    emitAck('room:remove-bot', { botId }).then((res) => {
      if (!res.ok && res.error) showNotice(res.error, 'warn');
    });
  }, [showNotice]);

  const handleReturnLobby = useCallback(() => {
    emitAck('room:return-lobby').then((res) => {
      if (!res.ok && res.error) showNotice(res.error, 'warn');
    });
  }, [showNotice]);

  const handleSendChat = useCallback(async (text: string) => {
    const res = await emitAck('room:chat', { text });
    if (!res.ok && res.error) return res.error;
    return null;
  }, []);

  const handleStartTournament = useCallback(async (totalStages: number, mode: 'random' | 'ordered') => {
    const res = await emitAck('room:tournament-start', { totalStages, mode });
    if (!res.ok) return res.error || 'Impossible de lancer le tournoi.';
    return null;
  }, []);

  const handleNextTournamentStage = useCallback(() => {
    emitAck('room:tournament-next').then((res) => {
      if (!res.ok && res.error) showNotice(res.error, 'warn');
    });
  }, [showNotice]);

  const roomCode = room?.code;
  const handleEnterTv = useCallback(() => {
    if (!roomCode) return;
    setTvMode(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('room', roomCode);
      url.searchParams.set('tv', '1');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }
  }, [roomCode]);

  const handleExitTv = () => {
    setTvMode(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('tv');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }
    if (room?.isSpectator) {
      emitAck('room:leave-tv');
      setRoom(null);
    }
  };

  const handleNextRound = () => {
    emitAck('game:next-round');
  };

  const handleStrokeCommit = async (points: StrokePoint[]) => {
    const res = await emitAck('game:faux:stroke-commit', { points });
    return res.ok ? null : res.error || 'Erreur.';
  };

  const handleFauxVote = async (targetPlayerId: string) => {
    const res = await emitAck('game:faux:vote', { targetPlayerId });
    return res.ok ? null : res.error || 'Vote refusé.';
  };

  const handleFauxGuess = async (guess: string) => {
    const res = await emitAck('game:faux:guess', { guess });
    return res.ok ? null : res.error || 'Proposition invalide.';
  };

  const handleSpectreClue = async (mode: 'text' | 'oral', clue?: string) => {
    const res = await emitAck('game:spectre:clue', { mode, clue });
    return res.ok ? null : res.error || 'Erreur.';
  };

  const handleSpectreGuess = async (value: number) => {
    const res = await emitAck('game:spectre:guess', { value });
    return res.ok ? null : res.error || 'Erreur.';
  };

  const handleBourseDraft = async (payload: { title?: string; items?: BourseItem[]; lock?: boolean }) => {
    const res = await emitAck('game:bourse:draft', payload);
    return res.ok ? null : res.error || 'Erreur de sauvegarde.';
  };

  const handleBourseVote = async (aliasId: string, rating: 'cool' | 'meh' | 'nul') => {
    const res = await emitAck('game:bourse:vote', { aliasId, rating });
    return res.ok ? null : res.error || 'Vote impossible.';
  };

  const handleQuiPrompt = async (prompt: string) => {
    const res = await emitAck('game:qui:prompt', { prompt });
    return res.ok ? null : res.error || 'Envoi impossible.';
  };

  const handleQuiVote = async (targetPlayerId: string) => {
    const res = await emitAck('game:qui:vote', { targetPlayerId });
    return res.ok ? null : res.error || 'Vote impossible.';
  };

  const handleLoupNight = async (payload: { action: string; targetId?: string; targetId2?: string }) => {
    const res = await emitAck('game:loup:night', payload);
    return res.ok ? null : res.error || 'Action impossible.';
  };

  const handleLoupWitch = async (payload: { save?: boolean; poisonId?: string | null }) => {
    const res = await emitAck('game:loup:witch', payload);
    return res.ok ? null : res.error || 'Action impossible.';
  };

  const handleLoupVote = async (targetId: string) => {
    const res = await emitAck('game:loup:vote', { targetId });
    return res.ok ? null : res.error || 'Vote impossible.';
  };

  const handleLoupHunter = async (targetId: string) => {
    const res = await emitAck('game:loup:hunter', { targetId });
    return res.ok ? null : res.error || 'Tir impossible.';
  };

  const handleLoupAdvance = useCallback(() => {
    emitAck('game:loup:advance');
  }, []);

  const handleSetTeam = useCallback((playerId: string, team: TeamId) => {
    emitAck('room:set-team', { playerId, team });
  }, []);

  const handleBalanceTeams = useCallback(() => {
    emitAck('room:balance-teams');
  }, []);

  const handleVoteSkip = useCallback(() => {
    emitAck('game:skip-vote');
  }, []);

  const handleThermoGuess = useCallback((temp: number) => {
    emitAck('game:thermo:guess', { temp });
  }, []);

  const handlePrixGuess = useCallback((price: number) => {
    emitAck('game:prix:guess', { price });
  }, []);

  const handleArcadeAction = useCallback((value: unknown) => {
    emitAck('game:arcade:action', { value });
  }, []);

  const handleTransferHost = useCallback((targetId: string) => {
    emitAck('room:transfer-host', { targetId });
  }, []);

  const handleKickPlayer = useCallback((targetId: string) => {
    emitAck('room:kick', { targetId });
  }, []);

  const handleUnbanPlayer = useCallback((playerId: string) => {
    emitAck('room:unban', { playerId });
  }, []);

  const handleSetPause = useCallback((active: boolean, seconds = 180, label = 'Pause !') => {
    emitAck('room:pause', { active, seconds, label });
  }, []);

  const handleStartPoll = useCallback((options: GameId[]) => {
    emitAck('room:poll-start', { options, seconds: 20 });
  }, []);

  const handleVotePoll = useCallback((gameId: GameId) => {
    unlockAchievement('poll_vote');
    emitAck('room:poll-vote', { gameId });
  }, []);

  const handleApplause = useCallback(() => {
    emitAck('room:applause');
  }, []);

  const handleApplyPlaylist = useCallback((playlistId: PlaylistId) => {
    emitAck('room:apply-playlist', { playlistId }).then((res) => {
      if (res.ok) showNotice('Playlist chargée !', 'success');
    });
  }, [showNotice]);

  const handleImportQuizzes = useCallback((items: CustomQuizItem[]) => {
    emitAck('room:import-quizzes', { items });
  }, []);

  const handleStartMvpVote = useCallback(() => {
    emitAck('room:mvp-start');
  }, []);

  const handleVoteMvp = useCallback((targetId: string) => {
    emitAck('room:mvp-vote', { targetId });
  }, []);

  const isHost = Boolean(room && room.hostId === room.myPlayerId);
  const currentRulesGameId: GameId =
    room?.activeGame?.gameId || room?.settings.selectedGame || 'faux-artiste';

  useGamepad(
    {
      onConfirm: () => {
        if (room?.activeGame?.phase === 'round_result') {
          if (isHost) emitAck('game:next-round');
          else emitAck('game:skip-vote');
        }
      },
    },
    Boolean(room?.status === 'playing'),
  );

  const openStationZero = useCallback(() => {
    setStationMode(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('mode', 'station');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }
  }, []);

  const exitStationZero = useCallback(() => {
    setStationMode(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('mode');
      if (room?.code) {
        url.searchParams.set('room', room.code);
      } else {
        url.searchParams.delete('room');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }
  }, [room?.code]);

  if (stationMode) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-dvh bg-[#0B1024] text-slate-300 flex items-center justify-center text-sm">
              Chargement de Station Zéro...
            </div>
          }
        >
          <StationZeroRoot initialRoomCode={initialRoomCode} onBackToPlatform={exitStationZero} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (tvMode && room) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-dvh bg-tabletop text-slate-300 flex items-center justify-center text-sm">
              Chargement de l’écran TV...
            </div>
          }
        >
          <TvScreen
            room={room}
            serverOffsetMs={serverOffsetMs}
            chatBubbles={chatBubbles}
            onExitTv={handleExitTv}
          />
        </Suspense>
        <CountdownOverlay countdown={room.countdown || null} serverOffsetMs={serverOffsetMs} />
        <ReactionsOverlay displayOnly />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
    <div className="min-h-dvh overflow-x-clip bg-tabletop text-[#F1F3FA] flex flex-col">
      {/* Clean Minimal Top Bar: Brand left, Player Menu right */}
      <header className="sticky top-0 z-30 pt-safe bg-[#0E101E]/90 backdrop-blur-md border-b border-white/[0.06]">
        <div className="app-header-bar h-12 sm:h-14 max-w-6xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (room?.status === 'playing' && isHost) {
                  handleReturnLobby();
                }
              }}
              className="font-display font-extrabold text-sm sm:text-lg tracking-tight text-white whitespace-nowrap shrink-0 text-left"
            >
              JEUX1THEODORE
            </button>
            {room?.status === 'playing' && room.activeGame && (
              <span className="hidden md:inline text-xs font-medium text-slate-400 truncate">
                · {GAME_CATALOG.find((g) => g.id === room.activeGame?.gameId)?.title || ''}
              </span>
            )}
            {room?.tournament?.active && room.status === 'playing' && (
              <span className="hidden sm:inline text-xs font-medium text-[#DDD6FE] whitespace-nowrap tabular-nums">
                · Tournoi {room.tournament.currentStage}/{room.tournament.totalStages}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {room && room.status === 'playing' && (
              <button
                type="button"
                onClick={() => setScoresOpen(true)}
                className="min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 rounded-xl bg-[#171B30] hover:bg-[#202540] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                aria-label="Scores"
              >
                <Trophy className="w-3.5 h-3.5 text-[#F5B841]" />
                <span className="hidden sm:inline">Scores</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMusicMuted(toggleMusicMute())}
              aria-label={musicMuted ? 'Activer la musique' : 'Couper la musique'}
              aria-pressed={!musicMuted}
              title={musicMuted ? 'Activer la musique de fond' : 'Couper la musique de fond'}
              className={`relative min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] rounded-full sm:rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                musicMuted
                  ? 'bg-[#171B30]/70 hover:bg-[#202540] border-white/[0.08] text-slate-500'
                  : 'bg-[#171B30]/90 hover:bg-[#202540] border-[#38BDF8]/35 text-[#38BDF8]'
              }`}
            >
              <Music className="w-4 h-4" />
              {musicMuted && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute w-5 h-[2px] rotate-[-45deg] rounded-full bg-slate-400"
                />
              )}
            </button>

            <PlayerMenu
              me={room?.players.find((p) => p.id === room.myPlayerId)}
              roomCode={room?.code}
              inRoom={Boolean(room)}
              isHost={isHost}
              isPlaying={room?.status === 'playing'}
              hasSouvenirs={Boolean(room?.souvenirs && room.souvenirs.length > 0)}
              muted={muted}
              musicMuted={musicMuted}
              liteMode={liteMode}
              onToggleMuted={() => setMuted(toggleSoundMute())}
              onToggleMusic={() => setMusicMuted(toggleMusicMute())}
              onToggleLiteMode={() => setLiteMode(toggleLiteMode())}
              onOpenSettingsHub={() => setSettingsHubOpen(true)}
              onOpenRules={() => setRulesOpen(true)}
              onOpenScores={() => setScoresOpen(true)}
              onOpenSouvenirs={() => setSouvenirsOpen(true)}
              onEnterTv={handleEnterTv}
              onOpenRemote={() => setRemoteOpen(true)}
              onReturnLobby={handleReturnLobby}
              onLeaveRoom={handleLeaveRoom}
            />
          </div>
        </div>
      </header>

      {/* Non-overlapping stacked top notifications (reconnect / notice / pause) */}
      <div className="pointer-events-none fixed top-[calc(3.25rem+env(safe-area-inset-top))] sm:top-[calc(3.75rem+env(safe-area-inset-top))] inset-x-3 z-40 flex flex-col items-center gap-2">
        <AnimatePresence>
          {(disconnected || notice) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-auto px-4 py-2 rounded-xl bg-[#202540]/95 border border-[#F5B841]/50 text-xs sm:text-sm font-medium text-white shadow-xl max-w-[92vw] text-center backdrop-blur-md"
            >
              {disconnected
                ? 'Connexion perdue — reconnexion automatique en cours...'
                : notice?.message}
            </motion.div>
          )}
        </AnimatePresence>

        {room?.pauseBreak?.active && (
          <div className="pointer-events-auto flex items-center justify-center gap-3 rounded-2xl border border-amber-400/50 bg-[#1B1F3A]/95 px-4 py-2.5 text-center text-xs sm:text-sm font-bold text-amber-100 shadow-2xl backdrop-blur-md max-w-md w-full">
            <span className="truncate">☕ {room.pauseBreak.label || 'Pause en cours…'}</span>
            {isHost && (
              <button
                type="button"
                onClick={() => handleSetPause(false)}
                className="shrink-0 rounded-lg bg-emerald-400 px-2.5 py-1 text-xs font-black text-slate-950"
              >
                Reprendre
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0">
        {booting ? (
          <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-400">
            Chargement du salon...
          </div>
        ) : !room ? (
          <HomeScreen
            initialRoomCode={initialRoomCode}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
          />
        ) : room.status === 'lobby' ? (
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-400">
                Chargement du salon...
              </div>
            }
          >
            <LobbyScreen
              room={room}
              chatBubbles={chatBubbles}
              onSendChat={handleSendChat}
              onEnterTv={handleEnterTv}
              onStartTournament={handleStartTournament}
              onUpdateSettings={handleUpdateSettings}
              onUpdateProfile={handleUpdateProfile}
              onAddCustom={handleAddCustom}
              onRemoveCustom={handleRemoveCustom}
              onStartGame={handleStartGame}
              onStartRoulette={handleStartRoulette}
              onResetScores={handleResetScores}
              onAddBot={handleAddBot}
              onRemoveBot={handleRemoveBot}
              onOpenStationZero={openStationZero}
              onSetTeam={handleSetTeam}
              onBalanceTeams={handleBalanceTeams}
              onOpenSouvenirs={() => setSouvenirsOpen(true)}
              onTransferHost={handleTransferHost}
              onKickPlayer={handleKickPlayer}
              onApplyPlaylist={handleApplyPlaylist}
              onOpenRemote={() => setRemoteOpen(true)}
              onOpenRulesForGame={(gameId) => {
                savePrefs({ lastRulesGameId: gameId });
                setRulesOpen(true);
              }}
            />
          </Suspense>
        ) : room.status === 'game_over' ? (
          <PodiumView
            players={room.players}
            lastGameId={room.lastGameId}
            isHost={isHost}
            rouletteAutoNext={room.settings.rouletteAutoNext}
            teamMode={room.settings.teamMode}
            tournament={room.tournament}
            onReplay={() => {
              if (room.lastGameId) {
                handleStartGame(room.lastGameId);
              }
            }}
            onSpinRoulette={() => {
              handleStartRoulette().then((err) => {
                if (err) showNotice(err, 'warn');
              });
            }}
            onNextTournamentStage={handleNextTournamentStage}
            onReturnLobby={handleReturnLobby}
            onOpenSouvenirs={() => setSouvenirsOpen(true)}
            onOpenShare={() => setShareOpen(true)}
          />
        ) : room.activeGame ? (
          <ErrorBoundary onReturnLobby={isHost ? handleReturnLobby : undefined}>
          <Suspense
            fallback={
              <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-400">
                Chargement du jeu...
              </div>
            }
          >
            {room.activeGame.gameId === 'faux-artiste' ? (
              <FauxArtisteGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onStrokeCommit={handleStrokeCommit}
                onSkipReveal={() => emitAck('game:faux:skip-reveal')}
                onVote={handleFauxVote}
                onSubmitGuess={handleFauxGuess}
                onNextRound={handleNextRound}
              />
            ) : room.activeGame.gameId === 'spectre' ? (
              <SpectreGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onSubmitClue={handleSpectreClue}
                onSubmitGuess={handleSpectreGuess}
                onNextRound={handleNextRound}
              />
            ) : room.activeGame.gameId === 'mega-bourse' ? (
              <MegaBourseGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onUpdateDraft={handleBourseDraft}
                onSpotlight={(index) => emitAck('game:bourse:spotlight', { index })}
                onStartVoting={() => emitAck('game:bourse:start-voting')}
                onVote={handleBourseVote}
                onRevealNext={() => emitAck('game:bourse:reveal-next')}
                onNextRound={handleNextRound}
              />
            ) : room.activeGame.gameId === 'qui-de-nous' ? (
              <QuiDeNousGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onSubmitPrompt={handleQuiPrompt}
                onVote={handleQuiVote}
                onNextRound={handleNextRound}
              />
            ) : room.activeGame.gameId === 'la-question' ? (
              <LaQuestionGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onNextRound={handleNextRound}
              />
            ) : room.activeGame.gameId === 'telephone-arabe' ? (
              <TelephoneArabeGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onNextRound={handleNextRound}
              />
            ) : room.activeGame.gameId === 'choc-des-mots' ? (
              <ChocDesMotsGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onNextRound={handleNextRound}
              />
            ) : room.activeGame.gameId === 'thermo-quiz' ? (
              <ThermoQuizGame
                room={room}
                game={room.activeGame}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onSubmitGuess={handleThermoGuess}
                onNextRound={handleNextRound}
                onVoteSkip={handleVoteSkip}
              />
            ) : room.activeGame.gameId === 'juste-prix' ? (
              <JustePrixGame
                room={room}
                game={room.activeGame}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onSubmitGuess={handlePrixGuess}
                onNextRound={handleNextRound}
                onVoteSkip={handleVoteSkip}
              />
            ) : room.activeGame.gameId === 'loup-garou' ? (
              <LoupGarouGame
                game={room.activeGame}
                players={room.players}
                myPlayerId={room.myPlayerId}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onNightAction={handleLoupNight}
                onWitchAction={handleLoupWitch}
                onDayVote={handleLoupVote}
                onHunterShoot={handleLoupHunter}
                onAdvancePhase={handleLoupAdvance}
                onPlayAgain={handleNextRound}
              />
            ) : (
              <ArcadeGamesView
                room={room}
                game={room.activeGame as ArcadeGamePublicState}
                isHost={isHost}
                serverOffsetMs={serverOffsetMs}
                onAction={handleArcadeAction}
                onNextRound={handleNextRound}
                onVoteSkip={handleVoteSkip}
              />
            )}
          </Suspense>
          </ErrorBoundary>
        ) : null}
      </main>

      <RouletteOverlay roulette={room?.roulette || null} serverOffsetMs={serverOffsetMs} />
      <CountdownOverlay countdown={room?.countdown || null} serverOffsetMs={serverOffsetMs} />
      <PerfectHitOverlay triggerKey={perfectTrigger} />

      <RulesModal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        initialGameId={currentRulesGameId}
      />

      {room && (
        <>
          <ScoreboardDrawer
            open={scoresOpen}
            onClose={() => setScoresOpen(false)}
            players={room.players}
            myPlayerId={room.myPlayerId}
            isHost={isHost}
            teamMode={room.settings.teamMode}
            onResetScores={handleResetScores}
          />
          <SouvenirGalleryModal
            open={souvenirsOpen}
            roomCode={room.code}
            souvenirs={room.souvenirs || []}
            onClose={() => setSouvenirsOpen(false)}
          />
          {remoteOpen && (
            <TvRemoteModal
              room={room}
              onClose={() => setRemoteOpen(false)}
              onUpdatePartyTitle={(partyTitle) => handleUpdateSettings({ partyTitle })}
              onSetPause={handleSetPause}
              onStartPoll={handleStartPoll}
              onApplause={handleApplause}
              onNextRound={handleNextRound}
            />
          )}
          {shareOpen && (
            <PodiumShareModal
              room={room}
              gameTitle={GAME_CATALOG.find((g) => g.id === room.lastGameId)?.title || 'Soirée'}
              onClose={() => setShareOpen(false)}
              onStartMvpVote={handleStartMvpVote}
              onVoteMvp={handleVoteMvp}
            />
          )}
          {room.audiencePoll?.active && (
            <div className="fixed bottom-[calc(4.35rem+env(safe-area-inset-bottom))] left-3 z-40 w-56 sm:w-64 rounded-2xl border border-sky-400/50 bg-[#141729]/95 p-3 shadow-2xl backdrop-blur-md">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sky-300 mb-2">
                Vote du prochain jeu
              </p>
              <div className="space-y-1.5">
                {room.audiencePoll.options.map((gid) => {
                  const title = GAME_CATALOG.find((x) => x.id === gid)?.title || gid;
                  const mine = room.audiencePoll!.votesByVoter[room.myPlayerId] === gid;
                  return (
                    <button
                      key={gid}
                      type="button"
                      onClick={() => handleVotePoll(gid)}
                      className={`w-full rounded-xl border px-2.5 py-1.5 text-left text-xs font-bold transition ${
                        mine ? 'border-sky-400 bg-sky-500/25 text-white' : 'border-white/10 bg-white/5 text-white/85 hover:bg-white/12'
                      }`}
                    >
                      {title}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <ReactionsOverlay
            offsetBottom={room.status === 'playing' || (room.status === 'lobby' && isHost)}
            onSendPhrase={room.status === 'playing' ? handleSendChat : undefined}
            onApplause={room.status === 'playing' ? handleApplause : undefined}
          />
        </>
      )}

      {settingsHubOpen && (
        <SettingsHubModal
          room={room}
          isHost={isHost}
          onClose={() => {
            setSettingsHubOpen(false);
            setLocalSeasonalFx(loadPrefs().seasonalFx);
          }}
          onUpdateSettings={handleUpdateSettings}
          onApplyPlaylist={handleApplyPlaylist}
          onImportQuizzes={handleImportQuizzes}
          onUnbanPlayer={handleUnbanPlayer}
        />
      )}

      <SeasonalOverlay effect={room?.settings.seasonalFx && room.settings.seasonalFx !== 'none' ? room.settings.seasonalFx : localSeasonalFx} />
      <OfflineIndicator />
    </div>
    </ErrorBoundary>
  );
}
