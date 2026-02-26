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
  const pad = CS * 0.7, inner = size - pad * 2;
  const uid = `hb-${color}`;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor={c.light} />
          <Stop offset="100%" stopColor={c.main} />
        </LinearGradient>
      </Defs>
      <Rect x={x} y={y} width={size} height={size} fill={c.main} rx={CS * 0.35} />
      <Rect x={x + 1.5} y={y + 1.5} width={size - 3} height={size - 3}
        fill={`url(#${uid}-bg)`} rx={CS * 0.3} />
      <Rect x={x + 3} y={y + 3} width={size - 6} height={(size - 6) * 0.35}
        fill="rgba(255,255,255,0.12)" rx={CS * 0.2} />
      <Rect x={x + pad} y={y + pad} width={inner} height={inner}
        fill="#FFFFFF" rx={CS * 0.45} />
      <Rect x={x + pad} y={y + pad} width={inner} height={inner}
        fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={1} rx={CS * 0.45} />
      {HOME_POSITIONS[color].map((pos, i) => (
        <G key={i}>
          <Circle cx={pos.x * CS} cy={pos.y * CS + 1.5} r={CS * 0.36} fill="rgba(0,0,0,0.08)" />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.36} fill="#FFFFFF" />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.36}
            fill="none" stroke={c.main} strokeWidth={2.5} />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.18} fill={c.main} opacity={0.2} />
        </G>
      ))}
    </G>
  );
}

function HomeColumn({ color }: { color: PlayerColor }) {
  const c = PLAYER_COLOR_VALUES[color];
  return (
    <G>
      {HOME_PATHS[color].map((pos, i) => {
        const isEnd = i === HOME_PATHS[color].length - 1;
        const ccx = pos.x * CS + CS / 2, ccy = pos.y * CS + CS / 2;
        return (
          <G key={i}>
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill={c.main} opacity={isEnd ? 1 : 0.7} rx={1} />
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={0.5} rx={1} />
            {isEnd && (
              <G>
                <Polygon points={StarPoints(ccx, ccy, CS * 0.28)} fill="rgba(255,255,255,0.9)" />
              </G>
            )}
          </G>
        );
      })}
    </G>
  );
}

