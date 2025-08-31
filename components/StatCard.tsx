import React from "react";

export default function StatCard({
  label,
  value,
  sub,
}: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0e1525] p-3 shadow-sm">
      <div className="text-[11px] uppercase tracking-wide text-white/60">{label}</div>
      <div className="mt-1 text-xl font-semibold leading-tight tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-white/60">{sub}</div>}
    </div>
  );
}
