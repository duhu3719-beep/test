import type { AvatarFrame, ContentPack, GameId, PhotoFilter, RoomSettings } from './types.ts';
import { ARCADE_GAME_CATALOG, EXTRA_CONTENT_PACKS } from './arcadeConstants.ts';

export const CONTENT_PACKS: ReadonlyArray<{
  id: ContentPack;
  label: string;
  emoji: string;
  description: string;
}> = [
  { id: 'all', label: 'Tout', emoji: '🎲', description: 'Le mix complet de tout le jeu' },
  { id: 'family', label: 'Tout public', emoji: '👨‍👩‍👧', description: 'Accessible à tous' },
  { id: 'party', label: 'Soirée potes', emoji: '🥳', description: 'Ambiance potes & anecdotes' },
  { id: 'culture', label: 'Culture G', emoji: '🧠', description: 'Faits insolites & savoirs' },
  { id: 'nostalgie2000', label: 'Nostalgie 2000s', emoji: '📼', description: 'Rétro, gadgets & mèmes' },
  { id: 'absurd', label: 'Absurde', emoji: '🤪', description: 'Complètement barré et décalé' },
  ...EXTRA_CONTENT_PACKS,
];

export const REACTION_EMOJIS = ['😂', '🔥', '😱', '🤡', '👏', '❤️'] as const;

export const QUICK_CHAT_CHIPS = [
  'Prêt !',
  'Vite !',
  'Attends 2s',
  'Haha 😂',
  'Allez !',
] as const;

export const AVATAR_FRAMES: ReadonlyArray<{
  id: AvatarFrame;
  label: string;
  ringClass: string;
  swatch: string;
}> = [
  { id: 'none', label: 'Simple', ringClass: '', swatch: '#2C3354' },
  { id: 'gold', label: 'Or', ringClass: 'avatar-frame-gold', swatch: 'linear-gradient(135deg,#FDE047,#F59E0B,#FFFBEB,#D97706)' },
  { id: 'neon', label: 'Néon', ringClass: 'avatar-frame-neon', swatch: 'linear-gradient(135deg,#38BDF8,#E879F9,#22D3EE)' },
  { id: 'fire', label: 'Flamme', ringClass: 'avatar-frame-fire', swatch: 'linear-gradient(135deg,#FDE047,#F97316,#EF4444)' },
  { id: 'rainbow', label: 'Prisme', ringClass: 'avatar-frame-rainbow', swatch: 'conic-gradient(#FF6B57,#F5B841,#34D399,#38BDF8,#A78BFA,#FB7185,#FF6B57)' },
  { id: 'ice', label: 'Glace', ringClass: 'avatar-frame-ice', swatch: 'linear-gradient(135deg,#E0F2FE,#38BDF8,#A5F3FC,#0EA5E9)' },
  { id: 'emerald', label: 'Émeraude', ringClass: 'avatar-frame-emerald', swatch: 'linear-gradient(135deg,#10B981,#34D399,#A7F3D0)' },
  { id: 'cosmos', label: 'Cosmos', ringClass: 'avatar-frame-cosmos', swatch: 'linear-gradient(135deg,#6366F1,#EC4899,#38BDF8)' },
];

export const PHOTO_FILTERS: ReadonlyArray<{
  id: PhotoFilter;
  label: string;
  css: string;
}> = [
  { id: 'none', label: 'Normal', css: '' },
  { id: 'bw', label: 'N&B', css: 'grayscale(1) contrast(1.22)' },
  { id: 'vintage', label: 'Rétro', css: 'sepia(0.55) contrast(1.06) brightness(1.04)' },
  { id: 'neon', label: 'Néon', css: 'contrast(1.28) saturate(1.95) hue-rotate(255deg)' },
  { id: 'pop', label: 'Pop', css: 'saturate(2.25) contrast(1.16)' },
  { id: 'pixel', label: 'Pixel', css: '' },
];

