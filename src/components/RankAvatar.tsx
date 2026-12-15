import { getXpRankInfo } from '../data/curriculum';
import type { RankTier } from '../styles/tokens';
import { getAvatarInitials, getRankFrameTier } from '../utils/rankFrames';
import { RankBorderCanvas } from './RankBorderCanvas';
import { RankFrame } from './RankFrame';

interface RankAvatarProps {
  name: string;
  avatarUrl?: string;
  totalPoints: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  pxSize?: number;
  pxWidth?: number;
  pxHeight?: number;
  leaderboardRank?: number;
  tierOverride?: RankTier;
  plateLabel?: string;
  showCrest?: boolean;
  useCssRankFrame?: boolean;
  smallFrame?: boolean;
  podiumResponsive?: boolean;
  arcadeHex?: boolean;
  arcadeSquare?: boolean;
  arcadeGoldRing?: boolean;
  showCrown?: boolean;
  showLevelBadge?: boolean;
  cosmeticFrameId?: string | null;
  className?: string;
}

const SIZE_MAP = {
  xs: 32,
  sm: 38,
  md: 48,
  lg: 72,
  xl: 112,
};

export function getTopThreeTier(leaderboardRank?: number): RankTier | null {
  return getRankFrameTier(leaderboardRank);
}

function getCosmeticHexColor(cosmeticFrameId?: string | null): string {
  if (cosmeticFrameId === 'frame-cyan') return '#4fd8f0';
  if (cosmeticFrameId === 'frame-fire') return '#ff5ec8';
  if (cosmeticFrameId === 'frame-rainbow') return '#9b82ff';
  return 'var(--gold)';
}

function getRingBorderStyle(
  tier: RankTier | null,
  arcadeGoldRing?: boolean,
  cosmeticFrameId?: string | null
): string {
  if (cosmeticFrameId === 'frame-rainbow') {
    return 'border-2 nw-frame-rainbow';
  }
  if (cosmeticFrameId === 'frame-fire') {
    return 'border-2 border-[var(--pink)] shadow-[0_0_14px_rgba(255,94,200,0.65)]';
  }
  if (cosmeticFrameId === 'frame-cyan') {
    return 'border-2 border-[var(--link)] shadow-[0_0_14px_rgba(79,216,240,0.65)]';
  }
  if (cosmeticFrameId === 'frame-gold' || arcadeGoldRing || tier === 'gold') {
    return 'border-2 border-[var(--gold)] shadow-[0_0_12px_rgba(255,210,74,0.45)]';
  }
  if (tier === 'silver') return 'border-2 border-[var(--silver)]';
  if (tier === 'bronze') return 'border-2 border-[var(--bronze)]';
  if (tier === 'elite') return 'border-2 border-[var(--accent)]';
  return 'border-2 border-[var(--line)]';
}

