import { cardsPerPlayer, createDeck, isNigiri, shuffleDeck } from './cards';
import { scoreRound } from './scoring';
import type {
  Card,
  GamePhase,
  GameState,
  PlayedSlot,
  PlayerConfig,
  PlayerState,
  TurnPick,
  TurnRevealItem,
} from './types';

export function hasAvailableChopsticks(slots: PlayedSlot[]): boolean {
  return slots.some((slot) => slot.kind === 'card' && slot.card.type === 'chopsticks');
}

export function hasUnpairedWasabi(slots: PlayedSlot[]): boolean {
  return slots.some((slot) => slot.kind === 'wasabi' && slot.pairedNigiri === null);
}

/**
 * A player may activate Chopsticks if:
 * 1. They already have a Chopsticks card in their played area (from a previous turn), AND
 * 2. Their current hand has at least 2 cards.
 */
export function canUseChopsticks(player: PlayerState): boolean {
  return player.hand.length >= 2 && hasAvailableChopsticks(player.playedSlots);
}

export function validatePick(player: PlayerState, pick: TurnPick): boolean {
  const handSize = player.hand.length;
  if (!Number.isInteger(pick.cardIndex) || pick.cardIndex < 0 || pick.cardIndex >= handSize) {
    return false;
  }

  if (pick.useChopsticks) {
    if (!canUseChopsticks(player)) {
      return false;
    }
    if (
      pick.secondCardIndex === null ||
      !Number.isInteger(pick.secondCardIndex) ||
      pick.secondCardIndex < 0 ||
      pick.secondCardIndex >= handSize ||
      pick.secondCardIndex === pick.cardIndex
    ) {
      return false;
    }
  } else if (pick.secondCardIndex !== null) {
    return false;
  }

  return true;
}

/**
 * Places a single card into a player's playedSlots, handling Wasabi pairing explicitly.
 * Returns { updatedSlots, pairedWithWasabi }.
 */
export function placeCardInPlayedArea(
  slots: PlayedSlot[],
  card: Card
): { updatedSlots: PlayedSlot[]; pairedWithWasabi: boolean } {
  const nextSlots = slots.map((slot) =>
    slot.kind === 'wasabi' ? { ...slot } : slot
  );

  if (card.type === 'wasabi') {
    nextSlots.push({ kind: 'wasabi', wasabi: card, pairedNigiri: null });
    return { updatedSlots: nextSlots, pairedWithWasabi: false };
  }

  if (isNigiri(card.type)) {
    const unpairedIdx = nextSlots.findIndex(
      (slot) => slot.kind === 'wasabi' && slot.pairedNigiri === null
    );
    if (unpairedIdx !== -1) {
      const target = nextSlots[unpairedIdx];
      if (target.kind === 'wasabi') {
        nextSlots[unpairedIdx] = {
          kind: 'wasabi',
          wasabi: target.wasabi,
          pairedNigiri: card,
        };
        return { updatedSlots: nextSlots, pairedWithWasabi: true };
      }
    }
  }

  nextSlots.push({ kind: 'card', card });
  return { updatedSlots: nextSlots, pairedWithWasabi: false };
}

function getPhaseForPlayer(player: PlayerState): GamePhase {
  return player.isBot ? 'bot_thinking' : 'handoff';
}

function dealRoundHands(
  players: PlayerState[],
  deck: Card[]
): { players: PlayerState[]; remainingDeck: Card[]; handSize: number } {
  const handSize = cardsPerPlayer(players.length);
  const nextDeck = [...deck];

  const updatedPlayers = players.map((p) => {
    const hand = nextDeck.splice(0, handSize);
    return {
      ...p,
      hand,
      playedSlots: [],
    };
  });

  return {
    players: updatedPlayers,
    remainingDeck: nextDeck,
    handSize,
  };
}

