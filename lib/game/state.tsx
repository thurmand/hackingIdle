"use client";
import React from "react";
import { BuyMode, SaveState, GeneratorRuntime, SilkLevels } from "./types";
import {
  GENERATORS,
  STORAGE_KEY,
  SILK_BASE_COST,
  SILK_GROWTH,
  SILK_CHANCE_FACTOR,
  SILK_COST_FACTOR,
  SILK_CRED_FACTOR,
  SILK_PAYOUT_FACTOR,
  SILK_TIME_FACTOR,
} from "./constants";
import {
  cryptoPerCompletionChance,
  addCryptoSafe,
  clamp01,
  cryptoRewardFor,
  durationMs,
  epsFor,
  genCost,
  maxAffordable,
  rewardFor,
  sumCost,
  // upgrades/career helpers
  genUpgradeCost,
  careerGainForCompletion,
  skillFromCareer,
} from "./math";

const defaultState: SaveState = {
  currencies: { cred: 0, crypto: 0, career: 0, skill: 0, reputation: 0 },
  isHacking: true,
  gens: GENERATORS.map(() => ({ owned: 0, startedAt: null, accumulatedMs: 0, cryptoEarned: 0 })),
  upgrades: GENERATORS.map(() => ({ time: 0, eps: 0, cchance: 0, cpayout: 0 })),
  reveals: GENERATORS.map((_, i) => i === 0),
  maxCredEver: 0,
  silk: { cost: 0, time: 0, cred: 0, cchance: 0, cpayout: 0 },
  silkUnlocked: false,
  silkOpen: false,
  buyMode: 1,
  flash: GENERATORS.map(() => false),
};

function load(): SaveState {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const s: SaveState = { ...defaultState, ...parsed };
    s.currencies.cred = Math.round(s.currencies.cred || 0);
    s.gens = GENERATORS.map((_, i) => s.gens[i] ?? { owned: 0, startedAt: null, accumulatedMs: 0, cryptoEarned: 0 });
    s.upgrades = GENERATORS.map((_, i) => s.upgrades[i] ?? { time: 0, eps: 0, cchance: 0, cpayout: 0 });
    s.reveals = GENERATORS.map((_, i) => (s.reveals && typeof s.reveals[i] === "boolean" ? s.reveals[i] : i === 0));
    s.flash = GENERATORS.map((_, i) => s.flash?.[i] ?? false);
    return s;
  } catch {
    return { ...defaultState };
  }
}
function save(s: SaveState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {}
}

function applyRevealThresholds(prev: SaveState): SaveState {
  const next = { ...prev, reveals: [...prev.reveals] };
  for (let i = 0; i < GENERATORS.length; i++) {
    if (i === 0) {
      next.reveals[i] = true;
      continue;
    }
    const threshold = 0.5 * GENERATORS[i].baseCost;
    const prevOwned = prev.gens[i - 1]?.owned ?? 0;
    if (!next.reveals[i] && prevOwned > 0 && prev.maxCredEver >= threshold) next.reveals[i] = true;
  }
  return next;
}

/** Compute the absolute career required for the *next* skill point. */
function nextSkillThresholdFromCareer(career: number): number {
  if (career < 1000) return 1000; // first point at 1,000
  const currentSkill = skillFromCareer(career); // 1 @ 1e3, 2 @ 1e4, 3 @ 1e5, ...
  // Next threshold is one order of magnitude higher
  // skill=1 -> 10^4, skill=2 -> 10^5, etc.
  const exp = Math.max(3, currentSkill + 3);
  return Math.pow(10, exp);
}

