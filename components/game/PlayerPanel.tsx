import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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

  return (
    <View style={[
      styles.container,
      { borderColor: isActive ? c.main : 'transparent' },
      isActive && { backgroundColor: `${c.main}15` },
    ]}>
      <View style={[styles.colorDot, { backgroundColor: c.main }]}>
        {isActive && (
          <View style={[styles.activePulse, { borderColor: c.light }]} />
        )}
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, isActive && { color: Colors.white }]} numberOfLines={1}>
          {player.name}
          {player.isAI && (
            <Text style={styles.aiTag}> AI</Text>
          )}
        </Text>
        {!compact && (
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
                      backgroundColor: status === 'finished' ? Colors.gold
                        : status === 'active' ? c.main
                        : `${c.main}40`,
                    },
                  ]}
                />
              );
            })}
          </View>
        )}
      </View>
      {finishedCount > 0 && (
        <View style={styles.finishedBadge}>
          <MaterialCommunityIcons name="crown" size={12} color={Colors.gold} />
          <Text style={styles.finishedText}>{finishedCount}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    gap: 8,
    minWidth: 100,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  activePulse: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 10,
    borderWidth: 2,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  aiTag: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '400',
  },
  tokenRow: {
    flexDirection: 'row',
    gap: 4,
  },
  miniToken: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  finishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  finishedText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gold,
  },
});
