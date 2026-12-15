import type { ModuleExamMeta, QuizItem } from '../types';
import { MOD_1_QUIZZES } from './quizzesMod1';
import { MOD_2_QUIZZES } from './quizzesMod2';
import { MOD_3_QUIZZES } from './quizzesMod3';
import { MOD_4_QUIZZES } from './quizzesMod4';
import { MOD_5_QUIZZES } from './quizzesMod5';
import { MOD_6_QUIZZES } from './quizzesMod6';
import {
  EXTRA_MODULE_EXAMS,
  MOD_7_EXAM_EXTRA,
  MOD_7_QUIZZES,
  MOD_8_EXAM_EXTRA,
  MOD_8_QUIZZES,
} from './quizzesMod7and8';

export const ALL_QUIZZES: QuizItem[] = [
  ...MOD_1_QUIZZES,
  ...MOD_2_QUIZZES,
  ...MOD_3_QUIZZES,
  ...MOD_4_QUIZZES,
  ...MOD_5_QUIZZES,
  ...MOD_6_QUIZZES,
  ...MOD_7_QUIZZES,
  ...MOD_8_QUIZZES,
];

export const MODULE_EXAMS: ModuleExamMeta[] = [
  {
    id: 'exam-mod-1',
    moduleId: 'mod-1',
    title: 'Module 1 Exam: Basic Networking Concepts',
    questionCount: 100,
    passingPercent: 75,
  },
  {
    id: 'exam-mod-2',
    moduleId: 'mod-2',
    title: 'Module 2 Exam: Types of Networks',
    questionCount: 100,
    passingPercent: 75,
  },
  {
    id: 'exam-mod-3',
    moduleId: 'mod-3',
    title: 'Module 3 Exam: Network Devices & Cabling',
    questionCount: 100,
    passingPercent: 75,
  },
  {
    id: 'exam-mod-4',
    moduleId: 'mod-4',
    title: 'Module 4 Exam: Internet Connectivity',
    questionCount: 100,
    passingPercent: 75,
  },
  {
    id: 'exam-mod-5',
    moduleId: 'mod-5',
    title: 'Module 5 Exam: Data Communication',
    questionCount: 100,
    passingPercent: 75,
  },
  {
    id: 'exam-mod-6',
    moduleId: 'mod-6',
    title: 'Module 6 Exam: Digital Safety',
    questionCount: 100,
    passingPercent: 75,
  },
  ...EXTRA_MODULE_EXAMS,
];

export function getQuizzesForLesson(lessonId: string): QuizItem[] {
  return ALL_QUIZZES.filter((q) => q.kind === 'lesson' && q.lessonId === lessonId);
}

export function getReviewQuizzesForModule(moduleId: string): QuizItem[] {
  return ALL_QUIZZES.filter((q) => q.kind === 'review' && q.moduleId === moduleId);
}

export function getQuizzesForModule(moduleId: string): QuizItem[] {
  return ALL_QUIZZES.filter((q) => q.moduleId === moduleId);
}

/**
 * Returns the complete 100-item Module Exam bank for any module (Modules 1–8),
 * combining all lesson and review items for that module (and dedicated exam extras for Mod 7 & 8).
 */
export function getExamQuestions(moduleId: string): QuizItem[] {
  const modItems = ALL_QUIZZES.filter((q) => q.moduleId === moduleId);
  const lessonItems = modItems.filter((q) => q.kind === 'lesson');
  const reviewItems = modItems.filter((q) => q.kind === 'review');
  const combined = [...lessonItems, ...reviewItems];
  if (moduleId === 'mod-7') {
    return [...combined, ...MOD_7_EXAM_EXTRA].slice(0, 100);
  }
  if (moduleId === 'mod-8') {
    return [...combined, ...MOD_8_EXAM_EXTRA].slice(0, 100);
  }
  return combined;
}
