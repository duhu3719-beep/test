import { useState } from 'react';
import { BarChart3, Coffee, HandMetal, Radio, SkipForward, Tv, X } from 'lucide-react';
import type { GameId, RoomPublicState } from '../../shared/types';
import { GAME_CATALOG } from '../../shared/constants';

interface TvRemoteModalProps {
  room: RoomPublicState;
  onClose: () => void;
  onUpdatePartyTitle: (title: string) => void;
  onSetPause: (active: boolean, seconds?: number, label?: string) => void;
  onStartPoll: (options: GameId[]) => void;
  onApplause: () => void;
  onNextRound: () => void;
}

export function TvRemoteModal({
  room,
  onClose,
  onUpdatePartyTitle,
  onSetPause,
  onStartPoll,
  onApplause,
  onNextRound,
}: TvRemoteModalProps) {
  const [title, setTitle] = useState(room.settings.partyTitle || '');
  const [picked, setPicked] = useState<GameId[]>(['thermo-quiz', 'duel-reflexes', 'emoji-film']);
  const isPaused = Boolean(room.pauseBreak?.active);

  const togglePick = (id: GameId) => {
    setPicked((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length < 4
          ? [...prev, id]
          : prev,
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#141729] p-5 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-sky-400" />
            <h3 className="font-display text-lg font-bold">Télécommande TV &amp; Salon</h3>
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

        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-white/70">Nom de la soirée (affiché sur la TV)</label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={40}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Anniv de Théo 🎉"
                className="flex-1 rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-sky-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onUpdatePartyTitle(title.trim())}
                className="rounded-xl bg-sky-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
              >
                OK
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSetPause(!isPaused, 180, 'Pause verre / toilettes')}
              className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-xs font-bold transition ${
                isPaused
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-100'
                  : 'border-amber-400/35 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25'
              }`}
            >
              <Coffee className="h-4 w-4" />
              {isPaused ? 'Reprendre' : 'Pause 3 min'}
            </button>
            <button
              type="button"
              onClick={onApplause}
              className="flex items-center justify-center gap-2 rounded-2xl border border-pink-400/35 bg-pink-500/15 px-3 py-2.5 text-xs font-bold text-pink-100 hover:bg-pink-500/25"
            >
              <HandMetal className="h-4 w-4" />
              Applaudir
            </button>
            {room.status === 'playing' && (
              <button
                type="button"
                onClick={onNextRound}
                className="col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-3 py-2.5 text-xs font-bold text-white hover:bg-indigo-400"
              >
                <SkipForward className="h-4 w-4" />
                Passer à la manche suivante
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white/85">
                <BarChart3 className="h-4 w-4 text-sky-400" />
                Sondage du public (prochain jeu)
              </span>
              <span className="text-[11px] text-white/50">{picked.length}/4</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {GAME_CATALOG.slice(0, 18).map((g) => {
                const active = picked.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => togglePick(g.id)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'border-sky-400 bg-sky-500/25 text-white'
                        : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {g.title}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={picked.length < 2}
              onClick={() => {
                onStartPoll(picked);
                onClose();
              }}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-3 py-2 text-xs font-black text-slate-950 disabled:opacity-40 hover:bg-sky-400"
            >
              <Tv className="h-4 w-4" />
              Lancer le vote sur les écrans
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
