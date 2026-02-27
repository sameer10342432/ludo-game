import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Pressable, Platform } from 'react-native';
import Svg, {
  Rect, Circle, Path, G, Polygon, Ellipse,
  Defs, LinearGradient, Stop, RadialGradient,
  Filter, FeGaussianBlur, FeOffset, FeComponentTransfer, FeFuncA, FeMerge, FeMergeNode,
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
  const outerPad = 1;
  const innerSize = size - outerPad * 2;
  const whiteFrameSize = size * 0.72;
  const whiteFramePad = (size - whiteFrameSize) / 2;

  return (
    <G>
      {/* Glossy Main Base with rounded corners */}
      <Rect x={x + outerPad} y={y + outerPad} width={innerSize} height={innerSize} fill={c.main} rx={CS * 0.45} />
      <Rect x={x + outerPad + 2} y={y + outerPad + 2} width={innerSize - 4} height={innerSize / 2.5}
        fill="rgba(255,255,255,0.18)" rx={CS * 0.35} />

      {/* The iconic White Inner Frame */}
      <Rect
        x={x + whiteFramePad}
        y={y + whiteFramePad}
        width={whiteFrameSize}
        height={whiteFrameSize}
        fill="#FFFFFF"
        rx={CS * 0.55}
        stroke="rgba(0,0,0,0.08)"
        strokeWidth={1}
      />

      {/* Circle placeholders for tokens */}
      {HOME_POSITIONS[color].map((pos, i) => (
        <G key={i}>
          <Circle cx={pos.x * CS} cy={pos.y * CS + 2} r={CS * 0.45} fill="rgba(0,0,0,0.12)" />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.45} fill="#FFFFFF" />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.38}
            fill="none" stroke={c.main} strokeWidth={2.8} />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.22} fill={c.main} opacity={0.15} />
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

  const drawArrow = (x: number, y: number, color: string, dir: 'up' | 'down' | 'left' | 'right') => {
    const cx = x + CS / 2, cy = y + CS / 2;
    const r = CS * 0.22;
    let pts = '';
    if (dir === 'up') pts = `${cx},${cy - r} ${cx - r},${cy + r} ${cx + r},${cy + r}`;
    if (dir === 'down') pts = `${cx},${cy + r} ${cx - r},${cy - r} ${cx + r},${cy - r}`;
    if (dir === 'left') pts = `${cx - r},${cy} ${cx + r},${cy - r} ${cx + r},${cy + r}`;
    if (dir === 'right') pts = `${cx + r},${cy} ${cx - r},${cy - r} ${cx - r},${cy + r}`;
    return <Polygon points={pts} fill="#FFFFFF" opacity={0.7} />;
  };

  return (
    <G>
      {MAIN_PATH.map((pos, i) => {
        const safe = SAFE_POSITIONS.includes(i);
        const startColor = startColors[i] ?? null;
        const ccx = pos.x * CS + CS / 2, ccy = pos.y * CS + CS / 2;

        let arrowDir: 'up' | 'down' | 'left' | 'right' | null = null;
        if (i === START_POSITIONS.red) arrowDir = 'up';
        if (i === START_POSITIONS.green) arrowDir = 'right';
        if (i === START_POSITIONS.yellow) arrowDir = 'down';
        if (i === START_POSITIONS.blue) arrowDir = 'left';

        return (
          <G key={i}>
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill={startColor ?? '#FFFFFF'} rx={2} />
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill="none" stroke="#D8D8D8" strokeWidth={0.8} rx={2} />

            {safe && !startColor && (
              <G>
                <Polygon points={StarPoints(ccx, ccy, CS * 0.32)} fill="#B8C4D9" opacity={0.65} />
              </G>
            )}

            {arrowDir && (
              <G>
                <Polygon points={StarPoints(ccx, ccy, CS * 0.32)} fill="rgba(255,255,255,0.75)" />
                {drawArrow(pos.x * CS, pos.y * CS, '#FFFFFF', arrowDir)}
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
  const r = size * 0.45;

  const uid = `pawn3d-${color}-${size}`;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <LinearGradient id={`${uid}-grad`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={c.light} />
          <Stop offset="50%" stopColor={c.main} />
          <Stop offset="100%" stopColor={c.dark} />
        </LinearGradient>
        <RadialGradient id={`${uid}-shine`} cx="30%" cy="30%" r="40%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
          <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
        <Filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <FeGaussianBlur in="SourceAlpha" stdDeviation="1.5" />
          <FeOffset dx="0" dy="1.5" result="offsetblur" />
          <FeComponentTransfer>
            <FeFuncA type="linear" slope="0.4" />
          </FeComponentTransfer>
          <FeMerge>
            <FeMergeNode />
            <FeMergeNode in="SourceGraphic" />
          </FeMerge>
        </Filter>
      </Defs>

      <G filter={Platform.OS === 'web' ? undefined : `url(#${uid}-shadow)`}>
        {/* Base Plate */}
        <Ellipse cx={cx} cy={cy + r * 0.65} rx={r * 0.75} ry={r * 0.25} fill={c.dark} />
        <Ellipse cx={cx} cy={cy + r * 0.6} rx={r * 0.75} ry={r * 0.2} fill={c.main} />

        {/* Body (Cone) */}
        <Path
          d={`M ${cx - r * 0.6} ${cy + r * 0.6} 
              Q ${cx - r * 0.5} ${cy + r * 0.1} ${cx - r * 0.15} ${cy - r * 0.2}
              L ${cx + r * 0.15} ${cy - r * 0.2}
              Q ${cx + r * 0.5} ${cy + r * 0.1} ${cx + r * 0.6} ${cy + r * 0.6} Z`}
          fill={`url(#${uid}-grad)`}
        />

        {/* Neck Ring */}
        <Rect x={cx - r * 0.22} y={cy - r * 0.25} width={r * 0.44} height={r * 0.1} rx={r * 0.05} fill={c.light} />

        {/* Head */}
        <Circle cx={cx} cy={cy - r * 0.52} r={r * 0.38} fill={`url(#${uid}-grad)`} />

        {/* Head Gloss */}
        <Circle cx={cx - r * 0.12} cy={cy - r * 0.62} r={r * 0.15} fill={`url(#${uid}-shine)`} />

        {/* Body Gloss */}
        <Path
          d={`M ${cx - r * 0.25} ${cy + r * 0.2} Q ${cx - r * 0.1} ${cy + r * 0.4} ${cx} ${cy + r * 0.5}`}
          stroke="rgba(255,255,255,0.25)" strokeWidth={2.5} strokeLinecap="round" fill="none"
        />
      </G>
    </Svg>
  );
}

function PulseRing({ active, color, colorName }: { active: boolean; color: string; colorName: PlayerColor }) {
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (active) {
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 600, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.85, { duration: 600, easing: Easing.inOut(Easing.ease) }),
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

  const R = TOKEN_SIZE * 0.9;
  return (
    <Animated.View
      style={[{
        position: 'absolute',
        width: R * 2, height: R * 2,
        borderRadius: R,
        left: TOKEN_SIZE / 2 - R,
        top: TOKEN_SIZE / 2 - R + TOKEN_SIZE * 0.25, // Placed at feet
        borderWidth: 3,
        borderColor: color,
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)',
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
      <PulseRing active={isMovable} color={c.light} colorName={token.color} />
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
          { x: -CS * 0.19, y: CS * 0.19 }, { x: CS * 0.19, y: CS * 0.19 },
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
          <HomeBase color="green" startX={0} startY={0} />
          <HomeBase color="yellow" startX={9} startY={0} />
          <HomeBase color="red" startX={0} startY={9} />
          <HomeBase color="blue" startX={9} startY={9} />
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
