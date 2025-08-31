"use client";
import React from "react";
import { useGame } from "@/lib/game/state";

export default function SilkRoadDrawer() {
  const { state, actions, silkLines, silkCostFor } = useGame();
  if (!state.silkUnlocked || !state.silkOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50" onClick={() => actions.setSilkOpen(false)} />
      <aside className="fixed right-0 top-0 z-50 h-full w-[360px] max-w-[85vw] overflow-y-auto border-l border-white/10 bg-slate-900/95 p-4 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Silk Road</h2>
          <button className="rounded-md bg-red-500 px-2 py-1 text-sm font-semibold text-white hover:bg-red-600" onClick={() => actions.setSilkOpen(false)} aria-label="Close Silk Road">✕</button>
        </div>
        <p className="mb-3 text-sm text-white/70">Spend <span className="font-semibold">Crypto</span> on powerful global upgrades. Costs rise very quickly.</p>
        <div className="space-y-2">
          {silkLines.map(({ key, label, hint }) => {
            const lvl = state.silk[key];
            const cost = silkCostFor(lvl);
            const can = state.currencies.crypto >= cost;
            return (
              <div key={key} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="flex min-w-0 flex-col">
                  <span className="font-medium">{label}</span>
                  <span className="text-white/70">Level {lvl} • {hint}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="whitespace-nowrap">{cost.toFixed(8)} Crypto</span>
                  <button
                    type="button"
                    className={`rounded-md px-2 py-1 text-xs font-medium ${can ? "bg-amber-400 text-black hover:bg-amber-300" : "bg-slate-700 text-white"}`}
                    disabled={!can}
                    onClick={() => actions.buySilk(key)}
                  >Buy</button>
                </div>
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}
