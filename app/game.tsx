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
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import Animated, {
  FadeIn,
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
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <Text style={styles.errorText}>No game in progress</Text>
        <Pressable onPress={() => router.replace('/')} style={styles.errorBtn}>
          <Text style={styles.errorBtnText}>Go Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[Colors.background, '#0E0E2A', Colors.backgroundLight]}
      style={styles.container}
    >
      <View style={[styles.topBar, { paddingTop: insets.top + webTopInset + 8 }]}>
        <Pressable onPress={handleExit} style={styles.exitBtn}>
          <Feather name="arrow-left" size={20} color={Colors.white} />
        </Pressable>
        <View style={styles.turnIndicator}>
          {currentPlayer && (
            <>
              <View style={[styles.turnDot, { backgroundColor: PLAYER_COLOR_VALUES[currentPlayer.color].main }]} />
              <Text style={styles.turnText}>
                {currentPlayer.name}'s Turn
              </Text>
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

      <View style={[styles.controlsBar, { paddingBottom: insets.bottom + webBottomInset + 12 }]}>
        {gamePhase === 'rolling' && isUserTurn && (
          <View style={styles.rollPrompt}>
            <Text style={styles.rollText}>Tap the dice to roll</Text>
          </View>
        )}
        {gamePhase === 'moving' && isUserTurn && movableTokenIds.length > 0 && (
          <View style={styles.rollPrompt}>
            <Text style={styles.rollText}>Select a token to move</Text>
          </View>
        )}
        {!isUserTurn && gamePhase !== 'finished' && (
          <View style={styles.rollPrompt}>
            <Text style={styles.rollText}>{currentPlayer?.name} is thinking...</Text>
          </View>
        )}

        <Dice
          value={diceValue}
          onRoll={handleRollDice}
          disabled={gamePhase !== 'rolling' || !isUserTurn}
        />
      </View>

      {winner && (
        <Animated.View entering={ZoomIn.duration(400)} style={styles.winnerOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} />
          <Animated.View entering={FadeInUp.delay(200)} style={styles.winnerCard}>
            <LinearGradient
              colors={[Colors.surface, Colors.background]}
              style={styles.winnerGradient}
            >
              <MaterialCommunityIcons name="crown" size={56} color={Colors.gold} />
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
                    <MaterialCommunityIcons name="restart" size={20} color={Colors.background} />
                    <Text style={styles.winnerBtnText}>Play Again</Text>
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={() => {
                    resetGame();
                    router.replace('/');
                  }}
                  style={({ pressed }) => [styles.homeBtn, pressed && { opacity: 0.8 }]}
                >
                  <Ionicons name="home" size={18} color={Colors.textSecondary} />
                  <Text style={styles.homeBtnText}>Home</Text>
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
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  turnIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha2,
  },
  turnDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  turnText: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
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
    gap: 10,
    paddingTop: 8,
  },
  rollPrompt: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: `${Colors.surface}80`,
  },
  rollText: {
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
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
    backgroundColor: Colors.surface,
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
    color: Colors.background,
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
