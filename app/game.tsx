import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useGame } from '@/contexts/GameContext';
import Board from '@/components/game/Board';
import Dice from '@/components/game/Dice';
import PlayerPanel from '@/components/game/PlayerPanel';
import { PLAYER_COLOR_VALUES } from '@/constants/board';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const {
    players,
    currentPlayerIndex,
    diceValue,
    gamePhase,
    winner,
    settings,
    movableTokenIds,
    handleRollDice,
    handleTokenPress,
    resetGame,
  } = useGame();

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const currentPlayer = players[currentPlayerIndex];
  const isUserTurn = currentPlayer && !currentPlayer.isAI;

  const handleExit = () => {
    if (Platform.OS === 'web') {
      resetGame();
      router.replace('/');
      return;
    }
    Alert.alert(
      'Leave Game',
      'Are you sure you want to quit this match?',
      [
        { text: 'Stay', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            resetGame();
            router.replace('/');
          },
        },
      ]
    );
  };

  const handlePlayAgain = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    resetGame();
    router.replace('/');
  };

  if (players.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.bg1 }]}>
        <Text style={styles.errorText}>No game in progress</Text>
        <Pressable onPress={() => router.replace('/')} style={styles.errorBtn}>
          <Text style={styles.errorBtnText}>Go Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[Colors.bg1, Colors.bg2, Colors.bg3]}
      style={styles.container}
    >
      <View style={[styles.topBar, { paddingTop: insets.top + webTopInset + 6 }]}>
        <Pressable onPress={handleExit} style={styles.exitBtn}>
          <Text style={styles.exitText}>←</Text>
        </Pressable>
        <View style={[styles.turnIndicator, currentPlayer && { borderColor: PLAYER_COLOR_VALUES[currentPlayer.color].main }]}>
          {currentPlayer && (
            <>
              <View style={[styles.turnDot, { backgroundColor: PLAYER_COLOR_VALUES[currentPlayer.color].main }]} />
              <Text style={styles.turnText}>
                {currentPlayer.name}
              </Text>
              <Text style={styles.turnSuffix}>'s Turn</Text>
            </>
          )}
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.topPlayersRow}>
        {players.slice(0, 2).map((p, i) => (
          <PlayerPanel
            key={p.color}
            player={p}
            isActive={currentPlayerIndex === i}
            compact={players.length > 2}
          />
        ))}
      </View>

      <View style={styles.boardContainer}>
        <Board
          players={players}
          movableTokenIds={movableTokenIds}
          onTokenPress={handleTokenPress}
          currentPlayerColor={currentPlayer?.color}
        />
      </View>

      {players.length > 2 && (
        <View style={styles.bottomPlayersRow}>
          {players.slice(2).map((p, i) => (
            <PlayerPanel
              key={p.color}
              player={p}
              isActive={currentPlayerIndex === i + 2}
              compact
            />
          ))}
        </View>
      )}

      <View style={[styles.controlsBar, { paddingBottom: insets.bottom + webBottomInset + 8 }]}>
        <View style={styles.diceRow}>
          <Dice
            value={diceValue}
            onRoll={handleRollDice}
            disabled={gamePhase !== 'rolling' || !isUserTurn}
          />
          <View style={styles.statusWrap}>
            {gamePhase === 'rolling' && isUserTurn && (
              <Text style={styles.rollText}>🎲 Tap to roll!</Text>
            )}
            {gamePhase === 'moving' && isUserTurn && movableTokenIds.length > 0 && (
              <Text style={styles.rollText}>👆 Pick a piece</Text>
            )}
            {!isUserTurn && gamePhase !== 'finished' && (
              <Text style={styles.rollText}>⏳ {currentPlayer?.name}...</Text>
            )}
            {diceValue !== null && (
              <View style={styles.diceResultBadge}>
                <Text style={styles.diceResultText}>Rolled: {diceValue}</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {winner && (
        <Animated.View entering={ZoomIn.duration(400)} style={styles.winnerOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} />
          <Animated.View entering={FadeInUp.delay(200)} style={styles.winnerCard}>
            <LinearGradient
              colors={[Colors.bg2, Colors.bg1]}
              style={styles.winnerGradient}
            >
              <Text style={styles.winnerCrown}>👑</Text>
              <Text style={styles.winnerTitle}>Victory!</Text>
              <View style={styles.winnerInfo}>
                <View style={[styles.winnerDot, { backgroundColor: PLAYER_COLOR_VALUES[winner].main }]} />
                <Text style={styles.winnerName}>
                  {players.find(p => p.color === winner)?.name || winner}
                </Text>
              </View>
              <Text style={styles.winnerSubtext}>wins the match</Text>

              <View style={styles.winnerActions}>
                <Pressable
                  onPress={handlePlayAgain}
                  style={({ pressed }) => [styles.winnerBtn, pressed && { opacity: 0.8 }]}
                >
                  <LinearGradient
                    colors={[Colors.gold, Colors.goldDark]}
                    style={styles.winnerBtnGradient}
                  >
                    <Text style={styles.winnerBtnText}>↩  Play Again</Text>
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={() => {
                    resetGame();
                    router.replace('/');
                  }}
                  style={({ pressed }) => [styles.homeBtn, pressed && { opacity: 0.8 }]}
                >
                  <Text style={styles.homeBtnText}>🏠  Home</Text>
                </Pressable>
              </View>
            </LinearGradient>
          </Animated.View>
        </Animated.View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  exitBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exitText: {
    fontSize: 22,
    color: '#FFFFFF',
    fontFamily: 'Outfit_600SemiBold',
  },
  turnIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.30)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  turnDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  turnText: {
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
    color: Colors.white,
  },
  turnSuffix: {
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    color: 'rgba(255,255,255,0.75)',
  },
  topPlayersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: 8,
  },
  boardContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  bottomPlayersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    gap: 8,
    marginTop: 8,
  },
  controlsBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  diceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statusWrap: {
    gap: 6,
    alignItems: 'flex-start',
  },
  rollText: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
  },
  diceResultBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  diceResultText: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
    color: Colors.textSecondary,
  },
  errorText: {
    fontSize: 16,
    fontFamily: 'Outfit_500Medium',
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 100,
  },
  errorBtn: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    alignSelf: 'center',
  },
  errorBtnText: {
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
    color: Colors.gold,
  },
  winnerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  winnerCard: {
    borderRadius: 24,
    overflow: 'hidden',
    width: '80%',
    maxWidth: 320,
    borderWidth: 1,
    borderColor: `${Colors.gold}40`,
  },
  winnerGradient: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
    gap: 8,
  },
  winnerCrown: {
    fontSize: 52,
    marginBottom: 4,
  },
  winnerTitle: {
    fontSize: 32,
    fontFamily: 'Outfit_700Bold',
    color: Colors.gold,
    marginTop: 8,
  },
  winnerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  winnerDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  winnerName: {
    fontSize: 18,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
  },
  winnerSubtext: {
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textSecondary,
  },
  winnerActions: {
    marginTop: 24,
    gap: 12,
    width: '100%',
    alignItems: 'center',
  },
  winnerBtn: {
    borderRadius: 14,
    overflow: 'hidden',
    width: '100%',
  },
  winnerBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  winnerBtnText: {
    fontSize: 16,
    fontFamily: 'Outfit_700Bold',
    color: Colors.bg1,
  },
  homeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  homeBtnText: {
    fontSize: 14,
    fontFamily: 'Outfit_500Medium',
    color: Colors.textSecondary,
  },
});
