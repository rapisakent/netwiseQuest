import { MODULES, getXpRankInfo } from '../data/curriculum';
import { CMD_SCENARIOS } from '../data/cmdScenarios';
import { ALL_QUIZZES, MODULE_EXAMS, getQuizzesForModule } from '../data/quizzes';
import { WIRING_CHALLENGES } from '../data/wiringChallenges';
import type { Lesson, Module, QuizAttemptRecord, RankTierInfo, UserProfile, UserProgress } from '../types';

export function getQuizRecordPoints(q: QuizAttemptRecord): number {
  if (typeof q.pointsEarned === 'number') return q.pointsEarned;
  if (q.kind === 'cmd_scenario') return (q.score || 0) * 20;
  if (q.kind === 'scenario') return (q.score || 0) * 15;
  if (q.kind === 'lesson' || q.kind === 'review') {
    const mult = q.level === 'hard' ? 30 : q.level === 'medium' ? 20 : 10;
    return (q.score || 0) * mult;
  }
  return (q.score || 0) * 10;
}

export function computeTotalPoints(progress: UserProgress): number {
  const lessonPts = progress.completedLessons.length * 25;
  const videoPts = progress.watchedVideos.length * 15;
  const quizPts = Object.values(progress.bestQuizScores || {}).reduce(
    (sum, q) => sum + getQuizRecordPoints(q),
    0
  );
  const wiringPts = Object.values(progress.wiringScores || {}).reduce(
    (sum, w) => sum + w.score,
    0
  );
  const cmdPts = Object.values(progress.cmdScores || {}).reduce((sum, c) => sum + c.score, 0);
  const bonusPts = progress.bonusPoints || 0;
  return lessonPts + videoPts + quizPts + wiringPts + cmdPts + bonusPts;
}

export function getUserRankState(progress: UserProgress): {
  totalPoints: number;
  rank: RankTierInfo;
  progressPercent: number;
} {
  const totalPoints = computeTotalPoints(progress);
  const rank = getXpRankInfo(totalPoints);
  if (rank.nextPoints === null) {
    return { totalPoints, rank, progressPercent: 100 };
  }
  const span = Math.max(1, rank.nextPoints - rank.minPoints);
  const earnedInTier = Math.max(0, totalPoints - rank.minPoints);
  const progressPercent = Math.min(100, Math.round((earnedInTier / span) * 100));
  return { totalPoints, rank, progressPercent };
}

export function getManilaTodayString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function getDailyGoalCount(progress: UserProgress): number {
  const today = getManilaTodayString();
  if (progress.dailyGoalDate !== today) return 0;
  return progress.dailyGoalCount || 0;
}

export function getModuleCompletionPercent(module: Module, progress: UserProgress): number {
  if (module.lessons.length === 0) return 0;
  const doneLessons = module.lessons.filter((l) =>
    progress.completedLessons.includes(l.id)
  ).length;
  const modQuizzes = getQuizzesForModule(module.id);
  const doneQuizzes = modQuizzes.filter((q) => progress.bestQuizScores[q.id]?.passed).length;
  const examDone = progress.bestQuizScores[`exam-${module.id}`]?.passed ? 1 : 0;
  const totalUnits = module.lessons.length + modQuizzes.length + 1;
  const completedUnits = doneLessons + doneQuizzes + examDone;
  return Math.min(100, Math.round((completedUnits / totalUnits) * 100));
}

export function getLessonProgressPercent(lesson: Lesson, progress: UserProgress): number {
  if (progress.completedLessons.includes(lesson.id)) return 100;
  const ver = progress.lessonVerification?.[lesson.id];
  if (!ver) return 0;
  let score = 20;
  if (ver.videoWatched || progress.watchedVideos.includes(lesson.id)) score += 30;
  if (ver.interactiveDone) score += 25;
  if (ver.recapDone) score += 25;
  return Math.min(95, score);
}

export function getActiveContinueLesson(
  modules: Module[],
  progress: UserProgress
): { module: Module; lesson: Lesson; percent: number } {
  for (const mod of modules) {
    for (const les of mod.lessons) {
      if (!progress.completedLessons.includes(les.id)) {
        return {
          module: mod,
          lesson: les,
          percent: getLessonProgressPercent(les, progress),
        };
      }
    }
  }
  const lastMod = modules[modules.length - 1] || MODULES[0];
  const lastLes = lastMod.lessons[lastMod.lessons.length - 1];
  return { module: lastMod, lesson: lastLes, percent: 100 };
}

export function isModuleUnlocked(
  moduleOrder: number,
  modules: Module[],
  progress: UserProgress,
  user: UserProfile
): boolean {
  if (user.openAccessMode || user.role === 'admin' || moduleOrder <= 1) return true;
  const prevMod = modules.find((m) => m.order === moduleOrder - 1);
  if (!prevMod) return true;
  return Boolean(progress.bestQuizScores[`exam-${prevMod.id}`]?.passed);
}

