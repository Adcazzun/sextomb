import { db } from "@/db";
import { simulations } from "@/db/schema";
import { ensureSeed } from "@/db/seed";
import { optimize } from "@/lib/engine";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await ensureSeed();
    const results = optimize();
    if (results[0]) {
      await db.insert(simulations).values({
        label: "Illustrative parameter scan",
        params: results[0].params,
        score: String(results[0].breakdown.total),
        verdict: results[0].breakdown.verdict,
      });
    }
    return Response.json({ ok: true, results });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
