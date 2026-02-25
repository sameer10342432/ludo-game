import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Colors from '@/constants/colors';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  withRepeat,
  withDelay,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Svg, { Rect, Circle, Defs, LinearGradient, Stop, RadialGradient } from 'react-native-svg';

const DOT_POSITIONS: Record<number, { cx: number; cy: number }[]> = {
  1: [{ cx: 30, cy: 30 }],
  2: [{ cx: 18, cy: 18 }, { cx: 42, cy: 42 }],
  3: [{ cx: 18, cy: 18 }, { cx: 30, cy: 30 }, { cx: 42, cy: 42 }],
  4: [{ cx: 18, cy: 18 }, { cx: 42, cy: 18 }, { cx: 18, cy: 42 }, { cx: 42, cy: 42 }],
  5: [{ cx: 18, cy: 18 }, { cx: 42, cy: 18 }, { cx: 30, cy: 30 }, { cx: 18, cy: 42 }, { cx: 42, cy: 42 }],
  6: [{ cx: 18, cy: 14 }, { cx: 42, cy: 14 }, { cx: 18, cy: 30 }, { cx: 42, cy: 30 }, { cx: 18, cy: 46 }, { cx: 42, cy: 46 }],
};

function DieFace({
  value,
  size = 64,
  active = true,
  isSix = false,
}: {
  value: number;
  size?: number;
  active?: boolean;
  isSix?: boolean;
}) {
  const dots = DOT_POSITIONS[value] ?? DOT_POSITIONS[1];
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      <Defs>
        <LinearGradient id="diceBody" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor={isSix ? '#3D2200' : active ? '#2D1B6B' : '#1A1A2E'} />
          <Stop offset="100%" stopColor={isSix ? '#1A0E00' : active ? '#130A40' : '#0D0D1C'} />
        </LinearGradient>
        <LinearGradient id="topShine" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
          <Stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </LinearGradient>
        <RadialGradient id="dotGlow" cx="50%" cy="35%" r="65%">
          <Stop offset="0%" stopColor={isSix ? '#FFE066' : '#FFFFFF'} />
          <Stop offset="100%" stopColor={isSix ? 'rgba(255,200,0,0.9)' : 'rgba(220,220,255,0.9)'} />
        </RadialGradient>
      </Defs>
      <Rect x={3} y={5} width={56} height={56} rx={11} fill="rgba(0,0,0,0.35)" />
      <Rect x={1} y={1} width={58} height={58} rx={11} fill="url(#diceBody)" />
      <Rect x={1} y={1} width={58} height={58} rx={11} fill="none"
        stroke={isSix ? 'rgba(255,215,0,0.9)' : active ? 'rgba(180,140,255,0.6)' : 'rgba(255,255,255,0.12)'}
        strokeWidth={isSix ? 3 : 2} />
      {isSix && (
        <Rect x={3} y={3} width={54} height={54} rx={9} fill="none"
          stroke="rgba(255,215,0,0.3)" strokeWidth={1.5} />
      )}
      <Rect x={4} y={3} width={52} height={22} rx={9} fill="url(#topShine)" />
      <Rect x={3} y={3} width={3} height={54} rx={2} fill="rgba(255,255,255,0.1)" />
      {dots.map((d, i) => (
        <Circle key={i} cx={d.cx} cy={d.cy} r={6.2} fill="url(#dotGlow)" />
      ))}
      {dots.map((d, i) => (
        <Circle key={`g-${i}`} cx={d.cx - 1.5} cy={d.cy - 2} r={2.2}
          fill={isSix ? 'rgba(255,255,200,0.7)' : 'rgba(255,255,255,0.55)'} />
      ))}
    </Svg>
  );
}

