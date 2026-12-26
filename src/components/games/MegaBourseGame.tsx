import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Check,
  Image as ImageIcon,
  Link2,
  Lock,
  Meh,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Type,
  Unlock,
  Upload,
} from 'lucide-react';
import type {
  AnonymousPouch,
  BourseItem,
  BourseItemKind,
  BourseRating,
  MegaBoursePublicState,
  PlayerPublic,
} from '../../shared/types';
import { compressImageFile, isSafeImageUrl } from '../../lib/imageUtils';
import { soundFx } from '../../lib/sound';
import { PlayerAvatar } from '../ui/PlayerAvatar';
import { TimerBar } from '../ui/TimerBar';
import { StatusBanner } from '../ui/StatusBanner';
import { PhaseBanner } from '../ui/PhaseBanner';
import { GameActionDock } from '../ui/GameActionDock';

interface MegaBourseGameProps {
  game: MegaBoursePublicState;
  players: PlayerPublic[];
  myPlayerId: string;
  isHost: boolean;
  serverOffsetMs: number;
  onUpdateDraft: (payload: { title?: string; items?: BourseItem[]; lock?: boolean }) => Promise<string | null>;
  onSpotlight: (index: number) => void;
  onStartVoting: () => void;
  onVote: (aliasId: string, rating: BourseRating) => Promise<string | null>;
  onRevealNext: () => void;
  onNextRound: () => void;
}

