import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Search, XCircle } from 'lucide-react';
import type { RoomPublicState, ZoomMysterePublicState } from '../../shared/types';
import { TimerBar } from '../ui/TimerBar';
import { QuizSceneArt } from './QuizSceneArt';
import { SkipResultButton } from '../ui/SkipResultButton';
import { soundFx } from '../../lib/sound';
import { useKeyboardShortcuts } from '../../lib/useKeyboardShortcuts';

interface ZoomMystereGameProps {
  room: RoomPublicState;
  game: ZoomMysterePublicState;
  isHost: boolean;
  serverOffsetMs: number;
  onSubmitGuess: (guess: string) => void;
  onNextRound: () => void;
  onVoteSkip: () => void;
}

export function ZoomMystereGame({
  room,
  game,
  isHost,
  serverOffsetMs,
  onSubmitGuess,
  onNextRound,
  onVoteSkip,
}: ZoomMystereGameProps) {
  const [text, setText] = useState('');
  const [zoomScale, setZoomScale] = useState(5.2);

  const isResult = game.phase === 'round_result';
  const submitted = game.myGuess !== null;

  useEffect(() => {
    setText('');
  }, [game.round]);

  useEffect(() => {
    if (isResult || !game.phaseEndsAt || !game.phaseDurationMs) {
      setZoomScale(1);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, game.phaseEndsAt! - (Date.now() + serverOffsetMs));
      const ratio = remaining / Math.max(1, game.phaseDurationMs);
      // Smoothly zoom out from 5.2x down to 1.0x
      setZoomScale(1 + ratio * 4.2);
    };
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [game.phaseEndsAt, game.phaseDurationMs, isResult, serverOffsetMs]);

  const submitAnswer = (ans: string) => {
    if (isResult || submitted) return;
    const clean = ans.trim();
    if (!clean) return;
    soundFx.lock();
    onSubmitGuess(clean);
  };

  useKeyboardShortcuts({
    enabled: isResult,
    onEnter: () => {
      if (isHost) onNextRound();
      else onVoteSkip();
    },
  });

  const winner = game.winnerId ? room.players.find((p) => p.id === game.winnerId) : null;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-2.5 px-3 pb-24 pt-2 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-bold text-white">
            Zoom Mystère · Manche {game.round}/{game.totalRounds}
          </span>
          {game.isDoubleRound && (
            <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-300">
              Points ×2
            </span>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-400 tabular-nums">
          {game.solvedIds.length} trouvé{game.solvedIds.length > 1 ? 's' : ''} · {game.submittedIds.length}/{room.players.filter((p) => p.connected).length} réponses
        </span>
      </div>

      <TimerBar
        endsAt={game.phaseEndsAt}
        durationMs={game.phaseDurationMs}
        serverOffsetMs={serverOffsetMs}
        label={isResult ? 'Manche suivante dans' : 'L’image dézoome ! Trouve vite'}
      />

      <div className="grid gap-3 md:grid-cols-[1fr_300px]">
        <div className="relative overflow-hidden rounded-2xl border border-[#2C3354] bg-[#0E101E] h-56 sm:h-72 flex items-center justify-center">
          <div
            className="w-full h-full transition-transform duration-100 ease-linear will-change-transform"
            style={{
              transform: `scale(${zoomScale.toFixed(2)})`,
              filter: isResult ? 'none' : zoomScale > 3 ? 'blur(2.5px)' : zoomScale > 1.8 ? 'blur(1px)' : 'none',
            }}
          >
            <QuizSceneArt sceneKey={game.sceneKey} className="h-full w-full rounded-none border-0" />
          </div>
          <div className="absolute top-2.5 left-2.5 rounded-md bg-[#0E101E]/85 px-2.5 py-1 text-[11px] font-bold text-[#F5B841]">
            {game.category}
          </div>
          {!isResult && (
            <div className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-[#0E101E]/85 px-2 py-1 text-[11px] font-mono font-bold text-slate-200 tabular-nums">
              <Search className="h-3 w-3" /> ×{zoomScale.toFixed(1)}
            </div>
          )}
          {isResult && game.answer && (
            <div className="absolute inset-x-3 bottom-3 rounded-xl border border-[#34D399]/50 bg-[#0E101E]/90 px-4 py-2.5 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xl font-extrabold text-white">{game.answer}</span>
                {winner && (
                  <span className="text-xs font-bold text-[#6EE7B7]">
                    Plus rapide : {winner.name}
                  </span>
                )}
              </div>
              {game.fact && <p className="mt-0.5 text-xs text-slate-300">{game.fact}</p>}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[#2C3354] bg-[#171B30] p-3">
          <div className="grid grid-cols-1 gap-2">
            {game.options.map((opt) => {
              const isChosen = game.myGuess === opt;
              const isRight = isResult && opt === game.answer;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isResult || submitted}
                  onClick={() => submitAnswer(opt)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm font-bold transition ${
                    isRight
                      ? 'border-[#34D399] bg-[#34D399]/20 text-[#6EE7B7]'
                      : isChosen
                      ? 'border-[#F5B841] bg-[#F5B841]/15 text-[#FDE68A]'
                      : 'border-[#2C3354] bg-[#202540] text-white hover:border-[#FF6B57]/70 disabled:opacity-60'
                  }`}
                >
                  <span>{opt}</span>
                  {isRight && <CheckCircle2 className="h-4 w-4 text-[#34D399]" />}
                </button>
              );
            })}
          </div>

          {!isResult && !submitted && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitAnswer(text);
              }}
              className="flex gap-1.5 pt-1"
            >
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Ou tape ta réponse…"
                maxLength={40}
                className="min-w-0 flex-1 rounded-xl border border-[#2C3354] bg-[#0E101E] px-3 py-2 text-sm text-white outline-none focus:border-[#FF6B57]"
              />
              <button
                type="submit"
                disabled={!text.trim()}
                className="rounded-xl bg-[#FF6B57] px-3.5 py-2 text-xs font-extrabold text-[#0E101E] disabled:opacity-40"
              >
                OK
              </button>
            </form>
          )}

          {submitted && !isResult && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                game.myCorrect
                  ? 'border-[#34D399]/40 bg-[#34D399]/15 text-[#6EE7B7]'
                  : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
              }`}
            >
              {game.myCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              <span>{game.myCorrect ? 'Bien vu ! Attends les autres…' : `Raté (${game.myGuess})`}</span>
            </div>
          )}

          {isResult && game.roundDeltas && (
            <div className="space-y-1 pt-1">
              {room.players
                .filter((p) => (game.roundDeltas?.[p.id] ?? 0) > 0)
                .sort((a, b) => (game.roundDeltas?.[b.id] ?? 0) - (game.roundDeltas?.[a.id] ?? 0))
                .map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg bg-[#0E101E] px-2.5 py-1 text-xs">
                    <span className="font-semibold text-white">{p.name}</span>
                    <span className="font-extrabold text-[#34D399] tabular-nums">+{game.roundDeltas?.[p.id]} pts</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {isResult && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#2C3354] bg-[#0E101E]/95 px-4 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] backdrop-blur-md">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
            <SkipResultButton room={room} onVoteSkip={onVoteSkip} compact />
            {isHost && (
              <button
                type="button"
                onClick={onNextRound}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F5B841] px-5 py-2.5 text-sm font-extrabold text-[#0E101E]"
              >
                <span>{game.round >= game.totalRounds ? 'Podium' : 'Manche suivante'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
