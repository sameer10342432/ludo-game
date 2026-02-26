import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Pressable } from 'react-native';
import Svg, {
  Rect, Circle, Path, G, Polygon, Ellipse,
  Defs, LinearGradient, Stop, RadialGradient,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  withRepeat,
  cancelAnimation,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import {
  BOARD_SIZE,
  MAIN_PATH,
  HOME_PATHS,
  HOME_POSITIONS,
  SAFE_POSITIONS,
  START_POSITIONS,
  PLAYER_COLOR_VALUES,
  PlayerColor,
  TokenData,
  getTokenBoardPosition,
} from '@/constants/board';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BOARD_WIDTH = Math.min(SCREEN_WIDTH - 8, 400);
const CS = BOARD_WIDTH / BOARD_SIZE;
const TOKEN_SIZE = CS * 0.82;
const STEP_MS = 115;

interface BoardProps {
  players: { color: PlayerColor; tokens: TokenData[] }[];
  movableTokenIds: string[];
  onTokenPress: (token: TokenData) => void;
  currentPlayerColor?: PlayerColor;
}

function StarPoints(cx: number, cy: number, r: number, n = 5): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.42;
    pts.push(`${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`);
  }
  return pts.join(' ');
}

function HomeBase({ color, startX, startY }: { color: PlayerColor; startX: number; startY: number }) {
  const c = PLAYER_COLOR_VALUES[color];
  const x = startX * CS, y = startY * CS, size = 6 * CS;
  const pad = CS * 0.65, inner = size - pad * 2;
  const uid = `hb-${color}`;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0.8" y2="1">
          <Stop offset="0%" stopColor={c.light} />
          <Stop offset="50%" stopColor={c.main} />
          <Stop offset="100%" stopColor={c.dark} />
        </LinearGradient>
        <RadialGradient id={`${uid}-glow`} cx="35%" cy="30%" r="70%">
          <Stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
          <Stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </RadialGradient>
        <RadialGradient id={`${uid}-inner`} cx="45%" cy="35%" r="65%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="100%" stopColor="#F0EBE0" />
        </RadialGradient>
      </Defs>
      <Rect x={x + 2} y={y + 5} width={size} height={size} fill="rgba(0,0,0,0.25)" rx={CS * 0.55} />
      <Rect x={x} y={y} width={size} height={size} fill={c.dark} rx={CS * 0.55} />
      <Rect x={x + 2} y={y + 2} width={size - 4} height={size - 4}
        fill={`url(#${uid}-bg)`} rx={CS * 0.48} />
      <Rect x={x + 2} y={y + 2} width={size - 4} height={size - 4}
        fill={`url(#${uid}-glow)`} rx={CS * 0.48} />
      <Rect x={x + 4} y={y + 4} width={size - 8} height={size - 8}
        fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={1.8} rx={CS * 0.4} />
      <Rect x={x + pad + 1} y={y + pad + 3} width={inner} height={inner}
        fill="rgba(0,0,0,0.15)" rx={CS * 0.22} />
      <Rect x={x + pad} y={y + pad} width={inner} height={inner}
        fill={`url(#${uid}-inner)`} rx={CS * 0.22} />
      <Rect x={x + pad} y={y + pad} width={inner} height={inner}
        fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={1.2} rx={CS * 0.22} />
      <Rect x={x + pad + 2} y={y + pad + 2} width={inner - 4} height={(inner - 4) * 0.35}
        fill="rgba(255,255,255,0.15)" rx={CS * 0.15} />
      {HOME_POSITIONS[color].map((pos, i) => (
        <G key={i}>
          <Circle cx={pos.x * CS} cy={pos.y * CS + 2} r={CS * 0.38} fill="rgba(0,0,0,0.12)" />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.38} fill="rgba(255,255,255,0.9)" />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.38}
            fill="none" stroke={c.main} strokeWidth={2.5} opacity={0.6} />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.24} fill={c.main} opacity={0.15} />
          <Circle cx={pos.x * CS - CS * 0.08} cy={pos.y * CS - CS * 0.08}
            r={CS * 0.12} fill="rgba(255,255,255,0.25)" />
        </G>
      ))}
    </G>
  );
}

