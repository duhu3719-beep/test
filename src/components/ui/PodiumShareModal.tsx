import { useEffect, useState } from 'react';
import { Crown, Download, Trophy, X } from 'lucide-react';
import type { RoomPublicState } from '../../shared/types';

interface PodiumShareModalProps {
  room: RoomPublicState;
  gameTitle: string;
  onClose: () => void;
  onStartMvpVote: () => void;
  onVoteMvp: (targetId: string) => void;
}

export function PodiumShareModal({
  room,
  gameTitle,
  onClose,
  onStartMvpVote,
  onVoteMvp,
}: PodiumShareModalProps) {
  const [downloaded, setDownloaded] = useState(false);
  const ranked = [...room.players].sort((a, b) => b.score - a.score);
  const isHost = room.myPlayerId === room.hostId;
  const mvpVote = room.mvpVote;
  const mvpWinner = mvpVote?.winnerId
    ? room.players.find((p) => p.id === mvpVote.winnerId)
    : null;
  const myMvpChoice = mvpVote?.votesByVoter[room.myPlayerId] ?? null;

  const downloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 0, 1080);
    grad.addColorStop(0, '#0E101E');
    grad.addColorStop(0.55, '#1B1F3A');
    grad.addColorStop(1, '#2D1433');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 1080);

    // Glow circles
    ctx.fillStyle = 'rgba(255, 107, 87, 0.22)';
    ctx.beginPath();
    ctx.arc(140, 160, 180, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    ctx.arc(580, 320, 210, 0, Math.PI * 2);
    ctx.fill();

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5B841';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('JEUX1THEODORE', 360, 90);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(room.settings.partyTitle || 'PODIUM DE LA SOIRÉE', 360, 160);

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '24px sans-serif';
    ctx.fillText(`${gameTitle} · Salon ${room.code}`, 360, 210);

    // Top 5 rows
    const top = ranked.slice(0, 6);
    top.forEach((p, idx) => {
      const y = 300 + idx * 105;
      ctx.fillStyle = idx === 0 ? 'rgba(245, 184, 65, 0.24)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(70, y, 580, 82);
      ctx.strokeStyle = idx === 0 ? '#F5B841' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = idx === 0 ? 3 : 1.5;
      ctx.strokeRect(70, y, 580, 82);

      ctx.textAlign = 'left';
      ctx.fillStyle = idx === 0 ? '#FDE047' : '#CBD5E1';
      ctx.font = 'bold 34px sans-serif';
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}.`;
      ctx.fillText(medal, 95, y + 53);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(`${p.avatar} ${p.name}`.slice(0, 22), 165, y + 52);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 32px sans-serif';
      ctx.fillText(`${p.score} pts`, 620, y + 53);
    });

    if (mvpWinner) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(`⭐ Joueur du match (MVP) : ${mvpWinner.name}`, 360, 965);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '20px sans-serif';
    ctx.fillText(new Date().toLocaleDateString('fr-FR'), 360, 1025);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `podium-${room.code}.png`;
    a.click();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Carte Podium et MVP"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-3xl border border-white/15 bg-[#141729] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-white shadow-2xl">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h3 className="font-display text-lg font-bold">Carte Podium &amp; MVP</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#1C213D] to-[#2B1732] p-4 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              {room.settings.partyTitle || 'Soirée JEUX1THEODORE'}
            </p>
            <p className="mt-0.5 text-xs text-white/65">{gameTitle} · Salon {room.code}</p>
            <div className="mt-3 space-y-1.5 text-left">
              {ranked.slice(0, 4).map((p, i) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl bg-white/8 px-3 py-1.5 text-sm"
                >
                  <span className="font-bold truncate">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} {p.avatar} {p.name}
                  </span>
                  <span className="font-mono font-bold text-sky-300">{p.score} pts</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={downloadPng}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300 active:scale-[0.98] transition"
            >
              <Download className="h-4 w-4" />
              {downloaded ? 'Image téléchargée !' : 'Télécharger la carte PNG'}
            </button>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-200">
                <Crown className="h-4 w-4" />
                Vote Joueur du match (MVP)
              </span>
              {isHost && !mvpVote?.active && (
                <button
                  type="button"
                  onClick={onStartMvpVote}
                  className="rounded-xl bg-indigo-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-400"
                >
                  Lancer le vote
                </button>
              )}
            </div>

            {mvpWinner && (
              <p className="mt-2 rounded-xl bg-amber-500/20 px-3 py-2 text-center text-sm font-bold text-amber-200">
                ⭐ MVP élu : {mvpWinner.avatar} {mvpWinner.name}
              </p>
            )}

            {mvpVote?.active && (
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {room.players
                  .filter((p) => p.id !== room.myPlayerId)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={myMvpChoice === p.id}
                      onClick={() => onVoteMvp(p.id)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition truncate ${
                        myMvpChoice === p.id
                          ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                          : 'border-white/10 bg-white/5 text-white/85 hover:bg-white/12'
                      }`}
                    >
                      {p.avatar} {p.name}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
