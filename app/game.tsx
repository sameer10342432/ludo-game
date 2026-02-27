import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInUp, ZoomIn,
  useSharedValue, useAnimatedStyle,
  withTiming, withSequence, withDelay, withSpring, withRepeat,
  cancelAnimation, Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useGame } from '@/contexts/GameContext';
import Board from '@/components/game/Board';
import { MiniDiceFace } from '@/components/game/Dice';
import { PLAYER_COLOR_VALUES, PlayerData, PlayerColor } from '@/constants/board';

interface ToastData {
  key: number;
  icon: string;
  message: string;
  color: string;
}

function Toast({ toastKey, icon, message, color }: { toastKey: number; icon: string; message: string; color: string }) {
  const y = useSharedValue(-80);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.75);

  useEffect(() => {
    y.value = withSequence(
      withTiming(0, { duration: 320, easing: Easing.out(Easing.back(2)) }),
      withDelay(1700, withTiming(-80, { duration: 280, easing: Easing.in(Easing.ease) })),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 260 }),
      withDelay(1700, withTiming(0, { duration: 280 })),
    );
    scale.value = withSequence(
      withTiming(1, { duration: 320, easing: Easing.out(Easing.back(1.8)) }),
      withDelay(1700, withTiming(0.85, { duration: 280 })),
    );
  }, [toastKey]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.toast, style, { borderLeftColor: color }]} pointerEvents="none">
      <Text style={styles.toastIcon}>{icon}</Text>
      <Text style={styles.toastMsg}>{message}</Text>
    </Animated.View>
  );
}

function DiceResultPop({ value, isSix }: { value: number | null; isSix: boolean }) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const prevValue = useRef<number | null>(null);

  useEffect(() => {
    if (value !== null && value !== prevValue.current) {
      prevValue.current = value;
      scale.value = withSequence(
        withTiming(1.3, { duration: 120, easing: Easing.out(Easing.back(2)) }),
        withTiming(1.0, { duration: 100 }),
        withDelay(900, withTiming(0, { duration: 220, easing: Easing.in(Easing.ease) })),
      );
      opacity.value = withSequence(
        withTiming(1, { duration: 120 }),
        withDelay(900, withTiming(0, { duration: 220 })),
      );
    }
    if (value === null) {
      scale.value = 0;
      opacity.value = 0;
    }
  }, [value]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!value) return null;
  return (
    <Animated.View style={[styles.resultPop, style]} pointerEvents="none">
      <Text style={[styles.resultNum, isSix && styles.resultNumSix]}>
        {isSix ? '🎲 SIX!' : `${value}`}
      </Text>
    </Animated.View>
  );
}

function ThinkingDots() {
  const d1 = useSharedValue(0.3);
  const d2 = useSharedValue(0.3);
  const d3 = useSharedValue(0.3);
  useEffect(() => {
    const anim = (sv: typeof d1, delay: number) => {
      sv.value = withDelay(delay, withRepeat(
        withSequence(withTiming(1, { duration: 400 }), withTiming(0.3, { duration: 400 })),
        -1, false
      ));
    };
    anim(d1, 0); anim(d2, 130); anim(d3, 260);
    return () => { cancelAnimation(d1); cancelAnimation(d2); cancelAnimation(d3); };
  }, []);
  const s1 = useAnimatedStyle(() => ({ opacity: d1.value }));
  const s2 = useAnimatedStyle(() => ({ opacity: d2.value }));
  const s3 = useAnimatedStyle(() => ({ opacity: d3.value }));
  return (
    <View style={styles.dotsRow}>
      {([s1, s2, s3] as const).map((s, i) => (
        <Animated.View key={i} style={[styles.thinkDot, s]} />
      ))}
    </View>
  );
}

// ─────────────────────────────────────────────
// Rolling dice for corner cards
// ─────────────────────────────────────────────

