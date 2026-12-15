import { NetWiseLogo } from '../NetWiseLogo';

export function BrandPanel() {
  const stats = [
    { value: '24', label: 'LESSONS' },
    { value: '12', label: 'LABS' },
    { value: '8', label: 'QUESTS' },
  ];

  return (
    <aside className="nw-arcade-left">
      <div className="flex w-full max-w-[360px] flex-col items-center gap-[clamp(10px,2vw,20px)]">
        <NetWiseLogo width={340} animated showTagline align="center" />

        <p
          className="max-w-[34ch] font-medium text-[#c0bae0]"
          style={{
            fontSize: 'clamp(11.5px, 1.75vw, 15.5px)',
            lineHeight: 1.4,
          }}
        >
          Play interactive quests, wire cables hands-on, battle networking challenges, and level up as a BSIT defender.
        </p>

        <div className="grid w-full grid-cols-3 gap-[clamp(4px,1vw,10px)] pt-1">
          {stats.map((stat) => (
            <div key={stat.label} className="nw-arcade-stat">
              <div className="nw-arcade-stat-num">{stat.value}</div>
              <div className="nw-arcade-stat-lbl">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="w-full space-y-1.5 pt-1 text-left">
          <div
            className="nw-arcade-pixel text-[#ff5ec8]"
            style={{
              fontSize: 'clamp(5.8px, 1.05vw, 8.8px)',
              letterSpacing: '0.06em',
            }}
          >
            LEVEL 7 &middot; 68% XP
          </div>
          <div className="nw-arcade-xp-track" aria-hidden="true">
            <div className="nw-arcade-xp-fill" />
          </div>
        </div>
      </div>
    </aside>
  );
}
