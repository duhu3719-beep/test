import { HandMetal, MessageSquareHeart } from 'lucide-react';
import { QUICK_GAME_PHRASES } from '../../shared/arcadeConstants';
import { unlockAchievement } from '../../lib/preferences';
import { soundFx } from '../../lib/sound';

interface QuickPhraseBarProps {
  onSendPhrase: (text: string) => void;
  onApplause: () => void;
}

export function QuickPhraseBar({ onSendPhrase, onApplause }: QuickPhraseBarProps) {
  const handleApplause = () => {
    soundFx.applauseWave();
    unlockAchievement('applause');
    onApplause();
  };

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
      <button
        type="button"
        onClick={handleApplause}
        className="shrink-0 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25 active:scale-95 transition"
        title="Envoyer une vague d’applaudissements"
      >
        <HandMetal className="h-3.5 w-3.5" />
        Bravo !
      </button>
      <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-white/35 mx-0.5" />
      {QUICK_GAME_PHRASES.map((phrase) => (
        <button
          key={phrase}
          type="button"
          onClick={() => onSendPhrase(phrase)}
          className="shrink-0 rounded-full border border-white/12 bg-white/6 px-2.5 py-1 text-[11px] font-semibold text-white/85 hover:bg-white/14 active:scale-95 transition"
        >
          {phrase}
        </button>
      ))}
    </div>
  );
}
