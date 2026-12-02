"use client";
import React, { useState } from "react";

export interface MonthlyMetric {
  month: string;
  revenue: number;
  expenses: number;
}

export function RevenueAreaChart({ accent, data }: { accent: string; data: MonthlyMetric[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(data.length - 1);
  const W = 760, H = 220, padL = 48, padR = 16, padT = 18, padB = 28;
  const maxRaw = Math.max(10000, ...data.flatMap((d) => [d.revenue, d.expenses]));
  const maxVal = Math.ceil(maxRaw / 10000) * 10000;

  const xOf = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, data.length - 1);
  const yOf = (v: number) => H - padB - (v / maxVal) * (H - padT - padB);

  const smoothPath = (vals: number[]) => {
    if (!vals.length) return "";
    const pts = vals.map((v, i) => [xOf(i), yOf(v)]);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const cx = (x0 + x1) / 2;
      d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
    }
    return d;
  };

  const revVals = data.map((d) => d.revenue);
  const expVals = data.map((d) => d.expenses);
  const revLine = smoothPath(revVals);
  const revArea = revLine ? `${revLine} L ${xOf(data.length - 1)} ${H - padB} L ${xOf(0)} ${H - padB} Z` : "";
  const expLine = smoothPath(expVals);
  const expArea = expLine ? `${expLine} L ${xOf(data.length - 1)} ${H - padB} L ${xOf(0)} ${H - padB} Z` : "";

  const active = hoverIdx !== null && data[hoverIdx] ? data[hoverIdx] : null;

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-extrabold text-sm md:text-base">Live Revenue vs Expenses (Supabase Ledger)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {active
              ? `${active.month} — Paid Revenue: PKR ${active.revenue.toLocaleString()} • Expenses: PKR ${active.expenses.toLocaleString()}`
              : "Hover any month to inspect live totals"}
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: accent }} /> Revenue</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#C59B27]" /> Expenses</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56 overflow-visible">
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity="0.42" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C59B27" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#C59B27" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const v = Math.round(maxVal * f);
          return (
            <g key={f}>
              <line x1={padL} x2={W - padR} y1={yOf(v)} y2={yOf(v)} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 4" />
              <text x={padL - 8} y={yOf(v) + 4} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.55">
                {v >= 1000 ? `${Math.round(v / 1000)}K` : v}
              </text>
            </g>
          );
        })}

        {expArea && <path d={expArea} fill="url(#expGrad)" />}
        {expLine && <path d={expLine} fill="none" stroke="#C59B27" strokeWidth="2.4" />}
        {revArea && <path d={revArea} fill="url(#revGrad)" />}
        {revLine && <path d={revLine} fill="none" stroke={accent} strokeWidth="2.8" />}

        {data.map((d, i) => (
          <g key={d.month} className="cursor-pointer" onMouseEnter={() => setHoverIdx(i)}>
            <rect x={xOf(i) - 24} y={padT} width={48} height={H - padT - padB} fill="transparent" />
            <circle cx={xOf(i)} cy={yOf(d.revenue)} r={hoverIdx === i ? 5.5 : 3} fill={accent} stroke="#fff" strokeWidth="1.5" />
            <circle cx={xOf(i)} cy={yOf(d.expenses)} r={hoverIdx === i ? 4.5 : 2.5} fill="#C59B27" stroke="#fff" strokeWidth="1.5" />
            <text x={xOf(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fontWeight={hoverIdx === i ? "700" : "500"} fill="currentColor" opacity={hoverIdx === i ? "1" : "0.6"}>{d.month}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
