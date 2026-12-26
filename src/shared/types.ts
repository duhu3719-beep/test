export type GameId =
  | 'faux-artiste'
  | 'spectre'
  | 'mega-bourse'
  | 'qui-de-nous'
  | 'la-question'
  | 'telephone-arabe'
  | 'choc-des-mots'
  | 'thermo-quiz'
  | 'juste-prix'
  | 'loup-garou'
  | 'duel-reflexes'
  | 'memoire-flash'
  | 'tu-preferes'
  | 'pictionary-relais'
  | 'code-secret'
  | 'juste-poids';

export type ArcadeGameId =
  | 'duel-reflexes'
  | 'memoire-flash'
  | 'tu-preferes'
  | 'pictionary-relais'
  | 'code-secret'
  | 'juste-poids';

export type RoomStatus = 'lobby' | 'playing' | 'game_over';

export type AvatarFrame = 'none' | 'gold' | 'neon' | 'fire' | 'rainbow' | 'ice' | 'emerald' | 'cosmos';
export type PhotoFilter = 'none' | 'bw' | 'vintage' | 'neon' | 'pop' | 'pixel';
export type ContentPack =
  | 'all'
  | 'family'
  | 'party'
  | 'culture'
  | 'nostalgie2000'
  | 'absurd'
  | 'culture_locale'
  | 'kids';
export type TeamId = 'red' | 'blue' | 'green' | null;
export type ThemePreset = 'arcade' | 'neon' | 'chalk' | 'aurora' | 'sunset';
export type SeasonalFx = 'none' | 'snow' | 'summer' | 'spooky';
export type SoundPack = 'classic' | 'cartoon';
export type PlaylistId = 'apero15' | 'chill45' | 'tournoi60';
export type CarteRegion = 'world' | 'europe' | 'france' | 'japan';

export interface CustomQuizItem {
  id: string;
  gameId: 'thermo-quiz' | 'juste-prix';
  prompt: string;
  answer: string | number;
  hint?: string;
  photoDataUrl?: string;
  lat?: number;
  lng?: number;
}

export interface AudiencePollPublicState {
  active: boolean;
  options: GameId[];
  votesByVoter: Record<string, GameId>;
  endsAt: number;
}

export interface PauseBreakState {
  active: boolean;
  endsAt: number;
  label: string;
}

export interface MvpVoteState {
  active: boolean;
  votesByVoter: Record<string, string>;
  winnerId: string | null;
  endsAt: number;
}

export interface RoomRecordEvent {
  id: string;
  playerName: string;
  label: string;
  value: string;
  createdAt: number;
}

export interface TournamentAward {
  playerId: string;
  title: string;
  emoji: string;
  description: string;
}

export interface TournamentPublicState {
  active: boolean;
  totalStages: number;
  currentStage: number; // 1-indexed
  stageGameIds: GameId[];
  completed: boolean;
  awards: TournamentAward[];
}

export interface ReactionEvent {
  id: string;
  emoji: string;
  playerId: string;
  playerName: string;
  playerColor: string;
  x: number; // 8..92 viewport percentage
  isCombo?: boolean;
  comboCount?: number;
}

export interface PlayerSessionStats {
  roundsWon: number;
  currentStreak: number;
  maxStreak: number;
  perfectHits: number;
  gamesPlayed: number;
  bestComeback: number;
  totalPointsEarned: number;
}

export interface SouvenirItem {
  id: string;
  kind: 'story' | 'winner' | 'perfect' | 'drawing';
  gameId: GameId;
  title: string;
  subtitle: string;
  body?: string;
  playerName?: string;
  playerColor?: string;
  strokes?: DrawingStroke[];
  createdAt: number;
}

export interface ChatBubbleEvent {
  id: string;
  playerId: string;
  playerName: string;
  text: string;
  sentAt: number;
}

export interface PlayerPublic {
  id: string;
  name: string;
  avatar: string;
  photoUrl?: string;
  avatarFrame?: AvatarFrame;
  photoFilter?: PhotoFilter;
  isLeader?: boolean;
  color: string;
  score: number;
  gold: number;
  isHost: boolean;
  connected: boolean;
  isBot?: boolean;
  team?: TeamId;
  stats?: PlayerSessionStats;
}

export interface CustomFauxWord {
  id: string;
  theme: string;
  word: string;
  addedBy: string;
}

