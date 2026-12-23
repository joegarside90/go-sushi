import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Home, Sparkles, Users } from 'lucide-react';
import {
  canUseChopsticks,
  countMakiIcons,
  hasUnpairedWasabi,
  type GameState,
  type PlayerState,
  type TurnPick,
} from '../engine';
import { PlayedSlotCard, SushiCard } from './SushiCard';

interface ActiveTurnScreenProps {
  state: GameState;
  player: PlayerState;
  onSubmitPick: (pick: TurnPick) => void;
  onRequestExit: () => void;
}

export function ActiveTurnScreen({ state, player, onSubmitPick, onRequestExit }: ActiveTurnScreenProps) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [chopsticksMode, setChopsticksMode] = useState(false);
  const [tableDrawerOpen, setTableDrawerOpen] = useState(false);

  const chopsticksAllowed = canUseChopsticks(player);
  const waitingForNigiri = hasUnpairedWasabi(player.playedSlots);

  // Reset selection whenever the active player or turn changes
  useEffect(() => {
    setSelectedIndices([]);
    setChopsticksMode(false);
    setTableDrawerOpen(false);
  }, [player.id, state.round, state.turn]);

  const maxPicks = chopsticksMode && chopsticksAllowed ? 2 : 1;

  const handleToggleCard = (idx: number) => {
    setSelectedIndices((prev) => {
      if (prev.includes(idx)) {
        return prev.filter((i) => i !== idx);
      }
      if (maxPicks === 1) {
        return [idx];
      }
      if (prev.length < 2) {
        return [...prev, idx];
      }
      // Replace the 2nd pick if already 2 selected
      return [prev[0], idx];
    });
  };

  const handleToggleChopsticks = () => {
    if (!chopsticksAllowed) return;
    setChopsticksMode((prev) => {
      const next = !prev;
      if (!next && selectedIndices.length > 1) {
        setSelectedIndices([selectedIndices[0]]);
      }
      return next;
    });
  };

  const canConfirm =
    chopsticksMode && chopsticksAllowed
      ? selectedIndices.length === 2
      : selectedIndices.length === 1;

  const handleConfirm = () => {
    if (!canConfirm) return;
    onSubmitPick({
      playerId: player.id,
      cardIndex: selectedIndices[0],
      secondCardIndex: chopsticksMode && chopsticksAllowed ? selectedIndices[1] : null,
      useChopsticks: chopsticksMode && chopsticksAllowed,
    });
  };

  return (
    <div
      className="h-[100dvh] flex flex-col max-w-md mx-auto overflow-hidden"
      style={{
        paddingTop: 'max(0.5rem, var(--safe-top))',
        paddingBottom: 'max(0.75rem, var(--safe-bottom))',
      }}
    >
      {/* Top Status Bar */}
      <header className="px-3 pb-2 shrink-0">
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/95 border-2 border-orange-200 px-3 py-2 shadow-xs">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide text-orange-600">
              <span>Round {state.round}/3</span>
              <span aria-hidden="true">·</span>
              <span>
                Turn {state.turn}/{state.totalTurnsInRound}
              </span>
            </div>
            <h1 className="text-base font-black text-slate-900 truncate">
              {player.name}&apos;s Turn
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setTableDrawerOpen((o) => !o)}
              aria-expanded={tableDrawerOpen}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 px-3 py-2 text-xs font-extrabold text-amber-950"
            >
              <Users className="w-4 h-4 text-amber-700" aria-hidden="true" />
              <span>Table</span>
              {tableDrawerOpen ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onRequestExit}
              aria-label="Exit to menu"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Expandable Table Drawer (all players' played cards & Pudding count) */}
        {tableDrawerOpen && (
          <div className="mt-2 rounded-2xl bg-white/98 border-2 border-amber-300 shadow-lg p-3 max-h-56 overflow-y-auto space-y-2.5 animate-pop-in">
            {state.players.map((p) => {
              const makiTotal = countMakiIcons(p.playedSlots);
              const isMe = p.id === player.id;
              return (
                <div
                  key={p.id}
                  className={`rounded-xl p-2 border ${
                    isMe ? 'bg-orange-50 border-orange-300' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-black text-slate-900">
                      {p.name} {isMe ? '(You)' : ''}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-extrabold">
                      <span className="rounded-full bg-rose-100 text-rose-800 px-2 py-0.5">
                        Maki: {makiTotal}
                      </span>
                      <span className="rounded-full bg-pink-100 text-pink-800 px-2 py-0.5">
                        🍮 {p.puddings}
                      </span>
                      <span className="rounded-full bg-slate-200 text-slate-800 px-2 py-0.5">
                        {p.totalScore} pts
                      </span>
                    </div>
                  </div>
                  {p.playedSlots.length === 0 ? (
                    <p className="text-[11px] font-semibold text-slate-400">No cards played yet</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {p.playedSlots.map((slot, idx) => (
                        <PlayedSlotCard
                          key={slot.kind === 'wasabi' ? slot.wasabi.id : `${slot.card.id}_${idx}`}
                          slot={slot}
                          compact
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </header>

      {/* Middle: Current Player's Played Cards */}
      <section className="flex-1 min-h-0 px-3 py-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-600">
              Your Plate ({player.playedSlots.length})
            </h2>
            {waitingForNigiri && (
              <span className="inline-flex items-center gap-1 rounded-full bg-lime-200 border border-lime-500 px-2 py-0.5 text-[10px] font-black text-lime-950">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                Wasabi Ready (×3 Nigiri!)
              </span>
            )}
          </div>
          <span className="rounded-full bg-pink-100 border border-pink-300 px-2 py-0.5 text-[11px] font-black text-pink-900">
            🍮 {player.puddings}
          </span>
        </div>

        <div className="flex-1 min-h-0 rounded-2xl bg-white/75 border-2 border-dashed border-orange-200 p-2.5 overflow-y-auto">
          {player.playedSlots.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm font-extrabold text-slate-500">
                Your sushi plate is empty!
              </p>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                Tap a card from your hand below to pick your first dish.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 items-end content-start">
              {player.playedSlots.map((slot, idx) => (
                <PlayedSlotCard
                  key={slot.kind === 'wasabi' ? slot.wasabi.id : `${slot.card.id}_${idx}`}
                  slot={slot}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom: Chopsticks Toggle + Fanned/Scrollable Hand + Confirm Button */}
      <section className="shrink-0 pt-2">
        {/* Hand Header & Optional Chopsticks Toggle */}
        <div className="px-3 mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-slate-700">
            Your Hand ({player.hand.length}) ·{' '}
            {chopsticksMode ? 'Pick 2 cards' : 'Tap 1 card'}
          </span>

          {chopsticksAllowed && (
            <button
              type="button"
              onClick={handleToggleChopsticks}
              aria-pressed={chopsticksMode}
              className={`rounded-xl px-3 py-1.5 text-xs font-black border-2 transition-colors ${
                chopsticksMode
                  ? 'bg-teal-600 border-teal-800 text-white shadow-sm'
                  : 'bg-teal-100 border-teal-400 text-teal-950 hover:bg-teal-200'
              }`}
            >
              🥢 {chopsticksMode ? 'Chopsticks ON (Pick 2)' : 'Use Chopsticks (Pick 2)'}
            </button>
          )}
        </div>

        {/* Horizontally Scrollable Hand */}
        <div className="hand-scroll flex items-end gap-2.5 overflow-x-auto px-4 pt-8 pb-3">
          {player.hand.map((card, idx) => {
            const orderIdx = selectedIndices.indexOf(idx);
            const selectedOrder = orderIdx === 0 ? 1 : orderIdx === 1 ? 2 : null;
            return (
              <SushiCard
                key={card.id}
                card={card}
                size="lg"
                selectedOrder={selectedOrder}
                onClick={() => handleToggleCard(idx)}
              />
            );
          })}
        </div>

        {/* Confirm Pick CTA */}
        <div className="px-3 pt-1">
          <button
            type="button"
            disabled={!canConfirm}
            onClick={handleConfirm}
            className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 active:scale-[0.98] text-white font-black text-base py-3.5 px-5 shadow-lg flex items-center justify-center gap-2 transition-transform"
          >
            <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
            <span>
              {chopsticksMode
                ? selectedIndices.length === 2
                  ? 'Confirm 2 Picks (Return Chopsticks)'
                  : `Select ${2 - selectedIndices.length} More Card${selectedIndices.length === 1 ? '' : 's'}`
                : canConfirm
                  ? 'Confirm Pick'
                  : 'Tap a Card to Pick'}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
