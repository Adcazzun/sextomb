import { db } from "@/db";
import { genesisPools, pledges, referralCodes, referralLinks } from "@/db/schema";
import { ensureSeed, getState } from "@/db/seed";
import { eq, sql } from "drizzle-orm";
import { GENESIS_THRESHOLDS } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await ensureSeed();
    const body = (await request.json()) as { wallet?: string; poolSymbol?: string; amount?: number; referralCode?: string };
    const wallet = (body.wallet ?? "").trim().toLowerCase();
    const amount = Number(body.amount);
    const poolSymbol = (body.poolSymbol ?? "").trim().toUpperCase();
    const referralCode = (body.referralCode ?? "").trim().toUpperCase();
    if (!/^0x[a-f0-9]{40}$/.test(wallet)) return Response.json({ error: "Enter a complete EVM address." }, { status: 400 });
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100) return Response.json({ error: "Enter a positive declared ETH-equivalent amount (max 100)." }, { status: 400 });
    const pool = (await db.select().from(genesisPools).where(eq(genesisPools.symbol, poolSymbol)).limit(1))[0];
    if (!pool) return Response.json({ error: "Genesis pool not found." }, { status: 400 });

    const result = await db.transaction(async (tx) => {
      // Serialize all demo pledges: limits cannot be bypassed by concurrent requests.
      await tx.execute(sql`SELECT pg_advisory_xact_lock(6969)`);
      const [poolSum, walletSum, globalSum, firstPledge] = await Promise.all([
        tx.select({ total: sql<string>`COALESCE(SUM(${pledges.amount}), 0)` }).from(pledges).where(eq(pledges.poolSymbol, poolSymbol)),
        tx.select({ total: sql<string>`COALESCE(SUM(${pledges.amount}), 0)` }).from(pledges).where(sql`lower(${pledges.wallet}) = ${wallet} AND ${pledges.poolSymbol} = ${poolSymbol}`),
        tx.select({ total: sql<string>`COALESCE(SUM(${pledges.amount}), 0)` }).from(pledges),
        tx.select({ id: pledges.id }).from(pledges).where(sql`lower(${pledges.wallet}) = ${wallet}`).limit(1),
      ]);
      const poolMax = Number(pool.maxEth);
      const walletCap = (poolMax * GENESIS_THRESHOLDS.walletCapBps) / 10000;
      if (Number(poolSum[0].total) + amount > poolMax + 1e-9) throw new Error(`Pool limit of ${poolMax} ETH equivalent reached.`);
      if (Number(walletSum[0].total) + amount > walletCap + 1e-9) throw new Error(`${GENESIS_THRESHOLDS.walletCapBps / 100}% per-wallet cap: maximum ${walletCap.toFixed(2)} ETH equivalent in ${poolSymbol}.`);
      if (Number(globalSum[0].total) + amount > GENESIS_THRESHOLDS.maxTotalEth + 1e-9) throw new Error(`Global ${GENESIS_THRESHOLDS.maxTotalEth} ETH-equivalent hard cap reached.`);
      if (referralCode) {
        if (firstPledge.length) throw new Error("Enter a referral before the first demo pledge.");
        const [code] = await tx.select().from(referralCodes).where(eq(referralCodes.code, referralCode)).limit(1);
        if (!code) throw new Error("Referral code not found.");
        if (code.wallet === wallet) throw new Error("You cannot use your own referral code.");
        await tx.insert(referralLinks).values({ wallet, referrerWallet: code.wallet });
      }
      await tx.insert(pledges).values({ wallet, poolSymbol, amount: String(amount), boostBps: pool.boostBps });
      return true;
    });
    return Response.json({ ok: result, state: await getState() });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 });
  }
}
