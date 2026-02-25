import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions, Pressable } from 'react-native';
import Svg, { Rect, Circle, Path, G, Polygon } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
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
const BOARD_PADDING = 2;
const BOARD_WIDTH = Math.min(SCREEN_WIDTH - BOARD_PADDING * 2, 400);
const CS = BOARD_WIDTH / BOARD_SIZE;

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
  const x = startX * CS, y = startY * CS;
  const size = 6 * CS;
  const pad = CS * 0.68;
  const inner = size - pad * 2;

  return (
    <G>
      <Rect x={x} y={y} width={size} height={size} fill={c.dark} rx={CS * 0.42} />
      <Rect x={x + 3} y={y + 3} width={size - 6} height={size - 6} fill={c.main} rx={CS * 0.38} />
      <Rect x={x + 4} y={y + 4} width={size - 8} height={size - 8} fill="none"
        stroke="rgba(255,255,255,0.45)" strokeWidth={2} rx={CS * 0.34} />
      <Rect x={x + pad} y={y + pad} width={inner} height={inner} fill="#FFFFFF" rx={CS * 0.2} />
      <Rect x={x + pad + 3} y={y + pad + 3} width={inner - 6} height={inner - 6}
        fill="none" stroke={c.main} strokeWidth={1.5} rx={CS * 0.15} opacity={0.3} />
      {HOME_POSITIONS[color].map((pos, i) => (
        <G key={i}>
          <Circle cx={pos.x * CS} cy={pos.y * CS + 2} r={CS * 0.38} fill="rgba(0,0,0,0.15)" />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.38} fill={c.main} opacity={0.2} />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.38} fill="none"
            stroke={c.main} strokeWidth={2.5} opacity={0.55} />
          <Circle cx={pos.x * CS} cy={pos.y * CS} r={CS * 0.15} fill={c.main} opacity={0.2} />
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
        const cx = pos.x * CS + CS / 2, cy = pos.y * CS + CS / 2;
        return (
          <G key={i}>
            <Rect x={pos.x * CS + 1} y={pos.y * CS + 1} width={CS - 2} height={CS - 2}
              fill={isEnd ? c.main : c.light} opacity={isEnd ? 1 : 0.6} rx={2} />
            {isEnd && <Polygon points={StarPoints(cx, cy, CS * 0.28)} fill="rgba(255,255,255,0.9)" />}
          </G>
        );
      })}
    </G>
  );
}

function PathCells() {
  return (
    <G>
      {MAIN_PATH.map((pos, i) => {
        const isSafe = SAFE_POSITIONS.includes(i);
        const isRS = i === START_POSITIONS.red, isGS = i === START_POSITIONS.green;
        const isYS = i === START_POSITIONS.yellow, isBS = i === START_POSITIONS.blue;
        let fill = '#F8F8F8';
        let star: string | null = null;
        if (isRS) { fill = '#FFE0DE'; star = PLAYER_COLOR_VALUES.red.main; }
        else if (isGS) { fill = '#D6FAE8'; star = PLAYER_COLOR_VALUES.green.main; }
        else if (isYS) { fill = '#FFFBD0'; star = PLAYER_COLOR_VALUES.yellow.dark; }
        else if (isBS) { fill = '#D6EEFF'; star = PLAYER_COLOR_VALUES.blue.main; }
        const ccx = pos.x * CS + CS / 2, ccy = pos.y * CS + CS / 2;
        return (
          <G key={i}>
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5} width={CS - 1} height={CS - 1}
              fill={fill} stroke="#D8D8D8" strokeWidth={0.5} rx={1.5} />
            {isSafe && !star && <Polygon points={StarPoints(ccx, ccy, CS * 0.22)} fill="#FFD700" />}
            {star && <Polygon points={StarPoints(ccx, ccy, CS * 0.26)} fill={star} />}
          </G>
        );
      })}
    </G>
  );
}

