import { describe, expect, it } from 'vitest';
import {
  advanceAfterReveal,
  advanceAfterRoundSummary,
  canUseChopsticks,
  cardsPerPlayer,
  createDeck,
  createGame,
  placeCardInPlayedArea,
  scoreDumpling,
  scoreMakiRolls,
  scoreNigiriAndWasabi,
  scorePuddings,
  scoreRound,
  scoreSashimi,
  scoreTempura,
  submitPick,
  validatePick,
  type Card,
  type CardType,
  type GameState,
  type PlayedSlot,
  type PlayerState,
} from '../index';

function card(type: CardType, id?: string): Card {
  return { id: id ?? `${type}_${Math.random().toString(36).slice(2, 7)}`, type };
}

function buildSlots(types: CardType[]): PlayedSlot[] {
  let slots: PlayedSlot[] = [];
  for (const t of types) {
    slots = placeCardInPlayedArea(slots, card(t)).updatedSlots;
  }
  return slots;
}

describe('Deck & Setup', () => {
  it('builds the exact 108-card Sushi Go! deck', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(108);

    const counts: Record<string, number> = {};
    for (const c of deck) {
      counts[c.type] = (counts[c.type] ?? 0) + 1;
    }

    expect(counts).toEqual({
      tempura: 14,
      sashimi: 14,
      dumpling: 14,
      maki_2: 12,
      maki_3: 8,
      maki_1: 6,
      nigiri_salmon: 10,
      nigiri_squid: 5,
      nigiri_egg: 5,
      wasabi: 6,
      chopsticks: 4,
      pudding: 10,
    });
  });

  it('deals the exact number of cards for 2 to 5 players', () => {
    expect(cardsPerPlayer(2)).toBe(10);
    expect(cardsPerPlayer(3)).toBe(9);
    expect(cardsPerPlayer(4)).toBe(8);
    expect(cardsPerPlayer(5)).toBe(7);
  });
});

describe('Wasabi & Nigiri Pairing', () => {
  it('only triples the next single Nigiri played after Wasabi', () => {
    // Wasabi -> Salmon (6) -> Squid (3, NOT tripled)
    const slots = buildSlots(['wasabi', 'nigiri_salmon', 'nigiri_squid']);
    expect(slots).toHaveLength(2);
    expect(slots[0].kind).toBe('wasabi');
    if (slots[0].kind === 'wasabi') {
      expect(slots[0].pairedNigiri?.type).toBe('nigiri_salmon');
    }
    expect(slots[1].kind).toBe('card');
    expect(scoreNigiriAndWasabi(slots)).toBe(2 * 3 + 3);
  });

  it('scores unpaired Wasabi as 0 points', () => {
    const slots = buildSlots(['wasabi', 'tempura', 'wasabi']);
    expect(scoreNigiriAndWasabi(slots)).toBe(0);
  });

  it('does NOT triple a Nigiri played before Wasabi', () => {
    // Squid (3) played BEFORE Wasabi (unpaired = 0)
    const slots = buildSlots(['nigiri_squid', 'wasabi']);
    expect(slots).toHaveLength(2);
    expect(slots[0].kind).toBe('card');
    expect(slots[1].kind).toBe('wasabi');
    if (slots[1].kind === 'wasabi') {
      expect(slots[1].pairedNigiri).toBeNull();
    }
    expect(scoreNigiriAndWasabi(slots)).toBe(3);
  });

  it('handles multiple Wasabis pairing in order', () => {
    const slots = buildSlots([
      'wasabi',
      'wasabi',
      'nigiri_egg',    // 1 * 3 = 3
      'nigiri_squid',  // 3 * 3 = 9
      'nigiri_salmon', // 2 * 1 = 2 (no unpaired wasabi left)
    ]);
    expect(scoreNigiriAndWasabi(slots)).toBe(3 + 9 + 2);
  });
});

describe('Maki Roll Tie-Splitting', () => {
  it('awards 6 pts for 1st and 3 pts for 2nd', () => {
    const scores = scoreMakiRolls([
      { playerId: 'p1', makiIcons: 5 },
      { playerId: 'p2', makiIcons: 3 },
      { playerId: 'p3', makiIcons: 1 },
    ]);
    expect(scores).toEqual({ p1: 6, p2: 3, p3: 0 });
  });

  it('splits 6 pts on 1st-place tie and awards NO 2nd-place points', () => {
    const scores = scoreMakiRolls([
      { playerId: 'p1', makiIcons: 4 },
      { playerId: 'p2', makiIcons: 4 },
      { playerId: 'p3', makiIcons: 3 },
    ]);
    expect(scores).toEqual({ p1: 3, p2: 3, p3: 0 });
  });

  it('floors split points on 4-way 1st-place tie (6/4 = 1 each, no 2nd)', () => {
    const scores = scoreMakiRolls([
      { playerId: 'p1', makiIcons: 2 },
      { playerId: 'p2', makiIcons: 2 },
      { playerId: 'p3', makiIcons: 2 },
      { playerId: 'p4', makiIcons: 2 },
      { playerId: 'p5', makiIcons: 1 },
    ]);
    expect(scores).toEqual({ p1: 1, p2: 1, p3: 1, p4: 1, p5: 0 });
  });

  it('splits 3 pts on 2nd-place tie (rounded down)', () => {
    const scores = scoreMakiRolls([
      { playerId: 'p1', makiIcons: 6 },
      { playerId: 'p2', makiIcons: 2 },
      { playerId: 'p3', makiIcons: 2 },
    ]);
    expect(scores).toEqual({ p1: 6, p2: 1, p3: 1 });
  });

  it('prevents players with 0 Maki icons from placing', () => {
    const scores = scoreMakiRolls([
      { playerId: 'p1', makiIcons: 2 },
      { playerId: 'p2', makiIcons: 0 },
      { playerId: 'p3', makiIcons: 0 },
    ]);
    expect(scores).toEqual({ p1: 6, p2: 0, p3: 0 });

    const allZero = scoreMakiRolls([
      { playerId: 'p1', makiIcons: 0 },
      { playerId: 'p2', makiIcons: 0 },
    ]);
    expect(allZero).toEqual({ p1: 0, p2: 0 });
  });
});

