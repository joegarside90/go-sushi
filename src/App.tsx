import { useEffect, useState } from 'react';
import { Bot, Loader2 } from 'lucide-react';
import {
  advanceAfterReveal,
  advanceAfterRoundSummary,
  createGame,
  revealHandForActivePlayer,
  submitPick,
  type GameState,
  type PlayerConfig,
  type TurnPick,
} from './engine';
import { getBotDecision } from './services/botService';
import {
  loadPlayers,
  loadSettings,
  savePlayers,
  saveSettings,
  type AppSettings,
} from './services/storage';
import { SetupScreen } from './components/SetupScreen';
import { SettingsModal } from './components/SettingsModal';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import { PrivacyHandoffScreen } from './components/PrivacyHandoffScreen';
import { ActiveTurnScreen } from './components/ActiveTurnScreen';
import { RevealScreen } from './components/RevealScreen';
import { RoundSummaryScreen } from './components/RoundSummaryScreen';

export function App() {
  const [playerConfigs, setPlayerConfigs] = useState<PlayerConfig[]>(() => loadPlayers());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleChangePlayers = (next: PlayerConfig[]) => {
    setPlayerConfigs(next);
    savePlayers(next);
  };

  const handleSaveSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleStartGame = () => {
    const sanitized = playerConfigs.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Chef ${idx + 1}`,
    }));
    handleChangePlayers(sanitized);
    setGameState(createGame(sanitized));
  };

  // Automatically execute bot turns whenever phase === 'bot_thinking'
  useEffect(() => {
    if (!gameState || gameState.phase !== 'bot_thinking') return;
    const activeBot = gameState.players[gameState.activePlayerIndex];
    if (!activeBot || !activeBot.isBot) return;

    let cancelled = false;
    const startedAt = Date.now();

    getBotDecision(gameState, activeBot, {
      apiKey: settings.geminiApiKey,
      tableTalk: settings.botTableTalk,
    }).then((result) => {
      if (cancelled) return;
      const elapsed = Date.now() - startedAt;
      const minVisualDelay = 320;
      const remaining = Math.max(0, minVisualDelay - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        setGameState((prev) => {
          if (!prev || prev.phase !== 'bot_thinking') return prev;
          const current = prev.players[prev.activePlayerIndex];
          if (!current || current.id !== activeBot.id) return prev;
          return submitPick(prev, result.pick);
        });
      }, remaining);
    });

    return () => {
      cancelled = true;
    };
  }, [gameState, settings.geminiApiKey, settings.botTableTalk]);

  const handleRevealHand = () => {
    setGameState((prev) => (prev ? revealHandForActivePlayer(prev) : prev));
  };

  const handleSubmitPick = (pick: TurnPick) => {
    setGameState((prev) => (prev ? submitPick(prev, pick) : prev));
  };

  const handleContinueAfterReveal = () => {
    setGameState((prev) => (prev ? advanceAfterReveal(prev) : prev));
  };

  const handleContinueAfterSummary = () => {
    setGameState((prev) => (prev ? advanceAfterRoundSummary(prev) : prev));
  };

  const handlePlayAgain = () => {
    setExitConfirmOpen(false);
    setGameState(null);
  };

  const handleRequestExit = () => {
    setExitConfirmOpen(true);
  };

  let screen: React.ReactNode;

  if (!gameState) {
    screen = (
      <SetupScreen
        players={playerConfigs}
        hasGeminiKey={Boolean(settings.geminiApiKey.trim())}
        isOnline={isOnline}
        onChangePlayers={handleChangePlayers}
        onOpenSettings={() => setSettingsOpen(true)}
        onStartGame={handleStartGame}
      />
    );
  } else if (gameState.phase === 'handoff') {
    const activePlayer = gameState.players[gameState.activePlayerIndex];
    screen = (
      <PrivacyHandoffScreen
        playerName={activePlayer.name}
        round={gameState.round}
        turn={gameState.turn}
        totalTurnsInRound={gameState.totalTurnsInRound}
        onRevealHand={handleRevealHand}
        onRequestExit={handleRequestExit}
      />
    );
  } else if (gameState.phase === 'turn') {
    const activePlayer = gameState.players[gameState.activePlayerIndex];
    screen = (
      <ActiveTurnScreen
        state={gameState}
        player={activePlayer}
        onSubmitPick={handleSubmitPick}
        onRequestExit={handleRequestExit}
      />
    );
  } else if (gameState.phase === 'bot_thinking') {
    const activeBot = gameState.players[gameState.activePlayerIndex];
    screen = (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center max-w-md mx-auto px-6 text-center gap-4">
        <div className="w-20 h-20 rounded-3xl bg-indigo-100 border-2 border-indigo-300 flex items-center justify-center shadow-md">
          <Bot className="w-10 h-10 text-indigo-600" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-black text-slate-900">
          {activeBot.name} is picking a sushi card...
        </h1>
        <div className="inline-flex items-center gap-2 rounded-full bg-white border border-orange-200 px-4 py-2 text-xs font-extrabold text-slate-600 shadow-xs">
          <Loader2 className="w-4 h-4 animate-spin text-orange-500" aria-hidden="true" />
          <span>
            Round {gameState.round}/3 · Turn {gameState.turn}/{gameState.totalTurnsInRound}
          </span>
        </div>
      </div>
    );
  } else if (gameState.phase === 'reveal') {
    const isLastTurnOfRound = (gameState.players[0]?.hand.length ?? 0) === 0;
    screen = (
      <RevealScreen
        round={gameState.round}
        turn={gameState.turn}
        totalTurnsInRound={gameState.totalTurnsInRound}
        items={gameState.lastReveal}
        isLastTurnOfRound={isLastTurnOfRound}
        onContinue={handleContinueAfterReveal}
        onRequestExit={handleRequestExit}
      />
    );
  } else {
    const latestSummary = gameState.roundSummaries[gameState.roundSummaries.length - 1];
    screen = latestSummary ? (
      <RoundSummaryScreen
        summary={latestSummary}
        players={gameState.players}
        onContinue={handleContinueAfterSummary}
        onPlayAgain={handlePlayAgain}
        onRequestExit={handleRequestExit}
      />
    ) : null;
  }

  return (
    <>
      {screen}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onSave={handleSaveSettings}
        onClose={() => setSettingsOpen(false)}
      />
      <ExitConfirmModal
        open={exitConfirmOpen}
        onConfirmExit={handlePlayAgain}
        onCancel={() => setExitConfirmOpen(false)}
      />
    </>
  );
}

export default App;
