import type { GameMeta } from './constants.ts';
import type { ContentPack, PlaylistId, SeasonalFx, ThemePreset } from './types.ts';

export const EXTRA_CONTENT_PACKS: ReadonlyArray<{
  id: ContentPack;
  label: string;
  emoji: string;
  description: string;
}> = [
  { id: 'culture_locale', label: 'France/BE/CH/QC', emoji: '🌍', description: 'Références francophones locales' },
  { id: 'kids', label: 'Enfants (6–10)', emoji: '🧸', description: 'Questions douces & accessibles' },
];

export const THEME_PRESETS: ReadonlyArray<{
  id: ThemePreset;
  label: string;
  emoji: string;
  bg: string;
  accent: string;
}> = [
  { id: 'arcade', label: 'Nuit Arcade', emoji: '🕹️', bg: '#0E101E', accent: '#FF6B57' },
  { id: 'neon', label: 'Néon Rétro', emoji: '💜', bg: '#120826', accent: '#E879F9' },
  { id: 'chalk', label: 'Craie & Ardoise', emoji: '📝', bg: '#16211E', accent: '#FACC15' },
  { id: 'aurora', label: 'Aurore Boréale', emoji: '🌌', bg: '#071B24', accent: '#2DD4BF' },
  { id: 'sunset', label: 'Sunset Été', emoji: '🌅', bg: '#22101A', accent: '#FB923C' },
];

export const SEASONAL_FX_OPTIONS: ReadonlyArray<{
  id: SeasonalFx;
  label: string;
  emoji: string;
}> = [
  { id: 'none', label: 'Aucun', emoji: '✨' },
  { id: 'snow', label: 'Neige', emoji: '❄️' },
  { id: 'summer', label: 'Été', emoji: '☀️' },
  { id: 'spooky', label: 'Halloween', emoji: '🎃' },
];

export const PLAYLISTS: ReadonlyArray<{
  id: PlaylistId;
  label: string;
  emoji: string;
  minutes: number;
  description: string;
  gameIds: string[];
}> = [
  {
    id: 'apero15',
    label: 'Apéro 15 min',
    emoji: '🥨',
    minutes: 15,
    description: '3 jeux ultra rapides pour lancer la soirée',
    gameIds: ['duel-reflexes', 'tu-preferes', 'thermo-quiz'],
  },
  {
    id: 'chill45',
    label: 'Soirée chill 45 min',
    emoji: '🛋️',
    minutes: 45,
    description: 'Mix équilibré quiz, bluff & fous rires',
    gameIds: ['tu-preferes', 'juste-prix', 'loup-garou', 'qui-de-nous'],
  },
  {
    id: 'tournoi60',
    label: 'Tournoi compétitif 1 h',
    emoji: '🏆',
    minutes: 60,
    description: 'Épreuves d’adresse, vitesse, culture & bluff',
    gameIds: ['duel-reflexes', 'juste-poids', 'memoire-flash', 'code-secret', 'faux-artiste'],
  },
];

export const QUICK_GAME_PHRASES = [
  'Trop chaud !',
  'Jamais de la vie',
  'Bluff !',
  'Bien joué 👏',
  'Suspect 👀',
  'Coup de chance !',
] as const;

