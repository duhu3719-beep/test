import { useRef, useState } from 'react';
import { Brush, RotateCcw, Zap } from 'lucide-react';

export function LobbyWarmupCard() {
  const [mode, setMode] = useState<'reflex' | 'doodle'>('reflex');
  const [hits, setHits] = useState(0);
  const [target, setTarget] = useState({ x: 45, y: 45 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const jumpTarget = () => {
    setHits((h) => h + 1);
    setTarget({
      x: 12 + Math.floor(Math.random() * 76),
      y: 16 + Math.floor(Math.random() * 68),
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
    drawingRef.current = true;
    const p = getPos(e);
    ctx.strokeStyle = '#F5B841';
    ctx.lineWidth = 3;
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

  const onUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  };

  return (
    <div className="rounded-2xl border border-[#2C3354] bg-[#171B30]/90 p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Échauffement
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setMode('reflex')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
              mode === 'reflex' ? 'bg-[#FF6B57] text-[#0E101E]' : 'bg-[#202540] text-slate-300'
            }`}
          >
            <Zap className="h-3 w-3" /> Clics ({hits})
          </button>
          <button
            type="button"
            onClick={() => setMode('doodle')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
              mode === 'doodle' ? 'bg-[#F5B841] text-[#0E101E]' : 'bg-[#202540] text-slate-300'
            }`}
          >
            <Brush className="h-3 w-3" /> Dessin
          </button>
        </div>
      </div>

      {mode === 'reflex' ? (
        <div className="relative h-20 w-full overflow-hidden rounded-xl border border-[#2C3354] bg-[#0E101E]">
          <button
            type="button"
            onClick={jumpTarget}
            aria-label="Toucher la cible"
            style={{ left: `${target.x}%`, top: `${target.y}%` }}
            className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#F5B841] to-[#FF6B57] shadow-[0_0_16px_rgba(255,107,87,0.65)] transition-all duration-100 active:scale-90"
          />
        </div>
      ) : (
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={360}
            height={110}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
            className="touch-draw h-20 w-full rounded-xl border border-[#2C3354] bg-[#0E101E]"
          />
          <button
            type="button"
            onClick={clearCanvas}
            aria-label="Effacer le dessin"
            className="absolute right-1.5 top-1.5 rounded-lg bg-[#202540]/90 p-1 text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
