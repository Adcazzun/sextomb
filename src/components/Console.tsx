"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { CHAIN, CONTRACT_SNIPPETS, DOCUMENTS, FAQ, GENESIS_POOLS, GENESIS_THRESHOLDS, PENALTY_POLICY, PEG, REFERRAL_POLICY, ROOMS, TAX_POLICY, TOKENS, TREASURY_FEE_POLICY } from "@/lib/content";
import { RECOMMENDED_PARAMS, explainMasonryPenalty, routeFeeToTreasury, fmt, optimize, scoreParams, type SimParams } from "@/lib/engine";
import { DEX_DECISION, LAUNCH_GATES, PARKED_SWITCH_KEYS } from "@/lib/launch";
import { GENESIS_DESIGN, draftGenesisEconomics, estimateTreasuryLpFees } from "@/lib/launch-economics";
import { illustrativeRevenueCap } from "@/lib/snake";
import { SNAKE_INSIGHTS, SNAKE_REVENUE_STREAMS } from "@/lib/snake-insights";
import { SOCIAL_ASSETS, SOCIAL_COPY } from "@/lib/social";
import type { AppState, DocRow } from "@/lib/types";

type OptimizeResult = ReturnType<typeof optimize>;
const PARKED = new Set<string>(PARKED_SWITCH_KEYS);
const NAV = [
  ["dashboard", "Overview"], ["tokens", "Tokens"], ["rooms", "Rooms"],
  ["genesis", "Genesis"], ["referral", "Referrals"], ["lab", "Economics"],
  ["snake", "Snake study"], ["security", "Security"], ["docs", "Documents"],
  ["launch", "Launch prep"], ["social", "Social kit"],
] as const;

function Section({ id, kicker, title, intro, children }: { id: string; kicker: string; title: string; intro?: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl">
    <p className="eyebrow">{kicker}</p><h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">{title}</h2>
    {intro && <p className="muted mt-4 max-w-3xl text-[15px] leading-relaxed">{intro}</p>}
    <div className="mt-9">{children}</div>
  </div></section>;
}
function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return <div className="panel-soft px-4 py-4"><p className="eyebrow !text-[9px]">{label}</p><p className="font-display mt-2 text-2xl">{value}</p>{sub && <p className="muted mt-1 text-[11px]">{sub}</p>}</div>;
}
function DocBody({ doc }: { doc: DocRow }) {
  return <div className="space-y-3">{doc.body.split("\n").map((line, i) => {
    if (!line.trim()) return null;
    if (line.startsWith("## ")) return <h4 key={i} className="font-display gold mt-7 text-xl">{line.slice(3)}</h4>;
    return <p key={i} className="muted text-sm leading-[1.8]">{line}</p>;
  })}</div>;
}

