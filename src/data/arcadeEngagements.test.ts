import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSampleFallbackEntries,
  getHoursUntilManilaMidnight,
  getRankEmoji,
  PRACTICE_ARCADE_GAMES,
  SAMPLE_LEADERBOARD_PEERS,
} from './arcadeEngagements';

describe('arcade engagements helpers', () => {
  it('returns valid rank emojis for levels 1..10 and fallback', () => {
    assert.equal(getRankEmoji(1), '📦');
    assert.equal(getRankEmoji(10), '👑');
    assert.equal(getRankEmoji(999), '📦');
  });

  it('computes hours until Manila midnight within 1..24', () => {
    const hrs = getHoursUntilManilaMidnight();
    assert.ok(hrs >= 1 && hrs <= 24);
  });

  it('merges sample leaderboard peers when fewer than 3 backend entries exist', () => {
    const onlyOne = [
      {
        id: 'u1',
        displayName: 'Britney David',
        program: 'BSIT',
        yearLevel: '3rd Year',
        cohort: 'BSIT-3A',
        totalPoints: 120,
        scopedPoints: 120,
        rank: 1,
        xpRankTitle: 'Packet',
        xpRankLevel: 1,
        badgesCount: 1,
        badges: [],
        rankAchievement: 'Packet',
        modulesCompleted: 0,
        isCurrentUser: true,
      },
    ];
    const merged = buildSampleFallbackEntries('global', onlyOne);
    assert.equal(merged.length, 1 + SAMPLE_LEADERBOARD_PEERS.length);
    assert.equal(merged[0].isCurrentUser, true);
  });

  it('keeps existing entries untouched when 3 or more real entries exist', () => {
    const three = [1, 2, 3].map((n) => ({
      id: `u${n}`,
      displayName: `Student ${n}`,
      program: 'BSIT',
      yearLevel: '3rd Year',
      cohort: 'BSIT-3A',
      totalPoints: 400 - n * 50,
      scopedPoints: 400 - n * 50,
      rank: n,
      xpRankTitle: 'Cable Rookie',
      xpRankLevel: 2,
      badgesCount: 1,
      badges: [],
      rankAchievement: 'Cable Rookie',
      modulesCompleted: 0,
      isCurrentUser: n === 1,
    }));
    const merged = buildSampleFallbackEntries('weekly', three);
    assert.equal(merged.length, 3);
  });

  it('provides 3 valid practice arcade mini-games with correct option indices', () => {
    assert.equal(PRACTICE_ARCADE_GAMES.length, 3);
    for (const game of PRACTICE_ARCADE_GAMES) {
      assert.ok(game.xpReward > 0);
      assert.ok(game.correctIndex >= 0 && game.correctIndex < game.options.length);
    }
  });
});
