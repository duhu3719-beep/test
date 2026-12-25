import { useEffect, useMemo } from 'react';
import { soundFx } from '../../lib/sound';

interface PerfectHitOverlayProps {
  triggerKey: string | null;
  label?: string;
}

const CONFETTI_COLORS = ['#F5B841', '#FF6B57', '#34D399', '#38BDF8', '#A78BFA', '#FDE047'];

export function PerfectHitOverlay({ triggerKey, label = 'PILE DESSUS !' }: PerfectHitOverlayProps) {
  useEffect(() => {
    if (!triggerKey) return;
    soundFx.bullseye();
  }, [triggerKey]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 3.7 + ((i * 19) % 7)) % 98}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(i % 6) * 0.07}s`,
        size: 7 + (i % 4) * 3,
      })),
    []
  );

  if (!triggerKey) return null;

  return (
    <div
      key={triggerKey}
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-amber-300/45 via-amber-400/20 to-transparent animate-perfect-flash" />
      <div className="absolute inset-x-0 top-20 flex justify-center px-4">
        <div className="animate-stamp-slam rounded-2xl border-2 border-amber-300 bg-[#0E101E]/95 px-6 py-2.5 shadow-[0_0_40px_rgba(245,184,65,0.55)]">
          <p className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-amber-300">
            🎯 {label}
          </p>
        </div>
      </div>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 rounded-sm animate-confetti-fall"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${Math.round(p.size * 0.55)}px`,
            backgroundColor: p.color,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
