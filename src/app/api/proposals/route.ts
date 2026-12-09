import { db } from "@/db";
import { proposals } from "@/db/schema";
import { ensureSeed, getState } from "@/db/seed";
import { SAFETY_SWITCHES } from "@/lib/content";
import { PARKED_SWITCH_KEYS } from "@/lib/launch";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = (await request.json()) as { switches?: string[]; note?: string; title?: string };
    const parked = new Set<string>(PARKED_SWITCH_KEYS);
    const allowed = new Set(SAFETY_SWITCHES.filter((s) => !parked.has(s.key)).map((s) => s.key));
    const switches = Array.isArray(body.switches)
      ? [...new Set(body.switches.filter((s) => typeof s === "string" && allowed.has(s)))].slice(0, 8)
      : [];
    await db.insert(proposals).values({
      title: (body.title ?? "Security research note").slice(0, 100),
      switches,
      note: (body.note ?? "Demo note only. This does not enact onchain controls.").slice(0, 280),
      applied: false,
    });
    return Response.json({ ok: true, state: await getState() });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
