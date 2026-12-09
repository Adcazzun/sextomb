import Console from "@/components/Console";
import { getState } from "@/db/seed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const state = await getState();
  return <Console initialState={state} />;
}
