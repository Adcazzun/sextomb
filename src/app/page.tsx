import Console from "@/components/Console";
import { getOfflineState, getState } from "@/db/seed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let state;
  try {
    state = await getState();
  } catch (error) {
    // The public spec remains readable, but no demo writes appear persistent.
    console.error("Sex Tomb database unavailable:", error);
    state = getOfflineState();
  }
  return <Console initialState={state} />;
}
