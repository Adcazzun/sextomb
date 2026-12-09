import { db } from "@/db";
import { simulations } from "@/db/schema";
import { ensureSeed } from "@/db/seed";
import { EPOCH_HOURS, SHARE_LOCK_HOURS, scoreParams, type SimParams } from "@/lib/engine";

export const dynamic = "force-dynamic";

function normalize(input: unknown): SimParams {
  const o = (input ?? {}) as Partial<SimParams>;
  const num = (v: unknown, d: number, lo: number, hi: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d;
  };
  return {
    epochHours: EPOCH_HOURS,
    expansionCapPct: num(o.expansionCapPct, 1.5, 0.1, 10),
    withdrawLockHours: SHARE_LOCK_HOURS,
    penaltyStartPct: num(o.penaltyStartPct, 6, 0, 30),
    penaltyDecayHours: num(o.penaltyDecayHours, 48, 1, 96),
    exitTaxStartPct: num(o.exitTaxStartPct, 10, 0, 40),
    exitTaxDays: num(o.exitTaxDays, 7, 1, 30),
    enabledSwitches: Array.isArray(o.enabledSwitches) ? o.enabledSwitches.filter((s) => typeof s === "string").slice(0, 20) : [],
    nftSlugs: Array.isArray(o.nftSlugs) ? o.nftSlugs.filter((s) => typeof s === "string").slice(0, 3) : [],
  };
}

export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = (await request.json()) as { params?: unknown; label?: string };
    const params = normalize(body.params);
    const breakdown = scoreParams(params);
    const label = typeof body.label === "string" && body.label.trim() ? body.label.trim().slice(0, 80) : "Simulazione parametri";
    await db.insert(simulations).values({
      label,
      params,
      score: String(breakdown.total),
      verdict: breakdown.verdict,
    });
    return Response.json({ ok: true, params, breakdown });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
