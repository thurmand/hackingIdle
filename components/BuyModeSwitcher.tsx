"use client";
import React from "react";
import { useGame } from "@/lib/game/state";
export default function BuyModeSwitcher() {
  const { state, actions } = useGame();
  const modes = [1, 5, 10, "max"] as const;
  return (
    <div className="flex items-center gap-1 text-xs">
      <span className="text-white/70">Buy:</span>
      {modes.map((m) => (
        <button
          key={String(m)}
          type="button"
          onClick={() => actions.setBuyMode(m)}
          className={`rounded px-2 py-1 ${state.buyMode === m ? "bg-white/20" : "bg-white/10 hover:bg-white/20"}`}
        >
          {typeof m === "number" ? `${m}x` : "Max"}
        </button>
      ))}
    </div>
  );
}
