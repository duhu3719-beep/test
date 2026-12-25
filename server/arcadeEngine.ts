import type { ArcadeGameId, ArcadeGamePublicState } from '../src/shared/types.ts';
import {
  BLIND_DRAW_WORDS,
  CASCADE_LETTERS,
  CODE_COLORS,
  DILEMMA_ITEMS,
  EMOJI_FILM_ITEMS,
  FLASH_SYMBOLS,
  RATIO_ITEMS,
  SYNTH_MELODIES,
  TABOO_CARDS,
  TOP5_ITEMS,
  TRUE_FALSE_ITEMS,
  WAVELENGTH_THEMES,
  WEIGHT_ITEMS,
} from './arcadeGameData.ts';

export const ARCADE_GAME_IDS: ReadonlySet<string> = new Set<ArcadeGameId>([
  'duel-reflexes',
  'mot-interdit',
  'dessin-aveugle',
  'blind-test',
  'vrai-intox',
  'memoire-flash',
  'top5-cache',
  'estimation-express',
  'intrus-visuel',
  'encheres-blanches',
  'cascade-mots',
  'emoji-film',
  'tu-preferes',
  'bataille-ratios',
  'pictionary-relais',
  'code-secret',
  'longueur-onde',
  'chasse-au-son',
  'juste-poids',
  'sprint-calcul',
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
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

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
    case 'mot-interdit': {
      const card = pick(TABOO_CARDS);
      const speakerId = playerIds[round % Math.max(1, playerIds.length)] || '';
      title = 'Mot Interdit';
      prompt = 'Décris le mot sans prononcer les 3 mots tabous !';
      data = { speakerId, forbidden: card.forbidden };
      secret = { word: card.word, forbidden: card.forbidden, speakerId };
      durationMs = baseMs(30_000);
      break;
    }
    case 'dessin-aveugle': {
      const word = pick(BLIND_DRAW_WORDS);
      title = 'Dessin à l’Aveugle';
      prompt = word;
      subtitle = 'Ton trait est invisible jusqu’à la révélation !';
      data = { word, strokesByPlayer: {} };
      secret = { word };
      durationMs = baseMs(20_000);
      break;
    }
    case 'blind-test': {
      const song = pick(SYNTH_MELODIES);
      title = 'Blind Test Synthé';
      prompt = 'Quel est ce morceau rejoué au synthé ?';
      options = [...song.options].sort(() => Math.random() - 0.5);
      data = { notes: song.notes };
      secret = { answer: song.title };
      durationMs = baseMs(12_000);
      break;
    }
    case 'vrai-intox': {
      const item = pick(TRUE_FALSE_ITEMS);
      title = 'Vrai ou Intox Éclair';
      prompt = item.statement;
      options = ['Vrai', 'Intox'];
      data = {};
      secret = { answer: item.answer ? 'Vrai' : 'Intox', fact: item.fact };
      durationMs = baseMs(7_000);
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
    case 'top5-cache': {
      const t5 = pick(TOP5_ITEMS);
      title = 'Top 5 Caché';
      prompt = t5.prompt;
      subtitle = 'Plus ta réponse est rare (#5), plus elle rapporte !';
      data = {};
      secret = { answers: t5.answers, fact: t5.fact };
      durationMs = baseMs(16_000);
      break;
    }
    case 'estimation-express': {
      const count = 14 + Math.floor(Math.random() * 34);
      const dots = Array.from({ length: count }, () => ({
        x: 6 + Math.random() * 88,
        y: 8 + Math.random() * 84,
        s: 10 + Math.random() * 10,
      }));
      title = 'Estimation Express';
      prompt = 'Combien d’étoiles y a-t-il ?';
      data = { dots, hideAt: now + 5000 };
      secret = { count };
      durationMs = baseMs(14_000);
      break;
    }
    case 'intrus-visuel': {
      const baseGrid = Array.from({ length: 16 }, () => pick(FLASH_SYMBOLS));
      const diffIdx = Math.floor(Math.random() * 16);
      const diffSym = FLASH_SYMBOLS.find((s) => s !== baseGrid[diffIdx]) || '⭐';
      const rightGrid = [...baseGrid];
      rightGrid[diffIdx] = diffSym;
      title = 'L’Intrus Visuel';
      prompt = 'Clique la case différente dans la grille de droite !';
      data = { leftGrid: baseGrid, rightGrid };
      secret = { diffIdx };
      durationMs = baseMs(14_000);
      break;
    }
    case 'encheres-blanches': {
      title = 'Enchères Blanches';
      prompt = 'Mise secrètement entre 0 et 5 points pour remporter la cagnotte !';
      subtitle = 'La plus grosse mise UNIQUE remporte +8 pts.';
      data = { minBid: 0, maxBid: 5, pot: 8 };
      secret = { pot: 8 };
      durationMs = baseMs(12_000);
      break;
    }
    case 'cascade-mots': {
      const letter = pick(CASCADE_LETTERS);
      title = 'Cascade de Mots';
      prompt = `Trouve vite un mot commençant par « ${letter} » !`;
      subtitle = 'Bonus +1 si ton mot fait 7 lettres ou plus.';
      data = { letter };
      secret = { letter };
      durationMs = baseMs(12_000);
      break;
    }
    case 'emoji-film': {
      const ef = pick(EMOJI_FILM_ITEMS);
      title = 'Émoji-Film';
      prompt = ef.emojis;
      category = ef.category;
      options = [...ef.options].sort(() => Math.random() - 0.5);
      data = {};
      secret = { answer: ef.answer };
      durationMs = baseMs(12_000);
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
    case 'bataille-ratios': {
      const r = pick(RATIO_ITEMS);
      title = 'Bataille de Ratios';
      prompt = r.criterion;
      options = [r.aLabel, r.bLabel];
      data = { aLabel: r.aLabel, bLabel: r.bLabel };
      secret = {
        answer: r.winner === 'a' ? r.aLabel : r.bLabel,
        fact: `${r.aLabel} : ${r.aValue} · ${r.bLabel} : ${r.bValue}. ${r.fact}`,
      };
      durationMs = baseMs(10_000);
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
    case 'longueur-onde': {
      const theme = pick(WAVELENGTH_THEMES);
      title = 'Même Longueur d’Onde';
      prompt = theme;
      subtitle = 'Tu marques si au moins un autre joueur écrit le même mot !';
      data = {};
      secret = { theme };
      durationMs = baseMs(14_000);
      break;
    }
    case 'chasse-au-son': {
      const cell = Math.floor(Math.random() * 9);
      const col = cell % 3;
      const row = Math.floor(cell / 3);
      title = 'Chasse au Son';
      prompt = 'Où résonne le bip stéréo sur la grille 3×3 ?';
      subtitle = 'Gauche / Centre / Droite · Aigu (haut) / Grave (bas)';
      data = { pan: col === 0 ? -0.9 : col === 2 ? 0.9 : 0, freq: row === 0 ? 880 : row === 1 ? 520 : 280 };
      secret = { cell };
      durationMs = baseMs(12_000);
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
    case 'sprint-calcul': {
      const problems = Array.from({ length: 12 }, (_, idx) => {
        const a = 3 + Math.floor(Math.random() * (8 + idx * 2));
        const b = 2 + Math.floor(Math.random() * (7 + idx));
        const op = idx % 3 === 0 ? '+' : idx % 3 === 1 ? '-' : '×';
        const ans = op === '+' ? a + b : op === '-' ? a - b : Math.min(a, 12) * Math.min(b, 9);
        const aa = op === '×' ? Math.min(a, 12) : a;
        const bb = op === '×' ? Math.min(b, 9) : b;
        return { q: `${aa} ${op} ${bb}`, a: ans };
      });
      title = 'Sprint de Calcul';
      prompt = 'Enchaîne un maximum de calculs justes en 25 s !';
      data = { problems };
      secret = { problems };
      durationMs = baseMs(25_000);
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
    case 'mot-interdit': {
      const speakerId = String(state.secret.speakerId || '');
      let buzzed = false;
      let found = false;
      for (const ans of state.answers.values()) {
        if (ans === 'buzz') buzzed = true;
        if (ans === 'found') found = true;
      }
      if (!buzzed && found) {
        deltas[speakerId] = 3 * mult;
        perfectIds.push(speakerId);
        state.revealedAnswer = `${state.secret.word} (validé !)`;
      } else {
        state.revealedAnswer = `${state.secret.word}${buzzed ? ' (mot tabou prononcé !)' : ''}`;
      }
      break;
    }
    case 'dessin-aveugle':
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
    case 'blind-test':
    case 'vrai-intox':
    case 'emoji-film':
    case 'bataille-ratios': {
      const answer = String(state.secret.answer || '');
      let firstDone = false;
      for (const id of state.answerOrder) {
        if (state.answers.get(id) === answer) {
          const bonus = !firstDone ? 1 : 0;
          firstDone = true;
          deltas[id] = (3 + bonus) * mult;
          if (bonus) perfectIds.push(id);
        }
      }
      state.revealedAnswer = answer;
      state.fact = state.secret.fact ? String(state.secret.fact) : null;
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
    case 'intrus-visuel': {
      const target = Number(state.secret.diffIdx);
      let firstDone = false;
      for (const id of state.answerOrder) {
        if (Number(state.answers.get(id)) === target) {
          deltas[id] = (!firstDone ? perfectBonus : 3) * mult;
          if (!firstDone) perfectIds.push(id);
          firstDone = true;
        }
      }
      state.revealedAnswer = `Case #${target + 1}`;
      break;
    }
    case 'top5-cache': {
      const list = state.secret.answers as Array<{ label: string; aliases: string[]; rank: number }>;
      for (const [id, raw] of state.answers.entries()) {
        const g = norm(String(raw || ''));
        const hit = list.find((item) => item.aliases.some((a) => g.includes(a) || a.includes(g) && g.length >= 3));
        if (hit) {
          const pts = hit.rank === 1 ? 2 : hit.rank === 2 ? 3 : hit.rank === 3 ? 3 : hit.rank === 4 ? 4 : perfectBonus;
          deltas[id] = pts * mult;
          if (hit.rank >= 4) perfectIds.push(id);
        }
      }
      state.revealedAnswer = list.map((a) => `#${a.rank} ${a.label}`).join(' · ');
      state.fact = String(state.secret.fact || '');
      break;
    }
    case 'estimation-express': {
      const count = Number(state.secret.count);
      for (const [id, raw] of state.answers.entries()) {
        const diff = Math.abs(Number(raw) - count);
        const pts = diff === 0 ? perfectBonus : diff <= 2 ? 4 : diff <= 5 ? 3 : diff <= 9 ? 2 : diff <= 14 ? 1 : 0;
        deltas[id] = pts * mult;
        if (diff === 0) perfectIds.push(id);
      }
      state.revealedAnswer = `${count} étoiles`;
      break;
    }
    case 'encheres-blanches': {
      const counts = new Map<number, number>();
      for (const v of state.answers.values()) {
        const b = Math.max(0, Math.min(5, Math.round(Number(v) || 0)));
        counts.set(b, (counts.get(b) || 0) + 1);
      }
      const uniqueBids = Array.from(counts.entries())
        .filter(([, c]) => c === 1)
        .map(([b]) => b)
        .sort((a, b) => b - a);
      const winningBid = uniqueBids[0];
      if (winningBid !== undefined) {
        for (const [id, v] of state.answers.entries()) {
          const b = Math.max(0, Math.min(5, Math.round(Number(v) || 0)));
          if (b === winningBid) {
            deltas[id] = (8 - b) * mult;
            perfectIds.push(id);
          } else {
            deltas[id] = 0;
          }
        }
        state.revealedAnswer = `Mise gagnante unique : ${winningBid} pt(s)`;
      } else {
        state.revealedAnswer = 'Égalité sur toutes les mises !';
      }
      break;
    }
    case 'cascade-mots': {
      const letter = norm(String(state.secret.letter || 'a'));
      for (const [id, raw] of state.answers.entries()) {
        const w = norm(String(raw || ''));
        if (w.length >= 2 && w.startsWith(letter)) {
          deltas[id] = (w.length >= 7 ? 4 : 3) * mult;
          if (w.length >= 7) perfectIds.push(id);
        }
      }
      state.revealedAnswer = `Mots valides commençant par ${letter.toUpperCase()}`;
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
    case 'longueur-onde': {
      const freq = new Map<string, string[]>();
      for (const [id, raw] of state.answers.entries()) {
        const w = norm(String(raw || ''));
        if (!w) continue;
        const list = freq.get(w) || [];
        list.push(id);
        freq.set(w, list);
      }
      const matches: string[] = [];
      for (const [word, ids] of freq.entries()) {
        if (ids.length >= 2) {
          matches.push(`${word} (${ids.length})`);
          for (const id of ids) {
            deltas[id] = (ids.length * 2) * mult;
            perfectIds.push(id);
          }
        }
      }
      state.revealedAnswer = matches.length ? `Synchros : ${matches.join(', ')}` : 'Aucune réponse commune !';
      break;
    }
    case 'chasse-au-son': {
      const target = Number(state.secret.cell);
      const tr = Math.floor(target / 3);
      const tc = target % 3;
      for (const [id, raw] of state.answers.entries()) {
        const c = Number(raw);
        if (c === target) {
          deltas[id] = perfectBonus * mult;
          perfectIds.push(id);
        } else if (Math.abs(Math.floor(c / 3) - tr) <= 1 && Math.abs((c % 3) - tc) <= 1) {
          deltas[id] = 2 * mult;
        }
      }
      state.revealedAnswer = `Case #${target + 1}`;
      state.data = { ...state.data, targetCell: target };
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
    case 'sprint-calcul': {
      let best = 0;
      for (const [id, raw] of state.answers.entries()) {
        const score = Math.max(0, Math.min(30, Math.round(Number(raw) || 0)));
        if (score > best) best = score;
        deltas[id] = score * mult;
      }
      for (const [id, raw] of state.answers.entries()) {
        if (best > 0 && Number(raw) === best) perfectIds.push(id);
      }
      state.revealedAnswer = best > 0 ? `Meilleur score : ${best} pts` : 'Fin du sprint !';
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