function HomeColumn({ color }: { color: PlayerColor }) {
  const c = PLAYER_COLOR_VALUES[color];
  const uid = `hc-${color}`;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${uid}-tile`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={c.light} stopOpacity={0.85} />
          <Stop offset="100%" stopColor={c.main} stopOpacity={0.65} />
        </LinearGradient>
      </Defs>
      {HOME_PATHS[color].map((pos, i) => {
        const isEnd = i === HOME_PATHS[color].length - 1;
        const ccx = pos.x * CS + CS / 2, ccy = pos.y * CS + CS / 2;
        return (
          <G key={i}>
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 2} width={CS - 1} height={CS - 1}
              fill="rgba(0,0,0,0.08)" rx={3} />
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill={isEnd ? c.main : `url(#${uid}-tile)`} rx={3} />
            <Rect x={pos.x * CS + 1.5} y={pos.y * CS + 1.5} width={CS - 3} height={(CS - 3) * 0.38}
              fill="rgba(255,255,255,0.25)" rx={2} />
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={0.5} rx={3} />
            {isEnd && (
              <G>
                <Circle cx={ccx} cy={ccy} r={CS * 0.34} fill="rgba(255,255,255,0.25)" />
                <Polygon points={StarPoints(ccx, ccy, CS * 0.3)} fill="rgba(255,255,255,0.92)" />
                <Polygon points={StarPoints(ccx, ccy, CS * 0.16)} fill="rgba(255,255,255,0.4)" />
              </G>
            )}
          </G>
        );
      })}
    </G>
  );
}

function PathCells() {
  const startColors: Record<number, { bg: string; accent: string }> = {
    [START_POSITIONS.red]:    { bg: '#FFDDD8', accent: PLAYER_COLOR_VALUES.red.main },
    [START_POSITIONS.green]:  { bg: '#D4F5E0', accent: PLAYER_COLOR_VALUES.green.main },
    [START_POSITIONS.yellow]: { bg: '#FFF5C8', accent: PLAYER_COLOR_VALUES.yellow.dark },
    [START_POSITIONS.blue]:   { bg: '#D4EAFF', accent: PLAYER_COLOR_VALUES.blue.main },
  };
  return (
    <G>
      {MAIN_PATH.map((pos, i) => {
        const safe = SAFE_POSITIONS.includes(i);
        const override = startColors[i];
        const fill = override?.bg ?? '#FEFCF8';
        const accent = override?.accent ?? null;
        const ccx = pos.x * CS + CS / 2, ccy = pos.y * CS + CS / 2;
        return (
          <G key={i}>
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 1.5} width={CS - 1} height={CS - 1}
              fill="rgba(0,0,0,0.06)" rx={3} />
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill={fill} rx={3} />
            <Rect x={pos.x * CS + 1.5} y={pos.y * CS + 1} width={CS - 3} height={(CS - 2) * 0.35}
              fill="rgba(255,255,255,0.6)" rx={2} />
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={0.6} rx={3} />
            {safe && !accent && (
              <G>
                <Circle cx={ccx} cy={ccy} r={CS * 0.3} fill="rgba(255,215,0,0.22)" />
                <Polygon points={StarPoints(ccx, ccy, CS * 0.25)} fill="#FFCA28" />
                <Polygon points={StarPoints(ccx, ccy, CS * 0.14)} fill="rgba(255,255,255,0.5)" />
              </G>
            )}
            {accent && (
              <G>
                <Circle cx={ccx} cy={ccy} r={CS * 0.32} fill={`${accent}22`} />
                <Polygon points={StarPoints(ccx, ccy, CS * 0.28)} fill={accent} opacity={0.9} />
                <Polygon points={StarPoints(ccx, ccy, CS * 0.15)} fill="rgba(255,255,255,0.35)" />
              </G>
            )}
          </G>
        );
      })}
    </G>
  );
}

