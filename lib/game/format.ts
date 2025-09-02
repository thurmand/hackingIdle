const SUFFIXES: [number, string][] = [
  [1e30, 'no'],
  [1e27, 'oc'],
  [1e24, 'sp'],
  [1e21, 'sx'],
  [1e18, 'qi'],
  [1e15, 'qa'],
  [1e12, 't'],
  [1e9, 'b'],
  [1e6, 'm'],
  [1e3, 'k'],
];

export function formatCred(n: number): string {
  const abs = Math.abs(n);
  for (const [v, s] of SUFFIXES)
    if (abs >= v && v < 1e33)
      return (n / v).toFixed(2).replace(/\.00$/, '') + s;
  if (abs >= 1e33) return n.toExponential(2).replace('e+', 'e');
  return Math.round(n).toString();
}

export function formatTime(ms: number) {
  if (ms <= 1000) return '1s';
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatMSTime(ms: number): string {
  const seconds = ms / 1000;
  return seconds.toFixed(2) + 's';
}

// Add in lib/game/format.ts

// 0.00001000 -> "0.00001"; 0.00000000 -> "0"
export function formatCrypto(n: number, maxDp = 8): string {
  const s = n.toFixed(maxDp);
  return s.replace(/\.?0+$/, '');
}

// Keep small EPS readable (e.g., 0.07). Always show two decimals.
export function formatEPS(n: number): string {
  return n.toFixed(2);
}
