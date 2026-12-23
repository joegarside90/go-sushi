import type { Card, CardType, NigiriType } from './types';

export interface CardMeta {
  type: CardType;
  label: string;
  shortLabel: string;
  pointBadge: string;
  ruleHint: string;
  countInDeck: number;
  makiIcons?: number;
  nigiriPoints?: number;
  bgClass: string;
  borderClass: string;
  badgeBgClass: string;
  accentHex: string;
}

export const CARD_METADATA: Record<CardType, CardMeta> = {
  tempura: {
    type: 'tempura',
    label: 'Tempura',
    shortLabel: 'Tempura',
    pointBadge: 'x2 = 5',
    ruleHint: '2 cards = 5 pts',
    countInDeck: 14,
    bgClass: 'bg-purple-100',
    borderClass: 'border-purple-400',
    badgeBgClass: 'bg-purple-600 text-white',
    accentHex: '#9333ea',
  },
  sashimi: {
    type: 'sashimi',
    label: 'Sashimi',
    shortLabel: 'Sashimi',
    pointBadge: 'x3 = 10',
    ruleHint: '3 cards = 10 pts',
    countInDeck: 14,
    bgClass: 'bg-emerald-100',
    borderClass: 'border-emerald-400',
    badgeBgClass: 'bg-emerald-600 text-white',
    accentHex: '#059669',
  },
  dumpling: {
    type: 'dumpling',
    label: 'Dumpling',
    shortLabel: 'Dumpling',
    pointBadge: '1·3·6·10·15',
    ruleHint: 'More = bigger points!',
    countInDeck: 14,
    bgClass: 'bg-sky-100',
    borderClass: 'border-sky-400',
    badgeBgClass: 'bg-sky-600 text-white',
    accentHex: '#0284c7',
  },
  maki_1: {
    type: 'maki_1',
    label: 'Maki Roll (1)',
    shortLabel: '1 Maki',
    pointBadge: '1 Roll',
    ruleHint: 'Most = 6, 2nd = 3',
    countInDeck: 6,
    makiIcons: 1,
    bgClass: 'bg-rose-100',
    borderClass: 'border-rose-400',
    badgeBgClass: 'bg-rose-600 text-white',
    accentHex: '#e11d48',
  },
  maki_2: {
    type: 'maki_2',
    label: 'Maki Roll (2)',
    shortLabel: '2 Maki',
    pointBadge: '2 Rolls',
    ruleHint: 'Most = 6, 2nd = 3',
    countInDeck: 12,
    makiIcons: 2,
    bgClass: 'bg-rose-100',
    borderClass: 'border-rose-500',
    badgeBgClass: 'bg-rose-600 text-white',
    accentHex: '#e11d48',
  },
  maki_3: {
    type: 'maki_3',
    label: 'Maki Roll (3)',
    shortLabel: '3 Maki',
    pointBadge: '3 Rolls',
    ruleHint: 'Most = 6, 2nd = 3',
    countInDeck: 8,
    makiIcons: 3,
    bgClass: 'bg-red-100',
    borderClass: 'border-red-500',
    badgeBgClass: 'bg-red-600 text-white',
    accentHex: '#dc2626',
  },
  nigiri_egg: {
    type: 'nigiri_egg',
    label: 'Egg Nigiri',
    shortLabel: 'Egg',
    pointBadge: '1 pt',
    ruleHint: '1 pt (3 on Wasabi)',
    countInDeck: 5,
    nigiriPoints: 1,
    bgClass: 'bg-amber-100',
    borderClass: 'border-amber-400',
    badgeBgClass: 'bg-amber-500 text-slate-950',
    accentHex: '#f59e0b',
  },
  nigiri_salmon: {
    type: 'nigiri_salmon',
    label: 'Salmon Nigiri',
    shortLabel: 'Salmon',
    pointBadge: '2 pts',
    ruleHint: '2 pts (6 on Wasabi)',
    countInDeck: 10,
    nigiriPoints: 2,
    bgClass: 'bg-orange-100',
    borderClass: 'border-orange-400',
    badgeBgClass: 'bg-orange-500 text-white',
    accentHex: '#f97316',
  },
  nigiri_squid: {
    type: 'nigiri_squid',
    label: 'Squid Nigiri',
    shortLabel: 'Squid',
    pointBadge: '3 pts',
    ruleHint: '3 pts (9 on Wasabi)',
    countInDeck: 5,
    nigiriPoints: 3,
    bgClass: 'bg-yellow-100',
    borderClass: 'border-yellow-500',
    badgeBgClass: 'bg-yellow-600 text-white',
    accentHex: '#ca8a04',
  },
  wasabi: {
    type: 'wasabi',
    label: 'Wasabi',
    shortLabel: 'Wasabi',
    pointBadge: 'x3 Nigiri',
    ruleHint: 'Triples next Nigiri!',
    countInDeck: 6,
    bgClass: 'bg-lime-100',
    borderClass: 'border-lime-500',
    badgeBgClass: 'bg-lime-600 text-white',
    accentHex: '#65a30d',
  },
  chopsticks: {
    type: 'chopsticks',
    label: 'Chopsticks',
    shortLabel: 'Chopsticks',
    pointBadge: 'Pick 2',
    ruleHint: 'Swap for 2 next turn',
    countInDeck: 4,
    bgClass: 'bg-teal-100',
    borderClass: 'border-teal-500',
    badgeBgClass: 'bg-teal-600 text-white',
    accentHex: '#0d9488',
  },
  pudding: {
    type: 'pudding',
    label: 'Pudding',
    shortLabel: 'Pudding',
    pointBadge: 'End +6/-6',
    ruleHint: 'Keep for Round 3!',
    countInDeck: 10,
    bgClass: 'bg-pink-100',
    borderClass: 'border-pink-400',
    badgeBgClass: 'bg-pink-500 text-white',
    accentHex: '#ec4899',
  },
};

export function isNigiri(type: CardType): type is NigiriType {
  return type === 'nigiri_egg' || type === 'nigiri_salmon' || type === 'nigiri_squid';
}

export function getNigiriBasePoints(type: CardType): number {
  return CARD_METADATA[type].nigiriPoints ?? 0;
}

export function getMakiIcons(type: CardType): number {
  return CARD_METADATA[type].makiIcons ?? 0;
}

export function cardsPerPlayer(playerCount: number): number {
  switch (playerCount) {
    case 2:
      return 10;
    case 3:
      return 9;
    case 4:
      return 8;
    case 5:
      return 7;
    default:
      throw new Error(`Sushi Go supports 2 to 5 players, got ${playerCount}`);
  }
}

/** Builds the exact 108-card Sushi Go! deck */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  let seq = 1;
  (Object.keys(CARD_METADATA) as CardType[]).forEach((type) => {
    const count = CARD_METADATA[type].countInDeck;
    for (let i = 0; i < count; i++) {
      deck.push({
        id: `${type}_${seq++}`,
        type,
      });
    }
  });
  return deck;
}

/** Fisher-Yates shuffle returning a new array */
export function shuffleDeck(cards: Card[], rng: () => number = Math.random): Card[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
