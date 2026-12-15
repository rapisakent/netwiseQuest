import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GAME_STATE,
  claimDailyLoginReward,
  claimSeasonPassTier,
  computeBattleStars,
  emitGameEvent,
  evaluateAchievementsV2,
  getComboMultiplier,
  normalizeGameStateForToday,
  openChest,
  purchaseShopItem,
  subscribeGameEvent,
} from './gameState';
import { MODULES } from '../data/curriculum';
import { SHOP_ITEMS } from '../data/gamificationData';
import type { UserProfile, UserProgress } from '../types';

const mockUser: UserProfile = {
  id: 'u-1',
  email: 'student@dorsu.edu.ph',
  firstName: 'Britney',
  lastName: 'David',
  middleName: '',
  studentId: '2024-0001',
  program: 'BSIT',
  yearLevel: '3rd Year',
  cohort: 'BSIT-3A',
  role: 'student',
  leaderboardOptIn: true,
  languagePref: 'en',
  createdAt: '2026-01-01T00:00:00Z',
};

const mockProgress: UserProgress = {
  enrolledModules: ['mod-1'],
  completedLessons: ['l1-1'],
  watchedVideos: ['l1-1'],
  quizHistory: [],
  bestQuizScores: {
    q1: {
      quizId: 'q1',
      moduleId: 'mod-1',
      kind: 'lesson',
      score: 1,
      total: 1,
      percentage: 100,
      passed: true,
      takenAt: '2026-12-14T00:00:00Z',
    },
  },
  wiringScores: {},
  badges: ['network-newbie'],
};

test('daily login reward awards Day 1 XP/coins and blocks double-claim same day', () => {
  const fresh = normalizeGameStateForToday({ ...DEFAULT_GAME_STATE }, '2026-12-14');
  const first = claimDailyLoginReward(fresh, '2026-12-14');
  assert.ok(first);
  assert.equal(first.claimedDay, 1);
  assert.equal(first.nextState.bonusXp, 10);
  assert.equal(first.nextState.coins, 30);
  assert.equal(first.nextState.dailyReward.dayIndex, 2);

  const duplicate = claimDailyLoginReward(first.nextState, '2026-12-14');
  assert.equal(duplicate, null);
});

test('missing multiple days gently resets streak to 1 and offers free freeze on claim', () => {
  const prev = {
    ...DEFAULT_GAME_STATE,
    streak: 5,
    freezeCount: 0,
    lastActiveDate: '2026-12-10',
    dailyDate: '2026-12-10',
    dailyReward: { dayIndex: 5, lastClaimDate: '2026-12-10', missedOfferFreeze: false },
  };
  const rolled = normalizeGameStateForToday(prev, '2026-12-14');
  assert.equal(rolled.streak, 1);
  assert.equal(rolled.dailyReward.dayIndex, 1);
  assert.equal(rolled.dailyReward.missedOfferFreeze, true);

  const claimed = claimDailyLoginReward(rolled, '2026-12-14');
  assert.ok(claimed);
  assert.equal(claimed.nextState.freezeCount, 1);
});

test('chest opening grants deterministic rewards and decrements chest count', () => {
  const state = normalizeGameStateForToday({ ...DEFAULT_GAME_STATE }, '2026-12-14');
  const opened = openChest(state, 'common', () => 0.1);
  assert.ok(opened);
  assert.equal(opened.nextState.chests.common, 0);
  assert.equal(opened.nextState.chestsOpened, 1);
  assert.ok(opened.rewards.length >= 2);
  assert.ok(opened.nextState.coins > state.coins);
});

test('shop enforces rank gates and coins before purchasing cosmetics', () => {
  const rankGated = SHOP_ITEMS.find((i) => i.id === 'frame-fire')!;
  const lockedRes = purchaseShopItem({ ...DEFAULT_GAME_STATE, coins: 500 }, rankGated, 1);
  assert.equal(lockedRes.ok, false);

  const cyanFrame = SHOP_ITEMS.find((i) => i.id === 'frame-cyan')!;
  const okRes = purchaseShopItem({ ...DEFAULT_GAME_STATE, coins: 100 }, cyanFrame, 1);
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.nextState.coins, 55);
    assert.equal(okRes.nextState.equipped.frame, 'frame-cyan');
    assert.ok(okRes.nextState.inventory.includes('frame-cyan'));
  }
});

test('quiz battle combo multiplier and star scoring work accurately', () => {
  assert.equal(getComboMultiplier(0), 1);
  assert.equal(getComboMultiplier(3), 2);
  assert.equal(getComboMultiplier(5), 3);
  assert.equal(getComboMultiplier(8), 4);
  assert.equal(computeBattleStars(95, 3), 3);
  assert.equal(computeBattleStars(75, 1), 2);
  assert.equal(computeBattleStars(55, 1), 1);
  assert.equal(computeBattleStars(30, 0), 0);
});

test('achievements 2.0 auto-unlocks matching milestones and updates XP/coins', () => {
  const state = normalizeGameStateForToday({ ...DEFAULT_GAME_STATE }, '2026-12-14');
  const res = evaluateAchievementsV2(state, mockProgress, MODULES, mockUser, 350);
  assert.ok(res.newlyUnlockedIds.includes('ach-lesson-1'));
  assert.ok(res.newlyUnlockedIds.includes('ach-quiz-1'));
  assert.ok(res.newlyUnlockedIds.includes('ach-xp-300'));
  assert.ok(res.nextState.bonusXp > state.bonusXp);
  assert.ok(res.nextState.coins > state.coins);
});

test('season pass tier claims require matching XP and prevent double claim', () => {
  const state = normalizeGameStateForToday({ ...DEFAULT_GAME_STATE }, '2026-12-14');
  assert.equal(claimSeasonPassTier(state, 1, 50), null);
  const claimed = claimSeasonPassTier(state, 1, 150);
  assert.ok(claimed);
  assert.ok(claimed.seasonClaimedTiers.includes(1));
  assert.equal(claimSeasonPassTier(claimed, 1, 150), null);
});

test('game event bus emits and delivers payloads to subscribers', () => {
  let seen = '';
  const unsub = subscribeGameEvent((type, payload) => {
    seen = `${type}:${String(payload.quizId || '')}`;
  });
  emitGameEvent('quiz_completed', { quizId: 'q-test' });
  unsub();
  assert.equal(seen, 'quiz_completed:q-test');
});
