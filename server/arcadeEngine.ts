import type { ArcadeGameId, ArcadeGamePublicState } from '../src/shared/types.ts';
import {
  BLIND_DRAW_WORDS,
  CODE_COLORS,
  DILEMMA_ITEMS,
  FLASH_SYMBOLS,
  WEIGHT_ITEMS,
} from './arcadeGameData.ts';

export const ARCADE_GAME_IDS: ReadonlySet<string> = new Set<ArcadeGameId>([
  'duel-reflexes',
  'memoire-flash',
  'tu-preferes',
  'pictionary-relais',
  'code-secret',
  'juste-poids',
]);

export interface InternalArcadeState {
  gameId: ArcadeGameId;
  phase: 'intro' | 'playing' | 'round_result';
  round: number;
  totalRounds: number;
  title: string;
  prompt: string;
  subtitle?: string;
  category?: string;
  options?: string[];
  data: Record<string, unknown>;
  secret: Record<string, unknown>;
  answers: Map<string, unknown>;
  answerOrder: string[];
  answerTimes: Map<string, number>;
  revealedAnswer: string | null;
  fact: string | null;
  roundDeltas: Record<string, number> | null;
  perfectIds: string[];
  isDoubleRound: boolean;
  phaseStartedAt: number;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
}

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function createArcadeRound(
  gameId: ArcadeGameId,
  round: number,
  totalRounds: number,
  playerIds: string[],
  durationScale: number,
  noTimer: boolean,
  isDoubleRound: boolean
): InternalArcadeState {
  const now = Date.now();
  const baseMs = (ms: number) => (noTimer ? 0 : Math.max(4000, Math.round(ms * durationScale)));
  let title = '';
  let prompt = '';
  let subtitle: string | undefined;
  let category: string | undefined;
  let options: string[] | undefined;
  let data: Record<string, unknown> = {};
  let secret: Record<string, unknown> = {};
  let durationMs = baseMs(15_000);

  switch (gameId) {
    case 'duel-reflexes': {
      const goDelayMs = 1800 + Math.floor(Math.random() * 2800);
      title = 'Duel de Réflexes';
      prompt = 'Attends le feu VERT puis clique / tape Espace !';
      subtitle = 'Un clic trop tôt = -2 points';
      data = { goAt: now + goDelayMs };
      secret = { goAt: now + goDelayMs };
      durationMs = baseMs(9_000);
      break;
    }
    case 'memoire-flash': {
      const shuffled = [...FLASH_SYMBOLS].sort(() => Math.random() - 0.5).slice(0, 12);
      const changedIdx = Math.floor(Math.random() * 12);
      const replacement = FLASH_SYMBOLS.find((s) => !shuffled.includes(s)) || '❓';
      const after = [...shuffled];
      after[changedIdx] = replacement;
      title = 'Mémoire Flash';
      prompt = 'Quel symbole a changé après le flash ?';
      data = { before: shuffled, after, swapAt: now + 4000 };
      secret = { changedIdx, beforeSymbol: shuffled[changedIdx], afterSymbol: replacement };
      durationMs = baseMs(14_000);
      break;
    }
    case 'tu-preferes': {
      const dil = pick(DILEMMA_ITEMS);
      title = 'Tu Préfères ? (Majorité)';
      prompt = 'Devine quel choix sera majoritaire dans le groupe !';
      options = [dil.a, dil.b];
      data = { a: dil.a, b: dil.b };
      secret = { a: dil.a, b: dil.b };
      durationMs = baseMs(12_000);
      break;
    }
    case 'pictionary-relais': {
      const word = pick(BLIND_DRAW_WORDS);
      title = 'Pictionary Relais';
      prompt = word;
      subtitle = 'Dessine ta contribution express en 10 s !';
      data = { word };
      secret = { word };
      durationMs = baseMs(14_000);
      break;
    }
    case 'code-secret': {
      const code = Array.from({ length: 4 }, () => Math.floor(Math.random() * CODE_COLORS.length));
      title = 'Code Secret';
      prompt = 'Casse le code de 4 couleurs !';
      subtitle = 'Noir = bien placé · Blanc = mal placé';
      data = { colors: CODE_COLORS, length: 4 };
      secret = { code };
      durationMs = baseMs(30_000);
      break;
    }
    case 'juste-poids': {
      const w = pick(WEIGHT_ITEMS);
      title = 'Le Juste Poids';
      prompt = w.item;
      subtitle = 'Ajuste la balance en grammes !';
      data = { emoji: w.emoji, maxGrams: w.maxGrams };
      secret = { grams: w.grams, fact: w.fact };
      durationMs = baseMs(15_000);
      break;
    }
  }

  return {
    gameId,
    phase: 'playing',
    round,
    totalRounds,
    title,
    prompt,
    subtitle,
    category,
    options,
    data,
    secret,
    answers: new Map(),
    answerOrder: [],
    answerTimes: new Map(),
    revealedAnswer: null,
    fact: null,
    roundDeltas: null,
    perfectIds: [],
    isDoubleRound,
    phaseStartedAt: now,
    phaseEndsAt: durationMs > 0 ? now + durationMs : null,
    phaseDurationMs: durationMs,
  };
}

