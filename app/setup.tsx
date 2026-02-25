import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useGame } from '@/contexts/GameContext';
import { GameMode, AIDifficulty, GameSettings } from '@/constants/board';

export default function SetupScreen() {
  const insets = useSafeAreaInsets();
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const { startGame } = useGame();

  const isAI = mode === 'ai';
  const [playerCount, setPlayerCount] = useState(isAI ? 2 : 2);
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');
  const [safeZones, setSafeZones] = useState(true);
  const [killBonus, setKillBonus] = useState(true);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const handleStart = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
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
    <LinearGradient
      colors={[Colors.bg1, Colors.bg2, Colors.bg3]}
      style={styles.container}
    >
      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="x" size={22} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {isAI ? 'Play vs AI' : 'Local Multiplayer'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Players</Text>
          <View style={styles.optionRow}>
            {[2, 3, 4].map(count => (
              <Pressable
                key={count}
                onPress={() => {
                  setPlayerCount(count);
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                }}
                style={[styles.optionBtn, playerCount === count && styles.optionBtnActive]}
              >
                <Text style={[styles.optionText, playerCount === count && styles.optionTextActive]}>
                  {count}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {isAI && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Difficulty</Text>
            <View style={styles.optionRow}>
              {(['easy', 'medium', 'hard'] as AIDifficulty[]).map(d => (
                <Pressable
                  key={d}
                  onPress={() => {
                    setDifficulty(d);
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                  }}
                  style={[styles.difficultyBtn, difficulty === d && styles.difficultyBtnActive]}
                >
                  <MaterialCommunityIcons
                    name={d === 'easy' ? 'emoticon-happy' : d === 'medium' ? 'emoticon-neutral' : 'emoticon-devil'}
                    size={22}
                    color={difficulty === d ? Colors.gold : Colors.textMuted}
                  />
                  <Text style={[styles.difficultyText, difficulty === d && styles.difficultyTextActive]}>
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rules</Text>

          <Pressable
            onPress={() => {
              setSafeZones(!safeZones);
              if (Platform.OS !== 'web') Haptics.selectionAsync();
            }}
            style={styles.toggleRow}
          >
            <View style={styles.toggleInfo}>
              <MaterialCommunityIcons name="shield-star" size={20} color={Colors.gold} />
              <View>
                <Text style={styles.toggleTitle}>Safe Zones</Text>
                <Text style={styles.toggleDesc}>Tokens can't be killed on safe spots</Text>
              </View>
            </View>
            <View style={[styles.toggle, safeZones && styles.toggleActive]}>
              <View style={[styles.toggleKnob, safeZones && styles.toggleKnobActive]} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => {
              setKillBonus(!killBonus);
              if (Platform.OS !== 'web') Haptics.selectionAsync();
            }}
            style={styles.toggleRow}
          >
            <View style={styles.toggleInfo}>
              <MaterialCommunityIcons name="sword-cross" size={20} color={Colors.player.redLight} />
              <View>
                <Text style={styles.toggleTitle}>Kill Bonus</Text>
                <Text style={styles.toggleDesc}>Extra turn when you capture a token</Text>
              </View>
            </View>
            <View style={[styles.toggle, killBonus && styles.toggleActive]}>
              <View style={[styles.toggleKnob, killBonus && styles.toggleKnobActive]} />
            </View>
          </Pressable>
        </View>

        <View style={styles.playerPreview}>
          <Text style={styles.previewLabel}>Playing as</Text>
          <View style={styles.previewColors}>
            {['red', 'green', 'yellow', 'blue'].slice(0, playerCount).map((c, i) => (
              <View key={c} style={styles.previewItem}>
                <View style={[styles.previewDot, {
                  backgroundColor: c === 'red' ? Colors.player.red
                    : c === 'green' ? Colors.player.green
                    : c === 'yellow' ? Colors.player.yellow
                    : Colors.player.blue,
                }]} />
                <Text style={styles.previewText}>
                  {isAI ? (i === 0 ? 'You' : `Bot ${i}`) : `P${i + 1}`}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 16) }]}>
        <Pressable
          onPress={handleStart}
          style={({ pressed }) => [styles.startBtn, pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] }]}
        >
          <LinearGradient
            colors={[Colors.gold, Colors.goldDark]}
            style={styles.startGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="dice-multiple" size={22} color={Colors.bg1} />
            <Text style={styles.startText}>Start Game</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </LinearGradient>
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
    backgroundColor: 'rgba(255,255,255,0.15)',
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
    paddingTop: 12,
    gap: 28,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'Outfit_600SemiBold',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  optionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  optionBtnActive: {
    borderColor: Colors.gold,
    backgroundColor: 'rgba(255,215,0,0.15)',
  },
  optionText: {
    fontSize: 20,
    fontFamily: 'Outfit_700Bold',
    color: Colors.textMuted,
  },
  optionTextActive: {
    color: Colors.gold,
  },
  difficultyBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  difficultyBtnActive: {
    borderColor: Colors.gold,
    backgroundColor: 'rgba(255,215,0,0.15)',
  },
  difficultyText: {
    fontSize: 13,
    fontFamily: 'Outfit_500Medium',
    color: Colors.textMuted,
  },
  difficultyTextActive: {
    color: Colors.gold,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
  },
  toggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  toggleTitle: {
    fontSize: 15,
    fontFamily: 'Outfit_500Medium',
    color: Colors.white,
  },
  toggleDesc: {
    fontSize: 12,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textMuted,
    marginTop: 1,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.20)',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleActive: {
    backgroundColor: Colors.gold,
  },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  toggleKnobActive: {
    alignSelf: 'flex-end',
    backgroundColor: '#1B0048',
  },
  playerPreview: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  previewLabel: {
    fontSize: 12,
    fontFamily: 'Outfit_500Medium',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  previewColors: {
    flexDirection: 'row',
    gap: 20,
  },
  previewItem: {
    alignItems: 'center',
    gap: 6,
  },
  previewDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  previewText: {
    fontSize: 11,
    fontFamily: 'Outfit_400Regular',
    color: Colors.textSecondary,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  startBtn: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  startGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  startText: {
    fontSize: 18,
    fontFamily: 'Outfit_700Bold',
    color: Colors.bg1,
  },
});
