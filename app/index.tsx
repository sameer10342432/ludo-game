import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { getProfile, getStats, PlayerProfile, GameStats } from '@/lib/storage';

const { width } = Dimensions.get('window');

const MODES = [
  { id: 'ai',      label: 'vs AI',     emoji: '🤖', bg: ['#E84C3D', '#C0392B'] as [string,string], border: '#FF6B5B' },
  { id: 'local',   label: '2 Player',  emoji: '👥', bg: ['#2980B9', '#1A5276'] as [string,string], border: '#5DADE2' },
  { id: 'local4',  label: '4 Player',  emoji: '👨‍👩‍👧‍👦', bg: ['#1DB954', '#117A38'] as [string,string], border: '#4CD97B' },
  { id: 'offline', label: 'Offline',   emoji: '📴', bg: ['#F39C12', '#B7770D'] as [string,string], border: '#FFD700' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [stats, setStats] = useState<GameStats | null>(null);

  const star1 = useSharedValue(1);
  const star2 = useSharedValue(1);
  const diceY = useSharedValue(0);

  useEffect(() => {
    star1.value = withRepeat(withSequence(withTiming(1.2, { duration: 900 }), withTiming(1, { duration: 900 })), -1, true);
    star2.value = withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(1.3, { duration: 700 })), -1, true);
    diceY.value = withRepeat(
      withSequence(withTiming(-10, { duration: 700, easing: Easing.inOut(Easing.ease) }), withTiming(0, { duration: 700, easing: Easing.inOut(Easing.ease) })),
      -1, true
    );
    loadData();
  }, []);

  const loadData = async () => {
    const [p, s] = await Promise.all([getProfile(), getStats()]);
    setProfile(p);
    setStats(s);
  };

  const s1Style = useAnimatedStyle(() => ({ transform: [{ scale: star1.value }] }));
  const s2Style = useAnimatedStyle(() => ({ transform: [{ scale: star2.value }] }));
  const diceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: diceY.value }] }));

  const handlePlay = (id: string) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (id === 'ai') router.push({ pathname: '/setup', params: { mode: 'ai' } });
    else if (id === 'local4') router.push({ pathname: '/setup', params: { mode: 'local', players: '4' } });
    else router.push({ pathname: '/setup', params: { mode: 'local' } });
  };

  const webTop = Platform.OS === 'web' ? 67 : 0;
  const webBot = Platform.OS === 'web' ? 34 : 0;

  return (
    <LinearGradient colors={[Colors.bg1, Colors.bg2, Colors.bg3]} style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top + webTop + 8, paddingBottom: insets.bottom + webBot + 16 }]}>

        <View style={styles.topBar}>
          <Pressable onPress={() => router.push('/profile')} style={styles.profileBtn}>
            <LinearGradient colors={['#FFD700', '#F39C12']} style={styles.avatarCircle}>
              <Text style={styles.avatarEmoji}>👤</Text>
            </LinearGradient>
            <View>
              <Text style={styles.greeting}>Welcome back</Text>
              <Text style={styles.playerName}>{profile?.name || 'Player'}</Text>
            </View>
          </Pressable>
          <LinearGradient colors={['#FFD700', '#F39C12']} style={styles.coinBadge}>
            <Text style={styles.coinEmoji}>🪙</Text>
            <Text style={styles.coinText}>{profile?.coins || 500}</Text>
          </LinearGradient>
        </View>

        <View style={styles.heroSection}>
          <Animated.Text style={[styles.starLeft, s1Style]}>⭐</Animated.Text>
          <Animated.Text style={[styles.starRight, s2Style]}>⭐</Animated.Text>

          <Animated.View style={[styles.diceRow, diceStyle]}>
            <View style={[styles.diceBox, { backgroundColor: '#E84C3D' }]}>
              <Text style={styles.diceEmoji}>🎲</Text>
            </View>
            <View style={[styles.diceBox, { backgroundColor: '#FFD700' }]}>
              <Text style={styles.diceEmoji}>🎲</Text>
            </View>
          </Animated.View>

          <Text style={styles.titleLudo}>LUDO</Text>
          <View style={styles.titleStarRow}>
            <View style={styles.titleStar}><Text style={styles.titleStarText}>★</Text></View>
            <Text style={styles.titleRoyale}>ROYALE</Text>
            <View style={styles.titleStar}><Text style={styles.titleStarText}>★</Text></View>
          </View>
          <LinearGradient colors={['#C0392B', '#8E1010']} style={styles.bannerWrap}>
            <Text style={styles.bannerText}>★  BEST LUDO GAME  ★</Text>
          </LinearGradient>
        </View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.modesGrid}>
          {MODES.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => handlePlay(m.id)}
              style={({ pressed }) => [styles.modeCardWrap, pressed && { opacity: 0.85, transform: [{ scale: 0.94 }] }]}
            >
              <LinearGradient colors={m.bg} style={[styles.modeCard, { borderColor: m.border }]}>
                <Text style={styles.modeEmoji}>{m.emoji}</Text>
                <Text style={styles.modeLabel}>{m.label}</Text>
              </LinearGradient>
            </Pressable>
          ))}
        </Animated.View>

        {stats && stats.gamesPlayed > 0 && (
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.gamesPlayed}</Text>
              <Text style={styles.statLabel}>Played</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.gamesWon}</Text>
              <Text style={styles.statLabel}>Won</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{Math.round((stats.gamesWon / stats.gamesPlayed) * 100)}%</Text>
              <Text style={styles.statLabel}>Win Rate</Text>
            </View>
          </View>
        )}

        <Pressable onPress={() => router.push('/profile')} style={styles.profileLink}>
          <Text style={styles.profileLinkText}>📊 My Profile & Stats ›</Text>
        </Pressable>

      </View>
    </LinearGradient>
  );
}

