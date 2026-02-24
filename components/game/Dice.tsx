import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Svg, { Rect, Circle } from 'react-native-svg';
import Colors from '@/constants/colors';

interface DiceProps {
  value: number | null;
  onRoll: () => void;
  disabled: boolean;
  rolling?: boolean;
}

const DOT_PATTERNS: Record<number, { cx: number; cy: number }[]> = {
  1: [{ cx: 30, cy: 30 }],
  2: [{ cx: 15, cy: 15 }, { cx: 45, cy: 45 }],
  3: [{ cx: 15, cy: 15 }, { cx: 30, cy: 30 }, { cx: 45, cy: 45 }],
  4: [{ cx: 15, cy: 15 }, { cx: 45, cy: 15 }, { cx: 15, cy: 45 }, { cx: 45, cy: 45 }],
  5: [{ cx: 15, cy: 15 }, { cx: 45, cy: 15 }, { cx: 30, cy: 30 }, { cx: 15, cy: 45 }, { cx: 45, cy: 45 }],
  6: [{ cx: 15, cy: 15 }, { cx: 45, cy: 15 }, { cx: 15, cy: 30 }, { cx: 45, cy: 30 }, { cx: 15, cy: 45 }, { cx: 45, cy: 45 }],
};

function DiceFace({ value }: { value: number }) {
  const dots = DOT_PATTERNS[value] || [];
  return (
    <Svg width={60} height={60} viewBox="0 0 60 60">
      <Rect x={0} y={0} width={60} height={60} rx={10} fill={Colors.surface} stroke={Colors.gold} strokeWidth={2} />
      {dots.map((dot, i) => (
        <Circle key={i} cx={dot.cx} cy={dot.cy} r={5.5} fill={Colors.gold} />
      ))}
    </Svg>
  );
}

export default function Dice({ value, onRoll, disabled, rolling }: DiceProps) {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const displayValue = useRef(value || 1);

  if (value !== null) {
    displayValue.current = value;
  }

  const handlePress = () => {
    if (disabled) return;

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    scale.value = withSequence(
      withTiming(0.85, { duration: 80 }),
      withSpring(1.1, { damping: 4, stiffness: 200 }),
      withSpring(1, { damping: 8, stiffness: 150 }),
    );

    rotation.value = withSequence(
      withTiming(360, { duration: 300, easing: Easing.out(Easing.cubic) }),
      withTiming(720, { duration: 200, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 0 }),
    );

    onRoll();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotateZ: `${rotation.value}deg` },
    ],
  }));

  return (
    <Pressable onPress={handlePress} disabled={disabled} testID="dice-button">
      <Animated.View style={[styles.diceContainer, animatedStyle, disabled && styles.disabled]}>
        <DiceFace value={displayValue.current} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  diceContainer: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  disabled: {
    opacity: 0.5,
  },
});