export interface CustomSpectreScale {
  id: string;
  left: string;
  right: string;
  addedBy: string;
}

export interface RoomSettings {
  selectedGame: GameId;
  contentPack: ContentPack;
  // Roulette / Mode Aléatoire
  rouletteExcludedGames: GameId[];
  rouletteAutoNext: boolean;
  // Le Faux Artiste
  fauxRounds: number;
  fauxTurnSeconds: number;
  fauxCustomWords: CustomFauxWord[];
  // Le Spectre
  spectreRounds: number;
  spectreGuessSeconds: number;
  spectreCustomScales: CustomSpectreScale[];
  // Méga Bourse
  bourseRounds: number;
  bourseBuildSeconds: number;
  bourseUseTheme: boolean;
  bourseCustomThemes: string[];
  // Qui de nous ?
  quiRounds: number;
  quiVoteSeconds: number;
  quiAllowSelfVote: boolean;
  quiCustomPrompts: string[];
  // Loup-Garou
  loupNightSeconds: number;
  loupDaySeconds: number;
  loupRevealRoleOnDeath: boolean;
  loupEnabledRoles: LoupOptionalRole[];
  // La Question (Vérité ou Gage)
  questionRounds: number;
  questionWriteSeconds: number; // 0 = sans chrono
  questionTurnSeconds: number; // 0 = sans chrono
  // Téléphone Cassé (L'Histoire sans fin)
  arabeTurns: number;
  arabeWriteSeconds: number; // 0 = sans chrono
  arabeSnippetWords: number;
  arabeUseStarter: boolean;
  // Rythme & options globales
  autoNextRound: boolean;
  speedrun: boolean;
  teamMode: boolean;
  doubleFinalRound: boolean;
  // Choc des Mots
  chocRounds: number;
  chocWriteSeconds: number;
  chocRateSeconds: number;
  chocPenalizeDuplicates: boolean;
  chocCustomWords: string[];
  // 5 nouveaux jeux
  thermoRounds: number;
  prixRounds: number;
  carteRounds: number;
  // Packs multiples, personnalisation & règles globales (#21–#125)
  contentPacks: ContentPack[];
  partyTitle: string;
  themePreset: ThemePreset;
  seasonalFx: SeasonalFx;
  soundPack: SoundPack;
  teamCount: 2 | 3;
  noTimer: boolean;
  autoNextSeconds: number;
  perfectPoints: number;
  finalMultiplier: 1 | 2 | 3;
  handicapMode: boolean;
  firstArrivalBonus: boolean;
  strictFamilyFilter: boolean;
  zeroDuplicates: boolean;
  presenterMode: boolean;
  ttsEnabled: boolean;
  colorblindMode: boolean;
  activePlaylist: PlaylistId | null;
  customQuizzes: CustomQuizItem[];
  // Twists (#21–#35)
  thermoSpatial: boolean;
  thermoDual: boolean;
  prixInflation: boolean;
  prixBasket: boolean;
  carteRegion: CarteRegion;
  carteProgressiveHints: boolean;
  fauxTwoTraitors: boolean;
  spectreCoop: boolean;
  arabeDrawMode: boolean;
  chocDuelMode: boolean;
  arcadeRounds: number;
}

export interface RoulettePublicState {
  eligibleGameIds: GameId[];
  chosenGameId: GameId;
  startedAt: number;
  endsAt: number;
}

export interface StrokePoint {
  x: number; // Normalized 0..1
  y: number; // Normalized 0..1
}

export interface DrawingStroke {
  id: string;
  playerId: string;
  color: string;
  points: StrokePoint[];
  round: number;
  turnNumber: number;
}

// ---------- GAME 1: LE FAUX ARTISTE ----------
export type FauxPhase = 'role_reveal' | 'drawing' | 'voting' | 'guess' | 'round_result';

export interface FauxArtistePublicState {
  gameId: 'faux-artiste';
  phase: FauxPhase;
  round: number;
  totalRounds: number;
  theme: string;
  secretWord: string | null;
  isImpostor: boolean;
  turnOrder: string[];
  activePlayerId: string | null;
  currentPass: number;
  totalPasses: number;
  strokes: DrawingStroke[];
  votedIds: string[];
  hasVoted: boolean;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
  revealedImpostorId: string | null;
  mostVotedIds: string[];
  voteCounts: Record<string, number> | null;
  votesByVoter: Record<string, string> | null;
  impostorCaught: boolean | null;
  impostorGuess: string | null;
  impostorGuessCorrect: boolean | null;
  revealedWord: string | null;
  roundDeltas: Record<string, number> | null;
  winnerSide: 'artists' | 'impostor' | null;
}