export const PLAYER_COLORS = [
  { id: 'coral', hex: '#FF6B57', label: 'Corail' },
  { id: 'mint', hex: '#34D399', label: 'Menthe' },
  { id: 'amber', hex: '#F5B841', label: 'Ambre' },
  { id: 'sky', hex: '#38BDF8', label: 'Azuré' },
  { id: 'violet', hex: '#A78BFA', label: 'Lilas' },
  { id: 'rose', hex: '#FB7185', label: 'Framboise' },
  { id: 'lime', hex: '#A3E635', label: 'Citron' },
  { id: 'orange', hex: '#FB923C', label: 'Mandarine' },
  { id: 'teal', hex: '#2DD4BF', label: 'Lagon' },
  { id: 'indigo', hex: '#818CF8', label: 'Indigo' },
  { id: 'fuchsia', hex: '#E879F9', label: 'Orchidée' },
  { id: 'gold', hex: '#FACC15', label: 'Safran' },
] as const;

export const PLAYER_AVATARS = [
  '🦊', '🐸', '🐙', '🦁', '🐼', '🐧',
  '🦄', '🐨', '🦉', '🦖', '🐝', '🦩',
  '🐯', '🐳', '🦀', '🐵', '🐶', '🐱',
  '🦝', '🦔', '🦜', '🐢', '🦈', '🦚',
] as const;

export const ROULETTE_COVER_IMAGE = '/src/assets/images/game_mode_aleatoire_1798102726783.jpg';

export interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  players: string;
  minPlayers: number;
  maxPlayers: number;
  duration: string;
  accent: string;
  coverImage: string;
  coverClass?: string;
  rules: string[];
  scoring: string[];
}

