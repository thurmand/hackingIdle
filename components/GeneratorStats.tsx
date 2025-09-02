import {
  formatCred,
  formatCrypto,
  formatEPS,
  formatMSTime,
} from '@/lib/game/format';

type GeneratorStatsProps = {
  epsCurrent: number;
  share: number;
  ms: number;
  rewardDisplay: number;
  cryptoChancePct: string;
  cryptoPayout: string;
  cryptoTotal: string;
  nextCost: number;
};

export default function GeneratorStats({
  epsCurrent,
  share,
  ms,
  rewardDisplay,
  cryptoChancePct,
  cryptoPayout,
  cryptoTotal,
  nextCost,
}: GeneratorStatsProps) {
  return (
    <div className='grid grid-cols-2 gap-1.5 text-[11px] text-white/85 md:grid-cols-3'>
      <StatRow k='Current EPS' v={formatEPS(epsCurrent)} />
      <StatRow k='% of Total EPS' v={`${share.toFixed(2)}%`} />
      <StatRow k='Cycle Time' v={formatMSTime(ms)} />
      <StatRow
        k='Reward / Cycle'
        v={formatCred(Math.round(rewardDisplay)) + ' Cred'}
      />
      <StatRow
        k='Crypto Chance / Cycle'
        v={`${parseFloat(cryptoChancePct).toFixed(3)}%`}
      />
      <StatRow
        k='Crypto Payout'
        v={`${formatCrypto(parseFloat(cryptoPayout))}`}
      />
      <StatRow
        k='Crypto Earned (total)'
        v={formatCrypto(parseFloat(cryptoTotal))}
      />
      <StatRow
        k='Next Price (1x)'
        v={`${formatCred(Math.round(nextCost))} Cred`}
      />
    </div>
  );
}

function StatRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className='flex items-center justify-between rounded bg-white/5 px-2 py-1'>
      <span className='text-white/60'>{k}</span>
      <span className='font-medium tabular-nums'>{v}</span>
    </div>
  );
}
