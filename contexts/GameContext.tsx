import React, { createContext, useContext, useState, useCallback, useRef, useMemo, ReactNode } from 'react';
import {
  PlayerData,
  TokenData,
  PlayerColor,
  GameSettings,
  GameMode,
  AIDifficulty,
} from '@/constants/board';
import {
  createPlayers,
  rollDice,
  getMovableTokens,
  moveToken,
  getAIMove,
  checkWinner,
  getNextPlayerIndex,
} from '@/lib/gameLogic';
import { getStats, saveStats, addXP } from '@/lib/storage';

type GamePhase = 'setup' | 'rolling' | 'moving' | 'animating' | 'finished';

interface GameContextValue {
  players: PlayerData[];
  currentPlayerIndex: number;
  diceValue: number | null;
  gamePhase: GamePhase;
  winner: PlayerColor | null;
  settings: GameSettings;
  movableTokenIds: string[];
  lastKill: boolean;
  consecutiveSixes: number;
  startGame: (settings: GameSettings) => void;
  handleRollDice: () => void;
  handleTokenPress: (token: TokenData) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [players, setPlayers] = useState<PlayerData[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [gamePhase, setGamePhase] = useState<GamePhase>('setup');
  const [winner, setWinner] = useState<PlayerColor | null>(null);
  const [settings, setSettings] = useState<GameSettings>({
    mode: 'ai',
    playerCount: 2,
    aiDifficulty: 'medium',
    safeZones: true,
    killBonus: true,
  });
  const [movableTokenIds, setMovableTokenIds] = useState<string[]>([]);
  const [lastKill, setLastKill] = useState(false);
  const [consecutiveSixes, setConsecutiveSixes] = useState(0);

  const aiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startGame = useCallback((newSettings: GameSettings) => {
    setSettings(newSettings);
    const newPlayers = createPlayers(newSettings);
    setPlayers(newPlayers);
    setCurrentPlayerIndex(0);
    setDiceValue(null);
    setGamePhase('rolling');
    setWinner(null);
    setMovableTokenIds([]);
    setLastKill(false);
    setConsecutiveSixes(0);
  }, []);

  const advanceTurn = useCallback((
    currentPlayers: PlayerData[],
    currentIdx: number,
    dice: number,
    killed: boolean,
    currentSettings: GameSettings,
    currentSixes: number
  ) => {
    const w = checkWinner(currentPlayers);
    if (w) {
      setWinner(w);
      setGamePhase('finished');
      (async () => {
        const stats = await getStats();
        stats.gamesPlayed += 1;
        if (currentSettings.mode === 'ai' && w === 'red') {
          stats.gamesWon += 1;
          stats.winStreak += 1;
          if (stats.winStreak > stats.bestWinStreak) {
            stats.bestWinStreak = stats.winStreak;
          }
          await addXP(50);
        } else if (currentSettings.mode === 'ai') {
          stats.winStreak = 0;
        }
        await saveStats(stats);
      })();
      return;
    }

    let extraTurn = false;
    if (dice === 6 && currentSixes < 3) {
      extraTurn = true;
    }
    if (killed && currentSettings.killBonus) {
      extraTurn = true;
    }

    if (extraTurn) {
      setDiceValue(null);
      setGamePhase('rolling');
      setMovableTokenIds([]);

      const currentPlayer = currentPlayers[currentIdx];
      if (currentPlayer.isAI) {
        aiTimeoutRef.current = setTimeout(() => {
          performAITurn(currentPlayers, currentIdx, currentSettings);
        }, 800);
      }
      return;
    }

    const nextIdx = getNextPlayerIndex(currentIdx, currentPlayers.length);
    setCurrentPlayerIndex(nextIdx);
    setDiceValue(null);
    setGamePhase('rolling');
    setMovableTokenIds([]);
    setConsecutiveSixes(0);

    const nextPlayer = currentPlayers[nextIdx];
    if (nextPlayer.isAI) {
      aiTimeoutRef.current = setTimeout(() => {
        performAITurn(currentPlayers, nextIdx, currentSettings);
      }, 800);
    }
  }, []);

  const performAITurn = useCallback((currentPlayers: PlayerData[], playerIdx: number, currentSettings: GameSettings) => {
    const dice = rollDice();
    setDiceValue(dice);

    const stats_update = async () => {
      const stats = await getStats();
      stats.totalDiceRolls += 1;
      if (dice === 6) stats.sixesRolled += 1;
      await saveStats(stats);
    };
    stats_update();

    const player = currentPlayers[playerIdx];
    const movable = getMovableTokens(player, dice);

    if (movable.length === 0) {
      setTimeout(() => {
        const nextIdx = getNextPlayerIndex(playerIdx, currentPlayers.length);
        setCurrentPlayerIndex(nextIdx);
        setDiceValue(null);
        setGamePhase('rolling');
        setConsecutiveSixes(0);

        const nextPlayer = currentPlayers[nextIdx];
        if (nextPlayer.isAI) {
          aiTimeoutRef.current = setTimeout(() => {
            performAITurn(currentPlayers, nextIdx, currentSettings);
          }, 800);
        }
      }, 600);
      return;
    }

    const chosenToken = getAIMove(player, dice, currentPlayers, currentSettings.aiDifficulty, currentSettings);
    if (!chosenToken) return;

    setTimeout(() => {
      const { updatedPlayers, killed, finished } = moveToken(chosenToken, dice, currentPlayers, currentSettings);
      setPlayers(updatedPlayers);
      setLastKill(killed);

      const newSixes = dice === 6 ? (0 + 1) : 0;
      if (dice === 6) setConsecutiveSixes(prev => prev + 1);
      else setConsecutiveSixes(0);

      if (killed) {
        (async () => {
          const s = await getStats();
          s.tokensKilled += 1;
          await saveStats(s);
        })();
      }

      setTimeout(() => {
        advanceTurn(updatedPlayers, playerIdx, dice, killed, currentSettings, newSixes);
      }, 1100);
    }, 500);
  }, [advanceTurn]);

  const handleRollDice = useCallback(() => {
    if (gamePhase !== 'rolling') return;
    const currentPlayer = players[currentPlayerIndex];
    if (currentPlayer.isAI) return;

    const dice = rollDice();
    setDiceValue(dice);
    setGamePhase('moving');

    (async () => {
      const stats = await getStats();
      stats.totalDiceRolls += 1;
      if (dice === 6) stats.sixesRolled += 1;
      await saveStats(stats);
    })();

    const newSixes = dice === 6 ? consecutiveSixes + 1 : 0;
    if (dice === 6) setConsecutiveSixes(prev => prev + 1);
    else setConsecutiveSixes(0);

    if (newSixes >= 3) {
      setTimeout(() => {
        const nextIdx = getNextPlayerIndex(currentPlayerIndex, players.length);
        setCurrentPlayerIndex(nextIdx);
        setDiceValue(null);
        setGamePhase('rolling');
        setConsecutiveSixes(0);

        if (players[nextIdx].isAI) {
          aiTimeoutRef.current = setTimeout(() => {
            performAITurn(players, nextIdx, settings);
          }, 800);
        }
      }, 800);
      return;
    }

    const movable = getMovableTokens(currentPlayer, dice);
    if (movable.length === 0) {
      setTimeout(() => {
        advanceTurn(players, currentPlayerIndex, dice, false, settings, newSixes);
      }, 800);
      return;
    }

    setMovableTokenIds(movable.map(t => t.id));
  }, [gamePhase, players, currentPlayerIndex, consecutiveSixes, settings, advanceTurn, performAITurn]);

  const handleTokenPress = useCallback((token: TokenData) => {
    if (gamePhase !== 'moving') return;
    if (!movableTokenIds.includes(token.id)) return;
    if (diceValue === null) return;

    const currentPlayer = players[currentPlayerIndex];
    if (currentPlayer.isAI) return;
    if (token.color !== currentPlayer.color) return;

    setGamePhase('animating');
    setMovableTokenIds([]);

    const { updatedPlayers, killed, finished } = moveToken(token, diceValue, players, settings);
    setPlayers(updatedPlayers);
    setLastKill(killed);

    if (killed) {
      (async () => {
        const s = await getStats();
        s.tokensKilled += 1;
        await saveStats(s);
      })();
    }

    if (finished) {
      (async () => {
        const s = await getStats();
        s.tokensFinished += 1;
        await saveStats(s);
      })();
    }

    setTimeout(() => {
      advanceTurn(updatedPlayers, currentPlayerIndex, diceValue, killed, settings, consecutiveSixes);
    }, 1100);
  }, [gamePhase, movableTokenIds, diceValue, players, currentPlayerIndex, settings, consecutiveSixes, advanceTurn]);

  const resetGame = useCallback(() => {
    if (aiTimeoutRef.current) {
      clearTimeout(aiTimeoutRef.current);
    }
    setPlayers([]);
    setCurrentPlayerIndex(0);
    setDiceValue(null);
    setGamePhase('setup');
    setWinner(null);
    setMovableTokenIds([]);
    setLastKill(false);
    setConsecutiveSixes(0);
  }, []);

  const value = useMemo(() => ({
    players,
    currentPlayerIndex,
    diceValue,
    gamePhase,
    winner,
    settings,
    movableTokenIds,
    lastKill,
    consecutiveSixes,
    startGame,
    handleRollDice,
    handleTokenPress,
    resetGame,
  }), [
    players, currentPlayerIndex, diceValue, gamePhase, winner, settings,
    movableTokenIds, lastKill, consecutiveSixes,
    startGame, handleRollDice, handleTokenPress, resetGame,
  ]);

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}
