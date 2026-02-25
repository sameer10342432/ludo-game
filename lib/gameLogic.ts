import {
  PlayerData,
  TokenData,
  PlayerColor,
  MAIN_PATH,
  START_POSITIONS,
  HOME_PATHS,
  SAFE_POSITIONS,
  TOKENS_PER_PLAYER,
  canTokenMove,
  getStepsToHomeEntry,
  getMaxSteps,
  AIDifficulty,
  GameSettings,
} from '@/constants/board';

export function createPlayers(settings: GameSettings): PlayerData[] {
  const colors: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];
  const playerNames = ['You', 'Bot 1', 'Bot 2', 'Bot 3'];
  const localNames = ['P1', 'P2', 'P3', 'P4'];

  return colors.slice(0, settings.playerCount).map((color, i) => ({
    color,
    name: settings.mode === 'ai'
      ? (i === 0 ? playerNames[0] : playerNames[i])
      : localNames[i],
    tokens: Array.from({ length: TOKENS_PER_PLAYER }, (_, j) => ({
      id: `${color}-${j}`,
      color,
      index: j,
      state: 'home' as const,
      pathPosition: -1,
      stepsFromStart: 0,
    })),
    isAI: settings.mode === 'ai' && i > 0,
    finishedTokens: 0,
  }));
}

export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function getMovableTokens(player: PlayerData, diceValue: number): TokenData[] {
  return player.tokens.filter(t => canTokenMove(t, diceValue, player.color));
}

export function moveToken(
  token: TokenData,
  diceValue: number,
  allPlayers: PlayerData[],
  settings: GameSettings
): { updatedPlayers: PlayerData[]; killed: boolean; finished: boolean } {
  const players = allPlayers.map(p => ({
    ...p,
    tokens: p.tokens.map(t => ({ ...t })),
  }));

  const player = players.find(p => p.color === token.color)!;
  const tokenToMove = player.tokens.find(t => t.id === token.id)!;

  let killed = false;
  let finished = false;

  if (tokenToMove.state === 'home' && diceValue === 6) {
    tokenToMove.state = 'active';
    tokenToMove.stepsFromStart = 0;
    tokenToMove.pathPosition = START_POSITIONS[token.color];
  } else if (tokenToMove.state === 'active') {
    tokenToMove.stepsFromStart += diceValue;

    const totalMainPath = MAIN_PATH.length;
    const startPos = START_POSITIONS[token.color];
    const stepsToHome = getStepsToHomeEntry(token.color);
    const maxSteps = getMaxSteps(token.color);

    if (tokenToMove.stepsFromStart >= maxSteps) {
      tokenToMove.state = 'finished';
      player.finishedTokens += 1;
      finished = true;
    } else if (tokenToMove.stepsFromStart <= stepsToHome) {
      const actualPos = (startPos + tokenToMove.stepsFromStart) % totalMainPath;
      tokenToMove.pathPosition = actualPos;

      if (settings.safeZones && SAFE_POSITIONS.includes(actualPos)) {
      } else {
        for (const otherPlayer of players) {
          if (otherPlayer.color === token.color) continue;
          for (const otherToken of otherPlayer.tokens) {
            if (otherToken.state !== 'active') continue;
            const otherStart = START_POSITIONS[otherToken.color];
            const otherStepsToHome = getStepsToHomeEntry(otherToken.color);
            if (otherToken.stepsFromStart > otherStepsToHome) continue;
            const otherActualPos = (otherStart + otherToken.stepsFromStart) % totalMainPath;
            if (otherActualPos === actualPos) {
              otherToken.state = 'home';
              otherToken.stepsFromStart = 0;
              otherToken.pathPosition = -1;
              killed = true;
            }
          }
        }
      }
    }
  }

  return { updatedPlayers: players, killed, finished };
}

export function getAIMove(
  player: PlayerData,
  diceValue: number,
  allPlayers: PlayerData[],
  difficulty: AIDifficulty,
  settings: GameSettings
): TokenData | null {
  const movable = getMovableTokens(player, diceValue);
  if (movable.length === 0) return null;
  if (movable.length === 1) return movable[0];

  if (difficulty === 'easy') {
    return movable[Math.floor(Math.random() * movable.length)];
  }

  const totalMainPath = MAIN_PATH.length;

  const scored = movable.map(token => {
    let score = 0;
    const tempToken = { ...token };

    if (token.state === 'home' && diceValue === 6) {
      score += 40;
      return { token, score };
    }

    const newSteps = token.stepsFromStart + diceValue;
    const startPos = START_POSITIONS[token.color];
    const stepsToHome = getStepsToHomeEntry(token.color);
    const maxSteps = getMaxSteps(token.color);

    if (newSteps >= maxSteps) {
      score += 100;
      return { token, score };
    }

    if (newSteps > stepsToHome) {
      score += 60;
      return { token, score };
    }

    const newActualPos = (startPos + newSteps) % totalMainPath;

    for (const otherPlayer of allPlayers) {
      if (otherPlayer.color === token.color) continue;
      for (const otherToken of otherPlayer.tokens) {
        if (otherToken.state !== 'active') continue;
        const otherStart = START_POSITIONS[otherToken.color];
        const otherStepsToHome = getStepsToHomeEntry(otherToken.color);
        if (otherToken.stepsFromStart > otherStepsToHome) continue;
        const otherActualPos = (otherStart + otherToken.stepsFromStart) % totalMainPath;
        if (otherActualPos === newActualPos) {
          score += difficulty === 'hard' ? 80 : 50;
        }
      }
    }

    if (SAFE_POSITIONS.includes(newActualPos)) {
      score += 20;
    }

    if (difficulty === 'hard') {
      const currentActualPos = (startPos + token.stepsFromStart) % totalMainPath;
      for (const otherPlayer of allPlayers) {
        if (otherPlayer.color === token.color) continue;
        for (const otherToken of otherPlayer.tokens) {
          if (otherToken.state !== 'active') continue;
          const otherStart = START_POSITIONS[otherToken.color];
          const otherStepsToHome = getStepsToHomeEntry(otherToken.color);
          if (otherToken.stepsFromStart > otherStepsToHome) continue;
          const otherActualPos = (otherStart + otherToken.stepsFromStart) % totalMainPath;
          for (let d = 1; d <= 6; d++) {
            const dangerPos = (otherStart + otherToken.stepsFromStart + d) % totalMainPath;
            if (dangerPos === currentActualPos && !SAFE_POSITIONS.includes(currentActualPos)) {
              score += 15;
            }
          }
        }
      }

      score += token.stepsFromStart * 0.5;
    }

    return { token, score };
  });

  scored.sort((a, b) => b.score - a.score);

  if (difficulty === 'medium' && Math.random() < 0.2) {
    return scored[Math.floor(Math.random() * scored.length)].token;
  }

  return scored[0].token;
}

export function checkWinner(players: PlayerData[]): PlayerColor | null {
  for (const player of players) {
    if (player.finishedTokens === TOKENS_PER_PLAYER) {
      return player.color;
    }
  }
  return null;
}

export function getNextPlayerIndex(current: number, playerCount: number): number {
  return (current + 1) % playerCount;
}
