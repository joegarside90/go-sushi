import { ArrowRight, Bot, Home, Sparkles } from 'lucide-react';
import type { TurnRevealItem } from '../engine';
import { SushiCard } from './SushiCard';

interface RevealScreenProps {
  round: number;
  turn: number;
  totalTurnsInRound: number;
  items: TurnRevealItem[];
  isLastTurnOfRound: boolean;
  onContinue: () => void;
  onRequestExit: () => void;
}

export function RevealScreen({
  round,
  turn,
  totalTurnsInRound,
  items,
  isLastTurnOfRound,
  onContinue,
  onRequestExit,
}: RevealScreenProps) {
  return (
    <div
      className="min-h-[100dvh] flex flex-col justify-between max-w-md mx-auto px-4"
      style={{
        paddingTop: 'max(1rem, var(--safe-top))',
        paddingBottom: 'max(1.25rem, var(--safe-bottom))',
      }}
    >
      <header className="text-center pb-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onRequestExit}
            aria-label="Exit to menu"
            className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/90 hover:bg-white border-2 border-orange-200 text-slate-700 shrink-0"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="inline-block rounded-full bg-orange-100 border border-orange-300 px-3 py-1 text-xs font-black text-orange-800">
            Round {round}/3 · Turn {turn}/{totalTurnsInRound}
          </span>
          <span className="w-11 shrink-0" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 mt-1.5">
          Sushi Reveal! 🍣
        </h1>
        <p className="text-xs font-bold text-slate-600">
          {isLastTurnOfRound
            ? 'Final dishes are served — time to tally the round!'
            : 'Remaining hands pass clockwise to the next chef.'}
        </p>
      </header>

      <main className="flex-1 space-y-2.5 overflow-y-auto py-1">
        {items.map((item) => (
          <article
            key={item.playerId}
            className="rounded-2xl bg-white/95 border-2 border-orange-200 p-3 shadow-sm animate-pop-in"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 min-w-0">
                {item.isBot && (
                  <Bot className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
                )}
                <h2 className="text-sm font-black text-slate-900 truncate">
                  {item.playerName}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {item.usedChopsticks && (
                  <span className="rounded-full bg-teal-100 border border-teal-400 px-2 py-0.5 text-[10px] font-black text-teal-900">
                    🥢 Chopsticks!
                  </span>
                )}
                {item.pairedWithWasabi && (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-lime-200 border border-lime-500 px-2 py-0.5 text-[10px] font-black text-lime-950">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    Wasabi ×3!
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {item.playedCards.map((card) => (
                <SushiCard key={card.id} card={card} size="sm" />
              ))}
            </div>

            {item.quip && (
              <p className="mt-2 rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-950 italic">
                &ldquo;{item.quip}&rdquo;
              </p>
            )}
          </article>
        ))}
      </main>

      <footer className="pt-4">
        <button
          type="button"
          onClick={onContinue}
          className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 active:scale-[0.98] text-white font-black text-base py-4 px-5 shadow-lg flex items-center justify-center gap-2 transition-transform"
        >
          <span>{isLastTurnOfRound ? 'See Round Scores' : 'Pass Hands & Next Turn'}</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
