"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SOCIAL_ASSETS, SOCIAL_COPY } from "@/lib/social";

export default function Press() {
  const [copied, setCopied] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const copy = async (label: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(label); setMessage("Caption copied. Review it before publishing."); setTimeout(() => setCopied(null), 2500); }
    catch { setMessage("Clipboard unavailable. Please select and copy the text manually."); }
    setTimeout(() => setMessage(""), 4000);
  };
  return <div className="site-shell min-h-screen px-6 pb-24 pt-8 sm:px-10 lg:px-16"><div className="site-grain" aria-hidden="true" /><div className="relative mx-auto max-w-7xl">
    <header className="flex items-center justify-between gap-4 border-b border-[#b47e68]/20 pb-7"><Link href="/" className="flex items-center gap-3"><Image src="/icon.svg" alt="" width={40} height={40} unoptimized /><span className="site-display text-2xl">SEX <i className="text-[#e34559]">TOMB</i></span></Link><Link href="/" className="site-nav">← Back to site</Link></header>
    <div className="pb-12 pt-20"><p className="site-kicker">Press / social assets</p><h1 className="site-display mt-5 text-[clamp(3.4rem,7vw,7rem)] leading-none">The visual<br/><em className="text-[#e34559]">language.</em></h1><p className="muted mt-6 max-w-2xl text-sm leading-relaxed">Nine ready-to-use visual assets for an independent project still in development. Every card clearly states that there are no live deposits and that the peg target is not a promise.</p></div>
    <div className="rounded-xl border border-[#e34559]/35 bg-[#701a2c]/20 p-5 text-sm text-[#f0c4c5]"><b>Pre-launch use only.</b> Do not present these graphics as proof of an audit, token sale, launch date, guaranteed return, or affiliation with Robinhood Markets.</div>
    <h2 className="site-display mt-16 text-3xl">Artwork</h2><div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{SOCIAL_ASSETS.map((asset) => {
      const portrait = asset.format.includes("1920");
      return <article key={asset.path} className="overflow-hidden rounded-xl border border-[#b47e68]/20 bg-[#1f0e15]"><div className="flex h-72 items-center justify-center overflow-hidden bg-[#0c0609] p-2"><Image src={asset.path} alt={asset.alt} width={portrait ? 1080 : 1600} height={portrait ? 1920 : 1080} unoptimized className="max-h-full w-auto max-w-full object-contain" /></div><div className="flex flex-wrap items-center justify-between gap-4 p-5"><div><h3 className="site-display text-lg">{asset.label}</h3><p className="muted mt-1 text-xs">{asset.format} · PNG</p></div><a href={asset.path} download className="rounded-full border border-[#d5a67e]/40 px-4 py-2 text-[10px] uppercase tracking-widest text-[#efc49e] transition hover:border-[#e34559]">Download ↓</a></div></article>;
    })}</div>
    <h2 className="site-display mt-20 text-3xl">Words to match</h2><p className="muted mt-3 text-sm">Draft captions. Use only while the project is in development.</p><div className="mt-6 grid gap-4 lg:grid-cols-2">{SOCIAL_COPY.map((post) => <article key={post.label} className="rounded-xl border border-[#b47e68]/20 bg-[#1f0e15] p-5"><div className="flex items-center justify-between gap-3"><h3 className="site-kicker">{post.label}</h3><button onClick={() => copy(post.label, post.text)} className="rounded-full border border-[#d5a67e]/40 px-4 py-2 text-[10px] uppercase tracking-widest text-[#efc49e] transition hover:border-[#e34559]">{copied === post.label ? "Copied ✓" : "Copy text"}</button></div><textarea aria-label={`${post.label} caption`} readOnly value={post.text} className="mt-4 min-h-48 resize-y text-xs leading-[1.7]" /></article>)}</div>
    <div className="mt-16 border-t border-[#b47e68]/20 pt-6 text-xs leading-relaxed text-[#ad9291]">Independent project · Not affiliated with Robinhood Markets · Very high risk · No real deposits. <Link href="/docs/disclaimer" className="ml-2 text-[#e3a7a7] underline underline-offset-4">Full risk disclosure ↗</Link></div>
    {message && <p role="status" className="fixed bottom-6 left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 rounded-xl border border-[#d5a67e]/40 bg-[#270d16] px-5 py-4 text-center text-xs shadow-2xl">{message}</p>}
  </div></div>;
}