export default function Console({ initialState }: { initialState: AppState }) {
  const [state, setState] = useState(initialState);
  const [params, setParams] = useState<SimParams>(RECOMMENDED_PARAMS);
  const [active, setActive] = useState("dashboard");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [optResults, setOptResults] = useState<OptimizeResult | null>(null);
  const [docSlug, setDocSlug] = useState("overview");
  const [snippet, setSnippet] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [pledge, setPledge] = useState({ wallet: "", poolSymbol: "SEX-ETH", amount: "0.2", referralCode: "" });
  const [refWallet, setRefWallet] = useState("");
  const [exampleHours, setExampleHours] = useState(48);
  const [exampleAmount, setExampleAmount] = useState(100);
  const [snakeSupply, setSnakeSupply] = useState(20000);
  const [snakeRevenueEth, setSnakeRevenueEth] = useState(0.1);
  const [snakeTwap, setSnakeTwap] = useState(1.05);
  const [previewRaisedEth, setPreviewRaisedEth] = useState(10);
  const [dailyPairVolumeEth, setDailyPairVolumeEth] = useState(5);
  const [treasuryLpPct, setTreasuryLpPct] = useState(0);
  const [copiedPost, setCopiedPost] = useState<string | null>(null);

  const score = useMemo(() => scoreParams(params), [params]);
  const penalty = explainMasonryPenalty(exampleAmount, exampleHours, params.penaltyStartPct, params.penaltyDecayHours);
  const routed = routeFeeToTreasury(penalty.fee);
  const snakeModel = illustrativeRevenueCap({ supplySex: snakeSupply, netRevenueEth: snakeRevenueEth, twapRatio: snakeTwap, maxExpansionPct: params.expansionCapPct });
  const preview = draftGenesisEconomics(previewRaisedEth, GENESIS_POOLS.map((p) => ({
    minEth: p.minEth, maxEth: p.maxEth,
    raisedEth: previewRaisedEth < GENESIS_DESIGN.softCapEth
      ? p.minEth * previewRaisedEth / GENESIS_DESIGN.softCapEth
      : p.minEth + (previewRaisedEth - GENESIS_DESIGN.softCapEth) * (p.maxEth - p.minEth) / (GENESIS_DESIGN.hardCapEth - GENESIS_DESIGN.softCapEth),
  })));
  const softCase = draftGenesisEconomics(10, GENESIS_POOLS.map((p) => ({ minEth: p.minEth, maxEth: p.maxEth, raisedEth: p.minEth })));
  const hardCase = draftGenesisEconomics(100, GENESIS_POOLS.map((p) => ({ minEth: p.minEth, maxEth: p.maxEth, raisedEth: p.maxEth })));
  const lpModel = estimateTreasuryLpFees(dailyPairVolumeEth, treasuryLpPct);
  const doc = state.documents.find((d) => d.slug === docSlug) ?? state.documents[0] ?? DOCUMENTS[0];
  const selectedPool = state.pools.find((p) => p.symbol === pledge.poolSymbol);
  const totalPledged = state.totalRaised;
  const minPct = Math.min(100, totalPledged / GENESIS_THRESHOLDS.minTotalEth * 100);
  const maxPct = Math.min(100, totalPledged / GENESIS_THRESHOLDS.maxTotalEth * 100);
  const poolsReady = state.pools.length === 5 && state.pools.every((p) =>
    state.rewardShares.filter((r) => r.poolSymbol === p.symbol).reduce((sum, r) => sum + r.amount, 0) >= p.minEth,
  );

  const notify = (message: string) => { setToast(message); setTimeout(() => setToast(""), 4500); };
  const go = (id: string) => { setActive(id); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const refresh = async () => { const response = await fetch("/api/state", { cache: "no-store" }); if (response.ok) setState((await response.json()) as AppState); };
  const setField = (key: keyof SimParams, value: number) => setParams((p) => ({ ...p, [key]: value }));
  const toggleSwitch = (key: string) => {
    if (PARKED.has(key)) return;
    setParams((p) => ({ ...p, enabledSwitches: p.enabledSwitches.includes(key) ? p.enabledSwitches.filter((s) => s !== key) : [...p.enabledSwitches, key] }));
  };
  const post = async (url: string, body: unknown, task: string) => {
    if (!state.databaseReady) { notify("Read-only mode: connect a remote PostgreSQL database to save demo data."); return null; }
    setBusy(task);
    try {
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json()) as { ok?: boolean; error?: string; state?: AppState; results?: OptimizeResult };
      if (!response.ok || data.ok === false) throw new Error(data.error ?? "Request failed");
      if (data.state) setState(data.state);
      if (data.results) setOptResults(data.results);
      return data;
    } catch (error) { notify(`Error: ${(error as Error).message}`); return null; }
    finally { setBusy(null); }
  };
  const runOptimize = async () => {
    if (!state.databaseReady) { setOptResults(optimize()); notify("Calculated locally. No data was saved."); return; }
    if (await post("/api/optimize", {}, "opt")) notify("Illustrative parameter scan saved. No live monetary policy was changed.");
  };
  const saveSim = async () => { if (await post("/api/simulate", { params, label: "Console scenario" }, "sim")) { await refresh(); notify("Scenario saved to the demo database."); } };
  const saveProposal = async () => {
    if (await post("/api/proposals", {
      switches: params.enabledSwitches, title: "Security research note",
      note: `100% of collected fees go to Treasury. ${params.enabledSwitches.length} research assumptions selected; this is not an onchain vote or emergency control.`,
    }, "prop")) notify("Research note saved. No onchain switch was enabled.");
  };
  const submitPledge = async () => { if (await post("/api/pledge", pledge, "pledge")) notify("Demo pledge recorded. No funds were deposited."); };
  const createReferral = async () => { if (await post("/api/referral", { wallet: refWallet }, "ref")) { await refresh(); notify("Demo referral code created. This does not verify wallet ownership."); } };
  const copySocial = async (label: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopiedPost(label); notify("Copied. Recheck facts before publishing."); setTimeout(() => setCopiedPost(null), 2500); }
    catch { notify("Clipboard unavailable: select and copy the text manually."); }
  };

  return <div className="min-h-screen"><div className="app-bg" />
    <header className="sticky top-0 z-40 border-b border-[#3a2230]/70 bg-[#0a0709]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center gap-5 px-5 py-3 sm:px-8 lg:px-12">
        <button onClick={() => go("dashboard")} className="flex shrink-0 items-center gap-3 text-left">
          <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl shadow-[0_0_18px_rgba(226,45,77,.25)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="Sex Tomb emblem" className="h-full w-full" />
          </span>
          <span><span className="font-display block text-xl leading-none">Sex Tomb</span><span className="eyebrow !text-[8px]">Robinhood Chain · 4663</span></span>
        </button>
        <nav className="ml-auto hidden max-w-[850px] items-center gap-3 overflow-x-auto xl:flex">{NAV.map(([id, label]) => <button key={id} onClick={() => go(id)} className={`nav-link shrink-0 !text-[10px] ${active === id ? "active" : ""}`}>{label}</button>)}</nav>
        <a href={CHAIN.docs} target="_blank" rel="noreferrer" className="chip chip-pink hidden shrink-0 2xl:inline-block">Chain docs ↗</a>
      </div>
      <div className="flex gap-4 overflow-x-auto px-5 pb-2 xl:hidden">{NAV.map(([id, label]) => <button key={id} onClick={() => go(id)} className={`nav-link shrink-0 ${active === id ? "active" : ""}`}>{label}</button>)}</div>
    </header>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d9ad63]/25 bg-[#2a1019] px-5 py-3 text-[11px] uppercase tracking-[.12em] text-[#dfbd9b] sm:px-8 lg:px-12">
      <span>Research lab · Off-chain models only · No live deposits</span>
      <Link href="/" className="text-[#ff8390] underline underline-offset-4 hover:text-white">← Back to public website</Link>
    </div>
    {!state.databaseReady && <div role="status" className="border-b border-[#f85c65]/60 bg-[#5b1425] px-5 py-4 text-center text-sm text-[#fff0ed]"><b>Read-only mode.</b> No remote PostgreSQL is connected. Documentation and local calculators work; saving demo pledges and referrals is disabled. Set DATABASE_URL in Vercel. Never use localhost in Vercel.</div>}

    <section id="dashboard" className="scroll-mt-20 px-5 pb-5 pt-14 sm:px-8 lg:px-12"><div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
      <div>
        <div className="flex flex-wrap gap-2"><span className="chip chip-gold">Cinematic seigniorage · concept</span><span className="chip chip-red">Very high risk</span><span className="chip">Not live · not audited</span></div>
        <p className="eyebrow mt-9">A story of targets, liquidity and uncomfortable truth</p>
        <h1 className="font-display mt-4 text-[clamp(3.6rem,9vw,8.5rem)] leading-[.86]">SEX <span className="pink italic">TOMB</span></h1>
        <p className="font-display gold mt-5 text-xl italic sm:text-2xl">“A target is not a promise.”</p>
        <p className="muted mt-6 max-w-2xl text-[15px] leading-[1.85]">An independent, experimental protocol concept for Robinhood Chain. <b className="text-[#f5e9df]">$SEX</b> targets 0.001 ETH; <b className="text-[#f5e9df]">$PUSSYSHARE</b> is the share token and <b className="text-[#f5e9df]">$DICKBOND</b> is an experimental bond concept. This site is a demo, not a working smart-contract deployment.</p>
        <div className="mt-8 flex flex-wrap gap-3"><button className="btn btn-primary" onClick={() => go("launch")}>Read launch blockers →</button><button className="btn btn-ghost" onClick={() => go("social")}>Explore social kit</button></div>
        <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4"><Metric label="Target" value="0.001 ETH" sub="per SEX · not guaranteed" /><Metric label="Epoch" value="8 hours" sub="maximum 1.50% expansion" /><Metric label="Share lock" value="48 hours" sub="6 epochs" /><Metric label="Launch" value="NO-GO" sub="no real deposits" /></div>
      </div>
      <div className="poster-frame relative mx-auto w-full max-w-[420px] rotate-[1.5deg]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/api/art/hero.jpg" alt="Tasteful cinematic crimson velvet poster for Sex Tomb" className="aspect-[2/3] w-full object-cover" />
        <span className="chip chip-gold absolute bottom-5 left-1/2 -translate-x-1/2 !bg-[#0a0709]/90">GENESIS REEL 001 · CONCEPT</span>
      </div>
    </div></section>
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12"><div className="flex flex-col gap-3 rounded-2xl border border-[#d61b35]/50 bg-[#d61b35]/10 px-6 py-5 sm:flex-row sm:items-center">
      <span className="chip chip-red shrink-0">⚠ Risk disclosure</span><p className="text-[13px] leading-relaxed text-[#f0cfd4]"><b>You may lose everything.</b> SEX is not ETH-backed and its target can fail permanently. The proposed Treasury would be controlled by a single private key; theft or misuse could drain its assets. No contract is live and no real deposits are accepted.</p><button className="btn btn-ghost shrink-0 !px-4 !py-2 !text-[10px]" onClick={() => { setDocSlug("disclaimer"); go("docs"); }}>Read all risks</button>
    </div></div>

    <Section id="tokens" kicker="01 / Core assets" title="Three tokens. No distractions." intro="Only the core roles remain: target, share and a high-risk bond concept. Token supply and farm schedules below are numerical testnet baselines, not deployed contracts.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{TOKENS.map((t) => <article key={t.ticker} className="panel p-6">
        <div className="flex items-start justify-between gap-3"><div><p className="font-display text-3xl">{t.ticker}</p><p className="eyebrow mt-1 !text-[9px]">{t.name}</p></div><span className={t.accent === "gold" ? "chip chip-gold" : t.accent === "red" ? "chip chip-red" : "chip chip-pink"}>{t.role}</span></div>
        <div className="mt-5 space-y-2 border-y border-[#3a2230]/70 py-4 text-[12px]"><p><span className="muted">Based on: </span>{t.maps}</p><p><span className="muted">Price: </span><span className="gold">{t.peg}</span></p><p><span className="muted">Supply: </span>{t.supply}</p></div><p className="muted mt-4 text-[13px] leading-relaxed">{t.blurb}</p>
      </article>)}</div>
    </Section>

    <Section id="rooms" kicker="02 / The rooms" title="Welcome to the red side." intro="Cinema noir, red velvet and irreverent naming. The imagery is suggestive but not explicit; room names do not imply operational contracts.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{ROOMS.map((room) => <article key={room.name} className="panel overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={room.image} alt={`Non-explicit cinematic scene: ${room.name}`} className="h-44 w-full object-cover" />
        <div className="p-5"><p className="eyebrow">{room.role}</p><h3 className="font-display mt-2 text-2xl">{room.name}</h3><p className="muted mt-2 text-xs leading-relaxed">{room.description}</p></div>
      </article>)}</div>
    </Section>

    <Section id="genesis" kicker="03 / Bootstrap concept" title="Five pools. One very real refund blocker." intro="Proposed 14-day Genesis with a 10 ETH-equivalent soft cap, 100 ETH hard cap and 5% of each pool's maximum per wallet. The demo accepts UNVERIFIED numbers, not funds. The onchain refund requirement is not implemented.">
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="panel overflow-x-auto"><table className="w-full min-w-[680px] text-left text-[12px]"><thead className="border-b border-[#3a2230] text-[10px] uppercase tracking-widest muted"><tr><th className="px-5 py-4">Pool</th><th className="px-3 py-4">Reward weight</th><th className="px-3 py-4">Lock</th><th className="px-3 py-4">Min / Max (ETH value)</th><th className="px-3 py-4">Risk</th></tr></thead><tbody>
          {state.pools.map((p) => <tr key={p.id} className="border-b border-[#3a2230]/40"><td className="px-5 py-4"><p className="font-display text-[15px]">{p.name}</p><p className="muted mt-1 text-[10px]">{p.pair} · {p.kind}</p><p className="muted mt-2 max-w-xs text-[11px] leading-snug">{p.note}</p></td><td className="gold px-3 py-4">{p.allocationPct}%</td><td className="px-3 py-4">{p.lockHours}h</td><td className="px-3 py-4">{p.minEth} / {p.maxEth}</td><td className="px-3 py-4">{p.risk}</td></tr>)}
        </tbody></table><div className="p-5"><p className="eyebrow">Unverified demo pledges</p><p className="font-display mt-2 text-2xl">{fmt(totalPledged, 2)} / 10 ETH minimum · 100 ETH maximum</p><div className="bar-track mt-3"><div className="bar-fill" style={{ width: `${maxPct}%` }} /></div><p className="muted mt-2 text-xs">Global minimum: {minPct.toFixed(0)}%. {poolsReady && minPct >= 100 ? "Demo thresholds met — NOT a launch approval." : "At close, any missed minimum would require fee-free refunds."}</p></div></div>
        <div className="space-y-4"><div className="panel p-6"><p className="eyebrow">Register a DEMO pledge</p><p className="muted mt-2 text-xs leading-relaxed">No wallet signature, custody, oracle valuation or real deposits. The 5% per-wallet cap is enforced only in PostgreSQL.</p>
          <label className="muted mt-4 block text-xs">EVM address<input className="mt-1" placeholder="0x..." value={pledge.wallet} onChange={(e) => setPledge({ ...pledge, wallet: e.target.value })} /></label>
          <label className="muted mt-3 block text-xs">Pool<select className="mt-1" value={pledge.poolSymbol} onChange={(e) => setPledge({ ...pledge, poolSymbol: e.target.value })}>{state.pools.map((p) => <option key={p.symbol} value={p.symbol}>{p.symbol} · {p.name}</option>)}</select></label>
          <label className="muted mt-3 block text-xs">Declared ETH equivalent<input className="mt-1" type="number" min="0" step="0.01" value={pledge.amount} onChange={(e) => setPledge({ ...pledge, amount: e.target.value })} /></label>
          <p className="muted mt-2 text-[11px]">Per-wallet demo ceiling in this pool: {selectedPool ? fmt(selectedPool.maxEth * 0.05) : "—"} ETH equivalent.</p>
          <label className="muted mt-3 block text-xs">Referral code (optional; first pledge only)<input className="mt-1" placeholder="RED-..." value={pledge.referralCode} onChange={(e) => setPledge({ ...pledge, referralCode: e.target.value })} /></label>
          <button className="btn btn-primary mt-4 w-full" disabled={busy === "pledge" || !state.databaseReady} onClick={submitPledge}>{busy === "pledge" ? "Saving…" : "Record demo pledge"}</button></div>
          <div className="panel p-6"><p className="eyebrow">Failed Genesis · mandatory future contract behavior</p><p className="muted mt-3 text-xs leading-relaxed">If global funding is below 10 ETH equivalent OR a pool minimum is missed at deadline: ZERO rewards. Each wallet must be able to reclaim 100% of its ORIGINAL token/LP units without fees or operator approval. LP value in ETH may have changed. This is NOT implemented — no real deposits.</p><div className="mt-4 space-y-2">{state.pledges.slice(0, 5).map((p) => <div key={p.id} className="panel-soft flex justify-between gap-2 px-3 py-2 text-[11px]"><span className="font-mono">{p.wallet.slice(0, 6)}…</span><span className="gold">{p.poolSymbol}</span><span>{fmt(p.amount)}</span></div>)}</div></div>
        </div>
      </div>
    </Section>

    <Section id="referral" kicker="04 / The Red List" title="Relative weight. Fixed emissions." intro="Each distinct invited demo wallet with a pledge adds 1% to the referrer's farming WEIGHT, up to 10%. The fixed pool reward is redistributed, not minted again. Unsigned demo wallets can be impersonated.">
      <div className="grid gap-5 lg:grid-cols-2"><div className="panel p-6"><p className="eyebrow">Generate a demo code</p><p className="muted mt-2 text-xs">A typed address is not proof of ownership. Never enter a private key or seed phrase.</p><input className="mt-4" placeholder="Full 0x address" value={refWallet} onChange={(e) => setRefWallet(e.target.value)} /><button className="btn btn-primary mt-3" disabled={!state.databaseReady || busy === "ref"} onClick={createReferral}>Generate code</button>{state.referralCodes.find((c) => c.wallet === refWallet.toLowerCase()) && <div className="panel-soft mt-4 p-4"><p className="eyebrow">Your demo code</p><p className="font-mono pink mt-2 break-all">{state.referralCodes.find((c) => c.wallet === refWallet.toLowerCase())?.code}</p></div>}<p className="mt-4 text-xs text-[#ff9ca7]">{REFERRAL_POLICY.caution}</p></div>
        <div className="panel p-6"><p className="eyebrow">No additional supply</p><p className="font-mono muted mt-3 text-xs leading-relaxed">weight = stake × (1 + min(invitees, 10) × 0.01)<br/>reward = FIXED pool budget × weight / all pool weights</p><div className="mt-4 max-h-64 overflow-auto">{state.rewardShares.length === 0 && <p className="muted text-xs">No demo positions yet.</p>}{state.rewardShares.map((r) => <div key={`${r.wallet}-${r.poolSymbol}`} className="panel-soft mb-2 flex flex-wrap justify-between gap-2 px-3 py-3 text-[11px]"><span className="font-mono">{r.wallet.slice(0, 7)}…</span><span className="gold">{r.poolSymbol}</span><span>+{r.bonusPct}% · {r.qualifiedReferrals} invited</span><span className="pink">{r.sharePct.toFixed(2)}% share</span></div>)}</div></div>
      </div>
    </Section>

    <Section id="lab" kicker="05 / Parameter lab" title="Explore assumptions, not returns." intro="Eight-hour epochs and 48-hour share lock are fixed in this design. This heuristic score is not an economic forecast. Nothing here changes a live smart contract.">
      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]"><div className="panel p-6 sm:p-8"><div className="grid grid-cols-3 gap-2 text-center"><Metric label="Epoch" value="8h" /><Metric label="Share · 6 epochs" value="48h" /><Metric label="Claim · 3 epochs" value="24h" /></div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">{([
          ["expansionCapPct", "Maximum expansion / epoch", 0.25, 5, 0.25, "%"],
          ["penaltyStartPct", "Share exit fee at unlock", 0, 20, 1, "%"],
          ["penaltyDecayHours", "Exit fee decay after unlock", 12, 72, 12, "hours"],
          ["exitTaxStartPct", "Genesis exit fee initial", 0, 25, 1, "%"],
          ["exitTaxDays", "Genesis fee decay", 1, 21, 1, "days"],
        ] as const).map(([key, label, min, max, step, unit]) => <label key={key} className="block"><span className="flex items-center justify-between gap-2 text-xs"><span className="muted">{label}</span><span className="pink">{params[key]} {unit}</span></span><input type="range" className="mt-3" min={min} max={max} step={step} value={params[key]} onChange={(e) => setField(key, Number(e.target.value))} /></label>)}</div>
        <div className="mt-7 border-t border-[#3a2230] pt-5"><p className="eyebrow">Research assumptions · not live safeguards</p><p className="muted mt-2 text-xs">Parked emergency controls cannot be toggled. The 5% wallet limit is active in the demo API only.</p><div className="mt-4 grid gap-2 sm:grid-cols-2">{state.switches.map((s) => <button key={s.key} disabled={PARKED.has(s.key)} onClick={() => toggleSwitch(s.key)} className={`panel-soft px-3 py-3 text-left ${PARKED.has(s.key) ? "cursor-not-allowed opacity-50" : ""} ${params.enabledSwitches.includes(s.key) ? "!border-[#d9ad63]/70" : ""}`}><p className="flex justify-between gap-2 text-xs"><b>{params.enabledSwitches.includes(s.key) ? "☑" : "☐"} {s.label}</b>{PARKED.has(s.key) && <span className="chip chip-red !text-[8px]">PARKED</span>}{s.enabled && !PARKED.has(s.key) && <span className="chip chip-gold !text-[8px]">DEMO ONLY</span>}</p><p className="muted mt-1 text-[10px] leading-snug">{s.detail}</p></button>)}</div></div>
        <div className="mt-6 flex flex-wrap gap-2"><button className="btn btn-primary" disabled={busy === "opt"} onClick={runOptimize}>Scan draft parameters</button><button className="btn btn-ghost" disabled={!state.databaseReady || busy === "sim"} onClick={saveSim}>Save demo scenario</button><button className="btn btn-ghost" onClick={() => setParams(RECOMMENDED_PARAMS)}>Reset assumptions</button><button className="btn btn-ghost" disabled={!state.databaseReady || busy === "prop"} onClick={saveProposal}>Save research note</button></div>
      </div><div className="space-y-5"><div className="panel p-7"><p className="eyebrow">Heuristic score · NOT peg sustainability</p><p className="font-display mt-2 text-7xl">{fmt(score.total, 1)}<span className="gold text-2xl">/100</span></p><p className="muted mt-3 text-sm">{score.verdict}</p><div className="mt-5 space-y-3">{([
        ["Emissions", score.emission], ["Lock", score.lock], ["Exit fee", score.penalty], ["Genesis fee", score.exitTax], ["Research assumptions", score.safety], ["Responsiveness", score.responsiveness],
      ] as const).map(([label, value]) => <div key={label}><div className="flex justify-between text-[11px]"><span className="muted">{label}</span><span className="gold">{value}</span></div><div className="bar-track mt-1"><div className="bar-fill" style={{ width: `${value}%` }} /></div></div>)}</div><div className="mt-5 grid grid-cols-2 gap-3"><Metric label="Max per epoch" value={`${fmt(score.effectiveEmissionPct)}%`} sub="only if eligible" /><Metric label="Simple daily max" value={`${fmt(score.dailyEmissionCeilingPct)}%`} sub="NOT promised emissions" /></div>{score.warnings.map((w, i) => <p key={i} className="mt-2 text-[11px] text-[#ff9ca7]">⚠ {w}</p>)}</div>
        <div className="panel p-6"><p className="eyebrow">Treasury: one destination</p><h3 className="font-display mt-2 text-2xl">100% of collected fees</h3><p className="muted mt-3 text-xs leading-relaxed">{TREASURY_FEE_POLICY.note}</p><p className="mt-4 text-xs text-[#ff9ca7]">{TREASURY_FEE_POLICY.caution}</p></div>
      </div></div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2"><div className="panel p-6"><p className="eyebrow">{TAX_POLICY.name}</p><p className="muted mt-3 text-xs leading-relaxed">{TAX_POLICY.note}</p></div><div className="panel p-6"><p className="eyebrow">{PENALTY_POLICY.name}</p><p className="muted mt-3 text-xs leading-relaxed">A share withdrawal cannot happen before hour 48. This fee did not exist in Tomb&apos;s historical boardroom.</p><div className="mt-4 grid grid-cols-2 gap-3"><label className="muted text-xs">Shares to withdraw<input className="mt-1" type="number" min="0" max="1000000" value={exampleAmount} onChange={(e) => setExampleAmount(Math.max(0, Math.min(1000000, Number(e.target.value) || 0)))} /></label><label className="muted text-xs">Hours since last interaction<input className="mt-4" type="range" min="0" max="120" value={exampleHours} onChange={(e) => setExampleHours(Number(e.target.value))} /><span className="gold block text-right">{exampleHours}h</span></label></div><div className="mt-4 grid grid-cols-3 gap-2"><Metric label="State" value={penalty.locked ? "Locked" : "Unlocked"} /><Metric label="Fee" value={`${fmt(penalty.pct, 1)}%`} /><Metric label="To user" value={`${fmt(penalty.received)} share`} /></div><p className="muted mt-3 text-xs">Treasury would receive {fmt(routed.treasuryAmount)} PUSSYSHARE, not ETH. At 48h: 6% · at 72h: 3% · at 96h: 0%. A reward claim at hour 24 resets the prototype share clock; first withdrawal would then be at hour 72 after deposit.</p></div></div>
      {optResults && <div className="panel mt-5 overflow-x-auto p-5"><p className="eyebrow">Top draft parameter scenarios</p><table className="mt-3 w-full min-w-[620px] text-left text-xs"><thead className="muted"><tr><th className="py-2">Rank</th><th>Expansion cap</th><th>Share fee</th><th>Decay</th><th>Score</th><th></th></tr></thead><tbody>{optResults.map((r) => <tr key={r.rank} className="border-t border-[#3a2230]"><td className="py-3 gold">#{r.rank}</td><td>{r.params.expansionCapPct}%</td><td>{r.params.penaltyStartPct}%</td><td>{r.params.penaltyDecayHours}h</td><td className="pink">{r.breakdown.total}</td><td><button className="chip chip-gold" onClick={() => setParams(r.params)}>Inspect</button></td></tr>)}</tbody></table></div>}
      <div className="mt-5 grid gap-4 lg:grid-cols-2"><div className="panel p-5"><p className="eyebrow">Saved demo scenarios</p>{state.simulations.slice(0, 5).map((s) => <p key={s.id} className="muted mt-2 text-xs">{s.label} · {s.score}/100</p>)}{!state.simulations.length && <p className="muted mt-2 text-xs">None recorded.</p>}</div><div className="panel p-5"><p className="eyebrow">Research notes, not governance votes</p>{state.proposals.slice(0, 5).map((p) => <p key={p.id} className="muted mt-2 text-xs">{p.title} · pending research only</p>)}{!state.proposals.length && <p className="muted mt-2 text-xs">None recorded.</p>}</div></div>
    </Section>

    <Section id="snake" kicker="06 / Comparative research" title="What can Snake teach us?" intro="Snake on Sonic is a different protocol. Its public documentation suggests useful questions about external inflows, reserves and emissions, not a ready-made blueprint or proof of a sustainable peg.">
      <h3 className="font-display mb-4 text-3xl">Where does non-mint income come from?</h3><div className="grid gap-4 md:grid-cols-3">{SNAKE_REVENUE_STREAMS.map((r) => <article key={r.title} className="panel p-5"><h4 className="font-display text-xl">{r.title}</h4><p className="muted mt-3 text-xs leading-relaxed">{r.mechanism}</p><p className="mt-3 text-xs text-[#ff9ca7]">⚠ {r.caveat}</p><a className="pink mt-3 inline-block text-xs underline" href={r.source} target="_blank" rel="noreferrer">Source ↗</a></article>)}</div><p className="muted my-6 text-xs">User principal, token printing and unliquidated reward prices are NOT realized net revenue. Returnable user LP must not be invested by the Treasury.</p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{SNAKE_INSIGHTS.map((r) => <article key={r.title} className="panel p-5"><div className="flex justify-between gap-2"><span className="chip chip-gold">{r.verdict}</span><span className="muted text-[10px]">{r.status}</span></div><h4 className="font-display mt-4 text-2xl">{r.title}</h4><p className="muted mt-3 text-xs">{r.summary}</p><p className="panel-soft mt-3 p-3 text-xs"><b className="gold">For Sex Tomb: </b>{r.sexTomb}</p><p className="mt-3 text-xs text-[#ff9ca7]">⚠ {r.warning}</p><a className="pink mt-3 inline-block text-xs underline" href={r.sourceUrl} target="_blank" rel="noreferrer">{r.sourceLabel} ↗</a></article>)}</div>
      <div className="panel mt-6 grid gap-5 p-6 lg:grid-cols-2"><div><p className="eyebrow">Educational stress test · NOT active policy</p><h3 className="font-display mt-2 text-3xl">What if minting followed net ETH inflows?</h3><p className="muted mt-3 text-xs leading-relaxed">This is OUR illustrative constraint, not Snake&apos;s exact formula. Only genuinely new, realized ETH revenue counts — not Treasury shares/LP, deposits or fresh SEX mint.</p><div className="mt-4 grid gap-3 sm:grid-cols-3"><label className="muted text-xs">Illustrative SEX supply<input className="mt-1" type="number" min="0" max="1000000000" value={snakeSupply} onChange={(e) => setSnakeSupply(Math.max(0, Math.min(1000000000, Number(e.target.value) || 0)))} /></label><label className="muted text-xs">New net ETH / epoch<input className="mt-1" type="number" min="0" max="1000000" step="0.01" value={snakeRevenueEth} onChange={(e) => setSnakeRevenueEth(Math.max(0, Math.min(1000000, Number(e.target.value) || 0)))} /></label><label className="muted text-xs">TWAP / target (demo)<input className="mt-1" type="number" min="0" max="100" step="0.01" value={snakeTwap} onChange={(e) => setSnakeTwap(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} /></label></div></div><div><div className="grid grid-cols-2 gap-2"><Metric label="Existing cap" value={`${fmt(snakeModel.currentCapSex, 0)} SEX`} /><Metric label="Covered by new ETH" value={`${fmt(snakeModel.revenueCoverableSex, 0)} SEX`} /></div><div className="panel-soft mt-3 p-5"><p className="eyebrow">Hypothetical double-limit mint</p><p className="font-display pink mt-2 text-4xl">{fmt(snakeModel.hypotheticalMintSex, 0)} SEX</p><p className="muted mt-1 text-xs">{snakeModel.eligibleAbovePeg ? "Still not a backing or redemption guarantee." : "TWAP below 1.03×: zero."}</p></div></div></div>
    </Section>

    <Section id="security" kicker="07 / Hardening" title="A plan, not a security certificate." intro="Known historical model risks and proposed mitigations. The prototypes compile, but security, custody and monetary behavior have NOT been independently audited.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{state.fixes.map((f) => <article key={f.code} className="panel p-5"><div className="flex justify-between"><span className="font-mono text-xs gold">{f.code}</span><span className={f.severity === "Critical" ? "chip chip-red" : "chip chip-pink"}>{f.severity}</span></div><h3 className="font-display mt-3 text-xl">{f.title}</h3><p className="muted mt-3 text-xs"><b className="text-[#ff9ca7]">Risk: </b>{f.originalRisk}</p><p className="muted mt-3 text-xs"><b className="gold">Design: </b>{f.mitigation}</p><p className="pink mt-3 text-[10px] uppercase tracking-widest">{f.status}</p></article>)}</div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.5fr]"><div className="panel p-5"><p className="eyebrow">Illustrative source excerpts</p>{CONTRACT_SNIPPETS.map((s, i) => <button key={s.name} onClick={() => setSnippet(i)} className={`panel-soft mt-3 block w-full p-3 text-left text-xs ${snippet === i ? "!border-[#ff4d60]" : ""}`}>{s.name}</button>)}<p className="muted mt-5 text-xs">Contracts in /contracts are experimental. Deploy.s.sol deliberately reverts. An independent audit and risk review are mandatory before any real use.</p></div><div><pre className="code-block"><code>{CONTRACT_SNIPPETS[snippet].code}</code></pre></div></div>
    </Section>

    <Section id="docs" kicker="08 / Documentation" title="Read the small print." intro="Protocol design, a numerical testnet baseline, liquidity-owner fee economics, launch blockers and high-risk disclosures. These documents are available even if the demo database is offline.">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]"><div className="panel h-fit p-3">{state.documents.map((d) => <button key={d.slug} onClick={() => setDocSlug(d.slug)} className={`block w-full rounded-xl px-4 py-3 text-left ${docSlug === d.slug ? "bg-[#ff4d60]/10 text-[#ff4d60]" : "hover:bg-white/[.03]"}`}><p className="font-display text-base">{d.title}</p><p className="muted mt-1 text-[10px] uppercase tracking-widest">{d.category}</p></button>)}</div><div className="panel min-h-[520px] p-7 sm:p-10"><span className="chip chip-gold">{doc.category}</span><h3 className="font-display mt-5 text-4xl">{doc.title}</h3><p className="gold mt-3 text-sm italic">{doc.summary}</p><div className="my-7 h-px bg-[#3a2230]" /><DocBody doc={doc} /></div></div>
    </Section>

    <Section id="launch" kicker="09 / Launch preparation" title="The gates come before Genesis." intro="Numerical decisions are testnet baselines, not a working launch. All eight go/no-go conditions remain open until backed by verified contracts, funding, independent testing and legal review.">
      <div role="alert" className="rounded-2xl border border-[#ff4d60]/50 bg-[#7d142a]/25 p-5"><p className="font-display text-2xl">NO-GO for real deposits or mainnet</p><p className="muted mt-2 text-sm leading-relaxed">The deploy script intentionally reverts. A refund contract, ETH-equivalent caps, initial market funding and independent audit do not exist. Never send real funds to the demo.</p><button className="btn btn-ghost mt-4" onClick={() => { setDocSlug("launch-readiness"); go("docs"); }}>Open full launch specification →</button></div>
      <div className="mt-6 grid gap-5 lg:grid-cols-2"><div className="panel p-6"><p className="eyebrow">Venue decision · dated volume evidence</p><h3 className="font-display mt-2 text-3xl">{DEX_DECISION.venue} · proposed v2 LPs</h3><p className="muted mt-3 text-sm">{DEX_DECISION.volumeSnapshot}</p><p className="panel-soft mt-4 p-4 text-xs leading-relaxed">{DEX_DECISION.caveat}</p><p className="muted mt-3 break-all text-xs">Published mainnet v2 factory: <span className="gold font-mono">{DEX_DECISION.factoryMainnet}</span></p><p className="mt-3 text-xs leading-relaxed text-[#ff9ca7]">⚠ {DEX_DECISION.testnetStatus}</p><div className="mt-4 flex gap-4 text-xs"><a className="pink underline" href={DEX_DECISION.volumeSource} target="_blank" rel="noreferrer">Volume source ↗</a><a className="pink underline" href={DEX_DECISION.deploymentSource} target="_blank" rel="noreferrer">Official deployment ↗</a></div></div>
      <div className="panel p-6"><p className="eyebrow">Genesis close · numerical testnet model</p><h3 className="font-display mt-2 text-3xl">SEX supply and emission ceilings</h3><label className="muted mt-4 block text-xs">Illustrative verified ETH equivalent at close: <span className="gold">{previewRaisedEth} ETH</span><input className="mt-3" type="range" min="0" max="100" step="1" value={previewRaisedEth} onChange={(e) => setPreviewRaisedEth(Number(e.target.value))} /></label><div className="mt-4 grid grid-cols-2 gap-2"><Metric label="Initial escrow max" value="31,500 SEX" sub="locked before release; no ETH backing" /><Metric label="Liquidity SEX at target" value={`${fmt(preview.seedSexAtTarget, 0)} SEX`} sub="SEX/WETH + SEX/USDC, 50/50 model" /><Metric label="Genesis rewards" value={`${fmt(preview.rewardSex, 0)} SEX`} sub="42 epochs · 60% close / 40% vest" /><Metric label="Unused escrow" value={`${fmt(preview.unusedEscrowSex, 0)} SEX`} sub="must be burned by audited rules" /></div><p className={`mt-4 text-xs ${preview.successful ? "gold" : "pink"}`}>{preview.successful ? "Projected thresholds met, NOT launch approval." : "At close: zero rewards; fee-free original-asset refund REQUIRED, not implemented."}</p><p className="muted mt-3 text-xs leading-relaxed">Supply at the 10 ETH minimum: ~3,350 illustrative circulating SEX after 60% rewards become liquid; at 100 ETH: ~29,500. Maximum expansion above peg would be ~50.25 or ~442.5 SEX per 8h, respectively, never a guaranteed print. The required ETH/USDC sides of initial pairs must be funded separately and are NOT available in the demo.</p></div></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2"><div className="panel p-6"><p className="eyebrow">Post-Genesis share schedule · draft</p><h3 className="font-display mt-2 text-2xl">70,000 PUSSYSHARE cap</h3><p className="muted mt-3 text-xs leading-relaxed">1,000 share liquidity seed + 69,000 farm reward shares over {GENESIS_DESIGN.shareFarmDays} days (3 years), only after a successful Genesis. Approximately {fmt(softCase.shareFarmPerDay, 3)} shares/day or {fmt(softCase.shareFarmPerEpoch, 3)} shares per 8-hour epoch; proposed 60% SEX/WETH LP farm and 40% PUSSYSHARE/WETH LP farm. Share market price is not pegged and no team allocation is proposed.</p></div>
      <div className="panel p-6"><p className="eyebrow">Do LP fees go to Treasury?</p><h3 className="font-display mt-2 text-2xl">Only on Treasury-owned LP</h3><p className="muted mt-3 text-xs">Traders pay 0.30% on v2 swaps. If the Uniswap fee switch applies, LPs receive 0.25% and Uniswap receives 0.05% — that protocol cut is NOT Sex Tomb income. Verify live factory settings. V2 fees grow inside the pair, not as a direct cash payout.</p><div className="mt-3 grid grid-cols-2 gap-3"><label className="muted text-xs">SEX pool volume / day (ETH value)<input className="mt-1" type="number" min="0" max="1000000" step="0.1" value={dailyPairVolumeEth} onChange={(e) => setDailyPairVolumeEth(Math.max(0, Math.min(1000000, Number(e.target.value) || 0)))} /></label><label className="muted text-xs">Treasury-owned LP share (%)<input className="mt-1" type="number" min="0" max="100" step="1" value={treasuryLpPct} onChange={(e) => setTreasuryLpPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))} /></label></div><p className="gold mt-3 text-xl font-display">{fmt(lpModel.hypotheticalTreasuryFeeEthPerDay, 6)} ETH/day equivalent</p><p className="muted mt-2 text-[11px] leading-relaxed">Gross illustration at {lpModel.lpFeeBps} bps to LPs. User-held LP fees belong economically to users; Treasury starts at 0% ownership in this demo. Swap volume on all Uniswap markets does NOT imply volume in our SEX pair. LP value may decline more than fees earned.</p><button className="pink mt-3 text-xs underline" onClick={() => { setDocSlug("lp-fees"); go("docs"); }}>Read fee ownership details →</button></div></div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{LAUNCH_GATES.map((g) => <article key={g.code} className="panel p-5"><div className="flex items-center justify-between gap-2"><span className="font-mono text-xs gold">{g.code}</span><span className="chip chip-red !text-[9px]">{g.priority}</span></div><h3 className="font-display mt-3 text-xl">{g.title}</h3><p className="muted mt-3 text-xs"><b className="text-[#ff9ca7]">Now: </b>{g.current}</p><p className="muted mt-3 text-xs"><b className="gold">Required: </b>{g.requirement}</p></article>)}</div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_.8fr]"><div className="relative space-y-3 border-l border-[#3a2230] pl-7">{state.steps.map((s) => <article key={s.id} className="panel relative p-5"><span className="absolute -left-[35px] top-5 grid h-7 w-7 place-items-center rounded-full border border-[#d9ad63]/50 bg-[#0a0709] font-mono text-xs gold">{s.stepNo}</span><span className="chip chip-gold !text-[9px]">{s.phase}</span><span className="muted ml-2 text-[11px]">{s.duration}</span><h3 className="font-display mt-3 text-2xl">{s.title}</h3><p className="muted mt-3 text-xs leading-relaxed">{s.detail}</p></article>)}</div><div className="space-y-5"><div className="panel p-6"><p className="eyebrow">Network details</p><div className="mt-4 space-y-2 text-xs">{[["Mainnet", String(CHAIN.chainId)], ["Testnet", String(CHAIN.testnetChainId)], ["Gas", "ETH"], ["Peg", PEG.label], ["Explorer", CHAIN.explorer]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-[#3a2230] py-2"><span className="muted">{k}</span><span className="break-all text-right">{v}</span></div>)}</div></div><div className="panel p-6"><p className="eyebrow">FAQ</p><div className="mt-4 space-y-2">{FAQ.map((f, i) => <div key={i} className="panel-soft"><button className="flex w-full justify-between gap-3 px-4 py-3 text-left text-xs" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}><span>{f.q}</span><span className="gold">{openFaq === i ? "−" : "+"}</span></button>{openFaq === i && <p className="muted px-4 pb-4 text-xs leading-relaxed">{f.a}</p>}</div>)}</div></div></div></div>
    </Section>

    <Section id="social" kicker="10 / Communications" title="Social kit · the curtain is still closed." intro="Five downloadable cinematic, non-explicit campaign images plus English pre-launch captions. Never present these as an invitation to invest or deposit into a live contract.">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{SOCIAL_ASSETS.map((a) => <article key={a.path} className="panel overflow-hidden p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={a.path} alt={a.alt} className="max-h-[360px] w-full rounded-xl bg-[#0a0709] object-contain" />
        <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-2 pt-4"><div><p className="font-display text-lg">{a.label}</p><p className="muted text-[11px]">PNG · {a.format}</p></div><a className="btn btn-ghost !px-4 !py-2 !text-[10px]" href={a.path} download>Download PNG ↓</a></div>
      </article>)}</div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">{SOCIAL_COPY.map((post) => <article key={post.label} className="panel p-5"><div className="flex justify-between gap-3"><p className="eyebrow">{post.label}</p><button className="btn btn-ghost !px-4 !py-2 !text-[10px]" onClick={() => copySocial(post.label, post.text)}>{copiedPost === post.label ? "Copied ✓" : "Copy text"}</button></div><textarea readOnly value={post.text} aria-label={`Draft caption: ${post.label}`} className="mt-4 min-h-44 w-full resize-y text-xs leading-relaxed" /></article>)}</div>
      <div className="panel-soft mt-5 p-5 text-xs leading-relaxed text-[#f2c5c8]">⚠ Use only verified statements. Do not promise an APY, a guaranteed peg, a launch date, audit completion or any official affiliation. Do not solicit deposits. The source files and publication rules are in SOCIAL_KIT.md.</div>
    </Section>

    <footer className="border-t border-[#3a2230] px-5 py-12 sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl"><div className="grid gap-8 md:grid-cols-2"><div><p className="font-display text-3xl">Sex <span className="pink italic">Tomb</span></p><p className="muted mt-3 text-xs leading-relaxed">Independent experimental concept. Not affiliated with Robinhood Markets, Pons Labs, Tomb Finance or Snake Finance. No live deposits, audited launch or guaranteed returns.</p><p className="mt-3 text-xs text-[#ff9ca7]">Very high risk. Treasury single-key custody is a material risk. Never send funds to a demo address.</p></div><div className="text-xs muted"><p className="eyebrow">References</p><div className="mt-3 flex flex-col gap-2"><a href={CHAIN.docs} target="_blank" rel="noreferrer">Robinhood Chain documentation ↗</a><a href={DEX_DECISION.volumeSource} target="_blank" rel="noreferrer">DefiLlama DEX volumes ↗</a><a href={DEX_DECISION.feeSource} target="_blank" rel="noreferrer">Uniswap fee documentation ↗</a><a href="https://docs.tomb.com/faq-1" target="_blank" rel="noreferrer">Historical Tomb FAQ ↗</a></div></div></div><p className="muted mt-10 border-t border-[#3a2230] pt-5 text-[11px]">© Sex Tomb concept · For research only · Not financial advice.</p></div></footer>
    {toast && <div role="status" className="fixed bottom-6 left-1/2 z-50 w-[min(92vw,480px)] -translate-x-1/2 rounded-2xl border border-[#d9ad63]/60 bg-[#190f16] px-5 py-4 text-center text-xs shadow-2xl">{toast}</div>}
  </div>;
}
