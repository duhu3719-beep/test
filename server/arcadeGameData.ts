export interface TabooCard {
  word: string;
  forbidden: [string, string, string];
}

export interface SynthMelody {
  title: string;
  options: string[];
  notes: number[]; // Hz
}

export interface TrueFalseItem {
  statement: string;
  answer: boolean;
  fact: string;
}

export interface Top5Item {
  prompt: string;
  answers: Array<{ label: string; aliases: string[]; rank: number }>;
  fact: string;
}

export interface EmojiFilmItem {
  emojis: string;
  category: string;
  answer: string;
  options: string[];
}

export interface DilemmaItem {
  a: string;
  b: string;
}

export interface RatioItem {
  criterion: string;
  aLabel: string;
  aValue: string;
  bLabel: string;
  bValue: string;
  winner: 'a' | 'b';
  fact: string;
}

export interface WeightItem {
  item: string;
  emoji: string;
  grams: number;
  maxGrams: number;
  fact: string;
}

export const TABOO_CARDS: TabooCard[] = [
  { word: 'CROISSANT', forbidden: ['Boulangerie', 'Beurre', 'Petit-déjeuner'] },
  { word: 'PINGOUIN', forbidden: ['Banquise', 'Noir', 'Blanc'] },
  { word: 'TOUR EIFFEL', forbidden: ['Paris', 'Fer', 'Tour'] },
  { word: 'PIZZA', forbidden: ['Fromage', 'Italie', 'Tomate'] },
  { word: 'SUBMARINE', forbidden: ['Eau', 'Plonger', 'Océan'] },
  { word: 'GUITARE', forbidden: ['Cordes', 'Musique', 'Jouer'] },
  { word: 'VOLCAN', forbidden: ['Lave', 'Éruption', 'Montagne'] },
  { word: 'ROBOT', forbidden: ['Métal', 'Machine', 'Futur'] },
  { word: 'PARAPLUIE', forbidden: ['Pluie', 'Mouillé', 'Ouvrir'] },
  { word: 'CINÉMA', forbidden: ['Film', 'Pop-corn', 'Écran'] },
];

export const BLIND_DRAW_WORDS: string[] = [
  'Un chat sur un skate',
  'Une pizza avec des lunettes',
  'La Tour Eiffel en flammes',
  'Un escargot de course',
  'Un robot qui mange une glace',
  'Un pirate en vélo',
  'Une licorne qui dort',
  'Un cactus amoureux',
  'Un astronaute avec un chien',
  'Un canard géant en ville',
];

export const SYNTH_MELODIES: SynthMelody[] = [
  {
    title: 'Frère Jacques',
    options: ['Frère Jacques', 'Au clair de la lune', 'Hymne à la joie', 'Mario'],
    notes: [262, 294, 330, 262, 262, 294, 330, 262, 330, 349, 392],
  },
  {
    title: 'Au clair de la lune',
    options: ['Au clair de la lune', 'Tetris', 'Frère Jacques', 'Joyeux Anniversaire'],
    notes: [262, 262, 262, 294, 330, 294, 262, 330, 294, 294, 262],
  },
  {
    title: 'Hymne à la joie',
    options: ['Hymne à la joie', 'Star Wars', 'Tetris', 'Frère Jacques'],
    notes: [330, 330, 349, 392, 392, 349, 330, 294, 262, 262, 294, 330],
  },
  {
    title: 'Thème Tetris (Korobeiniki)',
    options: ['Thème Tetris (Korobeiniki)', 'Mario', 'Zelda', 'Pacman'],
    notes: [659, 494, 523, 587, 523, 494, 440, 440, 523, 659, 587, 523, 494],
  },
  {
    title: 'Joyeux Anniversaire',
    options: ['Joyeux Anniversaire', 'Au clair de la lune', 'Hymne à la joie', 'Daft Punk'],
    notes: [262, 262, 294, 262, 349, 330, 262, 262, 294, 262, 392, 349],
  },
  {
    title: 'Alerte Game Over Rétro',
    options: ['Alerte Game Over Rétro', 'Star Wars', 'Frère Jacques', 'Nokia'],
    notes: [523, 392, 330, 440, 494, 440, 415, 466, 415, 392],
  },
];