// ---------- GAME 2: LE SPECTRE ----------
export type SpectrePhase = 'clue' | 'guessing' | 'round_result';

export interface SpectreScale {
  left: string;
  right: string;
}

export interface SpectrePublicState {
  gameId: 'spectre';
  phase: SpectrePhase;
  round: number;
  totalRounds: number;
  voyantId: string;
  scale: SpectreScale;
  target: number | null;
  clue: string;
  clueMode: 'text' | 'oral' | null;
  submittedIds: string[];
  myGuess: number | null;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
  guesses: Record<string, number> | null;
  roundDeltas: Record<string, number> | null;
}

// ---------- GAME 3: MÉGA BOURSE ----------
export type BoursePhase = 'building' | 'voting' | 'round_result';

export type BourseRating = 'cool' | 'meh' | 'nul';

export type BourseItemKind = 'text' | 'image' | 'sticker';

export interface BourseItem {
  id: string;
  kind: BourseItemKind;
  text: string;
  tag: string;
  imageUrl?: string;
  stickerEmoji?: string;
  stickerBg?: string;
}

export interface BoursePouchDraft {
  title: string;
  items: BourseItem[];
  locked: boolean;
}

export interface AnonymousPouch {
  aliasId: string;
  label: string;
  title: string;
  items: BourseItem[];
  isMine: boolean;
  ownerId: string | null;
  coolCount: number | null;
  mehCount: number | null;
  nulCount: number | null;
  voteCount: number | null;
  isWinner: boolean;
  goldEarned: number | null;
  pointsEarned: number | null;
}

export interface MegaBoursePublicState {
  gameId: 'mega-bourse';
  phase: BoursePhase;
  round: number;
  totalRounds: number;
  theme: string | null;
  lockedIds: string[];
  myDraft: BoursePouchDraft;
  pouches: AnonymousPouch[];
  spotlightIndex: number;
  currentRatingsCount: number;
  currentEligibleVoters: number;
  myCurrentRating: BourseRating | null;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
  roundDeltas: Record<string, number> | null;
  goldDeltas: Record<string, number> | null;
}

// ---------- GAME 4: QUI DE NOUS ? ----------
export type QuiPhase = 'choosing' | 'voting' | 'round_result';

export interface QuiDeNousPublicState {
  gameId: 'qui-de-nous';
  phase: QuiPhase;
  round: number;
  totalRounds: number;
  chooserId: string;
  prompt: string;
  allowSelfVote: boolean;
  votedIds: string[];
  myVoteTargetId: string | null;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
  voteCounts: Record<string, number> | null;
  votesByVoter: Record<string, string> | null;
  winnerIds: string[];
  roundDeltas: Record<string, number> | null;
}

// ---------- GAME 5: LA QUESTION (VÉRITÉ OU GAGE) ----------
export type QuestionPhase = 'writing' | 'answering' | 'validating' | 'round_result';

export interface LaQuestionPublicState {
  gameId: 'la-question';
  phase: QuestionPhase;
  round: number;
  totalRounds: number;
  turnIndex: number;
  totalTurns: number;
  // During writing: who I must write a question for
  myTargetId: string | null;
  mySubmittedQuestion: string | null;
  writtenIds: string[];
  // Active spotlight pair during answering / validating
  activeAskerId: string | null;
  activeTargetId: string | null;
  activeQuestion: string | null;
  activeChoice: 'answer_text' | 'answer_oral' | 'dare' | null;
  activeAnswerText: string | null;
  activeDareText: string | null;
  // Group validation
  validations: Record<string, boolean>; // voterId -> accepted
  myValidation: boolean | null;
  lastOutcomeAccepted: boolean | null;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
  roundDeltas: Record<string, number> | null;
}

// ---------- GAME 6: TÉLÉPHONE CASSÉ (HISTOIRE SANS FIN) ----------
export type ArabePhase = 'writing' | 'reveal' | 'voting' | 'round_result';

