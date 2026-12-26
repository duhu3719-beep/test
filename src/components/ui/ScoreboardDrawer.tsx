import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, X, Trophy, RotateCcw, Crown, Coins } from 'lucide-react';
import type { PlayerPublic } from '../../shared/types';
import { PlayerAvatar } from './PlayerAvatar';

interface ScoreboardDrawerProps {
  open: boolean;
  onClose: () => void;
  players: PlayerPublic[];
  myPlayerId: string;
  isHost: boolean;
  teamMode?: boolean;
  onResetScores: () => void;
}

export function ScoreboardDrawer({
  open,
  onClose,
  players,
  myPlayerId,
  isHost,
  teamMode = false,
  onResetScores,
}: ScoreboardDrawerProps) {
  const [tab, setTab] = useState<'scores' | 'stats'>('scores');
  const [confirmReset, setConfirmReset] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      return;
    }
    document.documentElement.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, [open, onClose]);

  const sorted = [...players].sort((a, b) => b.score - a.score || b.gold - a.gold);
  const redTotal = players.filter((p) => p.team === 'red').reduce((s, p) => s + p.score, 0);
  const blueTotal = players.filter((p) => p.team === 'blue').reduce((s, p) => s + p.score, 0);
  const greenPlayers = players.filter((p) => p.team === 'green');
  const greenTotal = greenPlayers.reduce((s, p) => s + p.score, 0);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Classement du salon"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-sm h-dvh pt-safe pb-safe bg-[#171B30] border-l border-[#2C3354] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#2C3354]">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-[#F5B841]" />
                <h2 className="text-lg font-bold text-white">Scores du salon</h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Fermer le classement"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-[#202540] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 border-b border-[#2C3354] p-2.5">
              <button
                type="button"
                onClick={() => setTab('scores')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  tab === 'scores' ? 'bg-[#FF6B57] text-[#0E101E]' : 'bg-[#202540] text-slate-300'
                }`}
              >
                Classement
              </button>
              <button
                type="button"
                onClick={() => setTab('stats')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  tab === 'stats' ? 'bg-[#F5B841] text-[#0E101E]' : 'bg-[#202540] text-slate-300'
                }`}
              >
                Stats soirée
              </button>
            </div>

            {teamMode && (
              <div className={`grid gap-2 border-b border-[#2C3354] px-4 py-2.5 ${greenPlayers.length > 0 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 px-2 py-1.5 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-rose-300">Rouge</p>
                  <p className="font-mono text-base sm:text-lg font-extrabold text-white tabular-nums">{redTotal}</p>
                </div>
                <div className="rounded-xl border border-sky-500/40 bg-sky-500/12 px-2 py-1.5 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">Bleu</p>
                  <p className="font-mono text-base sm:text-lg font-extrabold text-white tabular-nums">{blueTotal}</p>
                </div>
                {greenPlayers.length > 0 && (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-2 py-1.5 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Vert</p>
                    <p className="font-mono text-base sm:text-lg font-extrabold text-white tabular-nums">{greenTotal}</p>
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 divide-y divide-[#2C3354]/70">
              {tab === 'scores' ? (
                sorted.map((p, index) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono tabular-nums text-xs font-bold text-slate-400 w-5 text-center shrink-0">
                        {index + 1}
                      </span>
                      <PlayerAvatar
                        avatar={p.avatar}
                        photoUrl={p.photoUrl}
                        frame={p.avatarFrame}
                        photoFilter={p.photoFilter}
                        isLeader={p.isLeader}
                        color={p.color}
                        name={p.name}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-sm text-white truncate">
                            {p.name}
                          </span>
                          {p.isHost && <Crown className="w-3.5 h-3.5 text-[#F5B841] shrink-0" />}
                          {teamMode && p.team && (
                            <span
                              className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                                p.team === 'red' ? 'bg-rose-500' : p.team === 'green' ? 'bg-emerald-500' : 'bg-sky-500'
                              }`}
                            />
                          )}
                          {p.isBot && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider text-[#38BDF8] shrink-0">
                              <Bot className="w-3 h-3" aria-hidden="true" />
                              Bot
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          {p.id === myPlayerId
                            ? 'Toi'
                            : p.isBot
                              ? 'Bot'
                              : p.connected
                                ? 'En ligne'
                                : 'Déconnecté'}
                          {p.gold > 0 ? ` · ${p.gold} or` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono tabular-nums text-base font-bold text-white">
                        {p.score}
                      </span>
                      <span className="text-xs text-slate-400 ml-1">pts</span>
                      {p.gold > 0 && (
                        <div className="flex items-center justify-end gap-1 text-[11px] text-[#F5B841] font-mono tabular-nums">
                          <Coins className="w-3 h-3" />
                          {p.gold}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                sorted.map((p) => {
                  const st = p.stats;
                  return (
                    <div key={p.id} className="py-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white truncate">{p.name}</span>
                        <span className="text-xs font-mono text-[#F5B841] tabular-nums">
                          Série max {st?.maxStreak ?? 0}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                        <div className="rounded-lg bg-[#0E101E] px-2 py-1 text-center">
                          <p className="text-slate-400">Manches</p>
                          <p className="font-bold text-white tabular-nums">{st?.roundsWon ?? 0}</p>
                        </div>
                        <div className="rounded-lg bg-[#0E101E] px-2 py-1 text-center">
                          <p className="text-slate-400">Parfaits</p>
                          <p className="font-bold text-[#34D399] tabular-nums">{st?.perfectHits ?? 0}</p>
                        </div>
                        <div className="rounded-lg bg-[#0E101E] px-2 py-1 text-center">
                          <p className="text-slate-400">Remontée</p>
                          <p className="font-bold text-[#38BDF8] tabular-nums">+{st?.bestComeback ?? 0}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {isHost && (
              <div className="p-4 border-t border-[#2C3354]">
                <button
                  onClick={() => {
                    if (!confirmReset) {
                      setConfirmReset(true);
                      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
                      resetTimerRef.current = window.setTimeout(() => setConfirmReset(false), 3200);
                      return;
                    }
                    setConfirmReset(false);
                    onResetScores();
                  }}
                  className={`w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors ${
                    confirmReset
                      ? 'border-[#FF6B57] bg-[#FF6B57] text-[#0E101E]'
                      : 'border-[#2C3354] hover:border-[#FF6B57]/60 hover:text-[#FF6B57] text-slate-300'
                  }`}
                >
                  <RotateCcw className="w-4 h-4" />
                  {confirmReset ? 'Confirmer la remise à zéro ?' : 'Remettre les scores à zéro'}
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