function CenterPiece() {
  const cx = 7.5 * CS, cy = 7.5 * CS, half = CS * 1.5;
  const bx = cx - half, by = cy - half, cSize = 3 * CS;
  const colors = PLAYER_COLOR_VALUES;
  const tris = [
    { c: colors.red.main,    cl: colors.red.light,    p: `${bx},${by + cSize} ${bx + cSize},${by + cSize} ${cx},${cy}` },
    { c: colors.green.main,  cl: colors.green.light,  p: `${bx},${by} ${bx},${by + cSize} ${cx},${cy}` },
    { c: colors.yellow.main, cl: colors.yellow.light, p: `${bx},${by} ${bx + cSize},${by} ${cx},${cy}` },
    { c: colors.blue.main,   cl: colors.blue.light,   p: `${bx + cSize},${by} ${bx + cSize},${by + cSize} ${cx},${cy}` },
  ];
  return (
    <G>
      <Defs>
        <RadialGradient id="centerGloss" cx="38%" cy="32%" r="68%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="80%" stopColor="#F5F0E5" />
          <Stop offset="100%" stopColor="#E8E0D0" />
        </RadialGradient>
        {tris.map((t, i) => (
          <LinearGradient key={i} id={`ct-${i}`} x1="0.5" y1="0.5" x2={i % 2 === 0 ? '0' : '1'} y2={i < 2 ? '1' : '0'}>
            <Stop offset="0%" stopColor={t.cl} stopOpacity={0.95} />
            <Stop offset="100%" stopColor={t.c} />
          </LinearGradient>
        ))}
      </Defs>
      <Rect x={bx + 2} y={by + 4} width={cSize} height={cSize}
        fill="rgba(0,0,0,0.15)" rx={10} />
      <Rect x={bx} y={by} width={cSize} height={cSize}
        fill="url(#centerGloss)" rx={10} />
      <Rect x={bx} y={by} width={cSize} height={cSize}
        fill="none" stroke="rgba(0,0,0,0.1)" strokeWidth={1.5} rx={10} />
      {tris.map((t, i) => (
        <Polygon key={i} points={t.p} fill={`url(#ct-${i})`} />
      ))}
      {tris.map((t, i) => (
        <Polygon key={`e-${i}`} points={t.p} fill="none"
          stroke="rgba(255,255,255,0.4)" strokeWidth={1} />
      ))}
      <Rect x={bx + 2} y={by + 2} width={cSize - 4} height={(cSize - 4) * 0.3}
        fill="rgba(255,255,255,0.08)" rx={8} />
      <Circle cx={cx} cy={cy} r={CS * 0.48} fill="rgba(255,255,255,0.95)" />
      <Circle cx={cx} cy={cy} r={CS * 0.44}
        fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
      <Polygon points={StarPoints(cx, cy, CS * 0.34)} fill="#FFD700" />
      <Polygon points={StarPoints(cx, cy, CS * 0.2)} fill="rgba(255,255,255,0.45)" />
      <Circle cx={cx - CS * 0.1} cy={cy - CS * 0.12} r={CS * 0.14}
        fill="rgba(255,255,255,0.55)" />
    </G>
  );
}

