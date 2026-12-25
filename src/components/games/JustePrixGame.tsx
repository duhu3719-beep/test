import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { JustePrixPublicState, RoomPublicState } from '../../shared/types';
import { TimerBar } from '../ui/TimerBar';
import { QuizSceneArt } from './QuizSceneArt';
import { SkipResultButton } from '../ui/SkipResultButton';
import { soundFx } from '../../lib/sound';
import { useKeyboardShortcuts } from '../../lib/useKeyboardShortcuts';
import { loadDraft, saveDraft } from '../../lib/draftStore';

interface JustePrixGameProps {
  room: RoomPublicState;
  game: JustePrixPublicState;
  isHost: boolean;
  serverOffsetMs: number;
  onSubmitGuess: (price: number) => void;
  onNextRound: () => void;
  onVoteSkip: () => void;
}

function formatEuro(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2).replace('.', ',')} M€`;
  if (v >= 1000) return `${Math.round(v).toLocaleString('fr-FR')} €`;
  return v % 1 !== 0 ? `${v.toFixed(1).replace('.', ',')} €` : `${v} €`;
}

export function JustePrixGame({
  room,
  game,
  isHost,
  serverOffsetMs,
  onSubmitGuess,
  onNextRound,
  onVoteSkip,
}: JustePrixGameProps) {
  const draftKey = `prix_${room.code}_${game.round}`;
  const mid = (game.minPrice + game.maxPrice) / 2;
  const step = game.maxPrice <= 30 ? 0.5 : game.maxPrice <= 500 ? 1 : game.maxPrice <= 5000 ? 10 : game.maxPrice <= 200000 ? 500 : 50000;
  const [price, setPrice] = useState<number>(() => game.myGuess ?? loadDraft(draftKey, Math.round(mid / step) * step));
  const priceRef = useRef(price);

  useEffect(() => {
    priceRef.current = price;
  }, [price]);

  useEffect(() => {
    if (game.phase === 'guessing') {
      const fallback = Math.round(((game.minPrice + game.maxPrice) / 2) / step) * step;
      setPrice(game.myGuess ?? loadDraft(draftKey, fallback));
    }
  }, [game.round, game.phase, game.myGuess, game.minPrice, game.maxPrice, draftKey, step]);

  const isResult = game.phase === 'round_result';
  const submitted = game.myGuess !== null;

  const updatePrice = (val: number) => {
    const clamped = Math.max(game.minPrice, Math.min(game.maxPrice, val));
    const rounded = game.maxPrice <= 30 ? Math.round(clamped * 10) / 10 : Math.round(clamped);
    setPrice(rounded);
    saveDraft(draftKey, rounded);
    soundFx.stepTick((rounded - game.minPrice) / Math.max(1, game.maxPrice - game.minPrice));
  };

  const handleSubmit = () => {
    if (isResult || submitted) return;
    soundFx.lock();
    onSubmitGuess(priceRef.current);
  };

  useKeyboardShortcuts({
    enabled: true,
    onArrowLeft: !isResult && !submitted ? () => updatePrice(priceRef.current - step * 2) : undefined,
    onArrowRight: !isResult && !submitted ? () => updatePrice(priceRef.current + step * 2) : undefined,
    onEnter: () => {
      if (!isResult && !submitted) handleSubmit();
      else if (isResult && isHost) onNextRound();
      else if (isResult) onVoteSkip();
    },
  });

  return (
    <div className="mx-auto w-full max-w-4xl space-y-2.5 px-3 pb-24 pt-2 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-bold text-white">
            Juste Prix · Manche {game.round}/{game.totalRounds}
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
        label={isResult ? 'Manche suivante dans' : 'Estime le prix en euros'}
      />

      <div className="grid gap-3 md:grid-cols-[1fr_290px]">
        <div className="flex flex-col gap-2.5 rounded-2xl border border-[#2C3354] bg-[#171B30] p-3">
          <div className="relative">
            <QuizSceneArt sceneKey={game.sceneKey} className="h-44 sm:h-52 w-full" />
            <div className="absolute top-2.5 left-2.5 rounded-md bg-[#0E101E]/80 px-2 py-0.5 text-[11px] font-bold text-[#F5B841]">
              {game.category}
            </div>
            <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl border border-white/10 bg-[#0E101E]/85 px-3 py-2 backdrop-blur-sm">
              <p className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                {game.itemName}
              </p>
            </div>
          </div>

          {isResult && game.targetPrice !== null && (
            <div className="space-y-2 rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6EE7B7]">
                  Vrai prix
                </span>
                <span className="font-display text-2xl font-extrabold text-white tabular-nums">
                  {formatEuro(game.targetPrice)}
                </span>
              </div>
              {game.fact && <p className="text-xs text-slate-200">{game.fact}</p>}
              {game.guesses && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
                  {room.players
                    .filter((p) => game.guesses?.[p.id] !== undefined)
                    .sort((a, b) => Math.abs((game.guesses?.[a.id] ?? 0) - game.targetPrice!) - Math.abs((game.guesses?.[b.id] ?? 0) - game.targetPrice!))
                    .map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-1 rounded-lg bg-[#0E101E]/80 px-2 py-1 text-xs">
                        <span className="truncate font-semibold text-white">{p.name}</span>
                        <span className="shrink-0 tabular-nums font-bold text-slate-200">
                          {formatEuro(game.guesses?.[p.id] ?? 0)}
                          <span className="ml-1 text-[#34D399]">+{game.roundDeltas?.[p.id] ?? 0}</span>
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#2C3354] bg-[#171B30] p-4">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Ton estimation</p>
            <p className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-[#F5B841] tabular-nums">
              {formatEuro(price)}
            </p>
          </div>

          <input
            type="range"
            min={game.minPrice}
            max={game.maxPrice}
            step={step}
            disabled={isResult || submitted}
            value={price}
            onChange={(e) => updatePrice(Number(e.target.value))}
            className="spectre-slider disabled:opacity-50"
          />

          <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
            <span>{formatEuro(game.minPrice)}</span>
            <span>{formatEuro(game.maxPrice)}</span>
          </div>

          <input
            type="number"
            min={game.minPrice}
            max={game.maxPrice}
            step={step}
            disabled={isResult || submitted}
            value={price}
            onChange={(e) => updatePrice(Number(e.target.value) || game.minPrice)}
            className="w-full rounded-xl border border-[#2C3354] bg-[#0E101E] px-3 py-2 text-center font-mono text-base font-bold text-white outline-none focus:border-[#F5B841]"
          />

          <div className="grid grid-cols-4 gap-1.5">
            {[-5, -1, 1, 5].map((m) => (
              <button
                key={m}
                type="button"
                disabled={isResult || submitted}
                onClick={() => updatePrice(price + m * step)}
                className="rounded-lg border border-[#2C3354] bg-[#202540] py-1.5 text-xs font-bold text-slate-200 disabled:opacity-40"
              >
                {m > 0 ? `+${m * step}` : `${m * step}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#2C3354] bg-[#0E101E]/95 px-4 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
          {!isResult ? (
            <>
              <div className="text-sm font-bold text-white tabular-nums">
                Ton prix : <span className="text-[#F5B841]">{formatEuro(price)}</span>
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
