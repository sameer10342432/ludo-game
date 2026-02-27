export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export interface Position {
  x: number;
  y: number;
}

export const BOARD_SIZE = 15;
export const TOKENS_PER_PLAYER = 4;

export const PLAYER_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export const PLAYER_COLOR_VALUES: Record<PlayerColor, { main: string; light: string; dark: string }> = {
  red: { main: '#e74c3c', light: '#FF7675', dark: '#c0392b' },
  green: { main: '#2ecc71', light: '#55E898', dark: '#1FAA55' },
  yellow: { main: '#f1c40f', light: '#FFD93D', dark: '#D4AC0D' },
  blue: { main: '#3498db', light: '#74B9F0', dark: '#2176AE' },
};

export const HOME_POSITIONS: Record<PlayerColor, Position[]> = {
  red: [
    { x: 1.5, y: 10.5 },
    { x: 3.5, y: 10.5 },
    { x: 1.5, y: 12.5 },
    { x: 3.5, y: 12.5 },
  ],
  green: [
    { x: 1.5, y: 1.5 },
    { x: 3.5, y: 1.5 },
    { x: 1.5, y: 3.5 },
    { x: 3.5, y: 3.5 },
  ],
  yellow: [
    { x: 10.5, y: 1.5 },
    { x: 12.5, y: 1.5 },
    { x: 10.5, y: 3.5 },
    { x: 12.5, y: 3.5 },
  ],
  blue: [
    { x: 10.5, y: 10.5 },
    { x: 12.5, y: 10.5 },
    { x: 10.5, y: 12.5 },
    { x: 12.5, y: 12.5 },
  ],
};

export const MAIN_PATH: Position[] = [
  { x: 6, y: 13 },
  { x: 6, y: 12 },
  { x: 6, y: 11 },
  { x: 6, y: 10 },
  { x: 6, y: 9 },
  { x: 5, y: 8 },
  { x: 4, y: 8 },
  { x: 3, y: 8 },
  { x: 2, y: 8 },
  { x: 1, y: 8 },
  { x: 0, y: 7 },
  { x: 0, y: 6 },
  { x: 1, y: 6 },
  { x: 2, y: 6 },
  { x: 3, y: 6 },
  { x: 4, y: 6 },
  { x: 5, y: 6 },
  { x: 6, y: 5 },
  { x: 6, y: 4 },
  { x: 6, y: 3 },
  { x: 6, y: 2 },
  { x: 6, y: 1 },
  { x: 6, y: 0 },
  { x: 7, y: 0 },
  { x: 8, y: 0 },
  { x: 8, y: 1 },
  { x: 8, y: 2 },
  { x: 8, y: 3 },
  { x: 8, y: 4 },
  { x: 8, y: 5 },
  { x: 9, y: 6 },
  { x: 10, y: 6 },
  { x: 11, y: 6 },
  { x: 12, y: 6 },
  { x: 13, y: 6 },
  { x: 14, y: 6 },
  { x: 14, y: 7 },
  { x: 14, y: 8 },
  { x: 13, y: 8 },
  { x: 12, y: 8 },
  { x: 11, y: 8 },
  { x: 10, y: 8 },
  { x: 9, y: 8 },
  { x: 8, y: 9 },
  { x: 8, y: 10 },
  { x: 8, y: 11 },
  { x: 8, y: 12 },
  { x: 8, y: 13 },
  { x: 8, y: 14 },
  { x: 7, y: 14 },
  { x: 6, y: 14 },
  { x: 6, y: 13 },
];

export const HOME_PATHS: Record<PlayerColor, Position[]> = {
  red: [
    { x: 7, y: 13 },
    { x: 7, y: 12 },
    { x: 7, y: 11 },
    { x: 7, y: 10 },
    { x: 7, y: 9 },
    { x: 7, y: 8 },
  ],
  green: [
    { x: 1, y: 7 },
    { x: 2, y: 7 },
    { x: 3, y: 7 },
    { x: 4, y: 7 },
    { x: 5, y: 7 },
    { x: 6, y: 7 },
  ],
  yellow: [
    { x: 7, y: 1 },
    { x: 7, y: 2 },
    { x: 7, y: 3 },
    { x: 7, y: 4 },
    { x: 7, y: 5 },
    { x: 7, y: 6 },
  ],
  blue: [
    { x: 13, y: 7 },
    { x: 12, y: 7 },
    { x: 11, y: 7 },
    { x: 10, y: 7 },
    { x: 9, y: 7 },
    { x: 8, y: 7 },
  ],
};

export const SAFE_POSITIONS: number[] = [0, 8, 13, 21, 26, 34, 39, 47];

export const START_POSITIONS: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

export const HOME_ENTRY_POSITIONS: Record<PlayerColor, number> = {
  red: 50,
  green: 11,
  yellow: 24,
  blue: 37,
};

export interface TokenData {
  id: string;
  color: PlayerColor;
  index: number;
  state: 'home' | 'active' | 'finished';
  pathPosition: number;
  stepsFromStart: number;
}

export interface PlayerData {
  name: string;
  color: PlayerColor;
  tokens: TokenData[];
  isAI: boolean;
  finishedTokens: number;
}

export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface GameSettings {
  playerCount: number;
  aiDifficulty: AIDifficulty;
  myColor: PlayerColor;
  playerNames: string[];
  aiPlayers: boolean[];
  safeZones: boolean;
  killBonus: boolean;
}

export function getStepsToHomeEntry(_color?: PlayerColor): number {
  return 50;
}

export function getMaxSteps(_color?: PlayerColor): number {
  return 56;
}

export function canTokenMove(token: TokenData, diceValue: number, _color: PlayerColor): boolean {
  if (token.state === 'finished') return false;
  if (token.state === 'home') return diceValue === 6;
  const newSteps = token.stepsFromStart + diceValue;
  const maxSteps = getMaxSteps();
  return newSteps <= maxSteps;
}

export function getTokenBoardPosition(token: TokenData): Position {
  if (token.state === 'home') {
    return HOME_POSITIONS[token.color][token.index];
  }

  if (token.state === 'finished') {
    const hp = HOME_PATHS[token.color];
    return hp[hp.length - 1];
  }

  const stepsToEntry = getStepsToHomeEntry();

  if (token.stepsFromStart > stepsToEntry) {
    const homeIdx = token.stepsFromStart - stepsToEntry - 1;
    const hp = HOME_PATHS[token.color];
    if (homeIdx >= 0 && homeIdx < hp.length) {
      return hp[homeIdx];
    }
    return hp[hp.length - 1];
  }

  const startPos = START_POSITIONS[token.color];
  const mainIdx = (startPos + token.stepsFromStart) % MAIN_PATH.length;
  return MAIN_PATH[mainIdx];
}
