import type { BadgeDefinition, Module, RankTierInfo } from '../types';
import { MODULE_1, MODULE_2, MODULE_3 } from './modulesPart1';
import { MODULE_4, MODULE_5, MODULE_6 } from './modulesPart2';
import { MODULE_7, MODULE_8 } from './module7and8';

export const MODULES: Module[] = [
  MODULE_1,
  MODULE_2,
  MODULE_3,
  MODULE_4,
  MODULE_5,
  MODULE_6,
  MODULE_7,
  MODULE_8,
];

export const XP_RANK_LADDER: RankTierInfo[] = [
  { level: 1, title: 'Packet', minPoints: 0, nextPoints: 300, nextTitle: 'Cable Rookie' },
  { level: 2, title: 'Cable Rookie', minPoints: 300, nextPoints: 800, nextTitle: 'Node' },
  { level: 3, title: 'Node', minPoints: 800, nextPoints: 1600, nextTitle: 'Switcher' },
  { level: 4, title: 'Switcher', minPoints: 1600, nextPoints: 2800, nextTitle: 'Router' },
  { level: 5, title: 'Router', minPoints: 2800, nextPoints: 4500, nextTitle: 'Gatekeeper' },
  { level: 6, title: 'Gatekeeper', minPoints: 4500, nextPoints: 6500, nextTitle: 'Net Guardian' },
  { level: 7, title: 'Net Guardian', minPoints: 6500, nextPoints: 8500, nextTitle: 'Network Engineer' },
  { level: 8, title: 'Network Engineer', minPoints: 8500, nextPoints: 10000, nextTitle: 'Cyber Sentinel' },
  { level: 9, title: 'Cyber Sentinel', minPoints: 10000, nextPoints: 12000, nextTitle: 'NetWise Master' },
  { level: 10, title: 'NetWise Master', minPoints: 12000, nextPoints: null, nextTitle: null },
];

export function getXpRankInfo(totalPoints: number): RankTierInfo {
  for (let i = XP_RANK_LADDER.length - 1; i >= 0; i--) {
    if (totalPoints >= XP_RANK_LADDER[i].minPoints) {
      return XP_RANK_LADDER[i];
    }
  }
  return XP_RANK_LADDER[0];
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'network-newbie',
    title: 'First Packet',
    description: 'Verified DOrSU NetWise learner account.',
    criteria: 'Sign in with a verified @dorsu.edu.ph account',
  },
  {
    id: 'module-master',
    title: 'Module Master',
    description: 'Passed a Module Exam after completing module quizzes.',
    criteria: 'Pass any Module Exam (75%+)',
  },
  {
    id: 'cable-master',
    title: 'Cable Master',
    description: 'Completed hands-on 2D cable wiring labs.',
    criteria: 'Complete 2 Simulation Labs',
  },
  {
    id: 't568b-technician',
    title: 'T568B Technician',
    description: 'Mastered the 8-pin TIA/EIA-568B crimping sequence.',
    criteria: 'Complete the RJ45 T568B Crimping Lab',
  },
  {
    id: 'router-architect',
    title: 'Router Architect',
    description: 'Configured wireless security and DHCP pool on a router.',
    criteria: 'Complete Lesson 4.8 Router Setup Lab',
  },
  {
    id: 'safe-surfer',
    title: 'Digital Sentinel',
    description: 'Mastered phishing defense, encryption, and Philippine cyber laws.',
    criteria: 'Pass Module 6 Exam (Digital Safety)',
  },
  {
    id: 'cmd-master',
    title: 'CMD Specialist',
    description: 'Solved practical Windows Command Prompt networking scenarios.',
    criteria: 'Complete 8+ Windows CMD Lab Scenarios',
  },
  {
    id: 'troubleshooter',
    title: 'Field Troubleshooter',
    description: 'Repaired Level 5 multi-fault network topologies (W17–W20).',
    criteria: 'Complete Level 5 Fault Finding W17–W20',
  },
  {
    id: 'streak-7',
    title: '7-Day Streak',
    description: 'Studied consistently across 7 consecutive days.',
    criteria: 'Maintain a 7-day learning streak',
  },
  {
    id: 'century-club',
    title: 'Century Quizzer',
    description: 'Completed 100 individual quizzes across modules.',
    criteria: 'Complete 100+ quizzes',
  },
  {
    id: 'rank-one-champion',
    title: 'Rank #1 Champion',
    description: 'Reached #1 on the DOrSU NetWise Leaderboard.',
    criteria: 'Hold Rank #1 on Weekly or Overall standings',
  },
  {
    id: 'dorsu-certified',
    title: 'NetWise Graduate',
    description: 'Completed core Module Exams across the DOrSU curriculum.',
    criteria: 'Pass all core Module Exams (Modules 1–6)',
  },
];
