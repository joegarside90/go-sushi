import { getMakiIcons, getNigiriBasePoints, isNigiri } from './cards';
import type { PlayedSlot, PlayerState, RoundCategoryScores, RoundSummary } from './types';

export function countCardTypeInSlots(slots: PlayedSlot[], type: string): number {
  let count = 0;
  for (const slot of slots) {
    if (slot.kind === 'card' && slot.card.type === type) {
      count += 1;
    }
  }
  return count;
}

export function countMakiIcons(slots: PlayedSlot[]): number {
  let total = 0;
  for (const slot of slots) {
    if (slot.kind === 'card') {
      total += getMakiIcons(slot.card.type);
    }
  }
  return total;
}

export function scoreTempura(slots: PlayedSlot[]): number {
  const count = countCardTypeInSlots(slots, 'tempura');
  return Math.floor(count / 2) * 5;
}

export function scoreSashimi(slots: PlayedSlot[]): number {
  const count = countCardTypeInSlots(slots, 'sashimi');
  return Math.floor(count / 3) * 10;
}

const DUMPLING_TABLE = [0, 1, 3, 6, 10, 15] as const;

export function scoreDumpling(slots: PlayedSlot[]): number {
  const count = countCardTypeInSlots(slots, 'dumpling');
  return DUMPLING_TABLE[Math.min(count, 5)];
}

/**
 * Scores Nigiri and Wasabi using explicit pairing tracked in PlayedSlot[].
 * - Unpaired Wasabi = 0 pts.
 * - Paired Wasabi + Nigiri = 3x Nigiri base value.
 * - Unpaired Nigiri (played without an available Wasabi) = 1x base value.
 */
export function scoreNigiriAndWasabi(slots: PlayedSlot[]): number {
  let points = 0;
  for (const slot of slots) {
    if (slot.kind === 'wasabi') {
      if (slot.pairedNigiri) {
        points += getNigiriBasePoints(slot.pairedNigiri.type) * 3;
      }
    } else if (isNigiri(slot.card.type)) {
      points += getNigiriBasePoints(slot.card.type);
    }
  }
  return points;
}

/**
 * Scores Maki Rolls across all players:
 * - Players with 0 Maki icons cannot place.
 * - Most icons = 6 pts. If tied for 1st, split 6 pts evenly (floor) and NO 2nd place points.
 * - 2nd most icons = 3 pts. If tied for 2nd, split 3 pts evenly (floor).
 */
export function scoreMakiRolls(
  entries: Array<{ playerId: string; makiIcons: number }>
): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const e of entries) {
    scores[e.playerId] = 0;
  }

  const eligible = entries.filter((e) => e.makiIcons > 0);
  if (eligible.length === 0) {
    return scores;
  }

  const maxIcons = Math.max(...eligible.map((e) => e.makiIcons));
  const firstPlace = eligible.filter((e) => e.makiIcons === maxIcons);
  const firstPoints = Math.floor(6 / firstPlace.length);

  for (const p of firstPlace) {
    scores[p.playerId] = firstPoints;
  }

  // If there is a tie for 1st place, no 2nd place points are awarded
  if (firstPlace.length > 1) {
    return scores;
  }

  const remaining = eligible.filter((e) => e.makiIcons < maxIcons);
  if (remaining.length === 0) {
    return scores;
  }

  const secondMax = Math.max(...remaining.map((e) => e.makiIcons));
  const secondPlace = remaining.filter((e) => e.makiIcons === secondMax);
  const secondPoints = Math.floor(3 / secondPlace.length);

  for (const p of secondPlace) {
    scores[p.playerId] = secondPoints;
  }

  return scores;
}

/**
 * Scores Puddings at the end of Round 3:
 * - Most puddings = +6 pts (split ties evenly, rounded down).
 * - Fewest puddings = -6 pts (split ties evenly, rounded down toward zero, e.g., -Math.floor(6 / count)).
 * - If all players have the same number of puddings, nobody gains or loses points.
 * - 2-player rule: Do NOT award negative points for fewest puddings.
 */
export function scorePuddings(
  entries: Array<{ playerId: string; puddings: number }>
): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const e of entries) {
    scores[e.playerId] = 0;
  }

  if (entries.length === 0) {
    return scores;
  }

  const counts = entries.map((e) => e.puddings);
  const maxPuddings = Math.max(...counts);
  const minPuddings = Math.min(...counts);

  // If everyone has the exact same pudding count, no points awarded or deducted
  if (maxPuddings === minPuddings) {
    return scores;
  }

  const mostPlayers = entries.filter((e) => e.puddings === maxPuddings);
  const mostPoints = Math.floor(6 / mostPlayers.length);
  for (const p of mostPlayers) {
    scores[p.playerId] += mostPoints;
  }

  // 2-player special rule: no negative points for fewest puddings
  if (entries.length === 2) {
    return scores;
  }

  const fewestPlayers = entries.filter((e) => e.puddings === minPuddings);
  const fewestPenalty = -Math.floor(6 / fewestPlayers.length);
  for (const p of fewestPlayers) {
    scores[p.playerId] += fewestPenalty;
  }

  return scores;
}

export function scoreRound(
  players: PlayerState[],
  roundNumber: number
): RoundSummary {
  const isFinalRound = roundNumber === 3;

  const makiEntries = players.map((p) => ({
    playerId: p.id,
    makiIcons: countMakiIcons(p.playedSlots),
  }));
  const makiScores = scoreMakiRolls(makiEntries);

  const puddingScores = isFinalRound
    ? scorePuddings(players.map((p) => ({ playerId: p.id, puddings: p.puddings })))
    : Object.fromEntries(players.map((p) => [p.id, 0]));

  const scores: RoundCategoryScores[] = players.map((p) => {
    const tempura = scoreTempura(p.playedSlots);
    const sashimi = scoreSashimi(p.playedSlots);
    const dumpling = scoreDumpling(p.playedSlots);
    const maki = makiScores[p.id] ?? 0;
    const makiIcons = countMakiIcons(p.playedSlots);
    const nigiriWasabi = scoreNigiriAndWasabi(p.playedSlots);
    const pudding = puddingScores[p.id] ?? 0;
    const roundTotal = tempura + sashimi + dumpling + maki + nigiriWasabi + pudding;

    return {
      playerId: p.id,
      playerName: p.name,
      tempura,
      sashimi,
      dumpling,
      maki,
      makiIcons,
      nigiriWasabi,
      pudding,
      puddingCount: p.puddings,
      roundTotal,
      cumulativeTotal: p.totalScore + roundTotal,
    };
  });

  return {
    roundNumber,
    scores,
    isFinalRound,
  };
}
