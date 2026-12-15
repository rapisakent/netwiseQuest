import {
  Award,
  BookOpen,
  Cable,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
  Trophy,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { CMD_SCENARIOS } from '../data/cmdScenarios';
import { XP_RANK_LADDER } from '../data/curriculum';
import { ECONOMY_BALANCE } from '../data/gamificationData';
import { PRACTICE_EXERCISES } from '../data/practiceExercises';
import { PRACTICE_CMD_SCENARIOS, PRACTICE_WIRING_CHALLENGES } from '../data/practiceLabs';
import { MODULE_EXAMS } from '../data/quizzes';
import { WIRING_CHALLENGES } from '../data/wiringChallenges';
import type { RankTier } from '../styles/tokens';
import type { UserProfile } from '../types';
import { RankBorderCanvas } from './RankBorderCanvas';
import { Card, PageHeader } from './ui/Primitives';

interface SystemGuideViewProps {
  user: UserProfile;
  totalModules: number;
  totalLessons: number;
  totalQuizzes: number;
  onReplayTutorial?: () => void;
}

export function SystemGuideView({
  user,
  totalModules,
  totalLessons,
  totalQuizzes,
  onReplayTutorial,
}: SystemGuideViewProps) {
  const [previewTier, setPreviewTier] = useState<RankTier>('gold');
  const minWiringXp = Math.min(...WIRING_CHALLENGES.map((w) => w.points));
  const maxWiringXp = Math.max(...WIRING_CHALLENGES.map((w) => w.points));

  const rankFrameGallery: Array<{
    tier: RankTier;
    title: string;
    subtitle: string;
    howToGet: string;
    label?: string;
  }> = [
    {
      tier: 'gold',
      title: '1st Place · Gold',
      subtitle: 'Core Router · #1 Crown',
      howToGet: 'Hold Rank #1 on Overall or BSIT Section Standings.',
      label: '1ST',
    },
    {
      tier: 'silver',
      title: '2nd Place · Silver',
      subtitle: 'Main Switch · #2 Wing',
      howToGet: 'Hold Rank #2 on Overall or Section Standings.',
      label: '2ND',
    },
    {
      tier: 'bronze',
      title: '3rd Place · Bronze',
      subtitle: 'Access Point · #3 Crest',
      howToGet: 'Hold Rank #3 on Overall or Section Standings.',
      label: '3RD',
    },
    {
      tier: 'emerald',
      title: '4th Tier · Emerald',
      subtitle: 'Emerald Hex · Spark Crest',
      howToGet: 'Reach Rank 4–6 via lesson, quiz, and lab XP.',
      label: '4TH',
    },
    {
      tier: 'sapphire',
      title: '5th Tier · Sapphire',
      subtitle: 'Sapphire Hex · Spark Crest',
      howToGet: 'Reach Rank 7–9 by passing Module Exams.',
      label: '5TH',
    },
    {
      tier: 'mythic',
      title: 'Top Ace · Mythic',
      subtitle: 'Network Legend · Star',
      howToGet: 'Reach Rank 10 (10,000+ XP) or pass all Module Exams.',
      label: 'MVP',
    },
  ];

  const flowSteps = [
    {
      step: '01',
      title: 'Study Modules',
      detail: `Read timed page-by-page lessons across ${totalModules} modules, verify the walkthrough video, and complete the built-in self-check.`,
    },
    {
      step: '02',
      title: 'Warm Up in Practice',
      detail: 'Use unlimited ungraded concept drills, practice 2D wiring topologies, and practice CMD exercises before graded attempts.',
    },
    {
      step: '03',
      title: 'Complete Simulation Lab',
      detail: 'Solve graded 2D cable topologies and Windows Command Prompt scenarios without hints to earn lab XP.',
    },
    {
      step: '04',
      title: 'Pass Lesson Quizzes',
      detail: `Attempt grouped Lesson Quizzes and Module Review sets (${totalQuizzes} items total). Passing 80% unlocks each Module Exam.`,
    },
    {
      step: '05',
      title: 'Take Exam & Earn Certificates',
      detail: 'Complete each 100-item Module Exam (+10 XP per correct answer). Scoring 75%+ unlocks the next module and certificate.',
    },
  ];

  const navigationDirectory = [
    {
      icon: Compass,
      name: 'Home',
      summary:
        'Shows your active lesson to resume, daily study goal progress, weekly event & season pass, Pingu tips, Mistake Bank, and modules.',
    },
    {
      icon: BookOpen,
      name: 'Modules',
      summary: `${totalModules} structured courses containing ${totalLessons} timed lessons with List View or Level Map View.`,
    },
    {
      icon: FlaskConical,
      name: 'Practice',
      summary: `Separate ungraded sandbox with ${PRACTICE_EXERCISES.length} concept drills, ${PRACTICE_WIRING_CHALLENGES.length} 2D wiring warm-ups, and ${PRACTICE_CMD_SCENARIOS.length} CMD drills (0 XP, unlimited retries).`,
    },
    {
      icon: Cable,
      name: 'Simulation Lab',
      summary: `Graded practical evaluations across ${WIRING_CHALLENGES.length} 2D cable topologies and ${CMD_SCENARIOS.length} Windows CMD & PowerShell scenarios without hints.`,
    },
    {
      icon: ClipboardCheck,
      name: 'Quizzes',
      summary: `Quiz Battle mode across ${totalQuizzes} items with optional countdown timer, 3 hearts, combo multipliers, and once-per-quiz power-ups.`,
    },
    {
      icon: GraduationCap,
      name: 'Take Exam',
      summary: `${MODULE_EXAMS.length} dedicated 100-item module exams featuring Easy Boss & Hard Boss battle modes, Boss HP bar, and 1–100 jump grid.`,
    },
    {
      icon: Trophy,
      name: 'Leaderboards',
      summary:
        'Live DOrSU global and program standings with Bronze–Diamond Weekly Leagues and friendly 5-question Quiz Duels.',
    },
    {
      icon: User,
      name: 'Profile',
      summary:
        'View 28 Achievements 2.0, pinned Showcase badges, Monthly Streak Calendar, Topic Mastery bars, Cosmetics equip, Certificates, and Notes.',
    },
  ];

  const scoringRows = [
    {
      activity: 'Lesson Page Study',
      xp: '+25 XP per lesson',
      rule: 'Finish all timed study pages and lesson self-check.',
    },
    {
      activity: 'Lesson Video Walkthrough',
      xp: '+15 XP per lesson',
      rule: 'Complete or verify the lesson video section.',
    },
    {
      activity: 'Lesson & Review Quizzes',
      xp: '10 / 20 / 30 XP',
      rule: 'Easy 10 XP, Medium 20 XP, Hard 30 XP. Single attempt only.',
    },
    {
      activity: 'Simulation Lab — 2D Wiring',
      xp: `${minWiringXp}–${maxWiringXp} XP`,
      rule: 'Connect valid ports/cables, clear faults, and pass topology verification.',
    },
    {
      activity: 'Simulation Lab — Windows CMD',
      xp: '10 / 20 / 30 XP',
      rule: 'Enter exact command, flags, and elevation level where required.',
    },
    {
      activity: 'Take Exam — Module Exams',
      xp: '+10 XP per correct (max 1,000 XP)',
      rule: 'Every correct answer awards 10 XP. 75%+ passes and unlocks next module.',
    },
    {
      activity: 'Practice Sandbox',
      xp: '0 XP (Ungraded)',
      rule: 'Separate topics from graded labs with unlimited retries and hints.',
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="How NetWise Works"
        subtitle="Reference guide for the learning workflow, navigation sections, XP rules, coins balance, exams, and certificates."
        action={
          <div className="flex flex-wrap items-center gap-3">
            {onReplayTutorial && (
              <button
                type="button"
                onClick={onReplayTutorial}
                className="nw-arcade-btn-3d h-[38px] px-3.5 text-[9px] whitespace-nowrap cursor-pointer"
              >
                ▶ Replay 4-Step Tutorial
              </button>
            )}
            <div className="text-xs font-medium text-[var(--muted)] tabular-nums">
              Active Mode:{' '}
              <span className="font-semibold text-[var(--text)]">
                {user.openAccessMode || user.role === 'instructor' || user.role === 'admin'
                  ? 'Open Access'
                  : 'Guided Progression'}
              </span>
            </div>
          </div>
        }
      />

      {/* B10: Three Numbered Arcade Quick-Start Cards */}
      <section aria-label="Quick Start Arcade Steps" className="grid grid-cols-1 gap-4 desk:grid-cols-3">
        {(
          [
            {
              emoji: '1️⃣',
              title: 'Learn',
              accent: 'text-[var(--link)]',
              desc: 'Study timed lessons across all 8 modules and watch walkthroughs to earn base XP.',
            },
            {
              emoji: '2️⃣',
              title: 'Practice',
              accent: 'text-[var(--pink)]',
              desc: 'Play quick mini-games, 2D wiring warm-ups, and Windows CMD drills before graded labs.',
            },
            {
              emoji: '3️⃣',
              title: 'Rank up',
              accent: 'text-[var(--gold)]',
              desc: 'Pass quizzes, exams, and daily quests to climb from Packet to NetWise Master.',
            },
          ] as const
        ).map((item) => (
          <Card key={item.title} className="nw-arcade-hover-card p-4 sm:p-5 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="text-xl leading-none" aria-hidden="true">
                {item.emoji}
              </span>
              <h2 className={`nw-arcade-pixel text-xs uppercase ${item.accent}`}>{item.title}</h2>
            </div>
            <p className="text-sm text-[var(--muted)] leading-relaxed">{item.desc}</p>
          </Card>
        ))}
      </section>

      {/* 01. Learning Flow */}
      <Card className="p-4 sm:p-6 space-y-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            01 · Recommended Workflow
          </div>
          <h2 className="mt-1 text-base font-semibold text-[var(--text)]">
            Five-Step Path From Study to Certification
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 desk:grid-cols-2 xl:grid-cols-5">
          {flowSteps.map((item) => (
            <div
              key={item.step}
              className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 space-y-1.5"
            >
              <div className="mono text-xs font-semibold text-[var(--text)] tabular-nums">
                STEP {item.step}
              </div>
              <div className="text-sm font-semibold text-[var(--text)]">{item.title}</div>
              <p className="text-xs leading-relaxed text-[var(--muted)]">{item.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Economy & Coins Balance Table */}
      <Card className="p-4 sm:p-6 space-y-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
            🪙 Economy &amp; Reward Balance
          </div>
          <h2 className="mt-1 text-base font-semibold text-[var(--text)]">
            XP &amp; Coin Rewards Reference
          </h2>
        </div>
        <div className="overflow-x-auto border-2 border-[var(--line)]">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b-2 border-[var(--line)] bg-[var(--field)] text-[var(--text)]">
              <tr>
                <th className="px-3.5 py-2.5">Activity</th>
                <th className="px-3.5 py-2.5">XP</th>
                <th className="px-3.5 py-2.5">Coins</th>
                <th className="px-3.5 py-2.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)] text-[var(--muted)]">
              {ECONOMY_BALANCE.map((row) => (
                <tr key={row.activity}>
                  <td className="px-3.5 py-2.5 font-semibold text-[var(--text)]">{row.activity}</td>
                  <td className="mono px-3.5 py-2.5 text-[var(--link)]">{row.xp}</td>
                  <td className="mono px-3.5 py-2.5 text-[var(--gold)]">{row.coins}</td>
                  <td className="px-3.5 py-2.5 text-xs">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 02. Portal Navigation Directory */}
      <Card className="p-4 sm:p-6 space-y-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            02 · Portal Sections
          </div>
          <h2 className="mt-1 text-base font-semibold text-[var(--text)]">
            What Each Navigation Area Does
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 desk:grid-cols-2">
          {navigationDirectory.map((entry) => {
            const Icon = entry.icon;
            return (
              <div
                key={entry.name}
                className="flex items-start gap-3 rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4"
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--panel)] text-[var(--text)]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--text)]">{entry.name}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted)]">{entry.summary}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 03. XP & Scoring Reference */}
      <Card className="p-4 sm:p-6 space-y-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            03 · XP &amp; Scoring Rules
          </div>
          <h2 className="mt-1 text-base font-semibold text-[var(--text)]">
            How Points Are Earned Across Every Activity
          </h2>
        </div>

        <div className="hidden desk:block overflow-x-auto rounded-[10px] border border-[var(--line)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--line)] bg-[var(--field)] text-[var(--text)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Activity</th>
                <th className="px-4 py-3 font-semibold">XP Awarded</th>
                <th className="px-4 py-3 font-semibold">Evaluation Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)] text-[var(--muted)]">
              {scoringRows.map((row) => (
                <tr key={row.activity}>
                  <td className="px-4 py-3 font-semibold text-[var(--text)]">{row.activity}</td>
                  <td className="mono px-4 py-3 font-medium text-[var(--text)] tabular-nums whitespace-nowrap">
                    {row.xp}
                  </td>
                  <td className="px-4 py-3 text-xs">{row.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 desk:hidden">
          {scoringRows.map((row) => (
            <div
              key={row.activity}
              className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 space-y-1.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--text)]">{row.activity}</span>
                <span className="mono text-xs font-semibold text-[var(--text)] tabular-nums">
                  {row.xp}
                </span>
              </div>
              <p className="text-xs text-[var(--muted)]">{row.rule}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* 04. Progression Rules & Exam Integrity */}
      <section className="grid grid-cols-1 gap-4 desk:grid-cols-2">
        <Card className="p-4 sm:p-6 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            04A · Progression Modes
          </div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
            <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
            <span>Guided Mode vs. Open Access Mode</span>
          </h3>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            In Guided Progression Mode, modules unlock sequentially once you pass the prior module&apos;s 100-item exam at 75% or higher, and each Module Exam unlocks after passing 80% of that module&apos;s lesson and review quizzes.
          </p>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Open Access Mode (available in Profile Settings) removes module and quiz sequence locks so you can inspect any topic immediately while preserving all grading and XP rules.
          </p>
        </Card>

        <Card className="p-4 sm:p-6 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            04B · Assessment Integrity
          </div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
            <ShieldCheck className="h-4 w-4 text-[var(--muted)]" />
            <span>Single-Attempt Policy &amp; Focus Tracking</span>
          </h3>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Every graded Lesson Quiz, Review Quiz, and 100-item Module Exam allows exactly one submitted attempt with no retakes, ensuring leaderboard scores reflect genuine first-attempt mastery. Use Practice for unlimited warm-ups beforehand.
          </p>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Lesson study timers pause when you switch browser tabs, and active exams record completion duration and browser tab switches for instructor review.
          </p>
        </Card>
      </section>

      {/* 05. Certificates, RankBorder Showcase & 10-Tier Rank Ladder */}
      <Card className="p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 desk:grid-cols-2 items-center">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              05 · Credentials &amp; Rewards
            </div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
              <Award className="h-4 w-4 text-[var(--gold)]" />
              <span>Certificates &amp; Animated Rank Borders</span>
            </h2>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Scoring 75% or higher on any Module Exam issues an individual Module Certificate. Passing all core Module Exams (or reaching #1 on the Leaderboard) unlocks the printable NetWise Graduate Certificate under Profile.
            </p>
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Top 10 players on Standings unlock animated Gold (#1), Silver (#2), Bronze (#3), and Elite (#4–#10) rank frames; ranks #11+ stay unframed.
            </p>
          </div>

          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 flex items-center gap-4">
            <RankBorderCanvas
              tier={previewTier}
              sizePx={104}
              label={rankFrameGallery.find((r) => r.tier === previewTier)?.label}
              className="shrink-0"
            >
              <span className="text-base font-semibold text-[var(--text)]">
                {user.firstName?.[0] || 'N'}
                {user.lastName?.[0] || 'W'}
              </span>
            </RankBorderCanvas>
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Frame Preview
              </div>
              <div className="text-sm font-semibold text-[var(--text)]">
                {rankFrameGallery.find((r) => r.tier === previewTier)?.title}
              </div>
              <div className="text-xs text-[var(--muted)]">
                {rankFrameGallery.find((r) => r.tier === previewTier)?.subtitle}
              </div>
              <div className="text-xs text-[var(--text)]">
                {rankFrameGallery.find((r) => r.tier === previewTier)?.howToGet}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {rankFrameGallery.map((frame) => {
            const active = previewTier === frame.tier;
            return (
              <button
                key={frame.tier}
                type="button"
                onClick={() => setPreviewTier(frame.tier)}
                className={`flex flex-col items-center rounded-[10px] border p-3 text-center transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)]/15'
                    : 'border-[var(--line)] bg-[var(--field)] hover:border-[var(--link)]'
                }`}
              >
                <RankBorderCanvas tier={frame.tier} sizePx={68} label={frame.label} reducedMotion />
                <div className="mt-2 text-xs font-semibold text-[var(--text)]">{frame.title}</div>
                <div className="text-xs text-[var(--muted)]">{frame.subtitle}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
          {XP_RANK_LADDER.map((tier) => (
            <div
              key={tier.level}
              className="flex items-center justify-between rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 py-2.5 text-xs"
            >
              <span className="font-semibold text-[var(--text)]">
                {tier.level}. {tier.title}
              </span>
              <span className="mono font-medium tabular-nums text-[var(--muted)]">
                {tier.minPoints.toLocaleString()} XP
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
