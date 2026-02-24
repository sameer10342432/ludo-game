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
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  FadeIn,
  FadeInUp,
  FadeInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { getProfile, getStats, PlayerProfile, GameStats } from '@/lib/storage';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [stats, setStats] = useState<GameStats | null>(null);

  const diceGlow = useSharedValue(0.4);
  const diceRotation = useSharedValue(0);

  useEffect(() => {
    diceGlow.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.4, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true
    );
    diceRotation.value = withRepeat(
      withTiming(360, { duration: 8000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [p, s] = await Promise.all([getProfile(), getStats()]);
    setProfile(p);
    setStats(s);
  };

  const glowStyle = useAnimatedStyle(() => ({
    opacity: diceGlow.value,
  }));

  const rotStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${diceRotation.value}deg` }],
  }));

  const handlePlay = (mode: 'ai' | 'local') => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.push({ pathname: '/setup', params: { mode } });
  };

  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  return (
    <LinearGradient
      colors={[Colors.background, '#0E0E2A', Colors.backgroundLight]}
      style={styles.container}
    >
      <View style={[styles.content, { paddingTop: insets.top + webTopInset + 20, paddingBottom: insets.bottom + webBottomInset + 20 }]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push('/profile')}
            style={styles.profileBtn}
          >
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={18} color={Colors.gold} />
            </View>
            <View>
              <Text style={styles.greeting}>Welcome back</Text>
              <Text style={styles.playerName}>{profile?.name || 'Player'}</Text>
            </View>
          </Pressable>
          <View style={styles.coinBadge}>
            <MaterialCommunityIcons name="diamond-stone" size={16} color={Colors.goldLight} />
            <Text style={styles.coinText}>{profile?.coins || 500}</Text>
          </View>
        </View>

        <View style={styles.heroSection}>
          <Animated.View style={[styles.diceGlow, glowStyle]}>
            <LinearGradient
              colors={['transparent', `${Colors.gold}30`, 'transparent']}
              style={styles.glowGradient}
            />
          </Animated.View>

          <Animated.View style={rotStyle}>
            <View style={styles.heroIcon}>
              <MaterialCommunityIcons name="dice-multiple" size={64} color={Colors.gold} />
            </View>
          </Animated.View>

          <Text style={styles.title}>DICE ROYALE</Text>
          <Text style={styles.subtitle}>Roll. Move. Conquer.</Text>
        </View>

        <Animated.View entering={FadeInUp.delay(200).duration(400)} style={styles.modesSection}>
          <Pressable
            onPress={() => handlePlay('ai')}
            style={({ pressed }) => [styles.modeCard, pressed && styles.pressed]}
          >
            <LinearGradient
              colors={[`${Colors.player.red}20`, `${Colors.player.red}08`]}
              style={styles.modeGradient}
            >
              <View style={styles.modeIconWrap}>
                <MaterialCommunityIcons name="robot" size={28} color={Colors.player.redLight} />
              </View>
              <View style={styles.modeInfo}>
                <Text style={styles.modeTitle}>vs AI</Text>
                <Text style={styles.modeDesc}>Challenge smart bots</Text>
              </View>
              <Feather name="chevron-right" size={20} color={Colors.textMuted} />
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={() => handlePlay('local')}
            style={({ pressed }) => [styles.modeCard, pressed && styles.pressed]}
          >
            <LinearGradient
              colors={[`${Colors.player.blue}20`, `${Colors.player.blue}08`]}
              style={styles.modeGradient}
            >
              <View style={styles.modeIconWrap}>
                <Ionicons name="people" size={28} color={Colors.player.blueLight} />
              </View>
              <View style={styles.modeInfo}>
                <Text style={styles.modeTitle}>Local Play</Text>
                <Text style={styles.modeDesc}>Pass & play with friends</Text>
              </View>
              <Feather name="chevron-right" size={20} color={Colors.textMuted} />
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {stats && stats.gamesPlayed > 0 && (
          <Animated.View entering={FadeInDown.delay(400).duration(400)} style={styles.statsRow}>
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
                {stats.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0}%
              </Text>
              <Text style={styles.statLabel}>Win Rate</Text>
            </View>
          </Animated.View>
        )}

        <View style={styles.footer}>
          <Pressable onPress={() => router.push('/profile')} style={styles.footerBtn}>
            <Ionicons name="stats-chart" size={20} color={Colors.textMuted} />
            <Text style={styles.footerBtnText}>Stats</Text>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.goldDark,
  },
  greeting: {
    fontSize: 12,
    color: Colors.textMuted,
    fontFamily: 'Outfit_400Regular',
  },
  playerName: {
    fontSize: 16,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: `${Colors.gold}30`,
  },
  coinText: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.goldLight,
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    minHeight: 200,
    gap: 8,
  },
  diceGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  glowGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 100,
  },
  heroIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: `${Colors.gold}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: `${Colors.gold}30`,
  },
  title: {
    fontSize: 36,
    fontFamily: 'Outfit_700Bold',
    color: Colors.gold,
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textSecondary,
    letterSpacing: 2,
  },
  modesSection: {
    gap: 12,
    marginBottom: 24,
  },
  modeCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.whiteAlpha2,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  modeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  modeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeInfo: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 17,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
  },
  modeDesc: {
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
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
    height: 30,
    backgroundColor: Colors.whiteAlpha2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  footerBtnText: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
    color: Colors.textMuted,
  },
});
