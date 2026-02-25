import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  TextInput,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { getProfile, getStats, saveProfile, PlayerProfile, GameStats } from '@/lib/storage';

const RANK_TIERS = [
  { name: 'Beginner', minLevel: 1, icon: 'shield-outline' as const, color: '#95A5A6' },
  { name: 'Silver', minLevel: 5, icon: 'shield-half-full' as const, color: '#BDC3C7' },
  { name: 'Gold', minLevel: 10, icon: 'shield' as const, color: '#F1C40F' },
  { name: 'Platinum', minLevel: 20, icon: 'shield-star' as const, color: '#1ABC9C' },
  { name: 'Diamond', minLevel: 35, icon: 'diamond-stone' as const, color: '#3498DB' },
];

function getRank(level: number) {
  let rank = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (level >= tier.minLevel) rank = tier;
  }
  return rank;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [stats, setStats] = useState<GameStats | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [p, s] = await Promise.all([getProfile(), getStats()]);
    setProfile(p);
    setStats(s);
    setNameInput(p.name);
  };

  const handleSaveName = async () => {
    if (!profile || !nameInput.trim()) return;
    const updated = { ...profile, name: nameInput.trim() };
    await saveProfile(updated);
    setProfile(updated);
    setEditingName(false);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (!profile || !stats) return null;

  const rank = getRank(profile.level);
  const xpForNextLevel = profile.level * 100;
  const xpProgress = profile.xp / xpForNextLevel;

  return (
    <LinearGradient
      colors={[Colors.bg1, Colors.bg2, Colors.bg3]}
      style={styles.container}
    >
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="x" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 20) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatarLarge}>
            <Ionicons name="person" size={36} color={Colors.gold} />
          </View>

          {editingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                style={styles.nameInput}
                autoFocus
                maxLength={20}
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <Pressable onPress={handleSaveName} style={styles.saveNameBtn}>
                <Feather name="check" size={18} color={Colors.gold} />
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => setEditingName(true)} style={styles.nameRow}>
              <Text style={styles.profileName}>{profile.name}</Text>
              <Feather name="edit-2" size={14} color={Colors.textMuted} />
            </Pressable>
          )}

          <View style={styles.rankBadge}>
            <MaterialCommunityIcons name={rank.icon} size={18} color={rank.color} />
            <Text style={[styles.rankText, { color: rank.color }]}>{rank.name}</Text>
          </View>

          <View style={styles.levelRow}>
            <Text style={styles.levelLabel}>Level {profile.level}</Text>
            <Text style={styles.xpLabel}>{profile.xp}/{xpForNextLevel} XP</Text>
          </View>
          <View style={styles.xpBarBg}>
            <View style={[styles.xpBarFill, { width: `${Math.min(xpProgress * 100, 100)}%` }]} />
          </View>
        </View>

        <View style={styles.coinsCard}>
          <MaterialCommunityIcons name="diamond-stone" size={24} color={Colors.goldLight} />
          <View>
            <Text style={styles.coinsValue}>{profile.coins}</Text>
            <Text style={styles.coinsLabel}>Coins</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Statistics</Text>

        <View style={styles.statsGrid}>
          <StatCard label="Games Played" value={stats.gamesPlayed.toString()} icon="gamepad-variant" />
          <StatCard label="Games Won" value={stats.gamesWon.toString()} icon="trophy" />
          <StatCard label="Win Rate" value={stats.gamesPlayed > 0 ? `${Math.round((stats.gamesWon / stats.gamesPlayed) * 100)}%` : '0%'} icon="percent" />
          <StatCard label="Best Streak" value={stats.bestWinStreak.toString()} icon="fire" />
          <StatCard label="Tokens Captured" value={stats.tokensKilled.toString()} icon="sword" />
          <StatCard label="Tokens Home" value={stats.tokensFinished.toString()} icon="home-circle" />
          <StatCard label="Dice Rolled" value={stats.totalDiceRolls.toString()} icon="dice-multiple" />
          <StatCard label="Sixes Rolled" value={stats.sixesRolled.toString()} icon="dice-6" />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={styles.statCard}>
      <MaterialCommunityIcons name={icon as any} size={20} color={Colors.gold} />
      <Text style={styles.statCardValue}>{value}</Text>
      <Text style={styles.statCardLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 20,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha2,
    gap: 10,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: `${Colors.gold}15`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.goldDark,
    marginBottom: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
    color: Colors.white,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInput: {
    fontSize: 20,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.white,
    backgroundColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 120,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.gold,
  },
  saveNameBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `${Colors.gold}10`,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: `${Colors.gold}20`,
  },
  rankText: {
    fontSize: 13,
    fontFamily: 'Outfit_600SemiBold',
  },
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 4,
  },
  levelLabel: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
    color: Colors.textSecondary,
  },
  xpLabel: {
    fontSize: 13,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textMuted,
  },
  xpBarBg: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.gold,
  },
  coinsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${Colors.gold}20`,
  },
  coinsValue: {
    fontSize: 24,
    fontFamily: 'Outfit_700Bold',
    color: Colors.goldLight,
  },
  coinsLabel: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textMuted,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.whiteAlpha2,
  },
  statCardValue: {
    fontSize: 22,
    fontFamily: 'Outfit_700Bold',
    color: Colors.white,
  },
  statCardLabel: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
