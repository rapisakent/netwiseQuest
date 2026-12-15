export type UserRole = 'student' | 'admin';
export type LanguageMode = 'en' | 'bis';

export interface UserProfile {
  id: string;
  email: string;
  lastName: string;
  firstName: string;
  middleName: string;
  studentId: string;
  program: string;
  yearLevel: string;
  cohort: string;
  managedSections?: string[];
  instructorId?: string;
  instructorName?: string;
  role: UserRole;
  approvalStatus?: 'approved' | 'pending' | 'rejected' | 'suspended';
  rejectionReason?: string;
  department?: string;
  avatarUrl?: string;
  leaderboardOptIn: boolean;
  openAccessMode?: boolean;
  languagePref: LanguageMode;
  createdAt: string;
}

export type QuizKind = 'lesson' | 'review' | 'exam' | 'pretest' | 'module' | 'scenario' | 'cmd_scenario' | 'final';
export type QuizLevel = 'easy' | 'medium' | 'hard';

export interface QuizAttemptRecord {
  quizId: string;
  moduleId: string;
  kind: QuizKind;
  level?: QuizLevel;
  score: number;
  total: number;
  pointsEarned?: number;
  percentage: number;
  passed: boolean;
  takenAt: string;
  durationSec?: number;
  tabSwitches?: number;
  flaggedForReview?: boolean;
}

export interface WiringAttemptRecord {
  challengeId: string;
  score: number;
  attempts: number;
  timeSpent: number;
  completedAt: string;
}

export interface CmdAttemptRecord {
  challengeId: string;
  score: number;
  commandsCount: number;
  completedAt: string;
}

export type LedgerCategory =
  | 'lesson'
  | 'video'
  | 'quiz'
  | 'review_quiz'
  | 'module_exam'
  | 'wiring'
  | 'cmd_lab'
  | 'streak'
  | 'bonus'
  | 'scenario'
  | 'cmd_quiz'
  | 'assignment';

export interface PointsLedgerEntry {
  id: string;
  timestamp: string;
  seasonId: string;
  category: LedgerCategory;
  title: string;
  points: number;
  moduleId?: string;
}

