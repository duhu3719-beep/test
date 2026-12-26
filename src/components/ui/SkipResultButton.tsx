import { FastForward } from 'lucide-react';
import type { RoomPublicState } from '../../shared/types';
import { soundFx } from '../../lib/sound';

interface SkipResultButtonProps {
  room: RoomPublicState;
  onVoteSkip: () => void;
  compact?: boolean;
}

export function SkipResultButton({ room, onVoteSkip, compact = false }: SkipResultButtonProps) {
  const humans = room.players.filter((p) => !p.isBot && p.connected);
  const needed = Math.max(1, Math.floor(humans.length / 2) + 1);
  const votedIds = room.skipVoterIds || [];
  const count = humans.filter((p) => votedIds.includes(p.id)).length;
  const iVoted = votedIds.includes(room.myPlayerId);

  return (
    <button
      type="button"
      aria-pressed={iVoted}
      onClick={() => {
        soundFx.pop();
        onVoteSkip();
      }}
      className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border font-semibold transition ${
        compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
      } ${
        iVoted
          ? 'border-[#34D399]/60 bg-[#34D399]/18 text-[#6EE7B7]'
          : 'border-[#2C3354] bg-[#202540] text-slate-200 hover:border-[#F5B841]/60'
      }`}
    >
      <FastForward className="h-3.5 w-3.5 shrink-0" />
      <span>{iVoted ? 'Suite votée' : 'Passer'}</span>
      <span className="tabular-nums opacity-80">
        ({count}/{needed})
      </span>
    </button>
  );
}