export const TRUE_FALSE_ITEMS: TrueFalseItem[] = [
  { statement: 'Les bananes sont techniquement des baies.', answer: true, fact: 'Oui ! Et les fraises n’en sont même pas d’un point de vue botanique.' },
  { statement: 'Un poisson rouge a seulement 3 secondes de mémoire.', answer: false, fact: 'Faux ! Il peut mémoriser des repères pendant plusieurs mois.' },
  { statement: 'La Tour Eiffel grandit de 15 cm en été.', answer: true, fact: 'Vrai, à cause de la dilatation thermique du fer.' },
  { statement: 'Napoléon mesurait 1m50.', answer: false, fact: 'Faux, il mesurait environ 1m68, la moyenne française de son époque.' },
  { statement: 'Un poulpe possède trois cœurs.', answer: true, fact: 'Vrai ! Et son sang est bleu grâce à l’hémocyanine.' },
  { statement: 'Le miel ne périme jamais.', answer: true, fact: 'Vrai : on en a retrouvé du comestible dans des tombes égyptiennes.' },
  { statement: 'Les autruches mettent la tête dans le sable quand elles ont peur.', answer: false, fact: 'Faux ! C’est un mythe tenace.' },
  { statement: 'Il y a plus d’arbres sur Terre que d’étoiles dans la Voie Lactée.', answer: true, fact: 'Vrai : environ 3 000 milliards d’arbres contre ~200 milliards d’étoiles.' },
  { statement: 'Une journée sur Vénus dure plus longtemps qu’une année sur Vénus.', answer: true, fact: 'Vrai ! Elle tourne très lentement sur elle-même.' },
  { statement: 'Les chameaux stockent de l’eau liquide dans leurs bosses.', answer: false, fact: 'Faux : leurs bosses contiennent de la graisse.' },
];

export const TOP5_ITEMS: Top5Item[] = [
  {
    prompt: 'Top 5 des pays les plus peuplés du monde',
    answers: [
      { label: 'Inde', aliases: ['inde', 'india'], rank: 1 },
      { label: 'Chine', aliases: ['chine', 'china'], rank: 2 },
      { label: 'États-Unis', aliases: ['etats-unis', 'usa', 'us', 'amerique', 'etats unis'], rank: 3 },
      { label: 'Indonésie', aliases: ['indonesie', 'indonesia'], rank: 4 },
      { label: 'Pakistan', aliases: ['pakistan'], rank: 5 },
    ],
    fact: 'L’Inde est passée devant la Chine en 2023.',
  },
  {
    prompt: 'Top 5 des langues les plus parlées au monde (total locuteurs)',
    answers: [
      { label: 'Anglais', aliases: ['anglais', 'english'], rank: 1 },
      { label: 'Mandarin', aliases: ['mandarin', 'chinois'], rank: 2 },
      { label: 'Hindi', aliases: ['hindi'], rank: 3 },
      { label: 'Espagnol', aliases: ['espagnol', 'spanish'], rank: 4 },
      { label: 'Français', aliases: ['francais', 'french'], rank: 5 },
    ],
    fact: 'Le français reste dans le top 5 mondial grâce à la francophonie.',
  },
  {
    prompt: 'Top 5 des plus grandes planètes du système solaire',
    answers: [
      { label: 'Jupiter', aliases: ['jupiter'], rank: 1 },
      { label: 'Saturne', aliases: ['saturne', 'saturn'], rank: 2 },
      { label: 'Uranus', aliases: ['uranus'], rank: 3 },
      { label: 'Neptune', aliases: ['neptune'], rank: 4 },
      { label: 'Terre', aliases: ['terre', 'earth'], rank: 5 },
    ],
    fact: 'La Terre est la plus grande des planètes rocheuses.',
  },
  {
    prompt: 'Top 5 des pays les plus visités au monde',
    answers: [
      { label: 'France', aliases: ['france'], rank: 1 },
      { label: 'Espagne', aliases: ['espagne', 'spain'], rank: 2 },
      { label: 'États-Unis', aliases: ['usa', 'etats-unis', 'etats unis'], rank: 3 },
      { label: 'Turquie', aliases: ['turquie', 'turkey'], rank: 4 },
      { label: 'Italie', aliases: ['italie', 'italy'], rank: 5 },
    ],
    fact: 'La France attire autour de 90 à 100 millions de visiteurs par an.',
  },
];

export const EMOJI_FILM_ITEMS: EmojiFilmItem[] = [
  { emojis: '🚢🧊💔', category: 'Film', answer: 'Titanic', options: ['Titanic', 'L’Âge de Glace', 'Avatar', 'Aquaman'] },
  { emojis: '🦁👑🌅', category: 'Animation', answer: 'Le Roi Lion', options: ['Le Roi Lion', 'Madagascar', 'Tarzan', 'Jungle Cruise'] },
  { emojis: '⚡👓🦉🏰', category: 'Saga', answer: 'Harry Potter', options: ['Harry Potter', 'Le Seigneur des Anneaux', 'Percy Jackson', 'Mercredi'] },
  { emojis: '🦖🚁🏝️', category: 'Film', answer: 'Jurassic Park', options: ['Jurassic Park', 'King Kong', 'Godzilla', 'Indiana Jones'] },
  { emojis: '🤡🎈🌧️', category: 'Horreur', answer: 'Ça', options: ['Ça', 'Joker', 'La Nonne', 'Scream'] },
  { emojis: '🍄⭐🏎️👑', category: 'Jeu vidéo', answer: 'Mario Kart', options: ['Mario Kart', 'Sonic', 'Zelda', 'Splatoon'] },
  { emojis: '🧱⛏️🟩💥', category: 'Jeu vidéo', answer: 'Minecraft', options: ['Minecraft', 'Roblox', 'Terraria', 'Fortnite'] },
  { emojis: '🐀👨‍🍳🇫🇷', category: 'Animation', answer: 'Ratatouille', options: ['Ratatouille', 'Les Aristochats', 'Zootopie', 'Shrek'] },
  { emojis: '🕷️🕸️🏙️', category: 'Super-héros', answer: 'Spider-Man', options: ['Spider-Man', 'Batman', 'Venom', 'Ant-Man'] },
  { emojis: '🎈🏠👴🐶', category: 'Animation', answer: 'Là-haut', options: ['Là-haut', 'Vice-Versa', 'Soul', 'Coco'] },
];

