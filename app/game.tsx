import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useGame } from '@/contexts/GameContext';
import Board from '@/components/game/Board';
import { MiniDiceFace } from '@/components/game/Dice';
import { PLAYER_COLOR_VALUES, PlayerData } from '@/constants/board';

function CornerCard({
  player,
  playerIndex,
  currentPlayerIndex,
  diceValue,
  gamePhase,
  onRoll,
  isUserTurn,
}: {
  player: PlayerData;
  playerIndex: number;
  currentPlayerIndex: number;
  diceValue: number | null;
  gamePhase: string;
  onRoll: () => void;
  isUserTurn: boolean;
}) {
  const c = PLAYER_COLOR_VALUES[player.color];
  const isActive = playerIndex === currentPlayerIndex;
  const canRoll = isActive && isUserTurn && gamePhase === 'rolling';
  const diceDisplayValue = diceValue ?? 6;

  const initial = player.name.charAt(0).toUpperCase();
  const finishedCount = player.finishedTokens;

  return (
    <Pressable
      onPress={canRoll ? onRoll : undefined}
      style={[
        styles.cornerCard,
        isActive && { borderColor: c.main, borderWidth: 2.5 },
        canRoll && styles.cornerCardActive,
      ]}
      testID={`player-corner-${playerIndex}`}
    >
      <View style={[styles.cornerAvatar, { backgroundColor: c.main }]}>
        <Text style={styles.cornerInitial}>{initial}</Text>
        {isActive && <View style={styles.activeDot} />}
        {player.isAI && (
          <View style={styles.aiTag}>
            <Text style={styles.aiTagText}>AI</Text>
          </View>
        )}
      </View>

      <Text style={[styles.cornerName, isActive && styles.cornerNameActive]} numberOfLines={1}>
        {player.name}
      </Text>

      <View style={styles.diceSlot}>
        <MiniDiceFace
          value={isActive ? diceDisplayValue : (diceValue ?? 1)}
          size={38}
          active={canRoll}
        />
        {canRoll && (
          <Text style={styles.tapHint}>Tap!</Text>
        )}
      </View>

      <View style={styles.miniTokenRow}>
        {player.tokens.map((t, i) => (
          <View key={i} style={[
            styles.miniToken,
            {
              backgroundColor:
                t.state === 'finished' ? Colors.gold
                : t.state === 'active' ? c.main
                : 'rgba(255,255,255,0.18)',
            }
          ]} />
        ))}
      </View>

      {finishedCount > 0 && (
        <Text style={styles.crownText}>👑 {finishedCount}</Text>
      )}
    </Pressable>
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
  const isUserTurn = !!(currentPlayer && !currentPlayer.isAI);

  const p = (i: number) => players[i] ?? null;

  const handleExit = () => {
    if (Platform.OS === 'web') { resetGame(); router.replace('/'); return; }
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
        <Text style={styles.errText}>No game in progress</Text>
        <Pressable onPress={() => router.replace('/')} style={styles.errBtn}>
          <Text style={styles.errBtnText}>Go Home</Text>
        </Pressable>
      </View>
    );
  }

  const cardProps = (i: number) => ({
    playerIndex: i,
    currentPlayerIndex,
    diceValue,
    gamePhase,
    onRoll: handleRollDice,
    isUserTurn,
  });

  const statusMsg = (() => {
    if (gamePhase === 'moving' && isUserTurn && movableTokenIds.length > 0) return 'Pick a piece to move';
    if (!isUserTurn && gamePhase !== 'finished') return `${currentPlayer?.name} is thinking...`;
    if (isUserTurn && gamePhase === 'rolling') return 'Tap your dice to roll!';
    return '';
  })();

  return (
    <LinearGradient colors={[Colors.bg1, Colors.bg2, Colors.bg3]} style={styles.container}>
      <View style={[styles.topBar, { paddingTop: insets.top + webTopInset + 4 }]}>
        <Pressable onPress={handleExit} style={styles.exitBtn}>
          <Text style={styles.exitText}>←</Text>
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.gameTitle}>LUDO ROYALE</Text>
          {currentPlayer && (
            <View style={[styles.turnPill, { backgroundColor: PLAYER_COLOR_VALUES[currentPlayer.color].main }]}>
              <Text style={styles.turnPillText}>{currentPlayer.name}'s Turn</Text>
            </View>
          )}
        </View>
        <View style={styles.exitBtn} />
      </View>

      <View style={styles.topRow}>
        {p(1) ? (
          <CornerCard player={p(1)!} {...cardProps(1)} />
        ) : <View style={styles.cornerSpacer} />}

        <View style={styles.topCenter}>
          {statusMsg ? (
            <View style={styles.statusBubble}>
              <Text style={styles.statusText}>{statusMsg}</Text>
            </View>
          ) : null}
        </View>

        {p(2) ? (
          <CornerCard player={p(2)!} {...cardProps(2)} />
        ) : <View style={styles.cornerSpacer} />}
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
        {p(0) ? (
          <CornerCard player={p(0)!} {...cardProps(0)} />
        ) : <View style={styles.cornerSpacer} />}

        <View style={styles.bottomCenter} />

        {p(3) ? (
          <CornerCard player={p(3)!} {...cardProps(3)} />
        ) : <View style={styles.cornerSpacer} />}
      </View>

      {winner && (
        <Animated.View entering={ZoomIn.duration(400)} style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => {}} />
          <Animated.View entering={FadeInUp.delay(200)} style={styles.winCard}>
            <LinearGradient colors={[Colors.bg2, Colors.bg1]} style={styles.winGrad}>
              <Text style={styles.winCrown}>👑</Text>
              <Text style={styles.winTitle}>Victory!</Text>
              <View style={styles.winRow}>
                <View style={[styles.winDot, { backgroundColor: PLAYER_COLOR_VALUES[winner].main }]} />
                <Text style={styles.winName}>{players.find(p => p.color === winner)?.name}</Text>
              </View>
              <Text style={styles.winSub}>wins the match!</Text>
              <View style={styles.winActions}>
                <Pressable onPress={handlePlayAgain}
                  style={({ pressed }) => [styles.winBtn, pressed && { opacity: 0.85 }]}>
                  <LinearGradient colors={[Colors.gold, Colors.goldDark]} style={styles.winBtnGrad}>
                    <Text style={styles.winBtnText}>↩  Play Again</Text>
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

const CARD_W = 86;

const styles = StyleSheet.create({
  container: { flex: 1 },

  topBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 4,
  },
  exitBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  exitText: { fontSize: 20, color: '#FFF', fontFamily: 'Outfit_700Bold' },
  titleWrap: { flex: 1, alignItems: 'center', gap: 3 },
  gameTitle: { fontSize: 15, fontFamily: 'Outfit_700Bold', color: Colors.gold, letterSpacing: 1.5 },
  turnPill: {
    paddingHorizontal: 12, paddingVertical: 3, borderRadius: 12,
  },
  turnPillText: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: '#FFF' },

  topRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 4,
  },
  topCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingTop: 6 },
  statusBubble: {
    backgroundColor: 'rgba(0,0,0,0.35)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
  },
  statusText: { fontSize: 11, fontFamily: 'Outfit_600SemiBold', color: 'rgba(255,255,255,0.9)', textAlign: 'center' },

  cornerCard: {
    width: CARD_W, alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 16, paddingVertical: 10, paddingHorizontal: 6,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)',
  },
  cornerCardActive: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    shadowColor: '#FFD700', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5, shadowRadius: 10, elevation: 8,
  },
  cornerAvatar: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  cornerInitial: { fontSize: 20, fontFamily: 'Outfit_700Bold', color: '#FFF' },
  activeDot: {
    position: 'absolute', top: -3, right: -3,
    width: 11, height: 11, borderRadius: 6,
    backgroundColor: '#4ADE80', borderWidth: 2, borderColor: '#FFF',
  },
  aiTag: {
    position: 'absolute', bottom: -3, left: -3,
    backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 3, paddingVertical: 1, borderRadius: 4,
  },
  aiTagText: { fontSize: 8, color: Colors.gold, fontFamily: 'Outfit_700Bold' },
  cornerName: {
    fontSize: 10, fontFamily: 'Outfit_600SemiBold',
    color: 'rgba(255,255,255,0.6)', textAlign: 'center', maxWidth: CARD_W - 8,
  },
  cornerNameActive: { color: '#FFF' },
  diceSlot: { alignItems: 'center', gap: 2 },
  tapHint: { fontSize: 9, fontFamily: 'Outfit_700Bold', color: '#FFD700', letterSpacing: 0.5 },
  miniTokenRow: { flexDirection: 'row', gap: 3 },
  miniToken: { width: 8, height: 8, borderRadius: 4 },
  crownText: { fontSize: 10, color: Colors.gold, fontFamily: 'Outfit_700Bold' },
  cornerSpacer: { width: CARD_W },

  boardContainer: { alignItems: 'center', justifyContent: 'center', flex: 1 },

  bottomRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    justifyContent: 'space-between', paddingHorizontal: 6, paddingTop: 4,
  },
  bottomCenter: { flex: 1 },

  errText: {
    fontSize: 16, fontFamily: 'Outfit_500Medium',
    color: Colors.textSecondary, textAlign: 'center', marginTop: 100,
  },
  errBtn: {
    marginTop: 16, paddingHorizontal: 24, paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, alignSelf: 'center',
  },
  errBtnText: { fontSize: 14, fontFamily: 'Outfit_500Medium', color: Colors.gold },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.82)',
    alignItems: 'center', justifyContent: 'center', zIndex: 100,
  },
  winCard: {
    borderRadius: 24, overflow: 'hidden', width: '80%', maxWidth: 310,
    borderWidth: 1, borderColor: `${Colors.gold}40`,
  },
  winGrad: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24, gap: 8 },
  winCrown: { fontSize: 52 },
  winTitle: { fontSize: 32, fontFamily: 'Outfit_700Bold', color: Colors.gold },
  winRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  winDot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  winName: { fontSize: 18, fontFamily: 'Outfit_600SemiBold', color: Colors.white },
  winSub: { fontSize: 14, fontFamily: 'Outfit_400Regular', color: Colors.textSecondary },
  winActions: { marginTop: 20, gap: 12, width: '100%', alignItems: 'center' },
  winBtn: { borderRadius: 14, overflow: 'hidden', width: '100%' },
  winBtnGrad: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  winBtnText: { fontSize: 16, fontFamily: 'Outfit_700Bold', color: Colors.bg1 },
  homeBtn: { paddingVertical: 8 },
  homeBtnText: { fontSize: 14, fontFamily: 'Outfit_500Medium', color: Colors.textSecondary },
});
