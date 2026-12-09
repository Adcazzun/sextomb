import { db } from "@/db";
import { proposals } from "@/db/schema";
import { ensureSeed, getState } from "@/db/seed";
import { SAFETY_SWITCHES } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = (await request.json()) as { switches?: string[]; note?: string; title?: string };
    const allowed = new Set(SAFETY_SWITCHES.map((s) => s.key));
    const switches = Array.isArray(body.switches)
      ? [...new Set(body.switches.filter((s) => typeof s === "string" && allowed.has(s)))].slice(0, 8)
      : [];
    await db.insert(proposals).values({
      title: (body.title ?? "Proposta di sicurezza").slice(0, 100),
      switches,
      note: (body.note ?? "Proposta demo: richiede governance e timelock per eventuale implementazione futura.").slice(0, 280),
      applied: false,
    });
    return Response.json({ ok: true, state: await getState() });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
