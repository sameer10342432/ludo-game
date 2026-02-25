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
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { getProfile, getStats, saveProfile, PlayerProfile, GameStats } from '@/lib/storage';

const RANK_TIERS = [
  { name: 'Beginner', minLevel: 1, emoji: '🛡️', color: '#95A5A6' },
  { name: 'Silver', minLevel: 5, emoji: '⚔️', color: '#BDC3C7' },
  { name: 'Gold', minLevel: 10, emoji: '🥇', color: '#F1C40F' },
  { name: 'Platinum', minLevel: 20, emoji: '💎', color: '#1ABC9C' },
  { name: 'Diamond', minLevel: 35, emoji: '👑', color: '#3498DB' },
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
          <Text style={styles.backText}>←</Text>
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
            <Text style={styles.avatarEmoji}>👤</Text>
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
                <Text style={styles.saveText}>✓</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => setEditingName(true)} style={styles.nameRow}>
              <Text style={styles.profileName}>{profile.name}</Text>
              <Text style={styles.editEmoji}>✏️</Text>
            </Pressable>
          )}

          <View style={styles.rankBadge}>
            <Text style={styles.rankEmoji}>{rank.emoji}</Text>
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
          <Text style={styles.coinsEmoji}>🪙</Text>
          <View>
            <Text style={styles.coinsValue}>{profile.coins}</Text>
            <Text style={styles.coinsLabel}>Coins</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Statistics</Text>

        <View style={styles.statsGrid}>
          <StatCard label="Games Played" value={stats.gamesPlayed.toString()} emoji="🎮" />
          <StatCard label="Games Won" value={stats.gamesWon.toString()} emoji="🏆" />
          <StatCard label="Win Rate" value={stats.gamesPlayed > 0 ? `${Math.round((stats.gamesWon / stats.gamesPlayed) * 100)}%` : '0%'} emoji="📈" />
          <StatCard label="Best Streak" value={stats.bestWinStreak.toString()} emoji="🔥" />
          <StatCard label="Tokens Captured" value={stats.tokensKilled.toString()} emoji="⚔️" />
          <StatCard label="Tokens Home" value={stats.tokensFinished.toString()} emoji="🏠" />
          <StatCard label="Dice Rolled" value={stats.totalDiceRolls.toString()} emoji="🎲" />
          <StatCard label="Sixes Rolled" value={stats.sixesRolled.toString()} emoji="6️⃣" />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function StatCard({ label, value, emoji }: { label: string; value: string; emoji: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statCardEmoji}>{emoji}</Text>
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
  backText: { fontSize: 22, color: '#FFF', fontFamily: 'Outfit_600SemiBold' },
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
  avatarEmoji: { fontSize: 38 },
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
  editEmoji: { fontSize: 14 },
  saveNameBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { fontSize: 18, color: Colors.gold, fontFamily: 'Outfit_700Bold' },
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
  rankEmoji: { fontSize: 18 },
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
  coinsEmoji: { fontSize: 26 },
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
  statCardEmoji: { fontSize: 22 },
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