export function MiniDiceFace({
  value,
  size = 38,
  active = false,
}: {
  value: number;
  size?: number;
  active?: boolean;
}) {
  const dots = DOT_POSITIONS[value] ?? DOT_POSITIONS[1];
  const pulse = useSharedValue(1);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (active) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 550, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.93, { duration: 550, easing: Easing.inOut(Easing.sin) }),
        ), -1, false
      );
      glow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 600 }),
          withTiming(0.4, { duration: 600 }),
        ), -1, false
      );
    } else {
      cancelAnimation(pulse);
      cancelAnimation(glow);
      pulse.value = withTiming(1, { duration: 250 });
      glow.value = withTiming(0, { duration: 250 });
    }
    return () => { cancelAnimation(pulse); cancelAnimation(glow); };
  }, [active]);

  const wrapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  return (
    <Animated.View style={[styles.miniWrap, wrapStyle]}>
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <Defs>
          <LinearGradient id={`mg-${value}-${active}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={active ? '#FFFFFF' : '#2A2060'} />
            <Stop offset="100%" stopColor={active ? '#F0ECFF' : '#14102E'} />
          </LinearGradient>
          <LinearGradient id={`ms-${value}-${active}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={active ? 'rgba(180,140,255,0.3)' : 'rgba(255,255,255,0.2)'} />
            <Stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </LinearGradient>
        </Defs>
        <Rect x={1} y={1} width={58} height={58} rx={11} fill={`url(#mg-${value}-${active})`} />
        <Rect x={2} y={2} width={56} height={21} rx={9} fill={`url(#ms-${value}-${active})`} />
        <Rect x={1} y={1} width={58} height={58} rx={11} fill="none"
          stroke={active ? 'rgba(180,140,255,0.8)' : 'rgba(255,255,255,0.18)'} strokeWidth={2.5} />
        {dots.map((d, i) => (
          <Circle key={i} cx={d.cx} cy={d.cy} r={6}
            fill={active ? '#3D0099' : '#FFFFFF'} />
        ))}
        {dots.map((d, i) => (
          <Circle key={`g-${i}`} cx={d.cx - 1.2} cy={d.cy - 2} r={2}
            fill={active ? 'rgba(200,150,255,0.5)' : 'rgba(255,255,255,0.45)'} />
        ))}
      </Svg>
      {active && (
        <Animated.View style={[styles.miniGlow, glowStyle]} pointerEvents="none" />
      )}
    </Animated.View>
  );
}

interface DiceProps {
  value: number | null;
  onRoll: () => void;
  disabled: boolean;
}