export const ACHIEVEMENTS_LIST: ReadonlyArray<{
  id: string;
  emoji: string;
  title: string;
  desc: string;
}> = [
  { id: 'first_win', emoji: '🏆', title: 'Première victoire', desc: 'Remporter une manche.' },
  { id: 'perfect_1', emoji: '🎯', title: 'Dans le mille', desc: 'Réussir un coup parfait.' },
  { id: 'perfect_3', emoji: '🔥', title: 'Triple Sniper', desc: '3 coups parfaits cumulés.' },
  { id: 'perfect_10', emoji: '💎', title: 'Précision chirurgicale', desc: '10 coups parfaits cumulés.' },
  { id: 'streak_3', emoji: '⚡', title: 'En feu', desc: 'Série de 3 victoires.' },
  { id: 'streak_5', emoji: '🌋', title: 'Intouchable', desc: 'Série de 5 victoires.' },
  { id: 'games_1', emoji: '🎮', title: 'C’est parti', desc: 'Jouer sa 1ʳᵉ partie.' },
  { id: 'games_5', emoji: '🎉', title: 'Habitué du salon', desc: 'Jouer 5 parties.' },
  { id: 'games_15', emoji: '👑', title: 'Légende du salon', desc: 'Jouer 15 parties.' },
  { id: 'comeback_10', emoji: '📈', title: 'Remontada', desc: 'Remonter un écart en soirée.' },
  { id: 'gold_500', emoji: '🪙', title: 'Trésorier', desc: 'Cumuler 500 pièces d’or.' },
  { id: 'gold_1500', emoji: '💰', title: 'Magnat du salon', desc: 'Cumuler 1 500 pièces d’or.' },
  { id: 'shop_1', emoji: '🛍️', title: 'Relooking', desc: 'Débloquer un cosmétique.' },
  { id: 'shop_3', emoji: '✨', title: 'Collectionneur', desc: 'Débloquer 3 cosmétiques.' },
  { id: 'custom_quiz', emoji: '✍️', title: 'Animateur', desc: 'Créer une question perso.' },
  { id: 'theme_switch', emoji: '🎨', title: 'Décorateur', desc: 'Changer le thème visuel.' },
  { id: 'applause', emoji: '👏', title: 'Fair-play', desc: 'Applaudir une belle manche.' },
  { id: 'poll_vote', emoji: '🗳️', title: 'Démocrate', desc: 'Voter dans un sondage du public.' },
  { id: 'thermo_master', emoji: '🌡️', title: 'Thermomètre humain', desc: 'Coup parfait sur Thermo-Quiz.' },
  { id: 'reflex_god', emoji: '⚡', title: 'Éclair humain', desc: 'Gagner un Duel de Réflexes.' },
  { id: 'math_whiz', emoji: '🧮', title: 'Calculatrice', desc: 'Marquer sur Sprint de Calcul.' },
  { id: 'dj_star', emoji: '🎧', title: 'Oreille absolue', desc: 'Trouver au Blind Test.' },
  { id: 'cartographer', emoji: '🗺️', title: 'Explorateur', desc: 'Jouer à C’est où sur la carte.' },
  { id: 'station_player', emoji: '🚀', title: 'Astronaute', desc: 'Visiter Station Zéro.' },
  { id: 'party_host', emoji: '🪩', title: 'Maître de cérémonie', desc: 'Lancer une playlist de soirée.' },
];

export const COSMETIC_SHOP_ITEMS: ReadonlyArray<{
  id: string;
  kind: 'frame' | 'aura' | 'ink';
  label: string;
  emoji: string;
  cost: number;
  preview: string;
}> = [
  { id: 'frame_emerald', kind: 'frame', label: 'Cadre Émeraude', emoji: '💚', cost: 150, preview: 'linear-gradient(135deg,#10B981,#34D399,#A7F3D0)' },
  { id: 'frame_cosmos', kind: 'frame', label: 'Cadre Cosmos', emoji: '🪐', cost: 250, preview: 'linear-gradient(135deg,#6366F1,#EC4899,#38BDF8)' },
  { id: 'aura_spark', kind: 'aura', label: 'Aura Étincelles', emoji: '✨', cost: 180, preview: 'radial-gradient(circle,#FDE047,#F59E0B,transparent)' },
  { id: 'aura_frost', kind: 'aura', label: 'Aura Givre', emoji: '❄️', cost: 180, preview: 'radial-gradient(circle,#BAE6FD,#38BDF8,transparent)' },
  { id: 'ink_neon', kind: 'ink', label: 'Traceur Néon', emoji: '🖍️', cost: 200, preview: 'linear-gradient(90deg,#38BDF8,#E879F9)' },
  { id: 'ink_gold', kind: 'ink', label: 'Traceur Or', emoji: '🌟', cost: 300, preview: 'linear-gradient(90deg,#FDE047,#F59E0B)' },
];

