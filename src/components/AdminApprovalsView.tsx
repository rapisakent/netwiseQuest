import {
  CheckCircle2,
  ClipboardList,
  Edit3,
  KeyRound,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';
import {
  DEFAULT_WEEKLY_EVENTS,
  ECONOMY_BALANCE,
  type WeeklyEventDef,
} from '../data/gamificationData';
import type { AuditLogEntry } from '../types';
import { PageHeader } from './ui/Primitives';

interface InstructorRequestRow {
  id: string;
  email: string;
  fullName: string;
  managedSections: string[];
  approvalStatus: 'approved' | 'pending' | 'rejected' | 'suspended';
  rejectionReason?: string;
  createdAt: string;
}

interface FallbackStudentRow {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  cohort: string;
  createdAt: string;
}

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  studentId: string;
  role: 'student' | 'instructor' | 'admin';
  cohort: string;
  managedSections: string[];
  approvalStatus: 'approved' | 'pending' | 'rejected' | 'suspended';
  rejectionReason?: string;
  createdAt: string;
}

type ConsoleTab = 'instructors' | 'fallback-students' | 'users' | 'events' | 'audit';
type InstructorFilterTab = 'pending' | 'approved' | 'rejected' | 'all';

const ALL_SECTIONS = ['1', '2', '3', '4'].flatMap((y) =>
  ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((l) => `BSIT-${y}${l}`)
);

