'use client';
import React, { useEffect } from 'react';
import { useGame } from '@/lib/game/state';
import { epsFor } from '@/lib/game/math';
import { formatMSTime, formatCred, formatCrypto } from '@/lib/game/format';
import { GENERATORS } from '@/lib/game/constants';
import GeneratorUpgrades from '@/components/GeneratorUpgrades';
import GeneratorStats from './GeneratorStats';

export default function GeneratorCard({ index }: { index: number }) {
  const { state, actions, progressOf, buyPreview } = useGame();
  const [activeTab, setActiveTab] = React.useState<
    'none' | 'upgrades' | 'stats'
  >('none');
  const [timestamp, setTimestamp] = React.useState(Date.now());

  const {
    def,
    g,
    ms,
    pct,
    solid,
    rewardDisplay,
    cryptoChancePct,
    cryptoPayout,
    cryptoTotal,
  } = progressOf(index);
  const epsCurrent = epsFor(def, Math.max(1, g.owned), state);

  // Total EPS for share calculation
  const totalEPS =
    state.gens.reduce(
      (sum, gg, i) => sum + epsFor(GENERATORS[i], Math.max(1, gg.owned), state),
      0
    ) || 0;
  const share = totalEPS > 0 ? (epsCurrent / totalEPS) * 100 : 0;

  const preview = buyPreview(index);
  const nextPriceText =
    preview.qty > 0
      ? `${formatCred(Math.round(preview.totalCost))} Cred`
      : `${formatCred(Math.round(preview.nextCost))} Cred`;

  const gold = state.flash[index];
  const showProgress = ms >= 1200;

  useEffect(() => {
    let frameId: number;

    const updateProgress = () => {
      setTimestamp(Date.now());
      frameId = requestAnimationFrame(updateProgress);
    };

    if (state.isHacking && !solid && pct < 1) {
      frameId = requestAnimationFrame(updateProgress);
    }

    return () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [state.isHacking, solid, pct]);

  const tabButtonClass = `
    inline-flex items-center justify-center 
    px-3 py-1.5 
    text-[12px] font-medium 
    border-t border-x border-white/10
    first:rounded-tl last:rounded-tr
    select-none hover:cursor-pointer
    transition-colors
  `;

  return (
    <div>
      <section
        className={`rounded-lg border p-3 ${
          gold
            ? 'border-yellow-400 bg-yellow-500/10'
            : 'border-white/10 bg-[#0e1525]'
        }`}
      >
        <>
          {/* Header */}
          <div className='mb-1.5 flex items-start justify-between gap-2'>
            <div className='min-w-0'>
              <h2 className='truncate text-[14px] font-semibold leading-tight'>
                {def.name}
              </h2>
              <p className='mt-0.5 text-[11px] text-white/70'>
                {def.description}
              </p>
            </div>
            <div className='shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] text-white/80'>
              Owned: <span className='font-semibold text-white'>{g.owned}</span>
            </div>
          </div>

          {/* Progress bar (hidden when full/solid) */}
          {showProgress && (
            <div
              className={`mt-1.5 relative h-2 w-full overflow-hidden rounded bg-black/40 border ${
                gold ? 'border-yellow-400' : 'border-white/10'
              }`}
            >
              <div
                className={`h-full ${
                  gold
                    ? 'bg-yellow-400'
                    : index % 2
                    ? 'bg-fuchsia-500'
                    : 'bg-emerald-500'
                }`}
                style={{
                  width: `${pct * 100}%`,
                  transition: 'none',
                }}
              />
            </div>
          )}

          {/* Minimal metrics (no EPS/chance/payout here) */}
          <div className='mt-1.5 grid grid-cols-2 gap-1 text-[11px] text-white/85 md:grid-cols-4'>
            {showProgress && <span>Progress: {(pct * 100).toFixed(0)}%</span>}
            {showProgress && <span>Time: {formatMSTime(ms)}</span>}
            <span>Creds: {formatCred(Math.round(rewardDisplay))}</span>
            <span className='col-span-2 md:col-span-2'>
              Crypto: {formatCrypto(parseFloat(cryptoTotal))}
            </span>
            <span className='col-span-2 md:col-span-4 text-white/70'>
              EPS Share: {share.toFixed(1)}%
            </span>
          </div>

          {/* Actions */}
          <div className='mt-2 flex flex-wrap items-center gap-1.5 justify-between'>
            {/* Upgrades and Stats Tabs */}
            <div className='mt-2 flex'>
              <button
                type='button'
                onClick={() =>
                  setActiveTab(activeTab === 'upgrades' ? 'none' : 'upgrades')
                }
                className={`${tabButtonClass} ${
                  activeTab === 'upgrades'
                    ? 'bg-[#0b1220] text-white border-b-0'
                    : 'bg-white/5 text-white/70 hover:bg-white/10 border-b border-white/10'
                }`}
                title='View generator upgrades'
              >
                Upgrades
              </button>

              <button
                type='button'
                onClick={() =>
                  setActiveTab(activeTab === 'stats' ? 'none' : 'stats')
                }
                className={`${tabButtonClass} ${
                  activeTab === 'stats'
                    ? 'bg-[#0b1220] text-white border-b-0'
                    : 'bg-white/5 text-white/70 hover:bg-white/10 border-b border-white/10'
                }`}
                title='Show detailed stats'
              >
                Stats
              </button>
            </div>
            <button
              type='button'
              onClick={() => actions.buyGenQty(index)}
              className={`inline-flex items-center justify-center rounded-md px-2.5 py-1.5 text-[12px] font-medium shadow-lg select-none hover:cursor-pointer ${
                preview.canAffordAtLeastOne
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
              title={
                preview.canAffordAtLeastOne
                  ? 'Buy with current global buy mode'
                  : 'Not enough Cred'
              }
            >
              {g.owned > 0 ? 'Buy ' : 'Unlock '}
              <span className='font-semibold'>{def.name}</span>
              <span className='mx-1'>×{Math.max(1, preview.qty || 0)}</span>
              <span className='opacity-90'>({nextPriceText})</span>
            </button>
          </div>

          {/* Content panels */}
          {activeTab !== 'none' && (
            <div className='rounded-b-lg border border-t-0 border-white/10 bg-[#0b1220] p-3'>
              {activeTab === 'upgrades' && (
                <GeneratorUpgrades
                  index={index}
                  onClose={() => setActiveTab('none')}
                />
              )}
              {activeTab === 'stats' && (
                <GeneratorStats
                  epsCurrent={epsCurrent}
                  share={share}
                  ms={ms}
                  rewardDisplay={rewardDisplay}
                  cryptoChancePct={cryptoChancePct}
                  cryptoPayout={cryptoPayout}
                  cryptoTotal={cryptoTotal}
                  nextCost={preview.nextCost}
                />
              )}
            </div>
          )}
        </>
      </section>
    </div>
  );
}
