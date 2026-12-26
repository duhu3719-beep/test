import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Check, Crown, Dices, Send, Users, Vote } from 'lucide-react';
import type { PlayerPublic, QuiDeNousPublicState } from '../../shared/types';
import { QUI_IDEAS } from '../../shared/loupGarouConstants';
import { soundFx } from '../../lib/sound';
import { PlayerAvatar } from '../ui/PlayerAvatar';
import { TimerBar } from '../ui/TimerBar';
import { PhaseBanner } from '../ui/PhaseBanner';
import { GameActionDock } from '../ui/GameActionDock';

interface QuiDeNousGameProps {
  game: QuiDeNousPublicState;
  players: PlayerPublic[];
  myPlayerId: string;
  isHost: boolean;
  serverOffsetMs: number;
  onSubmitPrompt: (prompt: string) => Promise<string | null>;
  onVote: (targetPlayerId: string) => Promise<string | null>;
  onNextRound: () => void;
}

export function QuiDeNousGame({
  game,
  players,
  myPlayerId,
  isHost,
  serverOffsetMs,
  onSubmitPrompt,
  onVote,
  onNextRound,
}: QuiDeNousGameProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draftPrompt, setDraftPrompt] = useState('');

  const connectedCount = players.filter((p) => p.connected).length;
  const hasVoted = Boolean(game.myVoteTargetId);
  const chooser = players.find((p) => p.id === game.chooserId);
  const isChooser = game.chooserId === myPlayerId;

  useEffect(() => {
    setError(null);
    if (game.phase === 'choosing') {
      setDraftPrompt('');
    }
  }, [game.round, game.phase]);

  useEffect(() => {
    let t: number | undefined;
    setError(null);
    if (game.phase === 'voting') {
      soundFx.turnStart();
    } else if (game.phase === 'round_result') {
      soundFx.drumroll();
      t = window.setTimeout(() => {
        soundFx.reveal();
        if (game.winnerIds.length > 0) {
          soundFx.pointGain(2);
          confetti({
            particleCount: 55,
            spread: 65,
            origin: { y: 0.62 },
            colors: ['#38BDF8', '#F5B841', '#FF6B57', '#34D399'],
          });
        }
      }, 280);
    }
    return () => {
      if (t !== undefined) window.clearTimeout(t);
    };
  }, [game.phase, game.round, game.winnerIds.length]);

  const handleRandomIdea = () => {
    const others = QUI_IDEAS.filter((q) => q !== draftPrompt.trim());
    const pick = others[Math.floor(Math.random() * others.length)] || QUI_IDEAS[0];
    setDraftPrompt(pick);
    soundFx.stepTick(0.6);
  };

  const handleSubmitPrompt = async (e: FormEvent) => {
    e.preventDefault();
    if (!isChooser || busy) return;
    const text = draftPrompt.trim();
    if (text.length < 4) {
      setError('Écris un thème d’au moins 4 caractères.');
      return;
    }
    setError(null);
    setBusy(true);
    const err = await onSubmitPrompt(text);
    setBusy(false);
    if (err) setError(err);
  };

  const handleVote = async (targetId: string) => {
    if (hasVoted || busy) return;
    if (!game.allowSelfVote && targetId === myPlayerId) return;
    setError(null);
    setBusy(true);
    soundFx.voteStamp(game.votedIds.length + 1);
    const err = await onVote(targetId);
    setBusy(false);
    if (err) setError(err);
  };

  // Sort results by vote count descending
  const rankedPlayers =
    game.phase === 'round_result'
      ? [...players].sort(
          (a, b) => (game.voteCounts?.[b.id] ?? 0) - (game.voteCounts?.[a.id] ?? 0)
        )
      : players;

  const maxVotes =
    game.phase === 'round_result'
      ? Math.max(1, ...Object.values(game.voteCounts || {}))
      : 1;

  const winners = players.filter((p) => game.winnerIds.includes(p.id));
  const hasBottomDock = game.phase === 'round_result' && isHost;

  return (
    <div
      className={`w-full max-w-4xl mx-auto px-3 sm:px-4 pt-2 sm:pt-3 space-y-2.5 sm:space-y-3 ${
        hasBottomDock
          ? 'pb-[calc(5.25rem+env(safe-area-inset-bottom))]'
          : 'pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4'
      }`}
    >
      <PhaseBanner
        phaseKey={`qdn-${game.round}-${game.phase}`}
        label={
          game.phase === 'choosing'
            ? `MANCHE ${game.round} · CHOIX DU THÈME`
            : game.phase === 'voting'
              ? `MANCHE ${game.round} · À VOTER !`
              : 'VERDICT !'
        }
        accent={game.phase === 'round_result' ? '#F5B841' : '#38BDF8'}
      />

      {/* Compact Header metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <p className="text-slate-400">
          Qui de nous ? · Manche{' '}
          <span className="font-mono tabular-nums text-white font-semibold">
            {game.round}/{game.totalRounds}
          </span>
          {game.phase === 'voting' && (
            <span className="ml-2 font-mono tabular-nums text-[#38BDF8] font-semibold">
              {game.votedIds.length}/{connectedCount} votes
            </span>
          )}
          {game.phase === 'round_result' && winners.length > 0 && (
            <span className="ml-2 text-[#F5B841] font-bold">
              {winners.length === 1
                ? `${winners[0].name} gagne !`
                : `Égalité : ${winners.map((w) => w.name).join(', ')}`}
            </span>
          )}
        </p>
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" />
          {game.allowSelfVote ? 'Auto-vote autorisé' : 'Auto-vote interdit'}
        </p>
      </div>

      {game.phaseEndsAt && game.phaseDurationMs > 0 && game.phase !== 'round_result' && (
        <TimerBar
          endsAt={game.phaseEndsAt}
          durationMs={game.phaseDurationMs}
          serverOffsetMs={serverOffsetMs}
          label={
            game.phase === 'choosing'
              ? 'Temps pour choisir le thème'
              : 'Temps restant pour voter'
          }
        />
      )}

      {/* PHASE 1 : CHOOSING THEME */}
      {game.phase === 'choosing' ? (
        <motion.div
          key={`choose-${game.round}`}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl sm:rounded-3xl bg-[#171B30] border border-[#38BDF8]/40 p-5 sm:p-7 shadow-xl shadow-black/25 space-y-4"
        >
          {isChooser ? (
            <form onSubmit={handleSubmitPrompt} className="space-y-4">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">
                  C’est ton tour !
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  Choisis le thème de la manche
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Écris une question « Qui de nous… » ou pioche une idée aléatoire.
                </p>
              </div>

              <div className="space-y-2.5">
                <textarea
                  value={draftPrompt}
                  onChange={(e) => setDraftPrompt(e.target.value)}
                  maxLength={120}
                  rows={2}
                  autoFocus
                  placeholder="Ex : Qui de nous survivrait le moins longtemps dans une île déserte ?"
                  className="w-full rounded-2xl bg-[#0E101E] border-2 border-[#2C3354] focus:border-[#38BDF8] focus:outline-none px-4 py-3 text-base sm:text-lg font-semibold text-white placeholder:text-slate-500 resize-none"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <button
                    type="button"
                    onClick={handleRandomIdea}
                    className="inline-flex items-center gap-1.5 font-bold text-[#38BDF8] hover:text-[#7DD3FC] transition-colors"
                  >
                    <Dices className="w-4 h-4" />
                    Idée aléatoire
                  </button>
                  <span className="font-mono tabular-nums">{draftPrompt.length}/120</span>
                </div>
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#FB7185] font-medium text-center">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || draftPrompt.trim().length < 4}
                className="w-full min-h-[50px] rounded-2xl bg-[#38BDF8] hover:bg-[#7DD3FC] disabled:opacity-45 text-[#0E101E] font-extrabold text-base flex items-center justify-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4" />
                Lancer le vote
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center text-center py-6 space-y-3">
              {chooser && (
                <PlayerAvatar
                  avatar={chooser.avatar}
                  photoUrl={chooser.photoUrl}
                  frame={chooser.avatarFrame}
                  photoFilter={chooser.photoFilter}
                  isLeader={chooser.isLeader}
                  color={chooser.color}
                  name={chooser.name}
                  size="xl"
                />
              )}
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">
                En préparation
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {chooser?.name || 'Un joueur'} choisit le thème…
              </h2>
              <p className="text-sm text-slate-400 max-w-md">
                Dès que le thème est validé, tout le salon passe au vote secret !
              </p>
            </div>
          )}
        </motion.div>
      ) : (
        <>
          {/* Main Prompt Card */}
          <motion.div
            key={`${game.round}-${game.prompt}`}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl sm:rounded-3xl bg-[#171B30] border border-[#38BDF8]/40 p-4 sm:p-6 text-center shadow-xl shadow-black/25 space-y-1.5"
          >
            <p className="text-[11px] font-semibold text-[#38BDF8]">
              Thème choisi par {chooser?.name || 'un joueur'}
            </p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white leading-tight tracking-tight">
              {game.prompt}
            </h2>
          </motion.div>

          {/* Voting Grid OR Result Bars */}
          {game.phase === 'voting' ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                {players.map((p) => {
                  const isSelf = p.id === myPlayerId;
                  const disabled = hasVoted || busy || (!game.allowSelfVote && isSelf);
                  const selected = game.myVoteTargetId === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() => handleVote(p.id)}
                      className={`min-h-[68px] p-3 sm:p-4 rounded-2xl border flex items-center justify-between gap-2 sm:gap-3 text-left transition-all active:scale-[0.98] ${
                        selected
                          ? 'bg-[#38BDF8]/20 border-[#38BDF8] text-white'
                          : disabled && !isSelf
                            ? 'bg-[#171B30]/70 border-[#2C3354] text-slate-400 opacity-65'
                            : !game.allowSelfVote && isSelf
                              ? 'bg-[#0E101E] border-[#2C3354] text-slate-500 opacity-55'
                              : 'bg-[#171B30] hover:bg-[#202540] border-[#2C3354] hover:border-[#38BDF8]/70 text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <PlayerAvatar
                          avatar={p.avatar}
                          photoUrl={p.photoUrl}
                          frame={p.avatarFrame}
                          photoFilter={p.photoFilter}
                          isLeader={p.isLeader}
                          color={p.color}
                          name={p.name}
                          size="lg"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-base truncate">{p.name}</p>
                          <p className="text-xs text-slate-400">
                            {isSelf
                              ? game.allowSelfVote
                                ? 'Toi (j’assume !)'
                                : 'Auto-vote bloqué'
                              : p.connected
                                ? 'Appuie pour voter'
                                : 'Déconnecté'}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {selected ? (
                          <Check className="w-5 h-5 text-[#38BDF8]" />
                        ) : !disabled ? (
                          <Vote className="w-4 h-4 text-slate-500" />
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#FB7185] font-medium text-center">
                  {error}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl sm:rounded-3xl bg-[#171B30] border border-[#2C3354] p-3.5 sm:p-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {rankedPlayers.map((p, idx) => {
                  const count = game.voteCounts?.[p.id] ?? 0;
                  const isWinner = game.winnerIds.includes(p.id);
                  const delta = game.roundDeltas?.[p.id] ?? 0;
                  const voters = Object.entries(game.votesByVoter || {})
                    .filter(([, targetId]) => targetId === p.id)
                    .map(([voterId]) => players.find((pl) => pl.id === voterId))
                    .filter(Boolean) as PlayerPublic[];

                  const ratio = maxVotes > 0 ? count / maxVotes : 0;

                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.06, duration: 0.25 }}
                      className={`rounded-2xl p-3 border space-y-2 ${
                        isWinner
                          ? 'bg-[#1D283A] border-[#F5B841]/70'
                          : 'bg-[#0E101E] border-[#2C3354]/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative shrink-0">
                            {isWinner && (
                              <span
                                aria-hidden="true"
                                className="animate-crown-drop pointer-events-none absolute -top-5 left-1/2 z-10 text-xl"
                              >
                                <Crown className="w-5 h-5 text-[#F5B841] fill-[#F5B841]/40 drop-shadow" />
                              </span>
                            )}
                            <PlayerAvatar
                              avatar={p.avatar}
                              photoUrl={p.photoUrl}
                              frame={p.avatarFrame}
                              photoFilter={p.photoFilter}
                              isLeader={p.isLeader}
                              color={p.color}
                              name={p.name}
                              size="md"
                            />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-base text-white truncate block">
                              {p.name}
                            </span>
                            <p className="text-xs text-slate-400">
                              {count} vote{count > 1 ? 's' : ''}
                              {isWinner ? ' · Élu de la manche' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="relative shrink-0">
                          {delta > 0 && (
                            <span
                              aria-hidden="true"
                              className="animate-score-float pointer-events-none absolute -top-5 right-0 font-mono text-sm font-extrabold text-[#34D399]"
                            >
                              +{delta}
                            </span>
                          )}
                          <span
                            className={`font-mono tabular-nums text-base font-bold ${
                              delta > 0 ? 'text-[#34D399]' : 'text-slate-500'
                            }`}
                          >
                            +{delta} pt{delta > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>

                      <div className="h-3 w-full rounded-full bg-[#202540] overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: ratio }}
                          transition={{ type: 'spring', stiffness: 170, damping: 14, delay: 0.12 + idx * 0.08 }}
                          className="h-full origin-left rounded-full"
                          style={{
                            backgroundColor: isWinner ? '#F5B841' : p.color,
                          }}
                        />
                      </div>

                      {voters.length > 0 && (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pt-1 text-xs text-slate-300">
                          <span className="text-slate-500">Voté par :</span>
                          {voters.map((v, vIdx) => (
                            <motion.span
                              key={v.id}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.25 + idx * 0.06 + vIdx * 0.05 }}
                              className="inline-flex items-center gap-1 font-medium px-2 py-0.5 rounded-lg bg-[#171B30] border border-[#2C3354]"
                            >
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: v.color }} />
                              <span>{v.avatar} {v.name}</span>
                              <span aria-hidden="true" className="text-slate-500">→</span>
                            </motion.span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <p className="text-[11px] text-slate-400 text-center pt-1.5 border-t border-[#2C3354]/70">
                +2 pts pour le plus voté · +1 pt bonus pour ceux qui ont voté pour lui
              </p>

              {!isHost && (
                <p className="text-xs text-center text-slate-400">
                  En attente de l’hôte pour la manche suivante...
                </p>
              )}
            </div>
          )}
        </>
      )}

      {game.phase === 'round_result' && isHost && (
        <GameActionDock maxWidth="4xl">
          <button
            type="button"
            onClick={onNextRound}
            className="w-full min-h-[48px] rounded-xl bg-[#FF6B57] hover:bg-[#FF8270] text-[#0E101E] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors"
          >
            {game.round >= game.totalRounds ? 'Voir le podium final' : 'Manche suivante'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </GameActionDock>
      )}
    </div>
  );
}