export interface NotificationItem {
  id: string;
  category: 'system' | 'grade' | 'badge' | 'leaderboard' | 'integrity' | 'course';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface LessonVerificationRecord {
  videoWatched: boolean;
  interactiveDone: boolean;
  recapDone?: boolean;
  quizPassed: boolean;
  checkpointScore?: number;
  checkpointTotal?: number;
  studySeconds?: number;
  quizPassedAt?: string;
  verificationCode?: string;
  completedAt?: string;
}

export interface UserProgress {
  enrolledModules: string[];
  completedLessons: string[];
  watchedVideos: string[];
  lessonVerification?: Record<string, LessonVerificationRecord>;
  customVideoLinks?: Record<string, string>;
  quizHistory: QuizAttemptRecord[];
  bestQuizScores: Record<string, QuizAttemptRecord>;
  wiringScores: Record<string, WiringAttemptRecord>;
  cmdScores?: Record<string, CmdAttemptRecord>;
  pointsLedger?: PointsLedgerEntry[];
  badges: string[];
  certificateId?: string;
  certificateIssuedAt?: string;
  rankOneChampion?: boolean;
  rankOneAchievedAt?: string;
  streakDays?: number;
  longestStreak?: number;
  lastActiveDate?: string;
  dailyGoalDate?: string;
  dailyGoalCount?: number;
  perfectQuizCount?: number;
  zeroErrorSimCount?: number;
  bonusPoints?: number;
  completedModuleBonuses?: string[];
}

export interface LessonComment {
  id: string;
  lessonId: string;
  userId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatarUrl?: string;
  authorTotalPoints?: number;
  studentId: string;
  body: string;
  parentId?: string;
  createdAt: string;
}

export interface UserNoteEntry {
  lessonId: string;
  note: string;
}

export interface RankTierInfo {
  level: number;
  title: string;
  minPoints: number;
  nextPoints: number | null;
  nextTitle: string | null;
}

export type LessonVisualType =
  | 'network-overview'
  | 'nodes-links'
  | 'client-server-p2p'
  | 'bits-bytes'
  | 'ip-addressing'
  | 'mac-ports'
  | 'protocols-suite'
  | 'bandwidth-latency'
  | 'pan-personal'
  | 'lan-room'
  | 'wlan-wifi'
  | 'man-city'
  | 'wan-internet'
  | 'topologies-1'
  | 'topologies-2'
  | 'special-networks'
  | 'nic-ports'
  | 'hub-repeater'
  | 'switch-mac-table'
  | 'router-gateway'
  | 'modem-ont'
  | 'ap-mesh'
  | 'firewall-bridge'
  | 'cables-utp-fiber'
  | 'rj45-t568b'
  | 'internet-path'
  | 'connection-types'
  | 'wifi-bands'
  | 'ip-dhcp-subnet'
  | 'dns-lookup'
  | 'nat-port-forward'
  | 'cli-tools'
  | 'comm-duplex'
  | 'transmission-media'
  | 'perf-jitter'
  | 'circuit-packet'
  | 'osi-upper'
  | 'osi-lower'
  | 'tcpip-mapping'
  | 'encapsulation'
  | 'tcp-udp'
  | 'error-routing'
  | 'digital-footprint'
  | 'passwords-2fa'
  | 'malware-types'
  | 'phishing-spot'
  | 'safe-wifi'
  | 'device-defense'
  | 'encryption-https'
  | 'safe-browsing'
  | 'netiquette'
  | 'ph-cyber-laws';

export interface KeyTermCard {
  term: string;
  definition: string;
}

export interface LearnScreen {
  title: string;
  body: string;
  visualType: LessonVisualType;
  keyTerms: KeyTermCard[];
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface DiagramHotspot {
  id: string;
  label: string;
  detail: string;
}

export type TryActivity =
  | {
      kind: 'match';
      prompt: string;
      pairs: MatchPair[];
    }
  | {
      kind: 'label';
      prompt: string;
      visualType: LessonVisualType;
      items: DiagramHotspot[];
    }
  | {
      kind: 'simulation';
      prompt: string;
      challengeId: string;
    };

export interface StudyGuideSection {
  heading: string;
  paragraphs: string[];
  bulletPoints?: string[];
}

export interface StudyGuideTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface LessonStudyGuide {
  overview: string;
  sections: StudyGuideSection[];
  comparisonTable?: StudyGuideTable;
  walkthroughTitle: string;
  walkthroughSteps: string[];
  commonMistakes: string[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  code: string; // e.g. "1.1", "3.4"
  title: string;
  goal: string;
  durationMin: number;
  learnScreens: LearnScreen[];
  videoTitle: string;
  youtubeUrl: string;
  videoDuration: string;
  transcript: string;
  tryActivity: TryActivity;
  recapPoints: [string, string, string];
  quizCount: number; // 8 or 10
  wiringChallengeId?: string;
  studyGuide?: LessonStudyGuide;
}

export interface Module {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  description: string;
  estimatedHours: string;
  lessons: Lesson[];
  reviewQuizCount: number; // 20
  isCustom?: boolean;
  createdBy?: string;
}

export interface QuizItem {
  id: string;
  moduleId: string;
  lessonId?: string;
  kind: 'lesson' | 'review';
  numberLabel: string; // e.g. "1.1.1" or "1.R1"
  title: string;
  level: QuizLevel;
  points: 10 | 20 | 30;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ModuleExamMeta {
  id: string; // exam-mod-1 .. exam-mod-6
  moduleId: string;
  title: string;
  questionCount: number;
  passingPercent: number;
}

export type CableType = 'straight' | 'crossover' | 'console' | 'fiber' | 'serial' | 'power';

export type DeviceKind =
  | 'pc'
  | 'laptop'
  | 'switch'
  | 'router'
  | 'modem'
  | 'ap'
  | 'server'
  | 'printer'
  | 'firewall'
  | 'isp'
  | 'ups';

export interface SimulatorPort {
  id: string;
  label: string;
  kind: 'eth' | 'wan' | 'lan' | 'console' | 'fiber' | 'serial' | 'power';
  xOffset: number;
  yOffset: number;
}

export interface SimulatorDevice {
  id: string;
  kind: DeviceKind;
  name: string;
  subtitle?: string;
  ipAddress?: string;
  x: number;
  y: number;
  ports: SimulatorPort[];
}

export interface RequiredConnection {
  fromDeviceId: string;
  fromPortId: string;
  toDeviceId: string;
  toPortId: string;
  cableType: CableType;
  hint: string;
}

export interface ExistingWire {
  id: string;
  fromDeviceId: string;
  fromPortId: string;
  toDeviceId: string;
  toPortId: string;
  cableType: CableType;
  isFaulty?: boolean;
  faultReason?: string;
}

export interface CmdMissionTask {
  id: string;
  label: string;
  sampleCmd: string;
  pattern: string;
  hint: string;
  requiresWiring?: boolean;
  outputLines: string[];
}

export interface RouterConfigRequirement {
  expectedSsidPrefix?: string;
  minPasswordLength: number;
  requireWpaSecurity: boolean;
  requireDhcpEnabled: boolean;
  expectedGatewayIp: string;
  expectedStartIpPrefix: string;
}

export type ActivityMode =
  | 'guided'
  | 'challenge'
  | 'crimping'
  | 'troubleshooting'
  | 'router_config'
  | 'cisco_cmd';

export interface WiringChallenge {
  id: string;
  moduleId: string;
  lessonCode?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  mode: ActivityMode;
  title: string;
  locationLabel: string;
  description: string;
  instructions: string[];
  points: number;
  cmdPoints?: number;
  timeLimitSec?: number;
  devices: SimulatorDevice[];
  requiredConnections: RequiredConnection[];
  initialWires?: ExistingWire[];
  cmdTasks?: CmdMissionTask[];
  routerConfigReq?: RouterConfigRequirement;
}

export type LeaderboardScope = 'global' | 'module' | 'weekly' | 'cohort' | 'course';

export interface LeaderboardEntry {
  id: string;
  rank: number;
  displayName: string;
  studentId?: string;
  avatarUrl?: string;
  program: string;
  yearLevel: string;
  cohort: string;
  totalPoints: number;
  scopedPoints: number;
  xpRankLevel: number;
  xpRankTitle: string;
  badgesCount: number;
  badges: string[];
  rankAchievement: string;
  modulesCompleted: number;
  isCurrentUser?: boolean;
}

export interface MyRankSummary {
  rank: number;
  totalParticipants: number;
  percentile: number;
  scopedPoints: number;
  totalPoints: number;
  weeklyPoints: number;
  pointsToNextRank: number;
  nextCompetitorName?: string;
  rankAchievement: string;
  xpRankLevel: number;
  xpRankTitle: string;
  isPublicOptIn: boolean;
  scope: LeaderboardScope;
  seasonId: string;
}

export interface SectionLeaderSummary {
  cohort: string;
  leaderName: string;
  studentId?: string;
  avatarUrl?: string;
  totalPoints: number;
  xpRankTitle: string;
  memberCount: number;
  isCurrentUser?: boolean;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  myRankCard: MyRankSummary | null;
  currentSeasonId: string;
  availableCohorts: string[];
  availableCourses: Array<{ id: string; title: string }>;
  overallLeader?: SectionLeaderSummary | null;
  sectionLeaders?: SectionLeaderSummary[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  criteria: string;
}

export interface AssignmentDefinition {
  id: string;
  moduleId: string;
  title: string;
  instructions: string;
  rubric: string[];
  maxPoints: number;
  dueDateLabel: string;
  createdBy?: string;
  isCustom?: boolean;
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  userId: string;
  studentName: string;
  studentId: string;
  program: string;
  cohort: string;
  submissionText: string;
  referenceUrl?: string;
  status: 'pending' | 'graded';
  grade?: number;
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
  gradedBy?: string;
}

export interface IntegrityEventRecord {
  id: string;
  userId: string;
  studentName: string;
  studentId: string;
  quizId: string;
  type: 'tab_switch' | 'copy_attempt' | 'flagged_submission';
  detail: string;
  timestamp: string;
}

export interface CacheStats {
  hits: number;
  misses: number;
  keys: number;
  ttlSec: number;
  lastRefreshedAt: string;
}

export type ProposalTargetKind =
  | 'module_create'
  | 'module_edit'
  | 'lesson_create'
  | 'lesson_edit'
  | 'quiz_create'
  | 'quiz_edit'
  | 'wiring_create'
  | 'wiring_edit'
  | 'cmd_create'
  | 'cmd_edit';

export type ProposalStatus = 'pending_admin' | 'approved' | 'rejected';

export interface InstructorContentProposal {
  id: string;
  kind: ProposalTargetKind;
  targetId: string;
  parentModuleId?: string;
  title: string;
  summary: string;
  payload: Record<string, unknown>;
  status: ProposalStatus;
  createdByUserId: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  reviewedByUserId?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface ApprovedCatalogResponse {
  customModules: Module[];
  customLessonsByModule: Record<string, Lesson[]>;
  approvedModuleEdits: Record<string, Partial<Module>>;
  approvedLessonEdits: Record<string, Partial<Lesson>>;
  approvedQuizEdits: Record<string, Partial<QuizItem>>;
  approvedCustomQuizzes: QuizItem[];
  approvedWiringEdits: Record<string, Partial<WiringChallenge>>;
  approvedCustomWiring: WiringChallenge[];
  approvedCmdEdits: Record<string, Record<string, unknown>>;
  approvedCustomCmd: Array<Record<string, unknown>>;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetUserId?: string;
  targetLabel: string;
  detail: string;
  timestamp: string;
}
