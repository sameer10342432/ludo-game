import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = '@dice_royale_profile';
const STATS_KEY = '@dice_royale_stats';

export interface PlayerProfile {
  name: string;
  avatar: number;
  level: number;
  xp: number;
  coins: number;
  boardTheme: string;
}

export interface GameStats {
  gamesPlayed: number;
  gamesWon: number;
  tokensKilled: number;
  tokensFinished: number;
  totalDiceRolls: number;
  sixesRolled: number;
  winStreak: number;
  bestWinStreak: number;
}

const DEFAULT_PROFILE: PlayerProfile = {
  name: 'Player',
  avatar: 0,
  level: 1,
  xp: 0,
  coins: 500,
  boardTheme: 'classic',
};

const DEFAULT_STATS: GameStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  tokensKilled: 0,
  tokensFinished: 0,
  totalDiceRolls: 0,
  sixesRolled: 0,
  winStreak: 0,
  bestWinStreak: 0,
};

export async function getProfile(): Promise<PlayerProfile> {
  try {
    const data = await AsyncStorage.getItem(PROFILE_KEY);
    if (data) return { ...DEFAULT_PROFILE, ...JSON.parse(data) };
    return DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile: PlayerProfile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export async function getStats(): Promise<GameStats> {
  try {
    const data = await AsyncStorage.getItem(STATS_KEY);
    if (data) return { ...DEFAULT_STATS, ...JSON.parse(data) };
    return DEFAULT_STATS;
  } catch {
    return DEFAULT_STATS;
  }
}

export async function saveStats(stats: GameStats): Promise<void> {
  await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export async function addXP(amount: number): Promise<PlayerProfile> {
  const profile = await getProfile();
  profile.xp += amount;
  const xpForNextLevel = profile.level * 100;
  while (profile.xp >= xpForNextLevel) {
    profile.xp -= xpForNextLevel;
    profile.level += 1;
    profile.coins += 50;
  }
  await saveProfile(profile);
  return profile;
}
