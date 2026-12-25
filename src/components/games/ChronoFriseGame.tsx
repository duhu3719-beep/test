import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { ChronoFrisePublicState, RoomPublicState } from '../../shared/types';
import { TimerBar } from '../ui/TimerBar';
import { QuizSceneArt } from './QuizSceneArt';
import { SkipResultButton } from '../ui/SkipResultButton';
import { soundFx } from '../../lib/sound';
import { useKeyboardShortcuts } from '../../lib/useKeyboardShortcuts';
import { loadDraft, saveDraft } from '../../lib/draftStore';

interface ChronoFriseGameProps {
  room: RoomPublicState;
  game: ChronoFrisePublicState;
  isHost: boolean;
  serverOffsetMs: number;
  onSubmitGuess: (year: number) => void;
  onNextRound: () => void;
  onVoteSkip: () => void;
}

export function ChronoFriseGame({
  room,
  game,
  isHost,
  serverOffsetMs,
  onSubmitGuess,
  onNextRound,
  onVoteSkip,
}: ChronoFriseGameProps) {
  const draftKey = `chrono_${room.code}_${game.round}`;
  const [year, setYear] = useState<number>(() => game.myGuess ?? loadDraft(draftKey, 1995));
  const yearRef = useRef(year);
  const wheelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    yearRef.current = year;
  }, [year]);

  useEffect(() => {
    if (game.phase === 'guessing') {
      setYear(game.myGuess ?? loadDraft(draftKey, 1995));
    }
  }, [game.round, game.phase, game.myGuess, draftKey]);

  const isResult = game.phase === 'round_result';
  const submitted = game.myGuess !== null;

  const updateYear = (val: number) => {
    const clamped = Math.max(game.minYear, Math.min(game.maxYear, Math.round(val)));
    if (clamped === yearRef.current) return;
    setYear(clamped);
    saveDraft(draftKey, clamped);
    soundFx.stepTick((clamped - game.minYear) / (game.maxYear - game.minYear));
  };

  useEffect(() => {
    const el = wheelRef.current;
    if (!el || isResult || submitted) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return;
      const next = yearRef.current + (e.deltaY < 0 ? 1 : -1);
      if (next >= game.minYear && next <= game.maxYear) {
        e.preventDefault();
        updateYear(next);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  const handleSubmit = () => {
    if (isResult || submitted) return;
    soundFx.lock();
    onSubmitGuess(yearRef.current);
  };

  useKeyboardShortcuts({
    enabled: true,
    onArrowLeft: !isResult && !submitted ? () => updateYear(yearRef.current - 1) : undefined,
    onArrowRight: !isResult && !submitted ? () => updateYear(yearRef.current + 1) : undefined,
    onEnter: () => {
      if (!isResult && !submitted) handleSubmit();
      else if (isResult && isHost) onNextRound();
      else if (isResult) onVoteSkip();
    },
  });

  const span = game.maxYear - game.minYear;
  const pct = (y: number) => Math.max(0, Math.min(100, ((y - game.minYear) / span) * 100));

  return (
    <div className="mx-auto w-full max-w-4xl space-y-2.5 px-3 pb-24 pt-2 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-bold text-white">
            Chrono-Frise · Manche {game.round}/{game.totalRounds}
          </span>
          {game.isDoubleRound && (
            <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-300">
              Points ×2
            </span>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-400 tabular-nums">
          {game.submittedIds.length}/{room.players.filter((p) => p.connected).length} validés
        </span>
      </div>

      <TimerBar
        endsAt={game.phaseEndsAt}
        durationMs={game.phaseDurationMs}
        serverOffsetMs={serverOffsetMs}
        label={isResult ? 'Manche suivante dans' : 'Place l’événement sur la frise'}
      />

      <div className="space-y-3 rounded-2xl border border-[#2C3354] bg-[#171B30] p-3">
        <div className="relative">
          <QuizSceneArt sceneKey={game.sceneKey} className="h-40 sm:h-48 w-full" />
          <div className="absolute top-2.5 left-2.5 rounded-md bg-[#0E101E]/80 px-2 py-0.5 text-[11px] font-bold text-[#38BDF8]">
            {game.category}
          </div>
          <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl border border-white/10 bg-[#0E101E]/85 px-3 py-2 backdrop-blur-sm">
            <p className="font-display text-base sm:text-lg font-bold text-white leading-snug">
              {game.eventTitle}
            </p>
          </div>
        </div>

        <div ref={wheelRef} className="rounded-xl border border-[#2C3354] bg-[#0E101E]/75 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">{game.minYear}</span>
            <span className="font-display text-4xl font-extrabold text-[#38BDF8] tabular-nums">
              {isResult && game.targetYear !== null ? game.targetYear : year}
            </span>
            <span className="text-xs font-mono text-slate-400">{game.maxYear}</span>
          </div>

          {/* Visual timeline with markers */}
          <div className="relative h-8 flex items-center">
            <div className="w-full h-2.5 rounded-full bg-[#202540]" />
            {[1960, 1970, 1980, 1990, 2000, 2010, 2020].map((d) => (
              <div
                key={d}
                className="absolute top-6 -translate-x-1/2 text-[10px] font-mono text-slate-500"
                style={{ left: `${pct(d)}%` }}
              >
                {d}
              </div>
            ))}
            {isResult && game.targetYear !== null && (
              <div
                className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-full bg-[#34D399] shadow-[0_0_12px_#34D399]"
                style={{ left: `${pct(game.targetYear)}%` }}
              />
            )}
            {isResult && game.guesses
              ? Object.entries(game.guesses).map(([pid, g]) => {
                  const p = room.players.find((pl) => pl.id === pid);
                  return (
                    <div
                      key={pid}
                      title={`${p?.name}: ${g}`}
                      className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0E101E]"
                      style={{ left: `${pct(g)}%`, backgroundColor: p?.color || '#FFFFFF' }}
                    />
                  );
                })
              : null}
          </div>

          <input
            type="range"
            min={game.minYear}
            max={game.maxYear}
            step={1}
            disabled={isResult || submitted}
            value={year}
            onChange={(e) => updateYear(Number(e.target.value))}
            className="spectre-slider mt-3 disabled:opacity-50"
          />

          <div className="grid grid-cols-4 gap-1.5">
            {[-10, -1, 1, 10].map((d) => (
              <button
                key={d}
                type="button"
                disabled={isResult || submitted}
                onClick={() => updateYear(year + d)}
                className="rounded-lg border border-[#2C3354] bg-[#202540] py-1.5 text-xs font-bold text-slate-200 disabled:opacity-40"
              >
                {d > 0 ? `+${d} an${d > 1 ? 's' : ''}` : `${d} an${d < -1 ? 's' : ''}`}
              </button>
            ))}
          </div>
        </div>

        {isResult && game.targetYear !== null && (
          <div className="rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-3 space-y-2">
            {game.fact && <p className="text-xs text-slate-200">{game.fact}</p>}
            {game.guesses && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {room.players
                  .filter((p) => game.guesses?.[p.id] !== undefined)
                  .sort((a, b) => Math.abs((game.guesses?.[a.id] ?? 0) - game.targetYear!) - Math.abs((game.guesses?.[b.id] ?? 0) - game.targetYear!))
                  .map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-1 rounded-lg bg-[#0E101E]/80 px-2 py-1 text-xs">
                      <span className="truncate font-semibold text-white">{p.name}</span>
                      <span className="shrink-0 tabular-nums font-bold text-slate-200">
                        {game.guesses?.[p.id]}
                        <span className="ml-1 text-[#34D399]">+{game.roundDeltas?.[p.id] ?? 0}</span>
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#2C3354] bg-[#0E101E]/95 px-4 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
          {!isResult ? (
            <>
              <div className="text-sm font-bold text-white tabular-nums">
                Année : <span className="text-[#38BDF8]">{year}</span>
              </div>
              <button
                type="button"
                disabled={submitted}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B57] px-5 py-2.5 text-sm font-extrabold text-[#0E101E] hover:bg-[#FF8270] disabled:bg-[#34D399]"
              >
                <Check className="h-4 w-4" />
                {submitted ? 'Validé !' : 'Valider'}
              </button>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