function CornerRollingDice({
  value,
  canRoll,
  isActive,
  onRoll,
}: {
  value: number | null;
  canRoll: boolean;
  isActive: boolean;
  onRoll: () => void;
}) {
  const SIZE = 42;
  const [displayValue, setDisplayValue] = useState<number>(value ?? 1);
  const [isRolling, setIsRolling] = useState(false);

  const pendingVal = useRef<number | null>(null);
  const faceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scaleAV = useSharedValue(1);
  const rotX = useSharedValue(0);
  const rotY = useSharedValue(0);
  const breathe = useSharedValue(1);
  const sixGlow = useSharedValue(0);

  useEffect(() => {
    if (value !== null) pendingVal.current = value;
  }, [value]);

  useEffect(() => {
    if (canRoll && !isRolling) {
      breathe.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 500, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.92, { duration: 500, easing: Easing.inOut(Easing.sin) }),
        ), -1, false
      );
    } else {
      cancelAnimation(breathe);
      breathe.value = withTiming(1, { duration: 200 });
    }
    return () => cancelAnimation(breathe);
  }, [canRoll, isRolling]);

  useEffect(() => {
    return () => {
      if (faceTimer.current) clearTimeout(faceTimer.current);
      if (safeTimer.current) clearTimeout(safeTimer.current);
    };
  }, []);

  const triggerRoll = useCallback(() => {
    if (!canRoll || isRolling) return;

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }

    setIsRolling(true);
    cancelAnimation(breathe);
    cancelAnimation(sixGlow);
    breathe.value = 1;
    sixGlow.value = 0;

    scaleAV.value = withSequence(
      withTiming(0.82, { duration: 55, easing: Easing.in(Easing.cubic) }),
      withTiming(1.12, { duration: 110, easing: Easing.out(Easing.back(2.5)) }),
      withTiming(1.0, { duration: 70 }),
    );

    rotY.value = withSequence(
      withTiming(180, { duration: 100, easing: Easing.linear }),
      withTiming(360, { duration: 120, easing: Easing.linear }),
      withTiming(520, { duration: 140, easing: Easing.out(Easing.cubic) }),
      withTiming(640, { duration: 160, easing: Easing.out(Easing.cubic) }),
      withTiming(720, { duration: 200, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 0 }),
    );

    rotX.value = withSequence(
      withTiming(22, { duration: 200, easing: Easing.out(Easing.ease) }),
      withTiming(-12, { duration: 200, easing: Easing.inOut(Easing.ease) }),
      withTiming(5, { duration: 150, easing: Easing.inOut(Easing.ease) }),
      withTiming(0, { duration: 170, easing: Easing.out(Easing.ease) }),
    );

    onRoll();

    const DURATION = 800;
    const startTime = Date.now();

    const cycleFaces = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= DURATION - 120) {
        const final = pendingVal.current ?? value ?? 1;
        setDisplayValue(final);
        setIsRolling(false);

        scaleAV.value = withSequence(
          withTiming(1.18, { duration: 70, easing: Easing.out(Easing.ease) }),
          withSpring(1, { damping: 5, stiffness: 260 }),
        );

        if (final === 6) {
          sixGlow.value = withRepeat(
            withSequence(
              withTiming(1, { duration: 300 }),
              withTiming(0.3, { duration: 300 }),
            ), 5, false
          );
        }

        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        return;
      }

      setDisplayValue(Math.floor(Math.random() * 6) + 1);
      const progress = elapsed / DURATION;
      const delay = Math.round(50 + progress * progress * 80);
      faceTimer.current = setTimeout(cycleFaces, delay);
    };

    faceTimer.current = setTimeout(cycleFaces, 40);

    safeTimer.current = setTimeout(() => {
      if (faceTimer.current) clearTimeout(faceTimer.current);
      const final = pendingVal.current ?? value ?? 1;
      setDisplayValue(final);
      setIsRolling(false);
      scaleAV.value = withSequence(
        withTiming(1.15, { duration: 70 }),
        withSpring(1, { damping: 6, stiffness: 250 }),
      );
    }, DURATION + 60);
  }, [canRoll, isRolling, onRoll, value]);

  const diceStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 400 },
      { rotateX: `${rotX.value}deg` },
      { rotateY: `${rotY.value}deg` },
      { scale: scaleAV.value * breathe.value },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: sixGlow.value,
  }));

  return (
    <View style={styles.diceSlot}>
      <Pressable onPress={triggerRoll} disabled={!canRoll} hitSlop={12}>
        <View style={styles.diceContainer}>
          {canRoll && !isRolling && (
            <Animated.View style={[styles.diceGlowRing, glowStyle]} pointerEvents="none" />
          )}
          <Animated.View style={diceStyle}>
            <MiniDiceFace
              value={displayValue}
              size={SIZE}
              active={canRoll || isRolling}
            />
          </Animated.View>
          {!isRolling && displayValue === 6 && isActive && (
            <Animated.View style={[styles.sixMiniGlow, glowStyle]} pointerEvents="none" />
          )}
        </View>
      </Pressable>
      {canRoll && !isRolling && <Text style={styles.tapHint}>TAP!</Text>}
      {isRolling && <Text style={styles.rollingHint}>...</Text>}
    </View>
  );
}

