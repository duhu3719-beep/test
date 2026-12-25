import { useEffect, useState } from 'react';
import { ArrowRight, Check, MapPin as MapPinIcon } from 'lucide-react';
import type { MapPin, OuCartePublicState, RoomPublicState } from '../../shared/types';
import { TimerBar } from '../ui/TimerBar';
import { WorldMapSvg } from './WorldMapSvg';
import { SkipResultButton } from '../ui/SkipResultButton';
import { soundFx } from '../../lib/sound';
import { useKeyboardShortcuts } from '../../lib/useKeyboardShortcuts';
import { loadDraft, saveDraft } from '../../lib/draftStore';

interface OuCarteGameProps {
  room: RoomPublicState;
  game: OuCartePublicState;
  isHost: boolean;
  serverOffsetMs: number;
  onSubmitPin: (pin: MapPin) => void;
  onNextRound: () => void;
  onVoteSkip: () => void;
}

export function OuCarteGame({
  room,
  game,
  isHost,
  serverOffsetMs,
  onSubmitPin,
  onNextRound,
  onVoteSkip,
}: OuCarteGameProps) {
  const draftKey = `carte_${room.code}_${game.round}`;
  const [pin, setPin] = useState<MapPin | null>(() => game.myPin ?? loadDraft<MapPin | null>(draftKey, null));

  useEffect(() => {
    if (game.phase === 'guessing') {
      setPin(game.myPin ?? loadDraft<MapPin | null>(draftKey, null));
    }
  }, [game.round, game.phase, game.myPin, draftKey]);

  const isResult = game.phase === 'round_result';
  const submitted = game.myPin !== null;

  const handleSelectPin = (nextPin: MapPin) => {
    if (isResult || submitted) return;
    setPin(nextPin);
    saveDraft(draftKey, nextPin);
    soundFx.pop();
  };

  const handleSubmit = () => {
    if (isResult || submitted || !pin) return;
    soundFx.lock();
    onSubmitPin(pin);
  };

  useKeyboardShortcuts({
    enabled: true,
    onEnter: () => {
      if (!isResult && !submitted && pin) handleSubmit();
      else if (isResult && isHost) onNextRound();
      else if (isResult) onVoteSkip();
    },
  });

  return (
    <div className="mx-auto w-full max-w-5xl space-y-2 px-3 pb-24 pt-2 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-sm font-bold text-white">
            C’est où sur la carte ? · Manche {game.round}/{game.totalRounds}
          </span>
          {game.isDoubleRound && (
            <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-300">
              Points ×2
            </span>
          )}
        </div>
        <span className="text-xs font-semibold text-slate-400 tabular-nums">
          {game.submittedIds.length}/{room.players.filter((p) => p.connected).length} placés
        </span>
      </div>

      <TimerBar
        endsAt={game.phaseEndsAt}
        durationMs={game.phaseDurationMs}
        serverOffsetMs={serverOffsetMs}
        label={isResult ? 'Manche suivante dans' : 'Clique sur la carte du monde'}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#2C3354] bg-[#171B30] px-4 py-2.5">
        <div>
          <p className="font-display text-base sm:text-lg font-bold text-white">{game.clueTitle}</p>
          <p className="text-xs text-slate-300">{game.clueHint}</p>
        </div>
        {isResult && game.targetLabel && (
          <div className="rounded-xl border border-[#34D399]/40 bg-[#34D399]/12 px-3 py-1.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6EE7B7]">Bonne réponse</p>
            <p className="font-display text-sm font-extrabold text-white">{game.targetLabel}</p>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl h-[44vh] min-h-[220px] max-h-[410px]">
        <WorldMapSvg
          myPin={pin}
          targetPin={game.targetPin}
          pins={game.pins}
          distancesKm={game.distancesKm}
          players={room.players}
          interactive={!isResult && !submitted}
          onSelectPin={handleSelectPin}
        />
      </div>

      {isResult && game.distancesKm && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl border border-[#2C3354] bg-[#171B30] p-2.5">
          {room.players
            .filter((p) => game.distancesKm?.[p.id] !== undefined)
            .sort((a, b) => (game.distancesKm?.[a.id] ?? 99999) - (game.distancesKm?.[b.id] ?? 99999))
            .map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-1 rounded-lg bg-[#0E101E] px-2.5 py-1.5 text-xs">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="truncate font-semibold text-white">{p.name}</span>
                </span>
                <span className="shrink-0 tabular-nums text-slate-300">
                  {game.distancesKm?.[p.id]} km
                  <span className="ml-1 font-bold text-[#34D399]">+{game.roundDeltas?.[p.id] ?? 0}</span>
                </span>
              </div>
            ))}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#2C3354] bg-[#0E101E]/95 px-4 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
          {!isResult ? (
            <>
              <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-300">
                <MapPinIcon className="h-4 w-4 text-[#FF6B57]" />
                {pin ? 'Repère posé — valide !' : 'Touche un endroit sur la carte'}
              </div>
              <button
                type="button"
                disabled={submitted || !pin}
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B57] px-5 py-2.5 text-sm font-extrabold text-[#0E101E] hover:bg-[#FF8270] disabled:opacity-45"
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