export const GAME_ONBOARDING_TIPS: Record<string, string> = {
  'duel-reflexes': 'Attends le feu VERT puis clique/tape Espace instantanément. Trop tôt = pénalité !',
  'memoire-flash': 'Mémorise bien la grille 4×3 pendant 4 s avant le changement !',
  'tu-preferes': 'Vote pour le choix que tu penses être MAJORITAIRE dans le groupe.',
  'pictionary-relais': 'Complète le dessin du joueur précédent en 8 s !',
  'code-secret': 'Trouve le code secret de 4 couleurs avec les indices noir (exact) et blanc (présent).',
  'juste-poids': 'Ajuste la balance pour trouver le poids réel en grammes ou kg.',
};

export const ARCADE_GAME_CATALOG: GameMeta[] = [
  {
    id: 'duel-reflexes',
    title: 'Duel de Réflexes',
    subtitle: 'Feu rouge → feu vert aléatoire : le plus rapide rafle tout !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '2 min', accent: '#EF4444',
    coverImage: '/src/assets/images/cover_duel_reflexes_1798281282418.jpg',
    rules: ['Attendez que l’écran passe au VERT.', 'Cliquez ou appuyez sur Espace le plus vite possible.', 'Cliquer pendant le rouge entraîne une pénalité.'],
    scoring: ['+5 pts au plus rapide · +3 au 2ᵉ · +2 au 3ᵉ · -2 sur faux départ.'],
  },
  {
    id: 'memoire-flash',
    title: 'Mémoire Flash',
    subtitle: 'Observe 12 symboles pendant 4 s et trouve lequel a changé !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#A78BFA',
    coverImage: '/src/assets/images/game_spectre_1798057697440.jpg',
    rules: ['Observez la grille 4×3 pendant 4 secondes.', 'Une case change ou disparaît : cliquez la bonne case !'],
    scoring: ['+4 pts si vous repérez la case exacte (+1 bonus vitesse).'],
  },
  {
    id: 'tu-preferes',
    title: 'Tu Préfères ? (Majorité)',
    subtitle: 'Prédit le dilemme que la majorité du groupe va choisir !',
    players: '2 à 12 joueurs', minPlayers: 2, maxPlayers: 12, duration: '3 min', accent: '#818CF8',
    coverImage: '/src/assets/images/game_la_question_1798102726880.jpg',
    rules: ['Deux dilemmes impossibles apparaissent.', 'Votez pour celui que vous pensez majoritaire dans le salon.'],
    scoring: ['+3 pts pour ceux qui rejoignent le camp majoritaire.'],
  },
  {
    id: 'pictionary-relais',
    title: 'Pictionary Relais',
    subtitle: 'Complète un dessin en 8 s avant que les autres devinent.',
    players: '2 à 12 joueurs', minPlayers: 2, maxPlayers: 12, duration: '4 min', accent: '#FB923C',
    coverImage: '/src/assets/images/game_faux_artiste_1798057698441.jpg',
    rules: ['Un thème s’affiche : dessinez un élément rapide en 8 s.', 'Votez ou devinez ensuite le résultat collectif !'],
    scoring: ['+3 pts pour les meilleurs artistes & devineurs.'],
  },
  {
    id: 'code-secret',
    title: 'Code Secret',
    subtitle: 'Mastermind express : casse le code de 4 couleurs !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '4 min', accent: '#6366F1',
    coverImage: '/src/assets/images/game_spectre_1798057697440.jpg',
    rules: ['Composez une combinaison de 4 couleurs.', 'Les pions noirs = bien placé, blancs = mal placé.', 'Trouvez le code avant les autres !'],
    scoring: ['+5 pts au 1ᵉʳ · +3 pts selon le nombre d’essais.'],
  },
  {
    id: 'juste-poids',
    title: 'Le Juste Poids',
    subtitle: 'Balance dynamique : devine le poids exact en grammes ou kg.',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#F59E0B',
    coverImage: '/src/assets/images/cover_juste_poids_1798281297877.jpg',
    rules: ['Un objet insolite s’affiche sur la balance.', 'Placez votre curseur au poids réel avant la fin du chrono.'],
    scoring: ['Écart ≤ 5 % : +5 pts · ≤ 20 % : +3 pts · ≤ 40 % : +1 pt.'],
  },
];