export function isLessonQuizUnlocked(
  lessonId: string | undefined,
  moduleId: string,
  kind: 'lesson' | 'review',
  modules: Module[],
  progress: UserProgress,
  user: UserProfile
): { unlocked: boolean; reason?: string } {
  if (user.openAccessMode || user.role === 'admin') {
    return { unlocked: true };
  }
  const mod = modules.find((m) => m.id === moduleId);
  if (!mod) return { unlocked: true };
  if (!isModuleUnlocked(mod.order, modules, progress, user)) {
    return {
      unlocked: false,
      reason: `Pass Module ${mod.order - 1} Exam to unlock Module ${mod.order}.`,
    };
  }
  if (kind === 'lesson' && lessonId) {
    const done =
      progress.completedLessons.includes(lessonId) ||
      Boolean(progress.lessonVerification?.[lessonId]?.recapDone);
    if (!done) {
      return {
        unlocked: false,
        reason: 'Finish this lesson recap first to unlock its lesson quiz.',
      };
    }
    return { unlocked: true };
  }
  const lastLesson = mod.lessons[mod.lessons.length - 1];
  if (lastLesson && !progress.completedLessons.includes(lastLesson.id)) {
    return {
      unlocked: false,
      reason: `Complete Lesson ${lastLesson.code} to unlock Module ${mod.order} Review Quizzes.`,
    };
  }
  return { unlocked: true };
}

export function isModuleExamUnlocked(
  moduleId: string,
  modules: Module[],
  progress: UserProgress,
  user: UserProfile
): { unlocked: boolean; doneCount: number; neededCount: number } {
  const modQuizzes = getQuizzesForModule(moduleId);
  const doneCount = modQuizzes.filter((q) => progress.bestQuizScores[q.id]?.passed).length;
  const neededCount = Math.ceil(modQuizzes.length * 0.8);
  if (user.openAccessMode || user.role === 'admin') {
    return { unlocked: true, doneCount, neededCount };
  }
  const mod = modules.find((m) => m.id === moduleId);
  const modUnlocked = mod ? isModuleUnlocked(mod.order, modules, progress, user) : true;
  return {
    unlocked: modUnlocked && doneCount >= neededCount,
    doneCount,
    neededCount,
  };
}

export interface SearchHit {
  type: 'lesson' | 'quiz' | 'simulation' | 'exam';
  id: string;
  title: string;
  subtitle: string;
  moduleId: string;
}

export function searchPlatformContent(query: string, modules: Module[] = MODULES): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const m of modules) {
    for (const l of m.lessons) {
      if (`${l.code} ${l.title} ${l.goal}`.toLowerCase().includes(q)) {
        hits.push({
          type: 'lesson',
          id: l.id,
          title: `${l.code} ${l.title}`,
          subtitle: `Module ${m.order}: ${m.title}`,
          moduleId: m.id,
        });
      }
    }
  }

  for (const lab of WIRING_CHALLENGES) {
    if (`${lab.title} ${lab.description} ${lab.locationLabel}`.toLowerCase().includes(q)) {
      hits.push({
        type: 'simulation',
        id: lab.id,
        title: lab.title,
        subtitle: `2D Simulation · ${lab.points} XP`,
        moduleId: lab.moduleId,
      });
    }
  }

  for (const sc of CMD_SCENARIOS) {
    if (`cmd #${sc.scenarioNumber} ${sc.prompt} ${sc.expectedCommand}`.toLowerCase().includes(q)) {
      hits.push({
        type: 'simulation',
        id: `cmd-mod-${sc.cmdModuleOrder}`,
        title: `CMD #${sc.scenarioNumber}: ${sc.expectedCommand}`,
        subtitle: `CMD Module ${sc.cmdModuleOrder} · ${sc.points} XP`,
        moduleId: 'mod-7',
      });
    }
  }

  for (const ex of MODULE_EXAMS) {
    if (ex.title.toLowerCase().includes(q)) {
      hits.push({
        type: 'exam',
        id: ex.id,
        title: ex.title,
        subtitle: `Module Exam · ${ex.questionCount} questions`,
        moduleId: ex.moduleId,
      });
    }
  }

  for (const quiz of ALL_QUIZZES) {
    if (`${quiz.numberLabel} ${quiz.title} ${quiz.prompt}`.toLowerCase().includes(q)) {
      hits.push({
        type: 'quiz',
        id: quiz.id,
        title: `${quiz.numberLabel} ${quiz.title}`,
        subtitle: `${quiz.level.toUpperCase()} · ${quiz.points} XP`,
        moduleId: quiz.moduleId,
      });
      if (hits.length >= 16) break;
    }
  }

  return hits.slice(0, 16);
}
