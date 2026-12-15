import {
  Award,
  BookMarked,
  Camera,
  Check,
  Lock,
  LogOut,
  Palette,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest } from '../api';
import { getRankEmoji } from '../data/arcadeEngagements';
import { BADGE_DEFINITIONS, MODULES, XP_RANK_LADDER, getXpRankInfo } from '../data/curriculum';
import {
  ACHIEVEMENTS_V2,
  RARITY_COLORS,
  SHOP_ITEMS,
  TOPIC_MASTERY_DEFS,
  type AchievementCategory,
  type DailyGoalPreset,
  type ShopItemDef,
} from '../data/gamificationData';
import type { Module, UserProfile, UserProgress } from '../types';
import {
  addDaysYmd,
  DEFAULT_GAME_STATE,
  evaluateAchievementsV2,
  type GameState,
} from '../utils/gameState';
import {
  loadLocalAvatar,
  processAvatarFile,
  saveLocalAvatar,
} from '../utils/profilePhoto';
import { getManilaTodayString, getUserRankState } from '../utils/progression';
import {
  applyReduceMotion,
  COLOR_PALETTES,
  getReduceMotionPreference,
  type PaletteId,
} from '../utils/theme';
import { CertificateView } from './CertificateView';
import { RankAvatar } from './RankAvatar';
import { PageHeader, StatTile } from './ui/Primitives';

interface ProfileViewProps {
  user: UserProfile;
  progress: UserProgress;
  modules?: Module[];
  leaderboardRank?: number;
  effectiveTotalPoints?: number;
  gameState?: GameState;
  paletteId?: PaletteId;
  onChangePalette?: (id: PaletteId) => void;
  onUpdated: (user: UserProfile) => void;
  onToast?: (message: string) => void;
  onStartModuleExam: (moduleId: string) => void;
  onOpenLeaderboard?: () => void;
  onOpenShop?: () => void;
  onToggleEquipCosmetic?: (item: ShopItemDef) => void;
  onTogglePinBadge?: (achievementId: string) => void;
  onChangeDailyGoal?: (target: DailyGoalPreset) => void;
  onToggleMascotHidden?: (hidden: boolean) => void;
  onLogout: () => void;
}

type ProfileSectionTab = 'achievements' | 'certificates' | 'notes' | 'settings';
type AchFilterTab = 'All' | AchievementCategory;

const ACH_FILTER_TABS: AchFilterTab[] = [
  'All',
  'Learning',
  'Practice',
  'Quiz',
  'Streak',
  'Social',
  'Secret',
];

const DAILY_GOAL_OPTIONS: Array<{ value: DailyGoalPreset; label: string; tag: string }> = [
  { value: 10, label: 'Casual', tag: '10 XP / day' },
  { value: 30, label: 'Regular', tag: '30 XP / day' },
  { value: 60, label: 'Serious', tag: '60 XP / day' },
  { value: 100, label: 'Insane', tag: '100 XP / day' },
];

