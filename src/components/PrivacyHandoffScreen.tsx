import { Eye, Home, Lock } from 'lucide-react';
import { SushiIllustration } from './SushiIllustration';

interface PrivacyHandoffScreenProps {
  playerName: string;
  round: number;
  turn: number;
  totalTurnsInRound: number;
  onRevealHand: () => void;
  onRequestExit: () => void;
}

export function PrivacyHandoffScreen({
  playerName,
  round,
  turn,
  totalTurnsInRound,
  onRevealHand,
  onRequestExit,
}: PrivacyHandoffScreenProps) {
  return (
    <div
      className="min-h-[100dvh] flex flex-col items-center justify-between max-w-md mx-auto px-5 text-center bg-gradient-to-b from-slate-900 via-slate-800 to-orange-950 text-white"
      style={{
        paddingTop: 'max(1.25rem, var(--safe-top))',
        paddingBottom: 'max(1.75rem, var(--safe-bottom))',
      }}
    >
      {/* Top bar with round/turn pill & menu exit button */}
      <div className="w-full flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onRequestExit}
          aria-label="Exit to menu"
          className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-amber-100 shrink-0"
        >
          <Home className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-xs font-extrabold tracking-wide text-amber-200">
          <span>Round {round} / 3</span>
          <span aria-hidden="true">·</span>
          <span>
            Turn {turn} / {totalTurnsInRound}
          </span>
        </div>

        <span className="w-11 shrink-0" aria-hidden="true" />
      </div>

      {/* Center Privacy Blocker */}
      <main className="flex flex-col items-center gap-5 my-auto py-6 animate-pop-in">
        <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-orange-400/25 to-amber-300/20 border-4 border-amber-300/40 flex items-center justify-center shadow-2xl">
          <SushiIllustration type="dumpling" className="w-22 h-22" />
          <span className="absolute -bottom-2 -right-1 w-11 h-11 rounded-full bg-orange-500 border-4 border-slate-900 flex items-center justify-center shadow-md">
            <Lock className="w-5 h-5 text-white" aria-hidden="true" />
          </span>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-extrabold uppercase tracking-widest text-amber-300">
            No Peeking!
          </p>
          <h1 className="text-3xl font-black leading-tight text-white">
            Pass the device to{' '}
            <span className="text-amber-300">{playerName}</span>
          </h1>
          <p className="text-sm font-medium text-slate-300 max-w-xs mx-auto">
            Hand over the phone or tablet before tapping the button below so your sushi cards stay secret.
          </p>
        </div>
      </main>

      {/* Large Kid-Friendly Reveal Button */}
      <footer className="w-full">
        <button
          type="button"
          onClick={onRevealHand}
          className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 active:scale-[0.98] text-slate-950 font-black text-lg py-4 px-5 shadow-xl shadow-orange-500/30 flex items-center justify-center gap-2.5 transition-transform"
        >
          <Eye className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>I&apos;m {playerName} — Show My Hand</span>
        </button>
      </footer>
    </div>
  );
}
