import { useEffect, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { GAME_ONBOARDING_TIPS } from '../../shared/arcadeConstants';
import { loadPrefs, markTipSeen } from '../../lib/preferences';

interface OnboardingTipProps {
  gameId: string;
}

export function OnboardingTip({ gameId }: OnboardingTipProps) {
  const tip = GAME_ONBOARDING_TIPS[gameId];
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (!tip) return true;
    return loadPrefs().seenTips.includes(gameId);
  });

  useEffect(() => {
    setDismissed(!tip || loadPrefs().seenTips.includes(gameId));
  }, [gameId, tip]);

  if (!tip || dismissed) return null;

  const handleClose = () => {
    markTipSeen(gameId);
    setDismissed(true);
  };

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-2 text-xs text-amber-100">
      <div className="flex items-center gap-2 min-w-0">
        <HelpCircle className="h-4 w-4 shrink-0 text-amber-300" />
        <span className="leading-snug">{tip}</span>
      </div>
      <button
        type="button"
        onClick={handleClose}
        className="shrink-0 rounded-lg p-1 text-amber-200/80 hover:bg-amber-400/20 hover:text-white transition"
        aria-label="Fermer l’astuce"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