export function createGame(
  configs: PlayerConfig[],
  rng: () => number = Math.random
): GameState {
  if (configs.length < 2 || configs.length > 5) {
    throw new Error(`Sushi Go requires 2 to 5 players, received ${configs.length}`);
  }

  const shuffled = shuffleDeck(createDeck(), rng);
  const initialPlayers: PlayerState[] = configs.map((cfg) => ({
    id: cfg.id,
    name: cfg.name.trim() || 'Chef',
    isBot: cfg.isBot,
    hand: [],
    playedSlots: [],
    puddings: 0,
    totalScore: 0,
  }));

  const { players, remainingDeck, handSize } = dealRoundHands(initialPlayers, shuffled);

  return {
    phase: getPhaseForPlayer(players[0]),
    round: 1,
    turn: 1,
    totalTurnsInRound: handSize,
    deck: remainingDeck,
    players,
    activePlayerIndex: 0,
    pendingPicks: {},
    lastReveal: [],
    roundSummaries: [],
  };
}

/** Transitions from privacy handoff screen to active player's turn */
export function revealHandForActivePlayer(state: GameState): GameState {
  if (state.phase !== 'handoff') return state;
  return {
    ...state,
    phase: 'turn',
  };
}

/**
 * Records a player's pick for the current turn.
 * If all players have picked, resolves the turn simultaneously and moves to 'reveal'.
 * Otherwise advances to the next player's handoff or bot_thinking phase.
 */
export function submitPick(state: GameState, pick: TurnPick): GameState {
  const activePlayer = state.players[state.activePlayerIndex];
  if (!activePlayer || activePlayer.id !== pick.playerId) {
    throw new Error('Pick submitted for non-active player');
  }
  if (!validatePick(activePlayer, pick)) {
    throw new Error(`Invalid pick for player ${activePlayer.name}`);
  }

  const nextPending: Record<string, TurnPick> = {
    ...state.pendingPicks,
    [pick.playerId]: pick,
  };

  const nextIndex = state.activePlayerIndex + 1;
  if (nextIndex < state.players.length) {
    return {
      ...state,
      pendingPicks: nextPending,
      activePlayerIndex: nextIndex,
      phase: getPhaseForPlayer(state.players[nextIndex]),
    };
  }

  // All players have locked in: resolve simultaneous reveal + hand rotation
  return resolveTurn({
    ...state,
    pendingPicks: nextPending,
  });
}

/**
 * Resolves all pending picks simultaneously:
 * 1. Removes picked card(s) from each player's hand.
 * 2. Places them into playedSlots (applying Wasabi pairing and counting Puddings).
 * 3. If Chopsticks was activated, returns ONE pre-existing Chopsticks card to the player's hand.
 * 4. Passes remaining hands clockwise (player i's hand goes to player (i + 1) % n).
 */
