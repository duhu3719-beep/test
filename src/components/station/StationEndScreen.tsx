import { RotateCcw, Home } from 'lucide-react';
import type { StationPublicState } from '../../shared/station/types';
import { AstronautAvatar } from './AstronautAvatar';

interface StationEndScreenProps {
  state: StationPublicState;
  onReturnLobby: () => void;
  onReplay: () => void;
  onLeave: () => void;
}

export function StationEndScreen({
  state,
  onReturnLobby,
  onReplay,
  onLeave,
}: StationEndScreenProps) {
  const victory = state.victory;
  const isHost = state.hostId === state.myPlayerId;
  const villagerWin = victory?.winner === 'villager';

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#0B1024] text-white flex items-center justify-center px-3 py-3 sm:px-4 sm:py-5">
      <div className="w-full max-w-4xl max-h-full flex flex-col overflow-hidden rounded-3xl bg-[#171B30] border-2 border-[#2C3354] p-4 sm:p-6 gap-4 shadow-2xl text-center">
        <div className="shrink-0 space-y-1">
          <p className={`text-xs sm:text-sm font-bold ${villagerWin ? 'text-[#34D399]' : 'text-[#FF6B57]'}`}>
            Fin de la partie
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
            {villagerWin ? 'Victoire des Villageois !' : 'Victoire des Saboteurs !'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            {victory?.reasonText}
          </p>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 pr-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {state.players.map((p) => {
              const isSab = p.role === 'saboteur';
              return (
                <div
                  key={p.id}
                  className={`rounded-2xl p-2.5 border-2 flex flex-col items-center gap-1 ${
                    isSab
                      ? 'bg-[#3A1E26]/65 border-[#FF6B57]'
                      : 'bg-[#0B1024] border-[#34D399]/60'
                  }`}
                >
                  <AstronautAvatar
                    colorId={p.colorId}
                    skinId={p.skinId}
                    avatar={p.avatar}
                    avatarPhotoUrl={p.avatarPhotoUrl}
                    size={52}
                    fallen={!p.alive}
                  />
                  <p className="font-bold text-xs sm:text-sm text-white truncate max-w-full">{p.name}</p>
                  <p className={`text-[11px] font-semibold ${isSab ? 'text-[#FF8270]' : 'text-[#34D399]'}`}>
                    {p.role === 'saboteur'
                      ? 'Saboteur'
                      : p.role === 'engineer'
                        ? 'Ingénieur'
                        : p.role === 'analyst'
                          ? 'Analyste'
                          : p.role === 'sheriff'
                            ? 'Shérif'
                            : p.role === 'jester'
                              ? 'Fou'
                              : p.role === 'chameleon'
                                ? 'Caméléon'
                                : 'Villageois'}{' '}
                    {!p.alive ? '· Éliminé' : ''}
                  </p>
                </div>
              );
            })}
          </div>

          {state.playerStats && state.playerStats.length > 0 && (
            <div className="rounded-2xl border border-[#2C3354] bg-[#0B1024]/70 p-3 text-left">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Statistiques de la partie
              </p>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-1.5 text-xs">
                {state.players.map((p) => {
                  const st = state.playerStats?.find((x) => x.playerId === p.id);
                  if (!st) return null;
                  return (
                    <div key={p.id} className="rounded-xl bg-[#171B30] px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <span className="font-bold text-white truncate">{p.name}</span>
                      <span className="text-slate-300 tabular-nums shrink-0">
                        ✅ {st.missionsDone} · ⚔️ {st.kills} · ⏱️ {st.survivedSec}s
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-[#2C3354]/70">
          {isHost && (
            <>
              <button
                type="button"
                onClick={onReplay}
                className="min-h-[44px] px-5 rounded-2xl bg-[#FF6B57] hover:bg-[#FF8270] text-[#0B1024] font-extrabold text-sm flex items-center gap-2 transition"
              >
                <RotateCcw className="w-4 h-4" />
                Rejouer immédiatement
              </button>
              <button
                type="button"
                onClick={onReturnLobby}
                className="min-h-[44px] px-5 rounded-2xl bg-[#202540] hover:bg-[#2F3861] text-white font-bold text-sm flex items-center gap-2 transition"
              >
                <Home className="w-4 h-4" />
                Retour au salon
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onLeave}
            className="min-h-[44px] px-4 rounded-2xl bg-[#0B1024] border border-[#2C3354] text-slate-300 font-semibold text-sm"
          >
            Menu principal
          </button>
        </div>
      </div>
    </div>
  );
}