export function ProfileView({
  user,
  progress,
  modules = MODULES,
  leaderboardRank,
  effectiveTotalPoints,
  gameState = DEFAULT_GAME_STATE,
  paletteId = 'netwise-arcade',
  onChangePalette,
  onUpdated,
  onToast,
  onStartModuleExam,
  onOpenLeaderboard,
  onOpenShop,
  onToggleEquipCosmetic,
  onTogglePinBadge,
  onChangeDailyGoal,
  onToggleMascotHidden,
  onLogout,
}: ProfileViewProps) {
  const [section, setSection] = useState<ProfileSectionTab>('achievements');
  const [achCategory, setAchCategory] = useState<AchFilterTab>('All');
  const headerPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const settingsPhotoInputRef = useRef<HTMLInputElement | null>(null);

  const baseRankState = getUserRankState(progress);
  const totalPoints = effectiveTotalPoints ?? baseRankState.totalPoints;
  const rank = getXpRankInfo(totalPoints);
  const progressPercent =
    rank.nextPoints === null
      ? 100
      : Math.min(
          100,
          Math.round(
            (Math.max(0, totalPoints - rank.minPoints) /
              Math.max(1, rank.nextPoints - rank.minPoints)) *
              100
          )
        );
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  const [notesByLesson, setNotesByLesson] = useState<Record<string, string>>({});
  const [notesLoading, setNotesLoading] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<string>(
    modules[0]?.lessons[0]?.id || 'les-1-1'
  );
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [middleName, setMiddleName] = useState(user.middleName);
  const [avatarUrl, setAvatarUrl] = useState(
    () => user.avatarUrl || loadLocalAvatar(user.id)
  );
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(user.leaderboardOptIn);
  const [openAccessMode, setOpenAccessMode] = useState(Boolean(user.openAccessMode));
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => getReduceMotionPreference());

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setAvatarUrl(user.avatarUrl || loadLocalAvatar(user.id));
  }, [user.avatarUrl, user.id]);

  useEffect(() => {
    if (section !== 'notes') return;
    setNotesLoading(true);
    apiRequest<{ notes: Record<string, string> }>('/api/notes')
      .then((res) => {
        const fetched = res.notes || {};
        setNotesByLesson(fetched);
        setNoteDraft(fetched[editingLessonId] || '');
      })
      .catch(() => {})
      .finally(() => setNotesLoading(false));
  }, [section, editingLessonId]);

  const handleSelectNoteLesson = (lessonId: string) => {
    setEditingLessonId(lessonId);
    setNoteDraft(notesByLesson[lessonId] || '');
    setNoteSavedMsg('');
  };

  const handleSaveNote = async () => {
    setNoteSavedMsg('');
    try {
      await apiRequest(`/api/lessons/${encodeURIComponent(editingLessonId)}/note`, {
        method: 'PUT',
        body: { note: noteDraft },
      });
      setNotesByLesson((prev) => ({ ...prev, [editingLessonId]: noteDraft }));
      setNoteSavedMsg('Note saved.');
    } catch {
      setNoteSavedMsg('Could not save note.');
    }
  };

  const handleAvatarSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setMessage('');

    setUploadingPhoto(true);
    try {
      const compressed = await processAvatarFile(file);
      setAvatarUrl(compressed);
      saveLocalAvatar(user.id, compressed);
      try {
        const res = await apiRequest<{ user: UserProfile }>('/api/profile', {
          method: 'PATCH',
          body: { avatarUrl: compressed },
        });
        onUpdated({ ...res.user, avatarUrl: res.user.avatarUrl || compressed });
      } catch {
        onUpdated({ ...user, avatarUrl: compressed });
      }
      setMessage('Avatar photo updated.');
      onToast?.('📷 PROFILE PHOTO UPDATED');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setError('');
    setMessage('');
    setUploadingPhoto(true);
    try {
      saveLocalAvatar(user.id, '');
      try {
        const res = await apiRequest<{ user: UserProfile }>('/api/profile', {
          method: 'PATCH',
          body: { avatarUrl: '' },
        });
        onUpdated({ ...res.user, avatarUrl: undefined });
      } catch {
        onUpdated({ ...user, avatarUrl: undefined });
      }
      setAvatarUrl('');
      setMessage('Avatar photo removed.');
      onToast?.('📷 PROFILE PHOTO REMOVED');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/profile', {
        method: 'PATCH',
        body: {
          firstName,
          lastName,
          middleName,
          avatarUrl,
          leaderboardOptIn,
          openAccessMode,
          currentPassword: newPassword ? currentPassword : undefined,
          newPassword: newPassword || undefined,
        },
      });
      onUpdated(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Profile settings saved.');
      onToast?.('✔ PROFILE SETTINGS SAVED');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleReduceMotion = (next: boolean) => {
    setReduceMotion(next);
    applyReduceMotion(next);
  };

  const allLessonsFlat = useMemo(
    () =>
      modules.flatMap((m) => m.lessons.map((l) => ({ moduleOrder: m.order, lesson: l }))),
    [modules]
  );

  const savedNotesEntries = allLessonsFlat.filter(
    ({ lesson }) => (notesByLesson[lesson.id] || '').trim().length > 0
  );

  const totalQuizzesBank = useMemo(
    () =>
      modules.reduce(
        (s, m) => s + m.lessons.reduce((ls, l) => ls + l.quizCount, 0) + m.reviewQuizCount,
        0
      ),
    [modules]
  );

  const passedQuizzesCount = Object.values(progress.bestQuizScores || {}).filter(
    (q) => q.passed
  ).length;
  const streakDays = Math.max(progress.streakDays || 0, gameState.streak || 0);

  const sortedBadges = useMemo(() => {
    return [...BADGE_DEFINITIONS].sort((a, b) => {
      const ae = progress.badges.includes(a.id) ? 0 : 1;
      const be = progress.badges.includes(b.id) ? 0 : 1;
      return ae - be;
    });
  }, [progress.badges]);

  // Equipped cosmetic previews
  const equippedBanner = useMemo(
    () => SHOP_ITEMS.find((it) => it.id === gameState.equipped.banner)?.previewValue,
    [gameState.equipped.banner]
  );
  const equippedNameColor = useMemo(
    () => SHOP_ITEMS.find((it) => it.id === gameState.equipped.nameColor)?.previewValue,
    [gameState.equipped.nameColor]
  );
  const equippedTitle = useMemo(
    () => SHOP_ITEMS.find((it) => it.id === gameState.equipped.title)?.previewValue,
    [gameState.equipped.title]
  );
  const equippedBadgeStyle = useMemo(
    () => SHOP_ITEMS.find((it) => it.id === gameState.equipped.badgeStyle)?.previewValue,
    [gameState.equipped.badgeStyle]
  );

  // Evaluate 28 Achievements 2.0 live metric values
  const achEval = useMemo(
    () => evaluateAchievementsV2(gameState, progress, modules, user, totalPoints),
    [gameState, progress, modules, user, totalPoints]
  );

  const filteredAchievementsV2 = useMemo(() => {
    if (achCategory === 'All') return ACHIEVEMENTS_V2;
    return ACHIEVEMENTS_V2.filter((a) => a.category === achCategory);
  }, [achCategory]);

  const unlockedV2Count = ACHIEVEMENTS_V2.filter(
    (a) => Boolean(gameState.achievementsUnlocked[a.id]) || (achEval.metricValues[a.metricKey] ?? 0) >= a.target
  ).length;

  const showcasedBadges = useMemo(() => {
    const pinned = gameState.pinnedBadges || [];
    return pinned
      .map((id) => ACHIEVEMENTS_V2.find((a) => a.id === id))
      .filter((a): a is (typeof ACHIEVEMENTS_V2)[number] => Boolean(a))
      .slice(0, 3);
  }, [gameState.pinnedBadges]);

  // Last 28 days for Streak Heatmap (G2)
  const heatmapDays = useMemo(() => {
    const today = getManilaTodayString();
    const activeSet = new Set(gameState.streakHistory || []);
    return Array.from({ length: 28 }, (_, i) => {
      const ymd = addDaysYmd(today, -(27 - i));
      return { ymd, active: activeSet.has(ymd) || ymd === today };
    });
  }, [gameState.streakHistory]);

  // Topic Mastery bars (G14)
  const topicMastery = useMemo(() => {
    return TOPIC_MASTERY_DEFS.map((def) => {
      const recs = Object.values(progress.bestQuizScores || {}).filter((r) =>
        def.moduleIds.includes(r.moduleId)
      );
      const pct =
        recs.length === 0
          ? 0
          : Math.round(recs.reduce((s, r) => s + r.percentage, 0) / recs.length);
      return { ...def, pct, attempts: recs.length };
    });
  }, [progress.bestQuizScores]);

  const ownedCosmetics = useMemo(
    () =>
      SHOP_ITEMS.filter(
        (it) => it.category !== 'powerup' && gameState.inventory.includes(it.id)
      ),
    [gameState.inventory]
  );

  const inputCls =
    'h-[48px] desk:h-[44px] w-full border-2 border-[var(--line)] bg-[var(--field)] px-3.5 text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--link)] focus:outline-none';

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="Profile"
        subtitle="Manage your student details, study notes, earned badges, and certificates."
        action={
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex h-[44px] items-center gap-2 border-2 border-[var(--line)] bg-[var(--field)] px-4 text-sm font-medium text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Log out</span>
          </button>
        }
      />

      {/* B11: Profile Header Card with Large Hexagon Avatar (140x158, crown, LV n, CHANGE PHOTO, Showcase) */}
      <section
        style={equippedBanner ? { backgroundImage: equippedBanner } : undefined}
        className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-6 shadow-[5px_5px_0_#000]"
      >
        <div className="flex flex-col gap-5 desk:flex-row desk:items-center desk:justify-between">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 min-w-0 text-center sm:text-left">
            <div
              className={
                leaderboardRank === 1
                  ? 'pt-7 pb-3 px-10 sm:px-11'
                  : leaderboardRank && leaderboardRank <= 10
                    ? 'pt-5 pb-3 px-4'
                    : ''
              }
            >
              <RankAvatar
                name={fullName}
                avatarUrl={avatarUrl}
                totalPoints={totalPoints}
                pxSize={leaderboardRank === 1 ? 124 : 112}
                leaderboardRank={leaderboardRank}
                useCssRankFrame
                arcadeSquare
                showLevelBadge
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <h2
                className="text-xl sm:text-2xl font-bold text-[var(--text)] truncate"
                style={equippedNameColor ? { color: equippedNameColor } : undefined}
              >
                {fullName}
              </h2>
              {equippedTitle && (
                <div className="nw-arcade-pixel text-[10px] text-[var(--pink)]">
                  ★ {equippedTitle}
                </div>
              )}
              <div className="text-sm font-medium text-[var(--muted)]">
                <span className="mono text-[var(--link)]">{user.cohort}</span> · Davao Oriental State University
              </div>
              <div className="nw-arcade-pixel text-[10px] sm:text-xs font-semibold text-[var(--gold)]">
                {getRankEmoji(rank.level)} Rank {rank.level}: {rank.title}
                {leaderboardRank ? (
                  <span className="text-[var(--link)]"> · #{leaderboardRank}</span>
                ) : null}
              </div>

              {/* G8: 3-Badge Pinned Showcase Strip */}
              {showcasedBadges.length > 0 && (
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  {showcasedBadges.map((b) => (
                    <span
                      key={b.id}
                      title={`${b.title}: ${b.description}`}
                      className={`inline-flex items-center gap-1.5 border px-2 py-1 text-xs font-bold bg-[var(--field)] ${
                        equippedBadgeStyle === 'gold'
                          ? 'border-[var(--gold)] text-[var(--gold)]'
                          : 'border-[var(--link)] text-[var(--text)]'
                      }`}
                    >
                      <span>{b.emoji}</span>
                      <span>{b.title}</span>
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-1">
                <input
                  ref={headerPhotoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(e) => void handleAvatarSelected(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => headerPhotoInputRef.current?.click()}
                  className="nw-arcade-pixel inline-flex h-[40px] items-center gap-2 border-2 border-[var(--link)]/70 bg-[var(--field)] px-3.5 text-[9.5px] font-semibold text-[var(--text)] shadow-[3px_3px_0_#000] hover:border-[var(--link)] hover:text-[var(--link)] whitespace-nowrap cursor-pointer"
                >
                  <span>{uploadingPhoto ? 'SAVING...' : '📷 CHANGE PHOTO'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSection('settings')}
              className="nw-arcade-btn-3d inline-flex h-[48px] desk:h-[44px] items-center justify-center px-4 text-[10px] whitespace-nowrap cursor-pointer"
            >
              Edit profile
            </button>
            {onOpenShop && (
              <button
                type="button"
                onClick={onOpenShop}
                className="inline-flex h-[48px] desk:h-[44px] items-center justify-center border-2 border-[var(--gold)] bg-[var(--field)] px-4 text-sm font-semibold text-[var(--gold)] hover:bg-[var(--panel)] whitespace-nowrap cursor-pointer"
              >
                🛒 Shop ({gameState.coins} 🪙)
              </button>
            )}
            {onOpenLeaderboard && (
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="inline-flex h-[48px] desk:h-[44px] items-center justify-center border-2 border-[var(--line)] bg-[var(--field)] px-4 text-sm font-semibold text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
              >
                Overall standings
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2 border-t-2 border-[var(--line)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
            <span>
              {rank.nextTitle
                ? `Next border: Rank ${rank.level + 1} (${rank.nextTitle})`
                : 'Maximum rank border unlocked'}
            </span>
            <span className="mono font-medium text-[var(--text)] tabular-nums">
              {rank.nextPoints !== null
                ? `${totalPoints.toLocaleString()} / ${rank.nextPoints.toLocaleString()} XP`
                : `${totalPoints.toLocaleString()} XP`}
            </span>
          </div>
          <div className="nw-arcade-progress-track w-full overflow-hidden">
            <div
              className="nw-arcade-progress-fill"
              style={{ width: `${Math.max(3, progressPercent)}%` }}
            />
          </div>
        </div>
      </section>

      {/* B11: Six Emoji Stats in One Row on Desktop */}
      <section aria-label="Learning Statistics" className="grid grid-cols-2 gap-4 sm:grid-cols-3 desk:grid-cols-6">
        <StatTile label="⭐ Level" value={`LV ${rank.level}`} />
        <StatTile label="💎 Total XP" value={totalPoints.toLocaleString()} />
        <StatTile
          label="🏆 Standing"
          value={leaderboardRank ? `#${leaderboardRank}` : '—'}
          accent={
            leaderboardRank === 1
              ? 'gold'
              : leaderboardRank === 2
                ? 'silver'
                : leaderboardRank === 3
                  ? 'bronze'
                  : 'default'
          }
        />
        <StatTile label="🔥 Streak" value={`${streakDays}d`} />
        <StatTile label="📖 Lessons" value={`${progress.completedLessons.length}/${allLessonsFlat.length}`} />
        <StatTile label="📋 Quizzes" value={passedQuizzesCount} />
      </section>

      {/* Two-Column Lower Workspace */}
      <div className="grid grid-cols-1 gap-6 desk:grid-cols-12 items-start">
        {/* Left Column: Student Details + Monthly Streak Heatmap + Topic Mastery */}
        <aside className="desk:col-span-4 space-y-6">
          <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
            <h2 className="text-base font-semibold text-[var(--text)] border-b-2 border-[var(--line)] pb-3">
              Student details
            </h2>
            <dl className="divide-y divide-[var(--line)] text-sm">
              <div className="pb-3">
                <dt className="text-xs text-[var(--muted)]">Email</dt>
                <dd className="mono mt-1 text-sm text-[var(--text)] break-all">
                  {user.email}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-[var(--muted)]">Student ID</dt>
                <dd className="mono mt-1 text-sm text-[var(--text)] tabular-nums">
                  {user.studentId}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs text-[var(--muted)]">Section</dt>
                <dd className="mono mt-1 text-sm text-[var(--text)]">
                  {user.cohort}
                </dd>
              </div>
              <div className="pt-3">
                <dt className="text-xs text-[var(--muted)]">Instructor</dt>
                <dd className="mt-1 text-sm text-[var(--text)]">
                  {user.instructorName || 'Course Instructor'}
                </dd>
              </div>
            </dl>
          </section>

          {/* G2: Monthly Streak Calendar Heatmap */}
          <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-5 space-y-3 shadow-[5px_5px_0_#000]">
            <div className="flex items-center justify-between">
              <h2 className="nw-arcade-pixel text-[10px] text-[var(--link)]">
                📅 28-DAY STREAK MAP
              </h2>
              <span className="mono text-xs text-[var(--muted)]">🧊 {gameState.freezeCount} freezes</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5" aria-label="28-day study activity calendar">
              {heatmapDays.map((d) => (
                <div
                  key={d.ymd}
                  title={`${d.ymd}: ${d.active ? 'Active' : 'Inactive'}`}
                  className={`h-6 border ${
                    d.active
                      ? 'border-[var(--link)] bg-[var(--link)]/40 shadow-[0_0_8px_rgba(79,216,240,0.45)]'
                      : 'border-[var(--line)] bg-[var(--field)] opacity-55'
                  }`}
                />
              ))}
            </div>
          </section>

          {/* G14: Topic Mastery Bars */}
          <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-5 space-y-3 shadow-[5px_5px_0_#000]">
            <h2 className="nw-arcade-pixel text-[10px] text-[var(--gold)]">
              📊 TOPIC MASTERY
            </h2>
            <div className="space-y-2.5">
              {topicMastery.map((tm) => (
                <div key={tm.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text)]">
                      {tm.emoji} {tm.label}
                    </span>
                    <span className="mono text-[var(--link)] tabular-nums">{tm.pct}%</span>
                  </div>
                  <div className="h-2 border border-[var(--line)] bg-[var(--field)]">
                    <div
                      className="h-full bg-[var(--accent)]"
                      style={{ width: `${Math.max(3, tm.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>

        {/* Right Column: Tabbed Content */}
        <div className="desk:col-span-8 space-y-6">
          <div
            role="tablist"
            aria-label="Profile sections"
            className="flex items-center gap-6 overflow-x-auto border-b-2 border-[var(--line)]"
          >
            {(
              [
                { id: 'achievements', label: 'Badges', icon: ShieldCheck },
                { id: 'certificates', label: 'Certificates', icon: Award },
                { id: 'notes', label: 'Study Notes', icon: BookMarked },
                { id: 'settings', label: 'Settings', icon: Settings },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSection(item.id)}
                  className={`inline-flex min-h-[44px] items-center gap-2 border-b-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'border-[var(--link)] font-semibold text-[var(--link)]'
                      : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {section === 'achievements' && (
            <div className="space-y-6">
              {/* G8: Achievements 2.0 (28 categorized badges with progress bars, rarity & showcase pin) */}
              <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="nw-arcade-pixel text-xs uppercase text-[var(--gold)]">
                    🏅 ACHIEVEMENTS
                  </h2>
                  <span className="mono text-xs text-[var(--muted)] tabular-nums">
                    {unlockedV2Count} / {ACHIEVEMENTS_V2.length} unlocked · Pin up to 3 for Showcase
                  </span>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex flex-wrap gap-1.5">
                  {ACH_FILTER_TABS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAchCategory(cat)}
                      className={`px-2.5 py-1 text-xs font-bold border cursor-pointer ${
                        achCategory === cat
                          ? 'border-[var(--link)] bg-[var(--accent)] text-white'
                          : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {filteredAchievementsV2.map((ach) => {
                    const currentVal = achEval.metricValues[ach.metricKey] ?? 0;
                    const earned =
                      Boolean(gameState.achievementsUnlocked[ach.id]) || currentVal >= ach.target;
                    const masked = Boolean(ach.secret) && !earned;
                    const rarity = RARITY_COLORS[ach.rarity];
                    const pinned = (gameState.pinnedBadges || []).includes(ach.id);
                    const pct = Math.min(100, Math.round((currentVal / Math.max(1, ach.target)) * 100));

                    return (
                      <div
                        key={ach.id}
                        style={{
                          borderColor: earned ? rarity.border : undefined,
                          boxShadow: earned ? rarity.glow : undefined,
                        }}
                        className={`border-2 p-3.5 space-y-2 ${
                          earned ? 'bg-[var(--field)]' : 'border-[var(--line)] bg-[var(--side)] opacity-75'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xl leading-none shrink-0" aria-hidden="true">
                              {masked ? '❓' : ach.emoji}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[var(--text)] truncate">
                                {masked ? '??? (Secret)' : ach.title}
                              </div>
                              <div className="text-[11px] font-semibold" style={{ color: rarity.text }}>
                                {rarity.label} · {ach.category}
                              </div>
                            </div>
                          </div>

                          {earned && onTogglePinBadge && (
                            <button
                              type="button"
                              onClick={() => onTogglePinBadge(ach.id)}
                              className={`shrink-0 border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                                pinned
                                  ? 'border-[var(--gold)] bg-[var(--gold)] text-[#0a0818]'
                                  : 'border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'
                              }`}
                            >
                              {pinned ? '📌 Pinned' : 'Pin'}
                            </button>
                          )}
                        </div>

                        <div className="text-xs text-[var(--muted)]">
                          {masked ? 'Hidden condition — keep exploring NetWise to discover!' : ach.description}
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="h-1.5 flex-1 bg-[var(--panel)] border border-[var(--line)]">
                            <div
                              className="h-full bg-[var(--link)]"
                              style={{ width: `${earned ? 100 : pct}%` }}
                            />
                          </div>
                          <span className="mono text-[11px] text-[var(--muted)] tabular-nums">
                            {Math.min(currentVal, ach.target)} / {ach.target}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* G4: Owned Cosmetics Wardrobe */}
              <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="nw-arcade-pixel text-xs uppercase text-[var(--link)]">
                    🎨 MY COSMETICS ({ownedCosmetics.length})
                  </h2>
                  {onOpenShop && (
                    <button
                      type="button"
                      onClick={onOpenShop}
                      className="text-xs font-bold text-[var(--gold)] hover:underline cursor-pointer"
                    >
                      Visit Shop ▶
                    </button>
                  )}
                </div>
                {ownedCosmetics.length === 0 ? (
                  <p className="text-xs text-[var(--muted)]">
                    No cosmetics unlocked yet. Visit 🛒 Shop or open 🎁 Mystery Chests to unlock avatar frames, banners, and titles!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {ownedCosmetics.map((it) => {
                      const equipped =
                        it.category !== 'powerup' && gameState.equipped[it.category] === it.id;
                      return (
                        <div
                          key={it.id}
                          className="flex items-center justify-between gap-2 border-2 border-[var(--line)] bg-[var(--field)] px-3 py-2.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span>{it.emoji}</span>
                            <span className="truncate text-xs font-bold text-[var(--text)]">
                              {it.name}
                            </span>
                          </div>
                          {onToggleEquipCosmetic && (
                            <button
                              type="button"
                              onClick={() => onToggleEquipCosmetic(it)}
                              className={`shrink-0 border px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                                equipped
                                  ? 'border-[var(--success)] text-[var(--success)]'
                                  : 'border-[var(--link)] text-[var(--link)]'
                              }`}
                            >
                              {equipped ? 'Equipped' : 'Equip'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* B12: Rank Ladder & Standings Frames */}
              <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="nw-arcade-pixel text-xs uppercase text-[var(--purple-light)]">
                    🪜 RANK LADDER
                  </h2>
                  <span className="mono text-xs text-[var(--muted)] tabular-nums">
                    {totalPoints.toLocaleString()} XP · {rank.title}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {XP_RANK_LADDER.map((tier) => {
                    const unlocked = totalPoints >= tier.minPoints;
                    const isCurrent = tier.level === rank.level;
                    return (
                      <div
                        key={tier.level}
                        className={`border-2 p-2.5 text-left ${
                          isCurrent
                            ? 'border-[var(--link)] bg-[var(--field)] shadow-[0_0_14px_rgba(79,216,240,0.35)]'
                            : unlocked
                              ? 'border-[var(--accent)] bg-[var(--field)]/70'
                              : 'border-[var(--line)] bg-[var(--side)] opacity-55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-sm" aria-hidden="true">
                            {getRankEmoji(tier.level)}
                          </span>
                          <span className="nw-arcade-pixel text-[8px] text-[var(--link)]">
                            LV {tier.level}
                          </span>
                        </div>
                        <div className="mt-1 truncate text-xs font-bold text-[var(--text)]">
                          {tier.title}
                        </div>
                        <div className="mono mt-0.5 text-[11px] text-[var(--muted)] tabular-nums">
                          {tier.minPoints.toLocaleString()} XP
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-[var(--text)]">Standings frames</h2>
                  <span className="text-xs text-[var(--muted)]">Ranks #1–#10 earn frames · #11+ unframed</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {(
                    [
                      {
                        rank: 1,
                        title: 'Gold Crown',
                        border: 'border-[var(--gold)]',
                        text: 'text-[var(--gold)]',
                        note: '#1 Overall / Section',
                        previewPx: 96,
                        pad: 'pt-6 pb-3 px-8',
                      },
                      {
                        rank: 2,
                        title: 'Silver Frost',
                        border: 'border-[var(--silver)]',
                        text: 'text-[var(--silver)]',
                        note: '#2 Standings',
                        previewPx: 88,
                        pad: 'pt-5 pb-3 px-5',
                      },
                      {
                        rank: 3,
                        title: 'Bronze Flame',
                        border: 'border-[var(--bronze)]',
                        text: 'text-[var(--bronze)]',
                        note: '#3 Standings',
                        previewPx: 80,
                        pad: 'pt-6 pb-3 px-4',
                      },
                      {
                        rank: 4,
                        title: 'Elite Vanguard',
                        border: 'border-[var(--accent)]',
                        text: 'text-[var(--purple-light)]',
                        note: '#4–#10 Top 10',
                        previewPx: 76,
                        pad: 'pt-4 pb-3 px-4',
                      },
                    ] as const
                  ).map((frame) => (
                    <div
                      key={frame.rank}
                      className={`flex sm:flex-col items-center justify-between gap-3 sm:gap-2 border-2 ${frame.border} bg-[var(--field)] p-3 text-left sm:text-center`}
                    >
                      <div className={`flex items-center justify-center ${frame.pad}`}>
                        <RankAvatar
                          name={fullName}
                          avatarUrl={avatarUrl}
                          totalPoints={totalPoints}
                          pxSize={frame.previewPx}
                          leaderboardRank={frame.rank}
                          useCssRankFrame
                        />
                      </div>
                      <div className="min-w-0">
                        <div className={`text-xs font-semibold ${frame.text}`}>{frame.title}</div>
                        <div className="text-[11px] text-[var(--muted)]">{frame.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-[var(--text)]">Badges</h2>
                  <span className="mono text-xs text-[var(--muted)] tabular-nums">
                    {progress.badges.length} / {BADGE_DEFINITIONS.length} earned
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {sortedBadges.map((badge) => {
                    const earned = progress.badges.includes(badge.id);
                    return (
                      <div
                        key={badge.id}
                        className={`border-2 border-[var(--line)] p-4 flex flex-col justify-between gap-3 ${
                          earned ? 'bg-[var(--field)]' : 'bg-[var(--side)] opacity-55'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[var(--text)]">
                              {badge.title}
                            </div>
                            <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                              {badge.description}
                            </p>
                          </div>
                          {earned ? (
                            <Check className="h-4 w-4 shrink-0 text-[var(--success)]" aria-label="Earned" />
                          ) : (
                            <Lock className="h-4 w-4 shrink-0 text-[var(--muted)]" aria-label="Locked" />
                          )}
                        </div>
                        <div className="border-t border-[var(--line)] pt-2 text-xs text-[var(--muted)]">
                          {badge.criteria}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {section === 'certificates' && (
            <CertificateView
              user={user}
              modules={modules}
              progress={progress}
              onStartModuleExam={onStartModuleExam}
            />
          )}

          {section === 'notes' && (
            <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text)]">
                    Study Notes
                  </h2>
                  <p className="text-xs text-[var(--muted)] tabular-nums">
                    {savedNotesEntries.length} saved notes
                  </p>
                </div>
                <select
                  aria-label="Choose lesson for study note"
                  value={editingLessonId}
                  onChange={(e) => handleSelectNoteLesson(e.target.value)}
                  className="h-[48px] desk:h-[44px] border-2 border-[var(--line)] bg-[var(--field)] px-3 text-base text-[var(--text)] focus:border-[var(--link)] focus:outline-none"
                >
                  {allLessonsFlat.map(({ lesson }) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.code} {lesson.title}
                      {(notesByLesson[lesson.id] || '').trim() ? ' (Has note)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {notesLoading ? (
                <div className="py-6 text-center text-sm text-[var(--muted)]">Loading notes...</div>
              ) : (
                <>
                  <textarea
                    rows={5}
                    value={noteDraft}
                    onChange={(e) => {
                      setNoteDraft(e.target.value);
                      setNoteSavedMsg('');
                    }}
                    placeholder="Write key commands, subnetting formulas, or study notes for this lesson..."
                    className="w-full border-2 border-[var(--line)] bg-[var(--field)] p-3.5 text-base text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--link)] focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[var(--success)]">{noteSavedMsg}</span>
                    <button
                      type="button"
                      onClick={() => void handleSaveNote()}
                      className="nw-arcade-btn-3d h-[44px] px-4 text-[10px] whitespace-nowrap cursor-pointer"
                    >
                      Save note
                    </button>
                  </div>

                  {savedNotesEntries.length > 0 && (
                    <div className="border-t-2 border-[var(--line)] pt-4 space-y-2">
                      <div className="text-xs font-medium text-[var(--muted)]">Saved Notes</div>
                      <div className="divide-y divide-[var(--line)]">
                        {savedNotesEntries.map(({ lesson }) => (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => handleSelectNoteLesson(lesson.id)}
                            className="w-full py-3 px-2 text-left hover:bg-[var(--field)] cursor-pointer"
                          >
                            <div className="text-sm font-medium text-[var(--link)]">
                              {lesson.code} {lesson.title}
                            </div>
                            <div className="mt-0.5 line-clamp-2 text-xs text-[var(--muted)]">
                              {notesByLesson[lesson.id]}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {section === 'settings' && (
            <div className="space-y-6">
              {message && (
                <div className="border-2 border-[var(--success)]/60 bg-[var(--field)] px-4 py-3 text-sm text-[var(--success)]">
                  {message}
                </div>
              )}
              {error && (
                <div className="border-2 border-[var(--danger)]/60 bg-[var(--field)] px-4 py-3 text-sm text-[var(--danger)]">
                  {error}
                </div>
              )}

              {/* G13: Daily Goal Preset Selector + G11 Pingu Mascot Toggle */}
              <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
                <h2 className="nw-arcade-pixel text-xs text-[var(--gold)]">
                  🎯 DAILY GOAL &amp; COMPANION
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {DAILY_GOAL_OPTIONS.map((opt) => {
                    const active = gameState.dailyGoalTarget === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onChangeDailyGoal?.(opt.value)}
                        className={`border-2 p-3 text-left cursor-pointer ${
                          active
                            ? 'border-[var(--link)] bg-[var(--field)]'
                            : 'border-[var(--line)] bg-[var(--side)] hover:border-[var(--link)]'
                        }`}
                      >
                        <div className="text-sm font-bold text-[var(--text)]">{opt.label}</div>
                        <div className="mono text-xs text-[var(--gold)]">{opt.tag}</div>
                      </button>
                    );
                  })}
                </div>

                {onToggleMascotHidden && (
                  <label className="flex min-h-[48px] items-center justify-between gap-3 border-2 border-[var(--line)] bg-[var(--field)] px-4 py-3 text-sm cursor-pointer">
                    <span className="min-w-0">
                      <span className="font-medium text-[var(--text)]">Show Pingu Mascot on Home</span>
                      <span className="block text-xs text-[var(--muted)]">
                        Toggle the router-bot study tip helper on your Home screen.
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={!gameState.mascotHidden}
                      onChange={(e) => onToggleMascotHidden(!e.target.checked)}
                      className="h-5 w-5 accent-[var(--accent)]"
                    />
                  </label>
                )}
              </section>

              {onChangePalette && (
                <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]">
                  <div className="flex items-center gap-2 text-base font-semibold text-[var(--text)]">
                    <Palette className="h-4 w-4 text-[var(--muted)]" />
                    <span>Theme &amp; Motion</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {COLOR_PALETTES.map((pal) => {
                      const selected = paletteId === pal.id;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() => onChangePalette(pal.id)}
                          className={`flex min-h-[48px] items-center justify-between gap-3 border-2 p-3.5 text-left transition-colors cursor-pointer ${
                            selected
                              ? 'border-[var(--accent)] bg-[var(--field)]'
                              : 'border-[var(--line)] bg-[var(--side)] hover:border-[var(--link)]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[var(--text)]">{pal.name}</div>
                            <div className="mt-0.5 truncate text-xs text-[var(--muted)]">
                              {pal.description}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                            <span
                              className="h-4 w-4 border border-[var(--line)]"
                              style={{ backgroundColor: pal.bg }}
                            />
                            <span
                              className="h-4 w-4 border border-[var(--line)]"
                              style={{ backgroundColor: pal.accent }}
                            />
                            <span
                              className="h-4 w-4 border border-[var(--line)]"
                              style={{ backgroundColor: pal.link }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex min-h-[48px] items-center justify-between gap-3 border-2 border-[var(--line)] bg-[var(--field)] px-4 py-3 text-sm cursor-pointer">
                    <span className="min-w-0">
                      <span className="font-medium text-[var(--text)]">Reduce Motion</span>
                      <span className="block text-xs text-[var(--muted)]">
                        Pause animated rank frames and wordmark sweep.
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={reduceMotion}
                      onChange={(e) => handleToggleReduceMotion(e.target.checked)}
                      className="h-5 w-5 accent-[var(--accent)]"
                    />
                  </label>
                </section>
              )}

              <section className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between shadow-[5px_5px_0_#000]">
                <div className="flex items-center gap-4">
                  <RankAvatar
                    name={fullName}
                    avatarUrl={avatarUrl}
                    totalPoints={totalPoints}
                    size="md"
                    leaderboardRank={leaderboardRank}
                    cosmeticFrameId={gameState.equipped.frame}
                  />
                  <div>
                    <h2 className="text-base font-semibold text-[var(--text)]">Avatar Photo</h2>
                    <p className="text-xs text-[var(--muted)]">
                      PNG, JPG, WEBP, or GIF displayed across Standings (256px JPEG).
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <input
                    ref={settingsPhotoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={(e) => void handleAvatarSelected(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => settingsPhotoInputRef.current?.click()}
                    className="inline-flex h-[44px] items-center gap-2 border-2 border-[var(--line)] bg-[var(--field)] px-4 text-sm font-medium text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
                  >
                    <Camera className="h-4 w-4" />
                    <span>
                      {uploadingPhoto ? 'Uploading...' : avatarUrl ? 'Change photo' : 'Upload photo'}
                    </span>
                  </button>
                  {avatarUrl && (
                    <button
                      type="button"
                      disabled={uploadingPhoto}
                      onClick={() => void handleRemoveAvatar()}
                      className="h-[44px] px-2 text-sm font-medium text-[var(--danger)] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </section>

              <form
                onSubmit={handleSaveProfile}
                className="border-2 border-[var(--line)] bg-[var(--panel)] p-6 space-y-4 shadow-[5px_5px_0_#000]"
              >
                <h2 className="text-base font-semibold text-[var(--text)]">
                  Account Details &amp; Preferences
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label htmlFor="prof-first" className="block text-sm font-medium text-[var(--muted)]">
                      First name
                    </label>
                    <input
                      id="prof-first"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="prof-middle" className="block text-sm font-medium text-[var(--muted)]">
                      Middle name
                    </label>
                    <input
                      id="prof-middle"
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="prof-last" className="block text-sm font-medium text-[var(--muted)]">
                      Last name
                    </label>
                    <input
                      id="prof-last"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="space-y-3 border-t-2 border-[var(--line)] pt-4 text-sm text-[var(--muted)]">
                  <label className="flex min-h-[44px] items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={openAccessMode}
                      onChange={(e) => setOpenAccessMode(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>
                      <span className="font-medium text-[var(--text)]">Open Access Study Mode</span>
                      <span className="block text-xs text-[var(--muted)]">
                        Unlock all {modules.length} modules, {allLessonsFlat.length} lessons, and{' '}
                        {totalQuizzesBank} quizzes immediately.
                      </span>
                    </span>
                  </label>

                  <label className="flex min-h-[44px] items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={leaderboardOptIn}
                      onChange={(e) => setLeaderboardOptIn(e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                    <span className="text-[var(--text)]">Show my rank and avatar on public standings</span>
                  </label>
                </div>

                <div className="space-y-3 border-t-2 border-[var(--line)] pt-4">
                  <div className="text-sm font-medium text-[var(--text)]">
                    Change Password (optional)
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password"
                      aria-label="Current password"
                      className={inputCls}
                    />
                    <input
                      type="password"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (min 8 chars)"
                      aria-label="New password"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="flex justify-end border-t-2 border-[var(--line)] pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="nw-arcade-btn-3d h-[48px] desk:h-[44px] px-5 text-[10px] whitespace-nowrap cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save settings'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
