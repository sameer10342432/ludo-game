import React from 'react';
import { View, StyleSheet, Dimensions, Pressable } from 'react-native';
import Svg, { Rect, Circle, Path, G, Polygon, Ellipse, Defs, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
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
const BOARD_PADDING = 4;
const BOARD_WIDTH = Math.min(SCREEN_WIDTH - BOARD_PADDING * 2, 390);
const CELL_SIZE = BOARD_WIDTH / BOARD_SIZE;
const CS = CELL_SIZE;

interface BoardProps {
  players: { color: PlayerColor; tokens: TokenData[] }[];
  movableTokenIds: string[];
  onTokenPress: (token: TokenData) => void;
  currentPlayerColor?: PlayerColor;
}

function StarShape({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.45;
    points.push(`${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`);
  }
  return <Polygon points={points.join(' ')} fill={fill} />;
}

function HomeBase({ color, startX, startY }: { color: PlayerColor; startX: number; startY: number }) {
  const c = PLAYER_COLOR_VALUES[color];
  const x = startX * CS;
  const y = startY * CS;
  const size = 6 * CS;
  const pad = CS * 0.65;
  const innerSize = size - pad * 2;

  return (
    <G>
      <Rect x={x} y={y} width={size} height={size} fill={c.main} rx={CS * 0.4} />
      <Rect x={x + 2} y={y + 2} width={size - 4} height={size - 4} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} rx={CS * 0.35} />
      <Rect x={x + pad} y={y + pad} width={innerSize} height={innerSize} fill="#FFFFFF" rx={CS * 0.25} />
      <Rect x={x + pad + 2} y={y + pad + 2} width={innerSize - 4} height={innerSize - 4} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={1} rx={CS * 0.2} />

      {HOME_POSITIONS[color].map((pos, i) => {
        const slotX = pos.x * CS;
        const slotY = pos.y * CS;
        const r = CS * 0.38;
        return (
          <G key={`slot-${color}-${i}`}>
            <Circle cx={slotX} cy={slotY} r={r + 2} fill="rgba(0,0,0,0.12)" />
            <Circle cx={slotX} cy={slotY} r={r} fill={c.main} opacity={0.25} />
            <Circle cx={slotX} cy={slotY} r={r} fill="none" stroke={c.main} strokeWidth={1.5} opacity={0.6} />
            <Circle cx={slotX} cy={slotY - r * 0.2} r={r * 0.28} fill="rgba(255,255,255,0.5)" />
          </G>
        );
      })}
    </G>
  );
}