function PawnSvg({ color, size }: { color: PlayerColor; size: number }) {
  const c = PLAYER_COLOR_VALUES[color];
  const cx = size / 2, cy = size / 2;
  const r = size * 0.46;
  const headR = r * 0.4, headCY = cy - r * 0.65;
  const topW = r * 0.22, botW = r * 0.76;
  const neckTopY = cy - r * 0.28, neckBotY = cy - r * 0.04;
  const bodyBotY = cy + r * 0.9;
  const body = [
    `M ${cx - botW} ${bodyBotY}`,
    `Q ${cx - botW * 0.9} ${cy + r * 0.3} ${cx - topW} ${neckBotY}`,
    `L ${cx - topW} ${neckTopY} L ${cx + topW} ${neckTopY} L ${cx + topW} ${neckBotY}`,
    `Q ${cx + botW * 0.9} ${cy + r * 0.3} ${cx + botW} ${bodyBotY} Z`,
  ].join(' ');
  const uid = `pw-${color}`;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <LinearGradient id={`${uid}-body`} x1="0.3" y1="0" x2="0.7" y2="1">
          <Stop offset="0%" stopColor={c.light} />
          <Stop offset="35%" stopColor={c.main} />
          <Stop offset="100%" stopColor={c.dark} />
        </LinearGradient>
        <RadialGradient id={`${uid}-head`} cx="35%" cy="28%" r="65%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.5} />
          <Stop offset="30%" stopColor={c.light} />
          <Stop offset="85%" stopColor={c.main} />
          <Stop offset="100%" stopColor={c.dark} />
        </RadialGradient>
        <RadialGradient id={`${uid}-gloss`} cx="30%" cy="25%" r="55%">
          <Stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
          <Stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </RadialGradient>
        <LinearGradient id={`${uid}-base`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="rgba(0,0,0,0.05)" />
          <Stop offset="100%" stopColor="rgba(0,0,0,0.35)" />
        </LinearGradient>
      </Defs>
      <Ellipse cx={cx} cy={bodyBotY + 2} rx={botW * 0.85} ry={r * 0.12} fill="rgba(0,0,0,0.3)" />
      <Path d={body} fill="rgba(0,0,0,0.35)" transform="translate(1,3)" />
      <Circle cx={cx + 1} cy={headCY + 3} r={headR} fill="rgba(0,0,0,0.35)" />
      <Path d={body} fill={`url(#${uid}-body)`}
        stroke={c.dark} strokeWidth={1.2} strokeLinejoin="round" />
      <Path d={body} fill={`url(#${uid}-base)`} />
      <Circle cx={cx} cy={headCY} r={headR}
        fill={`url(#${uid}-head)`} stroke={c.dark} strokeWidth={1.2} />
      <Circle cx={cx} cy={headCY} r={headR}
        fill={`url(#${uid}-gloss)`} />
      <Circle cx={cx - headR * 0.2} cy={headCY - headR * 0.25}
        r={headR * 0.22} fill="rgba(255,255,255,0.9)" />
      <Circle cx={cx - headR * 0.35} cy={headCY - headR * 0.1}
        r={headR * 0.12} fill="rgba(255,255,255,0.5)" />
      <Path d={`M ${cx - topW * 2} ${neckTopY + 3} Q ${cx - botW * 0.35} ${cy + r * 0.15} ${cx - botW * 0.55} ${bodyBotY - 5}`}
        fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function PulseRing({ active, color }: { active: boolean; color: string }) {
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (active) {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withRepeat(
        withSequence(
          withTiming(1.6, { duration: 550, easing: Easing.out(Easing.ease) }),
          withTiming(0.7, { duration: 550, easing: Easing.in(Easing.ease) }),
        ), -1, false
      );
    } else {
      cancelAnimation(scale);
      cancelAnimation(opacity);
      opacity.value = withTiming(0, { duration: 200 });
    }
    return () => { cancelAnimation(scale); cancelAnimation(opacity); };
  }, [active]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const R = TOKEN_SIZE * 0.72;
  return (
    <Animated.View
      style={[{
        position: 'absolute',
        width: R * 2, height: R * 2,
        borderRadius: R,
        left: TOKEN_SIZE / 2 - R,
        top: TOKEN_SIZE / 2 - R,
        borderWidth: 3, borderColor: color,
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 8,
        elevation: 6,
      }, animStyle]}
      pointerEvents="none"
    />
  );
}

function getTokenPixelPos(token: TokenData): { x: number; y: number } {
  const pos = getTokenBoardPosition(token);
  if (token.state === 'home') {
    return { x: pos.x * CS, y: pos.y * CS };
  }
  return { x: pos.x * CS + CS / 2, y: pos.y * CS + CS / 2 };
}

function computeStepPath(from: TokenData, to: TokenData): { x: number; y: number }[] {
  if (from.state === 'home' && to.state === 'home') return [];

  if (from.state === 'home' && to.state === 'active') {
    return [getTokenPixelPos(to)];
  }

  if (to.state === 'home') {
    return [getTokenPixelPos(to)];
  }

  const steps: { x: number; y: number }[] = [];
  const fromSteps = from.state === 'home' ? -1 : from.stepsFromStart;
  const toSteps = to.stepsFromStart;

  for (let s = fromSteps + 1; s <= toSteps; s++) {
    const interToken: TokenData = { ...to, stepsFromStart: s, state: 'active' };
    const pos = getTokenBoardPosition(interToken);
    steps.push({ x: pos.x * CS + CS / 2, y: pos.y * CS + CS / 2 });
  }

  if (steps.length === 0) {
    steps.push(getTokenPixelPos(to));
  }

  return steps;
}

function AnimatedToken({
  token, isMovable, onPress, finalX, finalY,
}: {
  token: TokenData;
  isMovable: boolean;
  onPress: () => void;
  finalX: number;
  finalY: number;
}) {
  const c = PLAYER_COLOR_VALUES[token.color];
  const prevRef = useRef<TokenData | null>(null);
  const isFirstRender = useRef(true);

  const x = useSharedValue(finalX);
  const y = useSharedValue(finalY);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      x.value = finalX;
      y.value = finalY;
      scale.value = withSpring(1, { damping: 10, stiffness: 180 });
      prevRef.current = { ...token };
      return;
    }

    const prev = prevRef.current;
    if (!prev) {
      prevRef.current = { ...token };
      return;
    }

    const stateChanged = prev.state !== token.state;
    const stepsChanged = prev.stepsFromStart !== token.stepsFromStart;

    prevRef.current = { ...token };

    if (!stateChanged && !stepsChanged) {
      x.value = withTiming(finalX, { duration: 180, easing: Easing.out(Easing.cubic) });
      y.value = withTiming(finalY, { duration: 180, easing: Easing.out(Easing.cubic) });
      return;
    }

    if (prev.state === 'active' && token.state === 'home') {
      scale.value = withSequence(
        withTiming(1.5, { duration: 100 }),
        withTiming(0, { duration: 180, easing: Easing.in(Easing.ease) }),
      );
      opacity.value = withSequence(
        withTiming(1, { duration: 100 }),
        withTiming(0, { duration: 180 }),
      );
      setTimeout(() => {
        cancelAnimation(x);
        cancelAnimation(y);
        cancelAnimation(scale);
        cancelAnimation(opacity);
        x.value = finalX;
        y.value = finalY;
        opacity.value = withTiming(1, { duration: 200 });
        scale.value = withSequence(
          withTiming(0, { duration: 0 }),
          withSpring(1, { damping: 8, stiffness: 200 }),
        );
      }, 320);
      return;
    }

    if (prev.state === 'home' && token.state === 'active') {
      scale.value = withSequence(
        withTiming(1.5, { duration: 100, easing: Easing.out(Easing.ease) }),
        withSpring(1, { damping: 6, stiffness: 200 }),
      );
      x.value = withTiming(finalX, { duration: 300, easing: Easing.out(Easing.cubic) });
      y.value = withTiming(finalY, { duration: 300, easing: Easing.out(Easing.cubic) });
      return;
    }

    const path = computeStepPath(prev, token);

    if (path.length === 0) {
      x.value = withSpring(finalX, { damping: 12, stiffness: 160 });
      y.value = withSpring(finalY, { damping: 12, stiffness: 160 });
      return;
    }

    const finalPath = [...path];
    finalPath[finalPath.length - 1] = { x: finalX, y: finalY };

    type AnimVal = ReturnType<typeof withTiming>;

    const xSteps: AnimVal[] = finalPath.map((p) =>
      withTiming(p.x, { duration: STEP_MS, easing: Easing.inOut(Easing.cubic) })
    );
    const ySteps: AnimVal[] = finalPath.map((p) =>
      withTiming(p.y, { duration: STEP_MS, easing: Easing.inOut(Easing.cubic) })
    );

    if (xSteps.length === 1) {
      x.value = xSteps[0];
      y.value = ySteps[0];
    } else {
      x.value = withSequence(xSteps[0], ...xSteps.slice(1));
      y.value = withSequence(ySteps[0], ...ySteps.slice(1));
    }

    const totalMs = finalPath.length * STEP_MS;
    scale.value = withDelay(
      totalMs,
      withSequence(
        withTiming(1.3, { duration: 80, easing: Easing.out(Easing.ease) }),
        withSpring(1, { damping: 6, stiffness: 250 }),
      )
    );

    if (token.state === 'finished') {
      scale.value = withDelay(
        totalMs,
        withSequence(
          withTiming(1.6, { duration: 120, easing: Easing.out(Easing.ease) }),
          withSpring(1, { damping: 4, stiffness: 200 }),
        )
      );
    }
  }, [token.stepsFromStart, token.state, finalX, finalY]);

  const animStyle = useAnimatedStyle(() => ({
    position: 'absolute' as const,
    left: x.value - TOKEN_SIZE / 2,
    top: y.value - TOKEN_SIZE / 2,
    width: TOKEN_SIZE,
    height: TOKEN_SIZE,
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
    zIndex: isMovable ? 10 : 5,
  }));

  return (
    <Animated.View style={animStyle}>
      <PulseRing active={isMovable} color={c.light} />
      <Pressable
        onPress={onPress}
        style={{ width: TOKEN_SIZE, height: TOKEN_SIZE }}
        testID={`token-${token.id}`}
      >
        <PawnSvg color={token.color} size={TOKEN_SIZE} />
      </Pressable>
    </Animated.View>
  );
}

