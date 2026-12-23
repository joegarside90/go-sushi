import {
  CARD_METADATA,
  canUseChopsticks,
  countCardTypeInSlots,
  countMakiIcons,
  getMakiIcons,
  getNigiriBasePoints,
  hasUnpairedWasabi,
  isNigiri,
  validatePick,
  type Card,
  type GameState,
  type PlayedSlot,
  type PlayerState,
  type TurnPick,
} from '../engine';

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const REQUEST_TIMEOUT_MS = 4000;

interface GeminiBotResponse {
  cardIndex: number;
  secondCardIndex: number | null;
  useChopsticks: boolean;
  quip?: string;
}

const FALLBACK_QUIPS: Record<string, string[]> = {
  wasabi_nigiri: [
    'Spicy Wasabi boost — triple points coming right up!',
    'Extra Wasabi kick on that fresh Nigiri!',
  ],
  tempura: [
    'Crispy golden Tempura, my favorite crunchy combo!',
    'Tempura time! Hoping for a tasty pair!',
  ],
  sashimi: [
    'Fresh Sashimi slices — aiming for a trio!',
    'Ooh, shiny Sashimi straight off the conveyor belt!',
  ],
  dumpling: [
    'Steamy Dumplings — the more the merrier!',
    'I can never eat just one Dumpling!',
  ],
  maki: [
    'Rolling up Maki for the big bonus!',
    'Maki rolls coming through, chef style!',
  ],
  pudding: [
    'Saving room for sweet Pudding dessert!',
    'Ooh, Pudding! Never skip dessert!',
  ],
  chopsticks: [
    'Double grab with my trusty Chopsticks!',
    'Quick hands — two tasty treats at once!',
  ],
  default: [
    'Order up! Fresh off the sushi belt!',
    'Yum! That looks delicious on my plate!',
    'A true sushi chef knows a good pick!',
  ],
};

function pickFallbackQuip(card: Card, usedChopsticks: boolean, pairedWasabi: boolean, seed: number): string {
  let bucket = FALLBACK_QUIPS.default;
  if (usedChopsticks) bucket = FALLBACK_QUIPS.chopsticks;
  else if (pairedWasabi) bucket = FALLBACK_QUIPS.wasabi_nigiri;
  else if (card.type === 'tempura') bucket = FALLBACK_QUIPS.tempura;
  else if (card.type === 'sashimi') bucket = FALLBACK_QUIPS.sashimi;
  else if (card.type === 'dumpling') bucket = FALLBACK_QUIPS.dumpling;
  else if (card.type.startsWith('maki_')) bucket = FALLBACK_QUIPS.maki;
  else if (card.type === 'pudding') bucket = FALLBACK_QUIPS.pudding;

  return bucket[Math.abs(seed) % bucket.length];
}

function summarizeSlots(slots: PlayedSlot[]): string[] {
  return slots.map((slot) => {
    if (slot.kind === 'wasabi') {
      return slot.pairedNigiri
        ? `Wasabi+${CARD_METADATA[slot.pairedNigiri.type].shortLabel}`
        : 'Wasabi(unpaired)';
    }
    return CARD_METADATA[slot.card.type].shortLabel;
  });
}

/**
 * Deterministic heuristic evaluation of a single card in hand given game state.
 */