type Ctx = {
  state: SaveState;
  actions: {
    togglePause(): void;
    manualHack(): void;
    resetGame(): void;
    setBuyMode(m: BuyMode): void;
    buyGenQty(i: number): void;
    tick(): void;
    setSilkOpen(open: boolean): void;
    buySilk(k: keyof SilkLevels): void;
    buyGenUpgrade(i: number, kind: "time" | "eps" | "cchance" | "cpayout"): void;
  };
  // helpers for components
  progressOf(i: number): {
    def: (typeof GENERATORS)[number];
    g: GeneratorRuntime;
    ms: number;
    pct: number;
    solid: boolean;
    cryptoChancePct: string;
    cryptoPayout: string;
    cryptoTotal: string;
    rewardDisplay: number;
  };
  buyPreview(i: number): { qty: number; totalCost: number; nextCost: number; canAffordAtLeastOne: boolean };
  silkLines: { key: keyof SilkLevels; label: string; hint: string }[];
  silkCostFor(level: number): number;

  /** New: career-based skill progression helpers */
  nextSkillAt: number;         // absolute career needed for next skill point
  nextSkillRemaining: number;  // how much more career till next point (floored to whole)
};

const GameContext = React.createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<SaveState | null>(null);
  React.useEffect(() => setState(load()), []);
  React.useEffect(() => {
    if (state) save(state);
  }, [state]);

  const setSilkOpen = (open: boolean) => setState((p) => (p ? { ...p, silkOpen: open } : p));
  const setBuyMode = (m: BuyMode) => setState((p) => (p ? { ...p, buyMode: m } : p));

  const togglePause = () =>
    setState((prev) => {
      if (!prev) return prev;
      if (prev.isHacking) {
        const nextG = prev.gens.map((g, i) => {
          const d = GENERATORS[i];
          const a = d.activeWhenOwnedZero || g.owned > 0;
          if (!a || g.startedAt == null) return g;
          const el = Date.now() - g.startedAt;
          return { ...g, startedAt: null, accumulatedMs: g.accumulatedMs + el };
        });
        return { ...prev, isHacking: false, gens: nextG };
      }
      const nextG = prev.gens.map((g, i) => {
        const d = GENERATORS[i];
        const a = d.activeWhenOwnedZero || g.owned > 0;
        return a ? { ...g, startedAt: Date.now() } : g;
      });
      return { ...prev, isHacking: true, gens: nextG };
    });

  const resetGame = () => {
    if (!confirm("Reset all progress?")) return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    const fresh = { ...defaultState };
    fresh.gens = fresh.gens.map((g, i) => ({ ...g, startedAt: GENERATORS[i].activeWhenOwnedZero ? Date.now() : null }));
    setState(fresh);
  };

  const manualHack = () =>
    setState((p) => {
      if (!p) return p;
      const cred = p.currencies.cred + 1;
      return applyRevealThresholds({
        ...p,
        currencies: { ...p.currencies, cred },
        maxCredEver: Math.max(p.maxCredEver, cred),
      });
    });

  // Buy helpers
  const buyPreview = (i: number) => {
    const s = state!;
    const def = GENERATORS[i],
      g = s.gens[i];
    const cred = s.currencies.cred;
    const nextCost = genCost(def, g.owned, s);
    let qty = 0,
      totalCost = 0;
    if (s.buyMode === "max") {
      const res = maxAffordable(def, g.owned, cred, s);
      qty = res.bought;
      totalCost = res.spent;
    } else {
      totalCost = sumCost(def, g.owned, s.buyMode, s);
      if (totalCost > cred) {
        const res = maxAffordable(def, g.owned, cred, s);
        qty = Math.min(res.bought, s.buyMode);
        totalCost = sumCost(def, g.owned, qty, s);
      } else {
        qty = s.buyMode as number;
      }
    }
    return { qty, totalCost, nextCost, canAffordAtLeastOne: cred >= nextCost };
  };

  const buyGenQty = (i: number) =>
    setState((prev) => {
      if (!prev) return prev;
      const def = GENERATORS[i];
      const g = prev.gens[i];
      const cred = prev.currencies.cred;
      let target = prev.buyMode === "max" ? Infinity : prev.buyMode,
        qty = 0,
        spent = 0;
      if (prev.buyMode === "max") {
        const r = maxAffordable(def, g.owned, cred, prev);
        qty = r.bought;
        spent = r.spent;
      } else {
        const cost = sumCost(def, g.owned, target as number, prev);
        if (cost > cred) {
          const r = maxAffordable(def, g.owned, cred, prev);
          qty = Math.min(r.bought, target as number);
          spent = sumCost(def, g.owned, qty, prev);
        } else {
          qty = target as number;
          spent = cost;
        }
      }
      if (qty <= 0) return prev;

      const newOwned = g.owned + qty;
      const oldMs = durationMs(def, g.owned, prev, i);
      const newMs = durationMs(def, newOwned, prev, i);
      const elapsed = (typeof g.startedAt === "number" ? Date.now() - g.startedAt : 0) + (g.accumulatedMs || 0);
      const frac = clamp01(elapsed / oldMs);
      const nextG = { ...g, owned: newOwned, startedAt: Date.now(), accumulatedMs: Math.min(newMs, frac * newMs) };
      const nextGens = prev.gens.slice();
      nextGens[i] = nextG;
      const newCred = Math.max(0, prev.currencies.cred - Math.round(spent));

      return applyRevealThresholds({ ...prev, currencies: { ...prev.currencies, cred: newCred }, gens: nextGens });
    });

  // Tick
  const tick = () =>
    setState((prev) => {
      if (!prev || !prev.isHacking) return prev;

      const flashed: number[] = [];
      let credDeltaRaw = 0,
        cryptoDelta = 0,
        careerDelta = 0;

      const nextGens = prev.gens.map((g, i) => {
        const def = GENERATORS[i];
        const active = def.activeWhenOwnedZero || g.owned > 0;
        if (!active || typeof g.startedAt !== "number") return g;

        const ms = durationMs(def, g.owned, prev, i);
        const elapsed = Date.now() - g.startedAt + (g.accumulatedMs || 0);
        if (elapsed < ms) return g;

        const completed = Math.floor(elapsed / ms);
        const carry = elapsed % ms;

        // Cred payout
        credDeltaRaw += completed * rewardFor(def, prev, i);

        // Crypto + Career payout per completion
        let genCryptoGain = 0;
        let genCareerGain = 0;
        const p = cryptoPerCompletionChance(i, prev, ms);

        for (let k = 0; k < completed; k++) {
          const success = Math.random() < p;

          // crypto on success
          if (success) {
            const gain = cryptoRewardFor(i, prev);
            genCryptoGain += gain;
            cryptoDelta += gain;
          }

          // career every completion (bigger on success)
          genCareerGain += careerGainForCompletion(def, success);
        }

        // flash gold ONLY when crypto was actually earned
        if (genCryptoGain > 0 && !flashed.includes(i)) flashed.push(i);

        // accumulate career
        careerDelta += genCareerGain;

        return {
          ...g,
          accumulatedMs: carry,
          startedAt: Date.now(),
          cryptoEarned: addCryptoSafe(g.cryptoEarned, genCryptoGain),
        };
      });

      if (credDeltaRaw === 0 && cryptoDelta === 0 && careerDelta === 0) return prev;

      const newCred = prev.currencies.cred + Math.round(credDeltaRaw);
      const newCrypto = cryptoDelta ? addCryptoSafe(prev.currencies.crypto, cryptoDelta) : prev.currencies.crypto;
      const newCareer = (prev.currencies.career || 0) + careerDelta;
      const newSkill = skillFromCareer(newCareer);
      const silkUnlocked = prev.silkUnlocked || newCrypto >= 0.0001;

      const newFlash = prev.flash.slice();
      // only mark those that actually flashed
      flashed.forEach((i) => (newFlash[i] = true));
      if (flashed.length > 0) {
        setTimeout(() => {
          setState((p) => {
            if (!p) return p;
            const f = p.flash.slice();
            flashed.forEach((i) => (f[i] = false));
            return { ...p, flash: f };
          });
        }, 2000);
      }

      return applyRevealThresholds({
        ...prev,
        currencies: {
          ...prev.currencies,
          cred: newCred,
          crypto: newCrypto,
          career: newCareer,
          skill: newSkill,
        },
        gens: nextGens,
        maxCredEver: Math.max(prev.maxCredEver, newCred),
        silkUnlocked,
        flash: newFlash,
      });
    });

  const silkLines = [
    { key: "cost", label: "Base Cost Reduction", hint: `×${SILK_COST_FACTOR} per level` },
    { key: "time", label: "Global Time Reduction", hint: `×${SILK_TIME_FACTOR} per level` },
    { key: "cred", label: "Global Cred Reward", hint: `×${SILK_CRED_FACTOR} per level` },
    { key: "cchance", label: "Global Crypto Chance", hint: `×${SILK_CHANCE_FACTOR} per level` },
    { key: "cpayout", label: "Global Crypto Payout", hint: `×${SILK_PAYOUT_FACTOR} per level` },
  ] as const;

  const silkCostFor = (level: number) => Math.round(SILK_BASE_COST * Math.pow(SILK_GROWTH, Math.max(0, level)) * 1e8) / 1e8;

  const buySilk = (kind: keyof SilkLevels) =>
    setState((prev) => {
      if (!prev) return prev;
      const level = prev.silk[kind];
      const cost = silkCostFor(level);
      if (prev.currencies.crypto < cost) return prev;
      const nextSilk = { ...prev.silk, [kind]: level + 1 } as SilkLevels;
      return {
        ...prev,
        currencies: { ...prev.currencies, crypto: addCryptoSafe(prev.currencies.crypto - cost, 0) },
        silk: nextSilk,
      };
    });

  const progressOf = (i: number) => {
    const def = GENERATORS[i];
    const g = (state ?? defaultState).gens[i];
    const active = def.activeWhenOwnedZero || g.owned > 0;
    const ms = durationMs(def, g.owned, state ?? defaultState, i);
    const solid = ms <= 1000;
    const elapsed =
      active && typeof g.startedAt === "number" && (state ?? defaultState).isHacking
        ? Date.now() - g.startedAt + (g.accumulatedMs || 0)
        : 0;
    const pct = solid ? 1 : Math.max(0, Math.min(1, elapsed / ms));
    const rewardDisplay = rewardFor(def, state ?? defaultState, i);
    const cryptoChancePct = (cryptoPerCompletionChance(i, state ?? defaultState, ms) * 100).toFixed(3) + "%";
    const cryptoPayout = cryptoRewardFor(i, state ?? defaultState).toFixed(8);
    const cryptoTotal = (g.cryptoEarned || 0).toFixed(8);
    return { def, g, ms, pct, solid, rewardDisplay, cryptoChancePct, cryptoPayout, cryptoTotal };
  };

  const buyGenUpgrade = (i: number, kind: "time" | "eps" | "cchance" | "cpayout") =>
    setState((prev) => {
      if (!prev) return prev;
      const def = GENERATORS[i];
      const cost = genUpgradeCost(def, prev, i, kind);
      if (prev.currencies.cred < cost) return prev;

      const up = { ...prev.upgrades[i], [kind]: prev.upgrades[i][kind] + 1 };
      const upgrades = prev.upgrades.slice();
      upgrades[i] = up;

      return {
        ...prev,
        currencies: { ...prev.currencies, cred: prev.currencies.cred - cost },
        upgrades,
      };
    });

  // ---- compute next skill thresholds for UI ----
  const careerNow = (state ?? defaultState).currencies.career || 0;
  const nextSkillAt = nextSkillThresholdFromCareer(careerNow);
  const nextSkillRemaining = Math.max(0, Math.floor(nextSkillAt - careerNow));

  const ctx: Ctx = {
    state: state ?? defaultState,
    actions: { togglePause, manualHack, resetGame, setBuyMode, buyGenQty, tick, setSilkOpen, buySilk, buyGenUpgrade },
    progressOf,
    buyPreview,
    silkLines: silkLines as any,
    silkCostFor,
    nextSkillAt,
    nextSkillRemaining,
  };

  return (
    <GameContext.Provider value={ctx}>
      {state ? children : <div className="p-10">Loading…</div>}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = React.useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