// ─────────────────────────────────────────────
// Corner card
// ─────────────────────────────────────────────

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
  const isAIThinking = isActive && player.isAI && (gamePhase === 'rolling' || gamePhase === 'animating');

  const borderAnim = useSharedValue(0);

  useEffect(() => {
    if (isActive) {
      borderAnim.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 900 }),
          withTiming(0.4, { duration: 900 }),
        ), -1, false
      );
    } else {
      cancelAnimation(borderAnim);
      borderAnim.value = withTiming(0, { duration: 300 });
    }
    return () => cancelAnimation(borderAnim);
  }, [isActive]);

  const cardStyle = useAnimatedStyle(() => ({
    borderColor: isActive
      ? `rgba(${parseInt(c.main.slice(1, 3), 16)},${parseInt(c.main.slice(3, 5), 16)},${parseInt(c.main.slice(5, 7), 16)},${0.4 + borderAnim.value * 0.6})`
      : 'rgba(255,255,255,0.15)',
    borderWidth: isActive ? 2.5 : 1.5,
  }));

  return (
    <Animated.View style={[
      styles.cornerCard,
      cardStyle,
    ]} testID={`player-corner-${playerIndex}`}>
      <View style={styles.avatarWrap}>
        <View style={[styles.cornerAvatar, { borderColor: '#D4AF37' }]}>
          <Image
            source={require('../assets/custom/avatar.png')}
            style={styles.avatarImg}
          />
          {player.isAI && (
            <View style={styles.aiTag}><Text style={styles.aiTagText}>AI</Text></View>
          )}
        </View>
        <Text style={[styles.cornerName, isActive && styles.cornerNameActive]} numberOfLines={1}>
          {player.name}
        </Text>
      </View>

      {isActive && !isUserTurn && gamePhase !== 'finished' && (
        <View style={styles.thinkingDotsWrap}>
          <ThinkingDots />
        </View>
      )}

      <View style={styles.tokenTrack}>
        {player.tokens.map((t, i) => (
          <View key={i} style={[
            styles.trackDot,
            t.state === 'finished' ? styles.trackDotFinished
              : t.state === 'active' ? [styles.trackDotActive, { backgroundColor: c.main }]
                : styles.trackDotHome,
          ]} />
        ))}
      </View>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────
// Main game screen
// ─────────────────────────────────────────────

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const {
    players,
    currentPlayerIndex,
    diceValue,
    gamePhase,
    winner,
    movableTokenIds,
    lastKill,
    consecutiveSixes,
    handleRollDice,
    handleTokenPress,
    resetGame,
  } = useGame();

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const [toast, setToast] = useState<ToastData>({ key: 0, icon: '', message: '', color: Colors.gold });

  const prevDice = useRef<number | null>(null);
  const prevKill = useRef(false);
  const prevFinished = useRef<Record<string, number>>({});
  const toastKeyRef = useRef(0);

  const showToast = useCallback((icon: string, message: string, color: string) => {
    toastKeyRef.current += 1;
    setToast({ key: toastKeyRef.current, icon, message, color });
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, []);

  useEffect(() => {
    if (diceValue !== null && diceValue !== prevDice.current) {
      prevDice.current = diceValue;
      if (consecutiveSixes >= 3) {
        showToast('🚫', 'Three Sixes — Turn lost!', '#FF4444');
      } else if (consecutiveSixes === 2) {
        showToast('🔥', 'Double Six! Amazing!', Colors.gold);
      } else if (diceValue === 6) {
        showToast('🎲', 'Six! Bonus turn!', Colors.gold);
      }
    }
    if (diceValue === null) prevDice.current = null;
  }, [diceValue, consecutiveSixes]);

  useEffect(() => {
    if (lastKill && !prevKill.current) showToast('💥', 'Token sent home!', '#FF6B6B');
    prevKill.current = lastKill;
  }, [lastKill]);

  useEffect(() => {
    players.forEach(p => {
      const prev = prevFinished.current[p.color] ?? 0;
      if (p.finishedTokens > prev) {
        showToast('⭐', `${p.name}'s token home!`, PLAYER_COLOR_VALUES[p.color].main);
        prevFinished.current[p.color] = p.finishedTokens;
      }
    });
  }, [players]);

  const currentPlayer = players[currentPlayerIndex];
  const isUserTurn = !!(currentPlayer && !currentPlayer.isAI);
  const isSix = diceValue === 6;
  const p = (i: number) => players[i] ?? null;

  const handleExit = () => {
    if (Platform.OS === 'web') { resetGame(); router.replace('/'); return; }
    Alert.alert('Leave Game', 'Quit this match?', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => { resetGame(); router.replace('/'); } },
    ]);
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
    if (gamePhase === 'moving' && isUserTurn && movableTokenIds.length > 0) return 'Choose a piece';
    if (!isUserTurn && gamePhase !== 'finished') return `${currentPlayer?.name} thinking…`;
    if (isUserTurn && gamePhase === 'rolling') return 'Tap your dice!';
    return '';
  })();

  return (
    <LinearGradient colors={['#2D1E5F', '#1B1448']} style={styles.container}>
      {/* Pattern Overlay for background texture */}
      <View style={styles.bgPatternedArea}>
        {[...Array(60)].map((_, i) => (
          <View key={i} style={styles.patternIcon}>
            <Text style={styles.patternIconText}>🎲</Text>
          </View>
        ))}
      </View>

      <View style={[styles.topBar, { paddingTop: insets.top + webTopInset + 4 }]}>
        <View style={styles.topActions}>
          <Pressable onPress={() => { }} style={styles.circleBtn}>
            <Text style={styles.circleBtnText}>☰</Text>
          </Pressable>
          <Pressable onPress={() => { }} style={styles.circleBtn}>
            <Text style={styles.circleBtnText}>ℹ</Text>
          </Pressable>
        </View>
        <View style={styles.titleWrap}>
          {/* No title logic in the new mobile-like screen as per image */}
        </View>
        <Pressable onPress={handleExit} style={styles.exitBtn}>
          <Text style={styles.exitText}>×</Text>
        </Pressable>
      </View>

      {toast.message !== '' && (
        <View style={styles.toastLayer} pointerEvents="none">
          <Toast toastKey={toast.key} icon={toast.icon} message={toast.message} color={toast.color} />
        </View>
      )}

      <View style={styles.topRow}>
        {p(1) ? <CornerCard player={p(1)!} {...cardProps(1)} /> : <View style={styles.cornerSpacer} />}
        <View style={styles.topCenter}>
          {statusMsg ? (
            <View style={styles.statusBubble}>
              <Text style={styles.statusText}>{statusMsg}</Text>
            </View>
          ) : null}
          <DiceResultPop value={diceValue} isSix={isSix} />
        </View>
        {p(2) ? <CornerCard player={p(2)!} {...cardProps(2)} /> : <View style={styles.cornerSpacer} />}
      </View>

      <View style={styles.boardContainer}>
        <Board
          players={players}
          movableTokenIds={movableTokenIds}
          onTokenPress={handleTokenPress}
          currentPlayerColor={currentPlayer?.color}
        />
      </View>

      <View style={[styles.bottomRow, { paddingBottom: insets.bottom + webBottomInset + 20 }]}>
        {p(0) ? <CornerCard player={p(0)!} {...cardProps(0)} /> : <View style={styles.cornerSpacer} />}

        <View style={styles.dicePlacementWrap}>
          <View style={styles.mainDiceArea}>
            {isUserTurn && gamePhase === 'rolling' ? (
              <Animated.View style={styles.diceTapHint}>
                <CornerRollingDice
                  value={diceValue}
                  canRoll={true}
                  isActive={true}
                  onRoll={handleRollDice}
                />
              </Animated.View>
            ) : (
              <CornerRollingDice
                value={diceValue}
                canRoll={false}
                isActive={false}
                onRoll={handleRollDice}
              />
            )}
          </View>

          {p(3) ? <CornerCard player={p(3)!} {...cardProps(3)} /> : <View style={styles.cornerSpacer} />}
        </View>
      </View>

      {winner && (
        <Animated.View entering={ZoomIn.duration(400)} style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => { }} />
          <Animated.View entering={FadeInUp.delay(200)} style={styles.winCard}>
            <LinearGradient colors={[Colors.bg2, Colors.bg1]} style={styles.winGrad}>
              <Text style={styles.winCrown}>👑</Text>
              <Text style={styles.winTitle}>Victory!</Text>
              <View style={styles.winRow}>
                <View style={[styles.winDot, { backgroundColor: PLAYER_COLOR_VALUES[winner].main }]} />
                <Text style={styles.winName}>{players.find(p => p.color === winner)?.name}</Text>
              </View>
              <Text style={styles.winSub}>wins the match!</Text>
              <View style={styles.winStats}>
                {players.map(pl => (
                  <View key={pl.color} style={styles.winStatRow}>
                    <View style={[styles.winStatDot, { backgroundColor: PLAYER_COLOR_VALUES[pl.color].main }]} />
                    <Text style={styles.winStatName}>{pl.name}</Text>
                    <View style={styles.winStatTokens}>
                      {pl.tokens.map((t, i) => (
                        <View key={i} style={[
                          styles.winStatToken,
                          { backgroundColor: t.state === 'finished' ? Colors.gold : 'rgba(255,255,255,0.15)' }
                        ]} />
                      ))}
                    </View>
                    <Text style={styles.winStatScore}>{pl.finishedTokens}/4</Text>
                  </View>
                ))}
              </View>
              <View style={styles.winActions}>
                <Pressable onPress={() => { resetGame(); router.replace('/'); }}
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

const CARD_W = 90;

const styles = StyleSheet.create({
  container: { flex: 1 },

  topBar: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 4,
  },
  exitBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  exitText: { fontSize: 20, color: '#FFF', fontFamily: 'Outfit_700Bold' },
  titleWrap: { flex: 1, alignItems: 'center', gap: 3 },
  gameTitle: { fontSize: 15, fontFamily: 'Outfit_700Bold', color: Colors.gold, letterSpacing: 1.5 },
  turnPill: {
    paddingHorizontal: 14, paddingVertical: 4, borderRadius: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 4,
  },
  turnPillText: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: '#FFF' },

  toastLayer: {
    position: 'absolute', top: 0, left: 0, right: 0,
    zIndex: 999, alignItems: 'center', paddingTop: 88,
  },
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(15,8,40,0.92)',
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 20, borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 10, elevation: 12,
  },
  toastIcon: { fontSize: 18 },
  toastMsg: { fontSize: 13, fontFamily: 'Outfit_700Bold', color: '#FFF', letterSpacing: 0.3 },

  topRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between', paddingHorizontal: 6, marginBottom: 4,
  },
  topCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, paddingTop: 6, gap: 6 },
  statusBubble: {
    backgroundColor: 'rgba(0,0,0,0.4)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 4,
  },
  statusText: { fontSize: 11, fontFamily: 'Outfit_600SemiBold', color: 'rgba(255,255,255,0.9)', textAlign: 'center' },

  resultPop: { alignItems: 'center', justifyContent: 'center' },
  resultNum: {
    fontSize: 22, fontFamily: 'Outfit_700Bold', color: '#FFFFFF',
    textShadowColor: 'rgba(180,130,255,0.8)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12,
  },
  resultNumSix: { color: Colors.gold, textShadowColor: 'rgba(255,215,0,0.9)', textShadowRadius: 16 },

  cornerCard: {
    width: CARD_W, alignItems: 'center', gap: 2,
    paddingVertical: 4, paddingHorizontal: 4,
  },
  avatarWrap: { alignItems: 'center', gap: 4 },
  cornerAvatar: {
    width: 60, height: 60, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
    borderWidth: 3, borderColor: '#D4AF37', // Golden border
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5, shadowRadius: 6, elevation: 8,
    backgroundColor: '#333',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 7,
  },
  aiTag: {
    position: 'absolute', bottom: 1, right: 1,
    backgroundColor: '#000', paddingHorizontal: 4, paddingVertical: 1, borderRadius: 4,
    borderWidth: 0.5, borderColor: '#FFD700',
  },
  aiTagText: { fontSize: 8, color: '#FFD700', fontFamily: 'Outfit_700Bold' },
  cornerName: {
    fontSize: 10, fontFamily: 'Outfit_700Bold',
    color: '#FFF', textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2,
  },
  cornerNameActive: { color: Colors.gold },

  thinkingDotsWrap: { marginTop: 4 },
  diceSlot: { alignItems: 'center', gap: 2, minHeight: 52, justifyContent: 'center' },
  diceContainer: { alignItems: 'center', justifyContent: 'center', width: 50, height: 50 },
  diceGlowRing: {
    position: 'absolute', width: 52, height: 52, borderRadius: 14,
    borderWidth: 2, borderColor: 'rgba(180,130,255,0.7)',
  },
  sixMiniGlow: {
    position: 'absolute', width: 54, height: 54, borderRadius: 14,
    borderWidth: 2.5, borderColor: 'rgba(255,215,0,0.9)',
    shadowColor: '#FFD700', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 8, elevation: 6,
  },
  tapHint: { fontSize: 9, fontFamily: 'Outfit_700Bold', color: '#FFD700', letterSpacing: 1 },
  rollingHint: { fontSize: 12, fontFamily: 'Outfit_700Bold', color: 'rgba(255,255,255,0.5)', letterSpacing: 2 },

  diceTapHint: {
    padding: 2,
    borderWidth: 2,
    borderColor: Colors.gold,
    borderRadius: 14,
    shadowColor: Colors.gold,
    shadowOpacity: 0.6,
    shadowRadius: 10,
  },

  bgPatternedArea: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row', flexWrap: 'wrap',
    opacity: 0.05,
  },
  patternIcon: { padding: 15 },
  patternIconText: { fontSize: 24, color: '#FFF' },

  topActions: { flexDirection: 'row', gap: 10 },
  circleBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  circleBtnText: { color: '#FFF', fontSize: 20 },
  mainDiceArea: {
    width: 80, height: 80,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },

  dotsRow: { flexDirection: 'row', gap: 5, height: 38, alignItems: 'center' },
  thinkDot: {
    width: 7, height: 7, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
  tokenTrack: { flexDirection: 'row', gap: 5, marginTop: 3 },
  trackDot: {
    width: 10, height: 10, borderRadius: 5,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2, shadowRadius: 2, elevation: 2,
  },
  trackDotHome: { backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  trackDotActive: {},
  trackDotFinished: {
    backgroundColor: Colors.gold,
    shadowColor: Colors.gold, shadowOpacity: 0.5, shadowRadius: 4,
  },
  crownRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  crownText: { fontSize: 10 },
  crownCount: { fontSize: 10, fontFamily: 'Outfit_700Bold', color: Colors.gold },
  cornerSpacer: { width: CARD_W },

  boardContainer: { alignItems: 'center', justifyContent: 'center', flex: 1 },

  bottomRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    justifyContent: 'space-between', paddingHorizontal: 12,
  },
  dicePlacementWrap: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 15,
  },
  bottomCenter: { flex: 1 },

  errText: { fontSize: 16, fontFamily: 'Outfit_500Medium', color: Colors.textSecondary, textAlign: 'center', marginTop: 100 },
  errBtn: { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, alignSelf: 'center' },
  errBtnText: { fontSize: 14, fontFamily: 'Outfit_500Medium', color: Colors.gold },

  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  winCard: { borderRadius: 24, overflow: 'hidden', width: '85%', maxWidth: 320, borderWidth: 1, borderColor: `${Colors.gold}40` },
  winGrad: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: 24, gap: 6 },
  winCrown: { fontSize: 48 },
  winTitle: { fontSize: 30, fontFamily: 'Outfit_700Bold', color: Colors.gold },
  winRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
  winDot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  winName: { fontSize: 17, fontFamily: 'Outfit_600SemiBold', color: Colors.white },
  winSub: { fontSize: 13, fontFamily: 'Outfit_400Regular', color: Colors.textSecondary, marginBottom: 4 },
  winStats: { width: '100%', gap: 6, marginTop: 4 },
  winStatRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6,
  },
  winStatDot: { width: 10, height: 10, borderRadius: 5 },
  winStatName: { fontSize: 11, fontFamily: 'Outfit_600SemiBold', color: 'rgba(255,255,255,0.8)', flex: 1 },
  winStatTokens: { flexDirection: 'row', gap: 3 },
  winStatToken: { width: 8, height: 8, borderRadius: 4 },
  winStatScore: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: Colors.gold, width: 20, textAlign: 'right' },
  winActions: { marginTop: 16, gap: 12, width: '100%', alignItems: 'center' },
  winBtn: { borderRadius: 14, overflow: 'hidden', width: '100%' },
  winBtnGrad: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  winBtnText: { fontSize: 16, fontFamily: 'Outfit_700Bold', color: Colors.bg1 },
  homeBtn: { paddingVertical: 8 },
  homeBtnText: { fontSize: 14, fontFamily: 'Outfit_500Medium', color: Colors.textSecondary },
});
