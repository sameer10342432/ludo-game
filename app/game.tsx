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
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useGame } from '@/contexts/GameContext';
import Board from '@/components/game/Board';
import Dice from '@/components/game/Dice';
import { PLAYER_COLOR_VALUES, PlayerData } from '@/constants/board';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

function PlayerCard({
  player,
  isActive,
  align = 'left',
}: {
  player: PlayerData;
  isActive: boolean;
  align?: 'left' | 'right';
}) {
  const c = PLAYER_COLOR_VALUES[player.color];
  const initial = player.name.charAt(0).toUpperCase();
  const finishedCount = player.finishedTokens;
  const activeCount = player.tokens.filter(t => t.state === 'active').length;

  return (
    <View style={[styles.playerCard, isActive && { borderColor: c.main, borderWidth: 2 }]}>
      <View style={[styles.playerAvatar, { backgroundColor: c.main }]}>
        <Text style={styles.playerInitial}>{initial}</Text>
        {isActive && <View style={styles.activePulse} />}
      </View>
      <Text style={[styles.playerName, isActive && { color: '#FFF' }]} numberOfLines={1}>
        {player.name}
      </Text>
      <View style={styles.tokenDots}>
        {player.tokens.map((t, i) => (
          <View
            key={i}
            style={[
              styles.tokenDot,
              {
                backgroundColor:
                  t.state === 'finished' ? Colors.gold
                  : t.state === 'active' ? c.main
                  : 'rgba(255,255,255,0.2)',
              },
            ]}
          />
        ))}
      </View>
      {finishedCount > 0 && (
        <Text style={styles.crownBadge}>👑{finishedCount}</Text>
      )}
      {player.isAI && (
        <View style={styles.aiChip}>
          <Text style={styles.aiChipText}>AI</Text>
        </View>
      )}
    </View>
  );
}

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const {
    players,
    currentPlayerIndex,
    diceValue,
    gamePhase,
    winner,
    movableTokenIds,
    handleRollDice,
    handleTokenPress,
    resetGame,
  } = useGame();

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const currentPlayer = players[currentPlayerIndex];
  const isUserTurn = currentPlayer && !currentPlayer.isAI;

  const p1 = players[0];
  const p2 = players[1];
  const p3 = players.length > 2 ? players[2] : undefined;
  const p4 = players.length > 3 ? players[3] : undefined;

  const handleExit = () => {
    if (Platform.OS === 'web') {
      resetGame();
      router.replace('/');
      return;
    }
    Alert.alert('Leave Game', 'Quit this match?', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => { resetGame(); router.replace('/'); } },
    ]);
  };

  const handlePlayAgain = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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
    <LinearGradient colors={[Colors.bg1, Colors.bg2, Colors.bg3]} style={styles.container}>
      <View style={[styles.topBar, { paddingTop: insets.top + webTopInset + 4 }]}>
        <Pressable onPress={handleExit} style={styles.exitBtn}>
          <Text style={styles.exitText}>←</Text>
        </Pressable>
        <Text style={styles.gameTitle}>LUDO ROYALE</Text>
        <View style={styles.exitBtn} />
      </View>

      <View style={styles.topRow}>
        {p2 ? (
          <PlayerCard player={p2} isActive={currentPlayerIndex === 1} />
        ) : <View style={styles.cardSpacer} />}

        <View style={styles.topCenter}>
          {currentPlayer && (
            <View style={[styles.turnBadge, { backgroundColor: PLAYER_COLOR_VALUES[currentPlayer.color].main }]}>
              <Text style={styles.turnBadgeText}>
                {currentPlayer.name}'s Turn
              </Text>
            </View>
          )}
        </View>

        {p3 ? (
          <PlayerCard player={p3} isActive={currentPlayerIndex === 2} align="right" />
        ) : <View style={styles.cardSpacer} />}
      </View>

      <View style={styles.boardContainer}>
        <Board
          players={players}
          movableTokenIds={movableTokenIds}
          onTokenPress={handleTokenPress}
          currentPlayerColor={currentPlayer?.color}
        />
      </View>

      <View style={[styles.bottomRow, { paddingBottom: insets.bottom + webBottomInset + 6 }]}>
        {p1 ? (
          <PlayerCard player={p1} isActive={currentPlayerIndex === 0} />
        ) : <View style={styles.cardSpacer} />}

        <View style={styles.diceArea}>
          <View style={styles.statusLine}>
            {gamePhase === 'rolling' && isUserTurn && (
              <Text style={styles.statusText}>Tap to roll!</Text>
            )}
            {gamePhase === 'moving' && isUserTurn && movableTokenIds.length > 0 && (
              <Text style={styles.statusText}>Pick a piece</Text>
            )}
            {!isUserTurn && gamePhase !== 'finished' && (
              <Text style={styles.statusText}>Thinking...</Text>
            )}
          </View>
          <Dice
            value={diceValue}
            onRoll={handleRollDice}
            disabled={gamePhase !== 'rolling' || !isUserTurn}
          />
        </View>

        {p4 ? (
          <PlayerCard player={p4} isActive={currentPlayerIndex === 3} align="right" />
        ) : <View style={styles.cardSpacer} />}
      </View>

      {winner && (
        <Animated.View entering={ZoomIn.duration(400)} style={styles.winnerOverlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} />
          <Animated.View entering={FadeInUp.delay(200)} style={styles.winnerCard}>
            <LinearGradient colors={[Colors.bg2, Colors.bg1]} style={styles.winnerGradient}>
              <Text style={styles.winnerCrown}>👑</Text>
              <Text style={styles.winnerTitle}>Victory!</Text>
              <View style={styles.winnerInfo}>
                <View style={[styles.winnerDot, { backgroundColor: PLAYER_COLOR_VALUES[winner].main }]} />
                <Text style={styles.winnerName}>
                  {players.find(p => p.color === winner)?.name || winner}
                </Text>
              </View>
              <Text style={styles.winnerSubtext}>wins the match!</Text>
              <View style={styles.winnerActions}>
                <Pressable onPress={handlePlayAgain}
                  style={({ pressed }) => [styles.winnerBtn, pressed && { opacity: 0.85 }]}>
                  <LinearGradient colors={[Colors.gold, Colors.goldDark]} style={styles.winnerBtnGrad}>
                    <Text style={styles.winnerBtnText}>↩  Play Again</Text>
                  </LinearGradient>
                </Pressable>
                <Pressable onPress={() => { resetGame(); router.replace('/'); }}
                  style={({ pressed }) => [styles.homeBtn, pressed && { opacity: 0.8 }]}>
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

const CARD_W = 78;

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 14, paddingBottom: 4,
  },
  exitBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  exitText: { fontSize: 20, color: '#FFF', fontFamily: 'Outfit_700Bold' },
  gameTitle: {
    fontSize: 17, fontFamily: 'Outfit_700Bold',
    color: Colors.gold, letterSpacing: 1.5,
  },

  topRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 4,
  },
  topCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  turnBadge: {
    paddingHorizontal: 14, paddingVertical: 5,
    borderRadius: 16, alignItems: 'center',
  },
  turnBadgeText: { fontSize: 12, fontFamily: 'Outfit_700Bold', color: '#FFF' },

  playerCard: {
    width: CARD_W, alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 14, padding: 8,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)',
  },
  playerAvatar: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  playerInitial: { fontSize: 20, fontFamily: 'Outfit_700Bold', color: '#FFF' },
  activePulse: {
    position: 'absolute', top: -3, right: -3,
    width: 11, height: 11, borderRadius: 6,
    backgroundColor: '#4ADE80', borderWidth: 2, borderColor: '#FFF',
  },
  playerName: {
    fontSize: 11, fontFamily: 'Outfit_600SemiBold',
    color: 'rgba(255,255,255,0.65)', textAlign: 'center',
    maxWidth: CARD_W - 8,
  },
  tokenDots: { flexDirection: 'row', gap: 3, marginTop: 1 },
  tokenDot: { width: 8, height: 8, borderRadius: 4 },
  crownBadge: { fontSize: 11, color: Colors.gold, fontFamily: 'Outfit_700Bold' },
  aiChip: {
    backgroundColor: 'rgba(255,215,0,0.15)',
    paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4,
  },
  aiChipText: { fontSize: 9, fontFamily: 'Outfit_700Bold', color: Colors.gold },
  cardSpacer: { width: CARD_W },

  boardContainer: { alignItems: 'center', justifyContent: 'center' },

  bottomRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 6,
    paddingTop: 6, flex: 1,
  },
  diceArea: { flex: 1, alignItems: 'center', gap: 4 },
  statusLine: { minHeight: 18 },
  statusText: {
    fontSize: 12, fontFamily: 'Outfit_600SemiBold',
    color: 'rgba(255,255,255,0.8)', textAlign: 'center',
  },

  errorText: {
    fontSize: 16, fontFamily: 'Outfit_500Medium',
    color: Colors.textSecondary, textAlign: 'center', marginTop: 100,
  },
  errorBtn: {
    marginTop: 16, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, alignSelf: 'center',
  },
  errorBtnText: { fontSize: 14, fontFamily: 'Outfit_500Medium', color: Colors.gold },

  winnerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center', justifyContent: 'center', zIndex: 100,
  },
  winnerCard: {
    borderRadius: 24, overflow: 'hidden', width: '80%', maxWidth: 310,
    borderWidth: 1, borderColor: `${Colors.gold}40`,
  },
  winnerGradient: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24, gap: 8 },
  winnerCrown: { fontSize: 52 },
  winnerTitle: { fontSize: 32, fontFamily: 'Outfit_700Bold', color: Colors.gold },
  winnerInfo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  winnerDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  winnerName: { fontSize: 18, fontFamily: 'Outfit_600SemiBold', color: Colors.white },
  winnerSubtext: { fontSize: 14, fontFamily: 'Outfit_400Regular', color: Colors.textSecondary },
  winnerActions: { marginTop: 20, gap: 12, width: '100%', alignItems: 'center' },
  winnerBtn: { borderRadius: 14, overflow: 'hidden', width: '100%' },
  winnerBtnGrad: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  winnerBtnText: { fontSize: 16, fontFamily: 'Outfit_700Bold', color: Colors.bg1 },
  homeBtn: { paddingVertical: 8 },
  homeBtnText: { fontSize: 14, fontFamily: 'Outfit_500Medium', color: Colors.textSecondary },
});