describe('Chopsticks Swap & Rotation', () => {
  function makeTwoPlayerState(p1Hand: Card[], p2Hand: Card[], p1Played: PlayedSlot[] = []): GameState {
    const base = createGame([
      { id: 'p1', name: 'Alice', isBot: false },
      { id: 'p2', name: 'Bob', isBot: false },
    ]);
    return {
      ...base,
      phase: 'turn',
      activePlayerIndex: 0,
      players: [
        { ...base.players[0], hand: p1Hand, playedSlots: p1Played },
        { ...base.players[1], hand: p2Hand, playedSlots: [] },
      ],
    };
  }

  it('cannot be used on the same turn it is played, nor with fewer than 2 cards', () => {
    const chop = card('chopsticks', 'chop_1');
    const state = makeTwoPlayerState(
      [chop, card('tempura', 't1'), card('sashimi', 's1')],
      [card('dumpling', 'd1'), card('maki_2', 'm1'), card('pudding', 'pu1')]
    );

    // Turn 1: Chopsticks is still in hand, not played area
    expect(canUseChopsticks(state.players[0])).toBe(false);
    expect(
      validatePick(state.players[0], {
        playerId: 'p1',
        cardIndex: 0,
        secondCardIndex: 1,
        useChopsticks: true,
      })
    ).toBe(false);

    // Also cannot use Chopsticks if already played but only 1 card left in hand
    const oneCardPlayer: PlayerState = {
      ...state.players[0],
      hand: [card('tempura', 't_last')],
      playedSlots: [{ kind: 'card', card: chop }],
    };
    expect(canUseChopsticks(oneCardPlayer)).toBe(false);
  });

  it('picks 2 cards and returns Chopsticks to the hand BEFORE clockwise rotation', () => {
    const chop = card('chopsticks', 'chop_existing');
    const p1Hand = [
      card('wasabi', 'w1'),
      card('nigiri_squid', 'sq1'),
      card('tempura', 't_rem'),
    ];
    const p2Hand = [
      card('dumpling', 'd1'),
      card('maki_3', 'm3'),
      card('sashimi', 's_rem'),
    ];

    let state = makeTwoPlayerState(p1Hand, p2Hand, [{ kind: 'card', card: chop }]);
    expect(canUseChopsticks(state.players[0])).toBe(true);

    // P1 activates Chopsticks to play Wasabi (idx 0) and Squid Nigiri (idx 1)
    state = submitPick(state, {
      playerId: 'p1',
      cardIndex: 0,
      secondCardIndex: 1,
      useChopsticks: true,
    });

    // P2 picks Dumpling (idx 0)
    state = submitPick(state, {
      playerId: 'p2',
      cardIndex: 0,
      secondCardIndex: null,
      useChopsticks: false,
    });

    expect(state.phase).toBe('reveal');

    // P1 should no longer have Chopsticks in playedSlots, and should have Wasabi paired with Squid!
    const p1 = state.players[0];
    expect(p1.playedSlots).toHaveLength(1);
    expect(p1.playedSlots[0].kind).toBe('wasabi');
    if (p1.playedSlots[0].kind === 'wasabi') {
      expect(p1.playedSlots[0].pairedNigiri?.id).toBe('sq1');
    }

    // Because hands rotated clockwise (P1 -> P2, P2 -> P1):
    // P2 MUST now hold P1's remaining card ('t_rem') AND the returned Chopsticks ('chop_existing')!
    const p2 = state.players[1];
    expect(p2.hand.map((c) => c.id)).toContain('t_rem');
    expect(p2.hand.map((c) => c.id)).toContain('chop_existing');
    expect(p2.hand).toHaveLength(2);

    // And P1 receives P2's remaining 2 cards
    expect(p1.hand.map((c) => c.id)).toEqual(['m3', 's_rem']);
  });
});

