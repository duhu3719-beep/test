import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { motion } from 'framer-motion';
import { Crown, LogOut, Maximize2, Minimize2, QrCode, Trophy, Tv, Users } from 'lucide-react';
import type { ChatBubbleEvent, RoomPublicState, StrokePoint } from '../shared/types';
import { GAME_CATALOG } from '../shared/constants';
import { getSocket } from '../lib/socket';
import { loadPrefs, savePrefs } from '../lib/preferences';
import { PlayerAvatar } from './ui/PlayerAvatar';
import { TimerBar } from './ui/TimerBar';
import { PodiumView } from './ui/PodiumView';
import { QrCodeModal } from './ui/QrCodeModal';
import { QuizSceneArt } from './games/QuizSceneArt';

interface TvScreenProps {
  room: RoomPublicState;
  serverOffsetMs: number;
  chatBubbles: Record<string, ChatBubbleEvent>;
  onExitTv: () => void;
}

export function TvScreen({ room, serverOffsetMs, chatBubbles, onExitTv }: TvScreenProps) {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tvZoom, setTvZoom] = useState<number>(() => loadPrefs().tvZoom || 1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const staticCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewRef = useRef<{ color: string; points: StrokePoint[] } | null>(null);
  const rafRef = useRef<number | null>(null);
  const staticKeyRef = useRef<string>('');

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    let wakeLock: { release?: () => Promise<void> } | null = null;
    const nav = navigator as unknown as { wakeLock?: { request: (type: 'screen') => Promise<{ release?: () => Promise<void> }> } };
    if (nav.wakeLock?.request) {
      nav.wakeLock.request('screen').then((l) => { wakeLock = l; }).catch(() => {});
    }
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      wakeLock?.release?.().catch(() => {});
    };
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
  };

  const cycleTvZoom = () => {
    const next = tvZoom === 1 ? 1.08 : tvZoom > 1 ? 0.92 : 1;
    setTvZoom(next);
    savePrefs({ tvZoom: next });
  };

  const inviteUrl = `${window.location.origin}/?room=${room.code}`;
  const activeMeta = GAME_CATALOG.find((g) => g.id === (room.activeGame?.gameId || room.settings.selectedGame));
  const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score || b.gold - a.gold);
  const redScore = room.players.filter((p) => p.team === 'red').reduce((s, p) => s + p.score, 0);
  const blueScore = room.players.filter((p) => p.team === 'blue').reduce((s, p) => s + p.score, 0);
  const connectedCount = Math.max(1, room.players.filter((p) => p.connected).length);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(inviteUrl, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0E101E', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrUrl(url);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [inviteUrl]);

  const compositeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const staticCanvas = staticCanvasRef.current;
    if (!canvas || !staticCanvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.drawImage(staticCanvas, 0, 0);

    const preview = previewRef.current;
    if (preview && preview.points.length > 0) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 7;
      ctx.strokeStyle = preview.color;
      ctx.beginPath();
      ctx.moveTo(preview.points[0].x * w, preview.points[0].y * h);
      for (let i = 1; i < preview.points.length; i++) {
        ctx.lineTo(preview.points[i].x * w, preview.points[i].y * h);
      }
      if (preview.points.length === 1) {
        ctx.lineTo(preview.points[0].x * w + 0.5, preview.points[0].y * h + 0.5);
      }
      ctx.stroke();
    }
  }, []);

  const scheduleComposite = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      compositeCanvas();
    });
  }, [compositeCanvas]);

  // Cache committed Faux Artiste strokes onto an offscreen canvas
  const fauxGame = room.activeGame?.gameId === 'faux-artiste' ? room.activeGame : null;
  useEffect(() => {
    if (!fauxGame || !canvasRef.current) {
      staticKeyRef.current = '';
      previewRef.current = null;
      return;
    }
    const w = canvasRef.current.width;
    const h = canvasRef.current.height;
    const lastId = fauxGame.strokes.length > 0 ? fauxGame.strokes[fauxGame.strokes.length - 1].id : '';
    const nextKey = `${fauxGame.round}:${fauxGame.strokes.length}:${lastId}`;

    if (!staticCanvasRef.current) {
      staticCanvasRef.current = document.createElement('canvas');
    }
    const staticCanvas = staticCanvasRef.current;
    if (staticCanvas.width !== w || staticCanvas.height !== h) {
      staticCanvas.width = w;
      staticCanvas.height = h;
      staticKeyRef.current = '';
    }

    if (staticKeyRef.current !== nextKey) {
      staticKeyRef.current = nextKey;
      // Clear preview once the stroke is committed
      previewRef.current = null;
      const sctx = staticCanvas.getContext('2d');
      if (sctx) {
        sctx.fillStyle = '#FFFFFF';
        sctx.fillRect(0, 0, w, h);

        sctx.fillStyle = '#E2E8F0';
        for (let x = 24; x < w; x += 36) {
          for (let y = 24; y < h; y += 36) {
            sctx.fillRect(x, y, 2, 2);
          }
        }

        sctx.lineCap = 'round';
        sctx.lineJoin = 'round';
        sctx.lineWidth = 7;

        for (const stroke of fauxGame.strokes) {
          if (stroke.points.length === 0) continue;
          sctx.strokeStyle = stroke.color;
          sctx.beginPath();
          sctx.moveTo(stroke.points[0].x * w, stroke.points[0].y * h);
          for (let i = 1; i < stroke.points.length; i++) {
            sctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
          }
          if (stroke.points.length === 1) {
            sctx.lineTo(stroke.points[0].x * w + 0.5, stroke.points[0].y * h + 0.5);
          }
          sctx.stroke();
        }
      }
    }

    scheduleComposite();
  }, [fauxGame, scheduleComposite]);

  // Live 60fps stroke preview subscription for TV spectators
  const isFauxActive = Boolean(fauxGame);
  useEffect(() => {
    if (!isFauxActive) return;
    const socket = getSocket();
    const handlePreview = (payload: { playerId: string; color: string; points: StrokePoint[] }) => {
      if (!payload?.points?.length) return;
      previewRef.current = { color: payload.color, points: payload.points };
      scheduleComposite();
    };
    socket.on('game:faux:stroke-preview', handlePreview);
    return () => {
      socket.off('game:faux:stroke-preview', handlePreview);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isFauxActive, scheduleComposite]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // ignore
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const getPlayer = (id: string | null) => room.players.find((p) => p.id === id);

  return (
    <div
      className="h-dvh overflow-hidden bg-tabletop text-white flex flex-col px-4 sm:px-6 py-3 gap-3"
      style={{ fontSize: `${Math.round(tvZoom * 100)}%` }}
    >
      {/* TV Top Bar */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-[#2C3354]/80 pb-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="inline-flex items-center gap-2 rounded-xl bg-[#F5B841]/15 border border-[#F5B841]/40 px-3 py-1.5 text-[#F5B841] font-extrabold text-xs sm:text-sm shrink-0">
            <Tv className="h-4 w-4" />
            ÉCRAN TV
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight truncate">
            {room.settings.partyTitle || 'JEUX1THEODORE'}
          </h1>
          {room.tournament?.active && (
            <span className="rounded-xl bg-[#A78BFA]/20 border border-[#A78BFA]/45 px-3 py-1.5 text-xs font-bold text-[#DDD6FE]">
              <Trophy className="inline h-3.5 w-3.5 mr-1" />
              Tournoi {room.tournament.currentStage}/{room.tournament.totalStages}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="flex items-center gap-3 rounded-2xl bg-[#171B30] hover:bg-[#202540] border border-[#2C3354] px-3.5 py-2 transition"
          >
            {qrUrl ? (
              <img src={qrUrl} alt="QR" className="h-10 w-10 rounded-lg bg-white p-0.5" />
            ) : (
              <QrCode className="h-6 w-6 text-[#F5B841]" />
            )}
            <div className="text-left">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Code</p>
              <p className="font-mono text-xl font-extrabold tracking-[0.2em] text-[#FF6B57] leading-none">
                {room.code}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={cycleTvZoom}
            title="Ajuster la taille d’affichage TV"
            className="min-h-[44px] px-3 rounded-xl bg-[#202540] hover:bg-[#2A3154] border border-[#2C3354] text-xs font-mono font-bold text-slate-200 transition"
          >
            {Math.round(tvZoom * 100)}%
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
            title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#202540] hover:bg-[#2A3154] border border-[#2C3354] text-slate-200 inline-flex items-center justify-center transition"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onExitTv}
            className="min-h-[44px] px-4 rounded-xl bg-[#202540] hover:bg-[#2A3154] border border-[#2C3354] text-sm font-semibold text-slate-200 flex items-center gap-2 transition"
          >
            <LogOut className="h-4 w-4" />
            Quitter TV
          </button>
        </div>
      </header>

      {/* LOBBY TV VIEW */}
      {room.status === 'lobby' && (
        <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-5 items-center max-w-7xl mx-auto w-full">
          <div className="lg:col-span-5 flex flex-col items-center text-center gap-4 rounded-3xl bg-[#171B30] border border-[#2C3354] p-6 shadow-2xl">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#F5B841]">
              Scannez pour rejoindre la partie
            </p>
            <div className="rounded-3xl bg-white p-3 shadow-xl w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center">
              {qrUrl ? (
                <img src={qrUrl} alt={`QR code ${room.code}`} className="w-full h-full object-contain" />
              ) : (
                <QrCode className="h-16 w-16 text-slate-400" />
              )}
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Ou entrez le code</p>
              <p className="font-mono text-5xl sm:text-6xl font-extrabold tracking-[0.25em] text-white">
                {room.code}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-3xl font-extrabold flex items-center gap-3">
                <Users className="h-7 w-7 text-[#34D399]" />
                {room.players.length} / 12 joueurs prêts
              </h2>
              {activeMeta && (
                <span className="text-sm font-bold text-slate-300">
                  Jeu choisi : <strong className="text-white">{activeMeta.title}</strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {room.players.map((p) => {
                const bubble = chatBubbles[p.id];
                return (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative flex flex-col items-center gap-3 rounded-2xl bg-[#171B30] border border-[#2C3354] p-5 text-center"
                  >
                    {bubble && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20 max-w-[160px] rounded-xl bg-white px-2.5 py-1 text-xs font-bold text-[#0E101E] shadow-lg whitespace-nowrap truncate">
                        {bubble.text}
                      </div>
                    )}
                    <PlayerAvatar
                      avatar={p.avatar}
                      photoUrl={p.photoUrl}
                      frame={p.avatarFrame}
                      photoFilter={p.photoFilter}
                      isLeader={p.isLeader}
                      color={p.color}
                      name={p.name}
                      size="xl"
                    />
                    <div className="min-w-0 w-full">
                      <p className="font-display text-lg font-extrabold truncate flex items-center justify-center gap-1">
                        {p.name}
                        {p.isHost && <Crown className="h-4 w-4 text-[#F5B841] shrink-0" />}
                      </p>
                      <p className="text-xs text-slate-400 font-mono tabular-nums">
                        {p.score} pts
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER / PODIUM TV VIEW */}
      {room.status === 'game_over' && (
        <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center">
          <PodiumView
            players={room.players}
            lastGameId={room.lastGameId}
            isHost={false}
            teamMode={room.settings.teamMode}
            tournament={room.tournament}
            onReplay={() => undefined}
            onReturnLobby={() => undefined}
          />
        </div>
      )}

      {/* ACTIVE GAME TV VIEW */}
      {room.status === 'playing' && room.activeGame && (
        <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-7xl mx-auto w-full items-stretch">
          {/* Main Big Stage */}
          <div className="lg:col-span-9 min-h-0 overflow-y-auto rounded-3xl bg-[#171B30] border border-[#2C3354] p-4 sm:p-6 space-y-4 shadow-2xl flex flex-col justify-center">
            {room.activeGame.phaseEndsAt && room.activeGame.phaseDurationMs > 0 && (
              <TimerBar
                endsAt={room.activeGame.phaseEndsAt}
                durationMs={room.activeGame.phaseDurationMs}
                serverOffsetMs={serverOffsetMs}
                label={activeMeta?.title || 'En cours'}
              />
            )}

            {room.activeGame.gameId === 'faux-artiste' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-[#FF6B57] font-bold">
                      Le Faux Artiste · Thème
                    </p>
                    <h2 className="font-display text-4xl font-extrabold">{room.activeGame.theme}</h2>
                  </div>
                  {room.activeGame.phase === 'round_result' && room.activeGame.revealedWord && (
                    <div className="rounded-2xl bg-[#34D399]/15 border border-[#34D399]/40 px-4 py-2 text-right">
                      <p className="text-[11px] uppercase text-[#34D399] font-bold">Mot secret</p>
                      <p className="font-display text-2xl font-extrabold text-white">
                        {room.activeGame.revealedWord}
                      </p>
                    </div>
                  )}
                </div>
                <canvas
                  ref={canvasRef}
                  width={900}
                  height={560}
                  className="w-full aspect-[16/10] rounded-2xl border-4 border-[#2C3354] bg-white shadow-inner"
                />
              </div>
            )}

            {room.activeGame.gameId === 'spectre' && (
              <div className="text-center space-y-6 py-6">
                <p className="text-sm uppercase tracking-widest text-[#F5B841] font-bold">
                  Le Spectre · Manche {room.activeGame.round}/{room.activeGame.totalRounds}
                </p>
                <div className="flex items-center justify-between gap-4 max-w-3xl mx-auto">
                  <div className="flex-1 rounded-2xl bg-[#FF6B57]/15 border border-[#FF6B57]/40 p-5 text-2xl font-extrabold">
                    {room.activeGame.scale.left}
                  </div>
                  <span className="text-slate-400 font-bold text-xl">↔</span>
                  <div className="flex-1 rounded-2xl bg-[#34D399]/15 border border-[#34D399]/40 p-5 text-2xl font-extrabold">
                    {room.activeGame.scale.right}
                  </div>
                </div>
                {room.activeGame.clue && (
                  <div className="rounded-2xl bg-[#0E101E] border border-[#2C3354] px-6 py-4 inline-block">
                    <p className="text-xs uppercase text-slate-400 mb-1">Indice du Voyant</p>
                    <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#F5B841]">
                      « {room.activeGame.clue} »
                    </p>
                  </div>
                )}
                {room.activeGame.target !== null && (
                  <div className="space-y-2">
                    <p className="font-display text-4xl font-extrabold text-[#34D399]">
                      Cible exacte : {room.activeGame.target} / 10
                    </p>
                    {room.activeGame.guesses && Object.keys(room.activeGame.guesses).length > 0 && (() => {
                      const vals = Object.values(room.activeGame.guesses);
                      const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
                      return (
                        <p className="text-lg text-slate-300 font-semibold">
                          Moyenne du groupe : <span className="font-mono text-[#F5B841]">{avg.toFixed(1).replace('.', ',')} / 10</span>
                        </p>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}

            {room.activeGame.gameId === 'qui-de-nous' && (
              <div className="text-center space-y-6 py-8">
                <p className="text-sm uppercase tracking-widest text-[#38BDF8] font-bold">
                  Qui de nous ? · Manche {room.activeGame.round}/{room.activeGame.totalRounds}
                </p>
                {room.activeGame.phase === 'choosing' ? (
                  <h2 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight max-w-3xl mx-auto">
                    {getPlayer(room.activeGame.chooserId)?.name || 'Un joueur'} choisit le thème…
                  </h2>
                ) : (
                  <>
                    <h2 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight max-w-3xl mx-auto">
                      {room.activeGame.prompt}
                    </h2>
                    {room.activeGame.phase === 'voting' ? (
                      <p className="text-xl text-slate-300">
                        {room.activeGame.votedIds.length} / {room.players.filter((p) => p.connected).length} ont voté…
                      </p>
                    ) : (
                      <div className="flex flex-wrap justify-center gap-4">
                        {room.activeGame.winnerIds.map((id) => {
                          const wp = getPlayer(id);
                          if (!wp) return null;
                          return (
                            <div key={id} className="flex items-center gap-3 rounded-2xl bg-[#38BDF8]/15 border border-[#38BDF8]/50 px-5 py-3">
                              <PlayerAvatar avatar={wp.avatar} photoUrl={wp.photoUrl} frame={wp.avatarFrame} photoFilter={wp.photoFilter} isLeader={wp.isLeader} color={wp.color} size="lg" />
                              <span className="font-display text-3xl font-extrabold">{wp.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {room.activeGame.gameId === 'la-question' && (
              <div className="text-center space-y-6 py-6">
                <p className="text-sm uppercase tracking-widest text-[#FB7185] font-bold">
                  La Question · Vérité ou Gage
                </p>
                {room.activeGame.phase === 'writing' ? (
                  <h2 className="font-display text-4xl font-extrabold">
                    Chacun écrit sa question… ({room.activeGame.writtenIds.length}/{room.players.filter((p) => p.connected).length})
                  </h2>
                ) : (
                  <div className="space-y-5">
                    {room.activeGame.activeQuestion && (
                      <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-tight max-w-3xl mx-auto">
                        « {room.activeGame.activeQuestion} »
                      </h2>
                    )}
                    {room.activeGame.activeAnswerText && (
                      <p className="text-2xl text-[#34D399] font-bold">
                        Réponse : {room.activeGame.activeAnswerText}
                      </p>
                    )}
                    {room.activeGame.activeDareText && (
                      <p className="text-2xl text-[#F5B841] font-bold">
                        Gage : {room.activeGame.activeDareText}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {room.activeGame.gameId === 'telephone-arabe' && (
              <div className="space-y-5 py-4">
                <p className="text-sm uppercase tracking-widest text-[#A78BFA] font-bold text-center">
                  Téléphone Cassé · Tour {room.activeGame.turn}/{room.activeGame.totalTurns}
                </p>
                {room.activeGame.phase === 'writing' ? (
                  <h2 className="font-display text-4xl font-extrabold text-center">
                    Les histoires se forment dans l’ombre… ({room.activeGame.submittedIds.length}/{room.players.filter((p) => p.connected).length})
                  </h2>
                ) : (
                  (() => {
                    const story = room.activeGame.stories[room.activeGame.revealStoryIndex];
                    if (!story) return null;
                    return (
                      <div className="space-y-4 max-w-3xl mx-auto">
                        <h2 className="font-display text-3xl font-extrabold text-center">{story.label}</h2>
                        {story.starter && (
                          <p className="text-lg text-slate-400 italic text-center">« {story.starter} »</p>
                        )}
                        <div className="space-y-3">
                          {story.segments.map((seg, i) => {
                            const author = getPlayer(seg.authorId);
                            return (
                              <div key={i} className="rounded-2xl bg-[#0E101E] border border-[#2C3354] p-4 flex items-start gap-3">
                                {author && (
                                  <PlayerAvatar avatar={author.avatar} photoUrl={author.photoUrl} frame={author.avatarFrame} photoFilter={author.photoFilter} color={author.color} size="md" />
                                )}
                                <p className="text-xl sm:text-2xl font-medium text-white leading-snug">{seg.text}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            )}

            {room.activeGame.gameId === 'choc-des-mots' && (
              <div className="text-center space-y-6 py-8">
                <p className="text-sm uppercase tracking-widest text-[#FB923C] font-bold">
                  Choc des Mots · Manche {room.activeGame.round}/{room.activeGame.totalRounds}
                </p>
                <div className="space-y-1">
                  <p className="text-xs uppercase text-slate-400">Mot de départ</p>
                  <h2 className="font-display text-5xl sm:text-6xl font-extrabold text-white">
                    {room.activeGame.promptWord}
                  </h2>
                </div>
                {room.activeGame.phase === 'rating' && room.activeGame.currentEntry && (
                  <div className="rounded-3xl bg-[#0E101E] border-2 border-[#FB923C]/60 px-10 py-8 inline-block shadow-2xl">
                    <p className="text-xs uppercase text-[#FB923C] mb-2">
                      Mot {room.activeGame.currentIndex + 1}/{room.activeGame.totalEntries}
                    </p>
                    <p className="font-display text-5xl font-extrabold">
                      {room.activeGame.currentEntry.word}
                    </p>
                  </div>
                )}
                {room.activeGame.phase === 'submitting' && (
                  <p className="text-2xl text-slate-300">
                    {room.activeGame.submittedIds.length} / {room.players.filter((p) => p.connected).length} mots proposés…
                  </p>
                )}
              </div>
            )}

            {room.activeGame.gameId === 'mega-bourse' && (() => {
              const g = room.activeGame;
              const current = g.pouches[g.spotlightIndex];
              const currentItem = current?.items[0];
              return (
                <div className="text-center space-y-5 py-6">
                  <p className="text-sm uppercase tracking-widest text-[#34D399] font-bold">
                    Méga Bourse · Manche {g.round}/{g.totalRounds}
                  </p>
                  {g.theme && (
                    <h2 className="font-display text-3xl sm:text-4xl font-extrabold">
                      {g.theme}
                    </h2>
                  )}
                  {g.phase === 'building' ? (
                    <p className="text-2xl text-slate-300">
                      {g.lockedIds.length} / {room.players.filter((p) => p.connected).length} propositions prêtes…
                    </p>
                  ) : g.phase === 'voting' && current && currentItem ? (
                    <div className="max-w-2xl mx-auto space-y-4">
                      <p className="text-sm font-mono text-[#F5B841] font-bold">
                        Création {g.spotlightIndex + 1}/{g.pouches.length} · {g.currentRatingsCount}/{g.currentEligibleVoters} votes
                      </p>
                      <div className="rounded-3xl bg-[#0E101E] border border-[#2C3354] p-6 sm:p-8 flex items-center justify-center min-h-[260px]">
                        {currentItem.kind === 'image' && currentItem.imageUrl ? (
                          <img
                            src={currentItem.imageUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="max-h-80 w-full object-contain rounded-2xl"
                          />
                        ) : (
                          <p className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-tight">
                            {currentItem.text || '—'}
                          </p>
                        )}
                      </div>
                      <p className="text-lg font-semibold text-slate-300">
                        Votez sur vos téléphones : Cool · Meh · Nul
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
                      {[...g.pouches]
                        .sort((a, b) => (b.pointsEarned ?? 0) - (a.pointsEarned ?? 0))
                        .map((pouch) => {
                          const owner = room.players.find((pl) => pl.id === pouch.ownerId);
                          const it = pouch.items[0];
                          return (
                            <div
                              key={pouch.aliasId}
                              className={`rounded-2xl bg-[#0E101E] border p-4 space-y-2 ${
                                pouch.isWinner ? 'border-[#F5B841]' : 'border-[#2C3354]'
                              }`}
                            >
                              <p className="text-xs font-bold text-[#F5B841]">
                                {owner?.name || pouch.label}{pouch.isWinner ? ' 👑' : ''}
                              </p>
                              <p className="font-display text-base font-extrabold text-white truncate">
                                {it?.kind === 'image' ? 'Image proposée' : it?.text || '—'}
                              </p>
                              <p className="text-xs font-mono text-slate-300">
                                {pouch.coolCount ?? 0} Cool · {pouch.mehCount ?? 0} Meh · {pouch.nulCount ?? 0} Nul → +{pouch.pointsEarned ?? 0} pts
                              </p>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              );
            })()}
            {room.activeGame.gameId === 'thermo-quiz' && (() => {
              const g = room.activeGame;
              const vals = g.guesses ? Object.values(g.guesses) : [];
              const avg = vals.length > 0 ? vals.reduce((s, v) => s + v, 0) / vals.length : null;
              return (
                <div className="space-y-5 text-center">
                  <p className="text-sm uppercase tracking-widest text-[#FF6B57] font-bold">
                    Thermo-Quiz · Manche {g.round}/{g.totalRounds}
                    {g.isDoubleRound ? ' · POINTS ×2' : ''}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold max-w-3xl mx-auto">
                    {g.prompt}
                  </h2>
                  <div className="max-w-lg mx-auto">
                    <QuizSceneArt sceneKey={g.sceneKey} className="h-44 sm:h-52 w-full rounded-2xl border border-[#2C3354]" />
                  </div>
                  {g.phase === 'guessing' ? (
                    <p className="text-xl text-slate-300 font-semibold">
                      {g.submittedIds.length} / {connectedCount} températures placées…
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p className="font-display text-5xl font-extrabold text-[#34D399] tabular-nums">
                        {g.targetTemp} °C
                      </p>
                      {avg !== null && (
                        <p className="text-lg text-slate-300">
                          Moyenne du groupe : <strong className="font-mono text-[#F5B841]">{Math.round(avg)} °C</strong>
                        </p>
                      )}
                      {g.fact && <p className="text-sm text-slate-300 max-w-2xl mx-auto">{g.fact}</p>}
                    </div>
                  )}
                </div>
              );
            })()}

            {room.activeGame.gameId === 'juste-prix' && (() => {
              const g = room.activeGame;
              const vals = g.guesses ? Object.values(g.guesses) : [];
              const avg = vals.length > 0 ? vals.reduce((s, v) => s + v, 0) / vals.length : null;
              return (
                <div className="space-y-5 text-center">
                  <p className="text-sm uppercase tracking-widest text-[#F5B841] font-bold">
                    Juste Prix Express · Manche {g.round}/{g.totalRounds}
                    {g.isDoubleRound ? ' · POINTS ×2' : ''}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold max-w-3xl mx-auto">
                    {g.itemName}
                  </h2>
                  <div className="max-w-lg mx-auto">
                    <QuizSceneArt sceneKey={g.sceneKey} className="h-44 sm:h-52 w-full rounded-2xl border border-[#2C3354]" />
                  </div>
                  {g.phase === 'guessing' ? (
                    <p className="text-xl text-slate-300 font-semibold">
                      {g.submittedIds.length} / {connectedCount} estimations envoyées…
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p className="font-display text-5xl font-extrabold text-[#34D399] tabular-nums">
                        {g.targetPrice?.toLocaleString('fr-FR')} €
                      </p>
                      {avg !== null && (
                        <p className="text-lg text-slate-300">
                          Moyenne du groupe : <strong className="font-mono text-[#F5B841]">{Math.round(avg).toLocaleString('fr-FR')} €</strong>
                        </p>
                      )}
                      {g.fact && <p className="text-sm text-slate-300 max-w-2xl mx-auto">{g.fact}</p>}
                    </div>
                  )}
                </div>
              );
            })()}

            {room.activeGame.gameId === 'loup-garou' && (() => {
              const g = room.activeGame;
              const isNight = g.phase === 'night' || g.phase === 'night_witch';
              const aliveCount = g.players.filter((p) => p.alive).length;
              return (
                <div className="space-y-6 text-center py-6">
                  <p className="text-sm uppercase tracking-widest text-[#A78BFA] font-bold">
                    Loup-Garou · Jour {g.day} · {aliveCount} survivants
                  </p>
                  <h2 className="font-display text-4xl sm:text-5xl font-extrabold leading-tight">
                    {g.phase === 'role_reveal'
                      ? 'Chacun découvre son rôle secret…'
                      : isNight
                        ? 'Le village s’endort profondément…'
                        : g.phase === 'hunter_shot'
                          ? 'Dernier tir du Chasseur !'
                          : g.phase === 'day_vote'
                            ? 'Débattez & votez pour éliminer un suspect'
                            : g.phase === 'round_result'
                              ? `Victoire !`
                              : 'Lever du jour'}
                  </h2>
                  {(g.phase === 'dawn' || g.phase === 'day_result') && (
                    <div className="space-y-2 max-w-2xl mx-auto">
                      {g.lastDawnSummary.map((line, i) => (
                        <p key={i} className="text-xl text-slate-200 font-semibold">{line}</p>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
                    {room.players.map((p) => {
                      const st = g.players.find((s) => s.id === p.id);
                      const votes = g.dayVoteCounts[p.id] || 0;
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-2 ${
                            st?.alive
                              ? 'bg-[#0E101E] border-[#2C3354]'
                              : 'bg-[#0E101E]/40 border-[#2C3354]/40 opacity-45 line-through'
                          }`}
                        >
                          <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="sm" />
                          <span className="font-bold text-white">{p.name}</span>
                          {g.phase === 'day_vote' && st?.alive && votes > 0 && (
                            <span className="font-mono text-sm font-extrabold text-[#38BDF8]">({votes})</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {room.activeGame &&
              ![
                'faux-artiste',
                'spectre',
                'qui-de-nous',
                'la-question',
                'telephone-arabe',
                'choc-des-mots',
                'mega-bourse',
                'thermo-quiz',
                'juste-prix',
                'loup-garou',
              ].includes(room.activeGame.gameId) && (() => {
                const g = room.activeGame as import('../shared/types').ArcadeGamePublicState;
                return (
                  <div className="space-y-5 text-center py-4">
                    <p className="text-sm uppercase tracking-widest text-[#38BDF8] font-bold">
                      {g.title} · Manche {g.round}/{g.totalRounds}
                      {g.isDoubleRound ? ' · POINTS ×2' : ''}
                    </p>
                    <h2 className="font-display text-3xl sm:text-5xl font-extrabold max-w-3xl mx-auto leading-tight">
                      {g.prompt}
                    </h2>
                    {g.options && g.options.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 max-w-2xl mx-auto pt-2">
                        {g.options.map((opt) => (
                          <div
                            key={opt}
                            className={`rounded-2xl border px-4 py-3 text-lg font-bold ${
                              g.phase === 'round_result' && g.revealedAnswer === opt
                                ? 'border-[#34D399] bg-[#34D399]/20 text-white'
                                : 'border-[#2C3354] bg-[#0E101E] text-slate-200'
                            }`}
                          >
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}
                    {g.phase === 'round_result' ? (
                      <div className="space-y-2">
                        {g.revealedAnswer && (
                          <p className="font-display text-4xl font-extrabold text-[#34D399]">
                            {g.revealedAnswer}
                          </p>
                        )}
                        {g.fact && <p className="text-base text-slate-300 max-w-2xl mx-auto">{g.fact}</p>}
                      </div>
                    ) : (
                      <p className="text-xl text-slate-300 font-semibold">
                        {g.submittedIds.length} / {connectedCount} réponses reçues…
                      </p>
                    )}
                  </div>
                );
              })()}

            {/* Animated Inter-Round Mini Podium Strip */}
            {room.activeGame.phase === 'round_result' && sortedPlayers.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-4 border-t border-[#2C3354]/80 flex flex-wrap items-center justify-center gap-3"
              >
                {sortedPlayers.slice(0, 3).map((p, i) => (
                  <div
                    key={p.id}
                    className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2 ${
                      i === 0
                        ? 'bg-[#F5B841]/15 border-[#F5B841]/60'
                        : 'bg-[#0E101E] border-[#2C3354]'
                    }`}
                  >
                    <span className="font-mono text-sm font-extrabold text-[#F5B841]">#{i + 1}</span>
                    <PlayerAvatar
                      avatar={p.avatar}
                      photoUrl={p.photoUrl}
                      frame={p.avatarFrame}
                      photoFilter={p.photoFilter}
                      isLeader={i === 0}
                      color={p.color}
                      size="sm"
                    />
                    <span className="font-bold text-sm text-white">{p.name}</span>
                    <span className="font-mono text-sm font-extrabold text-[#34D399] tabular-nums">
                      {p.score}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* Live TV Scoreboard Sidebar */}
          <aside className="lg:col-span-3 min-h-0 overflow-y-auto rounded-3xl bg-[#171B30] border border-[#2C3354] p-4 space-y-3">
            <h3 className="font-display text-base font-extrabold flex items-center gap-2 text-[#F5B841]">
              <Trophy className="h-4 w-4" />
              Classement
            </h3>
            {room.settings.teamMode && (
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 p-2 text-center">
                  <p className="text-[10px] font-bold uppercase text-[#FCA5A5]">Rouge</p>
                  <p className="font-mono text-lg font-extrabold text-white tabular-nums">{redScore}</p>
                </div>
                <div className="rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/40 p-2 text-center">
                  <p className="text-[10px] font-bold uppercase text-[#93C5FD]">Bleu</p>
                  <p className="font-mono text-lg font-extrabold text-white tabular-nums">{blueScore}</p>
                </div>
              </div>
            )}
            <ul className="space-y-2.5">
              {sortedPlayers.map((p, idx) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl bg-[#0E101E] border border-[#2C3354]/70 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-xs font-bold text-slate-400 w-4">{idx + 1}</span>
                    <PlayerAvatar
                      avatar={p.avatar}
                      photoUrl={p.photoUrl}
                      frame={p.avatarFrame}
                      photoFilter={p.photoFilter}
                      isLeader={p.isLeader}
                      color={p.color}
                      size="sm"
                    />
                    <span className="font-bold text-sm truncate">{p.name}</span>
                  </div>
                  <span className="font-mono font-extrabold text-sm text-[#F5B841] tabular-nums shrink-0">
                    {p.score}
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {/* Pause break overlay */}
      {room.pauseBreak?.active && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#0E101E]/92 backdrop-blur-md text-center p-6">
          <p className="text-5xl mb-3">☕</p>
          <h2 className="font-display text-4xl sm:text-6xl font-extrabold text-white">
            {room.pauseBreak.label || 'Pause !'}
          </h2>
          <p className="mt-2 text-xl text-amber-300 font-semibold">
            La partie reprend dans un instant…
          </p>
        </div>
      )}

      {/* Audience poll live bars */}
      {room.audiencePoll?.active && (
        <div className="fixed bottom-16 left-4 z-30 w-72 max-w-[88vw] rounded-2xl border border-sky-400/50 bg-[#171B30]/95 p-3.5 shadow-2xl backdrop-blur-md">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-300 mb-2">
            Sondage du public — Prochain jeu
          </p>
          <div className="space-y-1.5">
            {room.audiencePoll.options.map((gid) => {
              const title = GAME_CATALOG.find((x) => x.id === gid)?.title || gid;
              const votes = Object.values(room.audiencePoll!.votesByVoter).filter((v) => v === gid).length;
              const total = Math.max(1, Object.keys(room.audiencePoll!.votesByVoter).length);
              return (
                <div key={gid} className="space-y-0.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="truncate">{title}</span>
                    <span>{votes}</span>
                  </div>
                  <div className="h-2 rounded-full bg-black/40 overflow-hidden">
                    <div className="h-full bg-sky-400 transition-all" style={{ width: `${(votes / total) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Non-overlapping TV footer strip (records & discreet corner QR) */}
      {((room.roomRecords && room.roomRecords.length > 0) || (room.status === 'playing' && qrUrl)) && (
        <footer className="shrink-0 flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0 flex-1 flex items-center gap-3 overflow-hidden">
            {room.roomRecords && room.roomRecords.length > 0 && (
              <div className="hidden md:flex items-center gap-4 rounded-full bg-black/55 border border-white/10 px-4 py-1 text-xs text-amber-200 truncate">
                {room.roomRecords.slice(-2).map((r) => (
                  <span key={r.id} className="truncate">
                    🏅 <strong>{r.playerName}</strong> — {r.label} ({r.value})
                  </span>
                ))}
              </div>
            )}
          </div>
          {room.status === 'playing' && qrUrl && (
            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="shrink-0 flex items-center gap-2 rounded-xl bg-[#171B30]/95 border border-[#2C3354] p-1.5 pr-3 shadow-lg hover:border-[#F5B841] transition"
              title="Rejoindre la partie en cours"
            >
              <img src={qrUrl} alt="QR" className="h-9 w-9 rounded-lg bg-white p-0.5" />
              <div className="text-left hidden sm:block">
                <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Rejoindre</p>
                <p className="font-mono text-xs font-extrabold tracking-[0.18em] text-[#FF6B57] leading-none">
                  {room.code}
                </p>
              </div>
            </button>
          )}
        </footer>
      )}

      <QrCodeModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        roomCode={room.code}
        inviteUrl={inviteUrl}
        playerCount={room.players.length}
        onCopyInvite={handleCopy}
        copied={copied}
      />
    </div>
  );
}
