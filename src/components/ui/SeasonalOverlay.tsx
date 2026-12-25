import type { SeasonalFx } from '../../shared/types';

interface SeasonalOverlayProps {
  effect: SeasonalFx;
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.3 + 3) % 96}%`,
  delay: `${(i * 0.65) % 6}s`,
  duration: `${7 + (i % 5) * 1.4}s`,
  size: `${14 + (i % 3) * 5}px`,
}));

export function SeasonalOverlay({ effect }: SeasonalOverlayProps) {
  if (effect === 'none') return null;

  const symbol = effect === 'snow' ? '❄' : effect === 'summer' ? '✦' : '🎃';
  const colorClass =
    effect === 'snow'
      ? 'text-sky-100/75'
      : effect === 'summer'
        ? 'text-amber-300/65'
        : 'text-orange-400/70';

  return (
    <div
      aria-hidden="true"
      className="seasonal-overlay pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className={`animate-season-fall absolute -top-6 select-none ${colorClass}`}
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            fontSize: p.size,
          }}
        >
          {symbol}
        </span>
      ))}
    </div>
  );
}
