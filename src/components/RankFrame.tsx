import type { CSSProperties, ReactNode } from 'react';
import { getRankFramePlate, type RankFrameKind } from '../utils/rankFrames';

interface RankFrameProps {
  kind: RankFrameKind;
  small?: boolean;
  sizePx?: number;
  plateLabel?: string;
  podiumResponsive?: boolean;
  className?: string;
  title?: string;
  children: ReactNode;
}

export function RankFrame({
  kind,
  small = false,
  sizePx,
  plateLabel,
  podiumResponsive = false,
  className = '',
  title,
  children,
}: RankFrameProps) {
  const plate = plateLabel ?? getRankFramePlate(kind);
  const style =
    typeof sizePx === 'number'
      ? ({ '--s': `${sizePx}px` } as CSSProperties)
      : undefined;

  const classes = [
    'frame',
    kind,
    small ? 'small' : '',
    podiumResponsive ? 'nw-podium-frame' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      style={style}
      title={title}
      data-rank-frame={kind}
      data-rank-frame-size={small ? 'small' : 'full'}
    >
      {!small && kind === 'gold' && (
        <>
          <div className="wing l" aria-hidden="true">
            <div className="f1" />
            <div className="f2" />
            <div className="f3" />
          </div>
          <div className="wing r" aria-hidden="true">
            <div className="f1" />
            <div className="f2" />
            <div className="f3" />
          </div>
        </>
      )}

      {!small && kind === 'silver' && (
        <>
          <div className="cs t" aria-hidden="true" />
          <div className="cs lf" aria-hidden="true" />
          <div className="cs rt" aria-hidden="true" />
          <div className="cs tl" aria-hidden="true" />
          <div className="cs tr" aria-hidden="true" />
        </>
      )}

      {!small && kind === 'bronze' && (
        <>
          <div className="fl a" aria-hidden="true">
            <div className="in" />
          </div>
          <div className="fl b" aria-hidden="true">
            <div className="in" />
          </div>
        </>
      )}

      <div className="ring" aria-hidden="true" />
      {!small && <div className="fx" aria-hidden="true" />}

      <div className="av">
        <div className="av-inner">{children}</div>
      </div>

      <div className="g tl" aria-hidden="true" />
      <div className="g tr" aria-hidden="true" />
      <div className="g bl" aria-hidden="true" />
      <div className="g br" aria-hidden="true" />

      {!small && (
        <>
          <div className="sp a" aria-hidden="true" />
          {kind === 'gold' && <div className="sp b" aria-hidden="true" />}

          <div className="pa" aria-hidden="true">
            <div className="pt" />
            <div className="pt" />
            <div className="pt" />
            <div className="pt" />
          </div>

          <div
            className={kind === 'gold' ? 'cr' : 'cr crest'}
            aria-hidden="true"
          />

          <div className="pt">{plate}</div>
        </>
      )}
    </div>
  );
}
