import type { PlayerConfig } from '../engine';

export interface AppSettings {
  geminiApiKey: string;
  botTableTalk: boolean;
}

const PLAYERS_KEY = 'sushigo_players_v1';
const SETTINGS_KEY = 'sushigo_settings_v1';

export const DEFAULT_PLAYERS: PlayerConfig[] = [
  { id: 'p1', name: 'Chef Mia', isBot: false },
  { id: 'p2', name: 'Chef Leo', isBot: false },
  { id: 'p3', name: 'Robo-Maki', isBot: true },
];

export const DEFAULT_SETTINGS: AppSettings = {
  geminiApiKey: '',
  botTableTalk: true,
};

export function loadPlayers(): PlayerConfig[] {
  try {
    const raw = localStorage.getItem(PLAYERS_KEY);
    if (!raw) return DEFAULT_PLAYERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length < 2 || parsed.length > 5) {
      return DEFAULT_PLAYERS;
    }
    return parsed.map((p, i) => ({
      id: typeof p?.id === 'string' && p.id ? p.id : `p${i + 1}`,
      name: typeof p?.name === 'string' && p.name.trim() ? p.name : `Player ${i + 1}`,
      isBot: Boolean(p?.isBot),
    }));
  } catch {
    return DEFAULT_PLAYERS;
  }
}

export function savePlayers(players: PlayerConfig[]): void {
  try {
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      geminiApiKey: typeof parsed?.geminiApiKey === 'string' ? parsed.geminiApiKey : '',
      botTableTalk:
        typeof parsed?.botTableTalk === 'boolean'
          ? parsed.botTableTalk
          : DEFAULT_SETTINGS.botTableTalk,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