export function resolveTurn(state: GameState): GameState {
  const revealItems: TurnRevealItem[] = [];
  const handsToPass: Card[][] = [];

  const updatedPlayers: PlayerState[] = state.players.map((player) => {
    const pick = state.pendingPicks[player.id];
    if (!pick) {
      throw new Error(`Missing pick for player ${player.id}`);
    }

    const pickedIndices =
      pick.useChopsticks && pick.secondCardIndex !== null
        ? [pick.cardIndex, pick.secondCardIndex]
        : [pick.cardIndex];

    const pickedCards = pickedIndices.map((idx) => player.hand[idx]);
    const pickedIndexSet = new Set(pickedIndices);
    const remainingHand = player.hand.filter((_, idx) => !pickedIndexSet.has(idx));

    // If Chopsticks was used, locate and remove ONE pre-existing Chopsticks BEFORE adding new cards
    // so we never accidentally remove a Chopsticks card that was just played this turn.
    let workingSlots = [...player.playedSlots];
    let returnedChopsticks: Card | null = null;
    if (pick.useChopsticks) {
      const chopIdx = workingSlots.findIndex(
        (slot) => slot.kind === 'card' && slot.card.type === 'chopsticks'
      );
      if (chopIdx === -1) {
        throw new Error(`Player ${player.name} tried to use Chopsticks without one in play`);
      }
      const removedSlot = workingSlots[chopIdx];
      if (removedSlot.kind === 'card') {
        returnedChopsticks = removedSlot.card;
      }
      workingSlots = [
        ...workingSlots.slice(0, chopIdx),
        ...workingSlots.slice(chopIdx + 1),
      ];
    }

    // Place picked card(s) in order and track Wasabi pairing + Pudding count
    let pairedAnyWasabi = false;
    let addedPuddings = 0;

    for (const card of pickedCards) {
      const placed = placeCardInPlayedArea(workingSlots, card);
      workingSlots = placed.updatedSlots;
      if (placed.pairedWithWasabi) {
        pairedAnyWasabi = true;
      }
      if (card.type === 'pudding') {
        addedPuddings += 1;
      }
    }

    // Return the used Chopsticks card to the hand BEFORE passing clockwise
    if (returnedChopsticks) {
      remainingHand.push(returnedChopsticks);
    }

    handsToPass.push(remainingHand);

    revealItems.push({
      playerId: player.id,
      playerName: player.name,
      isBot: player.isBot,
      playedCards: pickedCards,
      usedChopsticks: pick.useChopsticks,
      pairedWithWasabi: pairedAnyWasabi,
      quip: pick.quip,
    });

    return {
      ...player,
      hand: remainingHand,
      playedSlots: workingSlots,
      puddings: player.puddings + addedPuddings,
    };
  });

  // Pass hands clockwise: player i receives the hand from (i - 1 + n) % n
  const n = updatedPlayers.length;
  const rotatedPlayers = updatedPlayers.map((player, idx) => ({
    ...player,
    hand: handsToPass[(idx - 1 + n) % n],
  }));

  return {
    ...state,
    players: rotatedPlayers,
    pendingPicks: {},
    lastReveal: revealItems,
    phase: 'reveal',
  };
}

/**
 * Advances from the simultaneous reveal screen:
 * - If players still have cards in hand, starts the next turn.
 * - If hands are empty, scores the round and moves to 'round_summary'.
 */
export function advanceAfterReveal(state: GameState): GameState {
  if (state.phase !== 'reveal') return state;

  const cardsLeft = state.players[0]?.hand.length ?? 0;
  if (cardsLeft > 0) {
    return {
      ...state,
      turn: state.turn + 1,
      activePlayerIndex: 0,
      phase: getPhaseForPlayer(state.players[0]),
    };
  }

  // Round is complete! Score it.
  const summary = scoreRound(state.players, state.round);
  const scoreMap = new Map(summary.scores.map((s) => [s.playerId, s.cumulativeTotal]));

  const scoredPlayers = state.players.map((p) => ({
    ...p,
    totalScore: scoreMap.get(p.id) ?? p.totalScore,
  }));

  return {
    ...state,
    players: scoredPlayers,
    roundSummaries: [...state.roundSummaries, summary],
    phase: 'round_summary',
  };
}

/**
 * Advances from end-of-round summary:
 * - After Round 1 or 2: deals fresh hands from the remaining deck (keeping Puddings!) and starts next round.
 * - After Round 3: transitions to 'game_over'.
 */
export function advanceAfterRoundSummary(state: GameState): GameState {
  if (state.phase !== 'round_summary') return state;

  if (state.round >= 3) {
    return {
      ...state,
      phase: 'game_over',
    };
  }

  const nextRound = state.round + 1;
  const { players, remainingDeck, handSize } = dealRoundHands(state.players, state.deck);

  return {
    ...state,
    round: nextRound,
    turn: 1,
    totalTurnsInRound: handSize,
    deck: remainingDeck,
    players,
    activePlayerIndex: 0,
    pendingPicks: {},
    lastReveal: [],
    phase: getPhaseForPlayer(players[0]),
  };
}

/**
 * Returns the winning player(s) at the end of the game.
 * Official tie-breaker: most Puddings.
 */
export function getWinners(players: PlayerState[]): PlayerState[] {
  if (players.length === 0) return [];
  const maxScore = Math.max(...players.map((p) => p.totalScore));
  const topScorers = players.filter((p) => p.totalScore === maxScore);
  if (topScorers.length === 1) return topScorers;

  const maxPuddings = Math.max(...topScorers.map((p) => p.puddings));
  return topScorers.filter((p) => p.puddings === maxPuddings);
}