function HomeColumn({ color }: { color: PlayerColor }) {
  const c = PLAYER_COLOR_VALUES[color];
  return (
    <G>
      {HOME_PATHS[color].map((pos, i) => {
        const isLast = i === 5;
        return (
          <G key={`hpath-${color}-${i}`}>
            <Rect
              x={pos.x * CS + 0.5}
              y={pos.y * CS + 0.5}
              width={CS - 1}
              height={CS - 1}
              fill={isLast ? c.main : c.light}
              opacity={isLast ? 1 : 0.55}
              rx={2}
            />
            {isLast && (
              <StarShape
                cx={pos.x * CS + CS / 2}
                cy={pos.y * CS + CS / 2}
                r={CS * 0.28}
                fill="rgba(255,255,255,0.85)"
              />
            )}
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
        const isRedStart = i === START_POSITIONS.red;
        const isGreenStart = i === START_POSITIONS.green;
        const isYellowStart = i === START_POSITIONS.yellow;
        const isBlueStart = i === START_POSITIONS.blue;

        let fillColor = '#F8F8F8';
        let starColor: string | null = null;

        if (isRedStart) { fillColor = '#FDDBD9'; starColor = PLAYER_COLOR_VALUES.red.main; }
        else if (isGreenStart) { fillColor = '#D4F5E4'; starColor = PLAYER_COLOR_VALUES.green.main; }
        else if (isYellowStart) { fillColor = '#FFF8D4'; starColor = PLAYER_COLOR_VALUES.yellow.dark; }
        else if (isBlueStart) { fillColor = '#D6EAF8'; starColor = PLAYER_COLOR_VALUES.blue.main; }

        const cellCX = pos.x * CS + CS / 2;
        const cellCY = pos.y * CS + CS / 2;

        return (
          <G key={`path-${i}`}>
            <Rect
              x={pos.x * CS + 0.5}
              y={pos.y * CS + 0.5}
              width={CS - 1}
              height={CS - 1}
              fill={fillColor}
              stroke="#DDDDDD"
              strokeWidth={0.5}
              rx={1}
            />
            {isSafe && !starColor && (
              <StarShape cx={cellCX} cy={cellCY} r={CS * 0.22} fill="#FFD700" />
            )}
            {starColor && (
              <StarShape cx={cellCX} cy={cellCY} r={CS * 0.26} fill={starColor} />
            )}
          </G>
        );
      })}
    </G>
  );
}

function CenterPiece() {
  const cx = 7 * CS;
  const cy = 7 * CS;
  const half = CS * 1.5;
  const size = 3 * CS;

  const triangles = [
    { color: PLAYER_COLOR_VALUES.red.main,    points: `${cx - half},${cy + half} ${cx + half},${cy + half} ${cx},${cy}` },
    { color: PLAYER_COLOR_VALUES.green.main,  points: `${cx - half},${cy - half} ${cx - half},${cy + half} ${cx},${cy}` },
    { color: PLAYER_COLOR_VALUES.yellow.main, points: `${cx - half},${cy - half} ${cx + half},${cy - half} ${cx},${cy}` },
    { color: PLAYER_COLOR_VALUES.blue.main,   points: `${cx + half},${cy - half} ${cx + half},${cy + half} ${cx},${cy}` },
  ];

  return (
    <G>
      <Rect x={cx - half} y={cy - half} width={size} height={size} fill="#FFFFFF" rx={6} />
      {triangles.map((t, i) => (
        <Polygon key={i} points={t.points} fill={t.color} opacity={0.92} />
      ))}
      <Circle cx={cx} cy={cy} r={CS * 0.35} fill="rgba(255,255,255,0.9)" />
      <StarShape cx={cx} cy={cy} r={CS * 0.28} fill="rgba(0,0,0,0.12)" />
    </G>
  );
}

function LudoPiece({
  cx, cy, radius, color, isMovable, isHome,
}: {
  cx: number; cy: number; radius: number; color: PlayerColor; isMovable: boolean; isHome: boolean;
}) {
  const c = PLAYER_COLOR_VALUES[color];
  const r = radius;

  return (
    <G>
      {isMovable && (
        <Circle cx={cx} cy={cy} r={r + 5} fill="rgba(255,215,0,0.25)" />
      )}
      <Circle cx={cx} cy={cy + 1.5} r={r} fill="rgba(0,0,0,0.35)" />
      <Circle cx={cx} cy={cy} r={r} fill={c.dark} />
      <Circle cx={cx} cy={cy} r={r - 1.5} fill={c.main} />
      <Circle cx={cx} cy={cy} r={r - 2.5} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={1} />
      <Circle cx={cx - r * 0.22} cy={cy - r * 0.28} r={r * 0.32} fill="rgba(255,255,255,0.5)" />
      <Circle cx={cx} cy={cy} r={r * 0.22} fill="rgba(255,255,255,0.75)" />
      {isMovable && (
        <Circle cx={cx} cy={cy} r={r + 4} fill="none" stroke="#FFD700" strokeWidth={2} strokeDasharray="3,2" />
      )}
    </G>
  );
}

export default function Board({ players, movableTokenIds, onTokenPress, currentPlayerColor }: BoardProps) {
  const allTokens = players.flatMap(p => p.tokens);

  const tokenGroups = new Map<string, TokenData[]>();
  allTokens.forEach(token => {
    const pos = getTokenBoardPosition(token);
    const key = `${pos.x.toFixed(1)}-${pos.y.toFixed(1)}`;
    if (!tokenGroups.has(key)) tokenGroups.set(key, []);
    tokenGroups.get(key)!.push(token);
  });

  const homeTokensByColor = new Map<PlayerColor, TokenData[]>();
  allTokens.filter(t => t.state === 'home').forEach(t => {
    if (!homeTokensByColor.has(t.color)) homeTokensByColor.set(t.color, []);
    homeTokensByColor.get(t.color)!.push(t);
  });

  return (
    <View style={styles.boardWrap}>
      <View style={styles.boardShadow}>
        <Svg
          width={BOARD_WIDTH}
          height={BOARD_WIDTH}
          viewBox={`0 0 ${BOARD_SIZE * CS} ${BOARD_SIZE * CS}`}
        >
          <Rect x={0} y={0} width={BOARD_SIZE * CS} height={BOARD_SIZE * CS} fill="#F0F0F0" rx={10} />
          <Rect x={1} y={1} width={BOARD_SIZE * CS - 2} height={BOARD_SIZE * CS - 2} fill="#FFFFFF" rx={9} />

          <HomeBase color="green"  startX={0} startY={0} />
          <HomeBase color="yellow" startX={9} startY={0} />
          <HomeBase color="red"    startX={0} startY={9} />
          <HomeBase color="blue"   startX={9} startY={9} />

          <PathCells />

          <HomeColumn color="red"    />
          <HomeColumn color="green"  />
          <HomeColumn color="yellow" />
          <HomeColumn color="blue"   />

          <CenterPiece />

          {Array.from(tokenGroups.entries()).map(([key, tokens]) => {
            const activeTokens = tokens.filter(t => t.state !== 'home');
            return activeTokens.map((token, idx) => {
              const pos = getTokenBoardPosition(token);
              const count = activeTokens.length;
              let offsetX = 0, offsetY = 0;
              if (count > 1) {
                const offsets = [
                  { x: -CS * 0.18, y: -CS * 0.18 },
                  { x:  CS * 0.18, y: -CS * 0.18 },
                  { x: -CS * 0.18, y:  CS * 0.18 },
                  { x:  CS * 0.18, y:  CS * 0.18 },
                ];
                offsetX = offsets[idx]?.x || 0;
                offsetY = offsets[idx]?.y || 0;
              }
              const cx = pos.x * CS + CS / 2 + offsetX;
              const cy = pos.y * CS + CS / 2 + offsetY;
              const r = count > 1 ? CS * 0.27 : CS * 0.34;
              return (
                <LudoPiece
                  key={token.id}
                  cx={cx} cy={cy} radius={r}
                  color={token.color}
                  isMovable={movableTokenIds.includes(token.id)}
                  isHome={false}
                />
              );
            });
          })}

          {(['green', 'yellow', 'red', 'blue'] as PlayerColor[]).map(color => {
            const homeTokens = homeTokensByColor.get(color) || [];
            return homeTokens.map((token, idx) => {
              const slotPos = HOME_POSITIONS[color][token.index];
              const cx = slotPos.x * CS;
              const cy = slotPos.y * CS;
              return (
                <LudoPiece
                  key={token.id}
                  cx={cx} cy={cy} radius={CS * 0.34}
                  color={token.color}
                  isMovable={movableTokenIds.includes(token.id)}
                  isHome={true}
                />
              );
            });
          })}
        </Svg>
      </View>

      {movableTokenIds.length > 0 && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {allTokens
            .filter(t => movableTokenIds.includes(t.id))
            .map(token => {
              let cx: number, cy: number, r: number;
              if (token.state === 'home') {
                const slotPos = HOME_POSITIONS[token.color][token.index];
                cx = slotPos.x * CS;
                cy = slotPos.y * CS;
                r = CS * 0.34;
              } else {
                const pos = getTokenBoardPosition(token);
                const group = tokenGroups.get(`${pos.x.toFixed(1)}-${pos.y.toFixed(1)}`) || [token];
                const activeGroup = group.filter(t => t.state !== 'home');
                const idx = activeGroup.findIndex(t => t.id === token.id);
                const count = activeGroup.length;
                let ox = 0, oy = 0;
                if (count > 1) {
                  const offsets = [
                    { x: -CS * 0.18, y: -CS * 0.18 }, { x: CS * 0.18, y: -CS * 0.18 },
                    { x: -CS * 0.18, y: CS * 0.18 },  { x: CS * 0.18, y: CS * 0.18 },
                  ];
                  ox = offsets[idx]?.x || 0;
                  oy = offsets[idx]?.y || 0;
                }
                cx = pos.x * CS + CS / 2 + ox;
                cy = pos.y * CS + CS / 2 + oy;
                r = count > 1 ? CS * 0.27 : CS * 0.34;
              }

              const hitSize = (r + 8) * 2;
              return (
                <Pressable
                  key={`touch-${token.id}`}
                  onPress={() => onTokenPress(token)}
                  style={{
                    position: 'absolute',
                    left: cx - r - 8 + BOARD_PADDING,
                    top: cy - r - 8 + BOARD_PADDING,
                    width: hitSize,
                    height: hitSize,
                    borderRadius: hitSize / 2,
                  }}
                  testID={`token-${token.id}`}
                />
              );
            })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  boardWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: BOARD_PADDING,
  },
  boardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 12,
    borderRadius: 10,
    overflow: 'hidden',
  },
});
