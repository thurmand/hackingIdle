import { SaveState, GeneratorDef } from './types';
import {
  CRYPTO_BASE_REWARD,
  CRYPTO_DROP_CHANCE_BASE,
  UPG_EPS_FACTOR,
  UPG_TIME_FACTOR,
  UPG_CHANCE_FACTOR,
  UPG_PAYOUT_FACTOR,
  SILK_CRED_FACTOR,
  SILK_TIME_FACTOR,
  SILK_PAYOUT_FACTOR,
  SILK_CHANCE_FACTOR,
  SILK_COST_FACTOR,
  CRYPTO_EVENTS_PER_HOUR_BASE,
  GEN_UPGRADE_COST_MULT,
  GEN_UPGRADE_GROWTH,
} from './constants';

export function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}
export function addCryptoSafe(x: number, add: number) {
  return Math.round((x + add) * 1e8) / 1e8;
}

export function rewardFor(def: GeneratorDef, state: SaveState, i: number) {
  const up = state.upgrades[i];
  return (
    def.baseReward *
    Math.pow(UPG_EPS_FACTOR, up.eps) *
    Math.pow(SILK_CRED_FACTOR, state.silk.cred)
  );
}

export function durationMs(
  def: GeneratorDef,
  owned: number,
  state: SaveState,
  i: number
) {
  const up = state.upgrades[i];
  const divisor = Math.max(1, Math.floor(owned || 0));
  const base = def.baseDurationMs / divisor;
  return (
    base *
    Math.pow(UPG_TIME_FACTOR, up.time) *
    Math.pow(SILK_TIME_FACTOR, state.silk.time)
  );
}

export function epsFor(def: GeneratorDef, owned: number, state: SaveState) {
  // Using index-independent estimate (for previews) -> callers pass correct i for reward/duration if needed
  const i = Math.max(0, def.id - 1);
  const ms = durationMs(def, Math.max(1, owned), state, i);
  return rewardFor(def, state, i) / (ms / 1000);
}

/**
 * Time-scaled crypto chance per *completion*.
 * Uses a Poisson process with rate λ (events/sec), then converts to per-completion probability:
 *   p = 1 - exp(-λ * durationSec)
 * This keeps rarity constant even if the generator's cycle time shrinks with ownership.
 */
export function cryptoPerCompletionChance(
  i: number,
  state: SaveState,
  msPerCompletion: number
) {
  const lvl = state.upgrades[i];
  const lambdaPerSec =
    (CRYPTO_EVENTS_PER_HOUR_BASE / 3600) *
    Math.pow(UPG_CHANCE_FACTOR, lvl.cchance) *
    Math.pow(SILK_CHANCE_FACTOR, state.silk.cchance);

  const durationSec = Math.max(0, msPerCompletion / 1000);
  const p = 1 - Math.exp(-lambdaPerSec * durationSec);
  return Math.min(0.5, Math.max(0, p));
}

export function cryptoChanceFor(i: number, state: SaveState) {
  const up = state.upgrades[i];
  return (
    CRYPTO_DROP_CHANCE_BASE *
    Math.pow(UPG_CHANCE_FACTOR, up.cchance) *
    Math.pow(SILK_CHANCE_FACTOR, state.silk.cchance)
  );
}

export function cryptoRewardFor(i: number, state: SaveState) {
  const up = state.upgrades[i];
  return (
    CRYPTO_BASE_REWARD *
    Math.pow(2, i) *
    Math.pow(UPG_PAYOUT_FACTOR, up.cpayout) *
    Math.pow(SILK_PAYOUT_FACTOR, state.silk.cpayout)
  );
}

export function genCost(def: GeneratorDef, owned: number, state: SaveState) {
  const raw = def.baseCost * Math.pow(def.growth, Math.max(0, owned));
  const reduced = raw * Math.pow(SILK_COST_FACTOR, state.silk.cost);
  return Math.max(1, Math.ceil(reduced));
}

export function sumCost(
  def: GeneratorDef,
  owned: number,
  qty: number,
  state: SaveState
) {
  let total = 0;
  for (let k = 0; k < qty; k++) total += genCost(def, owned + k, state);
  return total;
}

export function maxAffordable(
  def: GeneratorDef,
  owned: number,
  cred: number,
  state: SaveState
) {
  let bought = 0,
    spent = 0;
  while (true) {
    const c = genCost(def, owned + bought, state);
    if (spent + c > cred) break;
    spent += c;
    bought++;
    if (bought > 100000) break;
  }
  return { bought, spent };
}

export type GenUpgradeKind = keyof SaveState['upgrades'][number]; // "time" | "eps" | "cchance" | "cpayout"

/** Per-generator upgrade cost (steep): ceil( baseCost*mult * growth^level * silkCostReduction ) */
export function genUpgradeCost(
  def: GeneratorDef,
  state: SaveState,
  i: number,
  kind: GenUpgradeKind,
  levelOverride?: number
) {
  const lvl = levelOverride ?? state.upgrades[i][kind];
  const base = def.baseCost * GEN_UPGRADE_COST_MULT[kind];
  const scaled = base * Math.pow(GEN_UPGRADE_GROWTH[kind], Math.max(0, lvl));
  const reduced = scaled * Math.pow(SILK_COST_FACTOR, state.silk.cost); // Silk Road "cost" also helps upgrades
  return Math.max(1, Math.ceil(reduced));
}

// Career gained per completion (slow). If that completion got crypto (a "successful attack"),
// award more career for that run.
export function careerGainForCompletion(
  def: GeneratorDef,
  wasSuccessful: boolean
): number {
  // baseReward/1000 normally; baseReward/100 on success
  return def.baseReward / (wasSuccessful ? 100 : 1000);
}

// Skill scales *logarithmically* from Career.
// 1000 career -> 1 skill, 10,000 -> 2, 100,000 -> 3, etc.
export function skillFromCareer(career: number): number {
  if (career < 1000) return 0;
  return Math.max(1, Math.floor(Math.log10(career) - 2)); // floor(log10(1000)) - 2 = 1
}
