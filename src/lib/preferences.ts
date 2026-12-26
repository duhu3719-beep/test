import type { SeasonalFx, SoundPack, ThemePreset } from '../shared/types';

export interface PerGameLocalStat {
  played: number;
  wins: number;
  bestScore: number;
  perfects: number;
}

export interface LocalProfileStats {
  xp: number;
  gold: number;
  gamesPlayed: number;
  wins: number;
  perfectHits: number;
  maxStreak: number;
  unlockedAchievements: string[];
  ownedCosmetics: string[];
  equippedCosmetic: string | null;
  seasonHistory: Array<{ date: string; game: string; winner: string; score: number }>;
  seenTips: string[];
  lastRoomCode: string | null;
  themePreset: ThemePreset;
  seasonalFx: SeasonalFx;
  soundPack: SoundPack;
  sfxVolume: number;
  musicVolume: number;
  autoMuteHidden: boolean;
  colorblindMode: boolean;
  oneHandMode: boolean;
  largeTextMode: boolean;
  dyslexiaFont: boolean;
  ttsEnabled: boolean;
  favorites: string[];
  recentGames: string[];
  customPlaylist: string[];
  perGameStats: Record<string, PerGameLocalStat>;
  lastSeenAchievementCount: number;
  lastRulesGameId: string | null;
  tvZoom: number;
}

const KEY = 'jeux1theodore_prefs_v2';

const DEFAULT_PREFS: LocalProfileStats = {
  xp: 0,
  gold: 200,
  gamesPlayed: 0,
  wins: 0,
  perfectHits: 0,
  maxStreak: 0,
  unlockedAchievements: [],
  ownedCosmetics: [],
  equippedCosmetic: null,
  seasonHistory: [],
  seenTips: [],
  lastRoomCode: null,
  themePreset: 'arcade',
  seasonalFx: 'none',
  soundPack: 'classic',
  sfxVolume: 0.85,
  musicVolume: 0.38,
  autoMuteHidden: true,
  colorblindMode: false,
  oneHandMode: false,
  largeTextMode: false,
  dyslexiaFont: false,
  ttsEnabled: false,
  favorites: [],
  recentGames: [],
  customPlaylist: [],
  perGameStats: {},
  lastSeenAchievementCount: 0,
  lastRulesGameId: null,
  tvZoom: 1,
};