function SubmissionVisual({ item, large = false }: { item: BourseItem; large?: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.kind === 'image' && item.imageUrl && isSafeImageUrl(item.imageUrl) && !imgFailed) {
    return (
      <div className="space-y-3 w-full">
        <div
          className={`w-full rounded-2xl overflow-hidden bg-[#0A0D1A] border border-white/[0.08] flex items-center justify-center ${
            large ? 'h-64 sm:h-80' : 'h-40 sm:h-52'
          }`}
        >
          <img
            src={item.imageUrl}
            alt={item.text || 'Création proposée'}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain"
          />
        </div>
        {item.text && (
          <p className="text-center text-sm sm:text-base font-semibold text-slate-200 leading-snug">
            {item.text}
          </p>
        )}
      </div>
    );
  }

  if (item.kind === 'sticker' && item.stickerEmoji) {
    return (
      <div className="space-y-3 w-full">
        <div
          className={`w-full rounded-2xl flex items-center justify-center ${
            large ? 'h-56 sm:h-64 text-8xl' : 'h-32 text-6xl'
          }`}
          style={{ backgroundColor: item.stickerBg || '#202540' }}
        >
          <span>{item.stickerEmoji}</span>
        </div>
        {item.text && (
          <p className="text-center text-base sm:text-lg font-bold text-white leading-snug">
            {item.text}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-2xl bg-[#0E101E] border border-white/[0.08] flex items-center justify-center text-center ${
        large ? 'min-h-[210px] sm:min-h-[260px] p-6 sm:p-10' : 'min-h-[110px] p-4'
      }`}
    >
      <p
        className={`font-display font-extrabold text-white leading-tight break-words max-w-xl ${
          large ? 'text-2xl sm:text-4xl' : 'text-lg sm:text-xl'
        }`}
      >
        {item.text || 'Rien proposé…'}
      </p>
    </div>
  );
}

const RATING_BUTTONS: ReadonlyArray<{
  id: BourseRating;
  label: string;
  pts: string;
  icon: typeof ThumbsUp;
  idleClass: string;
  selectedClass: string;
}> = [
  {
    id: 'cool',
    label: 'Cool',
    pts: '+2 pts',
    icon: ThumbsUp,
    idleClass: 'bg-[#132A24] hover:bg-[#193B32] border-[#34D399]/50 text-[#A7F3D0]',
    selectedClass: 'bg-[#34D399] border-[#34D399] text-[#0E101E] ring-2 ring-[#A7F3D0]/70 scale-[1.03]',
  },
  {
    id: 'meh',
    label: 'Meh',
    pts: '+1 pt',
    icon: Meh,
    idleClass: 'bg-[#2B2414] hover:bg-[#3B311A] border-[#F5B841]/50 text-[#FDE68A]',
    selectedClass: 'bg-[#F5B841] border-[#F5B841] text-[#0E101E] ring-2 ring-[#FDE68A]/70 scale-[1.03]',
  },
  {
    id: 'nul',
    label: 'Nul',
    pts: '0 pt',
    icon: ThumbsDown,
    idleClass: 'bg-[#2C1620] hover:bg-[#3D1D2B] border-[#FB7185]/50 text-[#FECDD3]',
    selectedClass: 'bg-[#FB7185] border-[#FB7185] text-[#0E101E] ring-2 ring-[#FECDD3]/70 scale-[1.03]',
  },
];

export function MegaBourseGame({
  game,
  players,
  isHost,
  serverOffsetMs,
  onUpdateDraft,
  onVote,
  onRevealNext,
  onNextRound,
}: MegaBourseGameProps) {
  const initialItem: BourseItem = game.myDraft.items[0] || {
    id: 'draft-0',
    kind: 'text',
    text: '',
    tag: '',
  };
  const [item, setItem] = useState<BourseItem>(initialItem);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [voteBusy, setVoteBusy] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const prevRoundRef = useRef(game.round);

  useEffect(() => {
    if (prevRoundRef.current !== game.round) {
      prevRoundRef.current = game.round;
      setItem(
        game.myDraft.items[0] || {
          id: `draft-${game.round}`,
          kind: 'text',
          text: '',
          tag: '',
        }
      );
      setDraftError(null);
      setUrlDraft('');
    }
  }, [game.round, game.myDraft]);

  useEffect(() => {
    const timers: number[] = [];
    if (game.phase === 'voting') {
      soundFx.marketBell();
    } else if (game.phase === 'round_result') {
      soundFx.victory();
      [0, 1, 2, 3].forEach((i) => {
        timers.push(window.setTimeout(() => soundFx.coinChime(i), i * 110));
      });
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.62 },
        colors: ['#F5B841', '#34D399', '#FF6B57'],
      });
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [game.phase, game.spotlightIndex]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, []);

  const scheduleSync = (nextItem: BourseItem) => {
    if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null;
      onUpdateDraft({ title: '', items: [nextItem] }).catch(() => undefined);
    }, 300);
  };

  const updateItem = (patch: Partial<BourseItem>) => {
    setItem((prev) => {
      const next = { ...prev, ...patch };
      scheduleSync(next);
      return next;
    });
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setDraftError(null);
    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      updateItem({ kind: 'image', imageUrl: compressed });
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Erreur lors du chargement de l’image.');
    } finally {
      setUploading(false);
    }
  };

  const handleApplyUrl = () => {
    const raw = urlDraft.trim();
    if (!raw) return;
    if (!isSafeImageUrl(raw)) {
      setDraftError('Utilise une URL d’image commençant par https:// ou http://');
      return;
    }
    setDraftError(null);
    updateItem({ kind: 'image', imageUrl: raw });
  };

  const handleLock = async (lock: boolean) => {
    setDraftError(null);
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    const err = await onUpdateDraft({ title: '', items: [item], lock });
    if (err) {
      setDraftError(err);
    } else {
      soundFx.lock();
    }
  };

  const handleRate = async (aliasId: string, rating: BourseRating) => {
    if (game.myCurrentRating || voteBusy) return;
    setVoteBusy(true);
    soundFx.voteStamp(rating === 'cool' ? 6 : rating === 'meh' ? 3 : 1);
    const err = await onVote(aliasId, rating);
    if (err) setDraftError(err);
    setVoteBusy(false);
  };

  // ---------- PHASE 1: BUILDING (1 single item: phrase OR image) ----------
  if (game.phase === 'building') {
    const connectedCount = players.filter((p) => p.connected).length;
    const activeKind: BourseItemKind = item.kind === 'image' ? 'image' : 'text';

    return (
      <div className="w-full max-w-xl mx-auto px-4 pt-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pt-5 space-y-4">
        <PhaseBanner phaseKey={`bourse-build-${game.round}`} label={`MANCHE ${game.round} · CRÉATION`} accent="#34D399" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-400">
              Méga Bourse · Manche {game.round}/{game.totalRounds}
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              {game.theme ? game.theme : 'Thème libre — propose une idée !'}
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#34D399] font-bold shrink-0">
            {game.lockedIds.length}/{connectedCount} prêts
          </span>
        </div>

        <StatusBanner
          tone={game.myDraft.locked ? 'success' : 'active'}
          message={
            game.myDraft.locked
              ? 'Ta proposition est verrouillée ! En attente des autres joueurs…'
              : 'Mets une seule chose : soit une phrase, soit une image.'
          }
        />

        <TimerBar
          endsAt={game.phaseEndsAt}
          durationMs={game.phaseDurationMs}
          serverOffsetMs={serverOffsetMs}
          label="Temps restant pour proposer"
        />

        <div className="rounded-3xl bg-[#171B30] border border-[#2C3354] p-4 sm:p-5 space-y-4">
          {/* 2-tab switch: Phrase OR Image */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#0E101E]">
            <button
              type="button"
              disabled={game.myDraft.locked}
              aria-pressed={activeKind === 'text'}
              onClick={() => updateItem({ kind: 'text' })}
              className={`min-h-[42px] rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
                activeKind === 'text'
                  ? 'bg-[#202646] text-[#34D399] shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Type className="w-4 h-4" />
              Une phrase
            </button>
            <button
              type="button"
              disabled={game.myDraft.locked}
              aria-pressed={activeKind === 'image'}
              onClick={() => updateItem({ kind: 'image' })}
              className={`min-h-[42px] rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-60 ${
                activeKind === 'image'
                  ? 'bg-[#202646] text-[#34D399] shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Une image
            </button>
          </div>

          {activeKind === 'text' ? (
            <textarea
              disabled={game.myDraft.locked}
              value={item.text}
              maxLength={160}
              rows={4}
              onChange={(e) => updateItem({ kind: 'text', text: e.target.value })}
              onFocus={(e) => e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              placeholder="Écris ta phrase drôle, absurde ou géniale…"
              className="w-full p-4 rounded-2xl bg-[#0E101E] border border-[#2C3354] text-base text-white placeholder-slate-500 resize-none focus:outline-none focus:border-[#34D399] disabled:opacity-60"
            />
          ) : (
            <div className="space-y-3">
              {item.imageUrl && isSafeImageUrl(item.imageUrl) && (
                <div className="h-56 w-full rounded-2xl overflow-hidden bg-[#0E101E] border border-white/[0.07] flex items-center justify-center">
                  <img
                    src={item.imageUrl}
                    alt="Aperçu"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={game.myDraft.locked || uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[#202540] hover:bg-[#2A3154] border border-[#2C3354] text-sm font-bold text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Upload className="w-4 h-4 text-[#34D399]" />
                {uploading ? 'Chargement…' : item.imageUrl ? 'Changer d’image' : 'Importer une image'}
              </button>

              <div className="flex gap-2">
                <input
                  type="url"
                  disabled={game.myDraft.locked}
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="Ou colle une URL https://…"
                  className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-[#0E101E] border border-[#2C3354] text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#34D399] disabled:opacity-60"
                />
                <button
                  type="button"
                  disabled={game.myDraft.locked}
                  onClick={handleApplyUrl}
                  aria-label="Charger le lien"
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#202540] hover:bg-[#2A3154] text-slate-200 disabled:opacity-50"
                >
                  <Link2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {draftError && (
          <p role="alert" className="text-sm text-[#FB7185] font-medium text-center">
            {draftError}
          </p>
        )}

        <GameActionDock maxWidth="xl">
          <button
            type="button"
            onClick={() => handleLock(!game.myDraft.locked)}
            className={`w-full min-h-[48px] rounded-2xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors ${
              game.myDraft.locked
                ? 'bg-[#202540] hover:bg-[#2A3154] border border-[#2C3354] text-white'
                : 'bg-[#34D399] hover:bg-[#4EE3AC] text-[#0E101E]'
            }`}
          >
            {game.myDraft.locked ? (
              <>
                <Unlock className="w-4 h-4" />
                Modifier ma proposition
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Valider ma proposition
              </>
            )}
          </button>
        </GameActionDock>
      </div>
    );
  }

  // ---------- PHASE 2: SEQUENTIAL ANONYMOUS VOTING (15s per card) ----------
  if (game.phase === 'voting') {
    const current: AnonymousPouch | undefined = game.pouches[game.spotlightIndex];
    const currentItem = current?.items[0];
    const totalCards = game.pouches.length;

    return (
      <div className="w-full max-w-3xl mx-auto px-4 pt-3 pb-[calc(3rem+env(safe-area-inset-bottom))] sm:pt-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-[#F5B841] font-semibold">
              {game.theme ? game.theme : 'Méga Bourse'} · Manche {game.round}/{game.totalRounds}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              Création {game.spotlightIndex + 1} / {totalCards}
            </h2>
          </div>
          <span className="font-mono text-xs sm:text-sm font-bold text-slate-300 tabular-nums">
            {game.currentRatingsCount}/{game.currentEligibleVoters} votes
          </span>
        </div>

        <TimerBar
          endsAt={game.phaseEndsAt}
          durationMs={game.phaseDurationMs}
          serverOffsetMs={serverOffsetMs}
          label="15 s pour voter"
        />

        {/* Big Centered Anonymous Showcase */}
        <AnimatePresence mode="wait">
          {current && currentItem && (
            <motion.div
              key={current.aliasId}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl bg-[#171B30] border border-[#2C3354] p-5 sm:p-7 shadow-2xl space-y-5"
            >
              <SubmissionVisual item={currentItem} large />

              {current.isMine ? (
                <div className="rounded-2xl bg-[#0E101E]/80 border border-white/[0.08] py-4 px-5 text-center">
                  <p className="text-sm sm:text-base font-bold text-white">
                    C’est ta création !
                  </p>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Les autres joueurs votent en secret…
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                    {RATING_BUTTONS.map((btn) => {
                      const Icon = btn.icon;
                      const isSelected = game.myCurrentRating === btn.id;
                      const disabled = Boolean(game.myCurrentRating) || voteBusy;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          disabled={disabled && !isSelected}
                          onClick={() => handleRate(current.aliasId, btn.id)}
                          aria-pressed={isSelected}
                          className={`min-h-[72px] sm:min-h-[82px] rounded-2xl border font-extrabold flex flex-col items-center justify-center gap-1 transition-all ${
                            isSelected ? btn.selectedClass : btn.idleClass
                          } ${disabled && !isSelected ? 'opacity-35' : ''}`}
                        >
                          <div className="flex items-center gap-1.5">
                            {isSelected ? <Check className="w-5 h-5 stroke-[3]" /> : <Icon className="w-5 h-5" />}
                            <span className="text-base sm:text-lg">{btn.label}</span>
                          </div>
                          <span className={`text-[11px] font-mono ${isSelected ? 'text-[#0E101E]/80' : 'opacity-75'}`}>
                            {btn.pts}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {game.myCurrentRating && (
                    <p className="text-center text-xs sm:text-sm font-medium text-[#34D399]">
                      Vote enregistré ! En attente des autres joueurs…
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {isHost && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={onRevealNext}
              className="min-h-[40px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5 transition-colors"
            >
              {game.spotlightIndex + 1 >= totalCards ? 'Voir les résultats' : 'Passer à la suivante'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  // ---------- PHASE 3: ROUND RESULT (reveal authors + Cool/Meh/Nul counts + winner) ----------
  const sorted = [...game.pouches].sort((a, b) => {
    const ptsDiff = (b.pointsEarned ?? 0) - (a.pointsEarned ?? 0);
    if (ptsDiff !== 0) return ptsDiff;
    return (b.coolCount ?? 0) - (a.coolCount ?? 0);
  });
  const winner = sorted.find((p) => p.isWinner) || sorted[0];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pt-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pt-6 space-y-5">
      <PhaseBanner phaseKey={`bourse-res-${game.round}`} label="RÉSULTATS !" accent="#F5B841" />
      <div className="text-center space-y-1">
        <p className="text-xs text-[#F5B841] font-semibold">
          Manche {game.round}/{game.totalRounds}
        </p>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
          Classement de la manche
        </h2>
      </div>

      {/* Winner Spotlight */}
      {winner && (() => {
        const owner = players.find((pl) => pl.id === winner.ownerId);
        const item0 = winner.items[0];
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl bg-[#1D2430] border border-[#F5B841] p-5 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                {owner && (
                  <PlayerAvatar
                    avatar={owner.avatar}
                    photoUrl={owner.photoUrl}
                    frame={owner.avatarFrame}
                    photoFilter={owner.photoFilter}
                    isLeader={owner.isLeader}
                    color={owner.color}
                    name={owner.name}
                    size="lg"
                  />
                )}
                <div>
                  <p className="text-xs font-bold text-[#F5B841] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Vainqueur de la manche
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                    {owner?.name || 'Joueur'}
                  </h3>
                </div>
              </div>

              <div className="text-left sm:text-right font-mono tabular-nums">
                <p className="text-xl font-extrabold text-[#34D399]">
                  +{winner.pointsEarned ?? 0} pts
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  <span className="text-[#34D399] font-bold">{winner.coolCount ?? 0} Cool</span>
                  {' · '}
                  <span className="text-[#F5B841] font-bold">{winner.mehCount ?? 0} Meh</span>
                  {' · '}
                  <span className="text-[#FB7185] font-bold">{winner.nulCount ?? 0} Nul</span>
                </p>
              </div>
            </div>

            {item0 && <SubmissionVisual item={item0} />}
          </motion.div>
        );
      })()}

      {/* Full Leaderboard */}
      <div className="rounded-2xl bg-[#171B30] border border-[#2C3354] divide-y divide-[#2C3354]/70">
        {sorted.map((p, idx) => {
          const owner = players.find((pl) => pl.id === p.ownerId);
          const item0 = p.items[0];
          const isImg = item0?.kind === 'image' && item0.imageUrl && isSafeImageUrl(item0.imageUrl);
          return (
            <div key={p.aliasId} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="font-mono text-xs font-bold text-slate-400 w-5 shrink-0">
                  #{idx + 1}
                </span>
                {owner && (
                  <PlayerAvatar
                    avatar={owner.avatar}
                    photoUrl={owner.photoUrl}
                    frame={owner.avatarFrame}
                    photoFilter={owner.photoFilter}
                    isLeader={owner.isLeader}
                    color={owner.color}
                    name={owner.name}
                    size="sm"
                  />
                )}
                {isImg && (
                  <img
                    src={item0.imageUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-lg object-cover shrink-0 border border-white/10"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-white truncate">
                    {owner?.name || 'Joueur'}
                    {p.isWinner ? ' 👑' : ''}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {isImg ? 'Image proposée' : item0?.text || '—'}
                  </p>
                </div>
              </div>
              <div className="text-right font-mono tabular-nums shrink-0">
                <span className="font-bold text-[#34D399]">+{p.pointsEarned ?? 0} pts</span>
                <span className="block text-[11px] text-slate-400">
                  {p.coolCount ?? 0}C · {p.mehCount ?? 0}M · {p.nulCount ?? 0}N
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <GameActionDock maxWidth="4xl">
        {isHost ? (
          <button
            type="button"
            onClick={onNextRound}
            className="w-full min-h-[48px] rounded-2xl bg-[#FF6B57] hover:bg-[#FF8270] text-[#0E101E] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors"
          >
            {game.round >= game.totalRounds ? 'Voir le podium final' : 'Manche suivante'}
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <p className="text-sm text-center text-slate-400 py-2">
            En attente de l’hôte pour la suite…
          </p>
        )}
      </GameActionDock>
    </div>
  );
}
