import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DOCUMENTS } from "@/lib/content";

export const dynamicParams = false;
export function generateStaticParams() { return DOCUMENTS.map((doc) => ({ slug: doc.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = DOCUMENTS.find((item) => item.slug === slug);
  return { title: doc ? `${doc.title} · Sex Tomb Docs` : "Document not found · Sex Tomb", description: doc?.summary };
}

function InlineLinks({ text }: { text: string }) {
  return <>{text.split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
    if (!part.startsWith("https://") && !part.startsWith("http://")) return <span key={index}>{part}</span>;
    const url = part.replace(/[.,;]$/, "");
    return <span key={index}><a href={url} target="_blank" rel="noreferrer" className="break-all text-[#e5a8aa] underline underline-offset-4 hover:text-white">{url}</a>{part.slice(url.length)}</span>;
  })}</>;
}

export default async function DocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = DOCUMENTS.find((item) => item.slug === slug);
  if (!doc) notFound();
  return <div className="site-shell min-h-screen px-6 pb-24 pt-8 sm:px-10 lg:px-16"><div className="site-grain" aria-hidden="true" /><div className="relative mx-auto max-w-7xl">
    <header className="flex items-center justify-between gap-4 border-b border-[#b47e68]/20 pb-7"><Link href="/" className="flex items-center gap-3"><Image src="/icon.svg" alt="" width={40} height={40} unoptimized /><span className="site-display text-2xl">SEX <i className="text-[#e34559]">TOMB</i></span></Link><Link href="/docs" className="site-nav">← All documents</Link></header>
    <div className="grid gap-12 pt-14 lg:grid-cols-[245px_minmax(0,1fr)] lg:gap-20"><aside className="h-fit lg:sticky lg:top-24"><p className="site-kicker mb-5">Documents</p><nav aria-label="Documentation" className="flex max-h-[70vh] flex-col gap-1 overflow-y-auto pr-3">{DOCUMENTS.map((item) => <Link key={item.slug} href={`/docs/${item.slug}`} className={`rounded-lg px-3 py-2.5 text-xs leading-relaxed transition ${item.slug === slug ? "bg-[#772339]/35 text-[#f4c8c4]" : "text-[#a89091] hover:bg-white/5 hover:text-white"}`}>{item.title}</Link>)}</nav></aside>
      <article className="max-w-3xl"><span className="site-kicker">{doc.category} / Sex Tomb</span><h1 className="site-display mt-5 text-[clamp(2.9rem,5.5vw,5.5rem)] leading-[1.05]">{doc.title}</h1><p className="mt-6 text-lg leading-relaxed text-[#d6bbae]">{doc.summary}</p><div className="my-10 h-px bg-[#c49b78]/25" />
        <div className="space-y-5">{doc.body.split("\n").map((line, index) => {
          if (!line.trim()) return null;
          if (line.startsWith("## ")) return <h2 key={index} className="site-display scroll-mt-24 pt-7 text-3xl text-[#f2dfd6]">{line.slice(3)}</h2>;
          return <p key={index} className="text-sm leading-[1.95] text-[#bea9a6]"><InlineLinks text={line} /></p>;
        })}</div>
        <div className="mt-16 rounded-xl border border-[#e34559]/30 bg-[#74213b]/10 p-6"><p className="site-kicker">Before you go</p><p className="mt-3 text-sm leading-relaxed text-[#d2b8b6]">No live deposits. No guaranteed peg. The Treasury would be controlled by a single key. Treat every number as a design proposal until contracts and audits are published.</p><Link href="/docs/disclaimer" className="mt-4 inline-block text-xs text-[#e8a6ab] underline underline-offset-4">Read the full risk disclosure ↗</Link></div>
      </article></div>
  </div></div>;
}
