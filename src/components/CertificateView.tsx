import { Award, Check, Printer } from 'lucide-react';
import { useState } from 'react';
import { MODULES } from '../data/curriculum';
import type { Module, UserProfile, UserProgress } from '../types';
import { NetWiseLogo } from './NetWiseLogo';
import { Card } from './ui/Primitives';

interface CertificateViewProps {
  user: UserProfile;
  modules?: Module[];
  progress: UserProgress;
  onStartModuleExam?: (moduleId: string) => void;
}

export function CertificateView({
  user,
  modules = MODULES,
  progress,
  onStartModuleExam,
}: CertificateViewProps) {
  const coreModules = modules.filter((m) =>
    ['mod-1', 'mod-2', 'mod-3', 'mod-4', 'mod-5', 'mod-6'].includes(m.id)
  );
  const passedAllExams = coreModules.every((m) =>
    Boolean(progress.bestQuizScores[`exam-${m.id}`]?.passed)
  );
  const isRankOneChampion = Boolean(
    progress.rankOneChampion || progress.badges.includes('rank-one-champion')
  );
  const overallEligible = passedAllExams || isRankOneChampion || Boolean(progress.certificateId);

  const completedModules = modules.filter((mod) =>
    Boolean(progress.bestQuizScores[`exam-${mod.id}`]?.passed)
  );

  const [selectedCertKey, setSelectedCertKey] = useState<string>(
    overallEligible ? 'overall' : completedModules[0]?.id || 'overall'
  );

  const activeModuleCert =
    selectedCertKey !== 'overall'
      ? completedModules.find((m) => m.id === selectedCertKey) || null
      : null;

  const canDisplayCertificate = activeModuleCert ? true : overallEligible;

  const fullName = [user.firstName, user.middleName, user.lastName].filter(Boolean).join(' ');
  const issueDate = progress.certificateIssuedAt
    ? new Date(progress.certificateIssuedAt).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  const standingSummary = activeModuleCert
    ? `Module ${activeModuleCert.order} Exam Passed (${
        progress.bestQuizScores[`exam-${activeModuleCert.id}`]?.percentage ?? 100
      }%)`
    : isRankOneChampion && !passedAllExams
      ? 'Rank #1 Leaderboard Distinction'
      : 'All 6 Module Exams Passed';

  return (
    <div className="space-y-4">
      <Card className="no-print flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-[var(--text)]">
            Earned Certificates ({completedModules.length} of {modules.length} modules)
          </div>
          <p className="text-xs text-[var(--muted)]">
            Pass any Module Exam (75%+) for a module certificate, or complete all 6 modules for the full NetWise Graduate certificate.
          </p>
        </div>

        {canDisplayCertificate && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Certificate</span>
          </button>
        )}
      </Card>

      {(completedModules.length > 0 || overallEligible) && (
        <div className="no-print flex flex-wrap items-center gap-2 text-xs">
          {overallEligible && (
            <button
              type="button"
              onClick={() => setSelectedCertKey('overall')}
              className={`min-h-[40px] rounded-[8px] border px-3 py-2 font-medium cursor-pointer transition-colors ${
                selectedCertKey === 'overall'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                  : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              NetWise Graduate Certificate
            </button>
          )}
          {completedModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSelectedCertKey(mod.id)}
              className={`min-h-[40px] rounded-[8px] border px-3 py-2 font-medium cursor-pointer transition-colors ${
                selectedCertKey === mod.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                  : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              Module {mod.order}: {mod.title}
            </button>
          ))}
        </div>
      )}

      {!canDisplayCertificate ? (
        <Card className="p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <Award className="h-4 w-4 text-[var(--gold)]" />
            <span>Module Certificate Progress</span>
          </div>
          <div className="divide-y divide-[var(--line)]">
            {modules.map((mod) => {
              const exam = progress.bestQuizScores[`exam-${mod.id}`];
              const passed = Boolean(exam?.passed);
              return (
                <div
                  key={mod.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        passed
                          ? 'border-[var(--success)] text-[var(--success)]'
                          : 'border-[var(--line)] text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-medium text-[var(--text)]">
                      Module {mod.order}: {mod.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {exam ? (
                      <span className="mono text-xs tabular-nums text-[var(--muted)]">
                        Best: {exam.percentage}%
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--muted)]">Not taken</span>
                    )}
                    {!exam && onStartModuleExam && (
                      <button
                        type="button"
                        onClick={() => onStartModuleExam(mod.id)}
                        className="text-xs font-semibold text-[var(--link)] hover:underline cursor-pointer"
                      >
                        Take Exam
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <div className="print-certificate mx-auto max-w-3xl rounded-[10px] border border-[var(--line)] bg-white p-4 sm:p-8 text-[#0e0c1d]">
          <div className="border-2 border-[#2d2858] rounded-[8px] p-4 sm:p-6 text-center space-y-5">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="inline-flex items-center gap-4 rounded-[8px] bg-[#0a0816] px-4 py-2.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[6px] bg-white flex items-center justify-center">
                  <img
                    src="/assets/aistudio/images_25039d41.jpg"
                    alt="DOrSU Official Seal"
                    className="h-full w-full object-contain scale-[1.35]"
                  />
                </div>
                <NetWiseLogo width={150} showTagline />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2d2858]">
                Davao Oriental State University · Mati City
              </p>
              <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-[#0e0c1d]">
                {activeModuleCert
                  ? `Module ${activeModuleCert.order} Completion Certificate`
                  : 'NetWise Graduate Certificate'}
              </h2>
            </div>

            <p className="text-xs uppercase tracking-wide text-[#475569]">This certifies that</p>

            <div>
              <div className="text-lg sm:text-xl font-bold text-[#0e0c1d]">{fullName}</div>
              <div className="mono mt-1 text-xs tabular-nums text-[#475569]">
                DOrSU ID: {user.studentId} · {user.program} ({user.yearLevel})
              </div>
            </div>

            <p className="mx-auto max-w-xl text-xs sm:text-sm leading-relaxed text-[#334155]">
              {activeModuleCert
                ? `has successfully passed the Module ${activeModuleCert.order} assessment for "${activeModuleCert.title}" in the DOrSU NetWise Networking and Digital Safety Platform.`
                : 'has demonstrated mastery across all six modules of the DOrSU NetWise Networking and Digital Safety curriculum, including cable architecture, TCP/IP, routing labs, and cybersecurity practices.'}
            </p>

            <div className="grid grid-cols-1 gap-4 border-t border-[#cbd5e1] pt-4 text-xs text-[#475569] sm:grid-cols-3">
              <div>
                <div className="font-semibold text-[#0e0c1d]">Issued On</div>
                <div className="mt-1">{issueDate}</div>
              </div>
              <div>
                <div className="font-semibold text-[#0e0c1d]">Achievement Standing</div>
                <div className="mt-1 tabular-nums">{standingSummary}</div>
              </div>
              <div>
                <div className="font-semibold text-[#0e0c1d]">Verification Code</div>
                <div className="mono mt-1 tabular-nums">
                  {activeModuleCert
                    ? `${progress.certificateId || 'DORSU-NW'}-${activeModuleCert.id.toUpperCase()}`
                    : progress.certificateId || 'DORSU-NW-VERIFIED'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