export function RankAvatar({
  name,
  avatarUrl,
  totalPoints,
  size = 'sm',
  pxSize,
  pxWidth,
  pxHeight,
  leaderboardRank,
  tierOverride,
  plateLabel,
  showCrest = true,
  useCssRankFrame = false,
  smallFrame = false,
  podiumResponsive = false,
  arcadeHex = false,
  arcadeSquare = false,
  arcadeGoldRing = false,
  showCrown = false,
  showLevelBadge = false,
  cosmeticFrameId,
  className = '',
}: RankAvatarProps) {
  const rank = getXpRankInfo(totalPoints);
  const basePx = pxSize ?? SIZE_MAP[size];
  const cssRankFrameKind = getRankFrameTier(leaderboardRank);
  const activeTier = tierOverride ?? cssRankFrameKind;
  const initials = getAvatarInitials(name);

  if (useCssRankFrame && cssRankFrameKind) {
    const title = leaderboardRank
      ? `${name} · Rank #${leaderboardRank} · ${rank.title}`
      : `${name} · ${rank.title}`;

    return (
      <div className={`relative inline-flex shrink-0 flex-col items-center justify-center ${className}`}>
        <RankFrame
          kind={cssRankFrameKind}
          small={smallFrame}
          sizePx={smallFrame ? (pxSize ?? 52) : pxSize}
          plateLabel={plateLabel}
          podiumResponsive={podiumResponsive}
          title={title}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} referrerPolicy="no-referrer" />
          ) : (
            <span>{initials}</span>
          )}
        </RankFrame>
        {showLevelBadge && !smallFrame && (
          <span className="nw-arcade-pixel mt-3 z-10 border-2 border-[var(--line)] bg-[var(--side)] px-2 py-0.5 text-[9px] font-semibold text-[var(--gold)] shadow-[2px_2px_0_#000]">
            LV {rank.level}
          </span>
        )}
      </div>
    );
  }

  if (activeTier && showCrest && !arcadeSquare && !arcadeHex && basePx >= 48) {
    const frameW = Math.max(basePx, 52);
    const fontSize = frameW >= 100 ? 18 : frameW >= 76 ? 14 : 12;

    return (
      <div
        className={`inline-flex shrink-0 items-center justify-center select-none ${className}`}
        title={
          leaderboardRank
            ? `${name} · Rank #${leaderboardRank} · ${rank.title}`
            : `${name} · ${rank.title}`
        }
      >
        <RankBorderCanvas tier={activeTier} sizePx={frameW} label={plateLabel}>
          <div
            className="flex h-full w-full items-center justify-center font-semibold text-[var(--text)]"
            style={{ fontSize }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>
        </RankBorderCanvas>
      </div>
    );
  }

  const fontSize =
    basePx >= 90 ? 28 : basePx >= 60 ? 20 : basePx >= 40 ? 14 : 12;

  if (arcadeHex) {
    const hexW = pxWidth ?? basePx;
    const hexH = pxHeight ?? basePx;
    const hexClip = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';
    const frameBg = getCosmeticHexColor(cosmeticFrameId);
    const hexDropShadow =
      cosmeticFrameId === 'frame-cyan'
        ? 'drop-shadow(0 0 12px rgba(79, 216, 240, 0.72))'
        : cosmeticFrameId === 'frame-fire'
          ? 'drop-shadow(0 0 14px rgba(255, 94, 200, 0.72))'
          : cosmeticFrameId === 'frame-rainbow'
            ? 'drop-shadow(0 0 16px rgba(155, 130, 255, 0.85))'
            : 'drop-shadow(0 0 12px rgba(255, 210, 74, 0.55))';

    return (
      <div
        className={`relative inline-flex shrink-0 flex-col items-center justify-center select-none ${className}`}
        title={`${name} · Level ${rank.level}: ${rank.title}`}
      >
        {showCrown && (
          <span
            aria-hidden="true"
            className="mb-0.5 text-lg leading-none drop-shadow-[0_0_8px_rgba(255,210,74,0.85)]"
          >
            👑
          </span>
        )}
        <div
          className="nw-arcade-logo-bob relative inline-flex shrink-0 items-center justify-center"
          style={{
            width: hexW,
            height: hexH,
            filter: hexDropShadow,
          }}
        >
          <div
            className="flex h-full w-full items-center justify-center p-[3px]"
            style={{
              clipPath: hexClip,
              background:
                cosmeticFrameId === 'frame-rainbow'
                  ? 'linear-gradient(135deg, #ff5ec8, #4fd8f0, #ffd24a)'
                  : frameBg,
            }}
          >
            <div
              className="nw-arcade-pixel flex h-full w-full items-center justify-center overflow-hidden bg-[var(--field)] text-[var(--gold)]"
              style={{ clipPath: hexClip, fontSize: Math.max(12, Math.round(hexW * 0.22)) }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
          </div>
        </div>
        {showLevelBadge && (
          <span className="nw-arcade-pixel -mt-2 z-10 border-2 border-[var(--gold)] bg-[var(--side)] px-2 py-0.5 text-[9px] font-semibold text-[var(--gold)] shadow-[2px_2px_0_#000]">
            LV {rank.level}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex shrink-0 flex-col items-center justify-center select-none ${className}`}
      title={`${name} · Level ${rank.level}: ${rank.title}`}
    >
      <div
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden ${
          arcadeSquare ? 'rounded-none' : 'rounded-full'
        } bg-[var(--field)] font-semibold text-[var(--text)] ${getRingBorderStyle(
          activeTier,
          arcadeGoldRing,
          cosmeticFrameId
        )}`}
        style={{ width: basePx, height: basePx, fontSize }}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {showLevelBadge && (
        <span className="nw-arcade-pixel -mt-2 z-10 border-2 border-[var(--line)] bg-[var(--side)] px-2 py-0.5 text-[9px] font-semibold text-[var(--gold)] shadow-[2px_2px_0_#000]">
          LV {rank.level}
        </span>
      )}
    </div>
  );
}