export interface StorySegmentPublic {
  turn: number;
  authorId: string;
  text: string;
}

export interface RevealedStoryPublic {
  storyId: string;
  label: string;
  starter: string | null;
  segments: StorySegmentPublic[];
  voteCount: number | null;
  isWinner: boolean;
}

export interface TelephoneArabePublicState {
  gameId: 'telephone-arabe';
  phase: ArabePhase;
  turn: number; // 1 .. totalTurns
  totalTurns: number;
  // Only shown to the active writer! Tail snippet strictly stripped server-side
  myPromptStarter: string | null;
  myPreviousSnippet: string | null;
  mySubmitted: boolean;
  submittedIds: string[];
  // Reveal / voting
  stories: RevealedStoryPublic[];
  revealStoryIndex: number;
  revealSegmentCursor: number; // How many segments of current story are visible
  votedIds: string[];
  myVoteStoryId: string | null;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
  roundDeltas: Record<string, number> | null;
}

// ---------- GAME 7: CHOC DES MOTS ----------
export type ChocPhase = 'submitting' | 'rating' | 'round_result';
export type ChocRating = 'nul' | 'ok' | 'cool';

export interface ChocEntryPublic {
  entryId: string;
  word: string;
  isMine: boolean;
  isDuplicate: boolean;
  // Populated on round_result
  authorId: string | null;
  points: number | null;
  nulCount: number | null;
  okCount: number | null;
  coolCount: number | null;
  isWinner: boolean;
}

export interface ChocDesMotsPublicState {
  gameId: 'choc-des-mots';
  phase: ChocPhase;
  round: number;
  totalRounds: number;
  promptWord: string;
  penalizeDuplicates: boolean;
  submittedIds: string[];
  mySubmittedWord: string | null;
  // Rating 1 by 1
  currentIndex: number;
  totalEntries: number;
  currentEntry: ChocEntryPublic | null;
  myCurrentRating: ChocRating | null;
  currentRatedCount: number;
  // Results
  entries: ChocEntryPublic[];
  roundDeltas: Record<string, number> | null;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
}

// ---------- GAME 8: THERMO-QUIZ ----------
export type ThermoPhase = 'guessing' | 'round_result';

export interface ThermoQuizPublicState {
  gameId: 'thermo-quiz';
  phase: ThermoPhase;
  round: number;
  totalRounds: number;
  prompt: string;
  sceneKey: string;
  hint: string;
  minTemp: number; // -10
  maxTemp: number; // 300
  submittedIds: string[];
  myGuess: number | null;
  targetTemp: number | null; // revealed in round_result
  fact: string | null;
  guesses: Record<string, number> | null;
  roundDeltas: Record<string, number> | null;
  perfectIds: string[];
  isDoubleRound: boolean;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
}

// ---------- GAME 9: JUSTE PRIX EXPRESS ----------
export type PrixPhase = 'guessing' | 'round_result';

export interface JustePrixPublicState {
  gameId: 'juste-prix';
  phase: PrixPhase;
  round: number;
  totalRounds: number;
  itemName: string;
  sceneKey: string;
  category: string;
  minPrice: number;
  maxPrice: number;
  submittedIds: string[];
  myGuess: number | null;
  targetPrice: number | null;
  fact: string | null;
  guesses: Record<string, number> | null;
  roundDeltas: Record<string, number> | null;
  perfectIds: string[];
  isDoubleRound: boolean;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
}

// ---------- GAME 10: LOUP-GAROU ----------
export type LoupRole =
  | 'loup'
  | 'loup_blanc'
  | 'voyante'
  | 'sorciere'
  | 'garde'
  | 'chasseur'
  | 'cupidon'
  | 'corbeau'
  | 'ancien'
  | 'idiot'
  | 'villageois';

export type LoupOptionalRole = Exclude<LoupRole, 'loup' | 'villageois'>;

export type LoupCamp = 'village' | 'loups' | 'amoureux' | 'loup_blanc';

export type LoupPhase =
  | 'role_reveal'
  | 'night'
  | 'night_witch'
  | 'dawn'
  | 'hunter_shot'
  | 'day_vote'
  | 'day_result'
  | 'round_result';

