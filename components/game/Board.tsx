import React from 'react';
import { View, StyleSheet, Dimensions, Pressable, Platform } from 'react-native';
import Svg, { Rect, Circle, Path, G, Polygon } from 'react-native-svg';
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
import Colors from '@/constants/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BOARD_PADDING = 8;
const BOARD_WIDTH = Math.min(SCREEN_WIDTH - BOARD_PADDING * 2, 380);
const CELL_SIZE = BOARD_WIDTH / BOARD_SIZE;

interface BoardProps {
  players: { color: PlayerColor; tokens: TokenData[] }[];
  movableTokenIds: string[];
  onTokenPress: (token: TokenData) => void;
  currentPlayerColor?: PlayerColor;
}

function getCellColor(x: number, y: number): string | null {
  if (x >= 0 && x <= 5 && y >= 0 && y <= 5) return PLAYER_COLOR_VALUES.green.main;
  if (x >= 9 && x <= 14 && y >= 0 && y <= 5) return PLAYER_COLOR_VALUES.yellow.main;
  if (x >= 0 && x <= 5 && y >= 9 && y <= 14) return PLAYER_COLOR_VALUES.red.main;
  if (x >= 9 && x <= 14 && y >= 9 && y <= 14) return PLAYER_COLOR_VALUES.blue.main;
  return null;
}

function isHomeBase(x: number, y: number): boolean {
  if (x >= 0.5 && x <= 4.5 && y >= 0.5 && y <= 4.5) return true;
  if (x >= 9.5 && x <= 13.5 && y >= 0.5 && y <= 4.5) return true;
  if (x >= 0.5 && x <= 4.5 && y >= 9.5 && y <= 13.5) return true;
  if (x >= 9.5 && x <= 13.5 && y >= 9.5 && y <= 13.5) return true;
  return false;
}

function HomeBase({ color, startX, startY }: { color: PlayerColor; startX: number; startY: number }) {
  const c = PLAYER_COLOR_VALUES[color];
  const x = startX * CELL_SIZE;
  const y = startY * CELL_SIZE;
  const size = 6 * CELL_SIZE;
  const innerPad = CELL_SIZE * 0.8;
  const innerSize = size - innerPad * 2;

  return (
    <G>
      <Rect x={x} y={y} width={size} height={size} fill={c.main} rx={CELL_SIZE * 0.3} />
      <Rect
        x={x + innerPad}
        y={y + innerPad}
        width={innerSize}
        height={innerSize}
        fill="#FFFFFF"
        rx={CELL_SIZE * 0.2}
      />
      {HOME_POSITIONS[color].map((pos, i) => (
        <Circle
          key={`home-slot-${color}-${i}`}
          cx={pos.x * CELL_SIZE}
          cy={pos.y * CELL_SIZE}
          r={CELL_SIZE * 0.35}
          fill={c.light}
          opacity={0.4}
          stroke={c.main}
          strokeWidth={1}
        />
      ))}
    </G>
  );
}

function HomeColumn({ color }: { color: PlayerColor }) {
  const c = PLAYER_COLOR_VALUES[color];
  return (
    <G>
      {HOME_PATHS[color].map((pos, i) => (
        <Rect
          key={`hpath-${color}-${i}`}
          x={pos.x * CELL_SIZE + 1}
          y={pos.y * CELL_SIZE + 1}
          width={CELL_SIZE - 2}
          height={CELL_SIZE - 2}
          fill={i === 5 ? c.main : c.light}
          opacity={i === 5 ? 1 : 0.6}
          rx={2}
        />
      ))}
    </G>
  );
}

