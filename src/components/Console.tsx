"use client";

import { useMemo, useState } from "react";
import { CHAIN, CONTRACT_SNIPPETS, DAO_FEE_POLICY, FAQ, GENESIS_THRESHOLDS, NFT_PRICING, PENALTY_POLICY, PEG, REFERRAL_POLICY, ROOMS, TAX_POLICY, TOKENS } from "@/lib/content";
import {
  RECOMMENDED_PARAMS,
  explainMasonryPenalty,
  routeFeeToTreasury,
  bestNftCombos,
  comboStats,
  fmt,
  optimize,
  scoreParams,
  type SimParams,
} from "@/lib/engine";
import type { AppState, DocRow } from "@/lib/types";

type OptimizeResult = ReturnType<typeof optimize>;

const NAV = [
  ["dashboard", "Dashboard"],
  ["tokens", "Token Set"],
  ["rooms", "Stanze"],
  ["genesis", "Genesis"],
  ["referral", "Referral"],
  ["nft", "NFT · fase 2"],
  ["lab", "Parametri"],
  ["security", "Sicurezza"],
  ["docs", "Documenti"],
  ["launch", "Piano di lancio"],
] as const;

function Section({
  id,
  kicker,
  title,
  intro,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 px-5 py-16 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <p className="eyebrow">{kicker}</p>
        <h2 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">{title}</h2>
        {intro && <p className="muted mt-4 max-w-3xl text-[15px] leading-relaxed">{intro}</p>}
        <div className="mt-9">{children}</div>
      </div>
    </section>
  );
}

function DocBody({ doc }: { doc: DocRow }) {
  const lines = doc.body.split("\n");
  return (
    <div className="space-y-3">
      {lines.map((line, i) => {
        if (line.startsWith("## "))
          return <h4 key={i} className="font-display gold mt-6 text-xl">{line.slice(3)}</h4>;
        if (line.startsWith("- "))
          return <p key={i} className="muted pl-4 text-sm leading-relaxed">• {line.slice(2)}</p>;
        if (!line.trim()) return null;
        return <p key={i} className="muted text-sm leading-[1.8]">{line}</p>;
      })}
    </div>
  );
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="panel-soft px-5 py-4">
      <p className="eyebrow !text-[9px]">{label}</p>
      <p className="font-display mt-2 text-2xl">{value}</p>
      {sub && <p className="muted mt-1 text-[11px]">{sub}</p>}
    </div>
  );
}

