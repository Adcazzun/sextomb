import { db } from "@/db";
import { simulations } from "@/db/schema";
import { ensureSeed } from "@/db/seed";
import { EPOCH_HOURS, SHARE_LOCK_HOURS, scoreParams, type SimParams } from "@/lib/engine";
import { SAFETY_SWITCHES } from "@/lib/content";
import { PARKED_SWITCH_KEYS } from "@/lib/launch";

export const dynamic = "force-dynamic";

function normalize(input: unknown): SimParams {
  const o = (input ?? {}) as Partial<SimParams>;
  const parked = new Set<string>(PARKED_SWITCH_KEYS);
  const allowed = new Set(SAFETY_SWITCHES.filter((s) => !parked.has(s.key)).map((s) => s.key));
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
    enabledSwitches: Array.isArray(o.enabledSwitches)
      ? [...new Set(o.enabledSwitches.filter((s): s is string => typeof s === "string" && allowed.has(s)))].slice(0, 8)
      : [],
  };
}

export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = (await request.json()) as { params?: unknown; label?: string };
    const params = normalize(body.params);
    const breakdown = scoreParams(params);
    const label = typeof body.label === "string" && body.label.trim() ? body.label.trim().slice(0, 80) : "Parameter scenario";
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
