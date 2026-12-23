export type CardType =
  | 'tempura'
  | 'sashimi'
  | 'dumpling'
  | 'maki_1'
  | 'maki_2'
  | 'maki_3'
  | 'nigiri_egg'
  | 'nigiri_salmon'
  | 'nigiri_squid'
  | 'wasabi'
  | 'chopsticks'
  | 'pudding';

export type NigiriType = 'nigiri_egg' | 'nigiri_salmon' | 'nigiri_squid';

export interface Card {
  id: string;
  type: CardType;
}

export type PlayedSlot =
  | { kind: 'card'; card: Card }
  | { kind: 'wasabi'; wasabi: Card; pairedNigiri: Card | null };

export interface PlayerConfig {
  id: string;
  name: string;
  isBot: boolean;
}

export interface PlayerState {
  id: string;
  name: string;
  isBot: boolean;
  hand: Card[];
  playedSlots: PlayedSlot[];
  /** Persistent puddings collected across completed rounds + current round */
  puddings: number;
  /** Cumulative score across completed rounds */
  totalScore: number;
}

export interface TurnPick {
  playerId: string;
  cardIndex: number;
  secondCardIndex: number | null;
  useChopsticks: boolean;
  quip?: string;
}

export interface TurnRevealItem {
  playerId: string;
  playerName: string;
  isBot: boolean;
  playedCards: Card[];
  usedChopsticks: boolean;
  pairedWithWasabi: boolean;
  quip?: string;
}

export interface RoundCategoryScores {
  playerId: string;
  playerName: string;
  tempura: number;
  sashimi: number;
  dumpling: number;
  maki: number;
  makiIcons: number;
  nigiriWasabi: number;
  pudding: number;
  puddingCount: number;
  roundTotal: number;
  cumulativeTotal: number;
}

export interface RoundSummary {
  roundNumber: number;
  scores: RoundCategoryScores[];
  isFinalRound: boolean;
}

export type GamePhase =
  | 'setup'
  | 'handoff'
  | 'turn'
  | 'bot_thinking'
  | 'reveal'
  | 'round_summary'
  | 'game_over';

export interface GameState {
  phase: GamePhase;
  round: number; // 1..3
  turn: number; // 1..cardsPerPlayer
  totalTurnsInRound: number;
  deck: Card[];
  players: PlayerState[];
  /** Index of the player currently picking in this turn */
  activePlayerIndex: number;
  /** Pending picks collected for the current turn before simultaneous reveal */
  pendingPicks: Record<string, TurnPick>;
  /** Last simultaneous reveal items */
  lastReveal: TurnRevealItem[];
  /** History of completed round summaries */
  roundSummaries: RoundSummary[];
}
