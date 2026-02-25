import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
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
      { borderColor: c.main },
      isActive && styles.activeContainer,
    ]}>
      <View style={[styles.avatar, { backgroundColor: c.main }]}>
        {player.isAI
          ? <MaterialCommunityIcons name="robot" size={14} color="#FFF" />
          : <Ionicons name="person" size={14} color="#FFF" />
        }
        {isActive && <View style={[styles.activeBadge, { backgroundColor: c.light }]} />}
      </View>

      <View style={styles.info}>
        <Text style={[styles.name, isActive && styles.activeName]} numberOfLines={1}>
          {player.name}
        </Text>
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
                      : 'rgba(255,255,255,0.15)',
                    borderColor: status === 'home' ? 'rgba(255,255,255,0.2)' : 'transparent',
                  },
                ]}
              />
            );
          })}
        </View>
      </View>

      {finishedCount > 0 && (
        <View style={styles.finishedBadge}>
          <MaterialCommunityIcons name="crown" size={11} color={Colors.gold} />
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
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
    gap: 8,
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  activeContainer: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 12,
    fontFamily: 'Outfit_600SemiBold',
    color: 'rgba(255,255,255,0.70)',
  },
  activeName: {
    color: '#FFFFFF',
  },
  tokenRow: {
    flexDirection: 'row',
    gap: 3,
  },
  miniToken: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
  },
  finishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  finishedText: {
    fontSize: 12,
    fontFamily: 'Outfit_700Bold',
    color: Colors.gold,
  },
});
