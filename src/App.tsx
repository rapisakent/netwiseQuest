import {
  BarChart3,
  BookOpen,
  Cable,
  Camera,
  ClipboardCheck,
  Clock,
  LogOut,
  Search,
  UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest, clearSessionToken } from './api';
import { AdminApprovalsView } from './components/AdminApprovalsView';
import { AuthFlow } from './components/AuthFlow';
import type { LabSessionMode } from './components/CmdLabPanel';
import {
  AchievementBanner,
  AnimatedNumber,
  ChestModal,
  DailyRewardModal,
  LevelUpModal,
  NotificationDropdown,
  OnboardingOverlay,
  ParticleBurst,
} from './components/GamificationOverlays';
import { HomeView } from './components/HomeView';
import { InstructorStudioView, type StudioTab } from './components/InstructorStudioView';
import { LeaderboardView } from './components/LeaderboardView';
import { LessonPlayerView } from './components/LessonPlayerView';
import { LessonsView } from './components/LessonsView';
import { LoadingScreen } from './components/LoadingScreen';
import { NetWiseLogo } from './components/NetWiseLogo';
import { ProfileView } from './components/ProfileView';
import {
  QuizzesView,
  type QuizBattleSummary,
  type QuizLaunchRequest,
} from './components/QuizzesView';
import { RankAvatar } from './components/RankAvatar';
import { ShopView } from './components/ShopView';
import { SimulationLabView, type SimulationSubTab } from './components/SimulationLabView';
import { SystemGuideView } from './components/SystemGuideView';
import { TakeExamView } from './components/TakeExamView';
import { type PracticeMiniGameDef } from './data/arcadeEngagements';
import { CMD_SCENARIOS, type CmdScenario } from './data/cmdScenarios';
import { MODULES, getXpRankInfo } from './data/curriculum';
import {
  DEFAULT_WEEKLY_EVENTS,
  type BossDifficulty,
  type ChestTier,
  type DailyGoalPreset,
  type ShopItemDef,
  type WeeklyEventDef,
  getLeagueForPoints,
} from './data/gamificationData';
import { ALL_QUIZZES, MODULE_EXAMS } from './data/quizzes';
import { WIRING_CHALLENGES } from './data/wiringChallenges';
import type {
  ApprovedCatalogResponse,
  LeaderboardResponse,
  Lesson,
  Module,
  NotificationItem,
  QuizItem,
  UserProfile,
  UserProgress,
  WiringChallenge,
} from './types';
import {
  claimDailyLoginReward,
  claimSeasonPassTier,
  DEFAULT_GAME_STATE,
  type ChestOpenResult,
  type DuelRecord,
  evaluateAchievementsV2,
  fetchBackendGameState,
  type GameState,
  loadLocalGameState,
  openChest,
  type PowerUpBag,
  purchaseShopItem,
  pushLocalNotification,
  saveGameState,
  toggleEquipItem,
} from './utils/gameState';
import {
  loadLocalAvatar,
  processAvatarFile,
  saveLocalAvatar,
} from './utils/profilePhoto';
import {
  getManilaTodayString,
  getUserRankState,
  isModuleExamUnlocked,
  isModuleUnlocked,
  searchPlatformContent,
  type SearchHit,
} from './utils/progression';
import { loadSoundEnabled, playGameSound, saveSoundEnabled } from './utils/sound';
import {
  applyPalette,
  applyReduceMotion,
  getReduceMotionPreference,
  getStoredPaletteId,
  type PaletteId,
} from './utils/theme';

type NavTab =
  | 'home'
  | 'lessons'
  | 'practice'
  | 'simulation'
  | 'quizzes'
  | 'exams'
  | 'leaderboard'
  | 'system-guide'
  | 'profile'
  | 'shop'
  | 'studio-modules'
  | 'studio-quizzes'
  | 'studio-labs'
  | 'studio-students'
  | 'studio-analytics'
  | 'studio-proposals'
  | 'admin';

interface ArcadeToast {
  id: number;
  text: string;
  tone?: 'gold' | 'cyan' | 'pink';
}

const HASH_TO_STUDENT_TAB: Record<string, NavTab> = {
  '#home': 'home',
  '#modules': 'lessons',
  '#practice': 'practice',
  '#simulation-lab': 'simulation',
  '#quizzes': 'quizzes',
  '#take-exam': 'exams',
  '#leaderboards': 'leaderboard',
  '#how-it-works': 'system-guide',
  '#profile': 'profile',
  '#shop': 'shop',
};

const STUDENT_TAB_TO_HASH: Partial<Record<NavTab, string>> = {
  home: '#home',
  lessons: '#modules',
  practice: '#practice',
  simulation: '#simulation-lab',
  quizzes: '#quizzes',
  exams: '#take-exam',
  leaderboard: '#leaderboards',
  'system-guide': '#how-it-works',
  profile: '#profile',
  shop: '#shop',
};

function resolveHashToStudentTab(hash: string): NavTab {
  const clean = hash.trim().toLowerCase();
  return HASH_TO_STUDENT_TAB[clean] || 'home';
}

