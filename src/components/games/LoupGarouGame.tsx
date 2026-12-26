import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Crosshair,
  Crown,
  Eye,
  Feather,
  FlaskConical,
  Heart,
  Laugh,
  Moon,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Users,
  Vote,
} from 'lucide-react';
import type { LoupGarouPublicState, LoupRole, PlayerPublic } from '../../shared/types';
import { LOUP_CAMP_LABEL, LOUP_ROLE_ORDER, LOUP_ROLES_META } from '../../shared/loupGarouConstants';
import { soundFx } from '../../lib/sound';
import { PlayerAvatar } from '../ui/PlayerAvatar';
import { TimerBar } from '../ui/TimerBar';
import { PhaseBanner } from '../ui/PhaseBanner';
import { GameActionDock } from '../ui/GameActionDock';

interface LoupGarouGameProps {
  game: LoupGarouPublicState;
  players: PlayerPublic[];
  myPlayerId: string;
  isHost: boolean;
  serverOffsetMs: number;
  onNightAction: (payload: { action: string; targetId?: string; targetId2?: string }) => Promise<string | null>;
  onWitchAction: (payload: { save?: boolean; poisonId?: string | null }) => Promise<string | null>;
  onDayVote: (targetId: string) => Promise<string | null>;
  onHunterShoot: (targetId: string) => Promise<string | null>;
  onAdvancePhase: () => void;
  onPlayAgain: () => void;
}

function RoleIcon({ role, className = 'w-5 h-5' }: { role: LoupRole; className?: string }) {
  switch (role) {
    case 'loup':
    case 'loup_blanc':
      return <Moon className={className} />;
    case 'voyante':
      return <Eye className={className} />;
    case 'sorciere':
      return <FlaskConical className={className} />;
    case 'chasseur':
      return <Crosshair className={className} />;
    case 'garde':
      return <Shield className={className} />;
    case 'cupidon':
      return <Heart className={className} />;
    case 'corbeau':
      return <Feather className={className} />;
    case 'ancien':
      return <Crown className={className} />;
    case 'idiot':
      return <Laugh className={className} />;
    default:
      return <Users className={className} />;
  }
}

