import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  Platform,
  ImageBackground,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  FadeIn,
  FadeInDown,
  ZoomIn,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { getProfile, getStats, PlayerProfile, GameStats } from '@/lib/storage';

const { width } = Dimensions.get('window');

const MODES = [
  {
    id: 'ai',
    label: 'vs AI',
    icon: 'robot',
    iconLib: 'MaterialCommunityIcons',
    bg: ['#E84C3D', '#C0392B'] as [string, string],
    border: '#FF6B5B',
    shadow: '#E84C3D',
  },
  {
    id: 'local',
    label: '2 Player',
    icon: 'people',
    iconLib: 'Ionicons',
    bg: ['#2980B9', '#1A5276'] as [string, string],
    border: '#5DADE2',
    shadow: '#2980B9',
  },
  {
    id: 'local4',
    label: '4 Player',
    icon: 'users',
    iconLib: 'FontAwesome5',
    bg: ['#1DB954', '#117A38'] as [string, string],
    border: '#4CD97B',
    shadow: '#1DB954',
  },
  {
    id: 'offline',
    label: 'Offline',
    icon: 'wifi-off',
    iconLib: 'Feather',
    bg: ['#F39C12', '#B7770D'] as [string, string],
    border: '#FFD700',
    shadow: '#F39C12',
  },
];

function ModeIcon({ lib, name, size, color }: { lib: string; name: string; size: number; color: string }) {
  if (lib === 'MaterialCommunityIcons') return <MaterialCommunityIcons name={name as any} size={size} color={color} />;
  if (lib === 'FontAwesome5') return <FontAwesome5 name={name as any} size={size} color={color} />;
  return <Ionicons name={name as any} size={size} color={color} />;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [stats, setStats] = useState<GameStats | null>(null);

  const star1Scale = useSharedValue(1);
  const star2Scale = useSharedValue(1);
  const titleGlow = useSharedValue(0.8);
  const diceAnim = useSharedValue(0);

  useEffect(() => {
    star1Scale.value = withRepeat(
      withSequence(withTiming(1.18, { duration: 900 }), withTiming(1, { duration: 900 })),
      -1, true
    );
    star2Scale.value = withRepeat(
      withSequence(withTiming(1, { duration: 700 }), withTiming(1.25, { duration: 700 })),
      -1, true
    );
    titleGlow.value = withRepeat(
      withSequence(withTiming(1, { duration: 1200 }), withTiming(0.7, { duration: 1200 })),
      -1, true
    );
    diceAnim.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(8, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      ),
      -1, true
    );
    loadData();
  }, []);

  const loadData = async () => {
    const [p, s] = await Promise.all([getProfile(), getStats()]);
    setProfile(p);
    setStats(s);
  };

  const star1Style = useAnimatedStyle(() => ({ transform: [{ scale: star1Scale.value }] }));
  const star2Style = useAnimatedStyle(() => ({ transform: [{ scale: star2Scale.value }] }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: titleGlow.value }));
  const diceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: diceAnim.value }] }));

  const handlePlay = (mode: string) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (mode === 'ai') router.push({ pathname: '/setup', params: { mode: 'ai' } });
    else if (mode === 'local4') router.push({ pathname: '/setup', params: { mode: 'local', players: '4' } });
    else router.push({ pathname: '/setup', params: { mode: 'local' } });
  };

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  return (
    <LinearGradient colors={[Colors.bg1, Colors.bg2, Colors.bg3]} style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top + webTopInset + 8, paddingBottom: insets.bottom + webBottomInset + 16 }]}>

        <View style={styles.topBar}>
          <Pressable onPress={() => router.push('/profile')} style={styles.profileBtn}>
            <LinearGradient colors={['#FFD700', '#F39C12']} style={styles.avatarCircle}>
              <Ionicons name="person" size={18} color="#FFF" />
            </LinearGradient>
            <View>
              <Text style={styles.greeting}>Welcome back</Text>
              <Text style={styles.playerName}>{profile?.name || 'Player'}</Text>
            </View>
          </Pressable>
          <LinearGradient colors={['#FFD700', '#F39C12']} style={styles.coinBadge}>
            <MaterialCommunityIcons name="circle" size={14} color="#B7770D" />
            <Text style={styles.coinText}>{profile?.coins || 500}</Text>
          </LinearGradient>
        </View>

        <View style={styles.heroSection}>
          <Animated.View style={[styles.starLeft, star1Style]}>
            <Text style={styles.starEmoji}>⭐</Text>
          </Animated.View>
          <Animated.View style={[styles.starRight, star2Style]}>
            <Text style={styles.starEmoji}>⭐</Text>
          </Animated.View>

          <Animated.View style={diceStyle}>
            <View style={styles.diceRow}>
              <View style={[styles.diceBox, { backgroundColor: '#E84C3D' }]}>
                <MaterialCommunityIcons name="dice-5" size={38} color="#FFF" />
              </View>
              <View style={[styles.diceBox, { backgroundColor: '#FFD700' }]}>
                <MaterialCommunityIcons name="dice-3" size={38} color="#FFF" />
              </View>
            </View>
          </Animated.View>

          <View style={styles.titleWrap}>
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
        </View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.modesGrid}>
          {MODES.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => handlePlay(m.id)}
              style={({ pressed }) => [styles.modeCardWrap, pressed && { opacity: 0.85, transform: [{ scale: 0.95 }] }]}
            >
              <LinearGradient colors={m.bg} style={[styles.modeCard, { borderColor: m.border, shadowColor: m.shadow }]}>
                <View style={styles.modeIconCircle}>
                  <ModeIcon lib={m.iconLib} name={m.icon} size={30} color="#FFF" />
                </View>
                <Text style={styles.modeLabel}>{m.label}</Text>
              </LinearGradient>
            </Pressable>
          ))}
        </Animated.View>

        {stats && stats.gamesPlayed > 0 && (
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.statsRow}>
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
              <Text style={styles.statValue}>
                {Math.round((stats.gamesWon / stats.gamesPlayed) * 100)}%
              </Text>
              <Text style={styles.statLabel}>Win Rate</Text>
            </View>
          </Animated.View>
        )}

        <Pressable onPress={() => router.push('/profile')} style={styles.profileLink}>
          <Ionicons name="stats-chart" size={16} color={Colors.goldLight} />
          <Text style={styles.profileLinkText}>My Profile & Stats</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.goldLight} />
        </Pressable>

      </View>
    </LinearGradient>
  );
}

