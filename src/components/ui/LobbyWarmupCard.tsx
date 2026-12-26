import { useRef, useState } from 'react';
import { Brush, ChevronDown, Maximize2, RotateCcw, Zap } from 'lucide-react';

const WARMUP_COLLAPSED_KEY = 'jeux1theodore_warmup_collapsed';

interface LobbyWarmupCardProps {
  compact?: boolean;
  onExpand?: () => void;
  forceExpanded?: boolean;
}

export function LobbyWarmupCard({
  compact = false,
  onExpand,
  forceExpanded = false,
}: LobbyWarmupCardProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (forceExpanded || compact) return false;
    try {
      return localStorage.getItem(WARMUP_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [mode, setMode] = useState<'reflex' | 'doodle'>('reflex');
  const [hits, setHits] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [target, setTarget] = useState({ x: 50, y: 50 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const isExpanded = forceExpanded || compact || !collapsed;

  const toggleCollapsed = () => {
    if (forceExpanded || compact) return;
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(WARMUP_COLLAPSED_KEY, next ? '1' : '0');
      } catch {
        // ignore storage failure
      }
      return next;
    });
  };

  const jumpTarget = () => {
    setHits((h) => h + 1);
    setPopKey((k) => k + 1);
    setTarget({
      x: 18 + Math.floor(Math.random() * 64),
      y: 26 + Math.floor(Math.random() * 48),
    });
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const p = getPos(e);
    ctx.strokeStyle = '#F5B841';
    ctx.lineWidth = compact ? 3 : 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  if (compact) {
    return (
      <div className="lobby-panel flex flex-col h-full min-h-0 rounded-2xl p-1.5 sm:p-2 gap-1 overflow-hidden">
        <div className="flex items-center justify-between gap-1 shrink-0">
          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-slate-200 truncate">
            <Zap className="h-3 w-3 text-[#F5B841] shrink-0" />
            <span className="truncate">Échauff.</span>
            <span
              key={popKey}
              className={`font-mono text-[#FF8270] tabular-nums ${popKey > 0 ? 'animate-squash-pop' : ''}`}
            >
              {hits}
            </span>
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'reflex' ? 'doodle' : 'reflex'))}
              aria-label={mode === 'reflex' ? 'Passer en mode dessin' : 'Passer en mode clics'}
              title={mode === 'reflex' ? 'Dessin' : 'Clics'}
              className="h-5 w-5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-slate-200 flex items-center justify-center"
            >
              {mode === 'reflex' ? (
                <Brush className="h-2.5 w-2.5 text-[#F5B841]" />
              ) : (
                <Zap className="h-2.5 w-2.5 text-[#FF6B57]" />
              )}
            </button>
            {onExpand && (
              <button
                type="button"
                onClick={onExpand}
                aria-label="Agrandir l’échauffement"
                title="Agrandir"
                className="h-5 w-5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-slate-200 flex items-center justify-center"
              >
                <Maximize2 className="h-2.5 w-2.5" />
              </button>
            )}
          </div>
        </div>

        {mode === 'reflex' ? (
          <div className="arcade-dot-grid relative flex-1 min-h-[28px] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#080B18]">
            <button
              type="button"
              onClick={jumpTarget}
              aria-label="Toucher la cible"
              style={{ left: `${target.x}%`, top: `${target.y}%` }}
              className="absolute h-7 w-7 sm:h-8 sm:w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#FDE047] via-[#F5B841] to-[#FF6B57] border-2 border-[#0E101E] shadow-[0_0_18px_rgba(255,107,87,0.75)] flex items-center justify-center transition-all duration-100 active:scale-75"
            >
              <span className="h-2 w-2 rounded-full bg-[#0E101E]/80" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="relative flex-1 min-h-[28px] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#080B18]">
            <canvas
              ref={canvasRef}
              width={260}
              height={90}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={() => { drawingRef.current = false; }}
              className="touch-draw h-full w-full block"
            />
            <button
              type="button"
              onClick={clearCanvas}
              aria-label="Effacer le dessin"
              className="absolute right-1 top-1 rounded-md bg-[#202540]/90 p-1 text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-2.5 w-2.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="lobby-panel rounded-2xl p-3">
      <div className={`flex items-center justify-between gap-2 ${isExpanded ? 'mb-2.5' : ''}`}>
        {forceExpanded ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
            <Zap className="h-3.5 w-3.5 text-[#F5B841]" />
            Échauffement
          </span>
        ) : (
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${collapsed ? '-rotate-90' : ''}`}
            />
            Échauffement
          </button>
        )}
        {isExpanded && (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setMode('reflex')}
              aria-pressed={mode === 'reflex'}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                mode === 'reflex' ? 'bg-[#FF6B57] text-[#0E101E]' : 'bg-white/[0.06] text-slate-300'
              }`}
            >
              <Zap className="h-3.5 w-3.5" /> Clics ({hits})
            </button>
            <button
              type="button"
              onClick={() => setMode('doodle')}
              aria-pressed={mode === 'doodle'}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                mode === 'doodle' ? 'bg-[#F5B841] text-[#0E101E]' : 'bg-white/[0.06] text-slate-300'
              }`}
            >
              <Brush className="h-3.5 w-3.5" /> Dessin
            </button>
          </div>
        )}
      </div>

      {isExpanded && (mode === 'reflex' ? (
        <div className={`arcade-dot-grid relative ${forceExpanded ? 'h-52' : 'h-20'} w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#080B18]`}>
          <button
            type="button"
            onClick={jumpTarget}
            aria-label="Toucher la cible"
            style={{ left: `${target.x}%`, top: `${target.y}%` }}
            className={`absolute ${forceExpanded ? 'h-12 w-12' : 'h-8 w-8'} -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#FDE047] via-[#F5B841] to-[#FF6B57] border-2 border-[#0E101E] shadow-[0_0_24px_rgba(255,107,87,0.75)] flex items-center justify-center transition-all duration-100 active:scale-75`}
          >
            <span className={`${forceExpanded ? 'h-3.5 w-3.5' : 'h-2 w-2'} rounded-full bg-[#0E101E]/80`} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={520}
            height={forceExpanded ? 240 : 120}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerLeave={() => { drawingRef.current = false; }}
            className={`touch-draw ${forceExpanded ? 'h-52' : 'h-20'} w-full rounded-xl border border-white/[0.08] bg-[#080B18]`}
          />
          <button
            type="button"
            onClick={clearCanvas}
            aria-label="Effacer le dessin"
            className="absolute right-2 top-2 rounded-lg bg-[#202540]/90 p-1.5 text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
