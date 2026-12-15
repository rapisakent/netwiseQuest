import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MODULES } from '../data/curriculum';
import type { UserProfile, UserProgress } from '../types';
import {
  computeTotalPoints,
  getActiveContinueLesson,
  getLessonProgressPercent,
  getQuizRecordPoints,
  getUserRankState,
  isLessonQuizUnlocked,
  isModuleExamUnlocked,
  isModuleUnlocked,
  searchPlatformContent,
} from './progression';

function makeProgress(overrides: Partial<UserProgress> = {}): UserProgress {
  return {
    enrolledModules: ['mod-1'],
    completedLessons: [],
    watchedVideos: [],
    lessonVerification: {},
    quizHistory: [],
    bestQuizScores: {},
    wiringScores: {},
    cmdScores: {},
    badges: [],
    streakDays: 0,
    dailyGoalCount: 0,
    bonusPoints: 0,
    ...overrides,
  };
}

function makeStudent(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'stu-1',
    email: 'test.student@dorsu.edu.ph',
    firstName: 'Test',
    middleName: 'A.',
    lastName: 'Student',
    studentId: '2026-0001',
    program: 'BSIT',
    yearLevel: '2nd Year',
    cohort: 'BSIT-2A',
    role: 'student',
    approvalStatus: 'approved',
    leaderboardOptIn: true,
    openAccessMode: false,
    languagePref: 'en',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('progression XP and rank computation', () => {
  it('computes points across lessons, videos, quizzes, wiring, cmd, and bonus', () => {
    const progress = makeProgress({
      completedLessons: ['l-1', 'l-2'],
      watchedVideos: ['l-1'],
      bestQuizScores: {
        q1: {
          quizId: 'q1',
          moduleId: 'mod-1',
          score: 8,
          total: 10,
          percentage: 80,
          passed: true,
          kind: 'lesson',
          level: 'medium',
          takenAt: '2026-01-01T00:00:00.000Z',
        },
        q2: {
          quizId: 'q2',
          moduleId: 'mod-1',
          score: 5,
          total: 5,
          percentage: 100,
          passed: true,
          pointsEarned: 125,
          kind: 'review',
          takenAt: '2026-01-01T00:00:00.000Z',
        },
      },
      wiringScores: {
        w1: {
          challengeId: 'w1',
          score: 150,
          attempts: 1,
          timeSpent: 45,
          completedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      cmdScores: {
        c1: {
          challengeId: 'c1',
          score: 100,
          commandsCount: 3,
          completedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      bonusPoints: 50,
    });

    assert.equal(getQuizRecordPoints(progress.bestQuizScores.q1), 160);
    assert.equal(getQuizRecordPoints(progress.bestQuizScores.q2), 125);
    assert.equal(computeTotalPoints(progress), 50 + 15 + 160 + 125 + 150 + 100 + 50);
  });

  it('caps rank progressPercent between 0 and 100', () => {
    const state = getUserRankState(makeProgress({ bonusPoints: 100 }));
    assert.equal(state.totalPoints, 100);
    assert.ok(state.progressPercent >= 0 && state.progressPercent <= 100);
    assert.ok(state.rank.title.length > 0);
  });
});

describe('lesson and module unlocking rules', () => {
  it('unlocks module 1 for students and locks module 2 until module 1 exam passes', () => {
    const student = makeStudent();
    const progress = makeProgress();
    assert.equal(isModuleUnlocked(1, MODULES, progress, student), true);
    assert.equal(isModuleUnlocked(2, MODULES, progress, student), false);

    const passedMod1 = makeProgress({
      bestQuizScores: {
        'exam-mod-1': {
          quizId: 'exam-mod-1',
          moduleId: 'mod-1',
          score: 18,
          total: 20,
          percentage: 90,
          passed: true,
          kind: 'exam',
          takenAt: '2026-01-01T00:00:00.000Z',
        },
      },
    });
    assert.equal(isModuleUnlocked(2, MODULES, passedMod1, student), true);
  });

  it('requires recap verification before unlocking a lesson quiz unless openAccessMode is on', () => {
    const firstMod = MODULES[0];
    const firstLesson = firstMod.lessons[0];
    const student = makeStudent();

    const locked = isLessonQuizUnlocked(firstLesson.id, firstMod.id, 'lesson', MODULES, makeProgress(), student);
    assert.equal(locked.unlocked, false);

    const recapped = makeProgress({
      lessonVerification: {
        [firstLesson.id]: {
          videoWatched: false,
          interactiveDone: false,
          recapDone: true,
          quizPassed: false,
        },
      },
    });
    const unlocked = isLessonQuizUnlocked(firstLesson.id, firstMod.id, 'lesson', MODULES, recapped, student);
    assert.equal(unlocked.unlocked, true);

    const openStudent = makeStudent({ openAccessMode: true });
    assert.equal(
      isLessonQuizUnlocked(firstLesson.id, firstMod.id, 'lesson', MODULES, makeProgress(), openStudent).unlocked,
      true
    );
  });

  it('tracks lesson progress percent and active continue lesson', () => {
    const firstLesson = MODULES[0].lessons[0];
    assert.equal(getLessonProgressPercent(firstLesson, makeProgress()), 0);
    const inProgress = makeProgress({
      lessonVerification: {
        [firstLesson.id]: {
          videoWatched: true,
          interactiveDone: true,
          quizPassed: false,
        },
      },
    });
    assert.equal(getLessonProgressPercent(firstLesson, inProgress), 75);

    const completed = makeProgress({ completedLessons: [firstLesson.id] });
    assert.equal(getLessonProgressPercent(firstLesson, completed), 100);

    const next = getActiveContinueLesson(MODULES, completed);
    assert.notEqual(next.lesson.id, firstLesson.id);
  });

  it('unlocks module exam for admins regardless of quiz count', () => {
    const adminUser = makeStudent({ role: 'admin' });
    const status = isModuleExamUnlocked(MODULES[0].id, MODULES, makeProgress(), adminUser);
    assert.equal(status.unlocked, true);
    assert.ok(status.neededCount > 0);
  });
});

describe('platform content search', () => {
  it('returns empty list for blank query and matches lessons/simulations cleanly', () => {
    assert.deepEqual(searchPlatformContent('   '), []);
    const hits = searchPlatformContent('packet');
    assert.ok(hits.length > 0);
    assert.ok(hits.length <= 16);
  });
});