export const GAME_CATALOG: GameMeta[] = [
  {
    id: 'faux-artiste',
    title: 'Le Faux Artiste',
    subtitle: 'Un mot secret, un imposteur, un seul trait continu par tour.',
    players: '3 à 10 joueurs',
    minPlayers: 3,
    maxPlayers: 10,
    duration: '8 min',
    accent: '#FF6B57',
    coverImage: '/src/assets/images/game_faux_artiste_1798057698441.jpg',
    rules: [
      'Tous les joueurs reçoivent le même thème et le même mot secret, sauf le Faux Artiste qui ne voit que le thème.',
      'Chacun son tour (2 tours de table), tracez exactement un seul trait continu sur le tableau blanc commun dans votre couleur.',
      'Dès que vous relevez le doigt ou la souris (ou à la fin du chrono), votre trait est verrouillé et la main passe au joueur suivant.',
      'Après les 2 tours, votez secrètement contre celui qui semble improviser (impossible de voter pour soi-même).',
      'Si le Faux Artiste est démasqué, il dispose de 12 secondes pour deviner le mot secret et voler la manche.',
    ],
    scoring: [
      '+2 points pour chaque artiste si le Faux Artiste est attrapé et échoue à deviner le mot.',
      '+3 points pour le Faux Artiste s’il survit au vote ou trouve le mot secret.',
    ],
  },
  {
    id: 'spectre',
    title: 'Le Spectre (1 à 10)',
    subtitle: 'Lisez dans les pensées du Voyant entre deux extrêmes absurdes.',
    players: '2 à 12 joueurs',
    minPlayers: 2,
    maxPlayers: 12,
    duration: '10 min',
    accent: '#F5B841',
    coverImage: '/src/assets/images/game_spectre_1798057697440.jpg',
    rules: [
      'À chaque manche, un joueur devient le Voyant et découvre secrètement une valeur cible entre 1 et 10 sur une échelle d’extrêmes.',
      'Le Voyant donne un indice court (par écrit dans le jeu ou à l’oral) pour situer cette valeur.',
      'Simultanément, tous les autres joueurs placent leur curseur entre 1 et 10 puis valident leur estimation.',
      'La jauge révèle ensuite la cible réelle et la position de chaque joueur.',
    ],
    scoring: [
      'Valeur exacte (0 d’écart) : +3 points.',
      'À ±1 de la cible : +2 points.',
      'À ±2 de la cible : +1 point.',
      'Le Voyant marque +1 point par joueur situé à ±1 ou moins de la cible.',
    ],
  },
  {
    id: 'mega-bourse',
    title: 'Méga Bourse',
    subtitle: 'Propose une phrase ou une image, puis note chaque création : Cool, Meh ou Nul !',
    players: '2 à 12 joueurs',
    minPlayers: 2,
    maxPlayers: 12,
    duration: '6 min',
    accent: '#34D399',
    coverImage: '/src/assets/images/game_mega_bourse_1798057698367.jpg',
    rules: [
      'Chacun dépose une seule proposition : soit une phrase, soit une image (importée ou via lien).',
      'Les propositions passent ensuite une par une au centre, de façon anonyme.',
      'Vous avez 15 secondes pour voter sur chaque création : Cool, Meh ou Nul (impossible de voter pour la sienne).',
      'Les auteurs et les votes restent cachés jusqu’au classement final de la manche.',
    ],
    scoring: [
      'Cool : +2 points · Meh : +1 point · Nul : 0 point.',
      'Le joueur avec le plus de points (et de Cool en cas d’égalité) remporte la manche !',
    ],
  },
  {
    id: 'qui-de-nous',
    title: 'Qui de nous ?',
    subtitle: 'À tour de rôle, un joueur choisit le thème et tout le monde vote en secret !',
    players: '2 à 12 joueurs',
    minPlayers: 2,
    maxPlayers: 12,
    duration: '6 min',
    accent: '#38BDF8',
    coverImage: '/src/assets/images/game_qui_de_nous_1798064181114.jpg',
    rules: [
      'À chaque manche, un joueur différent choisit et écrit librement le thème « Qui de nous… » (ou pioche une idée aléatoire).',
      'Avant la fin du chronomètre, tout le monde vote secrètement pour le joueur qui correspond le mieux au thème.',
      'Selon les paramètres de l’hôte, vous pouvez même voter pour vous-même si vous assumez !',
      'Une fois tous les votes reçus, les résultats sont dévoilés et le joueur le plus voté remporte la manche.',
    ],
    scoring: [
      '+2 points pour le joueur (ou les ex æquo) ayant reçu le plus de votes.',
      '+1 point bonus pour chaque joueur ayant voté pour un gagnant de la manche.',
    ],
  },
  {
    id: 'la-question',
    title: 'La Question',
    subtitle: 'Vérité ou gage : pioche un joueur, pose ta question, assume ou relève le défi.',
    players: '2 à 12 joueurs',
    minPlayers: 2,
    maxPlayers: 12,
    duration: '10 min',
    accent: '#FB7185',
    coverImage: '/src/assets/images/game_la_question_1798102726880.jpg',
    rules: [
      'Chaque joueur pioche aléatoirement un autre joueur du salon (impossible de se piocher soi-même).',
      'Écris une question pour ta cible, ou utilise le bouton « Idée aléatoire ».',
      'Un par un, chaque joueur découvre sa question et choisit : y répondre (par écrit ou à l’oral) OU accepter un gage aléatoire.',
      'Les autres joueurs valident d’un tap si la réponse ou le gage est assumé.',
    ],
    scoring: [
      '+2 points pour la cible si le groupe valide sa réponse ou son gage.',
      '0 point en cas de refus.',
    ],
  },
  {
    id: 'telephone-arabe',
    title: 'Téléphone Cassé',
    subtitle: 'L’histoire sans fin : continue le récit en ne voyant que les derniers mots.',
    players: '3 à 12 joueurs',
    minPlayers: 3,
    maxPlayers: 12,
    duration: '10 min',
    accent: '#A78BFA',
    coverImage: '/src/assets/images/game_telephone_arabe_1798102727286.jpg',
    coverClass: 'scale-[1.42]',
    rules: [
      'Au tour 1, chaque joueur écrit le début d’une histoire (1 à 2 phrases) avec ou sans amorce.',
      'Aux tours suivants, les histoires tournent : vous ne voyez QUE la fin de la phrase précédente (quelques mots), jamais le début !',
      'À la fin de tous les tours, on révèle chaque histoire morceau par morceau avec les auteurs.',
      'Tout le monde vote ensuite pour sa création collective préférée.',
    ],
    scoring: [
      '+3 points pour le créateur de l’histoire gagnante et +1 point pour chaque auteur d’une suite de cette histoire.',
    ],
  },
  {
    id: 'choc-des-mots',
    title: 'Choc des Mots',
    subtitle: 'Un mot de départ, une association éclair, un vote Nul / OK / Cool en 10 s.',
    players: '2 à 12 joueurs',
    minPlayers: 2,
    maxPlayers: 12,
    duration: '8 min',
    accent: '#FB923C',
    coverImage: '/src/assets/images/game_choc_des_mots_1798102729108.jpg',
    rules: [
      'Le jeu affiche un mot de départ commun à tout le salon.',
      'Chacun soumet rapidement un mot (ou deux mots max) en rapport avec ce thème.',
      'Les propositions défilent ensuite anonymement une par une pendant quelques secondes (10 s par défaut).',
      'Les autres joueurs notent immédiatement chaque mot : Nul (0 pt), OK (+1 pt) ou Cool (+2 pts). Impossible de noter le sien !',
    ],
    scoring: [
      'Chaque mot rapporte directement les points de notation reçus.',
      'Le mot le mieux noté de la manche gagne un bonus supplémentaire de +2 points.',
    ],
  },
  {
    id: 'thermo-quiz',
    title: 'Thermo-Quiz',
    subtitle: 'Un thermomètre de -10 °C à 300 °C : trouve la température exacte en 15 s !',
    players: '1 à 12 joueurs',
    minPlayers: 1,
    maxPlayers: 12,
    duration: '3 min',
    accent: '#FF6B57',
    coverImage: '/src/assets/images/cover_thermo_quiz_1798281239883.jpg',
    rules: [
      'Une scène s’affiche au centre (four à pizza, café brûlant, glace, bitume d’été, lave…).',
      'Vous avez 15 secondes pour placer votre curseur sur le thermomètre de -10 °C à 300 °C (glisser, curseur, flèches ou molette).',
      'Pendant 5 secondes, tous les marqueurs s’affichent autour de la vraie température, puis la manche suivante démarre toute seule.',
    ],
    scoring: [
      'Pile dessus (±2 °C) : +5 points + effet spécial !',
      'Très proche (±10 °C) : +3 points.',
      'Dans la bonne zone (±25 °C) : +2 points, (±50 °C) : +1 point.',
    ],
  },
  {
    id: 'juste-prix',
    title: 'Juste Prix Express',
    subtitle: 'Estime le vrai prix en euros d’objets insolites ou du quotidien en 15 s.',
    players: '1 à 12 joueurs',
    minPlayers: 1,
    maxPlayers: 12,
    duration: '3 min',
    accent: '#F5B841',
    coverImage: '/src/assets/images/cover_juste_prix_1798281242488.jpg',
    rules: [
      'Un objet s’affiche à l’écran avec son nom et sa catégorie.',
      'En 15 secondes, estime son vrai prix en euros avec le curseur, la molette ou les flèches.',
      '5 secondes de comparaison révèlent tous les pronostics avant d’enchaîner automatiquement.',
    ],
    scoring: [
      'Écart ≤ 5 % : +5 points (Juste Prix parfait !).',
      'Écart ≤ 15 % : +3 points · ≤ 30 % : +2 points · ≤ 50 % : +1 point.',
    ],
  },
  {
    id: 'loup-garou',
    title: 'Loup-Garou',
    subtitle: 'Bluff, nuit secrète et rôles mythiques : démasque la meute avant l’aube !',
    players: '4 à 12 joueurs',
    minPlayers: 4,
    maxPlayers: 12,
    duration: '12 min',
    accent: '#A78BFA',
    coverImage: '/src/assets/images/cover_loup_garou_1798283563123.jpg',
    rules: [
      'Chaque joueur reçoit un rôle secret : Loup-Garou, Voyante, Sorcière, Chasseur, Salvateur, Cupidon, Corbeau, Ancien, Idiot du Village, Loup Blanc ou Villageois (sans Petite Fille).',
      'La nuit, les rôles spéciaux agissent secrètement en simultané, puis la Sorcière décide si elle utilise ses potions de vie ou de mort.',
      'Au lever du jour, les victimes sont annoncées (un Chasseur éliminé tire sa dernière balle).',
      'Le village débat puis vote pour éliminer un suspect. Le dernier camp debout remporte la partie !',
    ],
    scoring: [
      '+5 points pour chaque joueur du camp gagnant (+2 bonus si encore en vie).',
    ],
  },
  ...ARCADE_GAME_CATALOG,
];

