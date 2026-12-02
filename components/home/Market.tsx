"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COINS, fmtPrice, useChart, useMarkets, type Range } from "@/lib/market";

/* ------------------------------------------------------------ Ticker -- */
export function TokenTicker({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const { coins, live } = useMarkets();
  return (
    <div className="relative border-b border-line bg-bg/60 backdrop-blur-md">
      <div className="mx-auto max-w-[1480px] flex items-center h-11">
        <div className="shrink-0 flex items-center gap-2 pl-4 sm:pl-6 pr-4 h-full border-r border-line text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          <span className={`w-1.5 h-1.5 rounded-full ${live ? "bg-mint live-dot" : "bg-dim"}`} />
          {live ? "Live" : "Sample"}
        </div>
        <div className="flex-1 min-w-0 overflow-x-auto no-scrollbar [mask-image:linear-gradient(90deg,#000_92%,transparent)]">
          <div className="flex items-center whitespace-nowrap h-11" role="list" aria-label="Token prices">
            {coins.map((c) => {
              const on = c.id === selected;
              return (
                <button
                  key={c.id}
                  role="listitem"
                  onClick={() => onSelect(c.id)}
                  aria-pressed={on}
                  title={`Show ${c.name} on the chart`}
                  className={`group relative flex items-center gap-2.5 px-4 h-11 text-[13px] transition-colors ${on ? "text-fg" : "text-muted hover:text-fg"}`}
                >
                  <span className={`font-semibold tracking-wide ${on ? "text-brand-2" : ""}`}>{c.symbol}</span>
                  <span className="num">{fmtPrice(c.price)}</span>
                  <span className={`num text-[12px] ${c.change24h >= 0 ? "text-mint" : "text-rose"}`}>
                    {c.change24h >= 0 ? "▲" : "▼"} {Math.abs(c.change24h).toFixed(2)}%
                  </span>
                  <MiniLine data={c.spark} up={c.change24h >= 0} />
                  {on && <span className="absolute left-3 right-3 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-2 to-transparent" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniLine({ data, up }: { data: number[]; up: boolean }) {
  const d = useMemo(() => {
    const step = Math.max(1, Math.floor(data.length / 40));
    const pts = data.filter((_, i) => i % step === 0);
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    return pts.map((v, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * 44).toFixed(1)} ${(14 - ((v - min) / (max - min || 1)) * 12).toFixed(1)}`).join("");
  }, [data]);
  return (
    <svg viewBox="0 0 44 16" className="w-11 h-4 hidden sm:block" aria-hidden>
      <path d={d} fill="none" stroke={up ? "var(--mint)" : "var(--rose)"} strokeWidth="1.2" strokeLinejoin="round" opacity=".85" />
    </svg>
  );
}

/* ------------------------------------------------------------- Chart -- */
const RANGES: { k: Range; label: string }[] = [
  { k: "1", label: "24H" },
  { k: "7", label: "7D" },
  { k: "30", label: "30D" },
  { k: "90", label: "90D" },
];

export function PriceChart({ coinId }: { coinId: string }) {
  const [range, setRange] = useState<Range>("30");
  const { points, live, loading } = useChart(coinId, range);
  const coin = COINS.find((c) => c.id === coinId)!;
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const H = 150;
  const PADR = 58;
  const PADB = 22;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => {
    if (!w || points.length < 2) return null;
    const step = Math.max(1, Math.floor(points.length / 220));
    const pts = points.filter((_, i) => i % step === 0 || i === points.length - 1);
    const ys = pts.map((p) => p[1]);
    let min = Math.min(...ys);
    let max = Math.max(...ys);
    const padY = (max - min || max * 0.01) * 0.12;
    min -= padY;
    max += padY;
    const t0 = pts[0][0];
    const t1 = pts[pts.length - 1][0];
    const iw = w - PADR;
    const ih = H - PADB;
    const X = (t: number) => ((t - t0) / (t1 - t0 || 1)) * iw;
    const Y = (v: number) => 6 + (1 - (v - min) / (max - min || 1)) * (ih - 10);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join("");
    const area = `${line} L${X(t1).toFixed(1)} ${ih} L0 ${ih} Z`;
    const ticksY = [0, 1, 2, 3].map((k) => min + ((max - min) * (k + 0.5)) / 4);
    const ticksX = [0.08, 0.36, 0.64, 0.92].map((f) => t0 + (t1 - t0) * f);
    return { pts, X, Y, line, area, ticksY, ticksX, iw, ih };
  }, [points, w]);

  const first = points[0]?.[1] ?? 0;
  const last = points[points.length - 1]?.[1] ?? 0;
  const shown = hover != null && geo ? geo.pts[hover] : null;
  const chg = first ? ((last - first) / first) * 100 : 0;
  const fmtT = (t: number) =>
    range === "1"
      ? new Date(t).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      : new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <div className="relative rounded-2xl border border-line bg-card/55 backdrop-blur-md p-4 sm:p-5 shadow-[var(--shadow)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-muted">
            <span className="font-semibold text-fg tracking-wide">{coin.symbol}/USD</span>
            <span>{coin.name}</span>
            <span className={`inline-flex items-center gap-1 rounded-full px-2 h-5 text-[10px] font-semibold uppercase tracking-wider ${live ? "bg-mint/12 text-mint" : "bg-card-2 text-dim"}`}>
              {live ? "Live · CoinGecko" : loading ? "Loading" : "Sample data"}
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="num text-[26px] font-semibold tracking-tight">{fmtPrice(shown ? shown[1] : last)}</span>
            {shown ? (
              <span className="num text-[12px] text-muted">{new Date(shown[0]).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
            ) : (
              <span className={`num text-[13px] ${chg >= 0 ? "text-mint" : "text-rose"}`}>
                {chg >= 0 ? "+" : ""}
                {chg.toFixed(2)}% · {RANGES.find((r) => r.k === range)!.label}
              </span>
            )}
          </div>
        </div>
        <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Chart range">
          {RANGES.map((r) => (
            <button key={r.k} onClick={() => setRange(r.k)} aria-pressed={range === r.k} className={`px-2.5 h-7 rounded-full text-[11px] font-semibold num ${range === r.k ? "bg-brand text-brand-ink" : "text-muted hover:text-fg"}`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div ref={box} className="relative mt-3 select-none" style={{ height: H }}>
        {geo && (
          <svg
            width={w}
            height={H}
            className={`block transition-opacity ${loading ? "opacity-50" : ""}`}
            role="img"
            aria-label={`${coin.name} price, ${RANGES.find((r) => r.k === range)!.label}: ${fmtPrice(first)} to ${fmtPrice(last)}`}
            onPointerMove={(e) => {
              const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
              if (x > geo.iw) return setHover(geo.pts.length - 1);
              let best = 0;
              let bd = Infinity;
              geo.pts.forEach((p, i) => {
                const d = Math.abs(geo.X(p[0]) - x);
                if (d < bd) {
                  bd = d;
                  best = i;
                }
              });
              setHover(best);
            }}
            onPointerLeave={() => setHover(null)}
          >
            <defs>
              <linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.38" />
                <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="pc-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="var(--brand-deep)" />
                <stop offset="0.6" stopColor="var(--brand)" />
                <stop offset="1" stopColor="var(--brand-2)" />
              </linearGradient>
            </defs>
            {geo.ticksY.map((v) => (
              <g key={v}>
                <line x1={0} x2={geo.iw} y1={geo.Y(v)} y2={geo.Y(v)} stroke="var(--line)" strokeDasharray="2 4" />
                <text x={geo.iw + 8} y={geo.Y(v) + 3.5} fontSize="10.5" fill="var(--dim)" className="num">
                  {fmtPrice(v)}
                </text>
              </g>
            ))}
            {geo.ticksX.map((t) => (
              <text key={t} x={geo.X(t)} y={H - 5} fontSize="10.5" fill="var(--dim)" textAnchor="middle" className="num">
                {fmtT(t)}
              </text>
            ))}
            <path d={geo.area} fill="url(#pc-fill)" />
            <path d={geo.line} fill="none" stroke="url(#pc-line)" strokeWidth="2" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 6px color-mix(in oklab, var(--brand) 70%, transparent))" }} />
            {shown ? (
              <g>
                <line x1={geo.X(shown[0])} x2={geo.X(shown[0])} y1={0} y2={geo.ih} stroke="var(--line-2)" />
                <circle cx={geo.X(shown[0])} cy={geo.Y(shown[1])} r={4.5} fill="var(--bg)" stroke="var(--brand-2)" strokeWidth="2" />
              </g>
            ) : (
              <g>
                <circle cx={geo.X(points[points.length - 1][0])} cy={geo.Y(last)} r={7} fill="var(--brand-2)" opacity=".25" className="live-dot" />
                <circle cx={geo.X(points[points.length - 1][0])} cy={geo.Y(last)} r={3} fill="var(--brand-2)" />
              </g>
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
