import type { GameMeta } from './constants';
import type { ContentPack, PlaylistId, SeasonalFx, ThemePreset } from './types';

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
    description: '4 jeux ultra rapides pour lancer la soirée',
    gameIds: ['duel-reflexes', 'vrai-intox', 'thermo-quiz', 'emoji-film'],
  },
  {
    id: 'chill45',
    label: 'Soirée chill 45 min',
    emoji: '🛋️',
    minutes: 45,
    description: 'Mix équilibré quiz, créatif & fous rires',
    gameIds: ['tu-preferes', 'juste-prix', 'dessin-aveugle', 'chrono-frise', 'longueur-onde', 'qui-de-nous'],
  },
  {
    id: 'tournoi60',
    label: 'Tournoi compétitif 1 h',
    emoji: '🏆',
    minutes: 60,
    description: 'Épreuves d’adresse, vitesse, culture & bluff',
    gameIds: ['duel-reflexes', 'ou-carte', 'memoire-flash', 'code-secret', 'sprint-calcul', 'faux-artiste', 'zoom-mystere'],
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
  'mot-interdit': 'Décris le mot sans dire aucun des 3 mots tabous. Les autres guettent avec le buzzer !',
  'dessin-aveugle': 'Trace ton dessin en 20 s… mais le trait reste invisible jusqu’à la révélation !',
  'blind-test': 'Monte le son ! Écoute la mélodie synthétique et choisis le bon titre en 10 s.',
  'vrai-intox': 'Glisse ou clique Vrai / Intox très vite sur 5 affirmations éclairs.',
  'memoire-flash': 'Mémorise bien la grille 4×3 pendant 4 s avant le changement !',
  'top5-cache': 'Propose une vraie réponse du Top 5 : plus elle est rare, plus elle rapporte !',
  'estimation-express': 'Estime le nombre exact d’objets affichés brièvement à l’écran.',
  'intrus-visuel': 'Clique directement sur la différence entre les deux scènes !',
  'encheres-blanches': 'Mise secrètement tes points pour remporter la manche bonus.',
  'cascade-mots': 'Tape un mot commençant par la dernière lettre affichée avant l’explosion !',
  'emoji-film': 'Décode la suite d’émojis pour retrouver le film, la série ou le jeu.',
  'tu-preferes': 'Vote pour le choix que tu penses être MAJORITAIRE dans le groupe.',
  'bataille-ratios': 'Choisis lequel des deux éléments a la plus grande valeur.',
  'pictionary-relais': 'Complète le dessin du joueur précédent en 8 s !',
  'code-secret': 'Trouve le code secret de 4 couleurs avec les indices noir (exact) et blanc (présent).',
  'longueur-onde': 'Écris un mot lié au thème : tu marques si quelqu’un écrit la même chose !',
  'chasse-au-son': 'Écoute la direction stéréo (casque conseillé) et clique la bonne case 3×3.',
  'juste-poids': 'Ajuste la balance pour trouver le poids réel en grammes ou kg.',
  'sprint-calcul': 'Enchaîne les calculs en 30 s pour faire monter ton multiplicateur de combo !',
};

