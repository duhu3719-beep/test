import type { LoupCamp, LoupOptionalRole, LoupRole } from './types.ts';

export interface LoupRoleMeta {
  id: LoupRole;
  name: string;
  camp: LoupCamp;
  shortPower: string;
  description: string;
  accent: string;
  minPlayersRecommended?: number;
}

export const LOUP_ROLE_ORDER: LoupRole[] = [
  'loup',
  'loup_blanc',
  'voyante',
  'sorciere',
  'chasseur',
  'garde',
  'cupidon',
  'corbeau',
  'ancien',
  'idiot',
  'villageois',
];

export const LOUP_OPTIONAL_ROLES: LoupOptionalRole[] = [
  'voyante',
  'sorciere',
  'chasseur',
  'garde',
  'cupidon',
  'corbeau',
  'ancien',
  'idiot',
  'loup_blanc',
];

export const DEFAULT_LOUP_ENABLED_ROLES: LoupOptionalRole[] = [
  'voyante',
  'sorciere',
  'chasseur',
  'garde',
  'cupidon',
  'corbeau',
  'ancien',
  'idiot',
  'loup_blanc',
];

export const LOUP_ROLES_META: Record<LoupRole, LoupRoleMeta> = {
  loup: {
    id: 'loup',
    name: 'Loup-Garou',
    camp: 'loups',
    shortPower: 'Dévore une victime chaque nuit',
    description:
      'Chaque nuit, tu choisis secrètement une victime avec ta meute. Le jour, bluffe pour ne pas te faire démasquer !',
    accent: '#FF6B57',
  },
  loup_blanc: {
    id: 'loup_blanc',
    name: 'Loup Blanc',
    camp: 'loup_blanc',
    shortPower: 'Loup solitaire (1 nuit sur 2)',
    description:
      'Tu chasses avec les loups, mais une nuit sur deux tu peux éliminer un autre loup. Ton but : rester le dernier survivant !',
    accent: '#E2E8F0',
    minPlayersRecommended: 7,
  },
  voyante: {
    id: 'voyante',
    name: 'Voyante',
    camp: 'village',
    shortPower: 'Révèle un rôle chaque nuit',
    description:
      'Chaque nuit, tu sondes discrètement un joueur pour découvrir son vrai rôle. Aide le village sans te faire repérer.',
    accent: '#A78BFA',
  },
  sorciere: {
    id: 'sorciere',
    name: 'Sorcière',
    camp: 'village',
    shortPower: '1 potion de vie · 1 de mort',
    description:
      'Tu découvres la victime des loups chaque nuit. Tu as une potion pour la sauver et une autre pour éliminer qui tu veux.',
    accent: '#34D399',
  },
  chasseur: {
    id: 'chasseur',
    name: 'Chasseur',
    camp: 'village',
    shortPower: 'Emporte un joueur en mourant',
    description:
      'Si tu es éliminé (de nuit ou par vote du village), tu tires immédiatement une dernière balle sur le joueur de ton choix !',
    accent: '#FB923C',
  },
  garde: {
    id: 'garde',
    name: 'Salvateur',
    camp: 'village',
    shortPower: 'Protège un joueur chaque nuit',
    description:
      'Chaque nuit, tu protèges un joueur contre l’attaque des loups. Tu ne peux pas protéger deux nuits de suite la même personne.',
    accent: '#38BDF8',
  },
  cupidon: {
    id: 'cupidon',
    name: 'Cupidon',
    camp: 'village',
    shortPower: 'Lie deux Amoureux (nuit 1)',
    description:
      'Lors de la première nuit, tu désignes deux Amoureux. Si l’un meurt, l’autre meurt aussitôt de chagrin !',
    accent: '#F472B6',
  },
  corbeau: {
    id: 'corbeau',
    name: 'Corbeau',
    camp: 'village',
    shortPower: 'Ajoute +2 votes au lever du jour',
    description:
      'Chaque nuit, tu déposes une plume maudite sur un suspect : il commence le vote du village avec +2 voix contre lui.',
    accent: '#818CF8',
  },
  ancien: {
    id: 'ancien',
    name: 'Ancien',
    camp: 'village',
    shortPower: 'Résiste à 1ʳᵉ attaque des loups',
    description:
      'Ta sagesse te permet de survivre à ta toute première attaque nocturne des loups-garous.',
    accent: '#F5B841',
  },
  idiot: {
    id: 'idiot',
    name: 'Idiot du Village',
    camp: 'village',
    shortPower: 'Survit au 1ᵉʳ vote du village',
    description:
      'Si le village vote contre toi, ton innocence éclate : tu es gracié et restes en vie, mais tu perds le droit de vote.',
    accent: '#FACC15',
  },
  villageois: {
    id: 'villageois',
    name: 'Villageois',
    camp: 'village',
    shortPower: 'Enquête et vote le jour',
    description:
      'Tu n’as pas de pouvoir spécial, mais ton sens de l’observation et ton vote sont essentiels pour démasquer les loups.',
    accent: '#94A3B8',
  },
};

