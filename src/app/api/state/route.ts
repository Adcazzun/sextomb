import { getOfflineState, getState } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await getState());
  } catch (error) {
    console.error("Sex Tomb state database unavailable:", error);
    return Response.json(getOfflineState());
  }
}