const CARD_SIZE = (width - 48 - 12) / 2;

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 20 },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 11,
    color: Colors.textMuted,
    fontFamily: 'Outfit_400Regular',
  },
  playerName: {
    fontSize: 15,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  coinText: {
    fontSize: 14,
    fontFamily: 'Outfit_700Bold',
    color: '#FFF',
  },

  heroSection: {
    alignItems: 'center',
    paddingVertical: 12,
    position: 'relative',
  },
  starLeft: {
    position: 'absolute',
    left: 0,
    top: 30,
  },
  starRight: {
    position: 'absolute',
    right: 0,
    top: 20,
  },
  starEmoji: {
    fontSize: 30,
  },
  diceRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  diceBox: {
    width: 58,
    height: 58,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },

  titleWrap: { alignItems: 'center', gap: 4 },
  titleLudo: {
    fontSize: 52,
    fontFamily: 'Outfit_700Bold',
    color: '#FFD700',
    letterSpacing: 6,
    textShadowColor: '#FF6B00',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  titleStarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: -6,
  },
  titleStar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleStarText: { fontSize: 16, color: '#FFF' },
  titleRoyale: {
    fontSize: 26,
    fontFamily: 'Outfit_700Bold',
    color: '#FFF',
    letterSpacing: 4,
  },
  bannerWrap: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
  },
  bannerText: {
    fontSize: 12,
    fontFamily: 'Outfit_600SemiBold',
    color: '#FFD700',
    letterSpacing: 2,
  },

  modesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  modeCardWrap: {
    width: CARD_SIZE,
  },
  modeCard: {
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 10,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  modeIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeLabel: {
    fontSize: 15,
    fontFamily: 'Outfit_700Bold',
    color: '#FFF',
    letterSpacing: 0.5,
  },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.30)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: {
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
    color: Colors.gold,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  profileLinkText: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
    color: Colors.goldLight,
  },
});
