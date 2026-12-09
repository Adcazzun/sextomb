import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DOCUMENTS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Documentation · Sex Tomb",
  description: "Protocol design, Genesis mechanics, Treasury policy, launch requirements and risk disclosures.",
};

export default function DocsIndex() {
  const preferred = ["overview", "tokenomics", "genesis", "lp-fees", "launch-readiness", "governance", "security", "disclaimer"];
  const rank = (slug: string) => { const index = preferred.indexOf(slug); return index === -1 ? 999 : index; };
  const docs = [...DOCUMENTS].sort((a, b) => rank(a.slug) - rank(b.slug));
  return <div className="site-shell min-h-screen px-6 pb-24 pt-8 sm:px-10 lg:px-16">
    <div className="site-grain" aria-hidden="true" />
    <div className="relative mx-auto max-w-6xl">
      <div className="flex items-center justify-between gap-4 border-b border-[#b47e68]/20 pb-7">
        <Link href="/" className="flex items-center gap-3"><Image src="/icon.svg" alt="" width={40} height={40} unoptimized /><span className="site-display text-2xl">SEX <i className="text-[#e34559]">TOMB</i></span></Link>
        <Link href="/" className="site-nav">← Back to site</Link>
      </div>
      <header className="pb-12 pt-20"><p className="site-kicker">The written record</p><h1 className="site-display mt-5 text-[clamp(3.8rem,8vw,7rem)] leading-none">Documentation<span className="text-[#e34559]">.</span></h1><p className="muted mt-6 max-w-2xl text-base leading-relaxed">How the design is meant to work, where it is incomplete, and what must be proven before a real launch. Reading comes before risk-taking.</p></header>
      <div className="mb-8 rounded-xl border border-[#e34559]/35 bg-[#6d1728]/20 p-5 text-sm text-[#e9c8c6]"><b>No live contracts or deposits.</b> These documents describe a high-risk project under development, not an audited investment product or a guaranteed peg.</div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{docs.map((doc) => <Link key={doc.slug} href={`/docs/${doc.slug}`} className="group flex min-h-[220px] flex-col rounded-xl border border-[#b47e68]/20 bg-[#211018]/65 p-6 transition hover:-translate-y-1 hover:border-[#e34559]/50"><p className="site-kicker">{doc.category}</p><h2 className="site-display mt-8 text-2xl leading-tight">{doc.title}</h2><p className="muted mt-3 flex-1 text-xs leading-relaxed">{doc.summary}</p><p className="mt-6 text-xs uppercase tracking-widest text-[#d5aa75]">Open document <span className="ml-2 transition group-hover:ml-3">↗</span></p></Link>)}</div>
      <div className="mt-16 border-t border-[#b47e68]/20 pt-7 text-xs text-[#a58d8e]">Independent project. Very high risk. Not affiliated with Robinhood Markets. <Link href="/docs/disclaimer" className="ml-2 text-[#e8aaaf] underline underline-offset-4">Read the risk disclosure.</Link></div>
    </div>
  </div>;
}
