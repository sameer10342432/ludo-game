export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export interface Position {
  x: number;
  y: number;
}

export const BOARD_SIZE = 15;
export const TOKENS_PER_PLAYER = 4;

export const PLAYER_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export const PLAYER_COLOR_VALUES: Record<PlayerColor, { main: string; light: string; dark: string }> = {
  red: { main: '#E84C3D', light: '#FF6B5B', dark: '#C0392B' },
  green: { main: '#27AE60', light: '#4CD97B', dark: '#1E8449' },
  yellow: { main: '#F1C40F', light: '#FFE066', dark: '#D4AC0D' },
  blue: { main: '#2980B9', light: '#5DADE2', dark: '#1F6694' },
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
  { x: 0, y: 8 },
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

export const START_POSITIONS: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

export const HOME_ENTRY_POSITIONS: Record<PlayerColor, number> = {
  red: 51,
  green: 12,
  yellow: 25,
  blue: 38,
};

export const SAFE_POSITIONS: number[] = [0, 8, 13, 21, 26, 34, 39, 47];

export type TokenState = 'home' | 'active' | 'finished';

export interface TokenData {
  id: string;
  color: PlayerColor;
  index: number;
  state: TokenState;
  pathPosition: number;
  stepsFromStart: number;
}

export interface PlayerData {
  color: PlayerColor;
  name: string;
  tokens: TokenData[];
  isAI: boolean;
  finishedTokens: number;
}

export type GameMode = 'local' | 'ai';
export type AIDifficulty = 'easy' | 'medium' | 'hard';

export interface GameSettings {
  mode: GameMode;
  playerCount: number;
  aiDifficulty: AIDifficulty;
  safeZones: boolean;
  killBonus: boolean;
}

export function getTokenBoardPosition(token: TokenData): Position {
  if (token.state === 'home') {
    return HOME_POSITIONS[token.color][token.index];
  }
  if (token.state === 'finished') {
    return HOME_PATHS[token.color][5];
  }

  const totalMainPath = MAIN_PATH.length;
  const startPos = START_POSITIONS[token.color];
  const homeEntry = HOME_ENTRY_POSITIONS[token.color];

  const stepsToHomeEntry = homeEntry >= startPos
    ? homeEntry - startPos + 1
    : totalMainPath - startPos + homeEntry + 1;

  if (token.stepsFromStart > stepsToHomeEntry) {
    const homePathIndex = token.stepsFromStart - stepsToHomeEntry - 1;
    if (homePathIndex < HOME_PATHS[token.color].length) {
      return HOME_PATHS[token.color][homePathIndex];
    }
    return HOME_PATHS[token.color][5];
  }

  const actualPos = (startPos + token.stepsFromStart) % totalMainPath;
  return MAIN_PATH[actualPos];
}

export function canTokenMove(token: TokenData, diceValue: number, color: PlayerColor): boolean {
  if (token.state === 'finished') return false;
  if (token.state === 'home') return diceValue === 6;

  const totalMainPath = MAIN_PATH.length;
  const startPos = START_POSITIONS[color];
  const homeEntry = HOME_ENTRY_POSITIONS[color];

  const stepsToHomeEntry = homeEntry >= startPos
    ? homeEntry - startPos + 1
    : totalMainPath - startPos + homeEntry + 1;

  const newSteps = token.stepsFromStart + diceValue;
  const maxSteps = stepsToHomeEntry + HOME_PATHS[color].length;

  return newSteps <= maxSteps;
}

export function isTokenSafe(token: TokenData): boolean {
  if (token.state !== 'active') return false;

  const totalMainPath = MAIN_PATH.length;
  const startPos = START_POSITIONS[token.color];
  const homeEntry = HOME_ENTRY_POSITIONS[token.color];
  const stepsToHomeEntry = homeEntry >= startPos
    ? homeEntry - startPos + 1
    : totalMainPath - startPos + homeEntry + 1;

  if (token.stepsFromStart > stepsToHomeEntry) return true;

  const actualPos = (startPos + token.stepsFromStart) % totalMainPath;
  return SAFE_POSITIONS.includes(actualPos);
}
