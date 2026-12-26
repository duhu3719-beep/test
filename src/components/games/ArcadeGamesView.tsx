import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Zap, Scale, Sparkles } from 'lucide-react';
import type { ArcadeGamePublicState, RoomPublicState } from '../../shared/types';
import { soundFx } from '../../lib/sound';
import { speakFrench } from '../../lib/tts';
import { TimerBar } from '../ui/TimerBar';
import { SkipResultButton } from '../ui/SkipResultButton';
import { GameActionDock } from '../ui/GameActionDock';
import { OnboardingTip } from '../ui/OnboardingTip';

interface ArcadeGamesViewProps {
  room: RoomPublicState;
  game: ArcadeGamePublicState;
  isHost: boolean;
  serverOffsetMs: number;
  onAction: (value: unknown) => void;
  onNextRound: () => void;
  onVoteSkip: () => void;
}

export function ArcadeGamesView({
  room,
  game,
  isHost,
  serverOffsetMs,
  onAction,
  onNextRound,
  onVoteSkip,
}: ArcadeGamesViewProps) {
  const [codeGuess, setCodeGuess] = useState<number[]>([0, 1, 2, 3]);
  const [nowMs, setNowMs] = useState(() => Date.now() + serverOffsetMs);
  const [weightVal, setWeightVal] = useState(500);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Array<Array<{ x: number; y: number }>>>([]);
  const drawingRef = useRef(false);

  const submitted = game.submittedIds.includes(room.myPlayerId);
  const isResult = game.phase === 'round_result';

  useEffect(() => {
    strokesRef.current = [];
    if (game.gameId === 'juste-poids') {
      const maxG = Number(game.data.maxGrams || 2000);
      setWeightVal(Math.round(maxG * 0.4));
    }
    if (game.prompt) {
      speakFrench(game.prompt);
    }
  }, [game.gameId, game.round, game.prompt, game.data]);

  useEffect(() => {
    if (
      game.gameId !== 'duel-reflexes' &&
      game.gameId !== 'memoire-flash'
    ) {
      return;
    }
    const tid = window.setInterval(() => setNowMs(Date.now() + serverOffsetMs), 60);
    return () => window.clearInterval(tid);
  }, [game.gameId, serverOffsetMs]);

  useEffect(() => {
    if (game.gameId === 'duel-reflexes' && game.phase === 'playing' && !submitted) {
      const onKey = (e: KeyboardEvent) => {
        if (e.code === 'Space') {
          e.preventDefault();
          onAction('tap');
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [game.gameId, game.phase, submitted, onAction]);

  const handleDrawPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (submitted || isResult) return;
    drawingRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    strokesRef.current.push([{ x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height }]);
  };

  const handleDrawPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || submitted || isResult) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cur = strokesRef.current[strokesRef.current.length - 1];
    if (!cur) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    cur.push({ x: nx, y: ny });
    // pictionary-relais live stroke drawing
    if (game.gameId === 'pictionary-relais' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        const w = canvasRef.current.width;
        const h = canvasRef.current.height;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        if (cur.length >= 2) {
          ctx.beginPath();
          ctx.moveTo(cur[cur.length - 2].x * w, cur[cur.length - 2].y * h);
          ctx.lineTo(nx * w, ny * h);
          ctx.stroke();
        }
      }
    }
  };

  const handleDrawPointerUp = () => {
    drawingRef.current = false;
  };

  const renderGameBody = () => {
    if (game.gameId === 'duel-reflexes') {
      const goAt = Number(game.data.goAt || 0);
      const isGreen = nowMs >= goAt;
      return (
        <button
          type="button"
          disabled={submitted || isResult}
          onClick={() => onAction('tap')}
          className={`w-full h-[40vh] min-h-[180px] max-h-[300px] rounded-3xl border-4 font-display text-3xl sm:text-5xl font-extrabold flex flex-col items-center justify-center gap-3 transition active:scale-[0.98] ${
            isResult
              ? 'bg-[#171B30] border-[#34D399] text-white'
              : submitted
                ? 'bg-[#202540] border-[#38BDF8] text-[#38BDF8]'
                : isGreen
                  ? 'bg-[#10B981] border-[#6EE7B7] text-[#052E16] shadow-[0_0_48px_rgba(16,185,129,0.55)]'
                  : 'bg-[#DC2626] border-[#FCA5A5] text-white'
          }`}
        >
          <Zap className="w-12 h-12" />
          {isResult
            ? game.revealedAnswer || 'Terminé !'
            : submitted
              ? 'CLIC ENREGISTRÉ !'
              : isGreen
                ? 'CLIQUE MAINTENANT !'
                : 'ATTENDS LE VERT…'}
        </button>
      );
    }

    if (game.gameId === 'pictionary-relais') {
      const revealed = (game.data.revealedDrawings as Record<string, Array<Array<{ x: number; y: number }>>>) || null;
      if (isResult && revealed) {
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(revealed).map(([pid, strokes]) => {
              const pl = room.players.find((p) => p.id === pid);
              return (
                <div key={pid} className="rounded-2xl bg-[#0E101E] border border-[#2C3354] p-2 space-y-1">
                  <svg viewBox="0 0 100 70" className="w-full aspect-[10/7] rounded-xl bg-white">
                    {Array.isArray(strokes) &&
                      strokes.map((st, idx) => (
                        <polyline
                          key={idx}
                          fill="none"
                          stroke={pl?.color || '#FF6B57'}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          points={st.map((pt) => `${pt.x * 100},${pt.y * 70}`).join(' ')}
                        />
                      ))}
                  </svg>
                  <p className="text-xs font-bold text-center truncate">{pl?.name || 'Joueur'}</p>
                </div>
              );
            })}
          </div>
        );
      }
      return (
        <div className="space-y-3">
          <canvas
            ref={canvasRef}
            width={420}
            height={260}
            onPointerDown={handleDrawPointerDown}
            onPointerMove={handleDrawPointerMove}
            onPointerUp={handleDrawPointerUp}
            onPointerLeave={handleDrawPointerUp}
            className="w-full aspect-[16/10] rounded-2xl border-2 border-[#38BDF8]/50 bg-[#0E101E] touch-draw cursor-crosshair"
          />
          {!submitted && (
            <button
              type="button"
              onClick={() => onAction(strokesRef.current)}
              className="w-full min-h-[48px] rounded-2xl bg-[#34D399] text-[#052E16] font-extrabold text-sm"
            >
              Envoyer mon dessin
            </button>
          )}
        </div>
      );
    }

    if (game.gameId === 'tu-preferes') {
      return (
        <div className="space-y-4">
          <div className={`grid gap-3 ${(game.options?.length || 0) === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
            {(game.options || []).map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={submitted || isResult}
                onClick={() => onAction(opt)}
                className={`min-h-[60px] px-4 py-3 rounded-2xl border-2 font-extrabold text-sm sm:text-base transition ${
                  isResult && game.revealedAnswer?.includes(opt)
                    ? 'bg-[#34D399]/20 border-[#34D399] text-[#6EE7B7]'
                    : game.myAnswer === opt
                      ? 'bg-[#202540] border-[#F5B841] text-white'
                      : 'bg-[#0E101E] border-[#2C3354] text-white hover:border-[#FF6B57]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (game.gameId === 'memoire-flash') {
      const swapAt = Number(game.data.swapAt || 0);
      const showAfter = nowMs >= swapAt || isResult;
      const grid = (showAfter ? game.data.after : game.data.before) as string[] || [];
      return (
        <div className="space-y-3">
          <p className="text-center text-xs font-bold text-[#F5B841]">
            {showAfter ? 'Clique le symbole qui a changé !' : 'Mémorise la grille…'}
          </p>
          <div className="grid grid-cols-4 gap-2 max-w-md mx-auto">
            {grid.map((sym, idx) => (
              <button
                key={idx}
                type="button"
                disabled={!showAfter || submitted || isResult}
                onClick={() => onAction(idx)}
                className={`aspect-square rounded-2xl border-2 text-2xl sm:text-3xl flex items-center justify-center transition ${
                  game.myAnswer === idx
                    ? 'bg-[#202540] border-[#F5B841]'
                    : 'bg-[#0E101E] border-[#2C3354] hover:border-[#A78BFA]'
                }`}
              >
                {sym}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (game.gameId === 'juste-poids') {
      const maxG = Number(game.data.maxGrams || 2000);
      return (
        <div className="space-y-4 text-center">
          <div className="flex flex-col items-center gap-2 py-4 rounded-2xl bg-[#0E101E] border border-[#2C3354]">
            <span className="text-6xl">{String(game.data.emoji || '⚖️')}</span>
            <p className="font-mono text-3xl font-extrabold text-[#F59E0B] flex items-center gap-2 tabular-nums">
              <Scale className="w-6 h-6" />
              {weightVal.toLocaleString('fr-FR')} g
            </p>
          </div>
          <input
            type="range"
            min={50}
            max={maxG}
            step={10}
            value={weightVal}
            onChange={(e) => setWeightVal(Number(e.target.value))}
            className="spectre-slider"
          />
          {!submitted && !isResult && (
            <button
              type="button"
              onClick={() => onAction(weightVal)}
              className="w-full min-h-[48px] rounded-2xl bg-[#F59E0B] text-[#0E101E] font-extrabold"
            >
              Valider ce poids
            </button>
          )}
        </div>
      );
    }

    if (game.gameId === 'code-secret') {
      const colors = (game.data.colors as string[]) || ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899'];
      const revealedCode = (game.data.revealedCode as number[]) || null;
      return (
        <div className="space-y-4 text-center">
          <div className="flex justify-center gap-3">
            {codeGuess.map((cIdx, pos) => (
              <button
                key={pos}
                type="button"
                disabled={submitted || isResult}
                onClick={() => {
                  const next = [...codeGuess];
                  next[pos] = (next[pos] + 1) % colors.length;
                  setCodeGuess(next);
                  soundFx.stepTick(next[pos] / colors.length);
                }}
                className="w-14 h-14 rounded-2xl border-4 border-white/80 shadow-lg transition active:scale-95"
                style={{ backgroundColor: colors[isResult && revealedCode ? revealedCode[pos] : cIdx] }}
                aria-label={`Couleur ${pos + 1}`}
              />
            ))}
          </div>
          {!submitted && !isResult && (
            <button
              type="button"
              onClick={() => onAction(codeGuess)}
              className="min-h-[48px] px-6 rounded-2xl bg-[#6366F1] text-white font-extrabold"
            >
              Proposer ce code
            </button>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full px-3 pt-1.5 pb-16 sm:px-4 gap-2">
      <OnboardingTip gameId={game.gameId} />

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#F5B841] truncate">
          {game.title} · {game.round}/{game.totalRounds}
          {game.isDoubleRound ? ' · ×2' : ''}
        </span>
        <span className="text-xs font-mono text-slate-400 shrink-0 tabular-nums">
          {game.submittedIds.length}/{room.players.filter((p) => p.connected).length} prêts
        </span>
      </div>

      {game.phaseEndsAt && game.phaseDurationMs > 0 && (
        <TimerBar
          endsAt={game.phaseEndsAt}
          durationMs={game.phaseDurationMs}
          serverOffsetMs={serverOffsetMs}
          label={game.title}
          suppressUrgencyVignette={isResult}
        />
      )}

      <div className="rounded-3xl bg-[#171B30] border border-[#2C3354] p-3 sm:p-5 space-y-3">
        <div className="text-center space-y-0.5">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">{game.prompt}</h2>
          {game.subtitle && <p className="text-xs text-slate-400">{game.subtitle}</p>}
        </div>

        {renderGameBody()}

        {submitted && !isResult && (
          <p className="text-center text-xs font-bold text-[#34D399] flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Réponse envoyée — en attente des autres…
          </p>
        )}

        {isResult && (
          <div className="rounded-2xl bg-[#0E101E] border border-[#34D399]/50 p-4 space-y-2 text-center">
            <p className="text-xs font-extrabold uppercase text-[#34D399] flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4" /> Résultat
            </p>
            {game.revealedAnswer && (
              <p className="font-display text-xl font-extrabold text-white">{game.revealedAnswer}</p>
            )}
            {game.fact && <p className="text-xs text-slate-300">{game.fact}</p>}
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {room.players.map((p) => {
                const d = game.roundDeltas?.[p.id] || 0;
                return (
                  <span
                    key={p.id}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                      d > 0
                        ? 'bg-[#34D399]/15 text-[#6EE7B7]'
                        : d < 0
                          ? 'bg-[#EF4444]/15 text-[#FCA5A5]'
                          : 'bg-[#171B30] text-slate-400'
                    }`}
                  >
                    {p.name} {d > 0 ? `+${d}` : d}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {isResult && (
        <GameActionDock maxWidth="4xl">
          <SkipResultButton room={room} onVoteSkip={onVoteSkip} compact />
          {isHost && (
            <button
              type="button"
              onClick={onNextRound}
              className="shrink-0 min-h-[38px] px-4 sm:px-5 rounded-xl bg-[#F5B841] hover:brightness-110 text-[#0E101E] font-extrabold text-sm"
            >
              {game.round >= game.totalRounds ? 'Podium' : 'Manche suivante'}
            </button>
          )}
        </GameActionDock>
      )}
    </div>
  );
}
