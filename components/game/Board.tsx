import React from 'react';
import { View, StyleSheet, Dimensions, Pressable } from 'react-native';
import Svg, { Rect, Circle, Path, G, Polygon, Ellipse } from 'react-native-svg';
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

function StarPoints(cx: number, cy: number, r: number, points = 5): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.42;
    pts.push(`${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`);
  }
  return pts.join(' ');
}

function HomeBase({ color, startX, startY }: { color: PlayerColor; startX: number; startY: number }) {
  const c = PLAYER_COLOR_VALUES[color];
  const x = startX * CS;
  const y = startY * CS;
  const size = 6 * CS;
  const pad = CS * 0.7;
  const innerSize = size - pad * 2;
  const innerR = CS * 0.22;

  return (
    <G>
      <Rect x={x} y={y} width={size} height={size} fill={c.main} rx={CS * 0.45} />
      <Rect x={x + 2} y={y + 2} width={size - 4} height={size - 4} fill="none"
        stroke="rgba(255,255,255,0.4)" strokeWidth={2} rx={CS * 0.4} />
      <Rect x={x + pad} y={y + pad} width={innerSize} height={innerSize} fill="#FFFFFF" rx={innerR * 2} />
      <Rect x={x + pad + 3} y={y + pad + 3} width={innerSize - 6} height={innerSize - 6}
        fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={1.5} rx={innerR * 1.5} />

      {HOME_POSITIONS[color].map((pos, i) => {
        const sx = pos.x * CS;
        const sy = pos.y * CS;
        const sr = CS * 0.36;
        return (
          <G key={`slot-${color}-${i}`}>
            <Circle cx={sx} cy={sy + 2} r={sr} fill="rgba(0,0,0,0.15)" />
            <Circle cx={sx} cy={sy} r={sr} fill={c.main} opacity={0.18} />
            <Circle cx={sx} cy={sy} r={sr} fill="none" stroke={c.main} strokeWidth={2} opacity={0.5} />
            <Circle cx={sx} cy={sy} r={sr * 0.4} fill={c.main} opacity={0.12} />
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
        const isEnd = i === HOME_PATHS[color].length - 1;
        const cellX = pos.x * CS;
        const cellY = pos.y * CS;
        return (
          <G key={`hpath-${color}-${i}`}>
            <Rect x={cellX + 0.5} y={cellY + 0.5} width={CS - 1} height={CS - 1}
              fill={isEnd ? c.main : c.light} opacity={isEnd ? 1 : 0.5} rx={2} />
            {isEnd && (
              <Polygon points={StarPoints(cellX + CS / 2, cellY + CS / 2, CS * 0.3)}
                fill="rgba(255,255,255,0.85)" />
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

        let fill = '#F5F5F5';
        let starColor: string | null = null;
        if (isRedStart)    { fill = '#FFE5E3'; starColor = PLAYER_COLOR_VALUES.red.main; }
        else if (isGreenStart)  { fill = '#E0F8EC'; starColor = PLAYER_COLOR_VALUES.green.main; }
        else if (isYellowStart) { fill = '#FFFADF'; starColor = PLAYER_COLOR_VALUES.yellow.dark; }
        else if (isBlueStart)   { fill = '#E0F0FF'; starColor = PLAYER_COLOR_VALUES.blue.main; }

        const ccx = pos.x * CS + CS / 2;
        const ccy = pos.y * CS + CS / 2;

        return (
          <G key={`path-${i}`}>
            <Rect x={pos.x * CS + 0.5} y={pos.y * CS + 0.5}
              width={CS - 1} height={CS - 1} fill={fill} stroke="#E0E0E0" strokeWidth={0.5} rx={1.5} />
            {isSafe && !starColor && (
              <Polygon points={StarPoints(ccx, ccy, CS * 0.21)} fill="#FFD700" />
            )}
            {starColor && (
              <Polygon points={StarPoints(ccx, ccy, CS * 0.25)} fill={starColor} />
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
  const triangles = [
    { c: PLAYER_COLOR_VALUES.red.main,    pts: `${cx - half},${cy + half} ${cx + half},${cy + half} ${cx},${cy}` },
    { c: PLAYER_COLOR_VALUES.green.main,  pts: `${cx - half},${cy - half} ${cx - half},${cy + half} ${cx},${cy}` },
    { c: PLAYER_COLOR_VALUES.yellow.main, pts: `${cx - half},${cy - half} ${cx + half},${cy - half} ${cx},${cy}` },
    { c: PLAYER_COLOR_VALUES.blue.main,   pts: `${cx + half},${cy - half} ${cx + half},${cy + half} ${cx},${cy}` },
  ];
  return (
    <G>
      <Rect x={cx - half} y={cy - half} width={3 * CS} height={3 * CS} fill="#FFFFFF" rx={8} />
      {triangles.map((t, i) => <Polygon key={i} points={t.pts} fill={t.c} opacity={0.92} />)}
      <Circle cx={cx} cy={cy} r={CS * 0.38} fill="rgba(255,255,255,0.95)" />
      <Polygon points={StarPoints(cx, cy, CS * 0.3)} fill="rgba(0,0,0,0.1)" />
    </G>
  );
}

function LudoPawn({
  cx, cy, r, color, isMovable,
}: {
  cx: number; cy: number; r: number; color: PlayerColor; isMovable: boolean;
}) {
  const c = PLAYER_COLOR_VALUES[color];

  const headR = r * 0.38;
  const headCY = cy - r * 0.68;

  const topW = r * 0.2;
  const botW = r * 0.72;
  const neckTopY = cy - r * 0.3;
  const neckBotY = cy - r * 0.05;
  const bodyBotY = cy + r * 0.88;

  const bodyPath = [
    `M ${cx - botW} ${bodyBotY}`,
    `Q ${cx - botW * 0.85} ${cy + r * 0.25} ${cx - topW} ${neckBotY}`,
    `L ${cx - topW} ${neckTopY}`,
    `L ${cx + topW} ${neckTopY}`,
    `L ${cx + topW} ${neckBotY}`,
    `Q ${cx + botW * 0.85} ${cy + r * 0.25} ${cx + botW} ${bodyBotY}`,
    'Z',
  ].join(' ');

  return (
    <G>
      {isMovable && (
        <Circle cx={cx} cy={cy} r={r + 7} fill="rgba(255,215,0,0.22)" />
      )}
      <Path d={bodyPath} fill="rgba(0,0,0,0.28)" transform={`translate(0,2)`} />
      <Circle cx={cx} cy={headCY + 2} r={headR} fill="rgba(0,0,0,0.28)" />

      <Path d={bodyPath} fill={c.main} stroke={c.dark} strokeWidth={2.5} strokeLinejoin="round" />
      <Circle cx={cx} cy={headCY} r={headR} fill={c.main} stroke={c.dark} strokeWidth={2.5} />
      <Circle cx={cx - headR * 0.28} cy={headCY - headR * 0.32} r={headR * 0.34} fill="rgba(255,255,255,0.55)" />
      <Circle cx={cx - botW * 0.35} cy={cy + r * 0.45} r={r * 0.2} fill="rgba(255,255,255,0.2)" />

      {isMovable && (
        <Circle cx={cx} cy={cy} r={r + 5} fill="none" stroke="#FFD700" strokeWidth={2.5} strokeDasharray="4,3" />
      )}
    </G>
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

  return (
    <View style={styles.boardWrap}>
      <View style={styles.boardShadow}>
        <Svg width={BOARD_WIDTH} height={BOARD_WIDTH}
          viewBox={`0 0 ${BOARD_SIZE * CS} ${BOARD_SIZE * CS}`}>
          <Rect x={0} y={0} width={BOARD_SIZE * CS} height={BOARD_SIZE * CS} fill="#EFEFEF" rx={12} />
          <Rect x={1} y={1} width={BOARD_SIZE * CS - 2} height={BOARD_SIZE * CS - 2} fill="#FAFAFA" rx={11} />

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

          {(['green', 'yellow', 'red', 'blue'] as PlayerColor[]).map(color =>
            allTokens
              .filter(t => t.color === color && t.state === 'home')
              .map(token => {
                const slotPos = HOME_POSITIONS[color][token.index];
                return (
                  <LudoPawn
                    key={token.id}
                    cx={slotPos.x * CS}
                    cy={slotPos.y * CS}
                    r={CS * 0.38}
                    color={token.color}
                    isMovable={movableTokenIds.includes(token.id)}
                  />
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

      {movableTokenIds.length > 0 && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {allTokens.filter(t => movableTokenIds.includes(t.id)).map(token => {
            let cx: number, cy: number, r: number;
            if (token.state === 'home') {
              const slotPos = HOME_POSITIONS[token.color][token.index];
              cx = slotPos.x * CS; cy = slotPos.y * CS; r = CS * 0.38;
            } else {
              const pos = getTokenBoardPosition(token);
              const grpKey = `${pos.x.toFixed(1)}-${pos.y.toFixed(1)}`;
              const grp = tokenGroups.get(grpKey) || [token];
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
              cx = pos.x * CS + CS / 2 + ox;
              cy = pos.y * CS + CS / 2 + oy;
              r = count > 1 ? CS * 0.28 : CS * 0.36;
            }
            const hit = (r + 10) * 2;
            return (
              <Pressable key={`touch-${token.id}`} onPress={() => onTokenPress(token)}
                style={{
                  position: 'absolute',
                  left: cx - r - 10 + BOARD_PADDING,
                  top: cy - r - 10 + BOARD_PADDING,
                  width: hit, height: hit, borderRadius: hit / 2,
                }}
                testID={`token-${token.id}`} />
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  boardWrap: { alignItems: 'center', justifyContent: 'center', padding: BOARD_PADDING },
  boardShadow: {
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 18, elevation: 16,
    borderRadius: 12, overflow: 'hidden',
  },
});