function scoreCardHeuristic(
  card: Card,
  bot: PlayerState,
  state: GameState,
  unpairedWasabi: boolean
): number {
  const turnsLeft = bot.hand.length; // including this turn
  const slots = bot.playedSlots;

  switch (card.type) {
    case 'nigiri_squid':
    case 'nigiri_salmon':
    case 'nigiri_egg': {
      const base = getNigiriBasePoints(card.type);
      if (unpairedWasabi) {
        // Huge priority for pairing Squid (9) or Salmon (6) on Wasabi
        return base * 3 + 1.5;
      }
      return base;
    }

    case 'wasabi': {
      if (turnsLeft <= 1) return -2; // Guaranteed dead on last turn
      if (unpairedWasabi) return 1.2; // Already waiting for a Nigiri
      return turnsLeft >= 4 ? 4.4 : 2.6;
    }

    case 'tempura': {
      const existing = countCardTypeInSlots(slots, 'tempura');
      if (existing % 2 === 1) return 5.4; // Completes a 5-pt pair right now!
      if (turnsLeft <= 1) return 0; // Cannot complete a new pair on last turn
      return turnsLeft >= 3 ? 2.8 : 1.5;
    }

    case 'sashimi': {
      const existing = countCardTypeInSlots(slots, 'sashimi');
      const mod = existing % 3;
      if (mod === 2) return 10.5; // Completes a 10-pt trio right now!
      if (mod === 1) {
        if (turnsLeft < 2) return 0; // Dead sashimi
        return turnsLeft >= 3 ? 4.2 : 2.8;
      }
      // Starting fresh (mod === 0)
      if (turnsLeft < 3) return 0; // Avoid dead Sashimi late in round
      return turnsLeft >= 5 ? 3.2 : 1.8;
    }

    case 'dumpling': {
      const existing = countCardTypeInSlots(slots, 'dumpling');
      if (existing >= 5) return 0; // Capped at 15 pts
      const marginal = [1, 2, 3, 4, 5][existing] ?? 0;
      // Extra weight if building a set early
      return marginal + (existing > 0 ? 0.6 : turnsLeft >= 4 ? 0.9 : 0.2);
    }

    case 'maki_1':
    case 'maki_2':
    case 'maki_3': {
      const icons = getMakiIcons(card.type);
      const myMaki = countMakiIcons(slots);
      const maxOppMaki = Math.max(
        0,
        ...state.players
          .filter((p) => p.id !== bot.id)
          .map((p) => countMakiIcons(p.playedSlots))
      );
      if (myMaki === 0 && icons >= 2) return icons * 1.4 + 0.8;
      if (myMaki + icons > maxOppMaki) return icons * 1.55 + 0.6;
      if (myMaki + icons === maxOppMaki) return icons * 1.25;
      return icons * 0.9;
    }

    case 'pudding': {
      const oppPuddings = state.players
        .filter((p) => p.id !== bot.id)
        .map((p) => p.puddings);
      const minOpp = Math.min(...oppPuddings);
      const maxOpp = Math.max(...oppPuddings);
      const isTwoPlayer = state.players.length === 2;

      let value = 2.4;
      if (state.round === 3) value += 1.2;
      if (!isTwoPlayer && bot.puddings <= minOpp) value += 1.4; // Avoid -6 penalty
      if (bot.puddings >= maxOpp - 1 && bot.puddings <= maxOpp + 1) value += 0.9; // Contest +6
      return value;
    }

    case 'chopsticks': {
      if (turnsLeft <= 2) return 0; // Too late to get value from Chopsticks
      const alreadyHas = countCardTypeInSlots(slots, 'chopsticks') > 0;
      if (alreadyHas) return 0.5;
      return turnsLeft >= 5 ? 2.7 : 1.3;
    }
  }
}

export function chooseLocalHeuristicPick(
  state: GameState,
  bot: PlayerState,
  includeQuip: boolean
): TurnPick {
  const unpairedWasabi = hasUnpairedWasabi(bot.playedSlots);
  const scored = bot.hand.map((card, idx) => ({
    idx,
    card,
    score: scoreCardHeuristic(card, bot, state, unpairedWasabi),
  }));

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);

  let cardIndex = scored[0].idx;
  let secondCardIndex: number | null = null;
  let useChopsticks = false;

  // Consider using Chopsticks if legal and we have a strong pair of picks
  if (canUseChopsticks(bot) && scored.length >= 2) {
    // Check if there is a Wasabi + Nigiri combo in hand!
    const wasabiInHand = scored.find((s) => s.card.type === 'wasabi');
    const bestNigiriInHand = scored.find((s) => isNigiri(s.card.type));
    if (
      wasabiInHand &&
      bestNigiriInHand &&
      getNigiriBasePoints(bestNigiriInHand.card.type) >= 2 &&
      !unpairedWasabi
    ) {
      // Pick Wasabi first so it pairs with the Nigiri immediately!
      cardIndex = wasabiInHand.idx;
      secondCardIndex = bestNigiriInHand.idx;
      useChopsticks = true;
    } else if (scored[0].score + scored[1].score >= 8.5 || (bot.hand.length === 2 && scored[1].score >= 2.5)) {
      cardIndex = scored[0].idx;
      secondCardIndex = scored[1].idx;
      useChopsticks = true;
    }
  }

  const pickedCard = bot.hand[cardIndex];
  const pairedWasabi =
    (unpairedWasabi && isNigiri(pickedCard.type)) ||
    (useChopsticks &&
      secondCardIndex !== null &&
      pickedCard.type === 'wasabi' &&
      isNigiri(bot.hand[secondCardIndex].type));

  return {
    playerId: bot.id,
    cardIndex,
    secondCardIndex,
    useChopsticks,
    quip: includeQuip
      ? pickFallbackQuip(pickedCard, useChopsticks, pairedWasabi, state.round * 13 + state.turn * 7 + cardIndex)
      : undefined,
  };
}