export default function Board({ players, movableTokenIds, onTokenPress }: BoardProps) {
  const allTokens = players.flatMap(p => p.tokens);

  const tokenFinalPositions = useMemo(() => {
    const activeNonHome = allTokens.filter(t => t.state !== 'home');
    const posGroups = new Map<string, TokenData[]>();

    activeNonHome.forEach(token => {
      const pos = getTokenBoardPosition(token);
      const key = `${pos.x.toFixed(1)}-${pos.y.toFixed(1)}`;
      if (!posGroups.has(key)) posGroups.set(key, []);
      posGroups.get(key)!.push(token);
    });

    const result = new Map<string, { x: number; y: number }>();

    allTokens.forEach(token => {
      if (token.state === 'home') {
        const sp = HOME_POSITIONS[token.color][token.index];
        result.set(token.id, { x: sp.x * CS, y: sp.y * CS });
        return;
      }

      const pos = getTokenBoardPosition(token);
      const key = `${pos.x.toFixed(1)}-${pos.y.toFixed(1)}`;
      const group = posGroups.get(key) || [];
      const baseCX = pos.x * CS + CS / 2;
      const baseCY = pos.y * CS + CS / 2;

      if (group.length <= 1) {
        result.set(token.id, { x: baseCX, y: baseCY });
      } else {
        const sorted = [...group].sort((a, b) => a.id.localeCompare(b.id));
        const idx = sorted.findIndex(t => t.id === token.id);
        const off = [
          { x: -CS * 0.19, y: -CS * 0.19 }, { x: CS * 0.19, y: -CS * 0.19 },
          { x: -CS * 0.19, y: CS * 0.19 },  { x: CS * 0.19, y: CS * 0.19 },
        ];
        const o = off[idx] || { x: 0, y: 0 };
        result.set(token.id, { x: baseCX + o.x, y: baseCY + o.y });
      }
    });

    return result;
  }, [allTokens]);

  const bw = BOARD_SIZE * CS;

  return (
    <View style={styles.container}>
      <View style={styles.shadow}>
        <Svg width={BOARD_WIDTH} height={BOARD_WIDTH} viewBox={`0 0 ${bw} ${bw}`}>
          <Defs>
            <LinearGradient id="boardSurface" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#F5EBD9" />
              <Stop offset="50%" stopColor="#EDE0CA" />
              <Stop offset="100%" stopColor="#E0D2B8" />
            </LinearGradient>
            <RadialGradient id="boardGlow" cx="50%" cy="50%" r="52%">
              <Stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
              <Stop offset="100%" stopColor="rgba(0,0,0,0.02)" />
            </RadialGradient>
            <LinearGradient id="boardEdge" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#B89868" />
              <Stop offset="100%" stopColor="#8A7050" />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={bw} height={bw} fill="url(#boardEdge)" rx={16} />
          <Rect x={3} y={3} width={bw - 6} height={bw - 6}
            fill="url(#boardSurface)" rx={13} />
          <Rect x={3} y={3} width={bw - 6} height={bw - 6}
            fill="url(#boardGlow)" rx={13} />
          <Rect x={4} y={4} width={bw - 8} height={bw - 8}
            fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1} rx={12} />
          <HomeBase color="green"  startX={0} startY={0} />
          <HomeBase color="yellow" startX={9} startY={0} />
          <HomeBase color="red"    startX={0} startY={9} />
          <HomeBase color="blue"   startX={9} startY={9} />
          <PathCells />
          <HomeColumn color="red" />
          <HomeColumn color="green" />
          <HomeColumn color="yellow" />
          <HomeColumn color="blue" />
          <CenterPiece />
        </Svg>
      </View>

      <View style={[StyleSheet.absoluteFill, styles.tokenLayer]}>
        {allTokens.map(token => {
          const fp = tokenFinalPositions.get(token.id) ?? { x: 0, y: 0 };
          return (
            <AnimatedToken
              key={token.id}
              token={token}
              isMovable={movableTokenIds.includes(token.id)}
              onPress={() => onTokenPress(token)}
              finalX={fp.x}
              finalY={fp.y}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: BOARD_WIDTH,
    height: BOARD_WIDTH,
    alignSelf: 'center',
  },
  shadow: {
    width: BOARD_WIDTH,
    height: BOARD_WIDTH,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.6,
    shadowRadius: 32,
    elevation: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  tokenLayer: {
    borderRadius: 16,
    overflow: 'hidden',
  },
});