export function AdminApprovalsView() {
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('instructors');
  const [filterTab, setFilterTab] = useState<InstructorFilterTab>('pending');

  const [instructors, setInstructors] = useState<InstructorRequestRow[]>([]);
  const [fallbackStudents, setFallbackStudents] = useState<FallbackStudentRow[]>([]);
  const [allUsers, setAllUsers] = useState<AdminUserRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Editable sections before approving an instructor
  const [editingSectionsId, setEditingSectionsId] = useState<string | null>(null);
  const [draftSections, setDraftSections] = useState<Record<string, string[]>>({});

  // Required rejection reason state (shared across instructor/fallback rejects)
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // User search + inline password reset
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'instructor' | 'admin'>('all');
  const [resetPwUserId, setResetPwUserId] = useState<string | null>(null);
  const [resetPwInput, setResetPwInput] = useState('');

  // G16: Weekly Events & Economy Admin Controls
  const [eventDraft, setEventDraft] = useState<WeeklyEventDef>({ ...DEFAULT_WEEKLY_EVENTS[0] });
  const [economyStats, setEconomyStats] = useState<{
    totalPlayersWithGameState: number;
    activeStreaksCount: number;
    totalCoinsCirculating: number;
    avgAchievementsUnlocked: number;
  } | null>(null);
  const [savingEconomy, setSavingEconomy] = useState(false);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [instRes, fbRes, usersRes, auditRes, gameCfgRes] = await Promise.all([
        apiRequest<{ instructors: InstructorRequestRow[] }>('/api/admin/instructors'),
        apiRequest<{ students: FallbackStudentRow[] }>('/api/admin/student-fallback-requests'),
        apiRequest<{ users: AdminUserRow[] }>('/api/admin/users'),
        apiRequest<{ logs: AuditLogEntry[] }>('/api/admin/audit-logs'),
        apiRequest<{
          config?: { activeEvent?: WeeklyEventDef } | null;
          stats?: {
            totalPlayersWithGameState: number;
            activeStreaksCount: number;
            totalCoinsCirculating: number;
            avgAchievementsUnlocked: number;
          };
        }>('/api/game/admin-config').catch(() => ({ config: null, stats: undefined })),
      ]);
      const instList = instRes.instructors || [];
      setInstructors(instList);
      setFallbackStudents(fbRes.students || []);
      setAllUsers(usersRes.users || []);
      setAuditLogs(auditRes.logs || []);
      if (gameCfgRes.config?.activeEvent) {
        setEventDraft(gameCfgRes.config.activeEvent);
      }
      if (gameCfgRes.stats) {
        setEconomyStats(gameCfgRes.stats);
      }

      setDraftSections((prev) => {
        const next = { ...prev };
        for (const inst of instList) {
          if (!next[inst.id]) {
            next[inst.id] = inst.managedSections || [];
          }
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load administrator data.');
    } finally {
      setLoading(false);
    }
  }, []);

  async function handleSaveEconomyConfig() {
    setError('');
    setNotice('');
    setSavingEconomy(true);
    try {
      await apiRequest('/api/game/admin-config', {
        method: 'PUT',
        body: { activeEvent: eventDraft },
      });
      await loadAllData();
      setNotice('Weekly event and game economy settings updated for all students.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save game economy config.');
    } finally {
      setSavingEconomy(false);
    }
  }

  useEffect(() => {
    void loadAllData();
  }, [loadAllData]);

  async function handleConfirmInstructor(
    userId: string,
    decision: 'approve' | 'reject',
    reasonText?: string
  ) {
    setError('');
    setNotice('');
    if (decision === 'reject' && !reasonText?.trim()) {
      setError('Please enter a rejection reason before declining.');
      return;
    }
    setBusyId(userId);
    try {
      const edited = draftSections[userId];
      await apiRequest(`/api/admin/instructors/${encodeURIComponent(userId)}/confirm`, {
        method: 'POST',
        body: {
          decision,
          reason: decision === 'reject' ? reasonText?.trim() : undefined,
          managedSections: decision === 'approve' && edited?.length ? edited : undefined,
        },
      });
      setEditingSectionsId(null);
      setRejectTargetId(null);
      setRejectReason('');
      await loadAllData();
      setNotice(
        decision === 'approve'
          ? 'Instructor account confirmed and email notification queued.'
          : 'Instructor registration declined with reason.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update instructor status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmFallbackStudent(
    userId: string,
    decision: 'approve' | 'reject',
    reasonText?: string
  ) {
    setError('');
    setNotice('');
    if (decision === 'reject' && !reasonText?.trim()) {
      setError('Please provide a reason when declining a student request.');
      return;
    }
    setBusyId(userId);
    try {
      await apiRequest(`/api/admin/students/${encodeURIComponent(userId)}/confirm`, {
        method: 'POST',
        body: { decision, reason: decision === 'reject' ? reasonText?.trim() : undefined },
      });
      setRejectTargetId(null);
      setRejectReason('');
      await loadAllData();
      setNotice(
        decision === 'approve'
          ? 'Unassigned student account confirmed.'
          : 'Student request declined with reason.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update student request.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdateUser(
    userId: string,
    patch: { status?: 'approved' | 'suspended'; role?: 'student' | 'instructor' | 'admin' }
  ) {
    setError('');
    setNotice('');
    setBusyId(userId);
    try {
      await apiRequest(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        body: patch,
      });
      await loadAllData();
      setNotice('User account updated and recorded in the audit log.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleAdminResetPassword(userId: string) {
    setError('');
    setNotice('');
    if (!resetPwInput) {
      setError('Enter a new password (min 8 chars with letters and numbers).');
      return;
    }
    setBusyId(userId);
    try {
      await apiRequest(`/api/admin/users/${encodeURIComponent(userId)}/reset-password`, {
        method: 'POST',
        body: { newPassword: resetPwInput },
      });
      setResetPwUserId(null);
      setResetPwInput('');
      await loadAllData();
      setNotice('Account password reset successfully and recorded in the audit log.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setBusyId(null);
    }
  }

  const toggleDraftSection = (userId: string, sec: string) => {
    setDraftSections((prev) => {
      const current = prev[userId] || [];
      const next = current.includes(sec)
        ? current.filter((s) => s !== sec)
        : [...current, sec].sort();
      return { ...prev, [userId]: next };
    });
  };

  const counts = useMemo(
    () => ({
      pending: instructors.filter((i) => i.approvalStatus === 'pending').length,
      approved: instructors.filter((i) => i.approvalStatus === 'approved').length,
      rejected: instructors.filter((i) => i.approvalStatus === 'rejected').length,
      all: instructors.length,
    }),
    [instructors]
  );

  const visibleInstructors = useMemo(() => {
    if (filterTab === 'all') return instructors;
    return instructors.filter((i) => i.approvalStatus === filterTab);
  }, [instructors, filterTab]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return allUsers.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.studentId.toLowerCase().includes(q) ||
        u.cohort.toLowerCase().includes(q)
      );
    });
  }, [allUsers, userSearch, roleFilter]);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Admin Console"
        subtitle="Approve instructor accounts, resolve unassigned student sections, manage user access, and inspect audit history."
        action={
          <div className="mono text-xs text-[var(--muted)]">
            {counts.pending} pending instructors · {fallbackStudents.length} unassigned students
          </div>
        }
      />

      {/* Primary Console Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--line)] pb-4">
        {(
          [
            {
              id: 'instructors',
              label: `Instructor Requests (${counts.pending})`,
              icon: UserCheck,
            },
            {
              id: 'fallback-students',
              label: `Unassigned Students (${fallbackStudents.length})`,
              icon: ShieldAlert,
            },
            {
              id: 'users',
              label: `All Users (${allUsers.length})`,
              icon: Users,
            },
            {
              id: 'events',
              label: 'Events & Economy',
              icon: Sparkles,
            },
            {
              id: 'audit',
              label: `Audit Log (${auditLogs.length})`,
              icon: ClipboardList,
            },
          ] as Array<{ id: ConsoleTab; label: string; icon: typeof UserCheck }>
        ).map((item) => {
          const Icon = item.icon;
          const active = consoleTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setConsoleTab(item.id);
                setError('');
                setNotice('');
                setRejectTargetId(null);
              }}
              className={`inline-flex h-[48px] desk:h-[44px] items-center gap-2 rounded-[8px] px-4 text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--text)]'
                  : 'border border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="rounded-[10px] border border-[var(--success)]/40 bg-[var(--success)]/10 px-4 py-3 text-sm font-medium text-[var(--success)]">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-[10px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-4 py-3 text-sm font-medium text-[var(--danger)]">
          {error}
        </div>
      )}

      {/* TAB 1: INSTRUCTOR REQUESTS */}
      {consoleTab === 'instructors' && (
        <div className="space-y-4">
          <div className="flex items-center gap-5 overflow-x-auto border-b border-[var(--line)] text-sm">
            {(
              [
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'approved', label: `Active (${counts.approved})` },
                { id: 'rejected', label: `Rejected (${counts.rejected})` },
                { id: 'all', label: `All (${counts.all})` },
              ] as Array<{ id: InstructorFilterTab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilterTab(item.id)}
                className={`border-b-2 pb-2.5 font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  filterTab === item.id
                    ? 'border-[var(--link)] font-semibold text-[var(--link)]'
                    : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-8 text-center text-sm text-[var(--muted)]">
              Loading instructor requests...
            </div>
          ) : visibleInstructors.length === 0 ? (
            <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-8 text-center text-sm text-[var(--muted)]">
              No instructor registration requests in this list.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleInstructors.map((inst) => {
                const isBusy = busyId === inst.id;
                const isEditingSections = editingSectionsId === inst.id;
                const isRejecting = rejectTargetId === inst.id;
                const sectionsToShow = draftSections[inst.id] || inst.managedSections || [];
                return (
                  <div
                    key={inst.id}
                    className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-col gap-3 desk:flex-row desk:items-start desk:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-[var(--text)]">{inst.fullName}</h2>
                          <span className="mono text-xs text-[var(--muted)]">{inst.email}</span>
                          <span
                            className={`rounded-[6px] px-2 py-0.5 text-xs font-semibold ${
                              inst.approvalStatus === 'pending'
                                ? 'bg-[var(--field)] text-[var(--muted)]'
                                : inst.approvalStatus === 'approved'
                                  ? 'bg-[var(--success)]/15 text-[var(--success)]'
                                  : 'bg-[var(--danger)]/15 text-[var(--danger)]'
                            }`}
                          >
                            {inst.approvalStatus.toUpperCase()}
                          </span>
                        </div>

                        <div className="text-sm text-[var(--muted)]">
                          Managed Sections:{' '}
                          <span className="mono font-semibold text-[var(--text)]">
                            {sectionsToShow.length > 0 ? sectionsToShow.join(', ') : 'None'}
                          </span>
                        </div>
                        {inst.rejectionReason && (
                          <div className="text-xs text-[var(--danger)]">
                            Rejection Reason: {inst.rejectionReason}
                          </div>
                        )}
                        <div className="mono text-xs text-[var(--muted)]">
                          Requested {new Date(inst.createdAt).toLocaleString()}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {inst.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingSectionsId(isEditingSections ? null : inst.id)
                            }
                            className="inline-flex h-[48px] desk:h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
                          >
                            <Edit3 className="h-4 w-4" />
                            <span>{isEditingSections ? 'Done Editing' : 'Edit Sections'}</span>
                          </button>
                        )}
                        {inst.approvalStatus !== 'rejected' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectTargetId(isRejecting ? null : inst.id);
                              setRejectReason('');
                            }}
                            className="inline-flex h-[48px] desk:h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3.5 text-sm font-semibold text-[var(--danger)] hover:bg-[var(--danger)]/20 whitespace-nowrap cursor-pointer"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>{inst.approvalStatus === 'pending' ? 'Reject' : 'Revoke'}</span>
                          </button>
                        )}
                        {inst.approvalStatus !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy || sectionsToShow.length === 0}
                            onClick={() => void handleConfirmInstructor(inst.id, 'approve')}
                            className="inline-flex h-[48px] desk:h-[44px] items-center gap-1.5 rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Approve Instructor</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isEditingSections && (
                      <div className="rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-3.5 space-y-2.5">
                        <div className="text-xs font-semibold text-[var(--text)]">
                          Adjust BSIT Sections Managed Before Approval
                        </div>
                        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                          {ALL_SECTIONS.map((sec) => {
                            const active = sectionsToShow.includes(sec);
                            return (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => toggleDraftSection(inst.id, sec)}
                                className={`h-[36px] rounded-[8px] border mono text-xs font-semibold cursor-pointer ${
                                  active
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                                    : 'border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:text-[var(--text)]'
                                }`}
                              >
                                {sec.replace('BSIT-', '')}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {isRejecting && (
                      <div className="rounded-[10px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-3 flex flex-col desk:flex-row items-stretch desk:items-center gap-2">
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Enter required reason for declining this instructor..."
                          className="nw-input h-[48px] desk:h-[44px] flex-1 px-3 text-base"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy || !rejectReason.trim()}
                            onClick={() =>
                              void handleConfirmInstructor(inst.id, 'reject', rejectReason)
                            }
                            className="h-[48px] desk:h-[44px] rounded-[8px] bg-[var(--danger)] px-4 text-sm font-semibold text-[var(--text)] hover:opacity-90 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            Confirm Rejection
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectTargetId(null);
                              setRejectReason('');
                            }}
                            className="h-[48px] desk:h-[44px] rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: UNASSIGNED STUDENT FALLBACK QUEUE */}
      {consoleTab === 'fallback-students' && (
        <div className="space-y-3">
          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] px-4 py-3 text-sm text-[var(--muted)]">
            These BSIT students registered for sections that currently have no active instructor.
            You can confirm or decline their requests directly.
          </div>

          {fallbackStudents.length === 0 ? (
            <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-8 text-center text-sm text-[var(--muted)]">
              No pending students in unassigned sections.
            </div>
          ) : (
            <>
              <div className="space-y-3 desk:hidden">
                {fallbackStudents.map((st) => {
                  const isBusy = busyId === st.id;
                  const isRejecting = rejectTargetId === st.id;
                  return (
                    <div
                      key={st.id}
                      className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 space-y-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="text-base font-bold text-[var(--text)]">{st.fullName}</div>
                        <span className="mono text-xs font-semibold text-[var(--text)]">
                          {st.cohort}
                        </span>
                      </div>
                      <div className="mono text-xs text-[var(--muted)]">
                        {st.studentId} · {st.email}
                      </div>
                      {isRejecting ? (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Required rejection reason..."
                            className="nw-input h-[48px] w-full px-3 text-base"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy || !rejectReason.trim()}
                              onClick={() =>
                                void handleConfirmFallbackStudent(st.id, 'reject', rejectReason)
                              }
                              className="h-[48px] flex-1 rounded-[8px] bg-[var(--danger)] px-3 text-sm font-semibold text-[var(--text)] disabled:opacity-50 cursor-pointer"
                            >
                              Confirm Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRejectTargetId(null);
                                setRejectReason('');
                              }}
                              className="h-[48px] rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 text-sm text-[var(--muted)] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectTargetId(st.id);
                              setRejectReason('');
                            }}
                            className="h-[48px] flex-1 rounded-[8px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3 text-sm font-semibold text-[var(--danger)] cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleConfirmFallbackStudent(st.id, 'approve')}
                            className="h-[48px] flex-1 rounded-[8px] bg-[var(--accent)] px-3 text-sm font-semibold text-[var(--text)] cursor-pointer"
                          >
                            Approve
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="hidden desk:block overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--panel)]">
                <table className="min-w-full divide-y divide-[var(--line)] text-left text-sm">
                  <thead className="bg-[var(--field)] text-xs font-semibold text-[var(--muted)]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Student ID</th>
                      <th className="px-4 py-3">Section</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Date Requested</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {fallbackStudents.map((st) => {
                      const isBusy = busyId === st.id;
                      const isRejecting = rejectTargetId === st.id;
                      return (
                        <tr key={st.id} className="align-top">
                          <td className="px-4 py-3 font-semibold text-[var(--text)]">
                            {st.fullName}
                          </td>
                          <td className="px-4 py-3 mono text-xs text-[var(--muted)]">
                            {st.studentId}
                          </td>
                          <td className="px-4 py-3 mono text-xs font-semibold text-[var(--text)]">
                            {st.cohort}
                          </td>
                          <td className="px-4 py-3 mono text-xs text-[var(--muted)]">
                            {st.email}
                          </td>
                          <td className="px-4 py-3 mono text-xs text-[var(--muted)]">
                            {new Date(st.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isRejecting ? (
                              <div className="flex flex-col items-end gap-2 min-w-[240px]">
                                <input
                                  type="text"
                                  value={rejectReason}
                                  onChange={(e) => setRejectReason(e.target.value)}
                                  placeholder="Required rejection reason..."
                                  className="nw-input h-[44px] w-full px-3 text-base"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusy || !rejectReason.trim()}
                                    onClick={() =>
                                      void handleConfirmFallbackStudent(st.id, 'reject', rejectReason)
                                    }
                                    className="h-[44px] rounded-[8px] bg-[var(--danger)] px-3 text-xs font-semibold text-[var(--text)] disabled:opacity-50 cursor-pointer"
                                  >
                                    Confirm Reject
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectTargetId(null);
                                      setRejectReason('');
                                    }}
                                    className="h-[44px] rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-xs text-[var(--muted)] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => {
                                    setRejectTargetId(st.id);
                                    setRejectReason('');
                                  }}
                                  className="inline-flex h-[44px] items-center gap-1 rounded-[8px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger)]/20 cursor-pointer"
                                >
                                  Reject
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleConfirmFallbackStudent(st.id, 'approve')}
                                  className="inline-flex h-[44px] items-center gap-1 rounded-[8px] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer"
                                >
                                  Approve
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: ALL USERS MANAGEMENT */}
      {consoleTab === 'users' && (
        <div className="space-y-3">
          <div className="flex flex-col desk:flex-row desk:items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-4 w-4 text-[var(--muted)] absolute left-3 top-3.5 pointer-events-none" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by name, email, student ID, or section..."
                className="nw-input h-[48px] desk:h-[44px] w-full pl-9 pr-3 text-base"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as 'all' | 'student' | 'instructor' | 'admin')
              }
              className="nw-input h-[48px] desk:h-[44px] px-3 text-base font-medium"
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="instructor">Instructors</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          <div className="space-y-3 desk:hidden">
            {filteredUsers.map((u) => {
              const isBusy = busyId === u.id;
              const isResettingPw = resetPwUserId === u.id;
              return (
                <div
                  key={u.id}
                  className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-base font-bold text-[var(--text)]">{u.fullName}</div>
                      <div className="mono text-xs text-[var(--muted)] truncate">{u.email}</div>
                      <div className="mono text-xs text-[var(--muted)]">
                        {u.studentId} ·{' '}
                        {u.role === 'instructor'
                          ? u.managedSections.join(', ') || 'None'
                          : u.cohort}
                      </div>
                    </div>
                    <span
                      className={`inline-flex rounded-[6px] px-2 py-0.5 text-xs font-semibold ${
                        u.approvalStatus === 'approved'
                          ? 'bg-[var(--success)]/15 text-[var(--success)]'
                          : u.approvalStatus === 'pending'
                            ? 'bg-[var(--field)] text-[var(--muted)]'
                            : 'bg-[var(--danger)]/15 text-[var(--danger)]'
                      }`}
                    >
                      {u.approvalStatus === 'approved' ? 'ACTIVE' : u.approvalStatus.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      disabled={isBusy}
                      value={u.role}
                      aria-label={`Role for ${u.fullName}`}
                      onChange={(e) =>
                        void handleUpdateUser(u.id, {
                          role: e.target.value as 'student' | 'instructor' | 'admin',
                        })
                      }
                      className="nw-input h-[48px] px-3 text-base"
                    >
                      <option value="student">student</option>
                      <option value="instructor">instructor</option>
                      <option value="admin">admin</option>
                    </select>
                    {u.approvalStatus === 'suspended' ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleUpdateUser(u.id, { status: 'approved' })}
                        className="h-[48px] rounded-[8px] border border-[var(--success)]/40 bg-[var(--success)]/15 px-3 text-sm font-semibold text-[var(--success)] cursor-pointer"
                      >
                        Reactivate
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleUpdateUser(u.id, { status: 'suspended' })}
                        className="h-[48px] rounded-[8px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3 text-sm font-semibold text-[var(--danger)] cursor-pointer"
                      >
                        Suspend
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setResetPwUserId(isResettingPw ? null : u.id);
                      setResetPwInput('');
                    }}
                    className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm font-semibold text-[var(--link)] cursor-pointer"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>Reset Password</span>
                  </button>

                  {isResettingPw && (
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        value={resetPwInput}
                        onChange={(e) => setResetPwInput(e.target.value)}
                        placeholder="New password (8+ chars)"
                        className="nw-input h-[48px] flex-1 px-3 text-base"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleAdminResetPassword(u.id)}
                        className="h-[48px] rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="hidden desk:block overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--panel)]">
            <table className="min-w-full divide-y divide-[var(--line)] text-left text-sm">
              <thead className="bg-[var(--field)] text-xs font-semibold text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Section / Managed</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {filteredUsers.map((u) => {
                  const isBusy = busyId === u.id;
                  const isResettingPw = resetPwUserId === u.id;
                  return (
                    <tr key={u.id} className="align-top">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[var(--text)]">{u.fullName}</div>
                        <div className="mono text-xs text-[var(--muted)]">{u.email}</div>
                        <div className="mono text-xs text-[var(--muted)]">{u.studentId}</div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          disabled={isBusy}
                          value={u.role}
                          aria-label={`Role for ${u.fullName}`}
                          onChange={(e) =>
                            void handleUpdateUser(u.id, {
                              role: e.target.value as 'student' | 'instructor' | 'admin',
                            })
                          }
                          className="nw-input h-[44px] px-2.5 text-base font-medium"
                        >
                          <option value="student">student</option>
                          <option value="instructor">instructor</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 mono text-xs text-[var(--text)]">
                        {u.role === 'instructor'
                          ? u.managedSections.join(', ') || 'None'
                          : u.cohort}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-[6px] px-2 py-0.5 text-xs font-semibold ${
                            u.approvalStatus === 'approved'
                              ? 'bg-[var(--success)]/15 text-[var(--success)]'
                              : u.approvalStatus === 'pending'
                                ? 'bg-[var(--field)] text-[var(--muted)]'
                                : 'bg-[var(--danger)]/15 text-[var(--danger)]'
                          }`}
                        >
                          {u.approvalStatus === 'approved'
                            ? 'ACTIVE'
                            : u.approvalStatus.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-y-2">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {u.approvalStatus === 'suspended' ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleUpdateUser(u.id, { status: 'approved' })}
                              className="h-[44px] rounded-[8px] border border-[var(--success)]/40 bg-[var(--success)]/15 px-3 text-xs font-semibold text-[var(--success)] cursor-pointer"
                            >
                              Reactivate
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleUpdateUser(u.id, { status: 'suspended' })}
                              className="h-[44px] rounded-[8px] border border-[var(--danger)]/40 bg-[var(--danger)]/10 px-3 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger)]/20 cursor-pointer"
                            >
                              Suspend
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setResetPwUserId(isResettingPw ? null : u.id);
                              setResetPwInput('');
                            }}
                            className="inline-flex h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-xs font-semibold text-[var(--link)] hover:border-[var(--accent)] cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Reset Password</span>
                          </button>
                        </div>

                        {isResettingPw && (
                          <div className="flex items-center justify-end gap-2">
                            <input
                              type="password"
                              value={resetPwInput}
                              onChange={(e) => setResetPwInput(e.target.value)}
                              placeholder="New password (8+ chars)"
                              className="nw-input h-[44px] w-48 px-3 text-base"
                            />
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleAdminResetPassword(u.id)}
                              className="h-[44px] rounded-[8px] bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: EVENTS & ECONOMY (G16) */}
      {consoleTab === 'events' && (
        <div className="space-y-5">
          {economyStats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4">
                <div className="text-xs font-semibold text-[var(--muted)]">Active Game Profiles</div>
                <div className="mono mt-1 text-xl font-bold text-[var(--text)]">
                  {economyStats.totalPlayersWithGameState}
                </div>
              </div>
              <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4">
                <div className="text-xs font-semibold text-[var(--muted)]">Active Streaks</div>
                <div className="mono mt-1 text-xl font-bold text-[var(--gold)]">
                  🔥 {economyStats.activeStreaksCount}
                </div>
              </div>
              <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4">
                <div className="text-xs font-semibold text-[var(--muted)]">Coins Circulating</div>
                <div className="mono mt-1 text-xl font-bold text-[var(--gold)]">
                  🪙 {economyStats.totalCoinsCirculating.toLocaleString()}
                </div>
              </div>
              <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4">
                <div className="text-xs font-semibold text-[var(--muted)]">Avg Badges / Player</div>
                <div className="mono mt-1 text-xl font-bold text-[var(--link)]">
                  🏅 {economyStats.avgAchievementsUnlocked}
                </div>
              </div>
            </div>
          )}

          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[var(--text)]">Active Weekly Event</h2>
                <p className="text-xs text-[var(--muted)]">
                  Students see this event on their Home dashboard and earn bonus chest rewards upon completion.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_WEEKLY_EVENTS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setEventDraft({ ...preset })}
                    className="h-[36px] rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-xs font-semibold text-[var(--link)] hover:border-[var(--link)] cursor-pointer"
                  >
                    Preset: {preset.emoji} {preset.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="admin-evt-title" className="text-xs font-semibold text-[var(--muted)]">
                  Event Title
                </label>
                <input
                  id="admin-evt-title"
                  type="text"
                  value={eventDraft.title}
                  onChange={(e) => setEventDraft((p) => ({ ...p, title: e.target.value }))}
                  className="nw-input h-[44px] w-full px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1.5">
                  <label htmlFor="admin-evt-mult" className="text-xs font-semibold text-[var(--muted)]">
                    XP Mult
                  </label>
                  <input
                    id="admin-evt-mult"
                    type="number"
                    min={1}
                    max={5}
                    step={0.5}
                    value={eventDraft.bonusMultiplier}
                    onChange={(e) =>
                      setEventDraft((p) => ({ ...p, bonusMultiplier: Number(e.target.value) || 1 }))
                    }
                    className="nw-input h-[44px] w-full px-3 text-sm mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="admin-evt-goal" className="text-xs font-semibold text-[var(--muted)]">
                    Goal Count
                  </label>
                  <input
                    id="admin-evt-goal"
                    type="number"
                    min={1}
                    max={25}
                    value={eventDraft.targetActivityCount}
                    onChange={(e) =>
                      setEventDraft((p) => ({
                        ...p,
                        targetActivityCount: Math.max(1, Number(e.target.value) || 5),
                      }))
                    }
                    className="nw-input h-[44px] w-full px-3 text-sm mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="admin-evt-coins" className="text-xs font-semibold text-[var(--muted)]">
                    Bonus Coins
                  </label>
                  <input
                    id="admin-evt-coins"
                    type="number"
                    min={5}
                    max={500}
                    value={eventDraft.rewardCoins}
                    onChange={(e) =>
                      setEventDraft((p) => ({
                        ...p,
                        rewardCoins: Math.max(5, Number(e.target.value) || 35),
                      }))
                    }
                    className="nw-input h-[44px] w-full px-3 text-sm mono"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="admin-evt-desc" className="text-xs font-semibold text-[var(--muted)]">
                  Event Description
                </label>
                <input
                  id="admin-evt-desc"
                  type="text"
                  value={eventDraft.description}
                  onChange={(e) => setEventDraft((p) => ({ ...p, description: e.target.value }))}
                  className="nw-input h-[44px] w-full px-3 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={savingEconomy}
                onClick={() => void handleSaveEconomyConfig()}
                className="h-[44px] rounded-[8px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
              >
                {savingEconomy ? 'Saving...' : 'Save Active Event'}
              </button>
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-5 space-y-3">
            <h2 className="text-base font-bold text-[var(--text)]">Balanced XP & Coin Economy Reference</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[var(--line)] text-left text-xs">
                <thead className="bg-[var(--field)] text-[var(--muted)]">
                  <tr>
                    <th className="px-3 py-2">Activity</th>
                    <th className="px-3 py-2">XP Earned</th>
                    <th className="px-3 py-2">Coins Earned</th>
                    <th className="px-3 py-2">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {ECONOMY_BALANCE.map((row) => (
                    <tr key={row.activity}>
                      <td className="px-3 py-2 font-semibold text-[var(--text)]">{row.activity}</td>
                      <td className="px-3 py-2 mono text-[var(--link)]">{row.xp}</td>
                      <td className="px-3 py-2 mono text-[var(--gold)]">{row.coins}</td>
                      <td className="px-3 py-2 text-[var(--muted)]">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AUDIT LOG */}
      {consoleTab === 'audit' && (
        <>
          <div className="space-y-3 desk:hidden">
            {auditLogs.length === 0 ? (
              <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-8 text-center text-sm text-[var(--muted)]">
                No audit events recorded yet.
              </div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono text-xs font-semibold text-[var(--link)]">
                      {log.action}
                    </span>
                    <span className="mono text-xs text-[var(--muted)]">
                      {new Date(log.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[var(--text)]">
                    {log.actorName} ({log.actorRole})
                  </div>
                  <div className="mono text-xs text-[var(--text)]">{log.targetLabel}</div>
                  <div className="text-xs text-[var(--muted)]">{log.detail}</div>
                </div>
              ))
            )}
          </div>

          <div className="hidden desk:block overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--panel)]">
            <table className="min-w-full divide-y divide-[var(--line)] text-left text-sm">
              <thead className="bg-[var(--field)] text-xs font-semibold text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[var(--muted)]">
                      No audit events recorded yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[var(--field)]/50">
                      <td className="px-4 py-3 mono text-xs text-[var(--muted)] whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--text)] whitespace-nowrap">
                        {log.actorName}{' '}
                        <span className="text-xs font-normal text-[var(--muted)]">
                          ({log.actorRole})
                        </span>
                      </td>
                      <td className="px-4 py-3 mono text-xs font-semibold text-[var(--link)] whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 mono text-xs text-[var(--text)]">
                        {log.targetLabel}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--muted)]">{log.detail}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