function PathCells() {
  return (
    <G>
      {MAIN_PATH.map((pos, i) => {
        const isSafe = SAFE_POSITIONS.includes(i);
        const isStart = Object.values(START_POSITIONS).includes(i);
        let fillColor = '#FFFFFF';

        if (isStart) {
          if (i === START_POSITIONS.red) fillColor = PLAYER_COLOR_VALUES.red.light;
          else if (i === START_POSITIONS.green) fillColor = PLAYER_COLOR_VALUES.green.light;
          else if (i === START_POSITIONS.yellow) fillColor = PLAYER_COLOR_VALUES.yellow.light;
          else if (i === START_POSITIONS.blue) fillColor = PLAYER_COLOR_VALUES.blue.light;
        }

        return (
          <G key={`path-${i}`}>
            <Rect
              x={pos.x * CELL_SIZE + 0.5}
              y={pos.y * CELL_SIZE + 0.5}
              width={CELL_SIZE - 1}
              height={CELL_SIZE - 1}
              fill={fillColor}
              stroke="#D6CFC0"
              strokeWidth={0.5}
              rx={1.5}
            />
            {isSafe && (
              <Circle
                cx={pos.x * CELL_SIZE + CELL_SIZE / 2}
                cy={pos.y * CELL_SIZE + CELL_SIZE / 2}
                r={CELL_SIZE * 0.12}
                fill="#D4AF37"
              />
            )}
          </G>
        );
      })}
    </G>
  );
}

function CenterTriangles() {
  const cx = 7 * CELL_SIZE;
  const cy = 7 * CELL_SIZE;
  const half = CELL_SIZE * 1.5;

  const triangles: { color: string; points: string }[] = [
    {
      color: PLAYER_COLOR_VALUES.red.main,
      points: `${cx - half},${cy + half} ${cx + half},${cy + half} ${cx},${cy}`,
    },
    {
      color: PLAYER_COLOR_VALUES.green.main,
      points: `${cx - half},${cy - half} ${cx - half},${cy + half} ${cx},${cy}`,
    },
    {
      color: PLAYER_COLOR_VALUES.yellow.main,
      points: `${cx - half},${cy - half} ${cx + half},${cy - half} ${cx},${cy}`,
    },
    {
      color: PLAYER_COLOR_VALUES.blue.main,
      points: `${cx + half},${cy - half} ${cx + half},${cy + half} ${cx},${cy}`,
    },
  ];

  return (
    <G>
      <Rect
        x={(7 - 1.5) * CELL_SIZE}
        y={(7 - 1.5) * CELL_SIZE}
        width={3 * CELL_SIZE}
        height={3 * CELL_SIZE}
        fill="#FFFFFF"
        rx={4}
      />
      {triangles.map((t, i) => (
        <Polygon key={`tri-${i}`} points={t.points} fill={t.color} opacity={0.9} />
      ))}
    </G>
  );
}

function TokenComponent({
  token,
  isMovable,
  onPress,
  allTokensAtPosition,
  indexAtPosition,
}: {
  token: TokenData;
  isMovable: boolean;
  onPress: () => void;
  allTokensAtPosition: number;
  indexAtPosition: number;
}) {
  const pos = getTokenBoardPosition(token);
  const c = PLAYER_COLOR_VALUES[token.color];
  const baseX = pos.x * CELL_SIZE;
  const baseY = pos.y * CELL_SIZE;

  let offsetX = 0;
  let offsetY = 0;
  if (allTokensAtPosition > 1) {
    const offsets = [
      { x: -CELL_SIZE * 0.15, y: -CELL_SIZE * 0.15 },
      { x: CELL_SIZE * 0.15, y: -CELL_SIZE * 0.15 },
      { x: -CELL_SIZE * 0.15, y: CELL_SIZE * 0.15 },
      { x: CELL_SIZE * 0.15, y: CELL_SIZE * 0.15 },
    ];
    offsetX = offsets[indexAtPosition]?.x || 0;
    offsetY = offsets[indexAtPosition]?.y || 0;
  }

  const cx = baseX + offsetX;
  const cy = baseY + offsetY;
  const radius = allTokensAtPosition > 1 ? CELL_SIZE * 0.25 : CELL_SIZE * 0.35;

  return (
    <G>
      <Circle cx={cx} cy={cy} r={radius + 1} fill="rgba(0,0,0,0.3)" />
      <Circle cx={cx} cy={cy} r={radius} fill={c.main} stroke="#fff" strokeWidth={1.5} />
      <Circle cx={cx} cy={cy - radius * 0.15} r={radius * 0.35} fill={c.light} opacity={0.6} />
      {isMovable && (
        <Circle
          cx={cx}
          cy={cy}
          r={radius + 4}
          fill="none"
          stroke="#FFD700"
          strokeWidth={2}
          strokeDasharray="4,3"
        />
      )}
    </G>
  );
}