function CenterPiece() {
  const cx = 7.5 * CS, cy = 7.5 * CS, half = CS * 1.5;
  const bx = cx - half, by = cy - half;
  const triangles = [
    { c: PLAYER_COLOR_VALUES.red.main,    pts: `${bx},${by + 3 * CS} ${bx + 3 * CS},${by + 3 * CS} ${cx},${cy}` },
    { c: PLAYER_COLOR_VALUES.green.main,  pts: `${bx},${by} ${bx},${by + 3 * CS} ${cx},${cy}` },
    { c: PLAYER_COLOR_VALUES.yellow.main, pts: `${bx},${by} ${bx + 3 * CS},${by} ${cx},${cy}` },
    { c: PLAYER_COLOR_VALUES.blue.main,   pts: `${bx + 3 * CS},${by} ${bx + 3 * CS},${by + 3 * CS} ${cx},${cy}` },
  ];
  return (
    <G>
      <Rect x={bx} y={by} width={3 * CS} height={3 * CS} fill="#FFFFFF" rx={8} />
      {triangles.map((t, i) => <Polygon key={i} points={t.pts} fill={t.c} opacity={0.93} />)}
      <Circle cx={cx} cy={cy} r={CS * 0.36} fill="rgba(255,255,255,0.95)" />
      <Polygon points={StarPoints(cx, cy, CS * 0.28)} fill="rgba(0,0,0,0.1)" />
    </G>
  );
}

function LudoPawn({ cx, cy, r, color, isMovable }: {
  cx: number; cy: number; r: number; color: PlayerColor; isMovable: boolean;
}) {
  const c = PLAYER_COLOR_VALUES[color];
  const headR = r * 0.38, headCY = cy - r * 0.68;
  const topW = r * 0.2, botW = r * 0.72;
  const neckTopY = cy - r * 0.3, neckBotY = cy - r * 0.06;
  const bodyBotY = cy + r * 0.88;

  const body = [
    `M ${cx - botW} ${bodyBotY}`,
    `Q ${cx - botW * 0.88} ${cy + r * 0.28} ${cx - topW} ${neckBotY}`,
    `L ${cx - topW} ${neckTopY}`,
    `L ${cx + topW} ${neckTopY}`,
    `L ${cx + topW} ${neckBotY}`,
    `Q ${cx + botW * 0.88} ${cy + r * 0.28} ${cx + botW} ${bodyBotY}`,
    'Z',
  ].join(' ');

  return (
    <G>
      <Path d={body} fill="rgba(0,0,0,0.3)" transform={`translate(0,2.5)`} />
      <Circle cx={cx} cy={headCY + 2.5} r={headR} fill="rgba(0,0,0,0.3)" />
      <Path d={body} fill={c.main} stroke={c.dark} strokeWidth={2.5} strokeLinejoin="round" />
      <Circle cx={cx} cy={headCY} r={headR} fill={c.main} stroke={c.dark} strokeWidth={2.5} />
      <Circle cx={cx - headR * 0.28} cy={headCY - headR * 0.3} r={headR * 0.34} fill="rgba(255,255,255,0.6)" />
      <Circle cx={cx - botW * 0.38} cy={cy + r * 0.44} r={r * 0.18} fill="rgba(255,255,255,0.22)" />
    </G>
  );
}

function PulseRing({ bx, by, color }: { bx: number; by: number; color: string }) {
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0.9);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.4, { duration: 650 }),
        withTiming(0.7, { duration: 650 }),
      ), -1, false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 650 }),
        withTiming(0.9, { duration: 650 }),
      ), -1, false
    );
    return () => { cancelAnimation(scale); cancelAnimation(opacity); };
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const R = CS * 0.55;
  return (
    <Animated.View style={[{
      position: 'absolute',
      left: bx - R + BOARD_PADDING,
      top: by - R + BOARD_PADDING,
      width: R * 2, height: R * 2, borderRadius: R,
      borderWidth: 3.5, borderColor: color,
    }, animStyle]} pointerEvents="none" />
  );
}

