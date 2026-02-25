import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  withRepeat,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Svg, { Rect, Circle } from 'react-native-svg';

const DOT_PATTERNS: Record<number, { cx: number; cy: number }[]> = {
  1: [{ cx: 30, cy: 30 }],
  2: [{ cx: 16, cy: 16 }, { cx: 44, cy: 44 }],
  3: [{ cx: 16, cy: 16 }, { cx: 30, cy: 30 }, { cx: 44, cy: 44 }],
  4: [{ cx: 16, cy: 16 }, { cx: 44, cy: 16 }, { cx: 16, cy: 44 }, { cx: 44, cy: 44 }],
  5: [{ cx: 16, cy: 16 }, { cx: 44, cy: 16 }, { cx: 30, cy: 30 }, { cx: 16, cy: 44 }, { cx: 44, cy: 44 }],
  6: [{ cx: 16, cy: 16 }, { cx: 44, cy: 16 }, { cx: 16, cy: 30 }, { cx: 44, cy: 30 }, { cx: 16, cy: 44 }, { cx: 44, cy: 44 }],
};

function DiceFace({ value, size = 60 }: { value: number; size?: number }) {
  const scale = size / 60;
  const dots = DOT_PATTERNS[value] || DOT_PATTERNS[1];
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      <Rect x={1} y={1} width={58} height={58} rx={10} fill="#1A1A2E" />
      <Rect x={2} y={2} width={56} height={20} rx={9} fill="#2A2A4E" />
      <Rect x={2} y={2} width={56} height={56} rx={9} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />
      {dots.map((dot, i) => (
        <Circle key={i} cx={dot.cx} cy={dot.cy} r={6} fill="#FFFFFF" />
      ))}
    </Svg>
  );
}

export function MiniDiceFace({ value, size = 36, active = false }: { value: number; size?: number; active?: boolean }) {
  const dots = DOT_PATTERNS[value] || DOT_PATTERNS[1];
  const scale = useSharedValue(1);

  useEffect(() => {
    if (active) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.08, { duration: 500 }),
          withTiming(0.95, { duration: 500 }),
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(scale);
      scale.value = withTiming(1, { duration: 200 });
    }
    return () => { cancelAnimation(scale); };
  }, [active]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animStyle}>
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <Rect x={1} y={1} width={58} height={58} rx={10}
          fill={active ? '#FFFFFF' : '#2A2A4E'} />
        <Rect x={2} y={2} width={56} height={20} rx={9}
          fill={active ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.08)'} />
        <Rect x={2} y={2} width={56} height={56} rx={9}
          fill="none" stroke={active ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)'} strokeWidth={2} />
        {dots.map((dot, i) => (
          <Circle key={i} cx={dot.cx} cy={dot.cy} r={6}
            fill={active ? '#1B0048' : '#FFFFFF'} />
        ))}
      </Svg>
      {active && (
        <Svg width={size} height={size} viewBox="0 0 60 60"
          style={{ position: 'absolute', top: 0, left: 0 }}>
          <Rect x={0} y={0} width={60} height={60} rx={11} fill="none"
            stroke="#FFD700" strokeWidth={3} />
        </Svg>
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
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const bounce = useSharedValue(1);
  const displayValue = useRef(value || 1);

  if (value !== null) displayValue.current = value;

  useEffect(() => {
    if (!disabled) {
      bounce.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 600 }),
          withTiming(0.97, { duration: 600 }),
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(bounce);
      bounce.value = withTiming(1, { duration: 200 });
    }
    return () => { cancelAnimation(bounce); };
  }, [disabled]);

  const handlePress = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    scale.value = withSequence(
      withTiming(0.75, { duration: 80 }),
      withSpring(1.2, { damping: 4, stiffness: 200 }),
      withSpring(1, { damping: 8, stiffness: 150 }),
    );
    rotation.value = withSequence(
      withTiming(360, { duration: 280, easing: Easing.out(Easing.cubic) }),
      withTiming(720, { duration: 180, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 0 }),
    );
    onRoll();
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value * bounce.value },
      { rotateZ: `${rotation.value}deg` },
    ],
  }));

  return (
    <Pressable onPress={handlePress} disabled={disabled} testID="dice-button">
      <Animated.View style={[styles.wrap, animStyle, disabled && styles.disabled]}>
        <DiceFace value={displayValue.current} size={72} />
        {!disabled && <View style={styles.glowRing} />}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#FFD700', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8, shadowRadius: 14, elevation: 14,
  },
  glowRing: {
    position: 'absolute', top: -6, left: -6, right: -6, bottom: -6,
    borderRadius: 18, borderWidth: 2.5, borderColor: 'rgba(255,215,0,0.6)',
  },
  disabled: { opacity: 0.4 },
});
