import {
  Cable,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  Laptop,
  Maximize2,
  Minimize2,
  Monitor,
  Printer,
  Router as RouterIcon,
  Server,
  Shield,
  Wifi,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest } from '../api';
import { MODULES } from '../data/curriculum';
import {
  T568B_SEQUENCE,
  WIRING_CHALLENGES,
  getWiringDifficulty,
} from '../data/wiringChallenges';
import type {
  CableType,
  DeviceKind,
  SimulatorDevice,
  UserProgress,
  WiringChallenge,
} from '../types';
import type { LabSessionMode } from './CmdLabPanel';

export type WiringChallengeItem = WiringChallenge & { relatedLabId?: string };

interface SimulationViewProps {
  progress: UserProgress;
  challenges?: WiringChallengeItem[];
  initialChallengeId?: string | null;
  initialMode?: LabSessionMode;
  lockedMode?: LabSessionMode;
  expanded?: boolean;
  onToggleExpand?: () => void;
  onTakeLab?: (challengeId: string) => void;
  onProgressUpdated: (next: UserProgress) => void;
}

interface ActiveWire {
  id: string;
  fromDeviceId: string;
  fromPortId: string;
  toDeviceId: string;
  toPortId: string;
  cableType: CableType;
  isFaulty?: boolean;
  faultReason?: string;
}

interface DragWireState {
  fromDeviceId: string;
  fromPortId: string;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

type DifficultyFilter = 'all' | 'easy' | 'medium' | 'hard';

const CABLE_OPTIONS: Array<{ type: CableType; label: string; color: string }> = [
  { type: 'straight', label: 'Straight-Through UTP', color: '#5ddcf2' },
  { type: 'crossover', label: 'Crossover UTP', color: '#fb923c' },
  { type: 'fiber', label: 'Fiber Optic', color: '#39d090' },
  { type: 'console', label: 'Console Cable', color: '#60a5fa' },
  { type: 'serial', label: 'Serial WAN Cable', color: '#c084fc' },
];

const CANVAS_WIDTH = 1140;
const CANVAS_HEIGHT = 530;
const DEVICE_WIDTH = 144;
const DEVICE_HEIGHT = 80;

function DeviceIcon({ kind }: { kind: DeviceKind }) {
  const cls = 'h-5 w-5 text-[var(--link)] shrink-0';
  switch (kind) {
    case 'router':
      return <RouterIcon className={cls} />;
    case 'switch':
      return <Server className={cls} />;
    case 'modem':
    case 'ap':
      return <Wifi className={cls} />;
    case 'laptop':
      return <Laptop className={cls} />;
    case 'printer':
      return <Printer className={cls} />;
    case 'firewall':
      return <Shield className={cls} />;
    case 'isp':
      return <Globe className={cls} />;
    default:
      return <Monitor className={cls} />;
  }
}

function buildCurvedPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.abs(x2 - x1);
  const dy = Math.abs(y2 - y1);
  const offset = Math.max(40, dx * 0.42);
  if (dx < 30 && dy > 40) {
    return `M ${x1} ${y1} C ${x1 + 36} ${y1}, ${x2 + 36} ${y2}, ${x2} ${y2}`;
  }
  const c1x = x1 <= x2 ? x1 + offset : x1 - offset;
  const c2x = x1 <= x2 ? x2 - offset : x2 + offset;
  return `M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`;
}