export function resolveArcadeRound(
  state: InternalArcadeState,
  playerIds: string[],
  mult: number,
  perfectBonus: number
): { deltas: Record<string, number>; perfectIds: string[] } {
  const deltas: Record<string, number> = {};
  const perfectIds: string[] = [];
  for (const id of playerIds) deltas[id] = 0;

  switch (state.gameId) {
    case 'duel-reflexes': {
      const goAt = Number(state.secret.goAt || 0);
      const valids: Array<{ id: string; rt: number }> = [];
      for (const [id, ans] of state.answers.entries()) {
        const ts = Number(ans);
        if (ts < goAt) {
          deltas[id] = -2;
        } else {
          valids.push({ id, rt: ts - goAt });
        }
      }
      valids.sort((a, b) => a.rt - b.rt);
      valids.forEach((v, i) => {
        const pts = i === 0 ? perfectBonus : i === 1 ? 3 : i === 2 ? 2 : 1;
        deltas[v.id] = pts * mult;
        if (i === 0) perfectIds.push(v.id);
      });
      state.revealedAnswer = valids[0] ? `Plus rapide : ${valids[0].rt} ms` : 'Aucun clic valide';
      break;
    }
    case 'pictionary-relais': {
      const strokes: Record<string, unknown> = {};
      for (const [id, ans] of state.answers.entries()) {
        deltas[id] = 3 * mult;
        strokes[id] = ans;
      }
      state.data = { ...state.data, revealedDrawings: strokes };
      state.revealedAnswer = String(state.secret.word || '');
      break;
    }
    case 'memoire-flash': {
      const target = Number(state.secret.changedIdx);
      let firstDone = false;
      for (const id of state.answerOrder) {
        if (Number(state.answers.get(id)) === target) {
          deltas[id] = (!firstDone ? perfectBonus : 3) * mult;
          if (!firstDone) perfectIds.push(id);
          firstDone = true;
        }
      }
      state.revealedAnswer = `Case #${target + 1} (${state.secret.beforeSymbol} → ${state.secret.afterSymbol})`;
      break;
    }
    case 'tu-preferes': {
      const a = String(state.data.a);
      const b = String(state.data.b);
      let ca = 0;
      let cb = 0;
      for (const v of state.answers.values()) {
        if (v === a) ca++;
        if (v === b) cb++;
      }
      const maj = ca === cb ? null : ca > cb ? a : b;
      for (const [id, v] of state.answers.entries()) {
        if (!maj || v === maj) {
          deltas[id] = 3 * mult;
          if (maj) perfectIds.push(id);
        }
      }
      state.revealedAnswer = maj ? `Majorité (${Math.max(ca, cb)} votes) : ${maj}` : `Égalité ${ca}–${cb} !`;
      break;
    }
    case 'code-secret': {
      const code = state.secret.code as number[];
      for (const [id, raw] of state.answers.entries()) {
        const arr = Array.isArray(raw) ? raw.map(Number) : [];
        let exact = 0;
        for (let i = 0; i < 4; i++) if (arr[i] === code[i]) exact++;
        if (exact === 4) {
          deltas[id] = perfectBonus * mult;
          perfectIds.push(id);
        } else {
          deltas[id] = exact * mult;
        }
      }
      state.revealedAnswer = 'Code secret révélé !';
      state.data = { ...state.data, revealedCode: code };
      break;
    }
    case 'juste-poids': {
      const target = Number(state.secret.grams);
      for (const [id, raw] of state.answers.entries()) {
        const g = Number(raw);
        const pct = Math.abs(g - target) / Math.max(1, target);
        const pts = pct <= 0.05 ? perfectBonus : pct <= 0.2 ? 3 : pct <= 0.4 ? 1 : 0;
        deltas[id] = pts * mult;
        if (pct <= 0.05) perfectIds.push(id);
      }
      state.revealedAnswer = `${target.toLocaleString('fr-FR')} g`;
      state.fact = String(state.secret.fact || '');
      break;
    }
  }

  state.roundDeltas = deltas;
  state.perfectIds = perfectIds;
  state.phase = 'round_result';
  return { deltas, perfectIds };
}

export function buildArcadePublicState(state: InternalArcadeState, viewerId: string): ArcadeGamePublicState {
  const safeData: Record<string, unknown> = { ...state.data };
  // Hide future secret answer fields during playing phase
  if (state.phase === 'playing') {
    delete safeData.revealedCode;
    delete safeData.targetCell;
    delete safeData.revealedDrawings;
  }
  return {
    gameId: state.gameId,
    phase: state.phase,
    round: state.round,
    totalRounds: state.totalRounds,
    title: state.title,
    prompt: state.prompt,
    subtitle: state.subtitle,
    category: state.category,
    options: state.options,
    data: safeData,
    submittedIds: Array.from(state.answers.keys()),
    myAnswer: state.answers.get(viewerId) ?? null,
    revealedAnswer: state.revealedAnswer,
    fact: state.fact,
    roundDeltas: state.roundDeltas,
    perfectIds: state.perfectIds,
    isDoubleRound: state.isDoubleRound,
    phaseEndsAt: state.phaseEndsAt,
    phaseDurationMs: state.phaseDurationMs,
  };
}
