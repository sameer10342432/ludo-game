import React, { useRef } from 'react';
import { View, StyleSheet, Pressable, Platform, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Svg, { Rect, Circle, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

interface DiceProps {
  value: number | null;
  onRoll: () => void;
  disabled: boolean;
  rolling?: boolean;
}

const DOT_PATTERNS: Record<number, { cx: number; cy: number }[]> = {
  1: [{ cx: 30, cy: 30 }],
  2: [{ cx: 16, cy: 16 }, { cx: 44, cy: 44 }],
  3: [{ cx: 16, cy: 16 }, { cx: 30, cy: 30 }, { cx: 44, cy: 44 }],
  4: [{ cx: 16, cy: 16 }, { cx: 44, cy: 16 }, { cx: 16, cy: 44 }, { cx: 44, cy: 44 }],
  5: [{ cx: 16, cy: 16 }, { cx: 44, cy: 16 }, { cx: 30, cy: 30 }, { cx: 16, cy: 44 }, { cx: 44, cy: 44 }],
  6: [{ cx: 16, cy: 16 }, { cx: 44, cy: 16 }, { cx: 16, cy: 30 }, { cx: 44, cy: 30 }, { cx: 16, cy: 44 }, { cx: 44, cy: 44 }],
};

function DiceFace({ value }: { value: number }) {
  const dots = DOT_PATTERNS[value] || [];
  return (
    <Svg width={72} height={72} viewBox="0 0 60 60">
      <Defs>
        <SvgGradient id="diceTop" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFE94D" stopOpacity="1" />
          <Stop offset="1" stopColor="#F39C12" stopOpacity="1" />
        </SvgGradient>
      </Defs>
      <Rect x={1} y={1} width={58} height={58} rx={12} fill="#F39C12" />
      <Rect x={1} y={1} width={58} height={30} rx={12} fill="#FFE94D" />
      <Rect x={1} y={25} width={58} height={6} fill="#F39C12" />
      <Rect x={2} y={2} width={56} height={56} rx={11} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
      {dots.map((dot, i) => (
        <Circle key={i} cx={dot.cx} cy={dot.cy} r={6} fill="#C0392B" />
      ))}
    </Svg>
  );
}

export default function Dice({ value, onRoll, disabled }: DiceProps) {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const displayValue = useRef(value || 1);

  if (value !== null) displayValue.current = value;

  const handlePress = () => {
    if (disabled) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    scale.value = withSequence(
      withTiming(0.8, { duration: 80 }),
      withSpring(1.15, { damping: 4, stiffness: 200 }),
      withSpring(1, { damping: 8, stiffness: 150 }),
    );
    rotation.value = withSequence(
      withTiming(360, { duration: 300, easing: Easing.out(Easing.cubic) }),
      withTiming(720, { duration: 200, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 0 }),
    );
    onRoll();
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotateZ: `${rotation.value}deg` }],
  }));

  return (
    <Pressable onPress={handlePress} disabled={disabled} testID="dice-button">
      <Animated.View style={[styles.wrap, animStyle, disabled && styles.disabled]}>
        <DiceFace value={displayValue.current} />
        {!disabled && <View style={styles.glowRing} />}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 82, height: 82,
    alignItems: 'center', justifyContent: 'center', borderRadius: 18,
    shadowColor: '#FFD700', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.7, shadowRadius: 12, elevation: 12,
  },
  glowRing: {
    position: 'absolute',
    top: -4, left: -4, right: -4, bottom: -4,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.55)',
  },
  disabled: { opacity: 0.45 },
});
