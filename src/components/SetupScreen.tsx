import { Bot, Play, Plus, Settings, Trash2, User, Wifi, WifiOff } from 'lucide-react';
import { cardsPerPlayer, type PlayerConfig } from '../engine';
import { SushiIllustration } from './SushiIllustration';

interface SetupScreenProps {
  players: PlayerConfig[];
  hasGeminiKey: boolean;
  isOnline: boolean;
  onChangePlayers: (next: PlayerConfig[]) => void;
  onOpenSettings: () => void;
  onStartGame: () => void;
}

const DEFAULT_NEW_NAMES = ['Chef Kai', 'Chef Hana', 'Nori-Bot', 'Wasabi-Bot', 'Chef Sora'];

export function SetupScreen({
  players,
  hasGeminiKey,
  isOnline,
  onChangePlayers,
  onOpenSettings,
  onStartGame,
}: SetupScreenProps) {
  const handleNameChange = (index: number, name: string) => {
    const next = players.map((p, i) => (i === index ? { ...p, name } : p));
    onChangePlayers(next);
  };

  const handleToggleBot = (index: number) => {
    const next = players.map((p, i) => (i === index ? { ...p, isBot: !p.isBot } : p));
    onChangePlayers(next);
  };

  const handleAddPlayer = () => {
    if (players.length >= 5) return;
    const nextNum = players.length + 1;
    const suggested = DEFAULT_NEW_NAMES[(nextNum - 1) % DEFAULT_NEW_NAMES.length];
    onChangePlayers([
      ...players,
      {
        id: `p_${Date.now()}_${nextNum}`,
        name: suggested,
        isBot: true,
      },
    ]);
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length <= 2) return;
    onChangePlayers(players.filter((_, i) => i !== index));
  };

  const botCount = players.filter((p) => p.isBot).length;
  const dealCount = cardsPerPlayer(players.length);

  return (
    <div
      className="min-h-[100dvh] flex flex-col justify-between max-w-md mx-auto px-4"
      style={{
        paddingTop: 'max(1rem, var(--safe-top))',
        paddingBottom: 'max(1.25rem, var(--safe-bottom))',
      }}
    >
      {/* Top Hero Header */}
      <header className="flex items-center justify-between gap-2 pt-1 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 p-1.5 shadow-md shrink-0 flex items-center justify-center">
            <SushiIllustration type="nigiri_salmon" className="w-10 h-10" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 leading-none">
              Sushi Go!
            </h1>
            <p className="text-xs font-bold text-orange-700 mt-0.5">
              Family Pass &amp; Play
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Chef Settings"
          className="inline-flex items-center gap-1.5 rounded-2xl bg-white/90 hover:bg-white border-2 border-orange-200 px-3 py-2 text-xs font-extrabold text-slate-800 shadow-xs shrink-0"
        >
          <Settings className="w-4 h-4 text-orange-500" aria-hidden="true" />
          <span>Settings</span>
        </button>
      </header>

      {/* Main Player Roster Card */}
      <main className="flex-1 flex flex-col gap-3">
        <section className="rounded-3xl bg-white/95 border-2 border-orange-200 shadow-lg p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-black text-slate-900">
                Players ({players.length}/5)
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                3 rounds · {dealCount} cards dealt each round
              </p>
            </div>
            {players.length < 5 && (
              <button
                type="button"
                onClick={handleAddPlayer}
                className="inline-flex items-center gap-1 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-900 font-extrabold text-xs px-3 py-2 border border-orange-300"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add Player
              </button>
            )}
          </div>

          <ul className="space-y-2.5">
            {players.map((player, index) => (
              <li
                key={player.id}
                className="flex items-center gap-2 rounded-2xl bg-amber-50/80 border-2 border-amber-200/80 p-2"
              >
                <span className="w-7 h-7 rounded-full bg-orange-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                  {index + 1}
                </span>

                <input
                  type="text"
                  value={player.name}
                  maxLength={18}
                  aria-label={`Player ${index + 1} name`}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  placeholder={`Chef ${index + 1}`}
                  className="min-w-0 flex-1 rounded-xl bg-white border border-amber-200 px-2.5 py-2 text-sm font-extrabold text-slate-900 focus:border-orange-500 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => handleToggleBot(index)}
                  aria-label={`Switch ${player.name || `Player ${index + 1}`} to ${player.isBot ? 'Human' : 'Bot'}`}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-black border-2 transition-colors shrink-0 ${
                    player.isBot
                      ? 'bg-indigo-100 border-indigo-400 text-indigo-900'
                      : 'bg-emerald-100 border-emerald-400 text-emerald-900'
                  }`}
                >
                  {player.isBot ? (
                    <>
                      <Bot className="w-4 h-4" aria-hidden="true" />
                      <span>Bot</span>
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4" aria-hidden="true" />
                      <span>Human</span>
                    </>
                  )}
                </button>

                {players.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(index)}
                    aria-label={`Remove ${player.name || `Player ${index + 1}`}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* AI & Offline Status Pill */}
        {botCount > 0 && (
          <div className="rounded-2xl bg-white/80 border border-orange-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              )}
              <span className="font-bold text-slate-700">
                {hasGeminiKey && isOnline
                  ? 'Bots powered by Gemini 2.5 Flash'
                  : 'Bots using smart offline AI (add Gemini key in Settings)'}
              </span>
            </div>
          </div>
        )}

        {/* Quick visual sushi guide strip for kids */}
        <section className="rounded-3xl bg-white/85 border-2 border-amber-200 p-3.5">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-800 mb-2">
            Quick Sushi Menu
          </h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-purple-50 border border-purple-200 p-1.5 flex flex-col items-center">
              <SushiIllustration type="tempura" className="w-8 h-8" />
              <span className="text-[11px] font-black text-purple-900">Tempura</span>
              <span className="text-[10px] font-bold text-purple-700">2 = 5 pts</span>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-1.5 flex flex-col items-center">
              <SushiIllustration type="sashimi" className="w-8 h-8" />
              <span className="text-[11px] font-black text-emerald-900">Sashimi</span>
              <span className="text-[10px] font-bold text-emerald-700">3 = 10 pts</span>
            </div>
            <div className="rounded-xl bg-lime-50 border border-lime-200 p-1.5 flex flex-col items-center">
              <SushiIllustration type="wasabi" className="w-8 h-8" />
              <span className="text-[11px] font-black text-lime-900">Wasabi</span>
              <span className="text-[10px] font-bold text-lime-700">Next Nigiri ×3</span>
            </div>
          </div>
        </section>
      </main>

      {/* Start Game CTA */}
      <footer className="pt-4">
        <button
          type="button"
          onClick={onStartGame}
          className="w-full rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 active:scale-[0.98] text-white font-black text-lg py-4 px-6 shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2.5 transition-transform"
        >
          <Play className="w-6 h-6 fill-current" aria-hidden="true" />
          <span>Start Sushi Feast!</span>
        </button>
      </footer>
    </div>
  );
}