const CARD_W = (width - 48 - 12) / 2;

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 20 },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  profileBtn: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatarCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 18 },
  greeting: { fontSize: 11, color: Colors.textMuted, fontFamily: 'Outfit_400Regular' },
  playerName: { fontSize: 15, fontFamily: 'Outfit_600SemiBold', color: Colors.white },
  coinBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 22,
    shadowColor: '#FFD700', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 6, elevation: 4,
  },
  coinEmoji: { fontSize: 14 },
  coinText: { fontSize: 14, fontFamily: 'Outfit_700Bold', color: '#FFF' },

  heroSection: { alignItems: 'center', paddingVertical: 10, position: 'relative' },
  starLeft: { position: 'absolute', left: 4, top: 24, fontSize: 32 },
  starRight: { position: 'absolute', right: 4, top: 14, fontSize: 32 },

  diceRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  diceBox: {
    width: 60, height: 60, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
  diceEmoji: { fontSize: 34 },

  titleLudo: {
    fontSize: 56, fontFamily: 'Outfit_700Bold', color: '#FFD700', letterSpacing: 8,
    textShadowColor: '#FF6B00', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0,
  },
  titleStarRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -4 },
  titleStar: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center' },
  titleStarText: { fontSize: 16, color: '#FFF' },
  titleRoyale: { fontSize: 26, fontFamily: 'Outfit_700Bold', color: '#FFF', letterSpacing: 5 },
  bannerWrap: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 7, borderRadius: 24 },
  bannerText: { fontSize: 12, fontFamily: 'Outfit_600SemiBold', color: '#FFD700', letterSpacing: 2 },

  modesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center', marginTop: 18, marginBottom: 14 },
  modeCardWrap: { width: CARD_W },
  modeCard: {
    borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center',
    paddingVertical: 24, gap: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16, elevation: 12,
  },
  modeEmoji: { fontSize: 40 },
  modeLabel: { fontSize: 15, fontFamily: 'Outfit_700Bold', color: '#FFF', letterSpacing: 0.5 },

  statsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 20,
    paddingVertical: 16, paddingHorizontal: 24, marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontFamily: 'Outfit_700Bold', color: Colors.gold },
  statLabel: { fontSize: 11, fontFamily: 'Outfit_400Regular', color: Colors.textMuted, marginTop: 2 },
  statDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.15)' },

  profileLink: { alignItems: 'center', paddingVertical: 8 },
  profileLinkText: { fontSize: 14, fontFamily: 'Outfit_500Medium', color: Colors.goldLight },
});
