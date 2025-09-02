'use client';
import React from 'react';
import { GameProvider, useGame } from '@/lib/game/state';
import { useTicker } from '@/lib/game/hooks';
import { formatCred, formatCrypto } from '@/lib/game/format';
import { GENERATORS } from '@/lib/game/constants';
import { epsFor } from '@/lib/game/math';
import Button from '@/components/Button';
import StatCard from '@/components/StatCard';
import BuyModeSwitcher from '@/components/BuyModeSwitcher';
import GeneratorCard from '@/components/GeneratorCard';
import SilkRoadDrawer from '@/components/SilkRoadDrawer';

function Content() {
  const { state, actions } = useGame();
  useTicker(200, state.isHacking ? actions.tick : undefined);

  // reveal filtering with “must own previous” rule
  const revealed = GENERATORS.map((_, i) => i).filter(
    (i) => state.reveals[i] && (i === 0 || state.gens[i - 1].owned > 0)
  );

  const totalEPS = revealed.reduce((sum, i) => {
    const def = GENERATORS[i];
    const g = state.gens[i];
    return sum + epsFor(def, Math.max(1, g.owned), state);
  }, 0);

  return (
    <main className='mx-auto max-w-5xl px-4 py-6'>
      <header className='mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Hacking Idle</h1>
          <p className='text-white/70'>
            Start from nothing. Earn Cred, one hack at a time.
          </p>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <BuyModeSwitcher />
          <Button onClick={actions.manualHack}>Manual Hack (+1 Cred)</Button>
          <Button onClick={actions.togglePause}>
            {state.isHacking ? 'Pause' : 'Resume'}
          </Button>
          <Button variant='ghost' onClick={actions.resetGame}>
            Reset
          </Button>
          {state.silkUnlocked && (
            <Button
              className='bg-amber-500 hover:bg-amber-400 text-black'
              onClick={() => actions.setSilkOpen(true)}
            >
              Silk Road
            </Button>
          )}
        </div>
      </header>

      <section className='mb-4 grid grid-cols-2 gap-2 md:grid-cols-5'>
        <StatCard
          label='Cred'
          value={
            <span title={state.currencies.cred.toLocaleString()}>
              {formatCred(state.currencies.cred)}
            </span>
          }
          sub={`Total EPS: ${totalEPS.toFixed(2)}`}
        />
        <StatCard
          label='Crypto'
          value={formatCrypto(state.currencies.crypto)}
        />
        <StatCard label='Career' value={Math.floor(state.currencies.career)} />
        <StatCard label='Skill' value={Math.floor(state.currencies.skill)} />
        <StatCard label='Reputation' value={state.currencies.reputation} />
      </section>

      <div className='max-h-[66vh] overflow-y-auto pr-1 -mr-1 grid grid-cols-1 gap-3 md:grid-cols-2'>
        {revealed.map((i) => (
          <GeneratorCard key={i} index={i} />
        ))}
      </div>

      <section className='mt-6 space-y-2 text-sm text-white/60'>
        <p>
          Tip: New generators reveal when your peak Cred reaches half of their
          base cost, but you must purchase the previous generator first.
        </p>
        <p className='text-white/40'>
          Your progress saves locally in your browser.
        </p>
      </section>

      <SilkRoadDrawer />
    </main>
  );
}

export default function Page() {
  return (
    <GameProvider>
      <Content />
    </GameProvider>
  );
}
