import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../../lib/pwa';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOS, setShowIOS] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#34D399] hover:bg-[#10B981] text-[#0E101E] font-bold transition ${
          compact ? 'min-h-[38px] px-2.5 text-xs' : 'min-h-[42px] px-4 text-sm'
        }`}
        aria-label="Installer l’application"
        title="Installer sur l’écran d’accueil"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={compact ? 'hidden sm:inline' : ''}>Installer</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOS(true)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#202540] border border-[#2C3354] text-slate-200 font-semibold hover:border-[#34D399] transition ${
            compact ? 'min-h-[38px] px-2.5 text-xs' : 'min-h-[42px] px-3.5 text-sm'
          }`}
        >
          <Download className="w-4 h-4 text-[#34D399]" />
          <span className={compact ? 'hidden sm:inline' : ''}>Installer</span>
        </button>
        {showIOS && (
          <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4" onClick={() => setShowIOS(false)}>
            <div className="w-full max-w-sm rounded-2xl bg-[#171B30] border border-[#2C3354] p-5 space-y-3 text-white" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">Installer sur iPhone / iPad</h3>
                <button type="button" onClick={() => setShowIOS(false)} className="p-1.5 rounded-lg hover:bg-[#202540]">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                1. Touche le bouton <strong>Partager</strong> dans Safari.<br />
                2. Choisis <strong>Sur l’écran d’accueil</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOS(false)}
                className="w-full min-h-[42px] rounded-xl bg-[#34D399] text-[#0E101E] font-bold text-sm"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  return (
    <div className="fixed top-[calc(3.25rem+env(safe-area-inset-top))] sm:top-[calc(3.75rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-amber-500 text-[#0E101E] font-bold px-3 py-1 text-[11px] shadow-xl whitespace-nowrap">
      <span className="h-2 w-2 rounded-full bg-[#0E101E] animate-pulse" />
      Hors-ligne — Mode cache actif
    </div>
  );
}
