import { useEffect, useRef } from 'react';
import { Download, X } from 'lucide-react';
import type { DrawingStroke, SouvenirItem } from '../../shared/types';
import { GAME_CATALOG } from '../../shared/constants';

interface SouvenirGalleryModalProps {
  open: boolean;
  roomCode: string;
  souvenirs: SouvenirItem[];
  onClose: () => void;
}

function StrokePreviewCanvas({ strokes }: { strokes: DrawingStroke[] }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0E101E';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const s of strokes) {
      if (s.points.length < 2) continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s.points[0].x * canvas.width, s.points[0].y * canvas.height);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x * canvas.width, s.points[i].y * canvas.height);
      }
      ctx.stroke();
    }
  }, [strokes]);
  return <canvas ref={ref} width={280} height={160} className="w-full rounded-xl border border-[#2C3354]" />;
}

export function SouvenirGalleryModal({
  open,
  roomCode,
  souvenirs,
  onClose,
}: SouvenirGalleryModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const downloadAlbum = () => {
    const w = 960;
    const h = Math.max(420, 140 + Math.min(souvenirs.length, 6) * 76);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0E101E';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#F5B841';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`JEUX1THEODORE · Album ${roomCode}`, 44, 62);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '18px sans-serif';
    ctx.fillText('Souvenirs de la soirée', 44, 94);

    souvenirs.slice(0, 6).forEach((item, idx) => {
      const y = 132 + idx * 72;
      ctx.fillStyle = '#171B30';
      ctx.fillRect(44, y, w - 88, 60);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(item.title.slice(0, 56), 62, y + 26);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '15px sans-serif';
      ctx.fillText((item.body || item.subtitle).slice(0, 78), 62, y + 48);
    });

    const link = document.createElement('a');
    link.download = `souvenirs-${roomCode}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Galerie souvenir"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[85dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#2C3354] bg-[#171B30] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-[#2C3354] px-4 sm:px-5 py-3.5 shrink-0">
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">
              Galerie souvenir
            </h2>
            <p className="text-xs text-slate-400">
              {souvenirs.length} moment{souvenirs.length > 1 ? 's' : ''} capturé{souvenirs.length > 1 ? 's' : ''} dans le salon {roomCode}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {souvenirs.length > 0 && (
              <button
                type="button"
                onClick={downloadAlbum}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B841] px-3 py-1.5 text-xs font-extrabold text-[#0E101E]"
              >
                <Download className="h-3.5 w-3.5" /> Télécharger PNG
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer la galerie"
              className="rounded-xl border border-[#2C3354] bg-[#202540] p-2 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {souvenirs.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              Joue une manche pour remplir l’album souvenir (dessins, histoires gagnantes, coups parfaits).
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {souvenirs.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-2 rounded-2xl border border-[#2C3354] bg-[#0E101E]/85 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5B841]">
                      {item.kind === 'drawing'
                        ? 'Dessin'
                        : item.kind === 'story'
                        ? 'Histoire'
                        : item.kind === 'perfect'
                        ? 'Coup parfait'
                        : 'Victoire'}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">
                      {GAME_CATALOG.find((g) => g.id === item.gameId)?.title ?? item.gameId}
                    </span>
                  </div>
                  <p className="font-display text-sm font-bold text-white">{item.title}</p>
                  <p className="text-xs text-slate-300">{item.subtitle}</p>
                  {item.body && (
                    <p className="rounded-xl bg-[#171B30] p-2 text-xs italic text-slate-200 line-clamp-4">
                      « {item.body} »
                    </p>
                  )}
                  {item.strokes && item.strokes.length > 0 && (
                    <StrokePreviewCanvas strokes={item.strokes} />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