export default function Board({ players, movableTokenIds, onTokenPress }: BoardProps) {
  const allTokens = players.flatMap(p => p.tokens);

  const tokenGroups = new Map<string, TokenData[]>();
  allTokens.filter(t => t.state !== 'home').forEach(token => {
    const pos = getTokenBoardPosition(token);
    const key = `${pos.x.toFixed(1)}-${pos.y.toFixed(1)}`;
    if (!tokenGroups.has(key)) tokenGroups.set(key, []);
    tokenGroups.get(key)!.push(token);
  });

  const tokenScreenPositions: { token: TokenData; bx: number; by: number }[] = [];
  allTokens.forEach(token => {
    let bx: number, by: number;
    if (token.state === 'home') {
      const sp = HOME_POSITIONS[token.color][token.index];
      bx = sp.x * CS; by = sp.y * CS;
    } else {
      const pos = getTokenBoardPosition(token);
      const key = `${pos.x.toFixed(1)}-${pos.y.toFixed(1)}`;
      const grp = tokenGroups.get(key) || [];
      const idx = grp.findIndex(t => t.id === token.id);
      const count = grp.length;
      let ox = 0, oy = 0;
      if (count > 1) {
        const off = [
          { x: -CS * 0.2, y: -CS * 0.2 }, { x: CS * 0.2, y: -CS * 0.2 },
          { x: -CS * 0.2, y: CS * 0.2 },  { x: CS * 0.2, y: CS * 0.2 },
        ];
        ox = off[idx]?.x || 0; oy = off[idx]?.y || 0;
      }
      bx = pos.x * CS + CS / 2 + ox;
      by = pos.y * CS + CS / 2 + oy;
    }
    tokenScreenPositions.push({ token, bx, by });
  });

  return (
    <View style={styles.boardWrap}>
      <View style={styles.boardShadow}>
        <Svg width={BOARD_WIDTH} height={BOARD_WIDTH}
          viewBox={`0 0 ${BOARD_SIZE * CS} ${BOARD_SIZE * CS}`}>
          <Rect x={0} y={0} width={BOARD_SIZE * CS} height={BOARD_SIZE * CS} fill="#E8E8E8" rx={14} />
          <Rect x={2} y={2} width={BOARD_SIZE * CS - 4} height={BOARD_SIZE * CS - 4} fill="#FAFAFA" rx={12} />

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

          {(['green', 'yellow', 'red', 'blue'] as PlayerColor[]).map(color =>
            allTokens.filter(t => t.color === color && t.state === 'home').map(token => {
              const sp = HOME_POSITIONS[color][token.index];
              const r = CS * 0.38;
              return (
                <LudoPawn key={token.id}
                  cx={sp.x * CS} cy={sp.y * CS} r={r}
                  color={token.color} isMovable={movableTokenIds.includes(token.id)} />
              );
            })
          )}

          {Array.from(tokenGroups.entries()).map(([, tokens]) =>
            tokens.map((token, idx) => {
              const pos = getTokenBoardPosition(token);
              const count = tokens.length;
              let ox = 0, oy = 0;
              if (count > 1) {
                const off = [
                  { x: -CS * 0.2, y: -CS * 0.2 }, { x: CS * 0.2, y: -CS * 0.2 },
                  { x: -CS * 0.2, y: CS * 0.2 },  { x: CS * 0.2, y: CS * 0.2 },
                ];
                ox = off[idx]?.x || 0; oy = off[idx]?.y || 0;
              }
              const cx = pos.x * CS + CS / 2 + ox;
              const cy = pos.y * CS + CS / 2 + oy;
              const r = count > 1 ? CS * 0.28 : CS * 0.36;
              return (
                <LudoPawn key={token.id} cx={cx} cy={cy} r={r}
                  color={token.color} isMovable={movableTokenIds.includes(token.id)} />
              );
            })
          )}
        </Svg>
      </View>

      {tokenScreenPositions
        .filter(({ token }) => movableTokenIds.includes(token.id))
        .map(({ token, bx, by }) => (
          <PulseRing
            key={`ring-${token.id}`}
            bx={bx} by={by}
            color={PLAYER_COLOR_VALUES[token.color].light}
          />
        ))
      }

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {allTokens.filter(t => movableTokenIds.includes(t.id)).map(token => {
          const { bx, by } = tokenScreenPositions.find(p => p.token.id === token.id)!;
          const r = CS * 0.38;
          const hit = (r + 10) * 2;
          return (
            <Pressable key={`touch-${token.id}`}
              onPress={() => onTokenPress(token)}
              style={{
                position: 'absolute',
                left: bx - r - 10 + BOARD_PADDING,
                top: by - r - 10 + BOARD_PADDING,
                width: hit, height: hit, borderRadius: hit / 2,
              }}
              testID={`token-${token.id}`} />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boardWrap: { alignItems: 'center', justifyContent: 'center', padding: BOARD_PADDING },
  boardShadow: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45, shadowRadius: 20, elevation: 18,
    borderRadius: 14, overflow: 'hidden',
  },
});