function buildGeminiPrompt(state: GameState, bot: PlayerState, allowQuip: boolean): string {
  const chopsticksLegal = canUseChopsticks(bot);
  const handList = bot.hand
    .map((c, idx) => `${idx}:${CARD_METADATA[c.type].shortLabel}`)
    .join(', ');

  const opponents = state.players
    .filter((p) => p.id !== bot.id)
    .map((p) => {
      const played = summarizeSlots(p.playedSlots).join(', ') || 'none';
      return `- ${p.name} (Puddings:${p.puddings}, Score:${p.totalScore}): [${played}]`;
    })
    .join('\n');

  const myPlayed = summarizeSlots(bot.playedSlots).join(', ') || 'none';

  return `You are "${bot.name}", a cheerful sushi chef playing Sushi Go!
Round ${state.round}/3, Turn ${state.turn}/${state.totalTurnsInRound} (${bot.hand.length} cards in hand).
Your hand (index:card): [${handList}]
Your played cards: [${myPlayed}] (Puddings:${bot.puddings}, Score:${bot.totalScore})
Can use Chopsticks this turn: ${chopsticksLegal ? 'YES (pick 2 distinct card indices)' : 'NO'}
Opponents:
${opponents}

Choose the best legal move. Remember: Wasabi only triples the NEXT Nigiri played; Tempura needs pairs (5pts); Sashimi needs trios (10pts); Dumplings scale 1/3/6/10/15; Maki awards 6/3 for most/2nd; Pudding scores at Round 3 (+6 most, ${state.players.length === 2 ? 'no penalty in 2p' : '-6 fewest'}).
Return ONLY strict JSON:
{"cardIndex": number, "secondCardIndex": number | null, "useChopsticks": boolean, "quip": string}
Rules for JSON:
- If useChopsticks is false, secondCardIndex MUST be null.
- If useChopsticks is true, Can use Chopsticks MUST be YES and cardIndex !== secondCardIndex.
- quip: ${allowQuip ? 'fun, kid-friendly 1-sentence sushi chef reaction (max 12 words).' : 'empty string "".'}`;
}

function sanitizeQuip(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (!trimmed) return undefined;
  const words = trimmed.split(' ');
  return words.length > 14 ? `${words.slice(0, 12).join(' ')}!` : trimmed;
}

export interface BotDecisionResult {
  pick: TurnPick;
  source: 'gemini' | 'local';
}

export async function getBotDecision(
  state: GameState,
  bot: PlayerState,
  options: { apiKey: string; tableTalk: boolean }
): Promise<BotDecisionResult> {
  const apiKey = options.apiKey.trim();
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  if (!apiKey || !isOnline) {
    return {
      pick: chooseLocalHeuristicPick(state, bot, options.tableTalk),
      source: 'local',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildGeminiPrompt(state, bot, options.tableTalk) }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.45,
          maxOutputTokens: 180,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const data = await response.json();
    const rawText: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error('Empty Gemini response');
    }

    const parsed = JSON.parse(rawText) as Partial<GeminiBotResponse>;
    const useChopsticks = Boolean(parsed.useChopsticks) && canUseChopsticks(bot);
    const candidate: TurnPick = {
      playerId: bot.id,
      cardIndex: Number(parsed.cardIndex),
      secondCardIndex: useChopsticks && parsed.secondCardIndex !== null && parsed.secondCardIndex !== undefined
        ? Number(parsed.secondCardIndex)
        : null,
      useChopsticks,
      quip: options.tableTalk ? sanitizeQuip(parsed.quip) : undefined,
    };

    if (!validatePick(bot, candidate)) {
      throw new Error('Gemini returned illegal move');
    }

    return {
      pick: candidate,
      source: 'gemini',
    };
  } catch {
    return {
      pick: chooseLocalHeuristicPick(state, bot, options.tableTalk),
      source: 'local',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function testGeminiApiKey(
  apiKey: string
): Promise<{ ok: boolean; message: string }> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    return { ok: false, message: 'Please enter an API key first.' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, message: 'Device appears offline. Bots will use local AI.' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': trimmed,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: 'Return JSON: {"ok": true, "greeting": "Irasshaimase!"}' }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 40,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => null);
      const errMsg = errBody?.error?.message || `HTTP ${response.status}`;
      return { ok: false, message: `Key check failed: ${errMsg}` };
    }

    return { ok: true, message: 'Connected to Gemini 2.5 Flash! AI chefs are ready.' };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, message: 'Request timed out. Check your internet connection.' };
    }
    return { ok: false, message: 'Could not reach Gemini API.' };
  } finally {
    clearTimeout(timeoutId);
  }
}