export const LOUP_CAMP_LABEL: Record<LoupCamp, { label: string; color: string }> = {
  village: { label: 'Camp du Village', color: '#34D399' },
  loups: { label: 'Meute des Loups', color: '#FF6B57' },
  amoureux: { label: 'Les Amoureux', color: '#F472B6' },
  loup_blanc: { label: 'Loup Blanc', color: '#E2E8F0' },
};

export const QUI_IDEAS: string[] = [
  'Qui de nous survivrait le moins longtemps dans une forêt ?',
  'Qui de nous oublierait son passeport à l’aéroport ?',
  'Qui de nous finirait millionaire par pur hasard ?',
  'Qui de nous pleurerait devant une pub de yaourt ?',
  'Qui de nous enverrait un message au mauvais destinataire ?',
  'Qui de nous deviendrait le méchant dans un film ?',
  'Qui de nous passerait 3 heures à choisir un film sans rien regarder ?',
  'Qui de nous adopterait un raton laveur en cachette ?',
  'Qui de nous gagnerait une émission de téléréalité ?',
  'Qui de nous appellerait les secours pour une araignée ?',
  'Qui de nous perdrait ses clés deux fois dans la même journée ?',
  'Qui de nous rirait au pire moment possible ?',
  'Qui de nous finirait par vivre dans un van au bout du monde ?',
  'Qui de nous mentirait pour éviter une soirée ?',
  'Qui de nous réussirait à négocier une baguette gratuite ?',
  'Qui de nous ferait tomber son téléphone dans les toilettes ?',
];

/**
 * Construit un paquet de rôles équilibré selon le nombre de joueurs
 * (sans Petite Fille, inadaptée au jeu en ligne).
 */
export function buildLoupDeck(playerCount: number, enabledRoles: LoupOptionalRole[]): LoupRole[] {
  const count = Math.max(4, Math.min(12, playerCount));
  const enabled = new Set(enabledRoles);

  // Nombre de loups équilibré selon la taille du salon
  const totalWolves = count >= 9 ? 3 : count >= 6 ? 2 : 1;
  const deck: LoupRole[] = [];

  if (totalWolves >= 2 && count >= 7 && enabled.has('loup_blanc')) {
    deck.push('loup_blanc');
    for (let i = 1; i < totalWolves; i++) deck.push('loup');
  } else {
    for (let i = 0; i < totalWolves; i++) deck.push('loup');
  }

  // Ordre de priorité des rôles du village pour un gameplay online fun et équilibré
  const villagePriority: LoupOptionalRole[] = [
    'voyante',
    'sorciere',
    'chasseur',
    'garde',
    'cupidon',
    'corbeau',
    'ancien',
    'idiot',
  ];

  // Garde au moins 1 créneau Villageois dès 7 joueurs si beaucoup de rôles actifs
  const maxSpecials = count <= 5 ? count - totalWolves : Math.max(2, count - totalWolves - (count >= 8 ? 1 : 0));
  let added = 0;
  for (const r of villagePriority) {
    if (added >= maxSpecials) break;
    if (!enabled.has(r)) continue;
    // Cupidon est plus drôle dès 5 joueurs
    if (r === 'cupidon' && count < 5) continue;
    deck.push(r);
    added++;
  }

  while (deck.length < count) {
    deck.push('villageois');
  }
  return deck.slice(0, count);
}
