import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import nodemailer from 'nodemailer';
import path from 'path';
import { CORE_ASSIGNMENTS, DORSU_COHORTS } from './src/data/assignments.ts';
import type {
  AssignmentDefinition,
  AssignmentSubmission,
  AuditLogEntry,
  CacheStats,
  InstructorContentProposal,
  IntegrityEventRecord,
  LeaderboardEntry,
  LeaderboardScope,
  LedgerCategory,
  Lesson,
  LessonComment,
  LessonVerificationRecord,
  Module,
  MyRankSummary,
  NotificationItem,
  PointsLedgerEntry,
  ProposalTargetKind,
  QuizItem,
  QuizLevel,
  SectionLeaderSummary,
  UserRole,
  WiringChallenge,
} from './src/types.ts';

import {
  derivePlayerNamesFromEmail,
  evaluateOtpAttempt,
  isValidEmail,
  OTP_EXPIRY_MS,
  OTP_RESEND_COOLDOWN_MS,
  type OtpMode,
  type OtpStateRecord,
} from './src/utils/authOtp.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'netwise-store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'netwise_session';
const CACHE_TTL_MS = 30_000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || process.env.PRIMARY_ADMIN_EMAIL || '').trim().toLowerCase();
const ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || process.env.PRIMARY_ADMIN_PASSWORD || '').trim();

function timingSafeEqualString(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

const BUILTIN_MODULES_META = [
  { id: 'mod-1', title: 'Basic Networking Concepts', lessonCount: 8 },
  { id: 'mod-2', title: 'Types of Networks', lessonCount: 8 },
  { id: 'mod-3', title: 'Network Devices and Cabling', lessonCount: 10 },
  { id: 'mod-4', title: 'Internet Connectivity', lessonCount: 8 },
  { id: 'mod-5', title: 'Data Communication', lessonCount: 10 },
  { id: 'mod-6', title: 'Digital Safety', lessonCount: 10 },
  { id: 'mod-7', title: 'Windows CMD Networking Lab', lessonCount: 8 },
  { id: 'mod-8', title: '2D Topology & Fault Finding Labs', lessonCount: 5 },
];

const CORE_CERT_MODULE_IDS = ['mod-1', 'mod-2', 'mod-3', 'mod-4', 'mod-5', 'mod-6'];

interface StoredUser {
  id: string;
  email: string;
  loginAliases?: string[];
  lastName: string;
  firstName: string;
  middleName: string;
  studentId: string;
  program: string;
  yearLevel: string;
  cohort?: string;
  managedSections?: string[];
  instructorId?: string;
  instructorName?: string;
  role: UserRole;
  emailVerified?: boolean;
  authProvider?: 'local' | 'google';
  approvalStatus?: 'approved' | 'pending' | 'rejected' | 'suspended';
  rejectionReason?: string;
  decidedBy?: string;
  decidedAt?: string;
  department?: string;
  avatarUrl?: string;
  leaderboardOptIn: boolean;
  openAccessMode?: boolean;
  languagePref: 'en' | 'bis';
  passwordHash: string;
  createdAt: string;
}

type StoredQuizKind =
  | 'pretest'
  | 'lesson'
  | 'review'
  | 'exam'
  | 'module'
  | 'scenario'
  | 'cmd_scenario'
  | 'final';

interface StoredProgress {
  enrolledModules: string[];
  completedLessons: string[];
  watchedVideos: string[];
  lessonVerification?: Record<string, LessonVerificationRecord>;
  customVideoLinks?: Record<string, string>;
  quizHistory: Array<{
    quizId: string;
    moduleId: string;
    kind: StoredQuizKind;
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
  }>;
  bestQuizScores: Record<
    string,
    {
      quizId: string;
      moduleId: string;
      kind: StoredQuizKind;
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
  >;
  wiringScores: Record<
    string,
    {
      challengeId: string;
      score: number;
      attempts: number;
      timeSpent: number;
      completedAt: string;
    }
  >;
  cmdScores?: Record<
    string,
    {
      challengeId: string;
      score: number;
      commandsCount: number;
      completedAt: string;
    }
  >;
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

interface OtpLog {
  id: string;
  email: string;
  purpose: 'signup' | 'login';
  requestedAt: string;
  status: 'sent' | 'verified' | 'locked' | 'rejected';
}

interface EmailVerificationRecord {
  email: string;
  purpose: 'signup' | 'login';
  roleIntent?: UserRole;
  salt: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  verified: boolean;
  createdAt: number;
}

interface ApprovalDecisionRecord {
  id: string;
  userId: string;
  userEmail: string;
  userRole: UserRole;
  section: string;
  decidedBy: string;
  decidedByName: string;
  decision: 'approved' | 'rejected' | 'suspended' | 'reactivated';
  reason?: string;
  decidedAt: string;
}

interface StoreSchema {
  users: StoredUser[];
  progressByUser: Record<string, StoredProgress>;
  otpLogs: OtpLog[];
  emailVerifications: EmailVerificationRecord[];
  approvals: ApprovalDecisionRecord[];
  auditLogs: AuditLogEntry[];
  customModules: Module[];
  customLessonsByModule: Record<string, Lesson[]>;
  customAssignments: AssignmentDefinition[];
  contentProposals: InstructorContentProposal[];
  submissions: AssignmentSubmission[];
  notificationsByUser: Record<string, NotificationItem[]>;
  integrityEvents: IntegrityEventRecord[];
  lessonNotesByUser: Record<string, Record<string, string>>;
  lessonCommentsByLesson: Record<string, LessonComment[]>;
  gameStateByUser?: Record<string, Record<string, unknown>>;
  adminGameConfig?: {
    activeEvent?: {
      id: string;
      title: string;
      description: string;
      emoji: string;
      bonusMultiplier: number;
      targetActivityCount: number;
      rewardCoins: number;
      rewardChest: 'common' | 'rare' | 'epic' | 'legendary';
      focusModuleId?: string;
    };
    xpMultiplier?: number;
    coinMultiplier?: number;
    updatedAt?: string;
  };
}

const otpRateTracker = new Map<string, number[]>();
const loginAttemptTracker = new Map<
  string,
  { count: number; firstFailAt: number; lockUntil?: number }
>();

// Phase 4: In-memory TTL Cache for Leaderboards & Instructor Analytics
const responseCache = new Map<string, { expiresAt: number; payload: unknown }>();
let cacheHits = 0;
let cacheMisses = 0;
let cacheLastRefreshedAt = new Date().toISOString();

function getCacheStats(): CacheStats {
  const now = Date.now();
  for (const [k, v] of responseCache.entries()) {
    if (v.expiresAt <= now) responseCache.delete(k);
  }
  return {
    hits: cacheHits,
    misses: cacheMisses,
    keys: responseCache.size,
    ttlSec: CACHE_TTL_MS / 1000,
    lastRefreshedAt: cacheLastRefreshedAt,
  };
}

function invalidateCaches(): void {
  responseCache.clear();
  cacheLastRefreshedAt = new Date().toISOString();
}

function getCurrentSeasonId(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function deriveDefaultCohort(_program?: string): string {
  return DORSU_COHORTS.find((c) => c.startsWith('BSIT-')) || 'BSIT-1A';
}

function deriveYearLevelFromSection(section: string): string {
  const match = section.trim().match(/^BSIT-([1-4])[A-Z]$/i);
  const digit = match?.[1] || '1';
  if (digit === '2') return '2nd Year';
  if (digit === '3') return '3rd Year';
  if (digit === '4') return '4th Year';
  return '1st Year';
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function defaultProgress(): StoredProgress {
  return {
    enrolledModules: BUILTIN_MODULES_META.map((m) => m.id),
    completedLessons: [],
    watchedVideos: [],
    lessonVerification: {},
    customVideoLinks: {},
    quizHistory: [],
    bestQuizScores: {},
    wiringScores: {},
    cmdScores: {},
    pointsLedger: [],
    badges: ['network-newbie'],
    streakDays: 0,
    longestStreak: 0,
    dailyGoalDate: getManilaDateString(),
    dailyGoalCount: 0,
    perfectQuizCount: 0,
    zeroErrorSimCount: 0,
    bonusPoints: 0,
    completedModuleBonuses: [],
  };
}

function readStore(): StoreSchema {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreSchema = {
      users: [],
      progressByUser: {},
      otpLogs: [],
      emailVerifications: [],
      approvals: [],
      auditLogs: [],
      customModules: [],
      customLessonsByModule: {},
      customAssignments: [],
      contentProposals: [],
      submissions: [],
      notificationsByUser: {},
      integrityEvents: [],
      lessonNotesByUser: {},
      lessonCommentsByLesson: {},
      gameStateByUser: {},
      adminGameConfig: undefined,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const normalizedUsers = (Array.isArray(parsed.users) ? parsed.users : []).map((u) => {
      const normalizedRole: UserRole = u.role === 'admin' ? 'admin' : 'student';
      const normalizedStatus = u.approvalStatus === 'suspended' ? 'suspended' : 'approved';
      return {
        ...u,
        role: normalizedRole,
        approvalStatus: normalizedStatus,
        emailVerified: true,
        program: u.program || (normalizedRole === 'admin' ? 'Administration' : 'BS Information Technology (BSIT)'),
      };
    });
    return {
      users: normalizedUsers,
      progressByUser: parsed.progressByUser || {},
      otpLogs: Array.isArray(parsed.otpLogs) ? parsed.otpLogs : [],
      emailVerifications: Array.isArray(parsed.emailVerifications)
        ? parsed.emailVerifications
        : [],
      approvals: Array.isArray(parsed.approvals) ? parsed.approvals : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      customModules: Array.isArray(parsed.customModules) ? parsed.customModules : [],
      customLessonsByModule: parsed.customLessonsByModule || {},
      customAssignments: Array.isArray(parsed.customAssignments) ? parsed.customAssignments : [],
      contentProposals: Array.isArray(parsed.contentProposals) ? parsed.contentProposals : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      notificationsByUser: parsed.notificationsByUser || {},
      integrityEvents: Array.isArray(parsed.integrityEvents) ? parsed.integrityEvents : [],
      lessonNotesByUser: parsed.lessonNotesByUser || {},
      lessonCommentsByLesson: parsed.lessonCommentsByLesson || {},
      gameStateByUser: parsed.gameStateByUser || {},
      adminGameConfig: parsed.adminGameConfig,
    };
  } catch {
    return {
      users: [],
      progressByUser: {},
      otpLogs: [],
      emailVerifications: [],
      approvals: [],
      auditLogs: [],
      customModules: [],
      customLessonsByModule: {},
      customAssignments: [],
      contentProposals: [],
      submissions: [],
      notificationsByUser: {},
      integrityEvents: [],
      lessonNotesByUser: {},
      lessonCommentsByLesson: {},
      gameStateByUser: {},
      adminGameConfig: undefined,
    };
  }
}

function writeStore(store: StoreSchema): void {
  ensureDataDir();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function isValidAnyEmail(email: string): boolean {
  return isValidEmail(email);
}

function isValidSectionCode(section: string): boolean {
  return /^BSIT-[1-4][A-G]$/i.test(section.trim());
}

function parseManagedSections(raw: unknown): string[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(',')
      : [];
  const unique = new Set<string>();
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const norm = item.trim().toUpperCase();
    if (isValidSectionCode(norm)) {
      unique.add(norm);
    }
  }
  return Array.from(unique).sort();
}

function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(secret, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

async function sendTransactionalEmail(opts: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  if (!isSmtpConfigured()) return false;
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });
  const from = (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim();
  await transporter.sendMail({
    from,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
  });
  return true;
}

function recordAudit(
  store: StoreSchema,
  actor: { id: string; name: string; role: UserRole },
  action: string,
  targetLabel: string,
  detail: string,
  targetUserId?: string
): void {
  store.auditLogs.unshift({
    id: crypto.randomUUID(),
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action,
    targetUserId,
    targetLabel,
    detail,
    timestamp: new Date().toISOString(),
  });
  store.auditLogs = store.auditLogs.slice(0, 500);
}



function hashOtp(otp: string, salt: string): string {
  return crypto.createHash('sha256').update(`${salt}:${otp}`).digest('hex');
}

function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.sub;
  } catch {
    return null;
  }
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
  }
  return out;
}

function sanitizeUser(u: StoredUser) {
  const { passwordHash: _pw, ...safe } = u;
  const role: UserRole = u.role === 'admin' ? 'admin' : 'student';
  const approvalStatus = u.approvalStatus === 'suspended' ? 'suspended' : 'approved';
  return {
    ...safe,
    cohort: safe.cohort || deriveDefaultCohort(safe.program),
    openAccessMode: Boolean(safe.openAccessMode),
    role,
    approvalStatus,
  };
}

const YOUTUBE_ALLOWED_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

function parseCanonicalYouTubeUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!YOUTUBE_ALLOWED_HOSTS.has(u.hostname.toLowerCase())) return null;
    let videoId = '';
    if (u.hostname.toLowerCase() === 'youtu.be') {
      videoId = u.pathname.replace(/^\//, '').split('/')[0] || '';
    } else if (u.pathname.startsWith('/embed/')) {
      videoId = u.pathname.slice(7).split('/')[0] || '';
    } else if (u.pathname.startsWith('/shorts/')) {
      videoId = u.pathname.slice(8).split('/')[0] || '';
    } else {
      videoId = u.searchParams.get('v') || '';
    }
    if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
    return `https://www.youtube.com/watch?v=${videoId}`;
  } catch {
    return null;
  }
}

function sanitizeOptionalHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid url
  }
  return undefined;
}

function validateAvatarDataUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  if (trimmed.length > 350_000) return null;
  if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  if (isHttps) {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${7 * 24 * 3600}; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${7 * 24 * 3600}; HttpOnly; SameSite=Lax`
    );
  }
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  if (isHttps) {
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
    );
  } else {
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`);
  }
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
}

function requireCsrfHeader(req: Request, res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  const customHeader = req.headers['x-requested-with'];
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
  if (customHeader === 'NetWise-SPA') {
    next();
    return;
  }
  if (origin) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.host === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }
  res.status(403).json({ error: 'Invalid request origin verification.' });
}

function authenticate(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token = '';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    token = cookies[COOKIE_NAME] || '';
  }
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in to NetWise.' });
    return;
  }
  const userId = verifySessionToken(token);
  if (!userId) {
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  if (user.approvalStatus === 'suspended') {
    res.status(403).json({
      error: 'Your account is suspended. Contact your administrator.',
    });
    return;
  }
  req.authUser = user;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser || req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Admin role access required.' });
    return;
  }
  next();
}

function pushNotification(
  store: StoreSchema,
  userId: string,
  item: Omit<NotificationItem, 'id' | 'createdAt' | 'read'>
): void {
  if (!store.notificationsByUser[userId]) {
    store.notificationsByUser[userId] = [];
  }
  store.notificationsByUser[userId].unshift({
    id: crypto.randomUUID(),
    ...item,
    createdAt: new Date().toISOString(),
    read: false,
  });
  store.notificationsByUser[userId] = store.notificationsByUser[userId].slice(0, 60);
}

function appendLedgerEntry(
  progress: StoredProgress,
  entry: {
    category: LedgerCategory;
    title: string;
    points: number;
    moduleId?: string;
  }
): void {
  if (entry.points <= 0) return;
  if (!progress.pointsLedger) progress.pointsLedger = [];
  progress.pointsLedger.unshift({
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    seasonId: getCurrentSeasonId(),
    category: entry.category,
    title: entry.title,
    points: entry.points,
    moduleId: entry.moduleId,
  });
  progress.pointsLedger = progress.pointsLedger.slice(0, 300);
}

