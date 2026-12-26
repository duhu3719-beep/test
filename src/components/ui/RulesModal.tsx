import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, BookOpen, Keyboard, Trophy } from 'lucide-react';
import { GAME_CATALOG } from '../../shared/constants';
import { loadPrefs, savePrefs } from '../../lib/preferences';
import type { GameId } from '../../shared/types';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
  initialGameId: GameId;
}

const KEYBOARD_SHORTCUTS: Array<{ keys: string; desc: string }> = [
  { keys: 'Espace', desc: 'Action rapide (Duel de Réflexes, validation)' },
  { keys: '← / →', desc: 'Vrai ou Intox Éclair, choix gauche/droite' },
  { keys: 'Entrée', desc: 'Valider une réponse texte ou numérique' },
  { keys: 'Échap', desc: 'Fermer un menu, une modale ou la carte' },
  { keys: 'M / Tab', desc: 'Afficher ou masquer la mini-carte dans Station Zéro' },
];

export function RulesModal({ open, onClose, initialGameId }: RulesModalProps) {
  const [tab, setTab] = useState<GameId>(initialGameId);
  const [view, setView] = useState<'rules' | 'keys'>('rules');

  useEffect(() => {
    if (open) {
      const remembered = loadPrefs().lastRulesGameId as GameId | null;
      const valid = remembered && GAME_CATALOG.some((g) => g.id === remembered) ? remembered : initialGameId;
      setTab(valid);
      setView('rules');
    }
  }, [open, initialGameId]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const game = GAME_CATALOG.find((g) => g.id === tab) || GAME_CATALOG[0];

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rules-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl max-h-[88dvh] flex flex-col overflow-hidden rounded-2xl bg-[#171B30] border border-[#2C3354] shadow-2xl"
          >
            <div className="shrink-0 flex items-center justify-between gap-4 px-4 sm:px-6 pt-4 pb-3 border-b border-[#2C3354]">
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen className="w-5 h-5 text-[#F5B841] shrink-0" />
                <h2 id="rules-modal-title" className="text-lg sm:text-xl font-bold text-white truncate">
                  Aide &amp; règles
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Fermer les règles"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-[#202540] transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="shrink-0 grid grid-cols-2 gap-1.5 px-4 sm:px-6 pt-3 pb-2 border-b border-[#2C3354]/60 bg-[#171B30]">
              <button
                type="button"
                onClick={() => setView('rules')}
                className={`min-h-[36px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  view === 'rules' ? 'bg-[#202646] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Règles du jeu
              </button>
              <button
                type="button"
                onClick={() => setView('keys')}
                className={`min-h-[36px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  view === 'keys' ? 'bg-[#202646] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" />
                Raccourcis clavier
              </button>
            </div>

            {view === 'rules' ? (
              <>
                <div className="shrink-0 px-4 sm:px-6 pt-3 pb-2 bg-[#171B30] border-b border-[#2C3354]/60">
                  <div className="flex items-center gap-2">
                    <label htmlFor="rules-game-select" className="text-xs font-semibold text-slate-400 shrink-0">
                      Jeu :
                    </label>
                    <select
                      id="rules-game-select"
                      value={tab}
                      onChange={(e) => {
                        const next = e.target.value as GameId;
                        setTab(next);
                        savePrefs({ lastRulesGameId: next });
                      }}
                      className="flex-1 min-w-0 rounded-xl bg-[#0E101E] border border-[#2C3354] px-3 py-2 text-xs sm:text-sm font-semibold text-white focus:outline-none focus:border-[#F5B841]"
                    >
                      {GAME_CATALOG.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">
                      {game.players} · Environ {game.duration}
                    </p>
                    <h3 className="text-lg font-bold text-white">{game.title}</h3>
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">{game.subtitle}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-white mb-2">Déroulement</h4>
                    <ol className="space-y-2">
                      {game.rules.map((step, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
                          <span className="font-mono tabular-nums text-xs font-bold text-[#F5B841] mt-0.5 shrink-0">
                            {i + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-3 border-t border-[#2C3354]">
                    <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-[#F5B841]" />
                      Attribution des points
                    </h4>
                    <ul className="space-y-1.5">
                      {game.scoring.map((line, i) => (
                        <li key={i} className="text-sm text-slate-300 leading-relaxed">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 py-4 space-y-2.5">
                {KEYBOARD_SHORTCUTS.map((sc) => (
                  <div
                    key={sc.keys}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#0E101E] border border-white/[0.06] px-3.5 py-2.5"
                  >
                    <span className="text-xs sm:text-sm text-slate-300">{sc.desc}</span>
                    <kbd className="shrink-0 rounded-lg border border-white/15 bg-[#171B30] px-2.5 py-1 font-mono text-xs font-bold text-[#F5B841]">
                      {sc.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            )}

            <div className="shrink-0 flex justify-end px-4 sm:px-6 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3 border-t border-[#2C3354] bg-[#13172A]">
              <button
                onClick={onClose}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-[#FF6B57] hover:bg-[#FF8270] text-[#0E101E] font-bold text-sm transition-colors"
              >
                Compris
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