export const ARCADE_GAME_CATALOG: GameMeta[] = [
  {
    id: 'duel-reflexes',
    title: 'Duel de Réflexes',
    subtitle: 'Feu rouge → feu vert aléatoire : le plus rapide rafle tout !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '2 min', accent: '#EF4444',
    coverImage: '/src/assets/images/game_zoom_mystere_1798230683906.jpg',
    rules: ['Attendez que l’écran passe au VERT.', 'Cliquez ou appuyez sur Espace le plus vite possible.', 'Cliquer pendant le rouge entraîne une pénalité.'],
    scoring: ['+5 pts au plus rapide · +3 au 2ᵉ · +2 au 3ᵉ · -2 sur faux départ.'],
  },
  {
    id: 'mot-interdit',
    title: 'Mot Interdit',
    subtitle: 'Décris le mot secret sans prononcer les 3 mots tabous.',
    players: '2 à 12 joueurs', minPlayers: 2, maxPlayers: 12, duration: '4 min', accent: '#F97316',
    coverImage: '/src/assets/images/game_choc_des_mots_1798102729108.jpg',
    rules: ['Le conteur décrit le mot cible à l’oral ou par indice.', 'Impossible d’utiliser les 3 mots tabous affichés.', 'Les autres peuvent buzzer s’il gaffe ou valider quand trouvé !'],
    scoring: ['+3 pts si le mot est deviné sans buzzer tabou.'],
  },
  {
    id: 'dessin-aveugle',
    title: 'Dessin à l’Aveugle',
    subtitle: 'Dessine un objet imposé en 20 s avec le trait invisible !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '4 min', accent: '#E879F9',
    coverImage: '/src/assets/images/game_faux_artiste_1798057698441.jpg',
    rules: ['Un mot à dessiner s’affiche.', 'Votre doigt ou souris trace sans rien voir pendant 20 s.', 'À la fin, toutes les œuvres sont révélées !'],
    scoring: ['+2 pts de participation · +3 pts au dessin élu le plus drôle.'],
  },
  {
    id: 'blind-test',
    title: 'Blind Test Synthé',
    subtitle: 'Reconnais le thème rétro rejoué en boucle synthétique en 10 s.',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#22D3EE',
    coverImage: '/src/assets/images/game_chrono_frise_1798230683081.jpg',
    rules: ['Écoutez la mélodie jouée au synthétiseur intégré.', 'Choisissez le bon titre parmi 4 propositions avant la fin du chrono.'],
    scoring: ['+4 pts + bonus rapidité pour la bonne réponse.'],
  },
  {
    id: 'vrai-intox',
    title: 'Vrai ou Intox Éclair',
    subtitle: '5 affirmations absurdes : swipe gauche/droite en moins de 5 s !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '2 min', accent: '#38BDF8',
    coverImage: '/src/assets/images/game_qui_de_nous_1798064181114.jpg',
    rules: ['Répondez Vrai ou Intox à chaque affirmation ultra rapide.', 'Utilisez les boutons, le swipe ou les flèches ← / →.'],
    scoring: ['+3 pts par bonne réponse · +2 bonus coup parfait.'],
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
    id: 'top5-cache',
    title: 'Top 5 Caché',
    subtitle: 'Cite un élément du Top 5 : plus il est rare, plus ça rapporte.',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '4 min', accent: '#F5B841',
    coverImage: '/src/assets/images/game_juste_prix_1798230682220.jpg',
    rules: ['Un thème de classement apparaît (ex. pays les plus peuplés).', 'Tapez une réponse que vous pensez être dans le Top 5.'],
    scoring: ['De +2 pts (#1 évident) à +5 pts (#5 rare !).'],
  },
  {
    id: 'estimation-express',
    title: 'Estimation Express',
    subtitle: 'Une nuée d’objets flash pendant 5 s : devine le nombre exact !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#34D399',
    coverImage: '/src/assets/images/game_thermo_quiz_1798230680941.jpg',
    rules: ['Observez la nuée de points/étoiles pendant 5 secondes.', 'Entrez votre estimation avant la révélation.'],
    scoring: ['Pile dessus : +5 pts · proche : +1 à +3 pts.'],
  },
  {
    id: 'intrus-visuel',
    title: 'L’Intrus Visuel',
    subtitle: 'Trouve la case différente entre deux grilles presque identiques !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#FB7185',
    coverImage: '/src/assets/images/game_zoom_mystere_1798230683906.jpg',
    rules: ['Comparez les deux grilles côte à côte.', 'Cliquez la case exacte qui contient une différence subtile.'],
    scoring: ['+5 pts au plus rapide · +2 à +4 aux autres gagnants.'],
  },
  {
    id: 'encheres-blanches',
    title: 'Enchères Blanches',
    subtitle: 'Mise secrètement tes points pour remporter la cagnotte bonus.',
    players: '2 à 12 joueurs', minPlayers: 2, maxPlayers: 12, duration: '3 min', accent: '#FACC15',
    coverImage: '/src/assets/images/game_mega_bourse_1798057698367.jpg',
    rules: ['Choisissez une mise secrète de 0 à 5 points.', 'La mise unique la plus élevée gagne le gros lot !'],
    scoring: ['Gagnant : +cagnotte (bonus x2 si mise audacieuse).'],
  },
  {
    id: 'cascade-mots',
    title: 'Cascade de Mots',
    subtitle: 'Un mot qui commence par la dernière lettre avant la bombe !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#EF4444',
    coverImage: '/src/assets/images/game_choc_des_mots_1798102729108.jpg',
    rules: ['Une lettre de départ s’affiche.', 'Envoyez vite un mot valide commençant par cette lettre !'],
    scoring: ['+3 pts par mot valide (+1 si ≥ 7 lettres).'],
  },
  {
    id: 'emoji-film',
    title: 'Émoji-Film',
    subtitle: 'Décode 3 à 5 émojis pour retrouver le film, la série ou le jeu.',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#F472B6',
    coverImage: '/src/assets/images/game_telephone_arabe_1798102727286.jpg',
    rules: ['Une combinaison d’émojis s’affiche.', 'Choisissez la bonne œuvre parmi 4 propositions ou tapez-la.'],
    scoring: ['+4 pts + bonus rapidité.'],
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
    id: 'bataille-ratios',
    title: 'Bataille de Ratios',
    subtitle: 'Compare tailles, poids, distances ou prix et enchaîne les séries !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#2DD4BF',
    coverImage: '/src/assets/images/game_ou_carte_1798230684168.jpg',
    rules: ['Deux éléments sont comparés sur un critère.', 'Piquez celui qui a la plus grande valeur.'],
    scoring: ['+3 pts par bonne réponse + bonus de série !'],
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
    id: 'longueur-onde',
    title: 'Même Longueur d’Onde',
    subtitle: 'Écris un mot secret : marque si un autre joueur écrit pareil !',
    players: '2 à 12 joueurs', minPlayers: 2, maxPlayers: 12, duration: '3 min', accent: '#38BDF8',
    coverImage: '/src/assets/images/game_qui_de_nous_1798064181114.jpg',
    rules: ['Un thème apparaît.', 'Tout le monde tape un mot en secret.', 'Si 2 joueurs ou plus ont écrit le même mot, ils marquent !'],
    scoring: ['+2 pts par joueur ayant écrit la même réponse que vous.'],
  },
  {
    id: 'chasse-au-son',
    title: 'Chasse au Son',
    subtitle: 'Localise sur une grille 3×3 d’où vient le signal stéréo.',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#10B981',
    coverImage: '/src/assets/images/game_ou_carte_1798230684168.jpg',
    rules: ['Écoutez le bip spatialisé (gauche/centre/droite, grave/aigu).', 'Cliquez la case 3×3 correspondante !'],
    scoring: ['+5 pts si exact · +2 pts si case adjacente.'],
  },
  {
    id: 'juste-poids',
    title: 'Le Juste Poids',
    subtitle: 'Balance dynamique : devine le poids exact en grammes ou kg.',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '3 min', accent: '#F59E0B',
    coverImage: '/src/assets/images/game_juste_prix_1798230682220.jpg',
    rules: ['Un objet insolite s’affiche sur la balance.', 'Placez votre curseur au poids réel avant la fin du chrono.'],
    scoring: ['Écart ≤ 5 % : +5 pts · ≤ 20 % : +3 pts · ≤ 40 % : +1 pt.'],
  },
  {
    id: 'sprint-calcul',
    title: 'Sprint de Calcul',
    subtitle: '30 s d’opérations mentales avec bonus de combo en série !',
    players: '1 à 12 joueurs', minPlayers: 1, maxPlayers: 12, duration: '2 min', accent: '#06B6D4',
    coverImage: '/src/assets/images/game_chrono_frise_1798230683081.jpg',
    rules: ['Résolvez un maximum de calculs mentaux en 30 secondes.', 'Chaque bonne réponse d’affilée augmente le multiplicateur.'],
    scoring: ['+1 pt par calcul juste + bonus de combo.'],
  },
];
