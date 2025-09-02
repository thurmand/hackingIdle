'use client';
import React from 'react';
import { useGame } from '@/lib/game/state';
import { GENERATORS } from '@/lib/game/constants';
import { genUpgradeCost } from '@/lib/game/math';
import { formatCred } from '@/lib/game/format';

export default function GeneratorUpgrades({
  index,
  onClose,
}: {
  index: number;
  onClose: () => void;
}) {
  const { state, actions } = useGame();
  const def = GENERATORS[index];
  const up = state.upgrades[index];

  const rows: {
    key: 'time' | 'eps' | 'cchance' | 'cpayout';
    label: string;
    note: string;
  }[] = [
    { key: 'time', label: 'Base Time ↓', note: 'Faster cycles' },
    { key: 'eps', label: 'Cred / sec ↑', note: 'Bigger rewards' },
    { key: 'cchance', label: 'Crypto Chance ↑', note: 'More likely drops' },
    { key: 'cpayout', label: 'Crypto Payout ↑', note: 'Larger drops' },
  ];

  return (
    <section>
      <div className='space-y-2'>
        {rows.map(({ key, label, note }) => {
          const lvl = up[key];
          const cost = genUpgradeCost(def, state, index, key);
          const can = state.currencies.cred >= cost;
          return (
            <div
              key={key}
              className='flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-2'
            >
              <div className='min-w-0'>
                <div className='text-sm font-medium'>{label}</div>
                <div className='text-[11px] text-white/70'>
                  Level {lvl} • {note}
                </div>
              </div>
              <div className='flex items-center gap-2'>
                <span className='text-xs tabular-nums'>
                  {formatCred(cost)} Cred
                </span>
                <button
                  type='button'
                  disabled={!can}
                  onClick={() => actions.buyGenUpgrade(index, key)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${
                    can
                      ? 'bg-emerald-500 hover:bg-emerald-600'
                      : 'bg-slate-700 text-white'
                  }`}
                >
                  Buy
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