export const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  selectedGame: 'faux-artiste',
  contentPack: 'all',
  contentPacks: ['all'],
  partyTitle: '',
  themePreset: 'arcade',
  seasonalFx: 'none',
  soundPack: 'classic',
  teamCount: 2,
  noTimer: false,
  autoNextSeconds: 5,
  perfectPoints: 5,
  finalMultiplier: 2,
  handicapMode: false,
  firstArrivalBonus: true,
  strictFamilyFilter: false,
  zeroDuplicates: true,
  presenterMode: false,
  ttsEnabled: false,
  colorblindMode: false,
  activePlaylist: null,
  customQuizzes: [],
  thermoSpatial: false,
  thermoDual: false,
  prixInflation: false,
  prixBasket: false,
  carteRegion: 'world',
  carteProgressiveHints: false,
  fauxTwoTraitors: false,
  spectreCoop: false,
  arabeDrawMode: false,
  chocDuelMode: false,
  arcadeRounds: 3,
  rouletteExcludedGames: [],
  rouletteAutoNext: false,
  autoNextRound: false,
  speedrun: false,
  teamMode: false,
  doubleFinalRound: true,
  fauxRounds: 2,
  fauxTurnSeconds: 15,
  fauxCustomWords: [],
  spectreRounds: 4,
  spectreGuessSeconds: 45,
  spectreCustomScales: [],
  bourseRounds: 2,
  bourseBuildSeconds: 90,
  bourseUseTheme: true,
  bourseCustomThemes: [],
  quiRounds: 5,
  quiVoteSeconds: 25,
  quiAllowSelfVote: true,
  quiCustomPrompts: [],
  loupNightSeconds: 35,
  loupDaySeconds: 75,
  loupRevealRoleOnDeath: true,
  loupEnabledRoles: [
    'voyante',
    'sorciere',
    'chasseur',
    'garde',
    'cupidon',
    'corbeau',
    'ancien',
    'idiot',
    'loup_blanc',
  ],
  questionRounds: 1,
  questionWriteSeconds: 45,
  questionTurnSeconds: 60,
  arabeTurns: 3,
  arabeWriteSeconds: 45,
  arabeSnippetWords: 7,
  arabeUseStarter: true,
  chocRounds: 3,
  chocWriteSeconds: 25,
  chocRateSeconds: 10,
  chocPenalizeDuplicates: false,
  chocCustomWords: [],
  thermoRounds: 5,
  prixRounds: 5,
  carteRounds: 5,
};