export const DILEMMA_ITEMS: DilemmaItem[] = [
  { a: 'Avoir le Wi-Fi parfait partout à vie', b: 'Manger gratuit au resto à vie' },
  { a: 'Voyager dans le passé 1 fois', b: 'Voyager dans le futur 1 fois' },
  { a: 'Savoir parler toutes les langues', b: 'Savoir jouer tous les instruments' },
  { a: 'Ne plus jamais avoir froid', b: 'Ne plus jamais avoir trop chaud' },
  { a: 'Téléportation instantanée', b: 'Invisibilité à volonté' },
  { a: 'Lire dans les pensées', b: 'Arrêter le temps 10 min par jour' },
  { a: 'Plus jamais de bouchons / retards', b: 'Plus jamais de batterie vide' },
  { a: 'Vivre à la montagne', b: 'Vivre au bord de la mer' },
];

export const RATIO_ITEMS: RatioItem[] = [
  { criterion: 'Plus haut ?', aLabel: 'Tour Eiffel', aValue: '330 m', bLabel: 'Statue de la Liberté', bValue: '93 m', winner: 'a', fact: 'La Tour Eiffel fait plus de 3 fois la hauteur de la Statue de la Liberté.' },
  { criterion: 'Plus lourd ?', aLabel: 'Éléphant d’Afrique', aValue: '6 tonnes', bLabel: 'T-Rex adulte', bValue: '8 à 9 tonnes', winner: 'b', fact: 'Le T-Rex était légèrement plus lourd qu’un gros éléphant.' },
  { criterion: 'Plus long ?', aLabel: 'Fleuve Amazone', aValue: '6 992 km', bLabel: 'La Seine', bValue: '777 km', winner: 'a', fact: 'L’Amazone est presque 9 fois plus long que la Seine !' },
  { criterion: 'Plus rapide ?', aLabel: 'Guépard', aValue: '110 km/h', bLabel: 'Faucon pèlerin (piqué)', bValue: '320 km/h', winner: 'b', fact: 'En piqué, le faucon pèlerin est l’animal le plus rapide du monde.' },
  { criterion: 'Plus peuplé ?', aLabel: 'Tokyo (aire urbaine)', aValue: '37 M hab.', bLabel: 'Australie (pays entier)', bValue: '27 M hab.', winner: 'a', fact: 'L’aire urbaine de Tokyo compte plus d’habitants que toute l’Australie.' },
  { criterion: 'Plus chaud (surface) ?', aLabel: 'Vénus', aValue: '465 °C', bLabel: 'Mercure', bValue: '430 °C max', winner: 'a', fact: 'Malgré sa distance, l’effet de serre de Vénus la rend plus chaude.' },
];

export const WEIGHT_ITEMS: WeightItem[] = [
  { item: 'Un ballon de football officiel', emoji: '⚽', grams: 430, maxGrams: 1200, fact: 'Entre 410 g et 450 g selon la FIFA.' },
  { item: 'Une bouteille d’eau pleine 1,5 L', emoji: '🧴', grams: 1540, maxGrams: 3000, fact: '1,5 L d’eau = 1 500 g + environ 40 g de plastique.' },
  { item: 'Un chat adulte moyen', emoji: '🐈', grams: 4200, maxGrams: 10000, fact: 'Un chat domestique pèse en moyenne entre 3,5 et 5 kg.' },
  { item: 'Une baguette de pain française', emoji: '🥖', grams: 250, maxGrams: 800, fact: 'La baguette classique pèse traditionnellement 250 g.' },
  { item: 'Un smartphone moderne', emoji: '📱', grams: 195, maxGrams: 600, fact: 'La plupart tournent entre 170 g et 225 g.' },
  { item: 'Une boule de bowling standard', emoji: '🎳', grams: 6350, maxGrams: 12000, fact: 'Environ 14 livres, soit un peu plus de 6,3 kg.' },
];

export const WAVELENGTH_THEMES: string[] = [
  'Un fruit rouge',
  'Un truc qu’on oublie en vacances',
  'Un super-pouvoir classique',
  'Une garniture de pizza',
  'Un animal de la ferme',
  'Un réseau social / app',
  'Un bruit énervant',
  'Un dessert français',
];

export const CASCADE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'V'];
export const FLASH_SYMBOLS = ['⭐', '🔥', '🍀', '🎯', '🚀', '💎', '🎵', '🌙', '⚡', '👑', '🍕', '🦊', '🌈', '🎲', '🧊', '🎈'];
export const CODE_COLORS = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899'];
