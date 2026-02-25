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
    <Svg width={70} height={70} viewBox="0 0 60 60">
      <Defs>
        <SvgGradient id="diceGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFE94D" stopOpacity="1" />
          <Stop offset="1" stopColor="#F39C12" stopOpacity="1" />
        </SvgGradient>
      </Defs>
      <Rect x={1} y={1} width={58} height={58} rx={12} fill="url(#diceGrad)" />
      <Rect x={1} y={1} width={58} height={28} rx={12} fill="#FFE94D" opacity={0.5} />
      <Rect x={2} y={2} width={56} height={56} rx={11} fill="none" stroke="#FFF" strokeWidth={1.5} strokeOpacity={0.4} />
      {dots.map((dot, i) => (
        <Circle key={i} cx={dot.cx} cy={dot.cy} r={6} fill="#C0392B" />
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
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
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

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotateZ: `${rotation.value}deg` }],
  }));

  return (
    <Pressable onPress={handlePress} disabled={disabled} testID="dice-button">
      <Animated.View style={[styles.diceWrap, animatedStyle, disabled && styles.disabled]}>
        <DiceFace value={displayValue.current} />
        {!disabled && (
          <View style={styles.glowRing} />
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  diceWrap: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.7,
    shadowRadius: 12,
    elevation: 10,
  },
  glowRing: {
    position: 'absolute',
    inset: -4,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,215,0,0.5)',
  },
  disabled: {
    opacity: 0.45,
  },
});