export default function Board({ players, movableTokenIds, onTokenPress, currentPlayerColor }: BoardProps) {
  const allTokens = players.flatMap(p => p.tokens);
  const activeTokens = allTokens.filter(t => t.state !== 'finished' || true);

  const tokenGroups = new Map<string, TokenData[]>();
  activeTokens.forEach(token => {
    const pos = getTokenBoardPosition(token);
    const key = `${pos.x}-${pos.y}`;
    if (!tokenGroups.has(key)) tokenGroups.set(key, []);
    tokenGroups.get(key)!.push(token);
  });

  return (
    <View style={styles.container}>
      <Svg width={BOARD_WIDTH} height={BOARD_WIDTH} viewBox={`0 0 ${BOARD_SIZE * CELL_SIZE} ${BOARD_SIZE * CELL_SIZE}`}>
        <Rect x={0} y={0} width={BOARD_SIZE * CELL_SIZE} height={BOARD_SIZE * CELL_SIZE} fill="#FFFFFF" rx={8} />
      <Rect x={0} y={0} width={BOARD_SIZE * CELL_SIZE} height={BOARD_SIZE * CELL_SIZE} fill="none" stroke="#CCCCCC" strokeWidth={1} rx={8} />

        <HomeBase color="green" startX={0} startY={0} />
        <HomeBase color="yellow" startX={9} startY={0} />
        <HomeBase color="red" startX={0} startY={9} />
        <HomeBase color="blue" startX={9} startY={9} />

        <PathCells />

        <HomeColumn color="red" />
        <HomeColumn color="green" />
        <HomeColumn color="yellow" />
        <HomeColumn color="blue" />

        <CenterTriangles />

        {Array.from(tokenGroups.entries()).map(([key, tokens]) =>
          tokens.map((token, idx) => (
            <TokenComponent
              key={token.id}
              token={token}
              isMovable={movableTokenIds.includes(token.id)}
              onPress={() => onTokenPress(token)}
              allTokensAtPosition={tokens.length}
              indexAtPosition={idx}
            />
          ))
        )}
      </Svg>

      {movableTokenIds.length > 0 && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {allTokens
            .filter(t => movableTokenIds.includes(t.id))
            .map(token => {
              const pos = getTokenBoardPosition(token);
              const group = tokenGroups.get(`${pos.x}-${pos.y}`) || [token];
              const idx = group.findIndex(t => t.id === token.id);
              const count = group.length;

              let offsetX = 0;
              let offsetY = 0;
              if (count > 1) {
                const offsets = [
                  { x: -CELL_SIZE * 0.15, y: -CELL_SIZE * 0.15 },
                  { x: CELL_SIZE * 0.15, y: -CELL_SIZE * 0.15 },
                  { x: -CELL_SIZE * 0.15, y: CELL_SIZE * 0.15 },
                  { x: CELL_SIZE * 0.15, y: CELL_SIZE * 0.15 },
                ];
                offsetX = offsets[idx]?.x || 0;
                offsetY = offsets[idx]?.y || 0;
              }

              const radius = count > 1 ? CELL_SIZE * 0.25 : CELL_SIZE * 0.35;
              const cx = pos.x * CELL_SIZE + offsetX;
              const cy = pos.y * CELL_SIZE + offsetY;

              return (
                <Pressable
                  key={`touch-${token.id}`}
                  onPress={() => onTokenPress(token)}
                  style={{
                    position: 'absolute',
                    left: cx - radius - 6 + BOARD_PADDING,
                    top: cy - radius - 6,
                    width: (radius + 6) * 2,
                    height: (radius + 6) * 2,
                    borderRadius: radius + 6,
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
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