describe('Pudding Scoring (2-player vs 3+ players)', () => {
  it('awards +6 to most and 0 (no negative) to fewest in a 2-player game', () => {
    const scores = scorePuddings([
      { playerId: 'p1', puddings: 3 },
      { playerId: 'p2', puddings: 1 },
    ]);
    expect(scores).toEqual({ p1: 6, p2: 0 });
  });

  it('awards 0 to both if tied in a 2-player game', () => {
    const scores = scorePuddings([
      { playerId: 'p1', puddings: 2 },
      { playerId: 'p2', puddings: 2 },
    ]);
    expect(scores).toEqual({ p1: 0, p2: 0 });
  });

  it('awards +6 to most and -6 to fewest in 3+ player games, splitting ties rounded down', () => {
    expect(
      scorePuddings([
        { playerId: 'p1', puddings: 4 },
        { playerId: 'p2', puddings: 2 },
        { playerId: 'p3', puddings: 0 },
      ])
    ).toEqual({ p1: 6, p2: 0, p3: -6 });

    // 2 tied for most (+3 each), 2 tied for fewest (-3 each)
    expect(
      scorePuddings([
        { playerId: 'p1', puddings: 3 },
        { playerId: 'p2', puddings: 3 },
        { playerId: 'p3', puddings: 1 },
        { playerId: 'p4', puddings: 1 },
      ])
    ).toEqual({ p1: 3, p2: 3, p3: -3, p4: -3 });

    // All tied -> 0 for everyone
    expect(
      scorePuddings([
        { playerId: 'p1', puddings: 2 },
        { playerId: 'p2', puddings: 2 },
        { playerId: 'p3', puddings: 2 },
      ])
    ).toEqual({ p1: 0, p2: 0, p3: 0 });
  });

  it('only scores puddings in Round 3 and preserves pudding counts across rounds', () => {
    const base = createGame([
      { id: 'p1', name: 'A', isBot: false },
      { id: 'p2', name: 'B', isBot: false },
      { id: 'p3', name: 'C', isBot: false },
    ]);

    const r1Players: PlayerState[] = base.players.map((p, idx) => ({
      ...p,
      hand: [],
      playedSlots: [],
      puddings: idx === 0 ? 2 : idx === 1 ? 1 : 0,
    }));

    const r1Summary = scoreRound(r1Players, 1);
    expect(r1Summary.scores.map((s) => s.pudding)).toEqual([0, 0, 0]);

    const r3Summary = scoreRound(r1Players, 3);
    expect(r3Summary.scores.map((s) => s.pudding)).toEqual([6, 0, -6]);

    // Verify advancing from Round 1 summary to Round 2 clears playedSlots but keeps puddings
    const afterReveal = advanceAfterReveal({
      ...base,
      phase: 'reveal',
      players: r1Players,
    });
    expect(afterReveal.phase).toBe('round_summary');
    const round2 = advanceAfterRoundSummary(afterReveal);
    expect(round2.round).toBe(2);
    expect(round2.players.map((p) => p.puddings)).toEqual([2, 1, 0]);
    expect(round2.players.every((p) => p.playedSlots.length === 0)).toBe(true);
    expect(round2.players.every((p) => p.hand.length === 9)).toBe(true);
  });
});

describe('Tempura, Sashimi, and Dumpling Scoring', () => {
  it('scores Tempura pairs at 5 pts each', () => {
    expect(scoreTempura(buildSlots(['tempura']))).toBe(0);
    expect(scoreTempura(buildSlots(['tempura', 'tempura']))).toBe(5);
    expect(scoreTempura(buildSlots(['tempura', 'tempura', 'tempura']))).toBe(5);
    expect(scoreTempura(buildSlots(['tempura', 'tempura', 'tempura', 'tempura']))).toBe(10);
  });

  it('scores Sashimi sets of 3 at 10 pts each', () => {
    expect(scoreSashimi(buildSlots(['sashimi', 'sashimi']))).toBe(0);
    expect(scoreSashimi(buildSlots(['sashimi', 'sashimi', 'sashimi']))).toBe(10);
    expect(scoreSashimi(buildSlots(['sashimi', 'sashimi', 'sashimi', 'sashimi']))).toBe(10);
  });

  it('scores Dumplings according to 1, 3, 6, 10, 15 table', () => {
    expect(scoreDumpling(buildSlots([]))).toBe(0);
    expect(scoreDumpling(buildSlots(['dumpling']))).toBe(1);
    expect(scoreDumpling(buildSlots(['dumpling', 'dumpling']))).toBe(3);
    expect(scoreDumpling(buildSlots(['dumpling', 'dumpling', 'dumpling']))).toBe(6);
    expect(scoreDumpling(buildSlots(['dumpling', 'dumpling', 'dumpling', 'dumpling']))).toBe(10);
    expect(
      scoreDumpling(buildSlots(['dumpling', 'dumpling', 'dumpling', 'dumpling', 'dumpling']))
    ).toBe(15);
    expect(
      scoreDumpling(
        buildSlots(['dumpling', 'dumpling', 'dumpling', 'dumpling', 'dumpling', 'dumpling'])
      )
    ).toBe(15);
  });
});
