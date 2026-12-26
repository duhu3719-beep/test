import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Flame, Snowflake } from 'lucide-react';
import type { RoomPublicState, ThermoQuizPublicState } from '../../shared/types';
import { TimerBar } from '../ui/TimerBar';
import { QuizSceneArt } from './QuizSceneArt';
import { SkipResultButton } from '../ui/SkipResultButton';
import { GameActionDock } from '../ui/GameActionDock';
import { soundFx } from '../../lib/sound';
import { useKeyboardShortcuts } from '../../lib/useKeyboardShortcuts';
import { loadDraft, saveDraft } from '../../lib/draftStore';

interface ThermoQuizGameProps {
  room: RoomPublicState;
  game: ThermoQuizPublicState;
  isHost: boolean;
  serverOffsetMs: number;
  onSubmitGuess: (temp: number) => void;
  onNextRound: () => void;
  onVoteSkip: () => void;
}

export function ThermoQuizGame({
  room,
  game,
  isHost,
  serverOffsetMs,
  onSubmitGuess,
  onNextRound,
  onVoteSkip,
}: ThermoQuizGameProps) {
  const draftKey = `thermo_${room.code}_${game.round}`;
  const [temp, setTemp] = useState<number>(() => game.myGuess ?? loadDraft(draftKey, 25));
  const tempRef = useRef(temp);
  const wheelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    tempRef.current = temp;
  }, [temp]);

  useEffect(() => {
    if (game.phase === 'guessing') {
      const saved = game.myGuess ?? loadDraft(`thermo_${room.code}_${game.round}`, 25);
      setTemp(saved);
    }
  }, [game.round, game.phase, game.myGuess, room.code]);

  const isResult = game.phase === 'round_result';
  const submitted = game.myGuess !== null;
  const min = game.minTemp;
  const max = game.maxTemp;
  const ratio = Math.max(0, Math.min(1, (temp - min) / (max - min)));

  const applyTemp = (nextVal: number) => {
    const clamped = Math.max(min, Math.min(max, Math.round(nextVal)));
    if (clamped === tempRef.current) return;
    setTemp(clamped);
    saveDraft(draftKey, clamped);
    soundFx.tempCue((clamped - min) / (max - min));
  };

  useEffect(() => {
    const el = wheelRef.current;
    if (!el || isResult || submitted) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return;
      const step = e.shiftKey ? 10 : 3;
      const next = tempRef.current + (e.deltaY < 0 ? step : -step);
      if (next !== tempRef.current && next >= min && next <= max) {
        e.preventDefault();
        applyTemp(next);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  const handleSubmit = () => {
    if (isResult || submitted) return;
    soundFx.lock();
    onSubmitGuess(tempRef.current);
  };

  useKeyboardShortcuts({
    enabled: true,
    onArrowLeft: !isResult && !submitted ? () => applyTemp(tempRef.current - 5) : undefined,
    onArrowRight: !isResult && !submitted ? () => applyTemp(tempRef.current + 5) : undefined,
    onEnter: () => {
      if (!isResult && !submitted) handleSubmit();
      else if (isResult && isHost) onNextRound();
      else if (isResult) onVoteSkip();
    },
  });

  const tempColor =
    ratio < 0.25 ? '#38BDF8' : ratio < 0.5 ? '#34D399' : ratio < 0.78 ? '#F5B841' : '#FF6B57';
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((t) => Math.round(min + (max - min) * t));

  return (
    <div className="mx-auto w-full max-w-4xl space-y-2 px-3 pb-16 pt-1.5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-xs sm:text-sm font-bold text-white">
            Thermo-Quiz · Manche {game.round}/{game.totalRounds}
          </span>
          {game.isDoubleRound && (
            <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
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
        label={isResult ? 'Manche suivante dans' : 'Choisis ta température'}
        suppressUrgencyVignette={isResult}
      />

      <div className="grid gap-2.5 md:grid-cols-[1fr_280px]">
        {/* Scene card */}
        <div className="flex flex-col gap-2 rounded-2xl border border-[#2C3354] bg-[#171B30] p-2.5">
          <div className="relative">
            <QuizSceneArt sceneKey={game.sceneKey} className="h-36 sm:h-48 w-full" />
            <div className="absolute bottom-2 left-2 right-2 rounded-xl border border-white/10 bg-[#0E101E]/85 px-2.5 py-1.5 backdrop-blur-sm">
              <p className="font-display text-sm sm:text-base font-bold text-white leading-snug">
                {game.prompt}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-300 line-clamp-1">{game.hint}</p>
            </div>
          </div>

          {isResult && game.targetTemp !== null && (
            <div className="rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6EE7B7]">
                  Vraie température
                </span>
                <span className="font-display text-2xl font-extrabold text-white tabular-nums">
                  {game.targetTemp} °C
                </span>
              </div>
              {game.fact && <p className="mt-1 text-xs text-slate-200">{game.fact}</p>}
            </div>
          )}

          {/* Horizontal comparison bar in round_result */}
          {isResult && game.targetTemp !== null && game.guesses && (
            <div className="space-y-2 rounded-xl border border-[#2C3354] bg-[#0E101E]/70 p-3">
              <div className="relative h-5 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#F5B841] to-[#FF6B57]">
                <div
                  className="absolute -top-1.5 h-8 w-1.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_12px_#FFFFFF]"
                  style={{ left: `${((game.targetTemp - min) / (max - min)) * 100}%` }}
                  title={`${game.targetTemp} °C`}
                />
                {Object.entries(game.guesses).map(([pid, g]) => {
                  const p = room.players.find((pl) => pl.id === pid);
                  return (
                    <div
                      key={pid}
                      title={`${p?.name}: ${g} °C`}
                      className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0E101E] shadow"
                      style={{
                        left: `${Math.max(0, Math.min(100, ((g - min) / (max - min)) * 100))}%`,
                        backgroundColor: p?.color || '#FFFFFF',
                      }}
                    />
                  );
                })}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {room.players
                  .filter((p) => game.guesses?.[p.id] !== undefined)
                  .sort((a, b) => Math.abs((game.guesses?.[a.id] ?? 999) - game.targetTemp!) - Math.abs((game.guesses?.[b.id] ?? 999) - game.targetTemp!))
                  .map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-1 rounded-lg bg-[#171B30] px-2 py-1 text-xs">
                      <span className="flex items-center gap-1.5 truncate">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                        <span className="truncate font-semibold text-white">{p.name}</span>
                      </span>
                      <span className="shrink-0 tabular-nums font-bold text-slate-200">
                        {game.guesses?.[p.id]}°
                        <span className="ml-1 text-[#34D399]">+{game.roundDeltas?.[p.id] ?? 0}</span>
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive Thermometer Control */}
        <div
          ref={wheelRef}
          className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-[#2C3354] bg-[#171B30] p-3"
        >
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-1 text-xs font-bold text-sky-300 tabular-nums">
              <Snowflake className="h-3.5 w-3.5" /> {min}°
            </span>
            <span
              className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums transition-colors"
              style={{ color: tempColor }}
            >
              {isResult && game.targetTemp !== null ? `${game.targetTemp} °C` : `${temp} °C`}
            </span>
            <span className="flex items-center gap-1 text-xs font-bold text-[#FF6B57] tabular-nums">
              {max}° <Flame className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Visual thermometer tube */}
          <div className="relative flex w-full items-center justify-center gap-4">
            <div className="relative h-28 sm:h-36 w-9 rounded-full border-2 border-[#2C3354] bg-[#0E101E] p-1 overflow-hidden">
              <div
                className="absolute bottom-1 left-1 right-1 rounded-full transition-all duration-100"
                style={{
                  height: `${Math.max(6, (isResult && game.targetTemp !== null ? (game.targetTemp - min) / (max - min) : ratio) * 96)}%`,
                  background: `linear-gradient(to top, #38BDF8, #F5B841, #FF6B57)`,
                }}
              />
            </div>
            <div className="flex flex-col justify-between h-28 sm:h-36 text-[11px] font-mono text-slate-400 tabular-nums">
              {ticks.map((t) => (
                <span key={t}>{t} °C</span>
              ))}
            </div>
          </div>

          <input
            type="range"
            min={min}
            max={max}
            step={1}
            disabled={isResult || submitted}
            value={temp}
            onChange={(e) => applyTemp(Number(e.target.value))}
            className="spectre-slider disabled:opacity-50"
          />

          <div className="grid w-full grid-cols-4 gap-1.5">
            {[-25, -5, +5, +25].map((delta) => (
              <button
                key={delta}
                type="button"
                disabled={isResult || submitted}
                onClick={() => applyTemp(temp + delta)}
                className="rounded-lg border border-[#2C3354] bg-[#202540] py-1.5 text-xs font-bold text-slate-200 hover:border-[#F5B841]/60 disabled:opacity-40"
              >
                {delta > 0 ? `+${delta}°` : `${delta}°`}
              </button>
            ))}
          </div>
          {!isResult && !submitted && (
            <p className="text-[11px] text-slate-400">Molette ou flèches ← / → pour ajuster</p>
          )}
        </div>
      </div>

      <GameActionDock maxWidth="4xl">
        {!isResult ? (
          <>
            <div className="text-xs sm:text-sm font-bold text-white tabular-nums truncate">
              Ton choix : <span style={{ color: tempColor }}>{temp} °C</span>
            </div>
            <button
              type="button"
              disabled={submitted}
              onClick={handleSubmit}
              className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#FF6B57] px-4 sm:px-5 py-2 text-sm font-extrabold text-[#0E101E] hover:bg-[#FF8270] disabled:bg-[#34D399] disabled:text-[#0E101E]"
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
                className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#F5B841] px-4 sm:px-5 py-2 text-sm font-extrabold text-[#0E101E] hover:brightness-110"
              >
                <span>{game.round >= game.totalRounds ? 'Podium' : 'Manche suivante'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </>
        )}
      </GameActionDock>
    </div>
  );
}
