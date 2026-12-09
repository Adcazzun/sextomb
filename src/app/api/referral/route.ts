import { randomBytes } from "node:crypto";
import { db } from "@/db";
import { referralCodes } from "@/db/schema";
import { ensureSeed } from "@/db/seed";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureSeed();
    const { wallet: raw } = (await request.json()) as { wallet?: string };
    if (!raw || !/^0x[a-fA-F0-9]{40}$/.test(raw)) return Response.json({ error: "Indirizzo EVM completo richiesto (40 caratteri esadecimali)." }, { status: 400 });
    const wallet = raw.toLowerCase();
    let entry = (await db.select().from(referralCodes).where(eq(referralCodes.wallet, wallet)).limit(1))[0];
    if (!entry) {
      // Random 80-bit code; unique constraint ensures no duplicate in the unlikely event of a collision.
      const code = `RED-${randomBytes(10).toString("hex").toUpperCase()}`;
      await db.insert(referralCodes).values({ wallet, code }).onConflictDoNothing();
      entry = (await db.select().from(referralCodes).where(eq(referralCodes.wallet, wallet)).limit(1))[0];
    }
    return Response.json({ ok: true, wallet, code: entry.code, demo: true });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}