export default function Dice({ value, onRoll, disabled }: DiceProps) {
  const [faceValue, setFaceValue] = useState<number>(value ?? 1);
  const [isRolling, setIsRolling] = useState(false);

  const pendingValue = useRef<number | null>(null);
  const rollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const faceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scale = useSharedValue(1);
  const rotX = useSharedValue(0);
  const rotY = useSharedValue(0);
  const translateY = useSharedValue(0);
  const shadowSc = useSharedValue(1);
  const shadowOp = useSharedValue(0.5);
  const breathe = useSharedValue(1);
  const glowOp = useSharedValue(0.3);

  useEffect(() => {
    if (value !== null) {
      pendingValue.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (!disabled && !isRolling) {
      breathe.value = withRepeat(
        withSequence(
          withTiming(1.025, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.975, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
        ), -1, false
      );
      glowOp.value = withRepeat(
        withSequence(
          withTiming(0.7, { duration: 1000 }),
          withTiming(0.2, { duration: 1000 }),
        ), -1, false
      );
    } else {
      cancelAnimation(breathe);
      cancelAnimation(glowOp);
      breathe.value = withTiming(1, { duration: 200 });
      if (!isRolling) glowOp.value = withTiming(0, { duration: 200 });
    }
    return () => { cancelAnimation(breathe); cancelAnimation(glowOp); };
  }, [disabled, isRolling]);

  const triggerLanding = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    scale.value = withSequence(
      withTiming(1.12, { duration: 80, easing: Easing.out(Easing.ease) }),
      withSpring(1, { damping: 5, stiffness: 280, mass: 0.8 }),
    );
    translateY.value = withSequence(
      withTiming(4, { duration: 60 }),
      withSpring(0, { damping: 6, stiffness: 300 }),
    );
    shadowSc.value = withSequence(
      withTiming(1.3, { duration: 60 }),
      withSpring(1, { damping: 8 }),
    );
    shadowOp.value = withSequence(
      withTiming(0.8, { duration: 60 }),
      withTiming(0.5, { duration: 300 }),
    );
    glowOp.value = withSequence(
      withTiming(1, { duration: 80 }),
      withTiming(0.3, { duration: 600 }),
    );
  }, []);

  const cycleFaces = useCallback((startTime: number, totalDuration: number) => {
    const elapsed = Date.now() - startTime;
    const progress = elapsed / totalDuration;
    const remaining = totalDuration - elapsed;

    if (remaining <= 140) {
      const final = pendingValue.current ?? value ?? 1;
      setFaceValue(final);
      setIsRolling(false);
      triggerLanding();
      return;
    }

    setFaceValue(Math.floor(Math.random() * 6) + 1);
    const baseInterval = 58;
    const slowFactor = progress * progress * 85;
    const nextDelay = Math.round(baseInterval + slowFactor);
    faceTimerRef.current = setTimeout(() => cycleFaces(startTime, totalDuration), nextDelay);
  }, [value, triggerLanding]);

  const handlePress = useCallback(() => {
    if (disabled || isRolling) return;

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }

    setIsRolling(true);
    cancelAnimation(breathe);
    cancelAnimation(glowOp);

    const ROLL_DURATION = 950;

    scale.value = withSequence(
      withTiming(0.91, { duration: 65, easing: Easing.in(Easing.cubic) }),
      withTiming(1.1,  { duration: 120, easing: Easing.out(Easing.back(2.5)) }),
      withTiming(1.0,  { duration: 80 }),
    );

    rotY.value = withSequence(
      withTiming(180, { duration: 110, easing: Easing.linear }),
      withTiming(360, { duration: 130, easing: Easing.linear }),
      withTiming(520, { duration: 150, easing: Easing.linear }),
      withTiming(650, { duration: 170, easing: Easing.out(Easing.cubic) }),
      withTiming(720, { duration: 220, easing: Easing.out(Easing.cubic) }),
      withTiming(0,   { duration: 0 }),
    );

    rotX.value = withSequence(
      withTiming(28,  { duration: 230, easing: Easing.out(Easing.ease) }),
      withTiming(-14, { duration: 220, easing: Easing.inOut(Easing.ease) }),
      withTiming(7,   { duration: 180, easing: Easing.inOut(Easing.ease) }),
      withTiming(0,   { duration: 200, easing: Easing.out(Easing.ease) }),
    );

    translateY.value = withSequence(
      withTiming(-22, { duration: 200, easing: Easing.out(Easing.cubic) }),
      withTiming(-14, { duration: 200, easing: Easing.inOut(Easing.quad) }),
      withTiming(-6,  { duration: 180, easing: Easing.in(Easing.cubic) }),
      withTiming(0,   { duration: 160, easing: Easing.in(Easing.cubic) }),
    );

    shadowSc.value = withSequence(
      withTiming(1.45, { duration: 200, easing: Easing.out(Easing.ease) }),
      withTiming(1.35, { duration: 200 }),
      withTiming(0.75, { duration: 350, easing: Easing.in(Easing.cubic) }),
    );

    shadowOp.value = withSequence(
      withTiming(0.25, { duration: 200 }),
      withTiming(0.2,  { duration: 400 }),
      withTiming(0.6,  { duration: 200 }),
    );

    glowOp.value = withSequence(
      withTiming(1, { duration: 80 }),
      withTiming(0.5, { duration: 700 }),
    );

    onRoll();

    const startTime = Date.now();
    faceTimerRef.current = setTimeout(() => cycleFaces(startTime, ROLL_DURATION), 55);

    rollTimerRef.current = setTimeout(() => {
      if (faceTimerRef.current) clearTimeout(faceTimerRef.current);
      const final = pendingValue.current ?? value ?? 1;
      setFaceValue(final);
      setIsRolling(false);
      triggerLanding();
    }, ROLL_DURATION + 80);
  }, [disabled, isRolling, onRoll, cycleFaces, triggerLanding, value]);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current) clearTimeout(rollTimerRef.current);
      if (faceTimerRef.current) clearTimeout(faceTimerRef.current);
    };
  }, []);

  const sixGlow = useSharedValue(0);

  useEffect(() => {
    if (!isRolling && faceValue === 6) {
      sixGlow.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 350 }),
          withTiming(0.4, { duration: 350 }),
        ), 6, false
      );
    } else if (isRolling) {
      cancelAnimation(sixGlow);
      sixGlow.value = 0;
    }
  }, [faceValue, isRolling]);

  const diceStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 600 },
      { translateY: translateY.value },
      { rotateX: `${rotX.value}deg` },
      { rotateY: `${rotY.value}deg` },
      { scale: scale.value * breathe.value },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: shadowSc.value }],
    opacity: shadowOp.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOp.value,
  }));

  const sixGlowStyle = useAnimatedStyle(() => ({
    opacity: sixGlow.value,
    transform: [{ scale: 1 + sixGlow.value * 0.08 }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      testID="dice-button"
      style={styles.pressable}
    >
      <View style={styles.container}>
        <Animated.View style={[styles.shadow, shadowStyle]} pointerEvents="none" />

        <Animated.View style={[styles.glowRing, glowStyle]} pointerEvents="none" />

        {/* Gold six ring */}
        <Animated.View style={[styles.sixRing, sixGlowStyle]} pointerEvents="none" />

        <Animated.View style={diceStyle}>
          <DieFace value={faceValue} size={74} active={!disabled} isSix={faceValue === 6 && !isRolling} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 90,
    height: 90,
  },
  shadow: {
    position: 'absolute',
    bottom: 2,
    width: 60,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(0,0,0,0.45)',
    transform: [{ scaleX: 1 }],
  },
  glowRing: {
    position: 'absolute',
    width: 86,
    height: 86,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: 'rgba(180,130,255,0.8)',
    shadowColor: '#9B59FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 8,
  },
  miniWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniGlow: {
    position: 'absolute',
    top: -4, left: -4, right: -4, bottom: -4,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(180,130,255,0.9)',
    shadowColor: '#9B59FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 6,
  },
  sixRing: {
    position: 'absolute',
    width: 94,
    height: 94,
    borderRadius: 22,
    borderWidth: 3,
    borderColor: Colors.gold,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 12,
  },
});