function PathCells() {
  const startColors: Record<number, string> = {
    [START_POSITIONS.red]: PLAYER_COLOR_VALUES.red.main,
    [START_POSITIONS.green]: PLAYER_COLOR_VALUES.green.main,
    [START_POSITIONS.yellow]: PLAYER_COLOR_VALUES.yellow.main,
    [START_POSITIONS.blue]: PLAYER_COLOR_VALUES.blue.main,
  };
  return (
    <G>
      {MAIN_PATH.map((pos, i) => {
        const safe = SAFE_POSITIONS.includes(i);
        const startColor = startColors[i] ?? null;
        const ccx = pos.x * CS + CS / 2, ccy = pos.y * CS + CS / 2;
        return (
          <G key={i}>
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill={startColor ?? '#FFFFFF'} rx={1} />
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill="none" stroke="#D0D0D0" strokeWidth={0.6} rx={1} />
            {safe && !startColor && (
              <G>
                <Polygon points={StarPoints(ccx, ccy, CS * 0.26)} fill="#C8C8C8" opacity={0.5} />
              </G>
            )}
            {startColor && (
              <G>
                <Polygon points={StarPoints(ccx, ccy, CS * 0.28)} fill="rgba(255,255,255,0.6)" />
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
    { c: colors.red.main, p: `${bx},${by + cSize} ${bx + cSize},${by + cSize} ${cx},${cy}` },
    { c: colors.green.main, p: `${bx},${by} ${bx},${by + cSize} ${cx},${cy}` },
    { c: colors.yellow.main, p: `${bx},${by} ${bx + cSize},${by} ${cx},${cy}` },
    { c: colors.blue.main, p: `${bx + cSize},${by} ${bx + cSize},${by + cSize} ${cx},${cy}` },
  ];
  return (
    <G>
      {tris.map((t, i) => (
        <Polygon key={i} points={t.p} fill={t.c} />
      ))}
      {tris.map((t, i) => (
        <Polygon key={`s-${i}`} points={t.p} fill="none"
          stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
      ))}
      <Rect x={bx} y={by} width={cSize} height={(cSize) * 0.25}
        fill="rgba(255,255,255,0.1)" rx={4} />
    </G>
  );
}

function PawnSvg({ color, size }: { color: PlayerColor; size: number }) {
  const c = PLAYER_COLOR_VALUES[color];
  const cx = size / 2, cy = size / 2;
  const r = size * 0.46;
  const headR = r * 0.42, headCY = cy - r * 0.6;
  const topW = r * 0.24, botW = r * 0.78;
  const neckTopY = cy - r * 0.2, neckBotY = cy + r * 0.0;
  const bodyBotY = cy + r * 0.88;
  const body = [
    `M ${cx - botW} ${bodyBotY}`,
    `Q ${cx - botW * 0.88} ${cy + r * 0.28} ${cx - topW} ${neckBotY}`,
    `L ${cx - topW} ${neckTopY} L ${cx + topW} ${neckTopY} L ${cx + topW} ${neckBotY}`,
    `Q ${cx + botW * 0.88} ${cy + r * 0.28} ${cx + botW} ${bodyBotY} Z`,
  ].join(' ');
  const uid = `pw-${color}`;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <LinearGradient id={`${uid}-body`} x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0%" stopColor={c.light} />
          <Stop offset="50%" stopColor={c.main} />
          <Stop offset="100%" stopColor={c.dark} />
        </LinearGradient>
        <RadialGradient id={`${uid}-head`} cx="40%" cy="30%" r="60%">
          <Stop offset="0%" stopColor={c.light} />
          <Stop offset="70%" stopColor={c.main} />
          <Stop offset="100%" stopColor={c.dark} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={cx} cy={bodyBotY + 2} rx={botW * 0.85} ry={r * 0.1} fill="rgba(0,0,0,0.25)" />
      <Path d={body} fill="rgba(0,0,0,0.3)" transform="translate(1,2.5)" />
      <Circle cx={cx + 1} cy={headCY + 2.5} r={headR} fill="rgba(0,0,0,0.3)" />
      <Path d={body} fill={`url(#${uid}-body)`}
        stroke={c.dark} strokeWidth={1} strokeLinejoin="round" />
      <Circle cx={cx} cy={headCY} r={headR}
        fill={`url(#${uid}-head)`} stroke={c.dark} strokeWidth={1} />
      <Circle cx={cx - headR * 0.18} cy={headCY - headR * 0.22}
        r={headR * 0.28} fill="rgba(255,255,255,0.7)" />
      <Circle cx={cx - headR * 0.08} cy={headCY - headR * 0.15}
        r={headR * 0.12} fill="rgba(255,255,255,0.95)" />
      <Path d={`M ${cx - topW * 1.5} ${neckTopY + 2} Q ${cx - botW * 0.3} ${cy + r * 0.15} ${cx - botW * 0.5} ${bodyBotY - 4}`}
        fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} strokeLinecap="round" />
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
          withTiming(1.5, { duration: 550, easing: Easing.out(Easing.ease) }),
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

  const R = TOKEN_SIZE * 0.7;
  return (
    <Animated.View
      style={[{
        position: 'absolute',
        width: R * 2, height: R * 2,
        borderRadius: R,
        left: TOKEN_SIZE / 2 - R,
        top: TOKEN_SIZE / 2 - R,
        borderWidth: 2.5, borderColor: color,
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 10,
        elevation: 8,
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
            <LinearGradient id="boardSurface" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FFFFFF" />
              <Stop offset="100%" stopColor="#F5F5F5" />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={bw} height={bw} fill="#C0C0C0" rx={10} />
          <Rect x={1.5} y={1.5} width={bw - 3} height={bw - 3}
            fill="url(#boardSurface)" rx={9} />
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
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 16,
    borderRadius: 10,
    overflow: 'hidden',
  },
  tokenLayer: {
    borderRadius: 10,
    overflow: 'hidden',
  },
});