export function LoupGarouGame({
  game,
  players,
  myPlayerId,
  isHost,
  serverOffsetMs,
  onNightAction,
  onWitchAction,
  onDayVote,
  onHunterShoot,
  onAdvancePhase,
  onPlayAgain,
}: LoupGarouGameProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cupidPick, setCupidPick] = useState<string[]>([]);
  const [witchSave, setWitchSave] = useState(false);
  const [witchPoisonId, setWitchPoisonId] = useState<string | null>(null);
  const [roleCardOpen, setRoleCardOpen] = useState(false);

  const myRoleMeta = game.myRole ? LOUP_ROLES_META[game.myRole] : null;
  const isWolf = game.myRole === 'loup' || game.myRole === 'loup_blanc';
  const getPlayer = (id: string) => players.find((p) => p.id === id);
  const statusMap = new Map(game.players.map((s) => [s.id, s]));
  const alivePlayers = players.filter((p) => statusMap.get(p.id)?.alive);
  const loverPlayer = game.myLoverId ? getPlayer(game.myLoverId) : null;
  const fellowWolves = game.myFellowWolves.map(getPlayer).filter(Boolean) as PlayerPublic[];

  useEffect(() => {
    setError(null);
    setCupidPick([]);
    if (game.phase === 'night_witch') {
      setWitchSave(false);
      setWitchPoisonId(null);
    }
    if (game.phase === 'dawn' || game.phase === 'day_result') {
      soundFx.reveal();
    } else if (game.phase === 'night') {
      soundFx.turnStart();
    } else if (game.phase === 'round_result') {
      soundFx.reveal();
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#A78BFA', '#F5B841', '#FF6B57', '#34D399'],
      });
    }
  }, [game.phase, game.day]);

  const runAction = async (fn: () => Promise<string | null>) => {
    if (busy) return;
    setError(null);
    setBusy(true);
    const err = await fn();
    setBusy(false);
    if (err) setError(err);
  };

  const toggleCupidPick = (id: string) => {
    setCupidPick((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const phaseLabel = (() => {
    switch (game.phase) {
      case 'role_reveal': return 'DISTRIBUTION DES RÔLES';
      case 'night': return `NUIT ${game.day} · LE VILLAGE S’ENDORT`;
      case 'night_witch': return `NUIT ${game.day} · LA SORCIÈRE S’ÉVEILLE`;
      case 'dawn': return `AUBE DU JOUR ${game.day}`;
      case 'hunter_shot': return 'DERNIER TIR DU CHASSEUR';
      case 'day_vote': return `JOUR ${game.day} · VOTE DU VILLAGE`;
      case 'day_result': return `VERDICT DU JOUR ${game.day}`;
      case 'round_result': return 'FIN DE PARTIE';
    }
  })();

  const isNight = game.phase === 'night' || game.phase === 'night_witch';
  const phaseAccent = isNight ? '#A78BFA' : game.phase === 'hunter_shot' ? '#FB923C' : game.phase === 'round_result' ? '#F5B841' : '#38BDF8';

  const renderMyRoleBadge = () => {
    if (!myRoleMeta) return null;
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#171B30] border border-[#2C3354] px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setRoleCardOpen((v) => !v)}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <span
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
            style={{ backgroundColor: `${myRoleMeta.accent}20`, borderColor: `${myRoleMeta.accent}66`, color: myRoleMeta.accent }}
          >
            <RoleIcon role={myRoleMeta.id} className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] text-slate-400 leading-none mb-0.5">
              Ton rôle secret {!game.myAlive ? '· Éliminé' : ''}
            </p>
            <p className="font-bold text-sm text-white truncate">
              {myRoleMeta.name}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 text-xs">
          {loverPlayer && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#F472B6]/15 border border-[#F472B6]/40 px-2 py-1 text-[#F9A8D4] font-semibold">
              <Heart className="w-3.5 h-3.5" />
              Lié à {loverPlayer.name}
            </span>
          )}
          <span className="text-slate-400 font-mono">Jour {game.day}</span>
        </div>

        {roleCardOpen && (
          <div className="w-full pt-2 mt-1 border-t border-[#2C3354] text-xs text-slate-300 space-y-1">
            <p>{myRoleMeta.description}</p>
            {fellowWolves.length > 0 && (
              <p className="text-[#FF8A7A] font-semibold">
                Tes alliés loups : {fellowWolves.map((w) => w.name).join(', ')}
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderRoleReveal = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.32 }}
      className="rounded-3xl bg-[#171B30] border p-6 sm:p-8 text-center space-y-4 shadow-2xl"
      style={{ borderColor: `${myRoleMeta?.accent || '#A78BFA'}66` }}
    >
      <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
        Garde cet écran à l’abri des regards
      </p>
      {myRoleMeta ? (
        <>
          <div
            className="w-20 h-20 mx-auto rounded-3xl flex items-center justify-center border-2 shadow-lg"
            style={{
              backgroundColor: `${myRoleMeta.accent}20`,
              borderColor: myRoleMeta.accent,
              color: myRoleMeta.accent,
            }}
          >
            <RoleIcon role={myRoleMeta.id} className="w-10 h-10" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              {myRoleMeta.name}
            </h2>
            <p className="text-sm font-bold" style={{ color: LOUP_CAMP_LABEL[myRoleMeta.camp].color }}>
              {LOUP_CAMP_LABEL[myRoleMeta.camp].label}
            </p>
          </div>
          <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto leading-relaxed">
            {myRoleMeta.description}
          </p>
          {fellowWolves.length > 0 && (
            <div className="rounded-2xl bg-[#FF6B57]/10 border border-[#FF6B57]/35 p-3 max-w-md mx-auto">
              <p className="text-xs font-bold text-[#FF8A7A]">
                Alliés dans la meute : {fellowWolves.map((w) => w.name).join(', ')}
              </p>
            </div>
          )}
        </>
      ) : (
        <p className="text-slate-300">Les cartes sont en train d’être distribuées…</p>
      )}
      {isHost && (
        <button
          type="button"
          onClick={onAdvancePhase}
          className="mt-2 min-h-[44px] px-6 rounded-xl bg-[#A78BFA] text-[#0E101E] font-extrabold text-sm inline-flex items-center gap-2"
        >
          Lancer la nuit maintenant
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );

  const renderNightBody = () => {
    if (!game.myAlive) {
      return (
        <div className="rounded-3xl bg-[#171B30] border border-[#2C3354] p-6 text-center space-y-2">
          <Skull className="w-8 h-8 mx-auto text-slate-500" />
          <p className="font-display text-xl font-bold text-slate-200">Tu es spectateur cette nuit</p>
          <p className="text-sm text-slate-400">
            Progression nocturne : {game.nightReadyCount}/{game.nightTotalActors} actions reçues…
          </p>
        </div>
      );
    }

    const r = game.myRole;
    const isEvenNightWhiteWolf = r === 'loup_blanc' && game.day % 2 === 0;
    const otherAliveWolves = alivePlayers.filter((p) => p.id !== myPlayerId && game.myFellowWolves.includes(p.id));

    if (isWolf) {
      const myVote = game.myWolfVotes[myPlayerId];
      const targets = alivePlayers.filter((p) => p.id !== myPlayerId && !game.myFellowWolves.includes(p.id));
      return (
        <div className="space-y-4">
          <div className="rounded-3xl bg-[#171B30] border border-[#FF6B57]/45 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#FF8A7A] font-extrabold text-sm">
                <Moon className="w-4 h-4" />
                Meute : choisissez votre victime
              </div>
              <span className="text-xs font-mono text-slate-400">
                {Object.keys(game.myWolfVotes).length}/{fellowWolves.filter((w) => statusMap.get(w.id)?.alive).length + 1} votes
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {targets.map((p) => {
                const chosenBy = Object.entries(game.myWolfVotes)
                  .filter(([, tid]) => tid === p.id)
                  .map(([wid]) => getPlayer(wid)?.name)
                  .filter(Boolean);
                const selected = myVote === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={busy}
                    onClick={() => runAction(() => onNightAction({ action: 'wolf_vote', targetId: p.id }))}
                    className={`p-3 rounded-2xl border text-left flex flex-col gap-1.5 transition ${
                      selected
                        ? 'bg-[#FF6B57]/20 border-[#FF6B57] text-white'
                        : 'bg-[#0E101E] border-[#2C3354] hover:border-[#FF6B57]/60 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                      <span className="font-bold text-sm truncate">{p.name}</span>
                    </div>
                    {chosenBy.length > 0 && (
                      <p className="text-[11px] text-[#FF8A7A] font-semibold truncate">
                        Ciblé par : {chosenBy.join(', ')}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {isEvenNightWhiteWolf && otherAliveWolves.length > 0 && (
            <div className="rounded-3xl bg-[#171B30] border border-slate-400/50 p-4 sm:p-5 space-y-3">
              <p className="text-sm font-extrabold text-slate-100">
                Pouvoir Loup Blanc (nuit paire) : trahir un autre loup ?
              </p>
              <div className="flex flex-wrap gap-2">
                {otherAliveWolves.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    disabled={busy}
                    onClick={() => runAction(() => onNightAction({ action: 'loup_blanc_kill', targetId: w.id }))}
                    className="min-h-[42px] px-4 rounded-xl bg-[#0E101E] border border-slate-500/60 hover:border-white text-sm font-bold text-white"
                  >
                    Dévorer {w.name}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runAction(() => onNightAction({ action: 'loup_blanc_kill', targetId: 'skip' }))}
                  className="min-h-[42px] px-4 rounded-xl bg-[#202540] border border-[#2C3354] text-sm font-semibold text-slate-300"
                >
                  Épargner cette nuit
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (r === 'voyante') {
      const targets = alivePlayers.filter((p) => p.id !== myPlayerId);
      return (
        <div className="rounded-3xl bg-[#171B30] border border-[#A78BFA]/45 p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 text-[#C4B5FD] font-extrabold text-sm">
            <Eye className="w-4 h-4" />
            {game.myActionDone ? 'Tu as sondé cette nuit !' : 'Choisis un joueur à sonder'}
          </div>
          {!game.myActionDone && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {targets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy}
                  onClick={() => runAction(() => onNightAction({ action: 'voyante_peek', targetId: p.id }))}
                  className="p-3 rounded-2xl bg-[#0E101E] border border-[#2C3354] hover:border-[#A78BFA] flex items-center gap-2.5 text-left"
                >
                  <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                  <span className="font-bold text-sm text-white truncate">{p.name}</span>
                </button>
              ))}
            </div>
          )}
          {game.myInspections.length > 0 && (
            <div className="pt-3 border-t border-[#2C3354] space-y-2">
              <p className="text-xs font-bold text-slate-400">Ton grimoire de visions</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {game.myInspections.map((ins, i) => {
                  const pl = getPlayer(ins.targetId);
                  const rm = LOUP_ROLES_META[ins.role];
                  return (
                    <div key={i} className="rounded-xl bg-[#0E101E] border border-[#2C3354] px-3 py-2 flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{pl?.name || 'Joueur'}</span>
                      <span className="font-bold" style={{ color: rm.accent }}>
                        {rm.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (r === 'garde') {
      return (
        <div className="rounded-3xl bg-[#171B30] border border-[#38BDF8]/45 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#7DD3FC] font-extrabold text-sm">
            <Shield className="w-4 h-4" />
            {game.myActionDone ? 'Protection posée pour cette nuit' : 'Choisis qui protéger cette nuit'}
          </div>
          {!game.myActionDone && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {alivePlayers.map((p) => {
                const blocked = p.id === game.myLastProtectedId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={busy || blocked}
                    onClick={() => runAction(() => onNightAction({ action: 'garde_protect', targetId: p.id }))}
                    className={`p-3 rounded-2xl border flex items-center gap-2.5 text-left ${
                      blocked
                        ? 'bg-[#0E101E]/50 border-[#2C3354] opacity-40 cursor-not-allowed'
                        : 'bg-[#0E101E] border-[#2C3354] hover:border-[#38BDF8]'
                    }`}
                  >
                    <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-white truncate">{p.name}</p>
                      {blocked && <p className="text-[10px] text-slate-400">Protégé hier</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (r === 'cupidon' && game.day === 1) {
      return (
        <div className="rounded-3xl bg-[#171B30] border border-[#F472B6]/45 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#F9A8D4] font-extrabold text-sm">
            <Heart className="w-4 h-4" />
            {game.myActionDone ? 'Les Amoureux sont liés !' : 'Lie deux Amoureux pour la partie'}
          </div>
          {!game.myActionDone && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {alivePlayers.map((p) => {
                  const selected = cupidPick.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={busy}
                      onClick={() => toggleCupidPick(p.id)}
                      className={`p-3 rounded-2xl border flex items-center gap-2.5 text-left ${
                        selected ? 'bg-[#F472B6]/20 border-[#F472B6]' : 'bg-[#0E101E] border-[#2C3354] hover:border-[#F472B6]/60'
                      }`}
                    >
                      <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                      <span className="font-bold text-sm text-white truncate">{p.name}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={busy || cupidPick.length !== 2}
                onClick={() => runAction(() => onNightAction({ action: 'cupidon_link', targetId: cupidPick[0], targetId2: cupidPick[1] }))}
                className="w-full min-h-[46px] rounded-2xl bg-[#F472B6] disabled:opacity-40 text-[#0E101E] font-extrabold text-sm"
              >
                Lier ces 2 joueurs
              </button>
            </>
          )}
        </div>
      );
    }

    if (r === 'corbeau') {
      const targets = alivePlayers.filter((p) => p.id !== myPlayerId);
      return (
        <div className="rounded-3xl bg-[#171B30] border border-[#818CF8]/45 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#A5B4FC] font-extrabold text-sm">
            <Feather className="w-4 h-4" />
            {game.myActionDone ? 'Plume maudite déposée' : 'Maudis un joueur (+2 votes contre lui au jour)'}
          </div>
          {!game.myActionDone && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {targets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy}
                  onClick={() => runAction(() => onNightAction({ action: 'corbeau_curse', targetId: p.id }))}
                  className="p-3 rounded-2xl bg-[#0E101E] border border-[#2C3354] hover:border-[#818CF8] flex items-center gap-2.5 text-left"
                >
                  <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                  <span className="font-bold text-sm text-white truncate">{p.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Calm waiting state for Villageois, Chasseur, Ancien, Idiot, Sorcière (waiting for wolves)
    return (
      <div className="rounded-3xl bg-[#171B30] border border-[#2C3354] p-6 sm:p-8 text-center space-y-3">
        <Moon className="w-10 h-10 mx-auto text-[#A78BFA]" />
        <h2 className="font-display text-2xl font-extrabold text-white">Le village dort profondément…</h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          {r === 'sorciere'
            ? 'Tu seras réveillée juste après le choix des loups pour utiliser tes potions.'
            : 'Reste vigilant : le lever du jour approche.'}
        </p>
        <p className="text-xs font-mono text-slate-500">
          {game.nightReadyCount}/{game.nightTotalActors} actions nocturnes reçues
        </p>
      </div>
    );
  };

  const renderWitchPhase = () => {
    if (game.myRole !== 'sorciere' || !game.myAlive) {
      return (
        <div className="rounded-3xl bg-[#171B30] border border-[#34D399]/30 p-6 sm:p-8 text-center space-y-3">
          <FlaskConical className="w-10 h-10 mx-auto text-[#34D399]" />
          <h2 className="font-display text-2xl font-extrabold text-white">La Sorcière observe la nuit…</h2>
          <p className="text-sm text-slate-400">Quelques secondes avant le lever du jour.</p>
        </div>
      );
    }

    const victim = game.myWitchVictimId ? getPlayer(game.myWitchVictimId) : null;
    const poisonTargets = alivePlayers.filter((p) => p.id !== myPlayerId);

    return (
      <div className="rounded-3xl bg-[#171B30] border border-[#34D399]/50 p-4 sm:p-6 space-y-4">
        <div className="text-center space-y-1">
          <FlaskConical className="w-8 h-8 mx-auto text-[#34D399]" />
          <h2 className="font-display text-2xl font-extrabold text-white">À toi de jouer, Sorcière</h2>
          <p className="text-sm text-slate-300">
            {victim
              ? <>Cette nuit, les loups ont ciblé <span className="font-bold text-[#FF8A7A]">{victim.name}</span>.</>
              : 'Aucune victime désignée par les loups cette nuit.'}
          </p>
        </div>

        {game.myWitchLifeAvailable && victim && (
          <button
            type="button"
            onClick={() => setWitchSave((v) => !v)}
            className={`w-full min-h-[50px] rounded-2xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition ${
              witchSave
                ? 'bg-[#34D399]/20 border-[#34D399] text-[#6EE7B7]'
                : 'bg-[#0E101E] border-[#2C3354] text-white hover:border-[#34D399]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {witchSave ? `Potion de vie prête pour sauver ${victim.name}` : `Utiliser la potion de vie sur ${victim.name}`}
          </button>
        )}

        {game.myWitchDeathAvailable && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-400">
              Potion de mort (optionnelle) : {witchPoisonId ? getPlayer(witchPoisonId)?.name : 'aucune cible'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {poisonTargets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setWitchPoisonId((prev) => (prev === p.id ? null : p.id))}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2 ${
                    witchPoisonId === p.id
                      ? 'bg-[#EF4444]/20 border-[#EF4444] text-white'
                      : 'bg-[#0E101E] border-[#2C3354] text-slate-200 hover:border-[#EF4444]/60'
                  }`}
                >
                  <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="sm" />
                  <span className="text-xs font-bold truncate">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => runAction(() => onWitchAction({ save: witchSave, poisonId: witchPoisonId }))}
          className="w-full min-h-[50px] rounded-2xl bg-[#34D399] hover:brightness-110 text-[#052E16] font-extrabold text-sm sm:text-base"
        >
          Valider mes potions & passer au jour
        </button>
      </div>
    );
  };

  const renderHunterShot = () => {
    const hunter = game.hunterId ? getPlayer(game.hunterId) : null;
    const isMe = game.hunterId === myPlayerId;
    const targets = alivePlayers.filter((p) => p.id !== myPlayerId);
    return (
      <div className="rounded-3xl bg-[#171B30] border border-[#FB923C]/50 p-5 sm:p-6 space-y-4">
        <div className="text-center space-y-1">
          <Crosshair className="w-9 h-9 mx-auto text-[#FB923C]" />
          <h2 className="font-display text-2xl font-extrabold text-white">
            {isMe ? 'Dernier tir ! Choisis ta cible' : `${hunter?.name || 'Le Chasseur'} vise sa dernière cible…`}
          </h2>
        </div>
        {isMe && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {targets.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={busy}
                onClick={() => runAction(() => onHunterShoot(p.id))}
                className="p-3 rounded-2xl bg-[#0E101E] border border-[#2C3354] hover:border-[#FB923C] flex items-center gap-2.5 text-left"
              >
                <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                <span className="font-bold text-sm text-white truncate">{p.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderDayVote = () => {
    const eligibleCount = alivePlayers.filter((p) => !statusMap.get(p.id)?.isIdiotRevealed).length;
    const votedCount = Object.keys(game.dayVotes).length;
    const skipVotes = game.dayVoteCounts['skip'] || 0;
    return (
      <div className="rounded-3xl bg-[#171B30] border border-[#38BDF8]/40 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#7DD3FC] font-extrabold text-sm">
            <Sun className="w-4 h-4 text-[#F5B841]" />
            Vote du village : qui éliminer ?
          </div>
          <span className="text-xs font-mono text-slate-400">
            {votedCount}/{eligibleCount} votes
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {players.map((p) => {
            const st = statusMap.get(p.id);
            const isDead = !st?.alive;
            const isSelf = p.id === myPlayerId;
            const votes = game.dayVoteCounts[p.id] || 0;
            const selected = game.myDayVote === p.id;
            const canVoteTarget = game.myCanVoteDay && !isDead && !isSelf && !busy;
            return (
              <button
                key={p.id}
                type="button"
                disabled={!canVoteTarget}
                onClick={() => runAction(() => onDayVote(p.id))}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-left transition ${
                  isDead
                    ? 'bg-[#0E101E]/45 border-[#2C3354]/50 opacity-45'
                    : selected
                      ? 'bg-[#38BDF8]/20 border-[#38BDF8]'
                      : canVoteTarget
                        ? 'bg-[#0E101E] border-[#2C3354] hover:border-[#38BDF8]/70'
                        : 'bg-[#0E101E] border-[#2C3354]/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-white truncate flex items-center gap-1">
                      {p.name}
                      {st?.isCursed && <Feather className="w-3.5 h-3.5 text-[#A5B4FC] shrink-0" />}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {isDead
                        ? st?.revealedRole ? LOUP_ROLES_META[st.revealedRole].name : 'Éliminé'
                        : st?.isIdiotRevealed
                          ? 'Idiot révélé (ne vote plus)'
                          : st?.isCursed
                            ? 'Maudit (+2 voix)'
                            : isSelf
                              ? 'Toi'
                              : 'En vie'}
                    </p>
                  </div>
                </div>
                {!isDead && (
                  <span className="shrink-0 font-mono text-xs font-extrabold px-2 py-1 rounded-lg bg-[#171B30] text-[#38BDF8] flex items-center gap-1">
                    <Vote className="w-3 h-3" />
                    {votes}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {game.myCanVoteDay && (
          <button
            type="button"
            disabled={busy}
            onClick={() => runAction(() => onDayVote('skip'))}
            className={`w-full min-h-[44px] rounded-xl border font-bold text-xs sm:text-sm transition ${
              game.myDayVote === 'skip'
                ? 'bg-[#F5B841]/20 border-[#F5B841] text-[#F5B841]'
                : 'bg-[#0E101E] border-[#2C3354] text-slate-300 hover:border-slate-400'
            }`}
          >
            Passer / Ne personne éliminer ({skipVotes})
          </button>
        )}
      </div>
    );
  };

  const renderAnnouncement = () => (
    <div className="rounded-3xl bg-[#171B30] border border-[#F5B841]/40 p-6 text-center space-y-4">
      <Sun className="w-9 h-9 mx-auto text-[#F5B841]" />
      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
        {game.phase === 'dawn' ? `Lever du jour ${game.day}` : `Verdict du village`}
      </h2>
      <div className="space-y-2 max-w-lg mx-auto">
        {game.lastDawnSummary.map((line, idx) => (
          <p key={idx} className="text-sm sm:text-base font-semibold text-slate-200 bg-[#0E101E] border border-[#2C3354] rounded-2xl px-4 py-2.5">
            {line}
          </p>
        ))}
      </div>
      {isHost && (
        <button
          type="button"
          onClick={onAdvancePhase}
          className="min-h-[44px] px-6 rounded-xl bg-[#F5B841] text-[#0E101E] font-extrabold text-sm inline-flex items-center gap-2"
        >
          Continuer
          <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  const renderEndResult = () => {
    const campInfo = game.winnerCamp ? LOUP_CAMP_LABEL[game.winnerCamp] : null;
    return (
      <div className="rounded-3xl bg-[#171B30] border border-[#F5B841]/55 p-5 sm:p-6 space-y-5">
        <div className="text-center space-y-1.5">
          <Crown className="w-10 h-10 mx-auto text-[#F5B841]" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Fin de la partie</p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold" style={{ color: campInfo?.color || '#F5B841' }}>
            {campInfo ? `Victoire : ${campInfo.label} !` : 'Partie terminée'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {players.map((p) => {
            const st = statusMap.get(p.id);
            const r = st?.revealedRole || 'villageois';
            const rm = LOUP_ROLES_META[r];
            const isWin = game.winnerIds.includes(p.id);
            const delta = game.roundDeltas?.[p.id] ?? 0;
            return (
              <div
                key={p.id}
                className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                  isWin ? 'bg-[#1D283A] border-[#F5B841]/70' : 'bg-[#0E101E] border-[#2C3354]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlayerAvatar avatar={p.avatar} photoUrl={p.photoUrl} color={p.color} name={p.name} size="md" />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-white truncate">{p.name}</p>
                    <p className="text-xs font-semibold flex items-center gap-1" style={{ color: rm.accent }}>
                      <RoleIcon role={r} className="w-3.5 h-3.5" />
                      {rm.name} {!st?.alive ? '· Éliminé' : ''}
                    </p>
                  </div>
                </div>
                <span className={`font-mono text-sm font-extrabold ${delta > 0 ? 'text-[#34D399]' : 'text-slate-500'}`}>
                  +{delta} pt{delta > 1 ? 's' : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={`w-full max-w-4xl mx-auto px-3 sm:px-4 pt-2 sm:pt-3 space-y-3 ${game.phase === 'round_result' && isHost ? 'pb-[calc(5.25rem+env(safe-area-inset-bottom))]' : 'pb-8'}`}>
      <PhaseBanner phaseKey={`lg-${game.day}-${game.phase}`} label={phaseLabel} accent={phaseAccent} />

      {renderMyRoleBadge()}

      {game.phaseEndsAt && game.phaseDurationMs > 0 && game.phase !== 'round_result' && (
        <TimerBar
          endsAt={game.phaseEndsAt}
          durationMs={game.phaseDurationMs}
          serverOffsetMs={serverOffsetMs}
          label={phaseLabel}
          suppressUrgencyVignette={game.phase === 'role_reveal' || game.phase === 'dawn' || game.phase === 'day_result'}
        />
      )}

      {game.phase === 'role_reveal' && renderRoleReveal()}
      {game.phase === 'night' && renderNightBody()}
      {game.phase === 'night_witch' && renderWitchPhase()}
      {game.phase === 'hunter_shot' && renderHunterShot()}
      {game.phase === 'day_vote' && renderDayVote()}
      {(game.phase === 'dawn' || game.phase === 'day_result') && renderAnnouncement()}
      {game.phase === 'round_result' && renderEndResult()}

      {error && (
        <p role="alert" className="text-sm text-[#FB7185] font-medium text-center">
          {error}
        </p>
      )}

      {/* Compact active roles legend */}
      {game.phase !== 'round_result' && (
        <div className="flex flex-wrap gap-1.5 justify-center pt-1">
          {LOUP_ROLE_ORDER.filter((r) => (game.roleCounts[r] || 0) > 0).map((r) => {
            const rm = LOUP_ROLES_META[r];
            return (
              <span
                key={r}
                className="inline-flex items-center gap-1 rounded-lg bg-[#171B30] border border-[#2C3354] px-2 py-1 text-[11px] font-semibold text-slate-300"
              >
                <span style={{ color: rm.accent }}>
                  <RoleIcon role={r} className="w-3 h-3" />
                </span>
                {rm.name} ×{game.roleCounts[r]}
              </span>
            );
          })}
        </div>
      )}

      {game.phase === 'round_result' && isHost && (
        <GameActionDock maxWidth="4xl">
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full min-h-[48px] rounded-xl bg-[#A78BFA] hover:brightness-110 text-[#0E101E] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2"
          >
            Rejouer une partie
            <ArrowRight className="w-4 h-4" />
          </button>
        </GameActionDock>
      )}
    </div>
  );
}