export default function Console({ initialState }: { initialState: AppState }) {
  const [state, setState] = useState<AppState>(initialState);
  const [params, setParams] = useState<SimParams>(RECOMMENDED_PARAMS);
  const [active, setActive] = useState<string>("dashboard");
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string>("");
  const [optResults, setOptResults] = useState<OptimizeResult | null>(null);
  const [docSlug, setDocSlug] = useState("overview");
  const [snippet, setSnippet] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [pledge, setPledge] = useState({ wallet: "", poolSymbol: "SEX-ETH", amount: "0.2", referralCode: "" });
  const [refWallet, setRefWallet] = useState("");
  const [exampleHours, setExampleHours] = useState(48);
  const [exampleAmount, setExampleAmount] = useState(100);

  const score = useMemo(() => scoreParams(params), [params]);
  const penaltyExample = explainMasonryPenalty(exampleAmount, exampleHours, params.penaltyStartPct, params.penaltyDecayHours);
  const feeExample = routeFeeToTreasury(penaltyExample.fee);
  const combo = useMemo(() => comboStats(params.nftSlugs), [params.nftSlugs]);
  const best = state.bestCombos.length ? state.bestCombos : bestNftCombos(1);
  const doc = state.documents.find((d) => d.slug === docSlug) ?? state.documents[0];
  const totalPledged = state.totalRaised;
  const nftRevenueEth = state.nfts.reduce((s, n) => s + n.priceEth * n.supply, 0);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4600);
  };
  const refresh = async () => {
    const r = await fetch("/api/state", { cache: "no-store" });
    if (r.ok) setState((await r.json()) as AppState);
  };
  const go = (id: string) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const setField = (key: keyof SimParams, value: number) => setParams((p) => ({ ...p, [key]: value }));
  const toggleSwitch = (key: string) =>
    setParams((p) => ({
      ...p,
      enabledSwitches: p.enabledSwitches.includes(key)
        ? p.enabledSwitches.filter((s) => s !== key)
        : [...p.enabledSwitches, key],
    }));

  const post = async (url: string, body: unknown, key: string) => {
    setBusy(key);
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await r.json()) as { ok?: boolean; error?: string; state?: AppState; results?: OptimizeResult };
      if (!r.ok || data.ok === false) throw new Error(data.error ?? "Richiesta fallita");
      if (data.state) setState(data.state);
      if (data.results) setOptResults(data.results);
      return data;
    } catch (e) {
      notify(`Errore: ${(e as Error).message}`);
      return null;
    } finally {
      setBusy(null);
    }
  };

  const runOptimize = async () => {
    const d = await post("/api/optimize", {}, "opt");
    if (d) notify("Simulazione completata: epoch 8h e lock share 48h sono fissi; gli altri parametri sono ipotesi.");
  };
  const saveSim = async () => {
    const d = await post("/api/simulate", { params, label: "Simulazione console" }, "sim");
    if (d) {
      await refresh();
      notify("Simulazione salvata nel database.");
    }
  };
  const saveProposal = async () => {
    const d = await post(
      "/api/proposals",
      {
        switches: params.enabledSwitches,
        title: "Proposta interruttori di sicurezza",
        note: `Destinazione fee fissa: 100% wallet Tesoreria DAO. ${params.enabledSwitches.length}/8 interruttori proposti; la proposta non cambia il wallet né esegue operazioni.`, 
      },
      "prop",
    );
    if (d) notify("Proposta registrata (non attivata di default).");
  };
  const submitPledge = async () => {
    const d = await post("/api/pledge", pledge, "pledge");
    if (d) notify("Pledge dimostrativo registrato. Cap 5% per wallet e tetti per pool applicati.");
  };

  const createReferral = async () => {
    const d = await post("/api/referral", { wallet: refWallet }, "referral");
    if (d) { await refresh(); notify("Codice demo generato. Condividilo con un invitato prima del suo primo pledge."); }
  };

  const minPct = Math.min(100, (totalPledged / GENESIS_THRESHOLDS.minTotalEth) * 100);
  const maxPct = Math.min(100, (totalPledged / GENESIS_THRESHOLDS.maxTotalEth) * 100);
  const poolsReady = state.pools.every((p) =>
    state.rewardShares.filter((r) => r.poolSymbol === p.symbol).reduce((sum, r) => sum + r.amount, 0) >= p.minEth,
  );

  return (
    <div className="min-h-screen">
      <div className="app-bg" />

      {/* NAV */}
      <header className="sticky top-0 z-40 border-b border-[#3a2230]/70 bg-[#0a0709]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-3 sm:px-8 lg:px-12">
          <button onClick={() => go("dashboard")} className="flex shrink-0 items-center gap-3 text-left">
            <span className="font-display grid h-9 w-9 place-items-center rounded-full border border-[#d9ad63]/60 text-lg text-[#ff4d60]">S</span>
            <span>
              <span className="font-display block text-xl leading-none tracking-tight">Sex Tomb</span>
              <span className="eyebrow !text-[8px]">Robinhood Chain · 4663 · peg 0,001 ETH</span>
            </span>
          </button>
          <nav className="ml-auto hidden items-center gap-5 xl:flex">
            {NAV.map(([id, label]) => (
              <button key={id} onClick={() => go(id)} className={`nav-link ${active === id ? "active" : ""}`}>{label}</button>
            ))}
          </nav>
          <a className="chip chip-pink hidden shrink-0 sm:inline-block" href={CHAIN.docs} target="_blank" rel="noreferrer">Chain docs ↗</a>
        </div>
        <div className="flex gap-4 overflow-x-auto px-5 pb-2 xl:hidden">
          {NAV.map(([id, label]) => (
            <button key={id} onClick={() => go(id)} className={`nav-link shrink-0 ${active === id ? "active" : ""}`}>{label}</button>
          ))}
        </div>
      </header>

      {/* HERO */}
      <section id="dashboard" className="scroll-mt-20 px-5 pb-4 pt-14 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="chip chip-gold">Cinematic seigniorage · concept</span>
              <span className="chip chip-red">Rischio molto alto</span>
              <span className="chip">MIT fork · hardened</span>
            </div>
            <p className="eyebrow mt-9">Una storia di peg, desiderio e liquidità</p>
            <h1 className="font-display mt-4 text-[clamp(3.6rem,9vw,8.5rem)] leading-[.86]">
              SEX <span className="pink italic">TOMB</span>
            </h1>
            <p className="font-display gold mt-5 text-xl italic sm:text-2xl">“{PEG.label} — il peg è un obiettivo, non una promessa.”</p>
            <p className="muted mt-6 max-w-2xl text-[15px] leading-[1.85]">
              Fork irriverente del modello Tomb Finance su <span className="gold">Robinhood Chain</span> (Arbitrum Orbit, chain ID 4663, gas ETH).
              <span className="text-[#f5e9df]"> $SEX</span> insegue 0,001 ETH, <span className="text-[#f5e9df]">$PUSSYSHARE</span> raccoglie l&apos;espansione,
              <span className="text-[#f5e9df]"> $DICKBOND</span> assorbe la contrazione. Estetica cinematografica cartoonizzata, zero contenuti espliciti,
              rischi storici documentati, prototipi Solidity non auditati e test sperimentali.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button className="btn btn-primary" onClick={() => go("lab")}>Calcola la combinazione ideale →</button>
              <button className="btn btn-ghost" onClick={() => go("launch")}>Step del lancio</button>
            </div>
            <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Metric label="Epoch" value="8 ore" sub="ciclo monetario fisso" />
              <Metric label="Ritiro share" value="48 ore" sub="6 epoch · $PUSSYSHARE" />
              <Metric label="Claim reward" value="24 ore" sub="3 epoch · $SEX" />
              <Metric label="Penalty?" value="Ipotesi" sub="6%→0 dopo lo sblocco" />
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[420px]">
            <div className="poster-frame relative rotate-[1.5deg]">
              <span className="letterbox top-0" />
              <span className="letterbox bottom-0" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/hero-poster.jpg" alt="Poster cinematografico non esplicito di Sex Tomb: lapide art-deco con bacio stilizzato e sipario di velluto" className="block aspect-[2/3] w-full rounded-[2px] object-cover" />
              <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
                <span className="chip chip-gold !bg-[#0a0709]/85">SEX TOMB · GENESIS REEL 001</span>
              </div>
            </div>
            <div className="panel absolute -bottom-7 -left-6 hidden max-w-[230px] p-4 sm:block">
              <p className="eyebrow !text-[9px]">Doppio oracolo</p>
              <p className="mt-1 text-sm">TWAP 30 min + feed indipendente, deviazione max 2%.</p>
            </div>
          </div>
        </div>
      </section>

      {/* DISCLAIMER STRIP */}
      <div className="mx-auto mt-8 max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#d61b35]/50 bg-[#d61b35]/10 px-6 py-5 sm:flex-row sm:items-center">
          <span className="chip chip-red shrink-0">⚠ Disclaimer</span>
          <p className="text-[13px] leading-relaxed text-[#f0cfd4]">
            <b>Rischio molto alto, puoi perdere tutto.</b> $SEX non è una stablecoin collateralizzata: il peg a 0,001 ETH è algoritmico e può rompersi in modo permanente.
            Uscite anticipate: lock 24h in genesis, exit tax 10%→0 in 7 giorni. Nessuna affiliazione con Robinhood, Pons o Tomb Finance.
          </p>
          <button className="btn btn-ghost shrink-0 !px-4 !py-2 !text-[10px]" onClick={() => { setDocSlug("disclaimer"); go("docs"); }}>Leggi tutto</button>
        </div>
      </div>

      {/* TOKENS */}
      <Section id="tokens" kicker="01 / Il set" title="Solo tre token. Tutto il resto è superfluo." intro="Rimangono i tre ruoli essenziali: TOMB → SEXTOMB ($SEX), TSHARE → $PUSSYSHARE, TBOND → $DICKBOND. Nessun token aggiuntivo per referral, ricevute o NFT. Il peg obiettivo è 1 $SEX = 0,001 ETH.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TOKENS.map((t) => (
            <div key={t.ticker} className="panel group relative overflow-hidden p-6">
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#ff4d60]/10 blur-2xl transition group-hover:bg-[#ff4d60]/25" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-3xl">{t.ticker}</p>
                  <p className="eyebrow mt-1 !text-[9px]">{t.name}</p>
                </div>
                <span className={`chip ${t.accent === "gold" ? "chip-gold" : t.accent === "red" ? "chip-red" : t.accent === "cyan" ? "chip" : "chip-pink"}`}>{t.role}</span>
              </div>
              <div className="mt-5 space-y-2 border-y border-[#3a2230]/70 py-4 text-[12px]">
                <p className="flex justify-between gap-3"><span className="muted">Mapping</span><span className="text-right">{t.maps}</span></p>
                <p className="flex justify-between gap-3"><span className="muted">Peg</span><span className="gold text-right">{t.peg}</span></p>
                <p className="flex justify-between gap-3"><span className="muted">Supply</span><span className="text-right">{t.supply}</span></p>
              </div>
              <p className="muted mt-4 text-[13px] leading-relaxed">{t.blurb}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="rooms" kicker="02 / Le stanze" title="Benvenuto nel lato rosso del protocollo" intro="Le stanze sostituiscono Crypt, Masonry e Treasury del vecchio Tomb con nomi a tema. Niente immagini esplicite: solo cinema noir, velluto e neon rosso.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ROOMS.map((room) => <div key={room.name} className="panel overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={room.image} alt={`Scena cinematografica non esplicita: ${room.name}`} className="h-44 w-full object-cover" />
            <div className="p-5"><p className="eyebrow text-[#ff4b62]">{room.role}</p><h3 className="font-display mt-2 text-2xl text-[#fff1ed]">{room.name}</h3><p className="muted mt-2 text-xs leading-relaxed">{room.description}</p></div>
          </div>)}
        </div>
      </Section>

      {/* GENESIS */}
      <Section id="genesis" kicker="02 / Bootstrap" title="Genesis: 5 pool, soglie minime e massime" intro="Sì: nessuna espansione e nessun peg attivo all'inizio. Cinque pool concentrate (nove erano troppe: liquidità frammentata) con USDC come rampa in dollaro. Cap 5% per wallet attivo, soft cap 10 ETH e hard cap 100 ETH.">
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[12px]">
              <thead className="border-b border-[#3a2230] text-[10px] uppercase tracking-[.14em] muted">
                <tr><th className="px-5 py-4">Pool</th><th className="px-3 py-4">Peso</th><th className="px-3 py-4">Lock</th><th className="px-3 py-4">Boost</th><th className="px-3 py-4">Min / Max</th><th className="px-3 py-4">Rischio</th></tr>
              </thead>
              <tbody>
                {state.pools.map((p) => (
                  <tr key={p.id} className="border-b border-[#3a2230]/40 hover:bg-white/[.025]">
                    <td className="px-5 py-4">
                      <p className="font-display text-[15px]">{p.name}</p>
                      <p className="muted mt-1 text-[10px]">{p.pair} · {p.kind} {p.core && <span className="gold">· CORE</span>}</p>
                      <p className="muted mt-2 max-w-[280px] text-[11px] leading-snug">{p.note}</p>
                    </td>
                    <td className="px-3 py-4">
                      <span className="gold font-semibold">{p.allocationPct}%</span>
                      <div className="bar-track mt-2 w-20"><div className="bar-fill" style={{ width: `${p.allocationPct * 3}%` }} /></div>
                    </td>
                    <td className="px-3 py-4">{p.lockHours}h</td>
                    <td className="px-3 py-4">+{(p.boostBps / 100).toFixed(2)}%</td>
                    <td className="px-3 py-4"><span className="muted">{p.minEth}</span> / <span className="gold">{p.maxEth} ETH</span></td>
                    <td className="px-3 py-4"><span className={p.risk === "Molto alto" ? "chip chip-red" : p.risk === "Basso" ? "chip chip-gold" : "chip"}>{p.risk}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="border-t border-[#3a2230] px-5 py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="eyebrow">Raccolta genesis · simulazione (non fondi reali)</p>
                <p className="text-[12px]">
                  <span className="font-display pink text-2xl">{fmt(totalPledged, 1)}</span>
                  <span className="muted"> / min {GENESIS_THRESHOLDS.minTotalEth} ETH · max {GENESIS_THRESHOLDS.maxTotalEth} ETH</span>
                </p>
              </div>
              <div className="bar-track mt-4 h-2"><div className="bar-fill" style={{ width: `${maxPct}%` }} /></div>
              <div className="mt-2 flex justify-between text-[11px]">
                <span className={minPct >= 100 ? "gold" : "muted"}>Soft cap {minPct.toFixed(0)}% {minPct >= 100 && poolsReady ? "✓ soglie demo raggiunte (audit e oracoli comunque necessari)" : "→ servono 10 ETH + minimi di tutte le pool"}</span>
                <span className="muted">Tetto {maxPct.toFixed(0)}% → oltre: pool chiuse</span>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="panel p-6">
              <p className="eyebrow">Simula un pledge</p>
              <h3 className="font-display mt-2 text-2xl">Registra liquidità</h3>
              <p className="muted mt-2 text-[12px] leading-relaxed">Demo senza wallet firmato: 1 unità = 1 ETH equivalente dichiarato, non verificato da oracle. Cap 5% per pool e hard cap globale 100 ETH sono applicati alla demo. Nessuna raccolta reale. Nessun wallet firmato o oracle: i referral e i pledge non sono affidabili per distribuire token.</p>
              <div className="mt-5 space-y-3">
                <label className="block text-[11px] uppercase tracking-widest muted">Indirizzo EVM
                  <input className="mt-1.5" placeholder="0x..." value={pledge.wallet} onChange={(e) => setPledge({ ...pledge, wallet: e.target.value })} />
                </label>
                <label className="block text-[11px] uppercase tracking-widest muted">Pool
                  <select className="mt-1.5" value={pledge.poolSymbol} onChange={(e) => setPledge({ ...pledge, poolSymbol: e.target.value })}>
                    {state.pools.map((p) => <option key={p.id} value={p.symbol}>{p.symbol} — {p.name}</option>)}
                  </select>
                </label>
                <label className="block text-[11px] uppercase tracking-widest muted">Importo (unità LP, pari a ETH)
                  <input className="mt-1.5" type="number" min="0" value={pledge.amount} onChange={(e) => setPledge({ ...pledge, amount: e.target.value })} />
                </label>
                <label className="block text-[11px] uppercase tracking-widest muted">Codice referral (facoltativo, solo al primo pledge)
                  <input className="mt-1.5" placeholder="RED-..." value={pledge.referralCode} onChange={(e) => setPledge({ ...pledge, referralCode: e.target.value })} />
                </label>
                <button className="btn btn-primary w-full" disabled={busy === "pledge"} onClick={submitPledge}>
                  {busy === "pledge" ? "Registrazione…" : "Registra pledge demo →"}
                </button>
              </div>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">$PONS e USDC nella genesis</p>
              <p className="muted mt-3 text-[12px] leading-[1.8]">
                <span className="gold">$PONS</span> resta pool partner (18%): è il token del launchpad Pons, ha liquidità reale su Uniswap V3/V4 di Robinhood Chain e porta utenti,
                ma è un asset terzo volatile, non affiliato a Robinhood Markets: fuori dall&apos;oracle, lock 36h, max 20% delle emissioni.
                <span className="gold"> USDC</span> (bridged) risolve la rampa in dollaro che mancava e riduce la doppia esposizione a ETH.
              </p>
              <div className="mt-4 space-y-2">
                {state.pledges.length === 0 && <p className="muted text-[11px]">Nessun pledge registrato: sii il primo della demo.</p>}
                {state.pledges.slice(0, 6).map((p) => (
                  <div key={p.id} className="panel-soft flex items-center justify-between gap-2 px-3 py-2 text-[11px]">
                    <span className="font-mono">{p.wallet.slice(0, 6)}…{p.wallet.slice(-4)}</span>
                    <span className="gold">{p.poolSymbol}</span>
                    <span>{fmt(p.amount, 2)}</span>
                    <span className="pink">+{(p.boostBps / 100).toFixed(2)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section id="referral" kicker="04 / The Red List" title="Invita. Guadagna peso, non nuove emissioni." intro="Ogni invitato distinto con pledge registrato aumenta dell'1% il peso del tuo farm nella stessa pool, fino al 10%. Il budget di reward della pool resta fisso: il tuo vantaggio diluisce leggermente le quote degli altri, senza mint aggiuntivo.">
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className="panel p-6">
            <p className="eyebrow">Genera il tuo codice · demo</p>
            <p className="muted mt-2 text-xs leading-relaxed">Inserisci un wallet completo. Un solo codice per wallet; il codice non prova che il wallet sia tuo. Non inserire seed phrase o chiavi private.</p>
            <input className="mt-5" placeholder="0x... (40 caratteri esadecimali)" value={refWallet} onChange={(e) => setRefWallet(e.target.value)} />
            <button className="btn btn-primary mt-3" onClick={createReferral} disabled={busy === "referral"}>{busy === "referral" ? "Genero…" : "Genera codice"}</button>
            {state.referralCodes.find((c) => c.wallet === refWallet.toLowerCase()) && <div className="panel-soft mt-5 p-4"><p className="eyebrow">Il tuo codice</p><p className="font-mono mt-2 break-all text-xl text-[#ff4356]">{state.referralCodes.find((c) => c.wallet === refWallet.toLowerCase())?.code}</p><p className="muted mt-2 text-xs">Inseriscilo nel modulo pledge prima del primo deposito dell&apos;invitato.</p></div>}
            <div className="mt-5 rounded-xl border border-[#9e2438] bg-[#6b1423]/20 p-4 text-xs text-[#f2c5c8]">{REFERRAL_POLICY.caution}</div>
          </div>
          <div className="panel p-6">
            <p className="eyebrow">Reward a budget fisso · prova della diluizione</p>
            <div className="panel-soft mt-4 p-4 font-mono text-xs leading-relaxed text-[#ffc2c5]">pesoᵢ = depositoᵢ × (1 + min(invitatiᵢ, 10) × 0,01)<br/>rewardᵢ = budget_pool × pesoᵢ / Σ(pesi_pool)</div>
            <p className="muted mt-3 text-xs">Esempio: due wallet con 1 ETH e 1 ETH; uno porta un invitato qualificato (+1%). Ripartizione 100 reward: <span className="text-[#ff5c70]">50,25</span> e <span className="text-[#ff5c70]">49,75</span>, non 101. I wallet Sybil possono falsare la demo: servono firma e anti-Sybil prima del mainnet.</p>
            <div className="mt-4 max-h-72 overflow-auto">
              {state.rewardShares.length === 0 && <p className="muted text-xs">Registra un pledge demo per vedere le quote normalizzate.</p>}
              {state.rewardShares.map((r) => <div key={`${r.wallet}-${r.poolSymbol}`} className="panel-soft mb-2 flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-xs"><span className="font-mono">{r.wallet.slice(0, 6)}…{r.wallet.slice(-4)}</span><span className="gold">{r.poolSymbol}</span><span>+{r.bonusPct.toFixed(0)}% ({r.qualifiedReferrals} invitati)</span><span className="text-[#ff5c70]">quota {r.sharePct.toFixed(2)}%</span></div>)}
            </div>
          </div>
        </div>
      </Section>

      {/* NFT */}
      <Section id="nft" kicker="03 / Collezione & ricavato" title="NFT: rimandiamo alla fase 2" intro="Consiglio: rimandiamo gli NFT. Per un lancio da 10–100 ETH, vendita, royalty, boost e audit NFT aggiungono costo e complessità senza aiutare il peg. Qui sono solo concept art e ipotesi di fase 2: nessuna vendita, nessun boost attivo.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {state.nfts.map((n) => {
            const picked = params.nftSlugs.includes(n.slug);
            return (
              <button key={n.id} disabled aria-label={`Concept NFT ${n.name}, non disponibile`} className={`panel group overflow-hidden p-2 text-left transition ${picked ? "!border-[#ff4d60] ring-1 ring-[#ff4d60]/40" : "hover:!border-[#d9ad63]/60"}`}>
                <div className="relative overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={n.image} alt={`NFT cartoonizzato non esplicito: ${n.name}`} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-2 top-2 chip chip-gold !bg-[#0a0709]/80 !text-[9px]">{n.rarity}</span>
                  {picked && <span className="absolute right-2 top-2 chip chip-pink !text-[9px]">✓ Selezionato</span>}
                </div>
                <div className="px-2 pb-2 pt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-display text-lg">{n.name}</p>
                    <p className="pink text-[12px] font-semibold">{n.priceEth} ETH</p>
                  </div>
                  <p className="muted mt-1 text-[11px] leading-snug">{n.description}</p>
                  <div className="mt-3 flex justify-between text-[11px]">
                    <span className="pink">+{(n.boostBps / 100).toFixed(2)}%</span>
                    <span className="gold">Sost. {n.sustain}</span>
                    <span className="muted">{n.supply}pz</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <div className="panel p-6 opacity-75">
            <p className="eyebrow">Concept NFT · non attivo</p>
            <p className="font-display mt-2 text-2xl">Nessun boost NFT nella genesis</p>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <Metric label="Boost attivo" value="0%" sub="NFT rinviati" />
              <Metric label="Sostenibilità" value={String(combo.sustainAvg)} sub="media" />
              <Metric label="Sinergie" value={String(combo.distinctSynergies)} sub="tag distinti" />
            </div>
            <div className="bar-track mt-5 h-2"><div className="bar-fill" style={{ width: `${combo.utility}%` }} /></div>
            <p className="muted mt-2 text-[11px]">Calcolo illustrativo: utility {combo.utility}/100, non applicata alle reward.</p>
          </div>
          <div className="panel p-6">
            <p className="eyebrow">Top combinazioni calcolate</p>
            <div className="mt-4 space-y-2">
              {best.map((c, i) => (
                <button key={i} disabled className="panel-soft flex w-full items-center justify-between gap-2 px-3 py-3 text-left text-[11px] hover:border-[#d9ad63]">
                  <span className="gold">#{i + 1}</span>
                  <span className="flex-1">{c.slugs.join(" + ")}</span>
                  <span className="pink">+{(c.boostBps / 100).toFixed(2)}%</span>
                  <span className="muted">S {c.sustainAvg}</span>
                </button>
              ))}
            </div>
            <p className="muted mt-4 text-[11px] leading-relaxed">L&apos;ottimizzatore massimizza boost × sostenibilità^1.35 × diversità: mix bilanciati battono le combo Legendary pure.</p>
          </div>
          <div className="panel p-6">
            <p className="eyebrow">Scenario ipotetico · {fmt(nftRevenueEth, 1)} ETH a sell-out</p>
            <div className="mt-4 space-y-3">
              {NFT_PRICING.allocations.map((a) => (
                <div key={a.key}>
                  <div className="flex justify-between text-[12px]"><span>{a.label}</span><span className="gold">{a.pct}%</span></div>
                  <div className="bar-track mt-1"><div className="bar-fill" style={{ width: `${a.pct}%` }} /></div>
                  <p className="muted mt-1 text-[10px] leading-snug">{a.why}</p>
                </div>
              ))}
            </div>
            <p className="muted mt-4 text-[11px]">Royalty {NFT_PRICING.royaltyBps / 100}% sul secondario · finestra vendita {NFT_PRICING.saleWindowDays} giorni · max {NFT_PRICING.maxPerWallet} per wallet.</p>
          </div>
        </div>
      </Section>

      {/* LAB */}
      <Section id="lab" kicker="04 / Il laboratorio" title="Parametri, DAO e penalità" intro="Epoch fissa 8h; ritiro share dopo 48h, claim reward dopo 24h. Penalty 6%→0 nelle successive 48h, cap genesis 5%. Tutte le trattenute vanno al wallet Tesoreria DAO: gli eventuali scambi o acquisti sono decisioni manuali della multisig, non funzioni automatiche. Nessun punteggio garantisce il peg.">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
          <div className="panel p-6 sm:p-8">
            <p className="eyebrow">Parametri della simulazione</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <Metric label="Epoch fissa" value="8h" />
              <Metric label="Share · 6 epoch" value="48h" />
              <Metric label="Claim · 3 epoch" value="24h" />
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {([
                ["expansionCapPct", "Cap emissione / epoch", 0.25, 5, 0.25, "% supply"],
                ["penaltyStartPct", "Penalty opzionale post-lock", 0, 20, 1, "%"],
                ["penaltyDecayHours", "Decadimento penalty post-sblocco", 12, 72, 12, "h"],
                ["exitTaxStartPct", "Exit tax iniziale", 0, 25, 1, "%"],
                ["exitTaxDays", "Decadimento exit tax", 1, 21, 1, "gg"],
              ] as const).map(([key, label, min, max, step, unit]) => (
                <label key={key} className="block">
                  <span className="flex items-baseline justify-between text-[12px]">
                    <span className="muted uppercase tracking-wider text-[10px]">{label}</span>
                    <span className="font-display pink text-lg">{params[key]} {unit}</span>
                  </span>
                  <input type="range" min={min} max={max} step={step} value={params[key]} onChange={(e) => setField(key, Number(e.target.value))} className="mt-3" />
                </label>
              ))}
            </div>
            <div className="mt-8 border-t border-[#3a2230] pt-6">
              <p className="eyebrow">Interruttori di sicurezza · cap 5% (VULN-08) già attivo</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {state.switches.map((s) => (
                  <button key={s.id} onClick={() => toggleSwitch(s.key)} className={`panel-soft px-3 py-3 text-left transition ${params.enabledSwitches.includes(s.key) ? "!border-[#d9ad63]/70 bg-[#d9ad63]/5" : ""}`}>
                    <p className="flex items-center justify-between gap-2 text-[12px]">
                      <span>{params.enabledSwitches.includes(s.key) ? "☑" : "☐"} <b>{s.label}</b></span>
                      {s.enabled && <span className="chip chip-gold !text-[8px]">attivo</span>}
                    </p>
                    <p className="muted mt-1 text-[10px] leading-snug">{s.detail}</p>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <button className="btn btn-primary" disabled={busy === "opt"} onClick={runOptimize}>{busy === "opt" ? "Calcolo…" : "Calcola combinazione ideale"}</button>
              <button className="btn btn-ghost" disabled={busy === "sim"} onClick={saveSim}>Salva simulazione</button>
              <button className="btn btn-ghost" onClick={() => { setParams(RECOMMENDED_PARAMS); notify("Parametri raccomandati caricati."); }}>Parametri iniziali</button>
              <button className="btn btn-ghost" disabled={busy === "prop"} onClick={saveProposal}>Crea proposta governance</button>
            </div>
          </div>

          <div className="space-y-5">
            <div className="panel relative overflow-hidden p-7">
              <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#ff4d60]/15 blur-3xl" />
              <p className="eyebrow">Score euristico · non prevede la tenuta del peg</p>
              <p className="font-display mt-2 text-7xl leading-none">{fmt(score.total, 1)}<span className="gold text-2xl">/100</span></p>
              <p className="mt-3 text-[13px] leading-relaxed text-[#f5e9df]">{score.verdict}</p>
              <div className="mt-6 space-y-3">
                {([
                  ["Emissioni", score.emission], ["Lock", score.lock], ["Penalty", score.penalty],
                  ["Exit tax", score.exitTax], ["Sicurezza", score.safety], ["Reattività peg", score.responsiveness],
                ] as const).map(([label, value]) => (
                  <div key={label}>
                    <div className="flex justify-between text-[11px]"><span className="muted">{label}</span><span className="gold">{value}</span></div>
                    <div className="bar-track mt-1"><div className="bar-fill" style={{ width: `${value}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <Metric label="Emissione effettiva" value={`${fmt(score.effectiveEmissionPct)}%`} sub="NFT boost disattivato" />
                <Metric label="Tetto giornaliero" value={`${fmt(score.dailyEmissionCeilingPct)}%`} sub="supply / 24h" />
              </div>
              {score.warnings.length > 0 && (
                <div className="mt-5 space-y-1">
                  {score.warnings.map((w, i) => <p key={i} className="text-[11px] text-[#ff8893]">⚠ {w}</p>)}
                </div>
              )}
            </div>
            <div className="panel p-6">
              <p className="eyebrow">Configurazione consigliata (motivata)</p>
              <div className="mt-4 space-y-2 text-[12px]">
                {[
                  ["Peg", "1 $SEX = 0,001 ETH — cifre leggibili, logica invariata"],
                  ["Epoch", "8h fisse — il Tomb storico usava 6h per epoch"],
                  ["Cap emissione", "1,50% / epoch — ~4,5% supply/giorno massimo"],
                  ["Lock share", "6 epoch × 8h = 48h per ritirare $PUSSYSHARE"],
                  ["Claim reward", "3 epoch × 8h = 24h per richiedere $SEX"],
                  ["Penalty", "6%→0 tra 48h e 96h, 100% share trattenute al wallet DAO"],
                  ["Exit tax", "10% → 0 in 7 giorni; 100% al wallet DAO"],
                  ["Genesis", "min 10 / max 100 ETH equivalenti, cap 5% per pool/wallet"],
                ].map(([k, v]) => (
                  <div key={k} className="panel-soft px-4 py-3"><b className="gold">{k}</b><span className="muted"> — {v}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Unified DAO treasury fee policy: no on-chain trading or arbitrary split. */}
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="panel p-6">
            <p className="eyebrow">Una sola destinazione · Tesoreria DAO</p>
            <h3 className="font-display mt-2 text-3xl">100% al wallet DAO</h3>
            <p className="muted mt-3 text-sm leading-relaxed">{DAO_FEE_POLICY.note}</p>
            <div className="panel-soft mt-5 p-4">
              <p className="gold text-xs font-semibold">{TAX_POLICY.name}</p>
              <p className="muted mt-2 text-xs leading-relaxed">{TAX_POLICY.note} La fee esce dalla pool come LP/asset versato: nessuna conversione o acquisto $SEX automatico.</p>
            </div>
            <div className="panel-soft mt-3 p-4">
              <p className="gold text-xs font-semibold">Dopo il lancio: decisioni manuali</p>
              <p className="muted mt-2 text-xs leading-relaxed">La DAO potrà accumulare $PUSSYSHARE togliendola dal mercato, scegliere di comprare $SEX quando reputa utile sostenere il peg, oppure valutare altri impieghi. La UI non promette buyback né garantisce il peg. Il wallet destinatario è immutabile nel prototipo: un futuro cambio richiede governance, audit e migrazione esplicita.</p>
            </div>
            <p className="mt-4 text-xs text-[#ff8893]">{DAO_FEE_POLICY.caution}</p>
          </div>
          <div className="panel p-6">
            <p className="eyebrow">{PENALTY_POLICY.name}</p>
            <p className="muted mt-3 text-xs leading-relaxed">Tomb storico non aveva questa tassa. Nel design Sex Tomb, prima dell&apos;ora 48 le share sono bloccate. Poi la penalty scende dal 6% allo 0% nell&apos;arco delle successive 48h. I reward $SEX non vengono tassati da questa regola.</p>
            <div className="panel-soft mt-4 p-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="muted text-xs">Share che vuoi ritirare
                  <input type="number" min="0" max="1000000" value={exampleAmount} onChange={(e) => setExampleAmount(Math.max(0, Math.min(1000000, Number(e.target.value) || 0)))} className="mt-1" />
                </label>
                <label className="muted text-xs">Ore dall&apos;ultimo deposito o claim
                  <input type="range" min="0" max="120" step="1" value={exampleHours} onChange={(e) => setExampleHours(Number(e.target.value))} className="mt-4" />
                  <span className="gold mt-2 block text-right">{exampleHours}h</span>
                </label>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <Metric label="Stato" value={penaltyExample.locked ? "Bloccato" : "Sbloccato"} />
                <Metric label="Penalty" value={`${fmt(penaltyExample.pct, 1)}%`} sub={`${fmt(penaltyExample.fee)} share`} />
                <Metric label="Riceveresti" value={`${fmt(penaltyExample.received)} share`} />
              </div>
              <div className="panel-soft mt-4 px-4 py-3 text-center">
                <span className="muted text-xs">Alla Tesoreria DAO: </span>
                <b className="gold">{fmt(feeExample.treasuryAmount)} $PUSSYSHARE</b>
                <p className="muted mt-1 text-[11px]">Non diventano ETH o $SEX automaticamente.</p>
              </div>
            </div>
            <p className="muted mt-4 text-xs leading-relaxed">Con 100 share: a 48h ricevi 94 e la DAO riceve 6; a 72h ricevi 97 e la DAO riceve 3; da 96h ricevi tutte e 100. Il claim reward a 24h riavvia il timer del prototipo: primo ritiro a 72h dal deposito. La exit tax genesis è separata, ma anche quella va per intero alla DAO.</p>
          </div>
        </div>

        {optResults && (
          <div className="panel mt-6 p-6">
            <p className="eyebrow">Risultati della grid search · migliori 5</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[12px]">
                <thead className="border-b border-[#3a2230] muted text-[10px] uppercase tracking-widest">
                  <tr><th className="py-3">#</th><th className="py-3">Epoch</th><th className="py-3">Cap</th><th className="py-3">Lock</th><th className="py-3">Penalty</th><th className="py-3">Exit tax</th><th className="py-3">Score</th><th className="py-3"></th></tr>
                </thead>
                <tbody>
                  {optResults.map((r) => (
                    <tr key={r.rank} className="border-b border-[#3a2230]/40">
                      <td className="py-3 gold">#{r.rank}</td><td className="py-3">{r.params.epochHours}h</td>
                      <td className="py-3">{r.params.expansionCapPct}%</td><td className="py-3">{r.params.withdrawLockHours}h</td>
                      <td className="py-3">{r.params.penaltyStartPct}%→0/{r.params.penaltyDecayHours}h</td>
                      <td className="py-3">{r.params.exitTaxStartPct}%→0/{r.params.exitTaxDays}gg</td>
                      <td className="py-3 pink font-semibold">{r.breakdown.total}</td>
                      <td className="py-3"><button className="chip chip-gold" onClick={() => { setParams(r.params); notify("Configurazione caricata nel laboratorio."); }}>Carica</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="panel p-6">
            <p className="eyebrow">Simulazioni salvate</p>
            <div className="mt-3 max-h-52 space-y-2 overflow-auto">
              {state.simulations.length === 0 && <p className="muted text-[12px]">Nessuna simulazione salvata.</p>}
              {state.simulations.map((s) => (
                <div key={s.id} className="panel-soft flex items-center justify-between gap-3 px-4 py-2 text-[11px]">
                  <span className="muted">{new Date(s.createdAt).toLocaleString("it-IT")}</span><span>{s.label}</span><span className="gold">{s.score}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="panel p-6">
            <p className="eyebrow">Proposte governance</p>
            <div className="mt-3 max-h-52 space-y-2 overflow-auto">
              {state.proposals.length === 0 && <p className="muted text-[12px]">Nessuna proposta demo. Le fee vanno sempre al wallet DAO, non vengono modificate da questa sezione.</p>}
              {state.proposals.map((p) => (
                <div key={p.id} className="panel-soft px-4 py-2 text-[11px]">
                  <div className="flex justify-between"><b>{p.title}</b><span className="chip chip-gold !text-[8px]">pending · 48h</span></div>
                  <p className="muted mt-1">100% wallet DAO · {p.switches.length}/8 interruttori · {p.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* SECURITY */}
      <Section id="security" kicker="05 / Hardening" title="Vulnerabilità storiche: piano di correzione" intro="Il codice originale è pubblico e con licenza MIT: l'org GitHub @tombfinance espone soprattutto tombfinance-assets, i contratti sono documentati su docs.tomb.com e presenti in vari fork/re-implementazioni pubbliche. Qui ogni difetto ha una mitigazione proposta: NON è un audit e i contratti non sono pronti al deploy.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {state.fixes.map((f) => (
            <div key={f.id} className="panel p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] gold">{f.code}</span>
                <span className={f.severity === "Critica" ? "chip chip-red" : f.severity === "Alta" ? "chip chip-pink" : "chip"}>{f.severity}</span>
              </div>
              <h3 className="font-display mt-3 text-xl">{f.title}</h3>
              <p className="muted mt-3 text-[12px] leading-relaxed"><b className="text-[#ff8893]">Rischio originale:</b> {f.originalRisk}</p>
              <p className="muted mt-3 text-[12px] leading-relaxed"><b className="gold">Fix:</b> {f.mitigation}</p>
              <p className="mt-4 text-[10px] uppercase tracking-widest pink">{f.status}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
          <div className="panel p-6">
            <p className="eyebrow">Codice hardened · estratti</p>
            <div className="mt-4 space-y-2">
              {CONTRACT_SNIPPETS.map((s, i) => (
                <button key={s.name} onClick={() => setSnippet(i)} className={`panel-soft w-full px-4 py-3 text-left text-[12px] ${snippet === i ? "!border-[#ff4d60]" : ""}`}>{s.name}</button>
              ))}
            </div>
            <div className="mt-6 space-y-2 text-[12px] muted">
              <p className="gold font-semibold">Repository</p>
              <p>Prototipi Solidity 0.8.24 in <span className="font-mono text-[#f5e9df]">/contracts</span>, test Foundry in <span className="font-mono text-[#f5e9df]">/contracts/test</span>, deploy in <span className="font-mono text-[#f5e9df]">/script</span>.</p>
              <p className="gold font-semibold mt-3">Prima del mainnet</p>
              <p>Invariant/fuzz test, audit Solidity indipendente, bug bounty, verifica su Blockscout, multisig 3/5 con chiavi separate, monitoraggio TWAP e incident response pubblicata.</p>
              <p className="gold font-semibold mt-3">Fonti pubbliche</p>
              <p className="leading-relaxed">
                <a className="pink underline" href="https://github.com/tombfinance" target="_blank" rel="noreferrer">github.com/tombfinance</a> ·{" "}
                <a className="pink underline" href="https://docs.tomb.com/protocol/contracts-and-wallets" target="_blank" rel="noreferrer">docs.tomb.com</a> ·{" "}
                <a className="pink underline" href="https://rekt.news/tomb-finance-rekt" target="_blank" rel="noreferrer">Rekt: Gatekeeper exploit</a> ·{" "}
                <a className="pink underline" href={CHAIN.docs} target="_blank" rel="noreferrer">docs.robinhood.com/chain</a>
              </p>
            </div>
          </div>
          <div>
            <div className="code-block"><code>{CONTRACT_SNIPPETS[snippet].code}</code></div>
            <p className="muted mt-3 text-[11px]">Estratti illustrativi (Solidity 0.8.24 + OpenZeppelin). Prototipi in /contracts: non integrati, non deployati né auditati. Deploy bloccato per sicurezza.</p>
          </div>
        </div>
      </Section>

      {/* DOCS */}
      <Section id="docs" kicker="06 / Documenti" title="La documentazione, come ogni protocollo serio" intro="Whitepaper, tokenomics con tasse, genesis con soglie, NFT rinviati alla fase 2, sicurezza, governance e disclaimer.">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="panel h-fit p-3">
            {state.documents.map((d) => (
              <button key={d.id} onClick={() => setDocSlug(d.slug)} className={`block w-full rounded-xl px-4 py-3 text-left transition ${docSlug === d.slug ? "bg-[#ff4d60]/10 text-[#ff4d60]" : "hover:bg-white/[.03]"}`}>
                <p className="font-display text-[16px]">{d.title}</p>
                <p className="muted mt-1 text-[10px] uppercase tracking-widest">{d.category}</p>
              </button>
            ))}
          </div>
          <div className="panel min-h-[520px] p-7 sm:p-10">
            {doc && (
              <>
                <span className="chip chip-gold">{doc.category}</span>
                <h3 className="font-display mt-5 text-4xl">{doc.title}</h3>
                <p className="gold mt-3 text-[14px] italic">{doc.summary}</p>
                <div className="my-7 h-px bg-[#3a2230]" />
                <DocBody doc={doc} />
              </>
            )}
          </div>
        </div>
      </Section>

      {/* LAUNCH */}
      <Section id="launch" kicker="07 / Step" title="Come si lancia: genesis prima di tutto" intro="La sequenza completa, da testnet a maturità. Sì, si parte da un periodo di genesis con raccolta di liquidità in 5 pool; sì, $PONS e USDC entrano nel set; gli NFT sono una proposta per la fase 2, non parte della genesis.">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
          <div className="relative space-y-3 border-l border-[#3a2230] pl-7">
            {state.steps.map((s) => (
              <div key={s.id} className="panel relative p-5">
                <span className="absolute -left-[35px] top-6 grid h-7 w-7 place-items-center rounded-full border border-[#d9ad63]/50 bg-[#0a0709] font-mono text-[11px] gold">{s.stepNo}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip chip-gold !text-[9px]">{s.phase}</span>
                  <span className="muted text-[11px]">{s.duration}</span>
                </div>
                <h3 className="font-display mt-3 text-2xl">{s.title}</h3>
                <p className="muted mt-3 text-[13px] leading-[1.8]">{s.detail}</p>
              </div>
            ))}
          </div>
          <div className="space-y-5">
            <div className="panel p-6">
              <p className="eyebrow">La risposta diretta</p>
              <h3 className="font-display mt-2 text-2xl">Ce la farai da solo?</h3>
              <p className="muted mt-3 text-[13px] leading-[1.8]">
                Con il mio aiuto puoi costruire specifiche, contratti, UI, test, simulazioni e documenti. Ma il mainnet richiede un{" "}
                <b className="gold">auditor indipendente</b>, un <b className="gold">revisore legale</b> per naming/brand, un multisig con persone fidate e un piano di incident response.
                Il rischio dominante resta il modello seigniorage: anche un fork impeccabile può perdere il peg.
              </p>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">Rete di destinazione</p>
              <div className="mt-4 space-y-2 text-[12px]">
                {[
                  ["Mainnet", `${CHAIN.name} · ID ${CHAIN.chainId}`],
                  ["Testnet", `ID ${CHAIN.testnetChainId}`],
                  ["RPC", CHAIN.rpc],
                  ["Explorer", CHAIN.explorer],
                  ["Gas", "ETH · nessun token nativo, nessun airdrop"],
                  ["Peg", PEG.label],
                  ["Stack", CHAIN.stack],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-[#3a2230]/50 pb-2"><span className="muted">{k}</span><span className="text-right break-all">{v}</span></div>
                ))}
              </div>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">FAQ</p>
              <div className="mt-4 space-y-2">
                {FAQ.map((f, i) => (
                  <div key={i} className="panel-soft">
                    <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-[12px]">
                      <span>{f.q}</span><span className="gold">{openFaq === i ? "−" : "+"}</span>
                    </button>
                    {openFaq === i && <p className="muted px-4 pb-4 text-[12px] leading-[1.75]">{f.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* FOOTER */}
      <footer className="border-t border-[#3a2230] px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="font-display text-3xl">Sex <span className="pink italic">Tomb</span></p>
              <p className="muted mt-3 max-w-xl text-[12px] leading-[1.8]">
                Concept dimostrativo e specifica tecnica interattiva. Nessuna affiliazione con Robinhood Markets, Robinhood Chain, Pons Labs o Tomb Finance.
                Tema cartoonizzato non esplicito, destinato a pubblico adulto. Nessun fondo raccolto, nessun contratto deployato, nessuna promessa di rendimento.
              </p>
              <p className="mt-5 text-[12px] text-[#ff8893]">⚠ Rischio molto alto: i protocolli algorithmic-peg possono azzerare il valore di tutti i token.</p>
            </div>
            <div className="text-[12px] muted">
              <p className="eyebrow">Riferimenti</p>
              <div className="mt-3 flex flex-col gap-2">
                <a className="hover:text-[#ff4d60]" href="https://docs.tomb.com/protocol/tokens" target="_blank" rel="noreferrer">Tomb docs · Tokens ↗</a>
                <a className="hover:text-[#ff4d60]" href="https://github.com/tombfinance/tombfinance-assets" target="_blank" rel="noreferrer">tombfinance-assets (MIT) ↗</a>
                <a className="hover:text-[#ff4d60]" href={CHAIN.docs} target="_blank" rel="noreferrer">Robinhood Chain docs ↗</a>
                <a className="hover:text-[#ff4d60]" href={CHAIN.explorer} target="_blank" rel="noreferrer">Blockscout explorer ↗</a>
              </div>
            </div>
          </div>
          <p className="muted mt-10 border-t border-[#3a2230]/60 pt-6 text-[11px]">© Sex Tomb Concept · Genesis Reel 001 · Non è consulenza finanziaria.</p>
        </div>
      </footer>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 w-[min(92vw,480px)] -translate-x-1/2 rounded-2xl border border-[#d9ad63]/60 bg-[#190f16] px-5 py-4 text-center text-[13px] shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
