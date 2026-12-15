export type RankFrameKind = 'gold' | 'silver' | 'bronze' | 'elite';

/**
 * Maps a 1-based leaderboard rank to the active NetWise Rank Frame tier.
 * - Rank 1: Gold
 * - Rank 2: Silver
 * - Rank 3: Bronze
 * - Ranks 4–10: Elite
 * - Ranks 11+ or unranked: null (no rank frame)
 */
export function getRankFrameTier(leaderboardRank?: number | null): RankFrameKind | null {
  if (typeof leaderboardRank !== 'number' || !Number.isInteger(leaderboardRank) || leaderboardRank < 1) {
    return null;
  }
  if (leaderboardRank === 1) return 'gold';
  if (leaderboardRank === 2) return 'silver';
  if (leaderboardRank === 3) return 'bronze';
  if (leaderboardRank <= 10) return 'elite';
  return null;
}

export function getRankFramePlate(kind: RankFrameKind): string {
  switch (kind) {
    case 'gold':
      return '1ST';
    case 'silver':
      return '2ND';
    case 'bronze':
      return '3RD';
    case 'elite':
      return 'TOP 10';
  }
}

export function getRankFrameDefaultSize(kind: RankFrameKind): number {
  switch (kind) {
    case 'gold':
      return 190;
    case 'silver':
      return 150;
    case 'bronze':
      return 118;
    case 'elite':
      return 96;
  }
}

export function getAvatarInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