export function loadPrefs(): LocalProfileStats {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      favorites: Array.isArray(parsed?.favorites) ? parsed.favorites : [],
      recentGames: Array.isArray(parsed?.recentGames) ? parsed.recentGames : [],
      customPlaylist: Array.isArray(parsed?.customPlaylist) ? parsed.customPlaylist : [],
      perGameStats: parsed?.perGameStats && typeof parsed.perGameStats === 'object' ? parsed.perGameStats : {},
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(patch: Partial<LocalProfileStats>): LocalProfileStats {
  const next = { ...loadPrefs(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  applyVisualPrefs(next);
  return next;
}

export function resetAllPrefs(): LocalProfileStats {
  const next = { ...DEFAULT_PREFS };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  applyVisualPrefs(next);
  return next;
}

export function applyVisualPrefs(p: LocalProfileStats = loadPrefs()): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = p.themePreset;
  root.classList.toggle('colorblind-mode', p.colorblindMode);
  root.classList.toggle('one-hand-mode', p.oneHandMode);
  root.classList.toggle('large-text-mode', p.largeTextMode);
  root.classList.toggle('dyslexia-mode', p.dyslexiaFont);
}

export function toggleFavoriteGame(gameId: string): string[] {
  const p = loadPrefs();
  const exists = p.favorites.includes(gameId);
  const favorites = exists ? p.favorites.filter((id) => id !== gameId) : [gameId, ...p.favorites].slice(0, 20);
  savePrefs({ favorites });
  return favorites;
}

export function recordRecentGame(gameId: string): string[] {
  const p = loadPrefs();
  const recentGames = [gameId, ...p.recentGames.filter((id) => id !== gameId)].slice(0, 8);
  savePrefs({ recentGames });
  return recentGames;
}

export function unlockAchievement(id: string): boolean {
  const p = loadPrefs();
  if (p.unlockedAchievements.includes(id)) return false;
  savePrefs({
    unlockedAchievements: [...p.unlockedAchievements, id],
    xp: p.xp + 50,
    gold: p.gold + 40,
  });
  return true;
}

export function markAchievementsSeen(): void {
  const p = loadPrefs();
  if (p.lastSeenAchievementCount !== p.unlockedAchievements.length) {
    savePrefs({ lastSeenAchievementCount: p.unlockedAchievements.length });
  }
}

export function getPlayerLevel(xp: number): { level: number; label: string; progressPct: number } {
  const level = Math.floor(xp / 200) + 1;
  const progressPct = Math.round(((xp % 200) / 200) * 100);
  const label =
    level >= 15
      ? 'Légende du salon'
      : level >= 8
        ? 'Champion de soirée'
        : level >= 4
          ? 'Habitué'
          : 'Débutant';
  return { level, label, progressPct };
}

export function recordGameMatch(
  game: string,
  winner: string,
  score: number,
  won: boolean,
  perfects: number,
  gameId?: string,
): void {
  const p = loadPrefs();
  const nextHistory = [
    { date: new Date().toLocaleDateString('fr-FR'), game, winner, score },
    ...p.seasonHistory,
  ].slice(0, 20);
  const nextGames = p.gamesPlayed + 1;
  const nextWins = p.wins + (won ? 1 : 0);
  const nextPerfects = p.perfectHits + perfects;
  const nextGold = p.gold + Math.max(20, score * 10);
  const nextXp = p.xp + (won ? 80 : 35) + perfects * 20;

  const perGameStats = { ...p.perGameStats };
  if (gameId) {
    const prev = perGameStats[gameId] || { played: 0, wins: 0, bestScore: 0, perfects: 0 };
    perGameStats[gameId] = {
      played: prev.played + 1,
      wins: prev.wins + (won ? 1 : 0),
      bestScore: Math.max(prev.bestScore, score),
      perfects: prev.perfects + perfects,
    };
  }

  savePrefs({
    gamesPlayed: nextGames,
    wins: nextWins,
    perfectHits: nextPerfects,
    gold: nextGold,
    xp: nextXp,
    seasonHistory: nextHistory,
    perGameStats,
  });
  if (nextGames >= 1) unlockAchievement('games_1');
  if (nextGames >= 5) unlockAchievement('games_5');
  if (nextGames >= 15) unlockAchievement('games_15');
  if (won) unlockAchievement('first_win');
  if (nextPerfects >= 1) unlockAchievement('perfect_1');
  if (nextPerfects >= 3) unlockAchievement('perfect_3');
  if (nextPerfects >= 10) unlockAchievement('perfect_10');
  if (nextGold >= 500) unlockAchievement('gold_500');
  if (nextGold >= 1500) unlockAchievement('gold_1500');
}

export function markTipSeen(tipId: string): void {
  const p = loadPrefs();
  if (p.seenTips.includes(tipId)) return;
  savePrefs({ seenTips: [...p.seenTips, tipId] });
}

export function purchaseCosmetic(id: string, cost: number): { ok: boolean; error?: string } {
  const p = loadPrefs();
  if (p.ownedCosmetics.includes(id)) {
    savePrefs({ equippedCosmetic: id });
    return { ok: true };
  }
  if (p.gold < cost) return { ok: false, error: 'Or insuffisant.' };
  const owned = [...p.ownedCosmetics, id];
  savePrefs({
    gold: p.gold - cost,
    ownedCosmetics: owned,
    equippedCosmetic: id,
  });
  unlockAchievement('shop_1');
  if (owned.length >= 3) unlockAchievement('shop_3');
  return { ok: true };
}

// Initialize immediately on load
applyVisualPrefs();
