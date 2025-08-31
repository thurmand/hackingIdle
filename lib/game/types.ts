export type BuyMode = 1 | 5 | 10 | "max";

export type Currencies = {
  cred: number;      // integer
  crypto: number;    // 8 dp
  career: number;
  skill: number;
  reputation: number;
};

export type GeneratorRuntime = {
  owned: number;
  startedAt: number | null;
  accumulatedMs: number;
  cryptoEarned: number;
};

export type GenUpgradeLevels = { time: number; eps: number; cchance: number; cpayout: number };

export type SilkLevels = { cost: number; time: number; cred: number; cchance: number; cpayout: number };

export type GeneratorDef = {
  id: number;
  name: string;
  description: string;
  baseDurationMs: number;
  baseReward: number;
  baseCost: number;
  growth: number;
  activeWhenOwnedZero: boolean;
};

export type SaveState = {
  currencies: Currencies;
  isHacking: boolean;
  gens: GeneratorRuntime[];
  upgrades: GenUpgradeLevels[];
  reveals: boolean[];
  maxCredEver: number;
  silk: SilkLevels;
  silkUnlocked: boolean;
  silkOpen: boolean;
  buyMode: BuyMode;
  flash: boolean[];
};