function buildLessonVerificationCode(userId: string, lessonId: string): string {
  const cleanId =
    lessonId
      .replace(/^les-/, '')
      .replace(/[^A-Za-z0-9]/g, '')
      .toUpperCase()
      .slice(0, 6) || 'TOPIC';
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${userId}:${lessonId}`)
    .digest('hex')
    .slice(0, 6)
    .toUpperCase();
  return `NW-${cleanId}-${sig}`;
}

function ensureProgressVerificationDefaults(userId: string, progress: StoredProgress): void {
  if (!progress.lessonVerification) {
    progress.lessonVerification = {};
  }
  const today = getManilaDateString();
  if (progress.dailyGoalDate !== today) {
    progress.dailyGoalDate = today;
    progress.dailyGoalCount = 0;
  }
  for (const lesId of progress.completedLessons) {
    const existing = progress.lessonVerification[lesId];
    if (!existing || !existing.verificationCode) {
      progress.lessonVerification[lesId] = {
        videoWatched: true,
        interactiveDone: true,
        recapDone: true,
        quizPassed: true,
        checkpointScore: existing?.checkpointScore ?? 3,
        checkpointTotal: existing?.checkpointTotal ?? 3,
        quizPassedAt: existing?.quizPassedAt || existing?.completedAt || new Date().toISOString(),
        verificationCode: buildLessonVerificationCode(userId, lesId),
        completedAt: existing?.completedAt || new Date().toISOString(),
      };
    }
  }
  for (const vidId of progress.watchedVideos) {
    if (!progress.lessonVerification[vidId]) {
      progress.lessonVerification[vidId] = {
        videoWatched: true,
        interactiveDone: false,
        quizPassed: false,
      };
    } else {
      progress.lessonVerification[vidId].videoWatched = true;
    }
  }
}

function incrementDailyGoal(progress: StoredProgress): void {
  const today = getManilaDateString();
  if (progress.dailyGoalDate !== today) {
    progress.dailyGoalDate = today;
    progress.dailyGoalCount = 0;
  }
  progress.dailyGoalCount = (progress.dailyGoalCount || 0) + 1;
}

function getAllAssignments(store: StoreSchema): AssignmentDefinition[] {
  return [...CORE_ASSIGNMENTS, ...store.customAssignments];
}

function getGradedAssignmentPoints(store: StoreSchema, userId: string): number {
  const bestByAssign = new Map<string, number>();
  for (const sub of store.submissions) {
    if (sub.userId === userId && sub.status === 'graded' && typeof sub.grade === 'number') {
      const prev = bestByAssign.get(sub.assignmentId) ?? 0;
      if (sub.grade > prev) bestByAssign.set(sub.assignmentId, sub.grade);
    }
  }
  let sum = 0;
  for (const v of bestByAssign.values()) sum += v;
  return sum;
}

function computeBadges(
  progress: StoredProgress,
  store?: StoreSchema,
  userId?: string
): string[] {
  const badges = new Set<string>(progress.badges);
  badges.add('network-newbie');
  if (Object.keys(progress.wiringScores).length >= 2) {
    badges.add('cable-master');
  }
  if (progress.wiringScores['wire-crimping-t568b']) {
    badges.add('t568b-technician');
  }
  if (progress.wiringScores['lab-4-8']) {
    badges.add('router-architect');
  }
  const hasExamPass = Object.values(progress.bestQuizScores).some(
    (q) => (q.kind === 'exam' || q.kind === 'module') && q.passed
  );
  if (hasExamPass || (progress.completedModuleBonuses || []).length >= 1) {
    badges.add('module-master');
  }
  const safetyExam = progress.bestQuizScores['exam-mod-6'] || progress.bestQuizScores['quiz-mod-6'];
  if (safetyExam && safetyExam.passed) {
    badges.add('safe-surfer');
  }
  if (Object.keys(progress.cmdScores || {}).length >= 8) {
    badges.add('cmd-master');
  }
  if (
    ['w17', 'w18', 'w19', 'w20'].every((id) => Boolean(progress.wiringScores[id]))
  ) {
    badges.add('troubleshooter');
  }
  if ((progress.longestStreak || progress.streakDays || 0) >= 7) {
    badges.add('streak-7');
  }
  const passedIndividualQuizzes = Object.values(progress.bestQuizScores).filter(
    (q) => (q.kind === 'lesson' || q.kind === 'review') && q.passed
  ).length;
  if (passedIndividualQuizzes >= 100) {
    badges.add('century-club');
  }
  if (progress.rankOneChampion) {
    badges.add('rank-one-champion');
  }
  const passedAllExams = CORE_CERT_MODULE_IDS.every(
    (id) => progress.bestQuizScores[`exam-${id}`]?.passed
  );
  if (passedAllExams) {
    badges.add('dorsu-certified');
  }
  if (store && userId) {
    // preserve assignment/legacy hook if needed
    void store;
    void userId;
  }
  return Array.from(badges);
}

function getQuizRecordPoints(q: StoredProgress['bestQuizScores'][string]): number {
  if (typeof q.pointsEarned === 'number') return q.pointsEarned;
  if (q.kind === 'cmd_scenario') return (q.score || 0) * 20;
  if (q.kind === 'scenario') return (q.score || 0) * 15;
  if (q.kind === 'lesson' || q.kind === 'review') {
    const mult = q.level === 'hard' ? 30 : q.level === 'medium' ? 20 : 10;
    return (q.score || 0) * mult;
  }
  return (q.score || 0) * 10;
}

function getPointsBreakdown(progress: StoredProgress, store?: StoreSchema, userId?: string) {
  const lessonPts = progress.completedLessons.length * 25;
  const videoPts = progress.watchedVideos.length * 15;
  let quizCorrectCount = 0;
  let quizPoints = 0;
  let scenarioPoints = 0;
  let cmdQuizPoints = 0;

  for (const q of Object.values(progress.bestQuizScores)) {
    const correct = q.score || 0;
    quizCorrectCount += correct;
    const pts = getQuizRecordPoints(q);
    if (q.kind === 'scenario') {
      scenarioPoints += pts;
    } else if (q.kind === 'cmd_scenario') {
      cmdQuizPoints += pts;
    } else {
      quizPoints += pts;
    }
  }

  const wiringPoints = Object.values(progress.wiringScores).reduce((sum, w) => sum + w.score, 0);
  const cmdPoints = Object.values(progress.cmdScores || {}).reduce((sum, c) => sum + c.score, 0);
  const assignmentPoints = store && userId ? getGradedAssignmentPoints(store, userId) : 0;
  const bonusPoints = progress.bonusPoints || 0;
  const totalPoints =
    lessonPts +
    videoPts +
    quizPoints +
    scenarioPoints +
    cmdQuizPoints +
    wiringPoints +
    cmdPoints +
    assignmentPoints +
    bonusPoints;

  const seasonId = getCurrentSeasonId();
  const weeklyPoints = (progress.pointsLedger || [])
    .filter((e) => e.seasonId === seasonId)
    .reduce((sum, e) => sum + e.points, 0);

  return {
    lessonPts,
    videoPts,
    quizCorrectCount,
    quizPoints,
    scenarioPoints,
    cmdQuizPoints,
    wiringPoints,
    cmdPoints,
    assignmentPoints,
    bonusPoints,
    cmdCompletedCount: Object.keys(progress.cmdScores || {}).length,
    weeklyPoints,
    totalPoints,
  };
}

function getCourseScopedPoints(
  progress: StoredProgress,
  courseId: string,
  store?: StoreSchema
): number {
  let pts = 0;
  const prefixMap: Record<string, string> = {
    'mod-1': 'les-1-',
    'mod-2': 'les-2-',
    'mod-3': 'les-3-',
    'mod-4': 'les-4-',
    'mod-5': 'les-5-',
    'mod-6': 'les-6-',
    'mod-7': 'les-7-',
    'mod-8': 'les-8-',
  };
  const lesPrefix = prefixMap[courseId];
  const customLessonIds = new Set<string>([
    ...(store?.customLessonsByModule[courseId] || []).map((l) => l.id),
    ...(store?.customModules.find((m) => m.id === courseId)?.lessons || []).map((l) => l.id),
  ]);
  const matchesCourseLesson = (lessonId: string) =>
    Boolean((lesPrefix && lessonId.startsWith(lesPrefix)) || customLessonIds.has(lessonId));

  pts += progress.completedLessons.filter(matchesCourseLesson).length * 25;
  pts += progress.watchedVideos.filter(matchesCourseLesson).length * 15;

  for (const q of Object.values(progress.bestQuizScores)) {
    if (q.moduleId === courseId) {
      pts += getQuizRecordPoints(q);
    }
  }
  for (const w of Object.values(progress.wiringScores)) {
    const wMod =
      w.challengeId === 'lab-4-8'
        ? 'mod-4'
        : /^(w\d+|big-\d+)$/i.test(w.challengeId)
          ? 'mod-8'
          : 'mod-3';
    if (wMod === courseId) pts += w.score;
  }
  if (courseId === 'mod-7') {
    for (const c of Object.values(progress.cmdScores || {})) {
      pts += c.score;
    }
  }
  for (const e of progress.pointsLedger || []) {
    if (e.moduleId === courseId && (e.category === 'assignment' || e.category === 'bonus')) {
      pts += e.points;
    }
  }
  return pts;
}

function getXpRankLevel(totalPoints: number): number {
  if (totalPoints >= 12000) return 10;
  if (totalPoints >= 10000) return 9;
  if (totalPoints >= 8500) return 8;
  if (totalPoints >= 6500) return 7;
  if (totalPoints >= 4500) return 6;
  if (totalPoints >= 2800) return 5;
  if (totalPoints >= 1600) return 4;
  if (totalPoints >= 800) return 3;
  if (totalPoints >= 300) return 2;
  return 1;
}

function getXpRankTitle(totalPoints: number): string {
  if (totalPoints >= 12000) return 'NetWise Master';
  if (totalPoints >= 10000) return 'Cyber Sentinel';
  if (totalPoints >= 8500) return 'Network Engineer';
  if (totalPoints >= 6500) return 'Net Guardian';
  if (totalPoints >= 4500) return 'Gatekeeper';
  if (totalPoints >= 2800) return 'Router';
  if (totalPoints >= 1600) return 'Switcher';
  if (totalPoints >= 800) return 'Node';
  if (totalPoints >= 300) return 'Cable Rookie';
  return 'Packet';
}

function computeRankAchievement(rank: number, totalPoints: number): string {
  const xpTitle = getXpRankTitle(totalPoints);
  if (rank === 1 && totalPoints > 0) return `${xpTitle} (#1)`;
  return xpTitle;
}

function getManilaDateString(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function recordDailyStreak(
  store: StoreSchema,
  userId: string,
  progress: StoredProgress
): number {
  const today = getManilaDateString();
  if (progress.lastActiveDate === today) return 0;

  const yesterdayDate = new Date(Date.now() - 86400_000);
  const yesterday = getManilaDateString(yesterdayDate);
  const nextStreak = progress.lastActiveDate === yesterday ? (progress.streakDays || 0) + 1 : 1;
  progress.streakDays = nextStreak;
  progress.longestStreak = Math.max(progress.longestStreak || 0, nextStreak);
  progress.lastActiveDate = today;

  let awarded = 0;
  if (nextStreak <= 7) {
    awarded = 10;
    progress.bonusPoints = (progress.bonusPoints || 0) + awarded;
    appendLedgerEntry(progress, {
      category: 'streak',
      title: `Daily Learning Streak (Day ${nextStreak})`,
      points: awarded,
    });
  }
  if (nextStreak === 7 || nextStreak === 30) {
    pushNotification(store, userId, {
      category: 'badge',
      title: `${nextStreak}-Day Learning Streak!`,
      message: `Consistent daily learning unlocked the Streak ${nextStreak} achievement.`,
    });
  }
  return awarded;
}

function checkModuleCompletionBonus(
  store: StoreSchema,
  userId: string,
  progress: StoredProgress,
  moduleId?: string
): number {
  if (!moduleId || moduleId === 'all') return 0;
  if (!progress.completedModuleBonuses) progress.completedModuleBonuses = [];
  if (progress.completedModuleBonuses.includes(moduleId)) return 0;

  const builtin = BUILTIN_MODULES_META.find((m) => m.id === moduleId);
  const customMod = store.customModules.find((m) => m.id === moduleId);
  if (!builtin && !customMod) return 0;

  let allLessonsDone = false;
  let examPassed = false;
  if (builtin) {
    const prefix = builtin.id.replace('mod-', 'les-');
    const customExtra = store.customLessonsByModule[builtin.id] || [];
    const neededCount = builtin.lessonCount + customExtra.length;
    const doneCount = progress.completedLessons.filter(
      (l) => l.startsWith(`${prefix}-`) || customExtra.some((cl) => cl.id === l)
    ).length;
    allLessonsDone = doneCount >= neededCount;
    examPassed = Boolean(
      progress.bestQuizScores[`exam-${builtin.id}`]?.passed ||
        progress.bestQuizScores[`quiz-${builtin.id}`]?.passed
    );
  } else if (customMod) {
    allLessonsDone =
      customMod.lessons.length > 0 &&
      customMod.lessons.every((l) => progress.completedLessons.includes(l.id));
    examPassed = true;
  }

  if (allLessonsDone && examPassed) {
    progress.completedModuleBonuses.push(moduleId);
    progress.bonusPoints = (progress.bonusPoints || 0) + 100;
    appendLedgerEntry(progress, {
      category: 'bonus',
      title: `Module Completed Bonus (${builtin?.title || customMod?.title || moduleId})`,
      points: 100,
      moduleId,
    });
    pushNotification(store, userId, {
      category: 'badge',
      title: `Module Completed: +100 Bonus XP`,
      message: `Completed all lessons and passed the exam for ${builtin?.title || customMod?.title || moduleId}. Module certificate is ready!`,
    });
    return 100;
  }
  return 0;
}


function buildConfigurableLeaderboard(
  store: StoreSchema,
  currentUser: StoredUser,
  options: {
    scope: LeaderboardScope;
    cohortFilter?: string;
    courseId?: string;
  }
): {
  entries: LeaderboardEntry[];
  myRankCard: MyRankSummary;
  overallLeader: SectionLeaderSummary | null;
  sectionLeaders: SectionLeaderSummary[];
} {
  const { scope, cohortFilter, courseId } = options;
  const userCohort = isValidSectionCode(currentUser.cohort || '')
    ? currentUser.cohort!.toUpperCase()
    : deriveDefaultCohort(currentUser.program);
  const targetCohort = (cohortFilter || userCohort).toUpperCase();
  const targetCourse = courseId || 'mod-1';
  const seasonId = getCurrentSeasonId();

  interface RawCandidate {
    id: string;
    displayName: string;
    studentId?: string;
    avatarUrl?: string;
    program: string;
    yearLevel: string;
    cohort: string;
    role: UserRole;
    totalPoints: number;
    scopedPoints: number;
    weeklyPoints: number;
    quizCorrectCount: number;
    quizPoints: number;
    scenarioPoints: number;
    cmdQuizPoints: number;
    wiringPoints: number;
    cmdPoints: number;
    assignmentPoints: number;
    cmdCompletedCount: number;
    badgesCount: number;
    badges: string[];
    modulesCompleted: number;
    isCurrentUser: boolean;
    optIn: boolean;
  }

  const eligibleUsers = store.users.filter(
    (u) => u.role === 'student' && u.approvalStatus !== 'suspended'
  );

  const realUsers: RawCandidate[] = eligibleUsers.map((u) => {
    const prog = store.progressByUser[u.id] || defaultProgress();
    const bd = getPointsBreakdown(prog, store, u.id);
    const badges = computeBadges(prog, store, u.id);
    const uCohort = (u.cohort || deriveDefaultCohort(u.program)).toUpperCase();
    const scopedPoints =
      scope === 'weekly'
        ? bd.weeklyPoints
        : scope === 'course' || scope === 'module'
          ? getCourseScopedPoints(prog, targetCourse, store)
          : bd.totalPoints;

    return {
      id: u.id,
      displayName: `${u.firstName} ${u.lastName}`,
      studentId: u.studentId,
      avatarUrl: u.avatarUrl,
      program: u.program,
      yearLevel: u.yearLevel,
      cohort: uCohort,
      role: u.role,
      totalPoints: bd.totalPoints,
      scopedPoints,
      weeklyPoints: bd.weeklyPoints,
      quizCorrectCount: bd.quizCorrectCount,
      quizPoints: bd.quizPoints,
      scenarioPoints: bd.scenarioPoints,
      cmdQuizPoints: bd.cmdQuizPoints,
      wiringPoints: bd.wiringPoints,
      cmdPoints: bd.cmdPoints,
      assignmentPoints: bd.assignmentPoints,
      cmdCompletedCount: bd.cmdCompletedCount,
      badgesCount: badges.length,
      badges,
      modulesCompleted: Object.values(prog.bestQuizScores).filter(
        (q) => (q.kind === 'exam' || q.kind === 'module') && q.passed
      ).length,
      isCurrentUser: u.id === currentUser.id,
      optIn: u.leaderboardOptIn,
    };
  });

  // Compute Overall Leader & per-section BSIT Leaders
  const publicLearners = [...realUsers]
    .filter((item) => item.optIn)
    .sort(
      (a, b) =>
        b.totalPoints - a.totalPoints ||
        b.quizCorrectCount - a.quizCorrectCount
    );

  const topOverall = publicLearners[0];
  const overallLeader: SectionLeaderSummary | null = topOverall
    ? {
        cohort: 'Overall',
        leaderName: topOverall.displayName,
        studentId: topOverall.studentId,
        avatarUrl: topOverall.avatarUrl,
        totalPoints: topOverall.totalPoints,
        xpRankTitle: getXpRankTitle(topOverall.totalPoints),
        memberCount: publicLearners.length,
        isCurrentUser: topOverall.isCurrentUser,
      }
    : null;

  const bySection = new Map<string, RawCandidate[]>();
  for (const item of publicLearners) {
    if (!isValidSectionCode(item.cohort)) continue;
    const list = bySection.get(item.cohort) || [];
    list.push(item);
    bySection.set(item.cohort, list);
  }

  const sectionLeaders: SectionLeaderSummary[] = Array.from(bySection.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([cohortCode, members]) => {
      const top = members[0];
      return {
        cohort: cohortCode,
        leaderName: top.displayName,
        studentId: top.studentId,
        avatarUrl: top.avatarUrl,
        totalPoints: top.totalPoints,
        xpRankTitle: getXpRankTitle(top.totalPoints),
        memberCount: members.length,
        isCurrentUser: top.isCurrentUser,
      };
    });

  let pool = [...realUsers];
  if (scope === 'cohort') {
    pool = pool.filter((item) => item.cohort === targetCohort);
  }

  const allSortedForRank = [...pool].sort(
    (a, b) =>
      b.scopedPoints - a.scopedPoints ||
      b.totalPoints - a.totalPoints ||
      b.quizCorrectCount - a.quizCorrectCount
  );

  const publicFiltered = allSortedForRank.filter((item) => item.optIn);

  const entries: LeaderboardEntry[] = publicFiltered.map((entry, idx) => {
    const rank = idx + 1;
    return {
      id: entry.id,
      rank,
      displayName: entry.displayName,
      studentId: entry.studentId,
      avatarUrl: entry.avatarUrl,
      program: entry.program,
      yearLevel: entry.yearLevel,
      cohort: entry.cohort,
      totalPoints: entry.totalPoints,
      scopedPoints: entry.scopedPoints,
      xpRankLevel: getXpRankLevel(entry.totalPoints),
      xpRankTitle: getXpRankTitle(entry.totalPoints),
      badgesCount: entry.badgesCount,
      badges: entry.badges,
      rankAchievement: computeRankAchievement(rank, entry.totalPoints),
      modulesCompleted: entry.modulesCompleted,
      isCurrentUser: entry.isCurrentUser,
    };
  });

  // Always compute private "My Rank" card for current user even when opted out
  const myIndex = allSortedForRank.findIndex((x) => x.isCurrentUser);
  const myItem = allSortedForRank[myIndex];
  const myRankNum = myIndex >= 0 ? myIndex + 1 : allSortedForRank.length + 1;
  const totalParticipants = Math.max(1, allSortedForRank.length);
  const percentile = Math.max(
    1,
    Math.round(((totalParticipants - myRankNum + 1) / totalParticipants) * 100)
  );
  const nextAbove = myIndex > 0 ? allSortedForRank[myIndex - 1] : undefined;
  const pointsToNextRank = nextAbove
    ? Math.max(1, nextAbove.scopedPoints - (myItem?.scopedPoints || 0))
    : 0;

  const myPoints = myItem?.totalPoints ?? 0;
  const myRankCard: MyRankSummary = {
    rank: myRankNum,
    totalParticipants,
    percentile,
    scopedPoints: myItem?.scopedPoints ?? 0,
    totalPoints: myPoints,
    weeklyPoints: myItem?.weeklyPoints ?? 0,
    pointsToNextRank,
    nextCompetitorName: nextAbove?.optIn ? nextAbove.displayName : undefined,
    rankAchievement: computeRankAchievement(myRankNum, myPoints),
    xpRankLevel: getXpRankLevel(myPoints),
    xpRankTitle: getXpRankTitle(myPoints),
    isPublicOptIn: currentUser.leaderboardOptIn,
    scope,
    seasonId,
  };

  return { entries, myRankCard, overallLeader, sectionLeaders };
}

function syncRankOneReward(
  store: StoreSchema,
  user: StoredUser,
  progress: StoredProgress
): boolean {
  let changed = false;
  const prevBadges = progress.badges || [];
  const nextBadges = computeBadges(progress, store, user.id);
  if (
    nextBadges.length !== prevBadges.length ||
    nextBadges.some((b, idx) => prevBadges[idx] !== b)
  ) {
    progress.badges = nextBadges;
    changed = true;
  }

  const weeklyCard = buildConfigurableLeaderboard(store, user, { scope: 'weekly' }).myRankCard;
  const globalCard = buildConfigurableLeaderboard(store, user, { scope: 'global' }).myRankCard;

  if (weeklyCard.rank <= 10 && weeklyCard.weeklyPoints > 0 && !progress.badges.includes('top-10')) {
    progress.badges = [...progress.badges, 'top-10'];
    changed = true;
  }

  const qualifiedByRankOne =
    (weeklyCard.rank === 1 && weeklyCard.weeklyPoints > 0) ||
    (globalCard.rank === 1 && globalCard.totalPoints > 0);

  if (qualifiedByRankOne || progress.rankOneChampion) {
    const newlyUnlocked = !progress.rankOneChampion;
    if (!progress.rankOneChampion) {
      progress.rankOneChampion = true;
      changed = true;
    }
    if (!progress.rankOneAchievedAt) {
      progress.rankOneAchievedAt = new Date().toISOString();
      changed = true;
    }
    if (!progress.badges.includes('rank-one-champion')) {
      progress.badges = [...progress.badges, 'rank-one-champion'];
      changed = true;
    }
    if (!progress.certificateId) {
      progress.certificateId = `DORSU-NW-R1-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;
      progress.certificateIssuedAt = new Date().toISOString();
      changed = true;
    }
    if (newlyUnlocked) {
      pushNotification(store, user.id, {
        category: 'badge',
        title: 'Rank #1 Champion Achieved!',
        message:
          'You reached Rank #1 on the leaderboard and unlocked the Rank #1 Champion Badge and Official Certificate.',
      });
      changed = true;
    }
  }

  return changed;
}

function escapeCsvCell(val: unknown): string {
  let str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', requireCsrfHeader);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', institution: 'DOrSU', domain: 'dorsu.edu.ph' });
  });

  app.get('/api/auth/smtp-status', (_req, res) => {
    const store = readStore();
    res.json({
      smtpConfigured: isSmtpConfigured(),
      hasAdmin:
        store.users.some((u) => u.role === 'admin') ||
        Boolean(ADMIN_EMAIL && ADMIN_PASSCODE),
    });
  });

  // One-time bootstrap route ONLY when no admin exists yet and ADMIN_EMAIL / ADMIN_PASSCODE env vars are unset
  app.post('/api/auth/bootstrap-admin', (req, res) => {
    const store = readStore();
    if (store.users.some((u) => u.role === 'admin') || (ADMIN_EMAIL && ADMIN_PASSCODE)) {
      res.status(403).json({ error: 'Administrator account is already configured.' });
      return;
    }
    const email = normalizeEmail(req.body?.email);
    const firstName = typeof req.body?.firstName === 'string' ? req.body.firstName.trim() : '';
    const lastName = typeof req.body?.lastName === 'string' ? req.body.lastName.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidAnyEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid administrator email address.' });
      return;
    }
    if (!firstName || !lastName) {
      res.status(400).json({ error: 'First name and last name are required.' });
      return;
    }
    if (!isStrongPassword(password)) {
      res.status(400).json({
        error: 'Passcode must be at least 8 characters and include letters and numbers.',
      });
      return;
    }
    const adminUser: StoredUser = {
      id: crypto.randomUUID(),
      email,
      lastName,
      firstName,
      middleName: '',
      studentId: 'ADM-0001',
      program: 'Administration',
      yearLevel: 'Administrator',
      cohort: 'Admin',
      role: 'admin',
      emailVerified: true,
      approvalStatus: 'approved',
      leaderboardOptIn: false,
      openAccessMode: true,
      languagePref: 'en',
      passwordHash: hashSecret(password),
      createdAt: new Date().toISOString(),
    };
    store.users.unshift(adminUser);
    store.progressByUser[adminUser.id] = defaultProgress();
    recordAudit(
      store,
      { id: adminUser.id, name: `${firstName} ${lastName}`, role: 'admin' },
      'ADMIN_BOOTSTRAP',
      email,
      'Initial Administrator account configured.',
      adminUser.id
    );
    writeStore(store);
    const token = signSessionToken(adminUser.id);
    setSessionCookie(req, res, token);
    res.status(201).json({
      user: sanitizeUser(adminUser),
      progress: store.progressByUser[adminUser.id],
      sessionToken: token,
    });
  });

  // Request 6-digit email verification code for User Signup or Login (any email domain)
  app.post('/api/auth/request-code', async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const mode: OtpMode = req.body?.mode === 'signup' ? 'signup' : 'login';

    if (!isValidAnyEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const store = readStore();
    const existing = store.users.find((u) => u.email.toLowerCase() === email);

    if (mode === 'signup' && existing) {
      res.status(409).json({
        error: 'This email is already registered. Use Login instead.',
      });
      return;
    }

    if (mode === 'login') {
      if (!existing) {
        res.status(404).json({
          error: 'No account found for this email. Create an account first.',
        });
        return;
      }
      if (existing.role === 'admin') {
        res.status(403).json({
          error: 'Administrator accounts must sign in on the Admin login page.',
        });
        return;
      }
      if (existing.approvalStatus === 'suspended') {
        res.status(403).json({
          error: 'Your account is suspended. Contact your administrator.',
        });
        return;
      }
    }

    const now = Date.now();
    store.emailVerifications = store.emailVerifications.filter(
      (ev) => ev.expiresAt > now - 5 * 60 * 1000
    );

    const existingOtp = store.emailVerifications.find(
      (ev) => ev.email === email && ev.purpose === mode && !ev.verified
    );
    if (existingOtp && now - existingOtp.createdAt < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - existingOtp.createdAt)) / 1000);
      res.status(429).json({
        error: `Please wait ${waitSec}s before requesting another code.`,
        cooldownSec: waitSec,
      });
      return;
    }

    const rateKey = `code:${mode}:${req.ip}:${email}`;
    const timestamps = (otpRateTracker.get(rateKey) || []).filter((t) => now - t < 3600 * 1000);
    if (timestamps.length >= 8) {
      res.status(429).json({
        error: 'Too many code requests for this email. Please wait and try again later.',
      });
      return;
    }
    timestamps.push(now);
    otpRateTracker.set(rateKey, timestamps);

    const smtpReady = isSmtpConfigured();
    if (!smtpReady && process.env.NODE_ENV === 'production') {
      res.status(503).json({
        error: 'Email delivery is not configured on the server yet.',
      });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const salt = crypto.randomBytes(12).toString('hex');

    store.emailVerifications = store.emailVerifications.filter(
      (ev) => !(ev.email === email && ev.purpose === mode)
    );
    store.emailVerifications.unshift({
      email,
      purpose: mode,
      roleIntent: 'student',
      salt,
      codeHash: hashOtp(code, salt),
      expiresAt: now + OTP_EXPIRY_MS,
      attempts: 0,
      verified: false,
      createdAt: now,
    });

    if (smtpReady) {
      try {
        await sendTransactionalEmail({
          to: email,
          subject:
            mode === 'signup'
              ? 'NetWise — Your 6-digit sign-up code'
              : 'NetWise — Your 6-digit login code',
          text: `Your NetWise 6-digit code is: ${code}\n\nThis code expires in 10 minutes. Never share this code with anyone.`,
          html: `<div style="font-family:monospace;font-size:15px;color:#1d1a2f;background:#fffaf0;border:4px solid #1d1a2f;padding:20px;max-width:460px;"><h2 style="margin:0 0 12px;color:#e63946;">NETWISE // CODE CHECK</h2><p style="margin:0 0 12px;">Enter this 6-digit code to continue:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px;padding:12px 16px;background:#f4e9cf;border:3px solid #1d1a2f;color:#1d1a2f;display:inline-block;">${code}</p><p style="margin:12px 0 0;color:#4a436e;font-size:13px;">Expires in 10 minutes. Single-use only.</p></div>`,
        });
      } catch (err) {
        console.error('SMTP delivery error:', err);
        res.status(502).json({
          error: 'Could not send email code. Check SMTP settings and try again.',
        });
        return;
      }
    } else {
      console.log(`[DEV OTP] mode=${mode} email=${email} code=${code}`);
    }

    store.otpLogs.unshift({
      id: crypto.randomUUID(),
      email,
      purpose: mode,
      requestedAt: new Date().toISOString(),
      status: 'sent',
    });
    store.otpLogs = store.otpLogs.slice(0, 100);
    writeStore(store);

    res.json({
      sent: true,
      email,
      mode,
      expiresInSec: Math.floor(OTP_EXPIRY_MS / 1000),
      cooldownSec: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
      deliveryChannel: smtpReady ? 'email' : 'server_log',
    });
  });

  // Verify 6-digit email code and sign user in (creates active USER account on signup)
  app.post('/api/auth/verify-code', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    const mode: OtpMode = req.body?.mode === 'signup' ? 'signup' : 'login';

    if (!isValidAnyEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const store = readStore();
    const recordIndex = store.emailVerifications.findIndex(
      (ev) => ev.email === email && ev.purpose === mode && !ev.verified
    );
    const record = recordIndex >= 0 ? store.emailVerifications[recordIndex] : undefined;

    if (!record) {
      res.status(400).json({
        error: 'No active code found. Request a new 6-digit code.',
      });
      return;
    }

    const candidateHash = /^\d{6}$/.test(code) ? hashOtp(code, record.salt) : '';
    const matchesDigest =
      candidateHash.length === record.codeHash.length &&
      crypto.timingSafeEqual(Buffer.from(candidateHash), Buffer.from(record.codeHash));

    const otpState: OtpStateRecord = {
      email: record.email,
      mode,
      expiresAt: record.expiresAt,
      attempts: record.attempts,
      verified: record.verified,
      createdAt: record.createdAt,
    };

    const outcome = evaluateOtpAttempt(otpState, code, matchesDigest, Date.now());
    if (!outcome.ok) {
      if (outcome.reason === 'expired' || outcome.reason === 'too_many_attempts') {
        store.emailVerifications.splice(recordIndex, 1);
        store.otpLogs.unshift({
          id: crypto.randomUUID(),
          email,
          purpose: mode,
          requestedAt: new Date().toISOString(),
          status: 'locked',
        });
        store.otpLogs = store.otpLogs.slice(0, 100);
        writeStore(store);
        res.status(outcome.reason === 'too_many_attempts' ? 429 : 400).json({
          error:
            outcome.reason === 'too_many_attempts'
              ? 'Too many wrong attempts (5 max). Request a new verification code.'
              : 'Verification code expired (10-minute limit). Request a new code.',
          locked: outcome.reason === 'too_many_attempts',
        });
        return;
      }
      if (outcome.reason === 'wrong_code') {
        record.attempts = outcome.nextRecord.attempts;
        writeStore(store);
        res.status(401).json({
          error: `Wrong code. ${outcome.remainingAttempts} attempt(s) left.`,
          remainingAttempts: outcome.remainingAttempts,
        });
        return;
      }
      res.status(400).json({ error: 'Enter the 6-digit numerical code.' });
      return;
    }

    // Single-use: invalidate immediately
    store.emailVerifications.splice(recordIndex, 1);
    store.otpLogs.unshift({
      id: crypto.randomUUID(),
      email,
      purpose: mode,
      requestedAt: new Date().toISOString(),
      status: 'verified',
    });
    store.otpLogs = store.otpLogs.slice(0, 100);

    let user = store.users.find((u) => u.email.toLowerCase() === email);

    if (mode === 'signup') {
      if (user) {
        writeStore(store);
        res.status(409).json({
          error: 'This email is already registered. Log in instead.',
        });
        return;
      }
      const { firstName, lastName } = derivePlayerNamesFromEmail(email);
      const playerTag = `NW-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      user = {
        id: crypto.randomUUID(),
        email,
        firstName,
        middleName: '',
        lastName,
        studentId: playerTag,
        program: 'BS Information Technology (BSIT)',
        yearLevel: '1st Year',
        cohort: deriveDefaultCohort('BSIT'),
        role: 'student',
        emailVerified: true,
        authProvider: 'local',
        approvalStatus: 'approved',
        leaderboardOptIn: true,
        languagePref: 'en',
        passwordHash: hashSecret(crypto.randomBytes(32).toString('hex')),
        createdAt: new Date().toISOString(),
      };
      store.users.push(user);
      store.progressByUser[user.id] = defaultProgress();
      recordAudit(
        store,
        { id: user.id, name: `${firstName} ${lastName}`, role: 'student' },
        'USER_SIGNUP_VERIFIED',
        email,
        `Active user registered via email verification code (${playerTag}).`,
        user.id
      );
      invalidateCaches();
    } else {
      if (!user) {
        writeStore(store);
        res.status(404).json({ error: 'Account not found. Sign up first.' });
        return;
      }
      if (user.role === 'admin') {
        writeStore(store);
        res.status(403).json({ error: 'Use the Admin login page for administrator accounts.' });
        return;
      }
      if (user.approvalStatus === 'suspended') {
        writeStore(store);
        res.status(403).json({ error: 'Your account is suspended. Contact your administrator.' });
        return;
      }
      user.emailVerified = true;
      user.approvalStatus = 'approved';
    }

    const progress = store.progressByUser[user.id] || defaultProgress();
    ensureProgressVerificationDefaults(user.id, progress);
    store.progressByUser[user.id] = progress;
    writeStore(store);

    const token = signSessionToken(user.id);
    setSessionCookie(req, res, token);
    res.json({
      user: sanitizeUser(user),
      progress,
      sessionToken: token,
    });
  });

  // Admin Login (env-backed ADMIN_EMAIL + ADMIN_PASSCODE, or existing stored admin passwordHash if unset)
  app.post('/api/auth/admin-login', (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

    if (!isValidAnyEmail(email) || !passcode) {
      res.status(400).json({ error: 'Enter admin email and passcode.' });
      return;
    }

    const lockKey = `admin:${email}`;
    const nowTs = Date.now();
    const attemptInfo = loginAttemptTracker.get(lockKey);
    if (attemptInfo?.lockUntil && attemptInfo.lockUntil > nowTs) {
      const waitMin = Math.ceil((attemptInfo.lockUntil - nowTs) / 60000);
      res.status(429).json({ error: `Too many failed attempts. Try again in ${waitMin} minute(s).` });
      return;
    }

    const store = readStore();
    let authenticatedAdmin: StoredUser | undefined;

    if (ADMIN_EMAIL && ADMIN_PASSCODE) {
      const emailOk = timingSafeEqualString(email, ADMIN_EMAIL);
      const passOk = timingSafeEqualString(passcode, ADMIN_PASSCODE);
      if (emailOk && passOk) {
        let existingAdmin = store.users.find((u) => u.email.toLowerCase() === ADMIN_EMAIL);
        if (!existingAdmin) {
          existingAdmin = {
            id: crypto.randomUUID(),
            email: ADMIN_EMAIL,
            firstName: 'System',
            middleName: '',
            lastName: 'Administrator',
            studentId: 'ADM-0001',
            program: 'Administration',
            yearLevel: 'Administrator',
            cohort: 'Admin',
            role: 'admin',
            emailVerified: true,
            approvalStatus: 'approved',
            leaderboardOptIn: false,
            openAccessMode: true,
            languagePref: 'en',
            passwordHash: hashSecret(ADMIN_PASSCODE),
            createdAt: new Date().toISOString(),
          };
          store.users.unshift(existingAdmin);
          store.progressByUser[existingAdmin.id] = defaultProgress();
        } else {
          existingAdmin.role = 'admin';
          existingAdmin.approvalStatus = 'approved';
          existingAdmin.emailVerified = true;
          existingAdmin.openAccessMode = true;
        }
        authenticatedAdmin = existingAdmin;
      }
    } else {
      const candidate = store.users.find(
        (u) => u.role === 'admin' && u.email.toLowerCase() === email
      );
      if (candidate && verifySecret(passcode, candidate.passwordHash)) {
        authenticatedAdmin = candidate;
      }
    }

    if (!authenticatedAdmin) {
      const resetWindow = !attemptInfo || nowTs - attemptInfo.firstFailAt > 15 * 60 * 1000;
      const nextCount = resetWindow ? 1 : attemptInfo.count + 1;
      loginAttemptTracker.set(lockKey, {
        count: nextCount,
        firstFailAt: resetWindow ? nowTs : attemptInfo.firstFailAt,
        lockUntil: nextCount >= 5 ? nowTs + 15 * 60 * 1000 : undefined,
      });
      res.status(nextCount >= 5 ? 429 : 401).json({
        error:
          nextCount >= 5
            ? 'Locked for 15 minutes after 5 failed attempts.'
            : 'Invalid admin email or passcode.',
      });
      return;
    }

    loginAttemptTracker.delete(lockKey);
    if (authenticatedAdmin.approvalStatus === 'suspended') {
      res.status(403).json({ error: 'Administrator account is suspended.' });
      return;
    }

    const progress = store.progressByUser[authenticatedAdmin.id] || defaultProgress();
    ensureProgressVerificationDefaults(authenticatedAdmin.id, progress);
    store.progressByUser[authenticatedAdmin.id] = progress;
    recordAudit(
      store,
      {
        id: authenticatedAdmin.id,
        name: `${authenticatedAdmin.firstName} ${authenticatedAdmin.lastName}`,
        role: 'admin',
      },
      'ADMIN_LOGIN',
      authenticatedAdmin.email,
      'Administrator signed in.',
      authenticatedAdmin.id
    );
    writeStore(store);

    const token = signSessionToken(authenticatedAdmin.id);
    setSessionCookie(req, res, token);
    res.json({
      user: sanitizeUser(authenticatedAdmin),
      progress,
      sessionToken: token,
    });
  });

  app.get('/api/auth/me', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const store = readStore();
    const progress = store.progressByUser[user.id] || defaultProgress();
    ensureProgressVerificationDefaults(user.id, progress);
    if (syncRankOneReward(store, user, progress)) {
      store.progressByUser[user.id] = progress;
      writeStore(store);
    }
    res.json({ user: sanitizeUser(user), progress });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ loggedOut: true });
  });

  // Update authenticated user's own profile & opt-in settings
  app.patch('/api/profile', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const store = readStore();
    const target = store.users.find((u) => u.id === user.id);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    if (typeof req.body?.firstName === 'string' && req.body.firstName.trim()) {
      target.firstName = req.body.firstName.trim().slice(0, 80);
    }
    if (typeof req.body?.lastName === 'string' && req.body.lastName.trim()) {
      target.lastName = req.body.lastName.trim().slice(0, 80);
    }
    if (typeof req.body?.middleName === 'string') {
      target.middleName = req.body.middleName.trim().slice(0, 80);
    }
    if (typeof req.body?.program === 'string' && req.body.program.trim()) {
      target.program = req.body.program.trim().slice(0, 60);
    }
    if (typeof req.body?.yearLevel === 'string' && req.body.yearLevel.trim()) {
      target.yearLevel = req.body.yearLevel.trim().slice(0, 40);
    }
    if (typeof req.body?.cohort === 'string' && req.body.cohort.trim()) {
      const candidateSection = req.body.cohort.trim().toUpperCase().slice(0, 20);
      if (target.role === 'student' && !isValidSectionCode(candidateSection)) {
        res.status(400).json({
          error: 'Section must follow BSIT format with year 1–4 and section A–G (e.g., BSIT-3A).',
        });
        return;
      }
      target.cohort = candidateSection;
      if (target.role === 'student') {
        target.program = 'BS Information Technology (BSIT)';
        target.yearLevel = deriveYearLevelFromSection(candidateSection);
      }
    }
    if (typeof req.body?.avatarUrl === 'string') {
      const validatedAvatar = validateAvatarDataUrl(req.body.avatarUrl);
      if (validatedAvatar === null) {
        res.status(400).json({
          error: 'Avatar photo must be a PNG, JPEG, WEBP, or GIF image under 250 KB.',
        });
        return;
      }
      target.avatarUrl = validatedAvatar || undefined;
    }
    if (typeof req.body?.leaderboardOptIn === 'boolean') {
      target.leaderboardOptIn = req.body.leaderboardOptIn;
    }
    if (typeof req.body?.openAccessMode === 'boolean') {
      target.openAccessMode = req.body.openAccessMode;
    }

    if (typeof req.body?.newPassword === 'string' && req.body.newPassword.length > 0) {
      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      if (!verifySecret(currentPassword, target.passwordHash)) {
        res.status(400).json({ error: 'Current password is incorrect.' });
        return;
      }
      if (!isStrongPassword(req.body.newPassword)) {
        res.status(400).json({
          error: 'New password must be at least 8 characters and include letters and numbers.',
        });
        return;
      }
      target.passwordHash = hashSecret(req.body.newPassword);
    }

    writeStore(store);
    invalidateCaches();
    res.json({ user: sanitizeUser(target) });
  });

  // Live Catalog & Admin-Confirmed Instructor Content
  app.get('/api/courses/catalog', authenticate, (_req, res) => {
    const store = readStore();
    const approved = store.contentProposals.filter((p) => p.status === 'approved');

    const approvedCustomModules: Module[] = [...store.customModules];
    const approvedCustomLessonsByModule: Record<string, Lesson[]> = {};
    for (const [mid, arr] of Object.entries(store.customLessonsByModule)) {
      approvedCustomLessonsByModule[mid] = [...arr];
    }
    const approvedModuleEdits: Record<string, Partial<Module>> = {};
    const approvedLessonEdits: Record<string, Partial<Lesson>> = {};
    const approvedQuizEdits: Record<string, Partial<QuizItem>> = {};
    const approvedCustomQuizzes: QuizItem[] = [];
    const approvedWiringEdits: Record<string, Partial<WiringChallenge>> = {};
    const approvedCustomWiring: WiringChallenge[] = [];
    const approvedCmdEdits: Record<string, Record<string, unknown>> = {};
    const approvedCustomCmd: Array<Record<string, unknown>> = [];

    for (const prop of approved) {
      const p = prop.payload || {};
      if (prop.kind === 'module_create' && p.module) {
        approvedCustomModules.push(p.module as Module);
      } else if (prop.kind === 'module_edit') {
        approvedModuleEdits[prop.targetId] = {
          ...(approvedModuleEdits[prop.targetId] || {}),
          ...(p as Partial<Module>),
        };
      } else if (prop.kind === 'lesson_create' && p.lesson) {
        const modId = prop.parentModuleId || (p.lesson as Lesson).moduleId;
        if (!approvedCustomLessonsByModule[modId]) approvedCustomLessonsByModule[modId] = [];
        approvedCustomLessonsByModule[modId].push(p.lesson as Lesson);
      } else if (prop.kind === 'lesson_edit') {
        approvedLessonEdits[prop.targetId] = {
          ...(approvedLessonEdits[prop.targetId] || {}),
          ...(p as Partial<Lesson>),
        };
      } else if (prop.kind === 'quiz_create' && p.quiz) {
        approvedCustomQuizzes.push(p.quiz as QuizItem);
      } else if (prop.kind === 'quiz_edit') {
        approvedQuizEdits[prop.targetId] = {
          ...(approvedQuizEdits[prop.targetId] || {}),
          ...(p as Partial<QuizItem>),
        };
      } else if (prop.kind === 'wiring_create' && p.challenge) {
        approvedCustomWiring.push(p.challenge as WiringChallenge);
      } else if (prop.kind === 'wiring_edit') {
        approvedWiringEdits[prop.targetId] = {
          ...(approvedWiringEdits[prop.targetId] || {}),
          ...(p as Partial<WiringChallenge>),
        };
      } else if (prop.kind === 'cmd_create' && p.scenario) {
        approvedCustomCmd.push(p.scenario as Record<string, unknown>);
      } else if (prop.kind === 'cmd_edit') {
        approvedCmdEdits[prop.targetId] = {
          ...(approvedCmdEdits[prop.targetId] || {}),
          ...p,
        };
      }
    }

    res.json({
      customModules: approvedCustomModules,
      customLessonsByModule: approvedCustomLessonsByModule,
      approvedModuleEdits,
      approvedLessonEdits,
      approvedQuizEdits,
      approvedCustomQuizzes,
      approvedWiringEdits,
      approvedCustomWiring,
      approvedCmdEdits,
      approvedCustomCmd,
    });
  });

  // Admin Content Catalog Authoring (modules, lessons, quizzes, labs)
  const VALID_PROPOSAL_KINDS = new Set<ProposalTargetKind>([
    'module_create',
    'module_edit',
    'lesson_create',
    'lesson_edit',
    'quiz_create',
    'quiz_edit',
    'wiring_create',
    'wiring_edit',
    'cmd_create',
    'cmd_edit',
  ]);

  app.get('/api/admin/proposals', authenticate, requireAdmin, (_req, res) => {
    const store = readStore();
    res.json({ proposals: store.contentProposals });
  });

  app.post('/api/admin/proposals', authenticate, requireAdmin, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const kind = req.body?.kind as ProposalTargetKind;
    if (!VALID_PROPOSAL_KINDS.has(kind)) {
      res.status(400).json({ error: 'Invalid content item kind.' });
      return;
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 140) : '';
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim().slice(0, 400) : '';
    const targetIdRaw = typeof req.body?.targetId === 'string' ? req.body.targetId.trim() : '';
    const parentModuleId =
      typeof req.body?.parentModuleId === 'string' && req.body.parentModuleId.trim()
        ? req.body.parentModuleId.trim()
        : undefined;
    const rawPayload =
      req.body?.payload && typeof req.body.payload === 'object' ? (req.body.payload as Record<string, unknown>) : {};

    if (!title) {
      res.status(400).json({ error: 'Title is required.' });
      return;
    }

    const payload = { ...rawPayload };
    const candidateYt =
      typeof payload.youtubeUrl === 'string'
        ? payload.youtubeUrl.trim()
        : payload.lesson && typeof (payload.lesson as Record<string, unknown>).youtubeUrl === 'string'
          ? String((payload.lesson as Record<string, unknown>).youtubeUrl).trim()
          : '';
    if (candidateYt) {
      const canonical = parseCanonicalYouTubeUrl(candidateYt);
      if (!canonical) {
        res.status(400).json({ error: 'Only valid YouTube links are permitted for lesson videos.' });
        return;
      }
      if (typeof payload.youtubeUrl === 'string') payload.youtubeUrl = canonical;
      if (payload.lesson && typeof payload.lesson === 'object') {
        (payload.lesson as Record<string, unknown>).youtubeUrl = canonical;
      }
    }

    const store = readStore();
    const now = new Date().toISOString();
    const generatedTargetId =
      targetIdRaw || `${kind.split('_')[0]}-adm-${crypto.randomUUID().slice(0, 8)}`;

    const reviewerName = `${user.firstName} ${user.lastName}`.trim();
    const proposal: InstructorContentProposal = {
      id: `prop-${crypto.randomUUID().slice(0, 10)}`,
      kind,
      targetId: generatedTargetId,
      parentModuleId,
      title,
      summary: summary || title,
      payload,
      status: 'approved',
      createdByUserId: user.id,
      createdByName: reviewerName,
      reviewedByUserId: user.id,
      reviewedByName: reviewerName,
      reviewedAt: now,
      reviewNote: 'Published by Admin.',
      createdAt: now,
      updatedAt: now,
    };

    store.contentProposals.unshift(proposal);
    for (const st of store.users.filter((u) => u.role === 'student')) {
      pushNotification(store, st.id, {
        category: 'course',
        title: `Catalog Updated: ${title}`,
        message: `Admin published ${kind.replace('_', ' ')} to the course catalog.`,
      });
    }
    writeStore(store);
    invalidateCaches();
    res.status(201).json({ proposal });
  });

  app.delete('/api/admin/proposals/:id', authenticate, requireAdmin, (req: AuthedRequest, res) => {
    const id = req.params.id;
    const store = readStore();
    const idx = store.contentProposals.findIndex((p) => p.id === id);
    if (idx < 0) {
      res.status(404).json({ error: 'Content item not found.' });
      return;
    }
    store.contentProposals.splice(idx, 1);
    writeStore(store);
    invalidateCaches();
    res.json({ deleted: true });
  });

  // Admin Batch Quiz Publisher
  app.post('/api/admin/quizzes/batch', authenticate, requireAdmin, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const moduleId = typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : '';
    const lessonIdRaw = typeof req.body?.lessonId === 'string' ? req.body.lessonId.trim() : 'review';
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!moduleId) {
      res.status(400).json({ error: 'Target moduleId is required.' });
      return;
    }
    if (rawItems.length === 0 || rawItems.length > 50) {
      res.status(400).json({ error: 'Provide between 1 and 50 multiple-choice quiz questions.' });
      return;
    }

    const isReview = lessonIdRaw === 'review' || !lessonIdRaw;
    const modOrderMatch = moduleId.match(/(\d+)/);
    const modOrder = modOrderMatch ? Number(modOrderMatch[1]) : 1;

    const store = readStore();
    const existingCustomCount = store.contentProposals.filter(
      (p) => p.kind === 'quiz_create' && p.parentModuleId === moduleId
    ).length;

    const createdProposals: InstructorContentProposal[] = [];
    const now = new Date().toISOString();
    const reviewerName = `${user.firstName} ${user.lastName}`.trim();

    for (let i = 0; i < rawItems.length; i += 1) {
      const item = rawItems[i] as Record<string, unknown>;
      const title = typeof item?.title === 'string' ? item.title.trim().slice(0, 120) : '';
      const prompt = typeof item?.prompt === 'string' ? item.prompt.trim().slice(0, 600) : '';
      const rawOpts = Array.isArray(item?.options) ? item.options : [];
      const options = rawOpts.slice(0, 4).map((o) => (typeof o === 'string' ? o.trim() : ''));
      const explanation =
        typeof item?.explanation === 'string' && item.explanation.trim()
          ? item.explanation.trim().slice(0, 600)
          : 'Verified by administrator.';
      const level: QuizLevel =
        item?.level === 'hard' ? 'hard' : item?.level === 'medium' ? 'medium' : 'easy';
      const rawPts = Number(item?.points);
      const points: 10 | 20 | 30 =
        rawPts === 30 ? 30 : rawPts === 20 ? 20 : rawPts === 10 ? 10 : level === 'hard' ? 30 : level === 'medium' ? 20 : 10;
      const correctIdx = Number(item?.correctIndex);

      if (!title || !prompt || options.length !== 4 || options.some((o) => !o)) {
        res.status(400).json({
          error: `Question #${i + 1} requires a title, prompt, and all four multiple-choice options.`,
        });
        return;
      }
      if (!Number.isInteger(correctIdx) || correctIdx < 0 || correctIdx > 3) {
        res.status(400).json({
          error: `Question #${i + 1} must specify a valid correct option (A–D).`,
        });
        return;
      }

      const seqNum = existingCustomCount + i + 1;
      const quizId = `q-adm-${crypto.randomUUID().slice(0, 8)}`;
      const quizItem: QuizItem = {
        id: quizId,
        moduleId,
        lessonId: isReview ? undefined : lessonIdRaw,
        kind: isReview ? 'review' : 'lesson',
        numberLabel: `${modOrder}.${isReview ? 'R' : 'Q'}C${seqNum}`,
        title,
        level,
        points,
        prompt,
        options: [options[0], options[1], options[2], options[3]],
        correctIndex: correctIdx,
        explanation,
      };

      const proposal: InstructorContentProposal = {
        id: `prop-${crypto.randomUUID().slice(0, 10)}`,
        kind: 'quiz_create',
        targetId: quizId,
        parentModuleId: moduleId,
        title: `${quizItem.numberLabel} · ${quizItem.title}`,
        summary: `New ${isReview ? 'Module Review' : 'Lesson'} question (${level}, ${points} XP).`,
        payload: { quiz: quizItem },
        status: 'approved',
        createdByUserId: user.id,
        createdByName: reviewerName,
        reviewedByUserId: user.id,
        reviewedByName: reviewerName,
        reviewedAt: now,
        reviewNote: 'Published by Admin.',
        createdAt: now,
        updatedAt: now,
      };
      createdProposals.push(proposal);
    }

    for (let i = createdProposals.length - 1; i >= 0; i -= 1) {
      store.contentProposals.unshift(createdProposals[i]);
    }
    for (const st of store.users.filter((u) => u.role === 'student')) {
      pushNotification(store, st.id, {
        category: 'course',
        title: `New Quiz Questions Added (${createdProposals.length})`,
        message: `Admin published ${createdProposals.length} new quiz question(s) to ${moduleId}.`,
      });
    }
    writeStore(store);
    invalidateCaches();
    res.status(201).json({ proposals: createdProposals });
  });

  // Admin Users & Audit Log (Two Roles Only: student=USER, admin=ADMIN)
  app.get('/api/admin/users', authenticate, requireAdmin, (_req, res) => {
    const store = readStore();
    const users = store.users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: [u.firstName, u.middleName, u.lastName].filter(Boolean).join(' '),
      studentId: u.studentId,
      role: u.role === 'admin' ? 'admin' : 'student',
      cohort: u.cohort || '',
      approvalStatus: u.approvalStatus === 'suspended' ? 'suspended' : 'approved',
      createdAt: u.createdAt,
    }));
    res.json({ users });
  });

  app.patch('/api/admin/users/:userId', authenticate, requireAdmin, (req: AuthedRequest, res) => {
    const admin = req.authUser!;
    const targetId = req.params.userId;
    const store = readStore();
    const target = store.users.find((u) => u.id === targetId);
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.id === admin.id && (req.body?.status === 'suspended' || (req.body?.role && req.body.role !== 'admin'))) {
      res.status(400).json({ error: 'You cannot suspend or demote your own administrator account.' });
      return;
    }

    const adminName = `${admin.firstName} ${admin.lastName}`.trim();
    const changes: string[] = [];

    if (req.body?.status === 'suspended' || req.body?.status === 'approved') {
      target.approvalStatus = req.body.status;
      if (req.body.status === 'approved') target.rejectionReason = undefined;
      changes.push(`status=${req.body.status}`);
    }
    if (req.body?.role === 'student' || req.body?.role === 'user' || req.body?.role === 'admin') {
      const normalizedRole: UserRole = req.body.role === 'admin' ? 'admin' : 'student';
      target.role = normalizedRole;
      changes.push(`role=${normalizedRole}`);
    }

    if (changes.length > 0) {
      recordAudit(
        store,
        { id: admin.id, name: adminName, role: 'admin' },
        'ADMIN_USER_UPDATED',
        target.email,
        changes.join(' · '),
        target.id
      );
      writeStore(store);
      invalidateCaches();
    }

    res.json({ user: sanitizeUser(target) });
  });

  app.get('/api/admin/audit-logs', authenticate, requireAdmin, (_req, res) => {
    const store = readStore();
    res.json({ logs: store.auditLogs || [] });
  });

  app.post('/api/courses/enroll', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const moduleId = typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : '';
    const action = req.body?.action === 'unenroll' ? 'unenroll' : 'enroll';
    if (!moduleId) {
      res.status(400).json({ error: 'moduleId is required.' });
      return;
    }

    const store = readStore();
    const progress = store.progressByUser[user.id] || defaultProgress();
    const set = new Set(progress.enrolledModules || []);
    if (action === 'enroll') {
      set.add(moduleId);
    } else {
      set.delete(moduleId);
    }
    progress.enrolledModules = Array.from(set);
    store.progressByUser[user.id] = progress;
    writeStore(store);
    invalidateCaches();
    res.json({ progress });
  });

  app.post('/api/courses/modules', authenticate, requireAdmin, (req: AuthedRequest, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const subtitle = typeof req.body?.subtitle === 'string' ? req.body.subtitle.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const estimatedHours =
      typeof req.body?.estimatedHours === 'string' && req.body.estimatedHours.trim()
        ? req.body.estimatedHours.trim()
        : '1.5 hrs';

    if (!title || !description) {
      res.status(400).json({ error: 'Module title and description are required.' });
      return;
    }

    const store = readStore();
    const order = BUILTIN_MODULES_META.length + store.customModules.length + 1;
    const modId = `mod-custom-${crypto.randomUUID().slice(0, 8)}`;

    const firstTopicTitle =
      typeof req.body?.firstTopicTitle === 'string' && req.body.firstTopicTitle.trim()
        ? req.body.firstTopicTitle.trim()
        : `${title} Overview`;
    const firstTopicYoutube = parseCanonicalYouTubeUrl(
      typeof req.body?.youtubeUrl === 'string' ? req.body.youtubeUrl : ''
    ) || 'https://www.youtube.com/watch?v=3QhU9jd03a0';

    const rawWrittenGuide =
      typeof req.body?.writtenGuideText === 'string' ? req.body.writtenGuideText.trim() : '';
    const customGuideParagraphs = rawWrittenGuide
      ? rawWrittenGuide
          .split(/\n{2,}|\n/)
          .map((p: string) => p.trim())
          .filter(Boolean)
      : [];

    const moduleSections =
      customGuideParagraphs.length > 0
        ? customGuideParagraphs.map((para: string, idx: number) => ({
            heading: `Section ${idx + 1} — ${title}`,
            body: para,
          }))
        : [
            {
              heading: `1. Core Concepts of ${title}`,
              body: description,
            },
            {
              heading: '2. How It Applies in Campus & Field Networks',
              body: `${subtitle || title} builds practical networking skills for DOrSU students. Review the step-by-step topic breakdown and verify configuration steps carefully before testing.`,
            },
            {
              heading: '3. Verification & Best Practices',
              body: `After studying the written explanation in Topic 1 (${firstTopicTitle}), test your understanding using the interactive check and complete any linked lab activities.`,
            },
          ];

    const newModule: Module = {
      id: modId,
      order,
      title,
      subtitle: subtitle || 'Instructor-Authored DOrSU Course Module',
      description,
      estimatedHours,
      reviewQuizCount: 0,
      isCustom: true,
      createdBy: `${req.authUser!.firstName} ${req.authUser!.lastName}`,
      lessons: [
        {
          id: `les-${modId}-1`,
          moduleId: modId,
          order: 1,
          code: `${order}.1`,
          title: firstTopicTitle,
          goal: description,
          durationMin: 15,
          learnScreens: moduleSections.map((sec: { heading: string; body: string }) => ({
            title: sec.heading,
            body: sec.body,
            visualType: 'network-overview' as const,
            keyTerms: [
              {
                term: title,
                definition: subtitle || description,
              },
            ],
          })),
          videoTitle: `${firstTopicTitle} Lecture`,
          youtubeUrl: firstTopicYoutube,
          videoDuration: '15:00',
          transcript: rawWrittenGuide || description,
          tryActivity: {
            kind: 'match',
            prompt: `Match key concepts for ${firstTopicTitle}.`,
            pairs: [
              { id: 'p1', left: firstTopicTitle, right: description.slice(0, 80) },
              { id: 'p2', left: title, right: subtitle || 'DOrSU Module' },
            ],
          },
          recapPoints: [
            `Module ${order} core objectives introduced by ${req.authUser!.firstName} ${req.authUser!.lastName}.`,
            description.slice(0, 140),
            'Complete the lesson review and check your understanding in the quiz.',
          ],
          quizCount: 0,
        },
      ],
    };

    store.customModules.push(newModule);
    for (const u of store.users) {
      const p = store.progressByUser[u.id];
      if (p && !p.enrolledModules.includes(modId)) {
        p.enrolledModules.push(modId);
      }
      pushNotification(store, u.id, {
        category: 'course',
        title: `New Course Module Published: ${title}`,
        message: `${req.authUser!.firstName} ${req.authUser!.lastName} added Module ${order} to the DOrSU catalog.`,
      });
    }
    writeStore(store);
    invalidateCaches();
    res.status(201).json({ module: newModule });
  });

  app.post(
    '/api/courses/modules/:moduleId/lessons',
    authenticate,
    requireAdmin,
    (req: AuthedRequest, res) => {
      const moduleId = req.params.moduleId;
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const summaryEn = typeof req.body?.summaryEn === 'string' ? req.body.summaryEn.trim() : '';
      const durationMin = Math.max(5, Math.min(180, Math.round(Number(req.body?.durationMin ?? 15))));
      const localSetting =
        typeof req.body?.localSetting === 'string' && req.body.localSetting.trim()
          ? req.body.localSetting.trim()
          : 'DOrSU Main Campus';
      const rawYt = typeof req.body?.youtubeUrl === 'string' ? req.body.youtubeUrl.trim() : '';
      const youtubeUrl = rawYt
        ? parseCanonicalYouTubeUrl(rawYt)
        : 'https://www.youtube.com/watch?v=3QhU9jd03a0';

      if (rawYt && !youtubeUrl) {
        res.status(400).json({ error: 'Only valid YouTube links are supported for lesson videos.' });
        return;
      }
      if (!title || !summaryEn) {
        res.status(400).json({ error: 'Topic title and summary are required.' });
        return;
      }

      const keyPointsRaw = Array.isArray(req.body?.keyPoints)
        ? req.body.keyPoints.map((k: unknown) => String(k).trim()).filter(Boolean)
        : typeof req.body?.keyPointsText === 'string'
          ? req.body.keyPointsText
              .split('\n')
              .map((l: string) => l.trim())
              .filter(Boolean)
          : [];

      const store = readStore();
      const customMod = store.customModules.find((m) => m.id === moduleId);
      const builtinMod = BUILTIN_MODULES_META.find((m) => m.id === moduleId);
      if (!customMod && !builtinMod) {
        res.status(404).json({ error: 'Target module not found.' });
        return;
      }

      const rawWrittenBody =
        typeof req.body?.writtenBody === 'string' ? req.body.writtenBody.trim() : '';
      const writtenParagraphs = rawWrittenBody
        ? rawWrittenBody
            .split(/\n{2,}|\n/)
            .map((p: string) => p.trim())
            .filter(Boolean)
        : [];
      const resolvedKeyPoints =
        keyPointsRaw.length > 0
          ? keyPointsRaw
          : ['Review the full written explanation and verify all three mastery checks.'];

      const detailedSectionsEn =
        writtenParagraphs.length > 0
          ? writtenParagraphs.map((para: string, idx: number) => ({
              heading: `${idx + 1}. ${title} — Concept Breakdown`,
              body: para,
            }))
          : [
              {
                heading: `1. Core Explanation: ${title}`,
                body: summaryEn,
              },
              {
                heading: '2. Essential Rules & Key Takeaways',
                body: resolvedKeyPoints.join(' '),
              },
              {
                heading: `3. Practical Application (${localSetting})`,
                body: `Apply ${title} methodically inside ${localSetting}, verify connectivity step by step, and review all key concepts before taking assessments.`,
              },
            ];

      const existingCustomLessons = store.customLessonsByModule[moduleId] || [];
      const baseCount = customMod ? customMod.lessons.length : builtinMod!.lessonCount;
      const order = baseCount + existingCustomLessons.length + 1;
      const newLesson: Lesson = {
        id: `les-custom-${crypto.randomUUID().slice(0, 8)}`,
        moduleId,
        order,
        code: `${order}`,
        title,
        goal: summaryEn,
        durationMin,
        learnScreens: detailedSectionsEn.map((sec: { heading: string; body: string }) => ({
          title: sec.heading,
          body: sec.body,
          visualType: 'network-overview' as const,
          keyTerms: [
            {
              term: title,
              definition: summaryEn,
            },
          ],
        })),
        videoTitle: `${title} Briefing`,
        youtubeUrl: youtubeUrl!,
        videoDuration: `${durationMin}:00`,
        transcript: rawWrittenBody || summaryEn,
        tryActivity: {
          kind: 'match',
          prompt: `Match the core concepts from ${title}.`,
          pairs: [
            { id: 'p1', left: title, right: summaryEn.slice(0, 80) },
            { id: 'p2', left: localSetting, right: resolvedKeyPoints[0] || summaryEn.slice(0, 80) },
          ],
        },
        recapPoints: [
          resolvedKeyPoints[0] || summaryEn,
          resolvedKeyPoints[1] || `Applied at ${localSetting}`,
          resolvedKeyPoints[2] || 'Review all terms before advancing.',
        ],
        quizCount: 0,
      };

      if (customMod) {
        customMod.lessons.push(newLesson);
      } else {
        if (!store.customLessonsByModule[moduleId]) {
          store.customLessonsByModule[moduleId] = [];
        }
        store.customLessonsByModule[moduleId].push(newLesson);
      }

      writeStore(store);
      invalidateCaches();
      res.status(201).json({ lesson: newLesson });
    }
  );

  // Phase 2: Assignments, Submissions, Grading & Points Ledger
  app.get('/api/assignments', authenticate, (req: AuthedRequest, res) => {
    const store = readStore();
    const assignments = getAllAssignments(store);
    const mySubmissions = store.submissions.filter((s) => s.userId === req.authUser!.id);
    const allSubmissions = req.authUser!.role === 'admin' ? store.submissions : undefined;
    res.json({
      assignments,
      mySubmissions,
      allSubmissions,
    });
  });

  app.post('/api/assignments', authenticate, requireAdmin, (req: AuthedRequest, res) => {
    const moduleId = typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : 'mod-1';
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const instructions = typeof req.body?.instructions === 'string' ? req.body.instructions.trim() : '';
    const maxPoints = Math.max(10, Math.min(300, Math.round(Number(req.body?.maxPoints ?? 100))));
    const dueDateLabel =
      typeof req.body?.dueDateLabel === 'string' && req.body.dueDateLabel.trim()
        ? req.body.dueDateLabel.trim()
        : 'Open Submission';
    const rubric = Array.isArray(req.body?.rubric)
      ? req.body.rubric.map((r: unknown) => String(r).trim()).filter(Boolean)
      : ['Completeness and technical accuracy'];

    if (!title || !instructions) {
      res.status(400).json({ error: 'Assignment title and instructions are required.' });
      return;
    }

    const store = readStore();
    const created: AssignmentDefinition = {
      id: `assign-custom-${crypto.randomUUID().slice(0, 8)}`,
      moduleId,
      title,
      instructions,
      rubric: rubric.length > 0 ? rubric : ['Accuracy and clarity'],
      maxPoints,
      dueDateLabel,
      createdBy: `${req.authUser!.firstName} ${req.authUser!.lastName}`,
      isCustom: true,
    };
    store.customAssignments.push(created);

    for (const u of store.users) {
      pushNotification(store, u.id, {
        category: 'course',
        title: `New Assignment Posted: ${title}`,
        message: `Worth up to ${maxPoints} points (${dueDateLabel}).`,
      });
    }
    writeStore(store);
    invalidateCaches();
    res.status(201).json({ assignment: created });
  });

  app.post('/api/assignments/:assignmentId/submit', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const assignmentId = req.params.assignmentId;
    const submissionText =
      typeof req.body?.submissionText === 'string' ? req.body.submissionText.trim() : '';
    const referenceUrl = sanitizeOptionalHttpUrl(req.body?.referenceUrl);

    if (submissionText.length < 10) {
      res.status(400).json({ error: 'Please write at least 10 characters in your lab submission.' });
      return;
    }

    const store = readStore();
    const assignment = getAllAssignments(store).find((a) => a.id === assignmentId);
    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found.' });
      return;
    }

    const submission: AssignmentSubmission = {
      id: crypto.randomUUID(),
      assignmentId,
      userId: user.id,
      studentName: `${user.firstName} ${user.lastName}`,
      studentId: user.studentId,
      program: user.program,
      cohort: user.cohort || deriveDefaultCohort(user.program),
      submissionText: submissionText.slice(0, 4000),
      referenceUrl,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    store.submissions.unshift(submission);
    for (const adm of store.users.filter((u) => u.role === 'admin')) {
      pushNotification(store, adm.id, {
        category: 'course',
        title: `Submission Received: ${assignment.title}`,
        message: `${submission.studentName} (${submission.studentId}) submitted work for grading.`,
      });
    }
    writeStore(store);
    invalidateCaches();
    res.status(201).json({ submission });
  });

  app.post(
    '/api/assignments/submissions/:submissionId/grade',
    authenticate,
    requireAdmin,
    (req: AuthedRequest, res) => {
      const submissionId = req.params.submissionId;
      const store = readStore();
      const submission = store.submissions.find((s) => s.id === submissionId);
      if (!submission) {
        res.status(404).json({ error: 'Submission not found.' });
        return;
      }

      const assignment = getAllAssignments(store).find((a) => a.id === submission.assignmentId);
      const maxPts = assignment?.maxPoints || 100;
      const grade = Math.max(0, Math.min(maxPts, Math.round(Number(req.body?.grade ?? 0))));
      const feedback =
        typeof req.body?.feedback === 'string' ? req.body.feedback.trim().slice(0, 1000) : '';

      const prevBest = getGradedAssignmentPoints(store, submission.userId);
      submission.status = 'graded';
      submission.grade = grade;
      submission.feedback = feedback || 'Evaluated by administrator.';
      submission.gradedAt = new Date().toISOString();
      submission.gradedBy = `${req.authUser!.firstName} ${req.authUser!.lastName}`;

      const nextBest = getGradedAssignmentPoints(store, submission.userId);
      const deltaPts = Math.max(0, nextBest - prevBest);

      const studentProg = store.progressByUser[submission.userId] || defaultProgress();
      if (deltaPts > 0) {
        appendLedgerEntry(studentProg, {
          category: 'assignment',
          title: assignment?.title || 'Practical Assignment Grade',
          points: deltaPts,
          moduleId: assignment?.moduleId,
        });
      }
      studentProg.badges = computeBadges(studentProg, store, submission.userId);
      const studentUser = store.users.find((u) => u.id === submission.userId);
      if (studentUser) {
        syncRankOneReward(store, studentUser, studentProg);
      }
      store.progressByUser[submission.userId] = studentProg;

      pushNotification(store, submission.userId, {
        category: 'grade',
        title: `Assignment Graded: ${assignment?.title || submission.assignmentId}`,
        message: `Score: ${grade}/${maxPts} pts. ${submission.feedback}`,
      });

      writeStore(store);
      invalidateCaches();
      res.json({ submission });
    }
  );

  // Clean 6-step lesson progress & completion
  app.post('/api/progress/lesson', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const lessonId = typeof req.body?.lessonId === 'string' ? req.body.lessonId.trim() : '';
    const videoWatched = Boolean(req.body?.videoWatched);
    const interactiveDone = Boolean(req.body?.interactiveDone);
    const recapDone = Boolean(req.body?.recapDone);
    const completed = Boolean(req.body?.completed);
    const studySeconds =
      typeof req.body?.studySeconds === 'number' && Number.isFinite(req.body.studySeconds)
        ? Math.max(0, Math.round(req.body.studySeconds))
        : undefined;

    if (!lessonId) {
      res.status(400).json({ error: 'lessonId is required.' });
      return;
    }

    const store = readStore();
    const progress = store.progressByUser[user.id] || defaultProgress();
    ensureProgressVerificationDefaults(user.id, progress);

    const alreadyCompleted = progress.completedLessons.includes(lessonId);
    if (
      completed &&
      !alreadyCompleted &&
      user.role !== 'admin' &&
      studySeconds !== undefined &&
      studySeconds < 60
    ) {
      res.status(400).json({
        error: 'Complete the minimum page-by-page study timer (at least 1 minute) before finishing this lesson.',
      });
      return;
    }

    if (!progress.lessonVerification) {
      progress.lessonVerification = {};
    }
    const verification: LessonVerificationRecord = progress.lessonVerification[lessonId] || {
      videoWatched: progress.watchedVideos.includes(lessonId),
      interactiveDone: false,
      recapDone: false,
      quizPassed: false,
    };
    if (studySeconds !== undefined) {
      verification.studySeconds = Math.max(verification.studySeconds || 0, studySeconds);
    }

    const modMatch = lessonId.match(/^les-(\d+)-/);
    const customParent = Object.entries(store.customLessonsByModule).find(([, list]) =>
      list.some((l) => l.id === lessonId)
    );
    const modId = modMatch ? `mod-${modMatch[1]}` : customParent?.[0];

    if (videoWatched) {
      if (!progress.watchedVideos.includes(lessonId)) {
        progress.watchedVideos.push(lessonId);
        appendLedgerEntry(progress, {
          category: 'video',
          title: `Watched Lesson Video (${lessonId})`,
          points: 15,
          moduleId: modId,
        });
      }
      verification.videoWatched = true;
    }

    if (interactiveDone) {
      verification.interactiveDone = true;
    }

    if (recapDone || completed) {
      verification.recapDone = true;
    }

    if (completed) {
      if (!progress.watchedVideos.includes(lessonId)) {
        progress.watchedVideos.push(lessonId);
        appendLedgerEntry(progress, {
          category: 'video',
          title: `Watched Lesson Video (${lessonId})`,
          points: 15,
          moduleId: modId,
        });
      }
      verification.videoWatched = true;
      verification.interactiveDone = true;
      verification.recapDone = true;
      verification.quizPassed = true;
      if (!verification.verificationCode) {
        verification.verificationCode = buildLessonVerificationCode(user.id, lessonId);
      }
      if (!verification.completedAt) {
        verification.completedAt = new Date().toISOString();
      }
      if (!progress.completedLessons.includes(lessonId)) {
        progress.completedLessons.push(lessonId);
        incrementDailyGoal(progress);
        appendLedgerEntry(progress, {
          category: 'lesson',
          title: `Completed Lesson (${lessonId})`,
          points: 25,
          moduleId: modId,
        });
      }
    }

    progress.lessonVerification[lessonId] = verification;
    recordDailyStreak(store, user.id, progress);
    checkModuleCompletionBonus(store, user.id, progress, modId);

    const prevBadges = new Set(progress.badges);
    progress.badges = computeBadges(progress, store, user.id);
    for (const b of progress.badges) {
      if (!prevBadges.has(b)) {
        pushNotification(store, user.id, {
          category: 'badge',
          title: `Achievement Unlocked: ${b}`,
          message: 'Your NetWise profile earned a new badge.',
        });
      }
    }

    store.progressByUser[user.id] = progress;
    syncRankOneReward(store, user, progress);
    writeStore(store);
    invalidateCaches();
    res.json({ progress, verification });
  });

  // Get all user notes across lessons
  app.get('/api/notes', authenticate, (req: AuthedRequest, res) => {
    const store = readStore();
    const notes = store.lessonNotesByUser[req.authUser!.id] || {};
    res.json({ notes });
  });

  // Lesson Q&A Threads & Personal Notes
  app.get('/api/lessons/:lessonId/workspace', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const lessonId = String(req.params.lessonId || '').trim();
    if (!lessonId) {
      res.status(400).json({ error: 'lessonId is required.' });
      return;
    }
    const store = readStore();
    const note = store.lessonNotesByUser[user.id]?.[lessonId] || '';
    const rawComments = store.lessonCommentsByLesson[lessonId] || [];
    const comments = rawComments.map((c) => {
      const author = store.users.find((u) => u.id === c.userId);
      const authorProg = store.progressByUser[c.userId];
      const authorPts = authorProg ? getPointsBreakdown(authorProg, store, c.userId).totalPoints : 0;
      return {
        ...c,
        authorAvatarUrl: author?.avatarUrl,
        authorTotalPoints: authorPts,
      };
    });
    res.json({ note, comments });
  });

  app.put('/api/lessons/:lessonId/note', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const lessonId = String(req.params.lessonId || '').trim();
    const note = typeof req.body?.note === 'string' ? req.body.note.slice(0, 4000) : '';
    if (!lessonId) {
      res.status(400).json({ error: 'lessonId is required.' });
      return;
    }
    const store = readStore();
    if (!store.lessonNotesByUser[user.id]) {
      store.lessonNotesByUser[user.id] = {};
    }
    store.lessonNotesByUser[user.id][lessonId] = note;
    writeStore(store);
    res.json({ saved: true, note });
  });

  app.post('/api/lessons/:lessonId/comments', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const lessonId = String(req.params.lessonId || '').trim();
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    const parentId =
      typeof req.body?.parentId === 'string' && req.body.parentId.trim()
        ? req.body.parentId.trim()
        : undefined;

    if (!lessonId || body.length < 2) {
      res.status(400).json({ error: 'Please write a question or reply before posting.' });
      return;
    }

    const store = readStore();
    if (!store.lessonCommentsByLesson[lessonId]) {
      store.lessonCommentsByLesson[lessonId] = [];
    }
    const authorProg = store.progressByUser[user.id] || defaultProgress();
    const authorPts = getPointsBreakdown(authorProg, store, user.id).totalPoints;
    const comment: LessonComment = {
      id: crypto.randomUUID(),
      lessonId,
      userId: user.id,
      authorName: `${user.firstName} ${user.lastName}`,
      authorRole: user.role,
      authorAvatarUrl: user.avatarUrl,
      authorTotalPoints: authorPts,
      studentId: user.studentId,
      body: body.slice(0, 1500),
      parentId,
      createdAt: new Date().toISOString(),
    };
    store.lessonCommentsByLesson[lessonId].unshift(comment);
    store.lessonCommentsByLesson[lessonId] = store.lessonCommentsByLesson[lessonId].slice(0, 120);

    if (parentId) {
      const parent = store.lessonCommentsByLesson[lessonId].find((c) => c.id === parentId);
      if (parent && parent.userId !== user.id) {
        pushNotification(store, parent.userId, {
          category: 'course',
          title: `New Reply in Lesson Q&A`,
          message: `${comment.authorName} replied to your question in ${lessonId}.`,
        });
      }
    }

    writeStore(store);
    const enriched = store.lessonCommentsByLesson[lessonId].map((c) => {
      const a = store.users.find((u) => u.id === c.userId);
      const ap = store.progressByUser[c.userId];
      return {
        ...c,
        authorAvatarUrl: a?.avatarUrl,
        authorTotalPoints: ap ? getPointsBreakdown(ap, store, c.userId).totalPoints : 0,
      };
    });
    res.status(201).json({ comment, comments: enriched });
  });

  app.post('/api/progress/video-link', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const lessonId = typeof req.body?.lessonId === 'string' ? req.body.lessonId.trim() : '';
    const youtubeUrl = typeof req.body?.youtubeUrl === 'string' ? req.body.youtubeUrl.trim() : '';
    if (!lessonId) {
      res.status(400).json({ error: 'lessonId is required.' });
      return;
    }

    const store = readStore();
    const progress = store.progressByUser[user.id] || defaultProgress();
    if (!progress.customVideoLinks) progress.customVideoLinks = {};

    if (!youtubeUrl) {
      delete progress.customVideoLinks[lessonId];
    } else {
      const canonical = parseCanonicalYouTubeUrl(youtubeUrl);
      if (!canonical) {
        res.status(400).json({
          error: 'Only valid YouTube links (youtube.com or youtu.be) are allowed.',
        });
        return;
      }
      progress.customVideoLinks[lessonId] = canonical;
    }

    store.progressByUser[user.id] = progress;
    writeStore(store);
    res.json({ progress });
  });

  // Phase 4: Anti-Cheating Integrity Events Endpoint
  app.post('/api/integrity/event', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const quizId = typeof req.body?.quizId === 'string' ? req.body.quizId.trim() : '';
    const type =
      req.body?.type === 'copy_attempt' || req.body?.type === 'tab_switch'
        ? req.body.type
        : 'tab_switch';
    const detail =
      typeof req.body?.detail === 'string'
        ? req.body.detail.trim().slice(0, 240)
        : 'Focus shift detected during active exam.';

    if (!quizId) {
      res.status(400).json({ error: 'quizId is required.' });
      return;
    }

    const store = readStore();
    store.integrityEvents.unshift({
      id: crypto.randomUUID(),
      userId: user.id,
      studentName: `${user.firstName} ${user.lastName}`,
      studentId: user.studentId,
      quizId,
      type,
      detail,
      timestamp: new Date().toISOString(),
    });
    store.integrityEvents = store.integrityEvents.slice(0, 200);
    writeStore(store);
    invalidateCaches();
    res.json({ logged: true });
  });

  app.post('/api/progress/quiz', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const quizId = typeof req.body?.quizId === 'string' ? req.body.quizId.trim() : '';
    const moduleId = typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : '';
    const kind: StoredQuizKind =
      req.body?.kind === 'pretest' ||
      req.body?.kind === 'lesson' ||
      req.body?.kind === 'review' ||
      req.body?.kind === 'exam' ||
      req.body?.kind === 'module' ||
      req.body?.kind === 'scenario' ||
      req.body?.kind === 'cmd_scenario' ||
      req.body?.kind === 'final'
        ? req.body.kind
        : 'lesson';
    const level: QuizLevel | undefined =
      req.body?.level === 'easy' || req.body?.level === 'medium' || req.body?.level === 'hard'
        ? req.body.level
        : undefined;
    const score = Number(req.body?.score ?? 0);
    const total = Number(req.body?.total ?? 0);
    const durationSec = Math.max(0, Math.round(Number(req.body?.durationSec ?? 0)));
    const tabSwitches = Math.max(0, Math.round(Number(req.body?.tabSwitches ?? 0)));

    if (!quizId || !moduleId || total <= 0 || score < 0 || score > total) {
      res.status(400).json({ error: 'Invalid quiz submission payload.' });
      return;
    }

    const percentage = Math.round((score / total) * 100);
    const passed = percentage >= 75;
    const flaggedForReview =
      tabSwitches >= 3 || (total >= 10 && durationSec > 0 && durationSec < total * 1.2);

    const requestedPts = Number(req.body?.pointsEarned);
    const computedPointsEarned =
      kind === 'exam'
        ? score * 10
        : Number.isFinite(requestedPts) && requestedPts >= 0
          ? Math.round(requestedPts)
          : kind === 'lesson' || kind === 'review'
            ? score * (level === 'hard' ? 30 : level === 'medium' ? 20 : 10)
            : score * 10;

    const record = {
      quizId,
      moduleId,
      kind,
      level,
      score,
      total,
      pointsEarned: computedPointsEarned,
      percentage,
      passed,
      takenAt: new Date().toISOString(),
      durationSec,
      tabSwitches,
      flaggedForReview,
    };

    const store = readStore();
    const progress = store.progressByUser[user.id] || defaultProgress();
    ensureProgressVerificationDefaults(user.id, progress);

    const isFirstAttemptForQuiz = !progress.bestQuizScores[quizId];
    const wasAlreadyPassed = Boolean(progress.bestQuizScores[quizId]?.passed);
    const prevBest = progress.bestQuizScores[quizId];
    if (prevBest && (kind === 'lesson' || kind === 'review' || kind === 'exam')) {
      res.status(409).json({
        error: 'This quiz has already been submitted. Retries are not allowed.',
      });
      return;
    }
    progress.quizHistory.unshift(record);
    progress.quizHistory = progress.quizHistory.slice(0, 120);

    const prevPointsEarned = prevBest ? getQuizRecordPoints(prevBest) : 0;
    if (!prevBest || computedPointsEarned >= prevPointsEarned || score > prevBest.score) {
      progress.bestQuizScores[quizId] = record;
    }
    const deltaPts = Math.max(0, computedPointsEarned - prevPointsEarned);
    if (deltaPts > 0) {
      appendLedgerEntry(progress, {
        category:
          kind === 'exam' ? 'module_exam' : kind === 'review' ? 'review_quiz' : 'quiz',
        title: `Quiz XP (${quizId})`,
        points: deltaPts,
        moduleId,
      });
    }

    if (passed && !wasAlreadyPassed) {
      incrementDailyGoal(progress);
    }

    let bonusEarned = 0;
    if (isFirstAttemptForQuiz && score === total && total > 1) {
      progress.perfectQuizCount = (progress.perfectQuizCount || 0) + 1;
      progress.bonusPoints = (progress.bonusPoints || 0) + 5;
      bonusEarned += 5;
      appendLedgerEntry(progress, {
        category: 'bonus',
        title: `First-Try Perfect Score (${quizId})`,
        points: 5,
        moduleId,
      });
    }

    bonusEarned += recordDailyStreak(store, user.id, progress);
    bonusEarned += checkModuleCompletionBonus(store, user.id, progress, moduleId);

    const passedAllExams = CORE_CERT_MODULE_IDS.every(
      (id) => progress.bestQuizScores[`exam-${id}`]?.passed
    );
    if (((kind === 'final' && passed) || passedAllExams) && !progress.certificateId) {
      progress.certificateId = `DORSU-NW-${new Date().getFullYear()}-${crypto
        .randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;
      progress.certificateIssuedAt = new Date().toISOString();
    }

    progress.badges = computeBadges(progress, store, user.id);
    store.progressByUser[user.id] = progress;
    syncRankOneReward(store, user, progress);
    writeStore(store);
    invalidateCaches();

    const { myRankCard } = buildConfigurableLeaderboard(store, user, { scope: 'global' });
    res.json({
      progress,
      record,
      bonusEarned,
      totalPoints: getPointsBreakdown(progress, store, user.id).totalPoints,
      rank: myRankCard.rank,
      flaggedForReview,
    });
  });

  app.post('/api/progress/wiring', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const challengeId = typeof req.body?.challengeId === 'string' ? req.body.challengeId.trim() : '';
    const score = Math.max(0, Math.min(250, Math.round(Number(req.body?.score ?? 0))));
    const attempts = Math.max(1, Math.round(Number(req.body?.attempts ?? 1)));
    const timeSpent = Math.max(1, Math.round(Number(req.body?.timeSpent ?? 1)));

    if (!challengeId) {
      res.status(400).json({ error: 'challengeId is required.' });
      return;
    }

    const store = readStore();
    const progress = store.progressByUser[user.id] || defaultProgress();
    ensureProgressVerificationDefaults(user.id, progress);

    const prev = progress.wiringScores[challengeId];
    const prevScore = prev?.score || 0;
    const targetMod =
      challengeId === 'lab-4-8'
        ? 'mod-4'
        : /^(w\d+|big-\d+)$/i.test(challengeId)
          ? 'mod-8'
          : 'mod-3';

    if (!prev || score >= prev.score) {
      progress.wiringScores[challengeId] = {
        challengeId,
        score,
        attempts,
        timeSpent,
        completedAt: new Date().toISOString(),
      };
    }
    if (!prev) {
      incrementDailyGoal(progress);
    }
    const deltaPts = Math.max(0, score - prevScore);
    if (deltaPts > 0) {
      appendLedgerEntry(progress, {
        category: 'wiring',
        title: `Simulation Lab (${challengeId})`,
        points: deltaPts,
        moduleId: targetMod,
      });
    }

    if (attempts === 1 && (!prev || prev.attempts > 1)) {
      progress.zeroErrorSimCount = (progress.zeroErrorSimCount || 0) + 1;
      progress.bonusPoints = (progress.bonusPoints || 0) + 25;
      appendLedgerEntry(progress, {
        category: 'bonus',
        title: `First-Try Simulation Bonus (${challengeId})`,
        points: 25,
        moduleId: targetMod,
      });
    }
    recordDailyStreak(store, user.id, progress);

    progress.badges = computeBadges(progress, store, user.id);
    store.progressByUser[user.id] = progress;
    syncRankOneReward(store, user, progress);
    writeStore(store);
    invalidateCaches();

    const { myRankCard } = buildConfigurableLeaderboard(store, user, { scope: 'global' });
    res.json({
      progress,
      totalPoints: getPointsBreakdown(progress, store, user.id).totalPoints,
      rank: myRankCard.rank,
    });
  });

  app.post('/api/progress/cmd', authenticate, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const challengeId = typeof req.body?.challengeId === 'string' ? req.body.challengeId.trim() : '';
    const score = Math.max(0, Math.min(250, Math.round(Number(req.body?.score ?? 0))));
    const commandsCount = Math.max(1, Math.round(Number(req.body?.commandsCount ?? 1)));

    if (!challengeId) {
      res.status(400).json({ error: 'challengeId is required.' });
      return;
    }

    const store = readStore();
    const progress = store.progressByUser[user.id] || defaultProgress();
    if (!progress.cmdScores) progress.cmdScores = {};
    const prev = progress.cmdScores[challengeId];
    const prevScore = prev?.score || 0;
    const cmdMod = /^cmd-\d+$/i.test(challengeId) ? 'mod-7' : 'mod-4';
    if (!prev || score >= prev.score) {
      progress.cmdScores[challengeId] = {
        challengeId,
        score,
        commandsCount,
        completedAt: new Date().toISOString(),
      };
    }
    if (!prev) {
      incrementDailyGoal(progress);
    }
    const deltaPts = Math.max(0, score - prevScore);
    if (deltaPts > 0) {
      appendLedgerEntry(progress, {
        category: 'cmd_lab',
        title: `CMD Lab (${challengeId})`,
        points: deltaPts,
        moduleId: cmdMod,
      });
    }

    recordDailyStreak(store, user.id, progress);

    progress.badges = computeBadges(progress, store, user.id);
    store.progressByUser[user.id] = progress;
    syncRankOneReward(store, user, progress);
    writeStore(store);
    invalidateCaches();

    const { myRankCard } = buildConfigurableLeaderboard(store, user, { scope: 'global' });
    res.json({
      progress,
      totalPoints: getPointsBreakdown(progress, store, user.id).totalPoints,
      rank: myRankCard.rank,
    });
  });

  // Configurable Multi-Scope Leaderboard (Overall, Module, Weekly) with Server-Side TTL Cache
  app.get('/api/leaderboard', authenticate, (req: AuthedRequest, res) => {
    const currentUser = req.authUser!;
    const scopeParam = typeof req.query.scope === 'string' ? req.query.scope : 'global';
    const scope: LeaderboardScope =
      scopeParam === 'cohort' ||
      scopeParam === 'course' ||
      scopeParam === 'module' ||
      scopeParam === 'weekly' ||
      scopeParam === 'global'
        ? scopeParam
        : 'global';
    const cohort = typeof req.query.cohort === 'string' ? req.query.cohort : undefined;
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;

    const cacheKey = `lb:${currentUser.id}:${scope}:${cohort || ''}:${courseId || ''}`;
    const cached = responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      cacheHits += 1;
      res.json({
        ...(cached.payload as object),
        cacheInfo: getCacheStats(),
        fromCache: true,
      });
      return;
    }

    cacheMisses += 1;
    const store = readStore();
    const userProg = store.progressByUser[currentUser.id] || defaultProgress();
    if (syncRankOneReward(store, currentUser, userProg)) {
      store.progressByUser[currentUser.id] = userProg;
      writeStore(store);
    }
    const { entries, myRankCard, overallLeader, sectionLeaders } = buildConfigurableLeaderboard(
      store,
      currentUser,
      {
        scope,
        cohortFilter: cohort,
        courseId,
      }
    );

    const userCohortSet = new Set<string>(DORSU_COHORTS);
    for (const u of store.users) {
      if (u.cohort && isValidSectionCode(u.cohort)) {
        userCohortSet.add(u.cohort.toUpperCase());
      }
    }

    const availableCourses = [
      ...BUILTIN_MODULES_META.map((m) => ({ id: m.id, title: m.title })),
      ...store.customModules.map((m) => ({ id: m.id, title: m.title })),
    ];

    const payload = {
      entries,
      myRankCard,
      overallLeader,
      sectionLeaders,
      currentSeasonId: getCurrentSeasonId(),
      availableCohorts: Array.from(userCohortSet).sort(),
      availableCourses,
    };

    responseCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload,
    });
    cacheLastRefreshedAt = new Date().toISOString();

    res.json({
      ...payload,
      cacheInfo: getCacheStats(),
      fromCache: false,
    });
  });

  // Phase 4: Notifications Automation
  app.get('/api/notifications', authenticate, (req: AuthedRequest, res) => {
    const store = readStore();
    const items = store.notificationsByUser[req.authUser!.id] || [];
    res.json({
      notifications: items,
      unreadCount: items.filter((n) => !n.read).length,
    });
  });

  app.post('/api/notifications/read', authenticate, (req: AuthedRequest, res) => {
    const store = readStore();
    const items = store.notificationsByUser[req.authUser!.id] || [];
    const targetId = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const markAll = Boolean(req.body?.all) || !targetId;

    for (const n of items) {
      if (markAll || n.id === targetId) {
        n.read = true;
      }
    }
    store.notificationsByUser[req.authUser!.id] = items;
    writeStore(store);
    res.json({
      notifications: items,
      unreadCount: items.filter((n) => !n.read).length,
    });
  });

  app.post('/api/notifications/clear', authenticate, (req: AuthedRequest, res) => {
    const store = readStore();
    const items = store.notificationsByUser[req.authUser!.id] || [];
    const clearAll = Boolean(req.body?.all);
    const next = clearAll ? [] : items.filter((n) => !n.read);
    store.notificationsByUser[req.authUser!.id] = next;
    writeStore(store);
    res.json({
      notifications: next,
      unreadCount: next.filter((n) => !n.read).length,
    });
  });

  // Admin Analytics & Completion Reports
  app.get('/api/admin/analytics', authenticate, requireAdmin, (_req, res) => {
    const cacheKey = 'admin:analytics';
    const cached = responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      cacheHits += 1;
      res.json({
        ...(cached.payload as object),
        cacheStats: getCacheStats(),
      });
      return;
    }

    cacheMisses += 1;
    const store = readStore();
    const students = store.users.filter((u) => u.role === 'student');
    const allUsers = store.users;
    const totalLessonsAll =
      BUILTIN_MODULES_META.reduce((s, m) => s + m.lessonCount, 0) +
      store.customModules.reduce((s, m) => s + m.lessons.length, 0) +
      Object.values(store.customLessonsByModule).reduce((s, arr) => s + arr.length, 0);

    let activeThisWeek = 0;
    let completionSum = 0;
    const seasonId = getCurrentSeasonId();

    const completionRows = allUsers.map((u) => {
      const prog = store.progressByUser[u.id] || defaultProgress();
      const bd = getPointsBreakdown(prog, store, u.id);
      if (bd.weeklyPoints > 0) activeThisWeek += 1;
      const pct = totalLessonsAll > 0 ? Math.round((prog.completedLessons.length / totalLessonsAll) * 100) : 0;
      if (u.role === 'student') completionSum += pct;

      const examsPassed = Object.values(prog.bestQuizScores).filter((q) => q.passed).length;
      const assignmentsGraded = store.submissions.filter(
        (s) => s.userId === u.id && s.status === 'graded'
      ).length;

      return {
        userId: u.id,
        fullName: `${u.firstName} ${u.lastName}`,
        studentId: u.studentId,
        email: u.email,
        program: u.program,
        cohort: u.cohort || deriveDefaultCohort(u.program),
        role: u.role,
        enrolledCount: (prog.enrolledModules || []).length,
        lessonsCompleted: prog.completedLessons.length,
        examsPassed,
        assignmentsGraded,
        totalPoints: bd.totalPoints,
        weeklyPoints: (prog.pointsLedger || [])
          .filter((e) => e.seasonId === seasonId)
          .reduce((a, b) => a + b.points, 0),
        certificateId: prog.certificateId,
      };
    });

    const allMods = [
      ...BUILTIN_MODULES_META.map((m) => ({
        id: m.id,
        title: m.title,
        lessonCount: m.lessonCount + (store.customLessonsByModule[m.id]?.length || 0),
      })),
      ...store.customModules.map((m) => ({
        id: m.id,
        title: m.title,
        lessonCount: m.lessons.length,
      })),
    ];

    const moduleMetrics = allMods.map((mod) => {
      let enrolledCount = 0;
      let progressPctSum = 0;
      let takers = 0;
      let passers = 0;
      let scoreSum = 0;

      for (const u of allUsers) {
        const prog = store.progressByUser[u.id] || defaultProgress();
        if ((prog.enrolledModules || []).includes(mod.id)) {
          enrolledCount += 1;
          const prefix = mod.id.replace('mod-', 'les-');
          const done = prog.completedLessons.filter((l) => l.startsWith(`${prefix}-`)).length;
          progressPctSum += mod.lessonCount > 0 ? Math.min(100, Math.round((done / mod.lessonCount) * 100)) : 0;
        }
        const exam = prog.bestQuizScores[`quiz-${mod.id}`];
        if (exam) {
          takers += 1;
          scoreSum += exam.percentage;
          if (exam.passed) passers += 1;
        }
      }

      return {
        moduleId: mod.id,
        title: mod.title,
        enrolledCount,
        avgLessonProgressPercent: enrolledCount > 0 ? Math.round(progressPctSum / enrolledCount) : 0,
        passRatePercent: takers > 0 ? Math.round((passers / takers) * 100) : 0,
        avgScorePercent: takers > 0 ? Math.round(scoreSum / takers) : 0,
      };
    });

    const cohortBuckets = new Map<string, { count: number; ptsSum: number; lesSum: number }>();
    for (const row of completionRows) {
      const b = cohortBuckets.get(row.cohort) || { count: 0, ptsSum: 0, lesSum: 0 };
      b.count += 1;
      b.ptsSum += row.totalPoints;
      b.lesSum += row.lessonsCompleted;
      cohortBuckets.set(row.cohort, b);
    }

    const cohortMetrics = Array.from(cohortBuckets.entries()).map(([cohort, b]) => ({
      cohort,
      studentsCount: b.count,
      avgPoints: Math.round(b.ptsSum / b.count),
      avgLessonsDone: Math.round((b.lesSum / b.count) * 10) / 10,
    }));

    const payload = {
      summary: {
        totalStudents: students.length,
        totalInstructors: allUsers.length - students.length,
        activeThisWeek,
        avgCompletionPercent: students.length > 0 ? Math.round(completionSum / students.length) : 0,
        pendingAssignments: store.submissions.filter((s) => s.status === 'pending').length,
        flaggedAttempts: store.integrityEvents.length,
        totalCustomModules: store.customModules.length,
      },
      moduleMetrics,
      cohortMetrics,
      completionRows,
      gradingQueue: store.submissions.slice(0, 50),
      integrityAlerts: store.integrityEvents.slice(0, 50),
    };

    responseCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload,
    });
    cacheLastRefreshedAt = new Date().toISOString();

    res.json({
      ...payload,
      cacheStats: getCacheStats(),
    });
  });

  app.get('/api/admin/completion-report.csv', authenticate, requireAdmin, (_req, res) => {
    const store = readStore();
    const header = [
      'Student ID',
      'Full Name',
      'Email',
      'Role',
      'Program',
      'Cohort',
      'Enrolled Modules',
      'Lessons Completed',
      'Exams Passed',
      'Total Points',
      'Weekly Season Points',
      'Certificate Code',
    ];

    const seasonId = getCurrentSeasonId();
    const rows = store.users.map((u) => {
      const prog = store.progressByUser[u.id] || defaultProgress();
      const bd = getPointsBreakdown(prog, store, u.id);
      const examsPassed = Object.values(prog.bestQuizScores).filter((q) => q.passed).length;
      const weeklyPts = (prog.pointsLedger || [])
        .filter((e) => e.seasonId === seasonId)
        .reduce((a, b) => a + b.points, 0);

      return [
        u.studentId,
        `${u.firstName} ${u.lastName}`,
        u.email,
        u.role,
        u.program,
        u.cohort || deriveDefaultCohort(u.program),
        (prog.enrolledModules || []).length,
        prog.completedLessons.length,
        examsPassed,
        bd.totalPoints,
        weeklyPts,
        prog.certificateId || 'Pending',
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    const csv = [header.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="dorsu-netwise-completion-report.csv"');
    res.send(csv);
  });

  // Gamification State & Admin Events/Economy Endpoints (G1–G16)
  app.get('/api/game/state', authenticate, (req: AuthedRequest, res) => {
    const store = readStore();
    const state = store.gameStateByUser?.[req.authUser!.id] || null;
    res.json({ gameState: state });
  });

  app.put('/api/game/state', authenticate, (req: AuthedRequest, res) => {
    const bodyState = req.body?.gameState;
    if (!bodyState || typeof bodyState !== 'object' || Array.isArray(bodyState)) {
      res.status(400).json({ error: 'Invalid gameState payload.' });
      return;
    }
    const store = readStore();
    if (!store.gameStateByUser) store.gameStateByUser = {};
    store.gameStateByUser[req.authUser!.id] = bodyState as Record<string, unknown>;
    writeStore(store);
    res.json({ ok: true, gameState: store.gameStateByUser[req.authUser!.id] });
  });

  app.get('/api/game/admin-config', authenticate, (req: AuthedRequest, res) => {
    const store = readStore();
    const isStaff = req.authUser?.role === 'admin';
    let stats: {
      totalPlayersWithGameState: number;
      activeStreaksCount: number;
      totalCoinsCirculating: number;
      avgAchievementsUnlocked: number;
    } | undefined;

    if (isStaff) {
      const states = Object.values(store.gameStateByUser || {});
      const activeStreaksCount = states.filter(
        (s) => typeof s.streak === 'number' && s.streak >= 1
      ).length;
      const totalCoinsCirculating = states.reduce(
        (sum, s) => sum + (typeof s.coins === 'number' ? s.coins : 0),
        0
      );
      const totalBadges = states.reduce((sum, s) => {
        const ach = s.achievementsUnlocked;
        return sum + (ach && typeof ach === 'object' ? Object.keys(ach).length : 0);
      }, 0);
      stats = {
        totalPlayersWithGameState: states.length,
        activeStreaksCount,
        totalCoinsCirculating,
        avgAchievementsUnlocked:
          states.length > 0 ? Math.round((totalBadges / states.length) * 10) / 10 : 0,
      };
    }

    res.json({
      config: store.adminGameConfig || null,
      stats,
    });
  });

  app.put('/api/game/admin-config', authenticate, requireAdmin, (req: AuthedRequest, res) => {
    const raw = req.body || {};
    const store = readStore();
    const prev = store.adminGameConfig || {};
    const evt = raw.activeEvent && typeof raw.activeEvent === 'object' ? raw.activeEvent : prev.activeEvent;

    const cleanEvent = evt
      ? {
          id: typeof evt.id === 'string' && evt.id.trim() ? evt.id.trim() : 'evt-cyber-safety',
          title: typeof evt.title === 'string' && evt.title.trim() ? evt.title.trim().slice(0, 80) : 'Cyber Safety Week',
          description:
            typeof evt.description === 'string' && evt.description.trim()
              ? evt.description.trim().slice(0, 220)
              : 'Earn bonus XP and coins across lessons & quizzes!',
          emoji: typeof evt.emoji === 'string' && evt.emoji.trim() ? evt.emoji.trim().slice(0, 6) : '🛡️',
          bonusMultiplier: Math.max(1, Math.min(5, Number(evt.bonusMultiplier) || 2)),
          targetActivityCount: Math.max(1, Math.min(30, Number(evt.targetActivityCount) || 5)),
          rewardCoins: Math.max(5, Math.min(500, Number(evt.rewardCoins) || 45)),
          rewardChest: (['common', 'rare', 'epic', 'legendary'].includes(evt.rewardChest)
            ? evt.rewardChest
            : 'epic') as 'common' | 'rare' | 'epic' | 'legendary',
          focusModuleId: typeof evt.focusModuleId === 'string' ? evt.focusModuleId : 'mod-6',
        }
      : undefined;

    store.adminGameConfig = {
      activeEvent: cleanEvent,
      xpMultiplier: Math.max(1, Math.min(5, Number(raw.xpMultiplier ?? prev.xpMultiplier) || 1)),
      coinMultiplier: Math.max(1, Math.min(5, Number(raw.coinMultiplier ?? prev.coinMultiplier) || 1)),
      updatedAt: new Date().toISOString(),
    };

    recordAudit(
      store,
      {
        id: req.authUser!.id,
        name: `${req.authUser!.firstName} ${req.authUser!.lastName}`,
        role: req.authUser!.role,
      },
      'UPDATE_GAME_ECONOMY',
      cleanEvent?.title || 'Game Economy',
      `Updated active event multiplier (${cleanEvent?.bonusMultiplier ?? 1}x) and economy config.`
    );
    writeStore(store);
    res.json({ ok: true, config: store.adminGameConfig });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Normalize legacy stored records (e.g. convert instructor -> student) and sync env-configured admin
  {
    const bootStore = readStore();
    let changed = false;

    const rawFile = fs.existsSync(STORE_PATH) ? fs.readFileSync(STORE_PATH, 'utf8') : '';
    if (rawFile.includes('"instructor"') || rawFile.includes('"pending"') || rawFile.includes('"rejected"')) {
      changed = true;
    }

    if (ADMIN_EMAIL && ADMIN_PASSCODE) {
      const existingAdmin = bootStore.users.find((u) => u.email.toLowerCase() === ADMIN_EMAIL);
      if (!existingAdmin) {
        const created: StoredUser = {
          id: crypto.randomUUID(),
          email: ADMIN_EMAIL,
          lastName: 'Administrator',
          firstName: 'System',
          middleName: '',
          studentId: 'ADM-0001',
          program: 'Administration',
          yearLevel: 'Administrator',
          cohort: 'Admin',
          role: 'admin',
          emailVerified: true,
          approvalStatus: 'approved',
          leaderboardOptIn: false,
          openAccessMode: true,
          languagePref: 'en',
          passwordHash: hashSecret(ADMIN_PASSCODE),
          createdAt: new Date().toISOString(),
        };
        bootStore.users.unshift(created);
        bootStore.progressByUser[created.id] = defaultProgress();
        changed = true;
      } else {
        if (existingAdmin.role !== 'admin') {
          existingAdmin.role = 'admin';
          changed = true;
        }
        if (existingAdmin.approvalStatus !== 'approved') {
          existingAdmin.approvalStatus = 'approved';
          changed = true;
        }
        if (!verifySecret(ADMIN_PASSCODE, existingAdmin.passwordHash)) {
          existingAdmin.passwordHash = hashSecret(ADMIN_PASSCODE);
          changed = true;
        }
      }
    }

    if (changed) {
      writeStore(bootStore);
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NetWise DOrSU platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NetWise server:', err);
  process.exit(1);
});
