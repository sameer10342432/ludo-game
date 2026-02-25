import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';
import { PlayerData, PLAYER_COLOR_VALUES, TOKENS_PER_PLAYER } from '@/constants/board';

interface PlayerPanelProps {
  player: PlayerData;
  isActive: boolean;
  compact?: boolean;
}

export default function PlayerPanel({ player, isActive, compact }: PlayerPanelProps) {
  const c = PLAYER_COLOR_VALUES[player.color];
  const homeCount = player.tokens.filter(t => t.state === 'home').length;
  const activeCount = player.tokens.filter(t => t.state === 'active').length;
  const finishedCount = player.finishedTokens;

  const initial = player.name.charAt(0).toUpperCase();

  return (
    <View style={[styles.container, { borderColor: isActive ? c.main : 'rgba(255,255,255,0.15)' }, isActive && styles.activeContainer]}>
      <View style={[styles.avatar, { backgroundColor: c.main }]}>
        <Text style={styles.avatarText}>{initial}</Text>
        {isActive && <View style={[styles.activeDot, { backgroundColor: '#4CD97B' }]} />}
      </View>

      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, isActive && styles.activeName]} numberOfLines={1}>
            {player.name}
          </Text>
          {player.isAI && <Text style={styles.aiTag}>AI</Text>}
        </View>
        <View style={styles.tokenRow}>
          {Array.from({ length: TOKENS_PER_PLAYER }).map((_, i) => {
            let status: 'home' | 'active' | 'finished' = 'home';
            if (i < finishedCount) status = 'finished';
            else if (i < finishedCount + activeCount) status = 'active';
            return (
              <View
                key={i}
                style={[
                  styles.miniToken,
                  {
                    backgroundColor:
                      status === 'finished' ? Colors.gold
                      : status === 'active' ? c.main
                      : 'rgba(255,255,255,0.18)',
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      {finishedCount > 0 && (
        <View style={styles.finishedBadge}>
          <Text style={styles.crownEmoji}>👑</Text>
          <Text style={styles.finishedText}>{finishedCount}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8,
    borderRadius: 14, borderWidth: 1.5, gap: 8, flex: 1, backgroundColor: 'rgba(0,0,0,0.25)',
  },
  activeContainer: { backgroundColor: 'rgba(255,255,255,0.12)' },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', position: 'relative',
  },
  avatarText: { fontSize: 15, fontFamily: 'Outfit_700Bold', color: '#FFF' },
  activeDot: {
    position: 'absolute', bottom: -1, right: -1,
    width: 9, height: 9, borderRadius: 5, borderWidth: 1.5, borderColor: '#FFF',
  },
  info: { flex: 1, gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  name: { fontSize: 13, fontFamily: 'Outfit_600SemiBold', color: 'rgba(255,255,255,0.70)' },
  activeName: { color: '#FFFFFF' },
  aiTag: {
    fontSize: 9, fontFamily: 'Outfit_600SemiBold', color: '#FFD700',
    backgroundColor: 'rgba(255,215,0,0.15)', paddingHorizontal: 4, paddingVertical: 1, borderRadius: 4,
  },
  tokenRow: { flexDirection: 'row', gap: 3 },
  miniToken: { width: 9, height: 9, borderRadius: 5 },
  finishedBadge: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  crownEmoji: { fontSize: 12 },
  finishedText: { fontSize: 12, fontFamily: 'Outfit_700Bold', color: Colors.gold },
});
