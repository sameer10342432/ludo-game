import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Circle, G, Defs, RadialGradient, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import Colors from '@/constants/colors';
import { useGame } from '@/contexts/GameContext';
import { AIDifficulty, GameSettings, PlayerColor } from '@/constants/board';

const { width: SCREEN_W } = Dimensions.get('window');

function PawnSvg({ color, size = 44, selected = false }: { color: string; dark?: string; size?: number; selected?: boolean }) {
  const s = size;
  const cx = s / 2, cy = s / 2;
  const r = s * 0.5 * 0.82;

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

  const uid = `sp-${color.replace('#', '')}`;
  const darkerColor = `${color}CC`;
  const lighterColor = `${color}`;

  return (
    <Svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
      <Defs>
        <SvgLinearGradient id={`${uid}-b`} x1="0.3" y1="0" x2="0.7" y2="1">
          <Stop offset="0%" stopColor={lighterColor} />
          <Stop offset="35%" stopColor={lighterColor} stopOpacity={0.9} />
          <Stop offset="100%" stopColor={darkerColor} />
        </SvgLinearGradient>
        <RadialGradient id={`${uid}-h`} cx="35%" cy="28%" r="65%">
          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.45} />
          <Stop offset="30%" stopColor={lighterColor} />
          <Stop offset="85%" stopColor={lighterColor} stopOpacity={0.9} />
          <Stop offset="100%" stopColor={darkerColor} />
        </RadialGradient>
        <RadialGradient id={`${uid}-g`} cx="30%" cy="25%" r="55%">
          <Stop offset="0%" stopColor="rgba(255,255,255,0.6)" />
          <Stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </RadialGradient>
      </Defs>
      {selected && <Circle cx={cx} cy={cy} r={s * 0.47} fill="rgba(255,255,255,0.25)" />}
      <Path d={bodyPath} fill="rgba(0,0,0,0.35)" transform="translate(1,3)" />
      <Circle cx={cx + 1} cy={headCY + 3} r={headR} fill="rgba(0,0,0,0.35)" />
      <Path d={bodyPath} fill={`url(#${uid}-b)`} stroke={darkerColor} strokeWidth={1.2} strokeLinejoin="round" />
      <Circle cx={cx} cy={headCY} r={headR} fill={`url(#${uid}-h)`} stroke={darkerColor} strokeWidth={1.2} />
      <Circle cx={cx} cy={headCY} r={headR} fill={`url(#${uid}-g)`} />
      <Circle cx={cx - headR * 0.2} cy={headCY - headR * 0.25} r={headR * 0.22} fill="rgba(255,255,255,0.85)" />
      <Circle cx={cx - headR * 0.35} cy={headCY - headR * 0.1} r={headR * 0.1} fill="rgba(255,255,255,0.45)" />
    </Svg>
  );
}

const GAME_MODES = [
  { key: 'classic', label: 'CLASSIC', icon: '🛡️', color: ['#F5A623', '#E8860A'] as [string, string] },
  { key: 'quick',   label: 'QUICK',   icon: '⏳', color: ['#7B9EE0', '#5578C4'] as [string, string] },
  { key: 'challenge', label: 'CHALLENGE', icon: '⚡', color: ['#7B9EE0', '#5578C4'] as [string, string] },
];

const COLORS: { key: PlayerColor; hex: string; dark: string }[] = [
  { key: 'red',    hex: '#e74c3c', dark: '#c0392b' },
  { key: 'green',  hex: '#2ecc71', dark: '#1FAA55' },
  { key: 'blue',   hex: '#3498db', dark: '#2176AE' },
  { key: 'yellow', hex: '#f1c40f', dark: '#D4AC0D' },
];

