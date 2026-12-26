import { useEffect, useState } from 'react';
import { HandMetal, MessageSquareHeart, Smile } from 'lucide-react';
import type { ReactionEvent } from '../../shared/types';
import { REACTION_EMOJIS } from '../../shared/constants';
import { QUICK_GAME_PHRASES } from '../../shared/arcadeConstants';
import { unlockAchievement } from '../../lib/preferences';
import { getSocket, emitAck } from '../../lib/socket';
import { soundFx } from '../../lib/sound';
import { useKeyboardShortcuts } from '../../lib/useKeyboardShortcuts';

interface ReactionsOverlayProps {
  /** Place floating trigger slightly higher when mobile sticky action bar is present */
  offsetBottom?: boolean;
  /** Hide the trigger bar on TV spectator screens (only show floating emojis) */
  displayOnly?: boolean;
  /** Optional quick chat phrases handler */
  onSendPhrase?: (text: string) => void;
  /** Optional applause wave handler */
  onApplause?: () => void;
}

export function ReactionsOverlay({
  offsetBottom = false,
  displayOnly = false,
  onSendPhrase,
  onApplause,
}: ReactionsOverlayProps) {
  const [floating, setFloating] = useState<ReactionEvent[]>([]);
  const [combo, setCombo] = useState<{ id: string; emoji: string; count: number } | null>(null);
  const [lastEmoji, setLastEmoji] = useState<string>(REACTION_EMOJIS[0] || '🔥');
  const [panel, setPanel] = useState<'none' | 'emoji' | 'phrases'>('none');

  useEffect(() => {
    const socket = getSocket();
    const timeouts = new Set<number>();

    const onReaction = (event: ReactionEvent) => {
      if (!event?.id || !event?.emoji) return;
      setFloating((prev) => {
        const next = prev.length >= 24 ? prev.slice(prev.length - 23) : prev;
        return [...next, event];
      });
      if (event.isCombo) {
        soundFx.comboReaction();
        const cid = event.id;
        setCombo({ id: cid, emoji: event.emoji, count: event.comboCount || 3 });
        const ctid = window.setTimeout(() => {
          timeouts.delete(ctid);
          setCombo((prev) => (prev?.id === cid ? null : prev));
        }, 1500);
        timeouts.add(ctid);
      }
      const tid = window.setTimeout(() => {
        timeouts.delete(tid);
        setFloating((prev) => prev.filter((item) => item.id !== event.id));
      }, 2450);
      timeouts.add(tid);
    };

    socket.on('room:reaction', onReaction);
    return () => {
      socket.off('room:reaction', onReaction);
      for (const tid of timeouts) window.clearTimeout(tid);
      timeouts.clear();
    };
  }, []);

  const send = (emoji: string) => {
    setLastEmoji(emoji);
    emitAck('room:reaction', { emoji });
  };

  const handleApplause = () => {
    if (!onApplause) return;
    soundFx.applauseWave();
    unlockAchievement('applause');
    onApplause();
    setPanel('none');
  };

  useKeyboardShortcuts({
    enabled: !displayOnly,
    onSpace: () => send(lastEmoji),
  });

  return (
    <>
      {/* Pure CSS GPU-accelerated floating emoji stream */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {floating.map((rx) => (
          <div
            key={rx.id}
            className="animate-reaction-float absolute bottom-20 flex flex-col items-center gap-0.5 will-change-transform"
            style={{ left: `${rx.x}%` }}
          >
            <span className="text-4xl sm:text-5xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] select-none">
              {rx.emoji}
            </span>
            <span
              className="rounded-full bg-[#0E101E]/85 px-2 py-0.5 text-[10px] font-bold text-white shadow"
              style={{ borderBottom: `2px solid ${rx.playerColor}` }}
            >
              {rx.playerName}
            </span>
          </div>
        ))}

        {combo && (
          <div
            key={combo.id}
            className="animate-combo-burst absolute left-1/2 top-1/2 flex flex-col items-center gap-1 will-change-transform"
          >
            <span className="text-[7rem] sm:text-[9rem] leading-none drop-shadow-[0_0_40px_rgba(245,184,65,0.65)] select-none">
              {combo.emoji}
            </span>
            <span className="rounded-full border border-amber-300/70 bg-[#0E101E]/95 px-4 py-1 font-display text-sm font-extrabold uppercase tracking-widest text-amber-300 shadow-xl">
              COMBO ×{combo.count}
            </span>
          </div>
        )}
      </div>

      {/* Compact thumb-friendly reaction & quick-phrase dock */}
      {!displayOnly && (
        <div
          className={`fixed right-3 z-40 flex flex-col items-end gap-1.5 ${
            offsetBottom
              ? 'bottom-[calc(4.35rem+env(safe-area-inset-bottom))]'
              : 'bottom-[calc(0.9rem+env(safe-area-inset-bottom))] sm:bottom-4'
          }`}
        >
          {panel === 'phrases' && onSendPhrase && (
            <div className="max-w-[calc(100vw-1.5rem)] flex flex-wrap justify-end gap-1.5 rounded-2xl border border-[#2C3354] bg-[#171B30]/95 p-2 shadow-2xl backdrop-blur-md">
              {onApplause && (
                <button
                  type="button"
                  onClick={handleApplause}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25 active:scale-95 transition"
                >
                  <HandMetal className="h-3.5 w-3.5" />
                  Bravo !
                </button>
              )}
              {QUICK_GAME_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => {
                    onSendPhrase(phrase);
                    setPanel('none');
                  }}
                  className="rounded-full border border-white/12 bg-white/6 px-2.5 py-1 text-[11px] font-semibold text-white/90 hover:bg-white/14 active:scale-95 transition"
                >
                  {phrase}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            {panel === 'emoji' && (
              <div className="flex items-center gap-0.5 rounded-full border border-[#2C3354] bg-[#171B30]/95 px-1.5 py-1 shadow-2xl backdrop-blur-md">
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => send(emoji)}
                    aria-label={`Envoyer ${emoji}`}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition hover:bg-[#202540] active:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            {onSendPhrase && (
              <button
                type="button"
                onClick={() => setPanel((p) => (p === 'phrases' ? 'none' : 'phrases'))}
                aria-label={panel === 'phrases' ? 'Fermer les phrases rapides' : 'Envoyer une phrase rapide'}
                title="Phrases rapides & Bravo"
                className={`flex h-10 w-10 items-center justify-center rounded-full border shadow-xl transition active:scale-95 ${
                  panel === 'phrases'
                    ? 'border-[#38BDF8] bg-[#38BDF8] text-[#0E101E]'
                    : 'border-[#2C3354] bg-[#171B30]/95 text-[#38BDF8] hover:border-[#38BDF8]/60 backdrop-blur-md'
                }`}
              >
                <MessageSquareHeart className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setPanel((p) => (p === 'emoji' ? 'none' : 'emoji'))}
              aria-label={panel === 'emoji' ? 'Fermer les réactions' : 'Réagir avec un émoji'}
              title="Réactions en direct"
              className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border shadow-xl transition active:scale-95 ${
                panel === 'emoji'
                  ? 'border-[#FF6B57] bg-[#FF6B57] text-[#0E101E]'
                  : 'border-[#2C3354] bg-[#171B30]/95 text-[#F5B841] hover:border-[#F5B841]/60 backdrop-blur-md'
              }`}
            >
              <Smile className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