const STUDENT_NAV_ITEMS: Array<{ id: NavTab; label: string; emoji: string }> = [
  { id: 'home', label: 'Home', emoji: '🏠' },
  { id: 'lessons', label: 'Modules', emoji: '📖' },
  { id: 'practice', label: 'Practice', emoji: '🧪' },
  { id: 'simulation', label: 'Simulation Lab', emoji: '🔌' },
  { id: 'quizzes', label: 'Quizzes', emoji: '📋' },
  { id: 'exams', label: 'Take Exam', emoji: '🎓' },
  { id: 'leaderboard', label: 'Leaderboards', emoji: '🏆' },
  { id: 'system-guide', label: 'How It Works', emoji: '❓' },
  { id: 'profile', label: 'Profile', emoji: '👤' },
  { id: 'shop', label: 'Shop', emoji: '🛒' },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [progress, setProgress] = useState<UserProgress | null>(null);

  const [catalog, setCatalog] = useState<ApprovedCatalogResponse>({
    customModules: [],
    customLessonsByModule: {},
    approvedModuleEdits: {},
    approvedLessonEdits: {},
    approvedQuizEdits: {},
    approvedCustomQuizzes: [],
    approvedWiringEdits: {},
    approvedCustomWiring: [],
    approvedCmdEdits: {},
    approvedCustomCmd: [],
  });

  const [activeTab, setActiveTab] = useState<NavTab>(() =>
    typeof window !== 'undefined' && window.location.hash
      ? resolveHashToStudentTab(window.location.hash)
      : 'home'
  );
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [expandedModuleId, setExpandedModuleId] = useState<string>(MODULES[0].id);
  const [quizLaunch, setQuizLaunch] = useState<QuizLaunchRequest | null>(null);
  const [examLaunchModuleId, setExamLaunchModuleId] = useState<string | null>(null);
  const [activeSimId, setActiveSimId] = useState<string | null>(null);
  const [simSubTab, setSimSubTab] = useState<SimulationSubTab>('wiring');
  const [activePracticeSimId, setActivePracticeSimId] = useState<string | null>(null);
  const [practiceSubTab, setPracticeSubTab] = useState<SimulationSubTab>('drills');
  const [leaderboardRefresh, setLeaderboardRefresh] = useState(0);
  const [myLeaderboardRank, setMyLeaderboardRank] = useState<number | undefined>(undefined);
  const [paletteId, setPaletteId] = useState<PaletteId>(() => getStoredPaletteId());
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [uploadingTopPhoto, setUploadingTopPhoto] = useState(false);

  const [gameState, setGameState] = useState<GameState>(() => loadLocalGameState('default'));
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const [serverNotifications, setServerNotifications] = useState<NotificationItem[]>([]);
  const [activeWeeklyEvent, setActiveWeeklyEvent] = useState<WeeklyEventDef>(
    DEFAULT_WEEKLY_EVENTS[0]
  );

  const [dailyRewardOpen, setDailyRewardOpen] = useState(false);
  const [chestModalOpen, setChestModalOpen] = useState(false);
  const [lastChestResult, setLastChestResult] = useState<ChestOpenResult | null>(null);
  const [levelUpModalInfo, setLevelUpModalInfo] = useState<{
    level: number;
    title: string;
    bonusCoins: number;
    bonusChest?: ChestTier;
  } | null>(null);
  const [bannerAchievementId, setBannerAchievementId] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [particleKey, setParticleKey] = useState(0);

  const [toasts, setToasts] = useState<ArcadeToast[]>([]);
  const prevRankLevelRef = useRef<number | null>(null);
  const dailyAutoPromptedForUserRef = useRef<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);
  const topPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const notifBoxRef = useRef<HTMLDivElement | null>(null);

  const pushToast = useCallback(
    (text: string, tone: ArcadeToast['tone'] = 'gold') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  useEffect(() => {
    applyPalette(paletteId);
    applyReduceMotion(getReduceMotionPreference());
  }, [paletteId]);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await apiRequest<ApprovedCatalogResponse>('/api/courses/catalog');
      setCatalog({
        customModules: res.customModules || [],
        customLessonsByModule: res.customLessonsByModule || {},
        approvedModuleEdits: res.approvedModuleEdits || {},
        approvedLessonEdits: res.approvedLessonEdits || {},
        approvedQuizEdits: res.approvedQuizEdits || {},
        approvedCustomQuizzes: res.approvedCustomQuizzes || [],
        approvedWiringEdits: res.approvedWiringEdits || {},
        approvedCustomWiring: res.approvedCustomWiring || [],
        approvedCmdEdits: res.approvedCmdEdits || {},
        approvedCustomCmd: res.approvedCustomCmd || [],
      });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ user: UserProfile; progress: UserProgress }>('/api/auth/me')
      .then((res) => {
        if (!active) return;
        const localAv = loadLocalAvatar(res.user.id);
        const hydratedUser =
          !res.user.avatarUrl && localAv ? { ...res.user, avatarUrl: localAv } : res.user;
        setUser(hydratedUser);
        setProgress(res.progress);
        if (hydratedUser.role === 'admin') {
          setActiveTab('admin');
        } else if (hydratedUser.role === 'instructor') {
          setActiveTab('studio-modules');
        } else {
          const fromHash =
            typeof window !== 'undefined' && window.location.hash
              ? resolveHashToStudentTab(window.location.hash)
              : 'home';
          setActiveTab(fromHash);
        }
      })
      .catch(() => {
        // show login portal
      })
      .finally(() => {
        if (active) setSessionChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate GameState + server notifications + admin weekly event per signed-in user
  useEffect(() => {
    if (!user) return;
    let active = true;
    const local = loadLocalGameState(user.id);
    setGameState(local);
    prevRankLevelRef.current = null;
    dailyAutoPromptedForUserRef.current = null;

    if (user.role === 'student') {
      void fetchBackendGameState(user.id).then((hydrated) => {
        if (!active) return;
        setGameState(hydrated);
      });
      void apiRequest<{ notifications: NotificationItem[] }>('/api/notifications')
        .then((res) => {
          if (active && Array.isArray(res.notifications)) {
            setServerNotifications(res.notifications);
          }
        })
        .catch(() => {});
      void apiRequest<{ config?: { activeEvent?: WeeklyEventDef } | null }>('/api/game/admin-config')
        .then((res) => {
          if (active && res?.config?.activeEvent) {
            setActiveWeeklyEvent(res.config.activeEvent);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);

  // Auto-open onboarding (once) or Daily Reward modal once per Manila day
  useEffect(() => {
    if (!user || user.role !== 'student' || showSplash || !sessionChecked) return;
    const autostart =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1';

    if (!gameState.tutorialDone && !autostart) {
      setOnboardingOpen(true);
      return;
    }

    if (
      !onboardingOpen &&
      !autostart &&
      dailyAutoPromptedForUserRef.current !== user.id &&
      gameState.dailyReward.lastClaimDate !== getManilaTodayString()
    ) {
      dailyAutoPromptedForUserRef.current = user.id;
      const t = window.setTimeout(() => setDailyRewardOpen(true), 250);
      return () => window.clearTimeout(t);
    }
  }, [
    user,
    showSplash,
    sessionChecked,
    gameState.tutorialDone,
    gameState.dailyReward.lastClaimDate,
    onboardingOpen,
  ]);

  // Hashchange sync for student routes
  useEffect(() => {
    if (!user || user.role !== 'student') return;
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (!hash) return;
      const mapped = HASH_TO_STUDENT_TAB[hash.toLowerCase()];
      if (!mapped) {
        window.history.replaceState(null, '', '#home');
        setActiveTab('home');
      } else {
        setActiveTab(mapped);
      }
      setOpenLessonId(null);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [user]);

  useEffect(() => {
    if (!user || user.role !== 'student') return;
    const desiredHash = STUDENT_TAB_TO_HASH[activeTab];
    if (desiredHash && window.location.hash.toLowerCase() !== desiredHash) {
      window.history.replaceState(null, '', desiredHash);
    }
  }, [activeTab, user]);

  useEffect(() => {
    if (!user) {
      setMyLeaderboardRank(undefined);
      return;
    }
    void refreshCatalog();
    if (user.role === 'student') {
      apiRequest<LeaderboardResponse>('/api/leaderboard?scope=global')
        .then((res) => {
          setMyLeaderboardRank(res.myRankCard?.rank);
        })
        .catch(() => {});
    } else {
      setMyLeaderboardRank(undefined);
    }
  }, [user, refreshCatalog, leaderboardRefresh]);

  // Keyboard shortcuts: 1-9 views, / focuses search, Escape closes search
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifBoxRef.current && !notifBoxRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileSearchOpen(false);
        setNotifOpen(false);
        return;
      }

      if (!user || user.role !== 'student') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase() || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        if (window.innerWidth < 640) {
          setMobileSearchOpen(true);
          window.setTimeout(() => mobileSearchInputRef.current?.focus(), 40);
        } else {
          searchInputRef.current?.focus();
        }
        setSearchOpen(true);
        return;
      }

      if (e.key === '0') {
        const shopItem = STUDENT_NAV_ITEMS.find((it) => it.id === 'shop');
        if (shopItem) {
          e.preventDefault();
          setActiveTab('shop');
          setOpenLessonId(null);
        }
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= 9 && Number.isInteger(num)) {
        const navItem = STUDENT_NAV_ITEMS[num - 1];
        if (navItem) {
          e.preventDefault();
          setActiveTab(navItem.id);
          setOpenLessonId(null);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [user]);

  const allModules = useMemo<Module[]>(() => {
    const applyLessonPatch = (lesson: Lesson): Lesson => {
      const patch = catalog.approvedLessonEdits[lesson.id];
      return patch ? { ...lesson, ...patch } : lesson;
    };

    const baseList = [...MODULES, ...catalog.customModules];
    return baseList.map((m) => {
      const modPatch = catalog.approvedModuleEdits[m.id];
      const extraLessons = catalog.customLessonsByModule[m.id] || [];
      const mergedLessons = [...m.lessons, ...extraLessons].map(applyLessonPatch);
      return {
        ...m,
        ...(modPatch || {}),
        lessons: mergedLessons,
      };
    });
  }, [catalog]);

  const allQuizzes = useMemo<QuizItem[]>(() => {
    const patchedBuiltIn = ALL_QUIZZES.map((q) => {
      const patch = catalog.approvedQuizEdits[q.id];
      return patch ? { ...q, ...patch } : q;
    });
    const patchedCustom = catalog.approvedCustomQuizzes.map((q) => {
      const patch = catalog.approvedQuizEdits[q.id];
      return patch ? { ...q, ...patch } : q;
    });
    return [...patchedBuiltIn, ...patchedCustom];
  }, [catalog]);

  const allWiringChallenges = useMemo<WiringChallenge[]>(() => {
    const patchedBuiltIn = WIRING_CHALLENGES.map((w) => {
      const patch = catalog.approvedWiringEdits[w.id];
      return patch ? { ...w, ...patch } : w;
    });
    const patchedCustom = catalog.approvedCustomWiring.map((w) => {
      const patch = catalog.approvedWiringEdits[w.id];
      return patch ? { ...w, ...patch } : w;
    });
    return [...patchedBuiltIn, ...patchedCustom];
  }, [catalog]);

  const allCmdScenarios = useMemo<CmdScenario[]>(() => {
    const patchedBuiltIn = CMD_SCENARIOS.map((c) => {
      const patch = catalog.approvedCmdEdits[c.id] as Partial<CmdScenario> | undefined;
      return patch ? { ...c, ...patch } : c;
    });
    const customList = catalog.approvedCustomCmd as unknown as CmdScenario[];
    const patchedCustom = customList.map((c) => {
      const patch = catalog.approvedCmdEdits[c.id] as Partial<CmdScenario> | undefined;
      return patch ? { ...c, ...patch } : c;
    });
    return [...patchedBuiltIn, ...patchedCustom];
  }, [catalog]);

  const staffNavItems = useMemo(() => {
    if (user?.role === 'admin') {
      return [{ id: 'admin' as NavTab, label: 'Instructor Requests', icon: UserCheck }];
    }
    if (user?.role === 'instructor') {
      return [
        { id: 'studio-modules' as NavTab, label: 'Modules & Lessons', icon: BookOpen },
        { id: 'studio-quizzes' as NavTab, label: 'Quizzes & Exams', icon: ClipboardCheck },
        { id: 'studio-labs' as NavTab, label: 'Simulation Labs', icon: Cable },
        { id: 'studio-students' as NavTab, label: 'Student Requests', icon: UserCheck },
        { id: 'studio-analytics' as NavTab, label: 'Analytics & Grading', icon: BarChart3 },
        { id: 'studio-proposals' as NavTab, label: 'Published Content', icon: Clock },
      ];
    }
    return [];
  }, [user?.role]);

  const searchHits = useMemo(
    () => searchPlatformContent(searchQuery, allModules),
    [searchQuery, allModules]
  );

  const pendingQuizGroupsCount = useMemo(() => {
    if (!progress) return 0;
    let pending = 0;
    for (const mod of allModules) {
      for (const les of mod.lessons) {
        const lqs = allQuizzes.filter(
          (q) => q.moduleId === mod.id && q.lessonId === les.id && q.kind === 'lesson'
        );
        if (lqs.length > 0 && !lqs.every((q) => Boolean(progress.bestQuizScores[q.id]))) {
          pending += 1;
        }
      }
      const rqs = allQuizzes.filter((q) => q.moduleId === mod.id && q.kind === 'review');
      if (rqs.length > 0 && !rqs.every((q) => Boolean(progress.bestQuizScores[q.id]))) {
        pending += 1;
      }
    }
    return pending;
  }, [allModules, allQuizzes, progress]);

  const anyExamUnlocked = useMemo(() => {
    if (!user || !progress) return false;
    return MODULE_EXAMS.some(
      (ex) => isModuleExamUnlocked(ex.moduleId, allModules, progress, user).unlocked
    );
  }, [allModules, progress, user]);

  const baseTotalPoints = progress ? getUserRankState(progress).totalPoints : 0;
  const effectiveTotalPoints = baseTotalPoints + gameState.bonusXp;
  const currentRank = getXpRankInfo(effectiveTotalPoints);

  const commitGameState = useCallback(
    (updater: (prev: GameState) => GameState) => {
      setGameState((prev) => {
        const next = updater(prev);
        if (user) saveGameState(next, user.id);
        return next;
      });
    },
    [user]
  );

  // Detect rank level-up -> play SFX + confetti + modal + bonus coins/chest
  useEffect(() => {
    if (!user || user.role !== 'student') return;
    if (prevRankLevelRef.current === null) {
      prevRankLevelRef.current = currentRank.level;
      return;
    }
    if (currentRank.level > prevRankLevelRef.current) {
      const bonusCoins = 15 + currentRank.level * 5;
      const bonusChest: ChestTier | undefined = currentRank.level >= 3 ? 'rare' : undefined;
      prevRankLevelRef.current = currentRank.level;
      setParticleKey((k) => k + 1);
      playGameSound('levelup', soundEnabled);
      setLevelUpModalInfo({
        level: currentRank.level,
        title: currentRank.title,
        bonusCoins,
        bonusChest,
      });
      commitGameState((prev) => ({
        ...prev,
        coins: prev.coins + bonusCoins,
        chests: bonusChest
          ? { ...prev.chests, [bonusChest]: (prev.chests[bonusChest] || 0) + 1 }
          : prev.chests,
        league: getLeagueForPoints(effectiveTotalPoints),
        notifications: pushLocalNotification(
          prev.notifications,
          '⭐',
          `Level Up: LV ${currentRank.level} ${currentRank.title}`,
          `Earned +${bonusCoins} 🪙${bonusChest ? ` + 1 🎁 ${bonusChest} Chest` : ''}`
        ),
      }));
    }
  }, [currentRank.level, currentRank.title, user, soundEnabled, effectiveTotalPoints, commitGameState]);

  // Evaluate Achievements 2.0 whenever progress or key gamification milestones update
  useEffect(() => {
    if (!user || user.role !== 'student' || !progress) return;
    const result = evaluateAchievementsV2(
      gameState,
      progress,
      allModules,
      user,
      effectiveTotalPoints
    );
    if (result.newlyUnlockedIds.length > 0) {
      saveGameState(result.nextState, user.id);
      setGameState(result.nextState);
      setBannerAchievementId(result.newlyUnlockedIds[0]);
      setParticleKey((k) => k + 1);
      playGameSound('badge', soundEnabled);
      window.setTimeout(() => {
        setBannerAchievementId((cur) =>
          cur === result.newlyUnlockedIds[0] ? null : cur
        );
      }, 4500);
    }
  }, [
    user,
    progress,
    allModules,
    effectiveTotalPoints,
    gameState.coins,
    gameState.chestsOpened,
    gameState.duels.length,
    gameState.inventory.length,
    gameState.hardBossDefeated,
    gameState.maxComboAchieved,
    gameState.completedMiniGames.length,
    gameState.streak,
    soundEnabled,
  ]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    saveSoundEnabled(next);
    commitGameState((prev) => ({ ...prev, soundEnabled: next }));
    if (next) playGameSound('click', true);
  };

  const awardEngagementXp = useCallback(
    (
      kind: 'quest' | 'minigame',
      itemId: string,
      xpReward: number,
      label?: string
    ) => {
      if (!user) return;
      const today = getManilaTodayString();
      setGameState((prev) => {
        const baseQuests = prev.dailyDate === today ? prev.completedQuests : [];
        if (kind === 'quest' && baseQuests.includes(itemId)) {
          return prev;
        }
        if (kind === 'minigame' && prev.completedMiniGames.includes(itemId)) {
          pushToast(`✔ ${label || 'Mini-game'} replayed!`, 'cyan');
          return prev;
        }
        const coinReward = kind === 'quest' ? 8 : 10;
        const nextState: GameState = {
          ...prev,
          bonusXp: prev.bonusXp + xpReward,
          coins: prev.coins + coinReward,
          dailyDate: today,
          dailyXpEarned: (prev.dailyDate === today ? prev.dailyXpEarned : 0) + xpReward,
          completedQuests: kind === 'quest' ? [...baseQuests, itemId] : baseQuests,
          completedMiniGames:
            kind === 'minigame' ? [...prev.completedMiniGames, itemId] : prev.completedMiniGames,
          eventProgress: {
            ...prev.eventProgress,
            [activeWeeklyEvent.id]: (prev.eventProgress[activeWeeklyEvent.id] || 0) + 1,
          },
          notifications: pushLocalNotification(
            prev.notifications,
            kind === 'quest' ? '🎯' : '🕹️',
            kind === 'quest' ? 'Daily Quest Complete' : `${label || 'Mini-Game'} Cleared`,
            `+${xpReward} XP · +${coinReward} 🪙`
          ),
        };
        saveGameState(nextState, user.id);
        pushToast(`★ +${xpReward} XP · +${coinReward} 🪙`, 'gold');
        setParticleKey((k) => k + 1);
        playGameSound('coin', soundEnabled);
        return nextState;
      });
    },
    [user, activeWeeklyEvent.id, pushToast, soundEnabled]
  );

  const handleClaimDailyReward = () => {
    const today = getManilaTodayString();
    const res = claimDailyLoginReward(gameState, today);
    if (!res) return;
    if (user) saveGameState(res.nextState, user.id);
    setGameState(res.nextState);
    setParticleKey((k) => k + 1);
    playGameSound('coin', soundEnabled);
    pushToast(`📅 DAY ${res.claimedDay} CLAIMED: ${res.rewardLabel}`, 'gold');
  };

  const handleOpenChest = (tier: ChestTier) => {
    const res = openChest(gameState, tier);
    if (!res) return;
    if (user) saveGameState(res.nextState, user.id);
    setGameState(res.nextState);
    setLastChestResult(res);
    setParticleKey((k) => k + 1);
    playGameSound('chest', soundEnabled);
  };

  const handleBuyShopItem = (item: ShopItemDef) => {
    const res = purchaseShopItem(gameState, item, currentRank.level);
    if (!res.ok) {
      pushToast(`⚠️ ${res.error}`, 'pink');
      return;
    }
    if (user) saveGameState(res.nextState, user.id);
    setGameState(res.nextState);
    setParticleKey((k) => k + 1);
    playGameSound('coin', soundEnabled);
    pushToast(`🛒 ${res.message}`, 'cyan');
  };

  const handleToggleEquipItem = (item: ShopItemDef) => {
    commitGameState((prev) => toggleEquipItem(prev, item));
    playGameSound('click', soundEnabled);
  };

  const handleConsumePowerUp = (key: keyof PowerUpBag): boolean => {
    if ((gameState.powerUps[key] || 0) <= 0) return false;
    commitGameState((prev) => ({
      ...prev,
      powerUps: {
        ...prev.powerUps,
        [key]: Math.max(0, (prev.powerUps[key] || 0) - 1),
      },
    }));
    playGameSound('click', soundEnabled);
    return true;
  };

  const handleBattleComplete = (summary: QuizBattleSummary) => {
    commitGameState((prev) => {
      const mergedMistakes = Array.from(
        new Set([...prev.mistakeBank, ...summary.wrongQuizIds])
      ).slice(-40);
      return {
        ...prev,
        bonusXp: prev.bonusXp + summary.comboBonusXp,
        coins: prev.coins + summary.coinsEarned,
        dailyXpEarned: prev.dailyXpEarned + summary.comboBonusXp + summary.correctCount * 10,
        maxComboAchieved: Math.max(prev.maxComboAchieved, summary.maxCombo),
        mistakeBank: mergedMistakes,
        eventProgress: {
          ...prev.eventProgress,
          [activeWeeklyEvent.id]: (prev.eventProgress[activeWeeklyEvent.id] || 0) + 1,
        },
        notifications: pushLocalNotification(
          prev.notifications,
          summary.stars >= 2 ? '⭐' : '⚔️',
          `Quiz Battle Finished (${summary.percentage}%)`,
          `+${summary.coinsEarned} 🪙 · Max Combo x${summary.maxCombo}${
            summary.comboBonusXp > 0 ? ` · +${summary.comboBonusXp} Combo XP` : ''
          }`
        ),
      };
    });
    if (summary.stars >= 2) {
      setParticleKey((k) => k + 1);
    }
    pushToast(`⚔️ BATTLE CLEAR! +${summary.coinsEarned} 🪙`, 'gold');
  };

  const handleBossExamCompleted = (info: {
    difficulty: BossDifficulty;
    passed: boolean;
    percentage: number;
    moduleId: string;
  }) => {
    if (!info.passed) {
      playGameSound('wrong', soundEnabled);
      pushToast('💔 BOSS SURVIVED! Review module notes and retry.', 'pink');
      return;
    }
    const bonusXp = info.difficulty === 'hard' ? 250 : 100;
    const bonusCoins = info.difficulty === 'hard' ? 75 : 35;
    const chestTier: ChestTier = info.difficulty === 'hard' ? 'legendary' : 'rare';
    const nextChests = {
      ...gameState.chests,
      [chestTier]: (gameState.chests[chestTier] || 0) + 1,
    };
    const nextInventory =
      info.difficulty === 'hard' && !gameState.inventory.includes('title-boss-slayer')
        ? [...gameState.inventory, 'title-boss-slayer']
        : gameState.inventory;

    commitGameState((prev) => ({
      ...prev,
      bonusXp: prev.bonusXp + bonusXp,
      coins: prev.coins + bonusCoins,
      dailyXpEarned: prev.dailyXpEarned + bonusXp,
      chests: nextChests,
      inventory: nextInventory,
      easyBossDefeated: prev.easyBossDefeated || info.difficulty === 'easy',
      hardBossDefeated: prev.hardBossDefeated || info.difficulty === 'hard',
      notifications: pushLocalNotification(
        prev.notifications,
        info.difficulty === 'hard' ? '👹' : '🐣',
        `${info.difficulty === 'hard' ? 'Hard' : 'Easy'} Boss Defeated!`,
        `+${bonusXp} XP · +${bonusCoins} 🪙 · +1 🎁 ${chestTier.toUpperCase()} Chest`
      ),
    }));
    setParticleKey((k) => k + 1);
    playGameSound('levelup', soundEnabled);
    pushToast(`👹 BOSS DEFEATED! +${bonusXp} XP · +${bonusCoins} 🪙`, 'gold');
  };

  const handleCompleteDuel = (duel: DuelRecord) => {
    const won = duel.status === 'won';
    const xp = won ? 35 : 15;
    const coins = won ? 12 : 4;
    commitGameState((prev) => ({
      ...prev,
      bonusXp: prev.bonusXp + xp,
      coins: prev.coins + coins,
      dailyXpEarned: prev.dailyXpEarned + xp,
      duels: [duel, ...prev.duels].slice(0, 20),
      notifications: pushLocalNotification(
        prev.notifications,
        '⚔️',
        `Duel vs ${duel.opponentName}: ${duel.status.toUpperCase()}`,
        `Score ${duel.myScore}–${duel.opponentScore} · +${xp} XP · +${coins} 🪙`
      ),
    }));
    setParticleKey((k) => k + 1);
    playGameSound(won ? 'correct' : 'coin', soundEnabled);
    pushToast(`⚔️ DUEL ${duel.status.toUpperCase()}! +${xp} XP · +${coins} 🪙`, 'cyan');
  };

  const handleClaimSeasonTier = (tier: number) => {
    const updated = claimSeasonPassTier(gameState, tier, effectiveTotalPoints);
    if (!updated) return;
    if (user) saveGameState(updated, user.id);
    setGameState(updated);
    setParticleKey((k) => k + 1);
    playGameSound('chest', soundEnabled);
    pushToast(`🎫 SEASON TIER ${tier} REWARD CLAIMED!`, 'gold');
  };

  const handleClaimEventReward = (evt: WeeklyEventDef) => {
    if (gameState.claimedEvents.includes(evt.id)) return;
    commitGameState((prev) => ({
      ...prev,
      coins: prev.coins + evt.rewardCoins,
      chests: {
        ...prev.chests,
        [evt.rewardChest]: (prev.chests[evt.rewardChest] || 0) + 1,
      },
      claimedEvents: [...prev.claimedEvents, evt.id],
      notifications: pushLocalNotification(
        prev.notifications,
        evt.emoji,
        `Event Complete: ${evt.title}`,
        `+${evt.rewardCoins} 🪙 + 1 🎁 ${evt.rewardChest.toUpperCase()} Chest!`
      ),
    }));
    setParticleKey((k) => k + 1);
    playGameSound('chest', soundEnabled);
    pushToast(`🎉 ${evt.title} REWARD CLAIMED!`, 'gold');
  };

  const handleResolveMistake = (quizId: string) => {
    commitGameState((prev) => ({
      ...prev,
      mistakeBank: prev.mistakeBank.filter((id) => id !== quizId),
      resolvedMistakes: Array.from(new Set([...prev.resolvedMistakes, quizId])),
      bonusXp: prev.bonusXp + 15,
      coins: prev.coins + 4,
      dailyXpEarned: prev.dailyXpEarned + 15,
    }));
    setParticleKey((k) => k + 1);
    playGameSound('correct', soundEnabled);
    pushToast('💡 MISTAKE MASTERED! +15 XP · +4 🪙', 'cyan');
  };

  const handleTogglePinBadge = (achId: string) => {
    commitGameState((prev) => {
      const exists = prev.pinnedBadges.includes(achId);
      const pinnedBadges = exists
        ? prev.pinnedBadges.filter((id) => id !== achId)
        : [...prev.pinnedBadges.slice(-2), achId];
      return { ...prev, pinnedBadges };
    });
  };

  const handleMarkAllNotificationsRead = () => {
    commitGameState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    setServerNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    void apiRequest('/api/notifications/read', {
      method: 'POST',
      body: { all: true },
    }).catch(() => {});
  };

  const handleAuthenticated = (u: UserProfile, p: UserProgress) => {
    const localAv = loadLocalAvatar(u.id);
    const hydrated = !u.avatarUrl && localAv ? { ...u, avatarUrl: localAv } : u;
    setUser(hydrated);
    setProgress(p);
    setActiveTab(
      hydrated.role === 'admin'
        ? 'admin'
        : hydrated.role === 'instructor'
          ? 'studio-modules'
          : 'home'
    );
    setOpenLessonId(null);
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearSessionToken();
    setUser(null);
    setProgress(null);
    setOpenLessonId(null);
    setActiveTab('home');
    if (typeof window !== 'undefined' && window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleProgressUpdated = (next: UserProgress) => {
    const prevPts = progress ? getUserRankState(progress).totalPoints : 0;
    const nextPts = getUserRankState(next).totalPoints;
    const xpGain = Math.max(0, nextPts - prevPts);
    const newLessons = Math.max(
      0,
      next.completedLessons.length - (progress?.completedLessons.length || 0)
    );
    const newLabs = Math.max(
      0,
      Object.keys(next.wiringScores || {}).length +
        Object.keys(next.cmdScores || {}).length -
        (Object.keys(progress?.wiringScores || {}).length +
          Object.keys(progress?.cmdScores || {}).length)
    );
    const coinsDelta = newLessons * 5 + newLabs * 10;
    const rewardRareChest = newLabs > 0 && (Object.keys(next.wiringScores || {}).length + Object.keys(next.cmdScores || {}).length) % 3 === 0;

    if (xpGain > 0 || coinsDelta > 0) {
      commitGameState((prev) => ({
        ...prev,
        coins: prev.coins + coinsDelta,
        dailyXpEarned: prev.dailyXpEarned + xpGain,
        chests: rewardRareChest
          ? { ...prev.chests, rare: (prev.chests.rare || 0) + 1 }
          : prev.chests,
        eventProgress: {
          ...prev.eventProgress,
          [activeWeeklyEvent.id]:
            (prev.eventProgress[activeWeeklyEvent.id] || 0) + newLessons + newLabs,
        },
      }));
      pushToast(
        `★ +${xpGain} XP${coinsDelta > 0 ? ` · +${coinsDelta} 🪙` : ''}`,
        'gold'
      );
      playGameSound('coin', soundEnabled);
    }
    setProgress(next);
    setLeaderboardRefresh((c) => c + 1);
  };

  const handleNavigateTab = (tab: NavTab) => {
    setActiveTab(tab);
    setOpenLessonId(null);
  };

  useEffect(() => {
    if (!user || typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, openLessonId, user]);

  const openLesson = (lessonId: string) => {
    const mod = allModules.find((m) => m.lessons.some((l) => l.id === lessonId));
    if (mod) setExpandedModuleId(mod.id);
    setOpenLessonId(lessonId);
    setActiveTab('lessons');
  };

  const openModuleInLessons = (moduleId: string) => {
    setExpandedModuleId(moduleId);
    setOpenLessonId(null);
    setActiveTab('lessons');
  };

  const handleLaunchQuiz = (req: QuizLaunchRequest) => {
    setQuizLaunch(req);
    setOpenLessonId(null);
    setActiveTab('quizzes');
  };

  const handleOpenExam = (moduleId?: string | null) => {
    setOpenLessonId(null);
    setExamLaunchModuleId(moduleId || null);
    setActiveTab('exams');
  };

  const handleOpenSimulation = (challengeId?: string, mode: LabSessionMode = 'practice') => {
    setOpenLessonId(null);
    const sub: SimulationSubTab = challengeId
      ? challengeId.startsWith('cmd-')
        ? 'cmd'
        : 'wiring'
      : mode === 'practice'
        ? 'drills'
        : 'wiring';
    if (mode === 'practice') {
      setPracticeSubTab(sub);
      setActivePracticeSimId(challengeId || null);
      setActiveTab('practice');
    } else {
      setSimSubTab(sub === 'drills' ? 'wiring' : sub);
      setActiveSimId(challengeId || null);
      setActiveTab('simulation');
    }
  };

  const handleSelectSearchHit = (hit: SearchHit) => {
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setSearchQuery('');
    if (hit.type === 'lesson') {
      openLesson(hit.id);
    } else if (hit.type === 'simulation') {
      handleOpenSimulation(hit.id, 'testing');
    } else if (hit.type === 'exam') {
      handleOpenExam(hit.moduleId);
    } else {
      handleLaunchQuiz({ mode: 'single', quizId: hit.id });
    }
  };

  const handleTopAvatarPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    setUploadingTopPhoto(true);
    try {
      const compressed = await processAvatarFile(file);
      saveLocalAvatar(user.id, compressed);
      setUser((prev) => (prev ? { ...prev, avatarUrl: compressed } : prev));
      try {
        const res = await apiRequest<{ user: UserProfile }>('/api/profile', {
          method: 'PATCH',
          body: { avatarUrl: compressed },
        });
        setUser({ ...res.user, avatarUrl: res.user.avatarUrl || compressed });
      } catch {
        // local cache still synced
      }
      setLeaderboardRefresh((c) => c + 1);
      pushToast('📷 PROFILE PHOTO UPDATED', 'cyan');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to upload photo', 'pink');
    } finally {
      setUploadingTopPhoto(false);
    }
  };

  if (showSplash || !sessionChecked) {
    return <LoadingScreen onComplete={handleSplashComplete} />;
  }

  if (!user || !progress) {
    return <AuthFlow initialMode="login" onAuthenticated={handleAuthenticated} />;
  }

  const effectiveAvatarUrl = user.avatarUrl || loadLocalAvatar(user.id) || undefined;
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  const activeLessonEntry = openLessonId
    ? allModules
        .map((m) => ({
          module: m,
          lesson: m.lessons.find((l) => l.id === openLessonId),
        }))
        .find((entry) => Boolean(entry.lesson))
    : null;

  const homeTarget: NavTab =
    user.role === 'admin'
      ? 'admin'
      : user.role === 'instructor'
        ? 'studio-modules'
        : 'home';

  const module2Unlocked = isModuleUnlocked(2, allModules, progress, user);
  const totalChestsCount = Object.values(gameState.chests).reduce((s, n) => s + (n || 0), 0);
  const unreadNotifCount =
    gameState.notifications.filter((n) => !n.read).length +
    serverNotifications.filter((n) => !n.read).length;
  const dailyRewardUnclaimed = gameState.dailyReward.lastClaimDate !== getManilaTodayString();
  const streakGlowStyle =
    gameState.streak >= 30
      ? 'shadow-[0_0_16px_rgba(255,94,200,0.65)] border-[var(--pink)]'
      : gameState.streak >= 14
        ? 'shadow-[0_0_14px_rgba(255,210,74,0.6)] border-[var(--gold)]'
        : gameState.streak >= 7
          ? 'shadow-[0_0_10px_rgba(79,216,240,0.5)] border-[var(--link)]'
          : gameState.streak >= 3
            ? 'shadow-[0_0_8px_rgba(255,210,74,0.35)] border-[var(--gold)]'
            : 'border-[var(--line)]';

  const renderSearchResults = () => {
    if (!searchOpen || searchQuery.trim().length === 0) return null;
    return (
      <div className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto border-2 border-[var(--line)] bg-[var(--panel)] shadow-[5px_5px_0_#000]">
        {searchHits.length === 0 ? (
          <div className="px-4 py-3 text-sm text-[var(--muted)]">
            No matching modules, quizzes, or labs found.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {searchHits.map((hit) => (
              <button
                key={`${hit.type}-${hit.id}`}
                type="button"
                onClick={() => handleSelectSearchHit(hit)}
                className="flex w-full min-h-[44px] items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--field)] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[var(--text)]">
                    {hit.title}
                  </div>
                  <div className="truncate text-xs text-[var(--muted)]">{hit.subtitle}</div>
                </div>
                <span className="shrink-0 text-xs font-medium text-[var(--link)] capitalize">
                  {hit.type}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="nw-arcade-shell min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-row">
      {/* Persistent Left Sidebar: collapsed icon-only on <900px, full labels + badges on >=900px */}
      <aside className="no-print sticky top-0 h-screen flex w-[64px] desk:w-[240px] shrink-0 flex-col bg-[var(--side)] border-r-2 border-[var(--line)]">
        <div className="h-16 shrink-0 border-b-2 border-[var(--line)] px-2 desk:px-5 flex items-center justify-center desk:justify-start">
          <button
            type="button"
            onClick={() => handleNavigateTab(homeTarget)}
            className="cursor-pointer text-left block"
            aria-label="NetWise Home"
          >
            <span className="desk:hidden">
              <NetWiseLogo width={48} animated />
            </span>
            <span className="hidden desk:block">
              <NetWiseLogo width={150} animated />
            </span>
          </button>
        </div>

        <nav aria-label="Primary Navigation" className="flex-1 space-y-1.5 overflow-y-auto p-1.5 desk:p-3">
          {user.role === 'student'
            ? STUDENT_NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;

                // B1: Sidebar menu badges (hidden when collapsed < desk)
                let badgeText: string | null = null;
                let badgeTone: 'pink' | 'gold' = 'pink';
                if (item.id === 'practice') {
                  badgeText = 'NEW';
                  badgeTone = 'pink';
                } else if (item.id === 'quizzes' && pendingQuizGroupsCount > 0) {
                  badgeText = String(pendingQuizGroupsCount);
                  badgeTone = 'pink';
                } else if (item.id === 'exams' && !anyExamUnlocked) {
                  badgeText = '🔒';
                  badgeTone = 'gold';
                } else if (item.id === 'leaderboard' && typeof myLeaderboardRank === 'number') {
                  badgeText = `#${myLeaderboardRank}`;
                  badgeTone = 'gold';
                } else if (item.id === 'shop' && gameState.coins > 0) {
                  badgeText = `${gameState.coins}🪙`;
                  badgeTone = 'gold';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => handleNavigateTab(item.id)}
                    className={`flex w-full min-h-[44px] items-center justify-center desk:justify-between gap-2 rounded-none px-1.5 desk:px-3 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-white shadow-[0_0_16px_rgba(108,75,240,0.55),inset_0_2px_0_rgba(255,255,255,0.28),0_3px_0_#351ea8]'
                        : 'text-[var(--muted)] hover:bg-[var(--panel)] hover:text-[var(--text)] hover:shadow-[inset_0_0_0_2px_var(--link)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {active && (
                        <span
                          aria-hidden="true"
                          className="hidden desk:inline nw-arcade-pixel text-[9px] text-[var(--link)] shrink-0"
                        >
                          &#9654;
                        </span>
                      )}
                      <span
                        aria-hidden="true"
                        className="inline-flex w-[22px] h-[22px] shrink-0 items-center justify-center text-base leading-none"
                      >
                        {item.emoji}
                      </span>
                      <span className="hidden desk:inline truncate">{item.label}</span>
                    </span>

                    {badgeText && (
                      <span
                        className={`hidden desk:inline-flex shrink-0 nw-arcade-pixel px-1.5 py-0.5 text-[8px] border ${
                          badgeTone === 'gold'
                            ? 'border-[var(--gold)] bg-[var(--field)] text-[var(--gold)]'
                            : 'border-[var(--pink)] bg-[var(--field)] text-[var(--pink)]'
                        }`}
                      >
                        {badgeText}
                      </span>
                    )}
                  </button>
                );
              })
            : staffNavItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => handleNavigateTab(item.id)}
                    className={`flex w-full min-h-[44px] items-center justify-center desk:justify-start gap-2.5 rounded-none px-1.5 desk:px-3 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-white shadow-[0_0_16px_rgba(108,75,240,0.55),inset_0_2px_0_rgba(255,255,255,0.28),0_3px_0_#351ea8]'
                        : 'text-[var(--muted)] hover:bg-[var(--panel)] hover:text-[var(--text)] hover:shadow-[inset_0_0_0_2px_var(--link)]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="hidden desk:inline truncate">{item.label}</span>
                  </button>
                );
              })}
        </nav>

        {(user.role === 'admin' || user.role === 'instructor') && (
          <div className="border-t-2 border-[var(--line)] p-1.5 desk:p-3">
            <button
              type="button"
              aria-label="Log out"
              onClick={() => void handleLogout()}
              className="flex w-full min-h-[44px] items-center justify-center desk:justify-start gap-3 rounded-none px-1.5 desk:px-3 text-sm font-semibold text-[var(--muted)] hover:bg-[var(--panel)] hover:text-[var(--text)] hover:shadow-[inset_0_0_0_2px_var(--link)] whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className="hidden desk:inline">Log out</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 bg-[var(--panel)] border-b-2 border-[var(--line)]">
          <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 desk:px-8">
            {user.role === 'admin' ? (
              <div className="text-xs sm:text-sm font-medium text-[var(--text)] truncate">
                Administrator Portal · Approvals &amp; Accounts
              </div>
            ) : user.role === 'instructor' ? (
              <div className="text-xs sm:text-sm font-medium text-[var(--text)] truncate">
                Instructor Portal · {fullName}
              </div>
            ) : (
              <div ref={searchBoxRef} className="relative hidden sm:block flex-1 max-w-md min-w-0">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search modules, quizzes, labs... ( / )"
                  aria-label="Search NetWise"
                  className="h-[44px] w-full rounded-none border-2 border-[var(--line)] bg-[var(--field)] pl-10 pr-3.5 text-base font-semibold text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--link)] focus:shadow-[0_0_12px_rgba(79,216,240,0.35)] focus:outline-none"
                />
                {renderSearchResults()}
              </div>
            )}

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
              {user.role === 'student' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSearchOpen((prev) => !prev);
                      setSearchOpen(true);
                    }}
                    aria-label="Toggle search"
                    className="inline-flex h-[38px] w-[38px] sm:h-[42px] sm:w-[42px] items-center justify-center rounded-none border-2 border-[var(--line)] bg-[var(--field)] text-[var(--text)] sm:hidden cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                  </button>

                  {/* G2: Growing Streak Counter */}
                  <button
                    type="button"
                    onClick={() => setDailyRewardOpen(true)}
                    title={`Streak: ${gameState.streak} days · ${gameState.freezeCount} Streak Freeze(s)`}
                    aria-label={`Daily streak ${gameState.streak} days`}
                    className={`inline-flex h-[38px] sm:h-[40px] items-center gap-1 border-2 bg-[var(--field)] px-2 sm:px-2.5 cursor-pointer ${streakGlowStyle}`}
                  >
                    <span className="text-xs leading-none" aria-hidden="true">
                      🔥
                    </span>
                    <span className="nw-arcade-pixel text-[9px] text-[var(--gold)] tabular-nums">
                      {gameState.streak}d
                    </span>
                  </button>

                  {/* G3: Coins Counter */}
                  <button
                    type="button"
                    onClick={() => handleNavigateTab('shop')}
                    title="Open NetWise Shop"
                    aria-label={`${gameState.coins} coins — open Shop`}
                    className="inline-flex h-[38px] sm:h-[40px] items-center gap-1 border-2 border-[var(--gold)] bg-[var(--field)] px-2 sm:px-2.5 shadow-[2px_2px_0_#000] hover:border-[var(--link)] cursor-pointer"
                  >
                    <span className="text-xs leading-none" aria-hidden="true">
                      🪙
                    </span>
                    <span className="nw-arcade-pixel text-[9px] text-[var(--gold)]">
                      <AnimatedNumber value={gameState.coins} />
                    </span>
                  </button>

                  {/* G3: Mystery Chests Modal Trigger */}
                  <button
                    type="button"
                    onClick={() => {
                      setLastChestResult(null);
                      setChestModalOpen(true);
                    }}
                    title="Open Mystery Chests"
                    aria-label={`Mystery Chests (${totalChestsCount} available)`}
                    className="relative hidden sm:inline-flex h-[40px] w-[40px] items-center justify-center border-2 border-[var(--line)] bg-[var(--field)] text-base hover:border-[var(--gold)] cursor-pointer"
                  >
                    <span aria-hidden="true">🎁</span>
                    {totalChestsCount > 0 && (
                      <span className="absolute -right-1.5 -top-1.5 bg-[var(--pink)] px-1 nw-arcade-pixel text-[7px] text-white">
                        {totalChestsCount}
                      </span>
                    )}
                  </button>

                  {/* G1: Daily Reward Calendar Trigger */}
                  <button
                    type="button"
                    onClick={() => setDailyRewardOpen(true)}
                    title="Daily Login Reward Calendar"
                    aria-label="Open Daily Reward Calendar"
                    className="relative hidden md:inline-flex h-[40px] w-[40px] items-center justify-center border-2 border-[var(--line)] bg-[var(--field)] text-base hover:border-[var(--link)] cursor-pointer"
                  >
                    <span aria-hidden="true">📅</span>
                    {dailyRewardUnclaimed && (
                      <span
                        className="absolute -right-1 -top-1 h-2.5 w-2.5 bg-[var(--link)] border border-black"
                        aria-label="Reward ready"
                      />
                    )}
                  </button>

                  {/* Existing XP pill (hidden <lg to keep bar crisp) */}
                  <div className="hidden lg:inline-flex items-center gap-1.5 border-2 border-[var(--gold)] bg-[var(--field)] px-2.5 py-1.5 shadow-[3px_3px_0_#000]">
                    <span className="text-xs leading-none" aria-hidden="true">
                      💎
                    </span>
                    <span className="nw-arcade-pixel text-[9px] text-[var(--gold)] tabular-nums">
                      <AnimatedNumber value={effectiveTotalPoints} suffix=" XP" />
                    </span>
                  </div>

                  {/* G15: Notification Bell + Dropdown */}
                  <div ref={notifBoxRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setNotifOpen((v) => !v)}
                      title="Notifications"
                      aria-label={`Notifications (${unreadNotifCount} unread)`}
                      className="relative inline-flex h-[38px] w-[38px] sm:h-[40px] sm:w-[40px] items-center justify-center border-2 border-[var(--line)] bg-[var(--field)] text-base hover:border-[var(--link)] cursor-pointer"
                    >
                      <span aria-hidden="true">🔔</span>
                      {unreadNotifCount > 0 && (
                        <span className="absolute -right-1.5 -top-1.5 bg-[var(--pink)] px-1 nw-arcade-pixel text-[7px] text-white">
                          {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                        </span>
                      )}
                    </button>
                    <NotificationDropdown
                      open={notifOpen}
                      localNotifications={gameState.notifications}
                      serverNotifications={serverNotifications}
                      onMarkAllRead={handleMarkAllNotificationsRead}
                      onClose={() => setNotifOpen(false)}
                    />
                  </div>

                  {/* G12: Optional Retro SFX Toggle */}
                  <button
                    type="button"
                    onClick={handleToggleSound}
                    title={soundEnabled ? 'Mute 8-bit Sound Effects' : 'Enable 8-bit Sound Effects'}
                    aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                    className="hidden sm:inline-flex h-[40px] w-[40px] items-center justify-center border-2 border-[var(--line)] bg-[var(--field)] text-base hover:border-[var(--link)] cursor-pointer"
                  >
                    <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
                  </button>

                  <input
                    ref={topPhotoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={(e) => void handleTopAvatarPicked(e)}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={uploadingTopPhoto}
                    onClick={() => topPhotoInputRef.current?.click()}
                    aria-label="Change avatar photo"
                    title="Upload profile photo"
                    className="hidden md:inline-flex h-[40px] w-[38px] items-center justify-center border-2 border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--link)] cursor-pointer"
                  >
                    <Camera className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavigateTab('profile')}
                    aria-label="Open Profile"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-none px-1 hover:bg-[var(--field)] transition-colors cursor-pointer"
                  >
                    <RankAvatar
                      name={fullName}
                      avatarUrl={effectiveAvatarUrl}
                      totalPoints={effectiveTotalPoints}
                      pxSize={38}
                      leaderboardRank={myLeaderboardRank}
                      useCssRankFrame
                      smallFrame
                      arcadeSquare
                    />
                    <span className="hidden desk:inline text-sm font-semibold text-[var(--text)] max-w-[120px] truncate">
                      {user.firstName}
                    </span>
                  </button>
                </>
              )}

              {user.role !== 'student' && (
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label="Log out"
                  className="inline-flex h-[44px] w-[44px] sm:w-auto items-center justify-center gap-2 rounded-none border-2 border-[var(--line)] bg-[var(--field)] sm:px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--link)] whitespace-nowrap cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Log out</span>
                </button>
              )}
            </div>
          </div>

          {user.role === 'student' && mobileSearchOpen && (
            <div className="border-t-2 border-[var(--line)] px-3 py-3 sm:hidden">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search modules, quizzes, labs... ( / )"
                  aria-label="Search NetWise mobile"
                  className="h-[48px] w-full rounded-none border-2 border-[var(--line)] bg-[var(--field)] pl-10 pr-3.5 text-base font-semibold text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--link)] focus:shadow-[0_0_12px_rgba(79,216,240,0.35)] focus:outline-none"
                />
                {renderSearchResults()}
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 px-3 py-5 sm:px-6 sm:py-8 desk:px-8">
          <div key={activeTab} className="nw-arcade-screen-enter mx-auto w-full max-w-[1100px]">
            {user.role === 'admin' && <AdminApprovalsView />}

            {user.role === 'instructor' && (
              <InstructorStudioView
                user={user}
                modules={allModules}
                quizzes={allQuizzes}
                wiringChallenges={allWiringChallenges}
                cmdScenarios={allCmdScenarios}
                activeSection={
                  (activeTab.startsWith('studio-')
                    ? activeTab.replace('studio-', '')
                    : 'modules') as StudioTab
                }
                onChangeSection={(sec) => setActiveTab(`studio-${sec}` as NavTab)}
                onCatalogUpdated={() => void refreshCatalog()}
              />
            )}

            {user.role === 'student' && activeTab === 'home' && (
              <HomeView
                user={{ ...user, avatarUrl: effectiveAvatarUrl }}
                progress={progress}
                modules={allModules}
                quizzes={allQuizzes}
                leaderboardRank={myLeaderboardRank}
                effectiveTotalPoints={effectiveTotalPoints}
                searchQuery={searchQuery}
                completedQuestIds={gameState.completedQuests}
                gameState={gameState}
                activeWeeklyEvent={activeWeeklyEvent}
                onTriggerDailyQuest={(questId, xpReward) =>
                  awardEngagementXp('quest', questId, xpReward)
                }
                onLockedModuleClick={(mod) =>
                  pushToast(`🔒 FINISH MODULE ${Math.max(1, mod.order - 1)} TO UNLOCK`, 'gold')
                }
                onContinueLesson={(_moduleId, lessonId) => openLesson(lessonId)}
                onOpenModule={openModuleInLessons}
                onQuickQuiz={() => handleNavigateTab('quizzes')}
                onClaimSeasonTier={handleClaimSeasonTier}
                onClaimEventReward={handleClaimEventReward}
                onResolveMistake={handleResolveMistake}
              />
            )}

            {user.role === 'student' && activeTab === 'practice' && (
              <SimulationLabView
                mode="practice"
                progress={progress}
                initialSubTab={practiceSubTab}
                initialChallengeId={activePracticeSimId}
                completedMiniGames={gameState.completedMiniGames}
                module2Unlocked={module2Unlocked}
                onCompleteMiniGame={(gameId: PracticeMiniGameDef['id'], xpReward, title) =>
                  awardEngagementXp('minigame', gameId, xpReward, title)
                }
                onTakeLab={(challengeId, sub) => {
                  setSimSubTab(sub);
                  setActiveSimId(challengeId);
                  setActiveTab('simulation');
                }}
                onProgressUpdated={handleProgressUpdated}
              />
            )}

            {user.role === 'student' && activeTab === 'simulation' && (
              <SimulationLabView
                mode="testing"
                progress={progress}
                wiringChallenges={allWiringChallenges}
                cmdScenarios={allCmdScenarios}
                initialSubTab={simSubTab}
                initialChallengeId={activeSimId}
                module2Unlocked={module2Unlocked}
                onLockedLabClick={(msg) => pushToast(`🔒 ${msg}`, 'gold')}
                onProgressUpdated={handleProgressUpdated}
              />
            )}

            {user.role === 'student' && activeTab === 'system-guide' && (
              <SystemGuideView
                user={user}
                totalModules={allModules.length}
                totalLessons={allModules.reduce((s, m) => s + m.lessons.length, 0)}
                totalQuizzes={allQuizzes.length}
                onReplayTutorial={() => setOnboardingOpen(true)}
              />
            )}

            {user.role === 'student' &&
              activeTab === 'lessons' &&
              activeLessonEntry &&
              activeLessonEntry.lesson && (
                <LessonPlayerView
                  key={activeLessonEntry.lesson.id}
                  module={activeLessonEntry.module}
                  lesson={activeLessonEntry.lesson}
                  user={user}
                  progress={progress}
                  totalPoints={effectiveTotalPoints}
                  onProgressUpdated={handleProgressUpdated}
                  onBackToLessons={() => setOpenLessonId(null)}
                  onTakeLessonQuiz={(lessonId) => handleLaunchQuiz({ mode: 'lesson', lessonId })}
                  onOpenSimulation={(challengeId, mode) => handleOpenSimulation(challengeId, mode)}
                />
              )}

            {user.role === 'student' && activeTab === 'lessons' && !activeLessonEntry && (
              <LessonsView
                key={expandedModuleId}
                modules={allModules}
                progress={progress}
                user={user}
                initialExpandedModuleId={expandedModuleId}
                searchQuery={searchQuery}
                onLockedModuleClick={(mod) =>
                  pushToast(`🔒 FINISH MODULE ${Math.max(1, mod.order - 1)} TO UNLOCK`, 'gold')
                }
                onOpenLesson={openLesson}
                onStartModuleReview={(moduleId) =>
                  handleLaunchQuiz({ mode: 'review', moduleId })
                }
                onStartModuleExam={(moduleId) => handleOpenExam(moduleId)}
                onOpenSimulation={(challengeId) => handleOpenSimulation(challengeId, 'practice')}
              />
            )}

            {user.role === 'student' && activeTab === 'quizzes' && (
              <QuizzesView
                modules={allModules}
                quizzes={allQuizzes}
                user={user}
                progress={progress}
                gameState={gameState}
                launchRequest={quizLaunch}
                onClearLaunchRequest={() => setQuizLaunch(null)}
                onProgressUpdated={handleProgressUpdated}
                onConsumePowerUp={handleConsumePowerUp}
                onBattleComplete={handleBattleComplete}
                onOpenLessonForReview={(lessonId, moduleId) =>
                  lessonId ? openLesson(lessonId) : openModuleInLessons(moduleId || 'mod-1')
                }
              />
            )}

            {user.role === 'student' && activeTab === 'exams' && (
              <TakeExamView
                modules={allModules}
                quizzes={allQuizzes}
                user={user}
                progress={progress}
                gameState={gameState}
                effectiveTotalPoints={effectiveTotalPoints}
                launchModuleId={examLaunchModuleId}
                onClearLaunchModuleId={() => setExamLaunchModuleId(null)}
                onLockedExamClick={(msg) => pushToast(`🔒 ${msg}`, 'gold')}
                onProgressUpdated={handleProgressUpdated}
                onChangeBossDifficulty={(difficulty) =>
                  commitGameState((prev) => ({ ...prev, bossDifficulty: difficulty }))
                }
                onBossExamCompleted={handleBossExamCompleted}
              />
            )}

            {user.role === 'student' && activeTab === 'leaderboard' && (
              <LeaderboardView
                refreshTrigger={leaderboardRefresh}
                user={{ ...user, avatarUrl: effectiveAvatarUrl }}
                totalPoints={effectiveTotalPoints}
                gameState={gameState}
                onMyRankComputed={(computedRank) => {
                  setMyLeaderboardRank(computedRank);
                }}
                onCompleteDuel={handleCompleteDuel}
              />
            )}

            {user.role === 'student' && activeTab === 'shop' && (
              <ShopView
                gameState={gameState}
                totalPoints={effectiveTotalPoints}
                onBuyItem={handleBuyShopItem}
                onToggleEquip={handleToggleEquipItem}
                onOpenChestsModal={() => {
                  setLastChestResult(null);
                  setChestModalOpen(true);
                }}
              />
            )}

            {user.role === 'student' && activeTab === 'profile' && (
              <ProfileView
                user={{ ...user, avatarUrl: effectiveAvatarUrl }}
                progress={progress}
                modules={allModules}
                leaderboardRank={myLeaderboardRank}
                effectiveTotalPoints={effectiveTotalPoints}
                gameState={gameState}
                paletteId={paletteId}
                onChangePalette={setPaletteId}
                onUpdated={(nextUser) => {
                  setUser(nextUser);
                  setLeaderboardRefresh((c) => c + 1);
                }}
                onToast={(msg) => pushToast(msg, 'cyan')}
                onStartModuleExam={(moduleId) => handleOpenExam(moduleId)}
                onOpenLeaderboard={() => setActiveTab('leaderboard')}
                onOpenShop={() => handleNavigateTab('shop')}
                onToggleEquipCosmetic={handleToggleEquipItem}
                onTogglePinBadge={handleTogglePinBadge}
                onChangeDailyGoal={(target: DailyGoalPreset) =>
                  commitGameState((prev) => ({ ...prev, dailyGoalTarget: target }))
                }
                onToggleMascotHidden={(hidden: boolean) =>
                  commitGameState((prev) => ({ ...prev, mascotHidden: hidden }))
                }
                onLogout={() => void handleLogout()}
              />
            )}
          </div>
        </main>
      </div>

      {/* Gamification Modals, Confetti, Achievement Banner & Onboarding */}
      <ParticleBurst triggerKey={particleKey} />
      <AchievementBanner
        achievementId={bannerAchievementId}
        onDismiss={() => setBannerAchievementId(null)}
      />
      <DailyRewardModal
        open={dailyRewardOpen}
        gameState={gameState}
        alreadyClaimedToday={!dailyRewardUnclaimed}
        onClaim={handleClaimDailyReward}
        onClose={() => setDailyRewardOpen(false)}
      />
      <ChestModal
        open={chestModalOpen}
        gameState={gameState}
        lastResult={lastChestResult}
        onOpenChest={handleOpenChest}
        onClose={() => setChestModalOpen(false)}
      />
      <LevelUpModal info={levelUpModalInfo} onClose={() => setLevelUpModalInfo(null)} />
      <OnboardingOverlay
        open={onboardingOpen}
        onComplete={() => {
          setOnboardingOpen(false);
          if (!gameState.tutorialDone) {
            commitGameState((prev) => ({ ...prev, tutorialDone: true }));
          }
        }}
      />

      {/* Floating Bottom-Right Arcade Toasts (XP / Level-Up / Locked warnings) */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="no-print pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-[320px]"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`nw-arcade-toast px-3.5 py-2.5 nw-arcade-pixel text-[10px] leading-relaxed ${
                toast.tone === 'cyan'
                  ? 'border-[var(--link)] text-[var(--link)]'
                  : toast.tone === 'pink'
                    ? 'border-[var(--pink)] text-[var(--pink)]'
                    : 'border-[var(--gold)] text-[var(--gold)]'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
