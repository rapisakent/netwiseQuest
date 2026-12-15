import { useMemo, useState } from 'react';
import { getXpRankInfo } from '../data/curriculum';
import {
  RARITY_COLORS,
  SHOP_ITEMS,
  type ShopCategory,
  type ShopItemDef,
} from '../data/gamificationData';
import type { GameState } from '../utils/gameState';
import { Card, PageHeader } from './ui/Primitives';

interface ShopViewProps {
  gameState: GameState;
  totalPoints: number;
  onBuyItem: (item: ShopItemDef) => void;
  onToggleEquip: (item: ShopItemDef) => void;
  onOpenChestsModal: () => void;
}

type ShopFilterTab = 'all' | ShopCategory;

const SHOP_TABS: Array<{ id: ShopFilterTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'frame', label: 'Frames' },
  { id: 'banner', label: 'Banners' },
  { id: 'nameColor', label: 'Name Colors' },
  { id: 'badgeStyle', label: 'Badge Styles' },
  { id: 'title', label: 'Titles' },
  { id: 'powerup', label: 'Power-Ups' },
];

export function ShopView({
  gameState,
  totalPoints,
  onBuyItem,
  onToggleEquip,
  onOpenChestsModal,
}: ShopViewProps) {
  const [filter, setFilter] = useState<ShopFilterTab>('all');
  const rank = getXpRankInfo(totalPoints);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return SHOP_ITEMS;
    return SHOP_ITEMS.filter((it) => it.category === filter);
  }, [filter]);

  const totalChests = Object.values(gameState.chests).reduce((s, n) => s + (n || 0), 0);

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        title="NetWise Shop"
        subtitle="Spend earned coins on avatar frames, profile banners, name colors, titles, and quiz power-ups. No pay-to-win!"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="nw-arcade-pixel inline-flex items-center gap-2 border-2 border-[var(--gold)] bg-[var(--field)] px-3 py-2 text-[10px] text-[var(--gold)] shadow-[3px_3px_0_#000] tabular-nums">
              <span>🪙</span>
              <span>{gameState.coins.toLocaleString()} COINS</span>
            </div>
            <button
              type="button"
              onClick={onOpenChestsModal}
              className="nw-arcade-btn-3d inline-flex h-[40px] items-center gap-1.5 px-3 text-[9px] whitespace-nowrap cursor-pointer"
            >
              <span>🎁 CHESTS ({totalChests})</span>
            </button>
          </div>
        }
      />

      {/* Power-up Inventory Strip */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="nw-arcade-pixel text-[9px] text-[var(--link)]">🎒 YOUR POWER-UP BAG</div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold tabular-nums">
          <span className="border-2 border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-[var(--text)]">
            🧊 Freeze: {gameState.freezeCount}
          </span>
          <span className="border-2 border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-[var(--text)]">
            🔎 50/50: {gameState.powerUps.fiftyFifty}
          </span>
          <span className="border-2 border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-[var(--text)]">
            ⏭️ Skip: {gameState.powerUps.skip}
          </span>
          <span className="border-2 border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-[var(--text)]">
            ⏱️ +10s: {gameState.powerUps.plusTen}
          </span>
          <span className="border-2 border-[var(--line)] bg-[var(--field)] px-2.5 py-1 text-[var(--text)]">
            💡 Hint: {gameState.powerUps.hint}
          </span>
        </div>
      </Card>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-[var(--line)] pb-3">
        {SHOP_TABS.map((t) => {
          const active = filter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`min-h-[40px] px-3.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-2 border-[var(--link)] bg-[var(--accent)] text-white nw-arcade-pixel text-[9px]'
                  : 'border-2 border-[var(--line)] bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Item Catalog Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visibleItems.map((item) => {
          const rarity = RARITY_COLORS[item.rarity];
          const owned = item.category !== 'powerup' && gameState.inventory.includes(item.id);
          const equipped =
            item.category !== 'powerup' && gameState.equipped[item.category] === item.id;
          const rankLocked =
            Boolean(item.requiredRankLevel) && rank.level < (item.requiredRankLevel || 0);
          const canAfford = gameState.coins >= item.price;

          return (
            <div
              key={item.id}
              style={{
                borderColor: equipped ? '#39d090' : rarity.border,
                boxShadow: `5px 5px 0 #000, ${rarity.glow}`,
              }}
              className="nw-arcade-hover-card flex flex-col justify-between border-2 bg-[var(--panel)] p-4 sm:p-5 space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="nw-arcade-pixel text-[8px] border px-2 py-0.5"
                    style={{ borderColor: rarity.border, color: rarity.text }}
                  >
                    {rarity.label}
                  </span>
                  <span className="nw-arcade-pixel text-[10px] text-[var(--gold)] tabular-nums">
                    {item.price} 🪙
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div
                    style={
                      item.category === 'frame'
                        ? {
                            borderColor:
                              item.previewValue === 'rainbow' ? '#ff5ec8' : item.previewValue,
                          }
                        : undefined
                    }
                    className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-[var(--line)] bg-[var(--field)] text-2xl"
                  >
                    {item.emoji}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="text-base font-bold truncate"
                      style={
                        item.category === 'nameColor' ? { color: item.previewValue } : undefined
                      }
                    >
                      {item.name}
                    </h3>
                    <div className="text-xs text-[var(--muted)] capitalize">{item.category}</div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                  {item.description}
                </p>

                {rankLocked && (
                  <div className="border border-[var(--pink)] bg-[var(--field)] px-2.5 py-1 text-xs font-semibold text-[var(--pink)]">
                    🔒 Unlocks at {item.requiredRankTitle || `Rank ${item.requiredRankLevel}`}
                  </div>
                )}
              </div>

              <div>
                {owned ? (
                  <button
                    type="button"
                    onClick={() => onToggleEquip(item)}
                    className={`h-[44px] w-full border-2 text-xs font-bold uppercase cursor-pointer ${
                      equipped
                        ? 'border-[var(--success)] bg-[var(--field)] text-[var(--success)]'
                        : 'border-[var(--link)] bg-[var(--accent)] text-white'
                    }`}
                  >
                    {equipped ? '✔ EQUIPPED (CLICK TO UNEQUIP)' : '▶ EQUIP ITEM'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={rankLocked || !canAfford}
                    onClick={() => onBuyItem(item)}
                    className={`h-[44px] w-full whitespace-nowrap ${
                      rankLocked
                        ? 'border-2 border-[var(--line)] bg-[var(--field)] nw-arcade-pixel text-[9px] text-[var(--muted)] cursor-not-allowed'
                        : !canAfford
                          ? 'border-2 border-[var(--line)] bg-[var(--field)] nw-arcade-pixel text-[9px] text-[var(--muted)] cursor-not-allowed'
                          : 'nw-arcade-btn-3d text-[10px] cursor-pointer'
                    }`}
                  >
                    {rankLocked
                      ? `🔒 RANK ${item.requiredRankLevel} REQUIRED`
                      : !canAfford
                        ? `NEED ${item.price - gameState.coins} MORE 🪙`
                        : item.category === 'powerup'
                          ? `▶ BUY (${item.price} 🪙)`
                          : `▶ UNLOCK (${item.price} 🪙)`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
