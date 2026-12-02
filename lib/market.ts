"use client";

// Live token prices from the public CoinGecko API (no key, CORS enabled).
// Requests are shared between components and cached per page load. If the API
// is unreachable or rate-limited, deterministic sample data is shown instead and
// flagged with `live: false`.

import { useEffect, useState } from "react";
import { mulberry32, hashStr } from "./data";

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  spark: number[]; // 7 days, hourly
}

export const COINS: { id: string; symbol: string; name: string; sample: number }[] = [
  { id: "tezos", symbol: "XTZ", name: "Tezos", sample: 0.225 },
  { id: "bitcoin", symbol: "BTC", name: "Bitcoin", sample: 59600 },
  { id: "ethereum", symbol: "ETH", name: "Ethereum", sample: 1660 },
  { id: "solana", symbol: "SOL", name: "Solana", sample: 72 },
  { id: "binancecoin", symbol: "BNB", name: "BNB", sample: 565 },
  { id: "ripple", symbol: "XRP", name: "XRP", sample: 0.94 },
  { id: "cardano", symbol: "ADA", name: "Cardano", sample: 0.147 },
  { id: "tether", symbol: "USDT", name: "Tether", sample: 1 },
];

const API = "https://api.coingecko.com/api/v3";
const REFRESH_MS = 90_000;
const CHART_TTL_MS = 10 * 60_000;

// Short-lived per-tab cache, so reloads and page changes do not spend the
// public API's rate limit. Storage can be unavailable; then we just refetch.
function readCache<T>(key: string, ttl: number): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { at, v } = JSON.parse(raw) as { at: number; v: T };
    return Date.now() - at < ttl ? v : null;
  } catch {
    return null;
  }
}
function writeCache(key: string, v: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), v }));
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------- samples -- */
function sampleSeries(seed: number, n: number, end: number, vol: number) {
  const r = mulberry32(seed);
  const out = new Array<number>(n);
  let v = end;
  for (let i = n - 1; i >= 0; i--) {
    out[i] = v;
    v = v * (1 + (r() - 0.5) * vol);
  }
  return out;
}

const SAMPLE_COINS: Coin[] = COINS.map((c) => {
  const vol = c.id === "tether" ? 0.0008 : 0.018;
  const spark = sampleSeries(hashStr(c.id), 168, c.sample, vol);
  return { id: c.id, symbol: c.symbol, name: c.name, price: c.sample, change24h: +(((spark[167] / spark[143]) - 1) * 100).toFixed(2), spark };
});

/* ------------------------------------------------------------ markets -- */
type MarketState = { coins: Coin[]; live: boolean; updatedAt: number | null };
let market: MarketState = { coins: SAMPLE_COINS, live: false, updatedAt: null };
let inflight: Promise<void> | null = null;
const listeners = new Set<(s: MarketState) => void>();

async function loadMarkets() {
  const cached = readCache<Coin[]>("terrastra.markets", REFRESH_MS);
  if (cached) {
    market = { coins: cached, live: true, updatedAt: Date.now() };
    listeners.forEach((l) => l(market));
    return;
  }
  const ids = COINS.map((c) => c.id).join(",");
  const res = await fetch(`${API}/coins/markets?vs_currency=usd&ids=${ids}&sparkline=true&price_change_percentage=24h`);
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`);
  const rows: { id: string; current_price: number; price_change_percentage_24h: number | null; sparkline_in_7d?: { price: number[] } }[] = await res.json();
  const coins = COINS.map((c) => {
    const row = rows.find((x) => x.id === c.id);
    const fallback = SAMPLE_COINS.find((x) => x.id === c.id)!;
    if (!row) return fallback;
    return {
      id: c.id,
      symbol: c.symbol,
      name: c.name,
      price: row.current_price,
      change24h: row.price_change_percentage_24h ?? 0,
      spark: row.sparkline_in_7d?.price?.length ? row.sparkline_in_7d.price : fallback.spark,
    };
  });
  market = { coins, live: true, updatedAt: Date.now() };
  writeCache("terrastra.markets", coins);
  listeners.forEach((l) => l(market));
}

function refresh() {
  if (inflight) return inflight;
  inflight = loadMarkets()
    .catch(() => {
      /* keep the previous (or sample) data */
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** Live prices for the ticker and header. Starts with sample data (identical on server and client). */
export function useMarkets() {
  const [state, setState] = useState<MarketState>({ coins: SAMPLE_COINS, live: false, updatedAt: null });
  useEffect(() => {
    listeners.add(setState);
    if (market.live) setState(market);
    if (!market.updatedAt || Date.now() - market.updatedAt > REFRESH_MS) refresh();
    const t = setInterval(() => {
      if (!document.hidden) refresh();
    }, REFRESH_MS);
    return () => {
      listeners.delete(setState);
      clearInterval(t);
    };
  }, []);
  return state;
}

/* -------------------------------------------------------------- charts -- */
export type Range = "1" | "7" | "30" | "90";
type ChartState = { points: [number, number][]; live: boolean; loading: boolean };
const chartCache = new Map<string, [number, number][]>();

function sampleChart(id: string, days: Range): [number, number][] {
  const coin = COINS.find((c) => c.id === id)!;
  const n = days === "1" ? 96 : days === "7" ? 168 : days === "30" ? 180 : 90;
  const span = +days * 86_400_000;
  const vol = id === "tether" ? 0.0006 : days === "1" ? 0.006 : 0.022;
  // Fixed end time so server and client render the same sample.
  const end = Date.UTC(2026, 11, 2, 12);
  const s = sampleSeries(hashStr(id + days), n, coin.sample, vol);
  return s.map((v, i) => [end - span + (span * i) / (n - 1), v]);
}

/** Price history for one coin over 1, 7, 30 or 90 days. */
export function useChart(id: string, days: Range) {
  const key = `${id}:${days}`;
  const [state, setState] = useState<ChartState>(() => ({ points: sampleChart(id, days), live: false, loading: true }));
  useEffect(() => {
    let off = false;
    const cached = chartCache.get(key) ?? readCache<[number, number][]>(`terrastra.chart.${key}`, CHART_TTL_MS);
    if (cached) {
      chartCache.set(key, cached);
      setState({ points: cached, live: true, loading: false });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    fetch(`${API}/coins/${id}/market_chart?vs_currency=usd&days=${days}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { prices: [number, number][] }) => {
        if (!d.prices?.length) throw new Error("empty");
        chartCache.set(key, d.prices);
        writeCache(`terrastra.chart.${key}`, d.prices);
        if (!off) setState({ points: d.prices, live: true, loading: false });
      })
      .catch(() => {
        if (!off) setState({ points: sampleChart(id, days), live: false, loading: false });
      });
    return () => {
      off = true;
    };
  }, [key, id, days]);
  return state;
}

/* ----------------------------------------------------------- formatting -- */
export function fmtPrice(v: number) {
  if (v >= 1000) return "$" + v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (v >= 1) return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
}