export interface LoupPlayerStatus {
  id: string;
  alive: boolean;
  revealedRole: LoupRole | null; // only populated on death (if reveal on death) or round_result or idiot revealed
  isIdiotRevealed: boolean;
  isCursed: boolean; // corbeau +2 votes for current day
  deathCause: string | null;
}

export interface LoupEventLog {
  id: string;
  day: number;
  kind: 'death' | 'save' | 'idiot' | 'hunter' | 'lover' | 'cursed' | 'no_death' | 'info';
  text: string;
}

export interface LoupGarouPublicState {
  gameId: 'loup-garou';
  phase: LoupPhase;
  round: number; // 1 (used by shared room shell)
  totalRounds: number; // 1
  day: number; // 1, 2, 3...
  revealRoleOnDeath: boolean;
  enabledRoles: LoupOptionalRole[];
  roleCounts: Record<LoupRole, number>;
  players: LoupPlayerStatus[];
  events: LoupEventLog[]; // public announcements only
  lastDawnSummary: string[];
  // Private to viewer (stripped strictly server-side)
  myRole: LoupRole | null;
  myAlive: boolean;
  myCanVoteDay: boolean; // false if dead or revealed idiot
  myFellowWolves: string[]; // other wolf ids (only for wolves)
  myWolfVotes: Record<string, string>; // wolfId -> targetId (only for wolves during night)
  myLoverId: string | null; // only if Cupid linked viewer
  myActionDone: boolean;
  myInspections: Array<{ targetId: string; role: LoupRole; day: number }>; // voyante only
  myLastProtectedId: string | null; // garde only (cannot repeat)
  myWitchLifeAvailable: boolean; // sorcière only
  myWitchDeathAvailable: boolean; // sorcière only
  myWitchVictimId: string | null; // sorcière only during night_witch
  myWitchDecision: { save: boolean; poisonId: string | null } | null;
  // Day voting (public tallies)
  dayVotes: Record<string, string>; // voterId -> targetId | 'skip'
  dayVoteCounts: Record<string, number>; // targetId | 'skip' -> count (includes corbeau +2)
  myDayVote: string | null;
  cursedPlayerId: string | null;
  hunterId: string | null; // active shooter during hunter_shot
  // Public night progress counter (anonymous)
  nightReadyCount: number;
  nightTotalActors: number;
  // End of game
  winnerCamp: LoupCamp | null;
  winnerIds: string[];
  roundDeltas: Record<string, number> | null;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
}

export interface ArcadeGamePublicState {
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
  submittedIds: string[];
  myAnswer: unknown;
  revealedAnswer: string | null;
  fact: string | null;
  roundDeltas: Record<string, number> | null;
  perfectIds: string[];
  isDoubleRound: boolean;
  phaseEndsAt: number | null;
  phaseDurationMs: number;
}

export type ActiveGamePublicState =
  | FauxArtistePublicState
  | SpectrePublicState
  | MegaBoursePublicState
  | QuiDeNousPublicState
  | LaQuestionPublicState
  | TelephoneArabePublicState
  | ChocDesMotsPublicState
  | ThermoQuizPublicState
  | JustePrixPublicState
  | LoupGarouPublicState
  | ArcadeGamePublicState;

export interface CountdownPublicState {
  gameId: GameId;
  startedAt: number;
  endsAt: number;
  durationMs: number;
}

export interface RoomPublicState {
  code: string;
  status: RoomStatus;
  hostId: string;
  myPlayerId: string;
  isSpectator?: boolean;
  players: PlayerPublic[];
  settings: RoomSettings;
  roulette: RoulettePublicState | null;
  countdown: CountdownPublicState | null;
  tournament: TournamentPublicState | null;
  activeGame: ActiveGamePublicState | null;
  lastGameId: GameId | null;
  skipVoterIds: string[];
  souvenirs: SouvenirItem[];
  audiencePoll: AudiencePollPublicState | null;
  pauseBreak: PauseBreakState | null;
  mvpVote: MvpVoteState | null;
  roomRecords: RoomRecordEvent[];
  bets: Record<string, string>; // bettorId -> targetPlayerId
  rivals: Record<string, string>; // playerId -> rivalId
  bannedPlayerIds: string[];
  serverTime: number;
}

export interface AckResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

export interface CreateJoinResponse {
  roomCode: string;
  playerId: string;
  playerToken: string;
  state: RoomPublicState;
}