export default function SetupScreen() {
  const insets = useSafeAreaInsets();
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const { startGame } = useGame();

  const isAI = mode === 'ai';
  const [gameMode, setGameMode] = useState('classic');
  const [playerCount, setPlayerCount] = useState(2);
  const [myColor, setMyColor] = useState<PlayerColor>('red');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');
  const [safeZones, setSafeZones] = useState(true);
  const [killBonus, setKillBonus] = useState(true);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const handleStart = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const settings: GameSettings = {
      mode: isAI ? 'ai' : 'local',
      playerCount,
      aiDifficulty: difficulty,
      safeZones,
      killBonus,
    };
    startGame(settings);
    router.replace('/game');
  };

  return (
    <LinearGradient colors={[Colors.bg1, Colors.bg2, Colors.bg3]} style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>←</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {isAI ? 'PLAY WITH COMPUTER' : 'LOCAL MULTIPLAYER'}
          </Text>
        </View>
        <View style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>ℹ</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + webBottomInset + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.modeTabs}>
          {GAME_MODES.map(m => {
            const isSelected = gameMode === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => { setGameMode(m.key); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
                style={({ pressed }) => [styles.modeTab, pressed && { opacity: 0.85 }]}
              >
                <LinearGradient
                  colors={isSelected ? m.color : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.06)']}
                  style={[styles.modeTabGrad, isSelected && styles.modeTabSelected]}
                >
                  <Text style={styles.modeIcon}>{m.icon}</Text>
                  <Text style={[styles.modeLabel, isSelected && styles.modeLabelSelected]}>
                    {m.label}
                  </Text>
                  {isSelected && <View style={styles.modeArrow} />}
                </LinearGradient>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionDivider}>
            <View style={styles.divLine} />
            <Text style={styles.sectionLabel}>NO. OF PLAYERS</Text>
            <View style={styles.divLine} />
          </View>
          <View style={styles.playerCountRow}>
            {[2, 3, 4].map(count => (
              <Pressable
                key={count}
                onPress={() => { setPlayerCount(count); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
                style={[styles.countBtn, playerCount === count && styles.countBtnActive]}
              >
                <PawnSvg
                  color={playerCount === count ? '#1a1a3e' : 'rgba(255,255,255,0.7)'}
                  dark="#000"
                  size={32}
                  selected={false}
                />
                <Text style={[styles.countLabel, playerCount === count && styles.countLabelActive]}>
                  {count}P
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionDivider}>
            <View style={styles.divLine} />
            <Text style={styles.sectionLabel}>CHOOSE YOUR COLOR</Text>
            <View style={styles.divLine} />
          </View>
          <View style={styles.colorRow}>
            {COLORS.slice(0, Math.max(playerCount, 2)).map(col => {
              const isSelected = myColor === col.key;
              return (
                <Pressable
                  key={col.key}
                  onPress={() => { setMyColor(col.key); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
                  style={[styles.colorBtn, isSelected && { backgroundColor: 'rgba(255,255,255,0.2)', borderColor: '#FFF' }]}
                >
                  <PawnSvg color={col.hex} dark={col.dark} size={48} selected={isSelected} />
                  {isSelected && (
                    <View style={styles.colorCheck}>
                      <Text style={styles.colorCheckText}>✓</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        {isAI && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionDivider}>
              <View style={styles.divLine} />
              <Text style={styles.sectionLabel}>DIFFICULTY</Text>
              <View style={styles.divLine} />
            </View>
            <View style={styles.diffRow}>
              {(['easy', 'medium', 'hard'] as AIDifficulty[]).map(d => (
                <Pressable
                  key={d}
                  onPress={() => { setDifficulty(d); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
                  style={[styles.diffBtn, difficulty === d && styles.diffBtnActive]}
                >
                  <Text style={styles.diffEmoji}>{d === 'easy' ? '😊' : d === 'medium' ? '😐' : '😈'}</Text>
                  <Text style={[styles.diffText, difficulty === d && styles.diffTextActive]}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={styles.sectionCard}>
          <View style={styles.sectionDivider}>
            <View style={styles.divLine} />
            <Text style={styles.sectionLabel}>RULES</Text>
            <View style={styles.divLine} />
          </View>
          <Pressable
            onPress={() => { setSafeZones(!safeZones); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
            style={styles.ruleRow}
          >
            <Text style={styles.ruleEmoji}>🛡️</Text>
            <View style={styles.ruleInfo}>
              <Text style={styles.ruleTitle}>Safe Zones</Text>
              <Text style={styles.ruleDesc}>Tokens can't be killed on safe spots</Text>
            </View>
            <View style={[styles.toggle, safeZones && styles.toggleOn]}>
              <View style={[styles.toggleKnob, safeZones && styles.toggleKnobOn]} />
            </View>
          </Pressable>
          <Pressable
            onPress={() => { setKillBonus(!killBonus); if (Platform.OS !== 'web') Haptics.selectionAsync(); }}
            style={styles.ruleRow}
          >
            <Text style={styles.ruleEmoji}>⚔️</Text>
            <View style={styles.ruleInfo}>
              <Text style={styles.ruleTitle}>Kill Bonus</Text>
              <Text style={styles.ruleDesc}>Extra turn when you capture a token</Text>
            </View>
            <View style={[styles.toggle, killBonus && styles.toggleOn]}>
              <View style={[styles.toggleKnob, killBonus && styles.toggleKnobOn]} />
            </View>
          </Pressable>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + webBottomInset + 10 }]}>
        <Pressable
          onPress={handleStart}
          style={({ pressed }) => [styles.playBtn, pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] }]}
        >
          <LinearGradient
            colors={['#F5A623', '#E07B10']}
            style={styles.playBtnGrad}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.playBtnText}>PLAY</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 14, paddingBottom: 14,
  },
  headerBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerBtnText: { fontSize: 18, color: '#FFF', fontFamily: 'Outfit_600SemiBold' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: {
    fontSize: 15, fontFamily: 'Outfit_700Bold',
    color: '#FFF', textAlign: 'center', letterSpacing: 0.5,
  },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, gap: 14, paddingTop: 4 },

  modeTabs: { flexDirection: 'row', gap: 8 },
  modeTab: { flex: 1, borderRadius: 16, overflow: 'hidden' },
  modeTabGrad: {
    alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4,
    gap: 6, borderRadius: 16,
  },
  modeTabSelected: { elevation: 6, shadowColor: '#F5A623', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.5, shadowRadius: 8 },
  modeIcon: { fontSize: 24 },
  modeLabel: { fontSize: 11, fontFamily: 'Outfit_700Bold', color: 'rgba(255,255,255,0.6)', letterSpacing: 0.5 },
  modeLabelSelected: { color: '#FFF' },
  modeArrow: {
    width: 0, height: 0,
    borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: 'rgba(255,255,255,0.4)',
  },

  sectionCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18, padding: 16, gap: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  sectionDivider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  divLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionLabel: {
    fontSize: 11, fontFamily: 'Outfit_700Bold',
    color: 'rgba(255,255,255,0.7)', letterSpacing: 1.2,
  },

  playerCountRow: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  countBtn: {
    width: 72, alignItems: 'center', gap: 6,
    paddingVertical: 12, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.12)',
  },
  countBtnActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  countLabel: {
    fontSize: 14, fontFamily: 'Outfit_700Bold',
    color: 'rgba(255,255,255,0.7)',
  },
  countLabelActive: { color: '#1a1a3e' },

  colorRow: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  colorBtn: {
    width: 64, height: 64, alignItems: 'center', justifyContent: 'center',
    borderRadius: 14, borderWidth: 2, borderColor: 'transparent',
    backgroundColor: 'rgba(255,255,255,0.06)', position: 'relative',
  },
  colorCheck: {
    position: 'absolute', top: -5, left: -5,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#27AE60', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#FFF',
  },
  colorCheckText: { fontSize: 11, color: '#FFF', fontFamily: 'Outfit_700Bold' },

  diffRow: { flexDirection: 'row', gap: 10 },
  diffBtn: {
    flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'transparent',
  },
  diffBtnActive: { borderColor: Colors.gold, backgroundColor: 'rgba(255,215,0,0.15)' },
  diffEmoji: { fontSize: 22 },
  diffText: { fontSize: 12, fontFamily: 'Outfit_500Medium', color: 'rgba(255,255,255,0.6)' },
  diffTextActive: { color: Colors.gold },

  ruleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 14,
    paddingVertical: 12, borderRadius: 12,
  },
  ruleEmoji: { fontSize: 20 },
  ruleInfo: { flex: 1 },
  ruleTitle: { fontSize: 14, fontFamily: 'Outfit_600SemiBold', color: '#FFF' },
  ruleDesc: { fontSize: 11, fontFamily: 'Outfit_400Regular', color: 'rgba(255,255,255,0.55)', marginTop: 1 },
  toggle: {
    width: 46, height: 26, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', paddingHorizontal: 3,
  },
  toggleOn: { backgroundColor: '#27AE60' },
  toggleKnob: { width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.6)' },
  toggleKnobOn: { alignSelf: 'flex-end', backgroundColor: '#FFF' },

  bottomBar: { paddingHorizontal: 20, paddingTop: 10 },
  playBtn: { borderRadius: 16, overflow: 'hidden', elevation: 8 },
  playBtnGrad: { alignItems: 'center', justifyContent: 'center', paddingVertical: 17 },
  playBtnText: { fontSize: 20, fontFamily: 'Outfit_700Bold', color: '#FFF', letterSpacing: 2 },
});
