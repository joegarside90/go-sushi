import { ArrowRight, Home, RotateCcw, Trophy } from 'lucide-react';
import type { PlayerState, RoundSummary } from '../engine';
import { getWinners } from '../engine';

interface RoundSummaryScreenProps {
  summary: RoundSummary;
  players: PlayerState[];
  onContinue: () => void;
  onPlayAgain: () => void;
  onRequestExit: () => void;
}

export function RoundSummaryScreen({
  summary,
  players,
  onContinue,
  onPlayAgain,
  onRequestExit,
}: RoundSummaryScreenProps) {
  const isFinal = summary.isFinalRound;
  const winners = isFinal ? getWinners(players) : [];
  const sortedScores = [...summary.scores].sort(
    (a, b) => b.cumulativeTotal - a.cumulativeTotal || b.puddingCount - a.puddingCount
  );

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
          {!isFinal ? (
            <button
              type="button"
              onClick={onRequestExit}
              aria-label="Exit to menu"
              className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/90 hover:bg-white border-2 border-orange-200 text-slate-700 shrink-0"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <span className="w-11 shrink-0" aria-hidden="true" />
          )}
          <span className="inline-block rounded-full bg-amber-200 border border-amber-400 px-3 py-1 text-xs font-black text-amber-950">
            {isFinal ? 'Final Results · End of Round 3' : `Round ${summary.roundNumber} of 3 Complete`}
          </span>
          <span className="w-11 shrink-0" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 mt-1.5">
          {isFinal ? 'Master Sushi Chef! 🏆' : `Round ${summary.roundNumber} Scores`}
        </h1>
      </header>

      <main className="flex-1 space-y-3 overflow-y-auto py-1">
        {/* Final Winner Celebration Card */}
        {isFinal && winners.length > 0 && (
          <section className="rounded-3xl bg-gradient-to-br from-amber-300 via-yellow-200 to-orange-200 border-2 border-amber-500 p-4 text-center shadow-md animate-pop-in">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-500 text-white shadow-md mb-2">
              <Trophy className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-black text-slate-950">
              {winners.map((w) => w.name).join(' & ')} {winners.length > 1 ? 'Tie for the Win!' : 'Wins!'}
            </h2>
            <p className="text-xs font-extrabold text-amber-950 mt-0.5">
              {winners[0].totalScore} total points · 🍮 {winners[0].puddings} Puddings
            </p>
          </section>
        )}

        {/* Responsive Semantic Score Breakdown Table */}
        <section className="rounded-3xl bg-white/95 border-2 border-orange-200 shadow-md p-3">
          <div className="flex items-center justify-between gap-2 mb-2 px-1">
            <h2 id="score-breakdown-heading" className="text-sm font-black text-slate-900">
              Point Breakdown
            </h2>
            <span className="text-[11px] font-bold text-slate-500">
              Scroll sideways →
            </span>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="score-breakdown-heading"
            className="score-table-wrapper rounded-2xl border border-orange-100"
          >
            <table className="score-table text-xs text-center">
              <thead>
                <tr className="bg-orange-100 text-slate-900 font-black">
                  <th scope="col" className="text-left px-2.5 py-2.5 bg-orange-100 sticky left-0 z-3">
                    Chef
                  </th>
                  <th scope="col" className="px-2 py-2.5 whitespace-nowrap">
                    🍤 Temp
                  </th>
                  <th scope="col" className="px-2 py-2.5 whitespace-nowrap">
                    🐟 Sash
                  </th>
                  <th scope="col" className="px-2 py-2.5 whitespace-nowrap">
                    🥟 Dump
                  </th>
                  <th scope="col" className="px-2 py-2.5 whitespace-nowrap">
                    🍙 Maki
                  </th>
                  <th scope="col" className="px-2 py-2.5 whitespace-nowrap">
                    🍣 Nig/Was
                  </th>
                  <th scope="col" className="px-2 py-2.5 whitespace-nowrap">
                    🍮 Pud
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 whitespace-nowrap bg-amber-100">
                    Round
                  </th>
                  <th scope="col" className="px-2.5 py-2.5 whitespace-nowrap bg-orange-200">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100 font-bold text-slate-800">
                {sortedScores.map((row) => (
                  <tr key={row.playerId} className="bg-white">
                    <th
                      scope="row"
                      className="text-left px-2.5 py-2.5 font-black text-slate-900 bg-white whitespace-nowrap border-r border-orange-100"
                    >
                      {row.playerName}
                    </th>
                    <td className="px-2 py-2.5">{row.tempura}</td>
                    <td className="px-2 py-2.5">{row.sashimi}</td>
                    <td className="px-2 py-2.5">{row.dumpling}</td>
                    <td className="px-2 py-2.5">
                      <span>{row.maki}</span>
                      <span className="block text-[10px] text-slate-400">
                        ({row.makiIcons} roll{row.makiIcons === 1 ? '' : 's'})
                      </span>
                    </td>
                    <td className="px-2 py-2.5">{row.nigiriWasabi}</td>
                    <td className="px-2 py-2.5">
                      {isFinal ? (
                        <span
                          className={
                            row.pudding > 0
                              ? 'text-emerald-700 font-black'
                              : row.pudding < 0
                                ? 'text-rose-600 font-black'
                                : ''
                          }
                        >
                          {row.pudding > 0 ? `+${row.pudding}` : row.pudding}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                      <span className="block text-[10px] text-pink-600">
                        ({row.puddingCount} saved)
                      </span>
                    </td>
                    <td className="px-2.5 py-2.5 font-black bg-amber-50 text-amber-950">
                      {row.roundTotal >= 0 ? `+${row.roundTotal}` : row.roundTotal}
                    </td>
                    <td className="px-2.5 py-2.5 font-black bg-orange-50 text-orange-950 text-sm">
                      {row.cumulativeTotal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!isFinal && (
            <p className="text-[11px] font-semibold text-pink-700 mt-2.5 px-1">
              🍮 Puddings stay on the table and are scored at the end of Round 3!
            </p>
          )}
        </section>
      </main>

      <footer className="pt-4">
        {isFinal ? (
          <button
            type="button"
            onClick={onPlayAgain}
            className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 active:scale-[0.98] text-white font-black text-base py-4 px-5 shadow-lg flex items-center justify-center gap-2 transition-transform"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>Play Again</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onContinue}
            className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 active:scale-[0.98] text-white font-black text-base py-4 px-5 shadow-lg flex items-center justify-center gap-2 transition-transform"
          >
            <span>Deal Round {summary.roundNumber + 1}</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </footer>
    </div>
  );
}