export const BOURSE_TAGS = [
  'Occasion',
  'Luxe douteux',
  'Collector',
  'Maudit',
  'Garanti 0%',
  'Fait main',
  'Introuvable',
  'Bio',
] as const;

export const BOURSE_STICKERS = [
  { id: 'duck', emoji: '🦆', label: 'Canard suspect', bg: '#3B2F12' },
  { id: 'croissant', emoji: '🥐', label: 'Croissant de 2019', bg: '#3E2723' },
  { id: 'toilet', emoji: '🧻', label: 'Rouleau rare', bg: '#1F2937' },
  { id: 'sock', emoji: '🧦', label: 'Chaussette solo', bg: '#2E1F42' },
  { id: 'crown', emoji: '👑', label: 'Couronne en toc', bg: '#3B3210' },
  { id: 'key', emoji: '🗝️', label: 'Clé sans serrure', bg: '#27272A' },
  { id: 'potion', emoji: '🧪', label: 'Jus mystère', bg: '#12382B' },
  { id: 'trophy', emoji: '🏆', label: 'Prix de participation', bg: '#332914' },
  { id: 'brick', emoji: '🧱', label: 'Brique collector', bg: '#3D1E1E' },
  { id: 'glasses', emoji: '🕶️', label: 'Lunettes d’alibi', bg: '#17253B' },
  { id: 'ticket', emoji: '🎫', label: 'Ticket périmé', bg: '#3B1C2E' },
  { id: 'plant', emoji: '🌵', label: 'Cactus increvable', bg: '#143326' },
] as const;