export function SimulationView({
  progress,
  challenges,
  initialChallengeId,
  initialMode = 'practice',
  lockedMode,
  expanded = false,
  onToggleExpand,
  onTakeLab,
  onProgressUpdated,
}: SimulationViewProps) {
  const challengeList = useMemo<WiringChallengeItem[]>(
    () => (challenges && challenges.length > 0 ? challenges : WIRING_CHALLENGES),
    [challenges]
  );

  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialChallengeId) {
      const exact = challengeList.find((c) => c.id === initialChallengeId);
      if (exact) return exact.id;
      const related = challengeList.find((c) => c.relatedLabId === initialChallengeId);
      if (related) return related.id;
    }
    return challengeList[0].id;
  });
  const [internalLabMode, setInternalLabMode] = useState<LabSessionMode>(lockedMode || initialMode);
  const labMode: LabSessionMode = lockedMode || internalLabMode;
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded = onToggleExpand ? expanded : internalExpanded;

  useEffect(() => {
    if (!lockedMode) setInternalLabMode(initialMode);
  }, [initialMode, lockedMode]);

  useEffect(() => {
    if (initialChallengeId) {
      const exact = challengeList.find((c) => c.id === initialChallengeId);
      const related = challengeList.find((c) => c.relatedLabId === initialChallengeId);
      const match = exact || related;
      if (match) {
        setSelectedId(match.id);
        setDifficultyFilter('all');
      }
    }
  }, [initialChallengeId, challengeList]);

  const filteredChallenges = useMemo(() => {
    if (difficultyFilter === 'all') return challengeList;
    return challengeList.filter((c) => getWiringDifficulty(c) === difficultyFilter);
  }, [difficultyFilter, challengeList]);

  useEffect(() => {
    if (filteredChallenges.length > 0 && !filteredChallenges.some((c) => c.id === selectedId)) {
      setSelectedId(filteredChallenges[0].id);
    }
  }, [filteredChallenges, selectedId]);

  const challenge: WiringChallengeItem = useMemo(
    () => challengeList.find((c) => c.id === selectedId) || challengeList[0],
    [selectedId, challengeList]
  );

  const topicInfo = useMemo(() => {
    const mod = MODULES.find((m) => m.id === challenge.moduleId);
    const les = mod?.lessons.find((l) => l.code === challenge.lessonCode);
    return {
      moduleOrder: mod?.order || 3,
      moduleTitle: mod?.title || 'Networking Lab',
      lessonCode: les?.code || challenge.lessonCode || '',
      lessonTitle: les?.title || challenge.locationLabel,
    };
  }, [challenge]);

  const [selectedCable, setSelectedCable] = useState<CableType>('straight');
  const [wires, setWires] = useState<ActiveWire[]>([]);
  const [dragWire, setDragWire] = useState<DragWireState | null>(null);
  const [hoveredTargetPort, setHoveredTargetPort] = useState<{
    deviceId: string;
    portId: string;
  } | null>(null);
  const [canvasZoom, setCanvasZoom] = useState<0.8 | 1 | 1.1>(1);

  const [attempts, setAttempts] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [practicedIds, setPracticedIds] = useState<Record<string, boolean>>({});
  const [practiceJustCleared, setPracticeJustCleared] = useState(false);

  // T568B Crimping state
  const [crimpOrder, setCrimpOrder] = useState<string[]>([]);
  const [remainingWires, setRemainingWires] = useState(T568B_SEQUENCE);

  // Router / AP Config Lab state
  const [routerSsid, setRouterSsid] = useState('DOrSU-Student-WiFi');
  const [routerSecurity, setRouterSecurity] = useState<'wpa2' | 'wep' | 'open'>('wpa2');
  const [routerPassword, setRouterPassword] = useState('');
  const [dhcpEnabled, setDhcpEnabled] = useState(true);
  const [dhcpStartIp, setDhcpStartIp] = useState('192.168.1.100');

  const canvasRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    resetLab(challenge);
  }, [challenge, labMode]);

  useEffect(() => {
    setCanvasZoom(isExpanded ? 1.1 : 1);
  }, [isExpanded]);

  function resetLab(target: WiringChallenge) {
    setWires(
      (target.initialWires || []).map((w) => ({
        ...w,
      }))
    );
    setDragWire(null);
    setHoveredTargetPort(null);
    setAttempts(0);
    setStartedAt(Date.now());
    setFeedback(null);
    setPracticeJustCleared(false);
    if (target.mode === 'crimping') {
      setCrimpOrder([]);
      setRemainingWires([
        T568B_SEQUENCE[3],
        T568B_SEQUENCE[0],
        T568B_SEQUENCE[6],
        T568B_SEQUENCE[2],
        T568B_SEQUENCE[5],
        T568B_SEQUENCE[1],
        T568B_SEQUENCE[7],
        T568B_SEQUENCE[4],
      ]);
    }
    if (target.mode === 'router_config') {
      setRouterSsid(
        target.id === 'w8'
          ? 'NetWise-Staff'
          : target.id === 'prac-w5'
            ? 'DOrSU-Dorm-WiFi'
            : 'DOrSU-Home-WiFi'
      );
      setRouterSecurity('wpa2');
      setRouterPassword('');
      setDhcpEnabled(true);
      setDhcpStartIp(target.id === 'w19' ? '192.168.1.1' : '192.168.1.100');
    }
  }

  function handleStepTopology(delta: -1 | 1) {
    const idx = filteredChallenges.findIndex((c) => c.id === challenge.id);
    if (idx < 0) return;
    const nextIdx = Math.max(0, Math.min(filteredChallenges.length - 1, idx + delta));
    setSelectedId(filteredChallenges[nextIdx].id);
  }

  function getPortPosition(dev: SimulatorDevice, portId: string) {
    const port = dev.ports.find((p) => p.id === portId) || dev.ports[0];
    const isBig = /^big-/i.test(challenge.id);
    const scaleX = isBig ? 1 : 1.18;
    const scaleY = isBig ? 1 : 1.16;
    const baseX = Math.round(dev.x * scaleX);
    const baseY = Math.round(dev.y * scaleY);
    return {
      x: baseX + DEVICE_WIDTH * (port?.xOffset ?? 0.5),
      y: baseY + DEVICE_HEIGHT * (port?.yOffset ?? 0.5),
      deviceX: baseX,
      deviceY: baseY,
    };
  }

  function clientPointToCanvas(clientX: number, clientY: number): { x: number; y: number } {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left) / canvasZoom,
      y: (clientY - rect.top) / canvasZoom,
    };
  }

  function handlePortPointerDown(
    e: React.PointerEvent<HTMLButtonElement>,
    deviceId: string,
    portId: string
  ) {
    e.preventDefault();
    e.stopPropagation();
    setFeedback(null);
    const dev = challenge.devices.find((d) => d.id === deviceId);
    if (!dev) return;
    const pos = getPortPosition(dev, portId);
    setDragWire({
      fromDeviceId: deviceId,
      fromPortId: portId,
      startX: pos.x,
      startY: pos.y,
      currentX: pos.x,
      currentY: pos.y,
    });
  }

  useEffect(() => {
    if (!dragWire) return;

    const handlePointerMove = (e: PointerEvent) => {
      const pt = clientPointToCanvas(e.clientX, e.clientY);
      setDragWire((prev) => (prev ? { ...prev, currentX: pt.x, currentY: pt.y } : null));

      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const portEl = hit?.closest?.('[data-port-device][data-port-id]') as HTMLElement | null;
      if (portEl) {
        const targetDev = portEl.getAttribute('data-port-device') || '';
        const targetPort = portEl.getAttribute('data-port-id') || '';
        if (targetDev && targetPort && targetDev !== dragWire.fromDeviceId) {
          setHoveredTargetPort({ deviceId: targetDev, portId: targetPort });
          return;
        }
      }
      setHoveredTargetPort(null);
    };

    const handlePointerUp = (e: PointerEvent) => {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const portEl = hit?.closest?.('[data-port-device][data-port-id]') as HTMLElement | null;

      if (portEl) {
        const targetDev = portEl.getAttribute('data-port-device') || '';
        const targetPort = portEl.getAttribute('data-port-id') || '';
        if (targetDev === dragWire.fromDeviceId) {
          setFeedback({ ok: false, text: 'Drag the cable onto a port on a different device.' });
        } else if (targetDev && targetPort) {
          const duplicate = wires.some(
            (w) =>
              (w.fromDeviceId === dragWire.fromDeviceId &&
                w.fromPortId === dragWire.fromPortId &&
                w.toDeviceId === targetDev &&
                w.toPortId === targetPort) ||
              (w.toDeviceId === dragWire.fromDeviceId &&
                w.toPortId === dragWire.fromPortId &&
                w.fromDeviceId === targetDev &&
                w.fromPortId === targetPort)
          );
          if (!duplicate) {
            setWires((prev) => [
              ...prev,
              {
                id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                fromDeviceId: dragWire.fromDeviceId,
                fromPortId: dragWire.fromPortId,
                toDeviceId: targetDev,
                toPortId: targetPort,
                cableType: selectedCable,
              },
            ]);
          }
        }
      }

      setDragWire(null);
      setHoveredTargetPort(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragWire, wires, selectedCable, canvasZoom]);

  function removeWire(id: string) {
    setWires((prev) => prev.filter((w) => w.id !== id));
    setFeedback(null);
  }

  function matchesRequirement(
    wire: ActiveWire,
    req: WiringChallenge['requiredConnections'][number]
  ): boolean {
    const direct =
      wire.fromDeviceId === req.fromDeviceId &&
      wire.fromPortId === req.fromPortId &&
      wire.toDeviceId === req.toDeviceId &&
      wire.toPortId === req.toPortId;
    const reverse =
      wire.fromDeviceId === req.toDeviceId &&
      wire.fromPortId === req.toPortId &&
      wire.toDeviceId === req.fromDeviceId &&
      wire.toPortId === req.fromPortId;
    return (direct || reverse) && wire.cableType === req.cableType;
  }

  async function submitCompletion() {
    if (labMode === 'practice') {
      setPracticedIds((prev) => ({ ...prev, [challenge.id]: true }));
      setPracticeJustCleared(true);
      return;
    }
    setSaving(true);
    try {
      const timeSpent = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const res = await apiRequest<{ progress: UserProgress }>('/api/progress/wiring', {
        method: 'POST',
        body: {
          challengeId: challenge.id,
          score: challenge.points,
          attempts: Math.max(1, attempts + 1),
          timeSpent,
        },
      });
      onProgressUpdated(res.progress);
    } catch {
      // ignore offline
    } finally {
      setSaving(false);
    }
  }

  async function handleCheck() {
    setAttempts((a) => a + 1);

    if (challenge.mode === 'crimping') {
      if (crimpOrder.length < 8) {
        setFeedback({ ok: false, text: 'Assign all 8 copper wires into Pins 1–8 first.' });
        return;
      }
      const correct = T568B_SEQUENCE.every((item, idx) => crimpOrder[idx] === item.id);
      if (!correct) {
        setFeedback({
          ok: false,
          text: 'Pin order does not match T568B. Check Pins 1–8 and adjust.',
        });
        return;
      }
      setFeedback({
        ok: true,
        text:
          labMode === 'practice'
            ? 'Practice passed! T568B crimp sequence verified.'
            : `T568B crimp verified! +${challenge.points} XP earned.`,
      });
      await submitCompletion();
      return;
    }

    const faultyRemaining = wires.find((w) => w.isFaulty);
    if (faultyRemaining) {
      setFeedback({
        ok: false,
        text: `Remove faulty cable first: ${faultyRemaining.faultReason || 'Click red dashed cable to unplug it.'}`,
      });
      return;
    }

    for (const req of challenge.requiredConnections) {
      const hit = wires.some((w) => matchesRequirement(w, req));
      if (!hit) {
        setFeedback({
          ok: false,
          text:
            labMode === 'practice'
              ? `Incomplete or wrong cable: ${req.hint}`
              : 'Incomplete or wrong connection. Verify every device port and cable media type.',
        });
        return;
      }
    }

    if (challenge.mode === 'router_config' && challenge.routerConfigReq) {
      const cfg = challenge.routerConfigReq;
      if (!routerSsid.trim() || routerSsid.trim().length < 3) {
        setFeedback({ ok: false, text: 'Enter a Wi-Fi SSID (at least 3 characters).' });
        return;
      }
      if (cfg.requireWpaSecurity && routerSecurity !== 'wpa2') {
        setFeedback({ ok: false, text: 'Switch Wireless Security Mode to WPA2/WPA3 AES.' });
        return;
      }
      if (routerPassword.trim().length < cfg.minPasswordLength) {
        setFeedback({
          ok: false,
          text: `Wi-Fi password must be at least ${cfg.minPasswordLength} characters.`,
        });
        return;
      }
      if (cfg.requireDhcpEnabled) {
        if (!dhcpEnabled) {
          setFeedback({
            ok: false,
            text: 'Keep the DHCP Server enabled so clients get automatic IPs.',
          });
          return;
        }
        const lastOctet = Number(dhcpStartIp.trim().split('.').pop());
        if (
          !dhcpStartIp.trim().startsWith(cfg.expectedStartIpPrefix) ||
          !Number.isInteger(lastOctet) ||
          lastOctet <= 1 ||
          lastOctet > 240
        ) {
          setFeedback({
            ok: false,
            text: 'Set DHCP Start IP cleanly inside 192.168.1.2 – 192.168.1.240 (avoid .1 gateway conflict).',
          });
          return;
        }
      }
    }

    setFeedback({
      ok: true,
      text:
        labMode === 'practice'
          ? 'Practice passed! All connections and settings verified.'
          : `All connections verified (Devices 30% · Cables 40% · Config 20% · Ping 10%)! +${challenge.points} XP earned.`,
    });
    await submitCompletion();
  }

  const isCompleted =
    challenge.points > 0
      ? Boolean(progress.wiringScores[challenge.id])
      : Boolean(practicedIds[challenge.id]);
  const completedCount = challengeList.filter((c) =>
    c.points > 0 ? Boolean(progress.wiringScores[c.id]) : Boolean(practicedIds[c.id])
  ).length;
  const currentDiff = getWiringDifficulty(challenge);
  const activeDragColor =
    CABLE_OPTIONS.find((c) => c.type === selectedCable)?.color || '#5ddcf2';
  const currentIdx = Math.max(
    0,
    filteredChallenges.findIndex((c) => c.id === challenge.id)
  );

  const countByDiff = useMemo(
    () => ({
      all: challengeList.length,
      easy: challengeList.filter((c) => getWiringDifficulty(c) === 'easy').length,
      medium: challengeList.filter((c) => getWiringDifficulty(c) === 'medium').length,
      hard: challengeList.filter((c) => getWiringDifficulty(c) === 'hard').length,
    }),
    [challengeList]
  );

  return (
    <div className="space-y-4">
      {/* Header: Topic Identification + Practice/Testing + Expand + Difficulty Filter */}
      <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 desk:flex-row desk:items-center desk:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
              <Cable className="h-3.5 w-3.5 shrink-0 text-[var(--link)]" />
              <span>
                Module {topicInfo.moduleOrder} ·{' '}
                <span className="mono">{topicInfo.lessonCode}</span> {topicInfo.lessonTitle}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-base font-bold text-[var(--text)]">{challenge.title}</h2>
              <span className="mono text-xs text-[var(--muted)]">
                {completedCount}/{challengeList.length}{' '}
                {labMode === 'practice' ? 'practiced' : 'cleared'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!lockedMode && (
              <div className="inline-flex rounded-[8px] border border-[var(--line)] bg-[var(--field)] p-1">
                <button
                  type="button"
                  onClick={() => setInternalLabMode('practice')}
                  className={`h-[36px] rounded-[6px] px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    labMode === 'practice'
                      ? 'bg-[var(--accent)] text-[var(--text)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Practice
                </button>
                <button
                  type="button"
                  onClick={() => setInternalLabMode('testing')}
                  className={`h-[36px] rounded-[6px] px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    labMode === 'testing'
                      ? 'bg-[var(--accent)] text-[var(--text)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  Testing
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => (onToggleExpand ? onToggleExpand() : setInternalExpanded((v) => !v))}
              className="inline-flex h-[48px] desk:h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="h-4 w-4" />
                  <span>Collapse</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" />
                  <span>Expand</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filter & Arrow Topology Selector */}
        <div className="flex flex-col gap-3 border-t border-[var(--line)] pt-4 desk:flex-row desk:items-center desk:justify-between">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              disabled={currentIdx <= 0}
              onClick={() => handleStepTopology(-1)}
              aria-label="Previous topology"
              className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <select
              aria-label="Select 2D network topology"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="nw-input h-[48px] desk:h-[44px] min-w-0 flex-1 desk:max-w-md px-3 text-base font-medium"
            >
              {filteredChallenges.map((c) => {
                const done =
                  c.points > 0
                    ? Boolean(progress.wiringScores[c.id])
                    : Boolean(practicedIds[c.id]);
                return (
                  <option key={c.id} value={c.id}>
                    [{getWiringDifficulty(c).toUpperCase()}] {c.title}
                    {c.points > 0 ? ` (${c.points} XP)` : ''}
                    {done ? ' - Done' : ''}
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              disabled={currentIdx >= filteredChallenges.length - 1}
              onClick={() => handleStepTopology(1)}
              aria-label="Next topology"
              className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-5 overflow-x-auto text-sm shrink-0">
            {(
              [
                { id: 'all', label: `All (${countByDiff.all})` },
                { id: 'easy', label: `Easy (${countByDiff.easy})` },
                { id: 'medium', label: `Medium (${countByDiff.medium})` },
                { id: 'hard', label: `Hard (${countByDiff.hard})` },
              ] as Array<{ id: DifficultyFilter; label: string }>
            ).map((t) => {
              const active = difficultyFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDifficultyFilter(t.id)}
                  className={`border-b-2 pb-1.5 font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--link)] font-semibold text-[var(--link)]'
                      : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Task Prompt & Action Bar */}
      <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="mono text-xs font-medium text-[var(--muted)]">
            {currentDiff.toUpperCase()} · {challenge.devices.length} devices
            {challenge.points > 0 ? ` · ${challenge.points} XP` : ''} ·{' '}
            {labMode === 'practice' ? 'Practice' : 'Testing'}
            {isCompleted ? (labMode === 'practice' ? ' · Practiced' : ' · Completed') : ''}
          </span>

          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <button
              type="button"
              onClick={() => resetLab(challenge)}
              className="inline-flex h-[48px] desk:h-[44px] items-center rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-[var(--muted)] hover:text-[var(--text)] whitespace-nowrap cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleCheck}
              className="inline-flex h-[48px] desk:h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-4 text-[var(--text)] transition-colors hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
            >
              {saving ? 'Saving...' : 'Check'}
            </button>
            <button
              type="button"
              disabled={currentIdx >= filteredChallenges.length - 1}
              onClick={() => handleStepTopology(1)}
              className="inline-flex h-[48px] desk:h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="text-sm text-[var(--text)] leading-relaxed">{challenge.description}</p>

        {labMode === 'practice' && challenge.instructions.length > 0 && (
          <ul className="space-y-1.5 rounded-[10px] border border-[var(--line)] bg-[var(--field)] p-4 text-sm text-[var(--text)]">
            {challenge.instructions.map((line, i) => (
              <li key={i}>
                <span className="mono mr-1.5 text-xs font-semibold text-[var(--link)]">
                  {i + 1}.
                </span>
                {line}
              </li>
            ))}
          </ul>
        )}

        {feedback && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-[10px] border px-4 py-3 text-sm font-medium ${
              feedback.ok
                ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
                : 'border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[var(--danger)]'
            }`}
          >
            <span>{feedback.text}</span>
            {feedback.ok && labMode === 'testing' && currentIdx < filteredChallenges.length - 1 && (
              <button
                type="button"
                onClick={() => handleStepTopology(1)}
                className="inline-flex h-[44px] items-center gap-1 rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                <span>Next Lab</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {practiceJustCleared && labMode === 'practice' && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--success)]/40 bg-[var(--success)]/10 px-4 py-3 text-sm text-[var(--success)]">
            <span className="font-semibold">
              {challenge.points > 0
                ? `Practice complete. Ready to take the graded lab for ${challenge.points} XP?`
                : 'Practice complete. Ready to take the graded Simulation Lab?'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const targetLabId = challenge.relatedLabId || challenge.id;
                  if (onTakeLab) onTakeLab(targetLabId);
                  else setInternalLabMode('testing');
                }}
                className="inline-flex h-[44px] items-center rounded-[8px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                Take Lab
              </button>
              {currentIdx < filteredChallenges.length - 1 && (
                <button
                  type="button"
                  onClick={() => handleStepTopology(1)}
                  className="inline-flex h-[44px] items-center gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] whitespace-nowrap cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Main Workspace */}
      {challenge.mode === 'crimping' ? (
        <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-5 space-y-4">
          <div className="text-sm font-semibold text-[var(--text)]">
            Tap each wire in order to load Pins 1 through 8 (T568B)
          </div>

          <div className="grid grid-cols-4 gap-2 desk:grid-cols-8">
            {Array.from({ length: 8 }).map((_, idx) => {
              const id = crimpOrder[idx];
              const spec = T568B_SEQUENCE.find((s) => s.id === id);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!spec) return;
                    setCrimpOrder((prev) => prev.filter((_, i) => i !== idx));
                    setRemainingWires((prev) => [...prev, spec]);
                  }}
                  className="flex h-24 flex-col items-center justify-between rounded-[8px] border border-[var(--line)] bg-[var(--field)] p-2 text-center hover:border-[var(--accent)] cursor-pointer"
                >
                  <span className="mono text-xs font-semibold text-[var(--muted)]">
                    Pin {idx + 1}
                  </span>
                  {spec ? (
                    <>
                      <span
                        className="h-6 w-full rounded-[4px]"
                        style={{
                          background: spec.stripe
                            ? `repeating-linear-gradient(45deg, ${spec.color}, ${spec.color} 4px, #ffffff 4px, #ffffff 8px)`
                            : spec.color,
                        }}
                      />
                      <span className="mono text-xs font-semibold text-[var(--text)]">
                        {spec.id}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-[var(--muted)]">Empty</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {remainingWires.map((wire) => (
              <button
                key={wire.id}
                type="button"
                onClick={() => {
                  if (crimpOrder.length >= 8) return;
                  setCrimpOrder((prev) => [...prev, wire.id]);
                  setRemainingWires((prev) => prev.filter((w) => w.id !== wire.id));
                  setFeedback(null);
                }}
                className="flex h-[44px] items-center gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3.5 text-sm font-semibold text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
              >
                <span
                  className="h-3.5 w-3.5 rounded-sm border border-white/20"
                  style={{ backgroundColor: wire.color }}
                />
                {wire.label}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="grid gap-4 desk:grid-cols-[240px_1fr]">
          {/* Left Cable & Topology Tray */}
          <aside className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-4 space-y-4 h-fit">
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Cable Media
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 desk:grid-cols-1 gap-2">
                {CABLE_OPTIONS.map((c) => {
                  const active = selectedCable === c.type;
                  return (
                    <button
                      key={c.type}
                      type="button"
                      onClick={() => setSelectedCable(c.type)}
                      className={`flex w-full h-[44px] items-center gap-2.5 rounded-[8px] border px-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text)]'
                          : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--accent)]/60 hover:text-[var(--text)]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      <span className="truncate">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 border-t border-[var(--line)] pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Zoom
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCanvasZoom(0.8)}
                    className={`inline-flex h-[36px] items-center justify-center rounded-[8px] border px-2.5 text-xs font-semibold cursor-pointer ${
                      canvasZoom === 0.8
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                        : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                    title="Fit wide network"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasZoom(1)}
                    className={`inline-flex h-[36px] items-center justify-center rounded-[8px] border px-2.5 mono text-xs font-semibold cursor-pointer ${
                      canvasZoom === 1
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                        : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                    title="Normal scale"
                  >
                    1x
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasZoom(1.1)}
                    className={`inline-flex h-[36px] items-center justify-center rounded-[8px] border px-2.5 text-xs font-semibold cursor-pointer ${
                      canvasZoom === 1.1
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--text)]'
                        : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]'
                    }`}
                    title="Expanded scale"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Drag from any port dot onto another device port. Click any wire to unplug it.
              </p>
            </div>

            <div className="space-y-2 border-t border-[var(--line)] pt-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Nodes ({challenge.devices.length})
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--text)]">
                {challenge.devices.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{d.name}</span>
                    <span className="mono text-[var(--muted)] shrink-0">{d.ports.length}p</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right Expanded Big-Network Drag-and-Drop Canvas */}
          <div className="space-y-4 min-w-0">
            <div className="overflow-auto rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-3">
              <div
                style={{
                  width: CANVAS_WIDTH * canvasZoom,
                  height: CANVAS_HEIGHT * canvasZoom,
                }}
              >
                <div
                  ref={canvasRef}
                  style={{
                    width: CANVAS_WIDTH,
                    height: CANVAS_HEIGHT,
                    transform: `scale(${canvasZoom})`,
                    transformOrigin: 'top left',
                  }}
                  className="relative rounded-[10px] border border-[var(--line)] bg-[var(--side)] select-none"
                >
                  {/* Curved SVG Cable Layer */}
                  <svg className="absolute inset-0 h-full w-full pointer-events-none">
                    {wires.map((w) => {
                      const fromDev = challenge.devices.find((d) => d.id === w.fromDeviceId);
                      const toDev = challenge.devices.find((d) => d.id === w.toDeviceId);
                      if (!fromDev || !toDev) return null;
                      const p1 = getPortPosition(fromDev, w.fromPortId);
                      const p2 = getPortPosition(toDev, w.toPortId);
                      const spec = CABLE_OPTIONS.find((c) => c.type === w.cableType);
                      const color = w.isFaulty ? '#f06277' : spec?.color || '#5ddcf2';
                      const pathD = buildCurvedPath(p1.x, p1.y, p2.x, p2.y);

                      return (
                        <g
                          key={w.id}
                          onClick={() => removeWire(w.id)}
                          className="cursor-pointer pointer-events-auto"
                        >
                          <path
                            d={pathD}
                            fill="none"
                            stroke="transparent"
                            strokeWidth="18"
                          />
                          <path
                            d={pathD}
                            fill="none"
                            stroke={color}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={w.isFaulty ? '7 6' : undefined}
                          />
                        </g>
                      );
                    })}

                    {/* Live Dragging Rubber-Band Preview Wire */}
                    {dragWire && (
                      <path
                        d={buildCurvedPath(
                          dragWire.startX,
                          dragWire.startY,
                          dragWire.currentX,
                          dragWire.currentY
                        )}
                        fill="none"
                        stroke={activeDragColor}
                        strokeWidth="3.5"
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                    )}
                  </svg>

                  {/* Device Nodes */}
                  {challenge.devices.map((dev) => {
                    const pos = getPortPosition(dev, dev.ports[0]?.id || '');
                    return (
                      <div
                        key={dev.id}
                        style={{
                          left: pos.deviceX,
                          top: pos.deviceY,
                          width: DEVICE_WIDTH,
                          height: DEVICE_HEIGHT,
                        }}
                        className="absolute rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-2.5 flex flex-col justify-between"
                      >
                        <div className="flex items-center gap-2 pr-10">
                          <DeviceIcon kind={dev.kind} />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-[var(--text)]">
                              {dev.name}
                            </div>
                            {dev.subtitle && (
                              <div className="truncate mono text-[10px] text-[var(--muted)]">
                                {dev.subtitle}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Draggable Port Dots */}
                        {dev.ports.map((port) => {
                          const isSource =
                            dragWire?.fromDeviceId === dev.id && dragWire?.fromPortId === port.id;
                          const isValidDropHover =
                            hoveredTargetPort?.deviceId === dev.id &&
                            hoveredTargetPort?.portId === port.id;
                          const isDragTargetCandidate =
                            Boolean(dragWire) && dragWire?.fromDeviceId !== dev.id;
                          const isConnected = wires.some(
                            (w) =>
                              (w.fromDeviceId === dev.id && w.fromPortId === port.id) ||
                              (w.toDeviceId === dev.id && w.toPortId === port.id)
                          );

                          return (
                            <button
                              key={port.id}
                              type="button"
                              data-port-device={dev.id}
                              data-port-id={port.id}
                              onPointerDown={(e) => handlePortPointerDown(e, dev.id, port.id)}
                              title={`Drag from ${dev.name} · ${port.label}`}
                              style={{
                                left: `${port.xOffset * 100}%`,
                                top: `${port.yOffset * 100}%`,
                                transform: 'translate(-50%, -50%)',
                              }}
                              className={`touch-none absolute flex h-6 items-center gap-1 rounded-[6px] border px-1.5 mono text-[10px] font-semibold whitespace-nowrap transition-colors cursor-grab active:cursor-grabbing ${
                                isSource || isValidDropHover
                                  ? 'border-[var(--link)] bg-[var(--link)]/20 text-[var(--link)]'
                                  : isConnected
                                    ? 'border-[var(--success)] bg-[var(--success)]/20 text-[var(--success)]'
                                    : isDragTargetCandidate
                                      ? 'border-[var(--accent)] bg-[var(--field)] text-[var(--text)]'
                                      : 'border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--text)]'
                              }`}
                            >
                              {isConnected && <Check className="h-2.5 w-2.5" />}
                              {port.label}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Router / AP Config Panel */}
            {challenge.mode === 'router_config' && (
              <section className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-5 space-y-4">
                <div className="text-base font-bold text-[var(--text)]">
                  {challenge.id === 'w8'
                    ? 'Access Point Wireless Settings (AP0)'
                    : challenge.id === 'prac-w5'
                      ? 'Dorm Wi-Fi Router Settings (192.168.1.1)'
                      : 'Router Admin Settings (192.168.1.1)'}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 block text-sm font-medium text-[var(--muted)]">
                    <span>Wi-Fi Name (SSID)</span>
                    <input
                      type="text"
                      value={routerSsid}
                      onChange={(e) => setRouterSsid(e.target.value)}
                      className="nw-input h-[48px] desk:h-[44px] w-full px-3 text-base"
                    />
                  </label>
                  <label className="space-y-1.5 block text-sm font-medium text-[var(--muted)]">
                    <span>Security Mode</span>
                    <select
                      value={routerSecurity}
                      onChange={(e) =>
                        setRouterSecurity(e.target.value as 'wpa2' | 'wep' | 'open')
                      }
                      className="nw-input h-[48px] desk:h-[44px] w-full px-3 text-base"
                    >
                      <option value="wpa2">WPA2 / WPA3 AES (Recommended)</option>
                      <option value="wep">WEP Legacy (Insecure)</option>
                      <option value="open">Open (No Password)</option>
                    </select>
                  </label>
                  <label className="space-y-1.5 block text-sm font-medium text-[var(--muted)]">
                    <span>Wi-Fi Password (min 8 chars)</span>
                    <input
                      type="password"
                      value={routerPassword}
                      onChange={(e) => setRouterPassword(e.target.value)}
                      placeholder="Enter strong passphrase"
                      className="nw-input h-[48px] desk:h-[44px] w-full px-3 text-base"
                    />
                  </label>
                  {challenge.routerConfigReq?.requireDhcpEnabled && (
                    <label className="space-y-1.5 block text-sm font-medium text-[var(--muted)]">
                      <span>DHCP Start IP Address</span>
                      <input
                        type="text"
                        value={dhcpStartIp}
                        onChange={(e) => setDhcpStartIp(e.target.value)}
                        className="nw-input mono h-[48px] desk:h-[44px] w-full px-3 text-base"
                      />
                    </label>
                  )}
                </div>
                {challenge.routerConfigReq?.requireDhcpEnabled && (
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[var(--text)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dhcpEnabled}
                      onChange={(e) => setDhcpEnabled(e.target.checked)}
                      className="h-4 w-4 rounded border-[var(--line)] accent-[var(--accent)]"
                    />
                    Enable DHCP Server (automatic IP assignment)
                  </label>
                )}
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
