"use client";
import React from "react";
import { useGame } from "@/lib/game/state";
import { epsFor, durationMs } from "@/lib/game/math";
import { formatTime, formatCred, formatCrypto, formatEPS } from "@/lib/game/format";
import { GENERATORS } from "@/lib/game/constants";
import GeneratorUpgrades from "@/components/GeneratorUpgrades";

export default function GeneratorCard({ index }: { index: number }) {
  const { state, actions, progressOf, buyPreview } = useGame();
  const [showUpgrades, setShowUpgrades] = React.useState(false);
  const [showStats, setShowStats] = React.useState(false);

  const { def, g, ms, pct, solid, rewardDisplay, cryptoChancePct, cryptoPayout, cryptoTotal } = progressOf(index);
  const epsCurrent = epsFor(def, Math.max(1, g.owned), state);

  // Total EPS for share calculation
  const totalEPS =
    state.gens.reduce((sum, gg, i) => sum + epsFor(GENERATORS[i], Math.max(1, gg.owned), state), 0) || 0;
  const share = totalEPS > 0 ? (epsCurrent / totalEPS) * 100 : 0;

  const preview = buyPreview(index);
  const nextPriceText =
    preview.qty > 0 ? `${formatCred(Math.round(preview.totalCost))} Cred` : `${formatCred(Math.round(preview.nextCost))} Cred`;

  const gold = state.flash[index];

  // Whether to show Progress / Time rows (hide when full / 1s)
  const showProgRow = !(solid || pct >= 1);
  const showTimeRow = !(ms <= 1000);

  // FRONT (clean, compact)
  const Front = (
    <section className={`rounded-lg border p-3 ${gold ? "border-yellow-400 bg-yellow-500/10" : "border-white/10 bg-[#0e1525]"}`}>
      {/* Header */}
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-[14px] font-semibold leading-tight">{def.name}</h2>
          <p className="mt-0.5 text-[11px] text-white/70">{def.description}</p>
        </div>
        <div className="shrink-0 rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] text-white/80">
          Owned: <span className="font-semibold text-white">{g.owned}</span>
        </div>
      </div>

      {/* Progress bar (hidden when full/solid) */}
      {!solid && pct < 1 && (
        <div className={`mt-1.5 relative h-2 w-full overflow-hidden rounded bg-black/40 border ${gold ? "border-yellow-400" : "border-white/10"}`}>
          <div
            className={`h-full ${gold ? "bg-yellow-400" : index % 2 ? "bg-fuchsia-500" : "bg-emerald-500"}`}
            style={{ width: `${pct * 100}%` }}
          />
        </div>
      )}

      {/* Minimal metrics (no EPS/chance/payout here) */}
      <div className="mt-1.5 grid grid-cols-2 gap-1 text-[11px] text-white/85 md:grid-cols-4">
        {showProgRow && <span>Progress: {(pct * 100).toFixed(1)}%</span>}
        {showTimeRow && <span>Time: {formatTime(ms)}</span>}
        <span>Reward: {formatCred(Math.round(rewardDisplay))}</span>
        <span className="col-span-2 md:col-span-2">Crypto: {formatCrypto(parseFloat(cryptoTotal))}</span>
        <span className="col-span-2 md:col-span-4 text-white/70">EPS Share: {share.toFixed(1)}%</span>
      </div>

      {/* Actions */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => actions.buyGenQty(index)}
          className={`inline-flex items-center justify-center rounded-md px-2.5 py-1.5 text-[12px] font-medium shadow-lg select-none hover:cursor-pointer ${
            preview.canAffordAtLeastOne ? "bg-emerald-500 hover:bg-emerald-600 text-white" : "bg-red-500 hover:bg-red-600 text-white"
          }`}
          title={preview.canAffordAtLeastOne ? "Buy with current global buy mode" : "Not enough Cred"}
        >
          {g.owned > 0 ? "Buy " : "Unlock "}
          <span className="font-semibold">{def.name}</span>
          <span className="mx-1">×{Math.max(1, preview.qty || 0)}</span>
          <span className="opacity-90">({nextPriceText})</span>
        </button>

        <button
          type="button"
          onClick={() => setShowUpgrades(true)}
          className="inline-flex items-center justify-center rounded-md bg-white/10 px-2.5 py-1.5 text-[12px] font-medium text-white hover:bg-white/20 select-none hover:cursor-pointer"
          title="View generator upgrades"
        >
          Upgrades
        </button>

        <button
          type="button"
          onClick={() => setShowStats(true)}
          className="inline-flex items-center justify-center rounded-md bg-white/10 px-2.5 py-1.5 text-[12px] font-medium text-white hover:bg-white/20 select-none hover:cursor-pointer"
          title="Show detailed stats"
        >
          Stats
        </button>
      </div>

      {/* Upgrades Panel */}
      {showUpgrades && (
        <div className="mt-2">
          <GeneratorUpgrades index={index} onClose={() => setShowUpgrades(false)} />
        </div>
      )}
    </section>
  );

  // BACK (stats view — shows EPS, chance, payout, etc.)
  const StatsBack = (
    <section className="rounded-lg border border-white/10 bg-[#0b1220] p-3">
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-[13px] font-semibold">Stats — {def.name}</h3>
        <button
          type="button"
          onClick={() => setShowStats(false)}
          className="rounded-md bg-red-500 px-2 py-1 text-[11px] font-semibold text-white hover:bg-red-600"
          aria-label="Close stats"
        >
          ✕
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5 text-[11px] text-white/85 md:grid-cols-3">
        <StatRow k="Current EPS" v={formatEPS(epsCurrent)} />
        <StatRow k="% of Total EPS" v={`${share.toFixed(2)}%`} />
        <StatRow k="Cycle Time" v={formatTime(ms)} />
        <StatRow k="Reward / Cycle" v={formatCred(Math.round(rewardDisplay)) + " Cred"} />
        <StatRow k="Crypto Chance / Cycle" v={`${parseFloat(cryptoChancePct).toFixed(3)}%`} />
        <StatRow k="Crypto Payout" v={`${formatCrypto(parseFloat(cryptoPayout))}`} />
        <StatRow k="Crypto Earned (total)" v={formatCrypto(parseFloat(cryptoTotal))} />
        <StatRow k="Next Price (1x)" v={`${formatCred(Math.round(preview.nextCost))} Cred`} />
      </div>
    </section>
  );

  return showStats ? StatsBack : Front;
}

function StatRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded bg-white/5 px-2 py-1">
      <span className="text-white/60">{k}</span>
      <span className="font-medium tabular-nums">{v}</span>
    </div>
  );
}
