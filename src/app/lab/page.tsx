import type { Metadata } from "next";
import Console from "@/components/Console";
import { getOfflineState, getState } from "@/db/seed";

export const metadata: Metadata = {
  title: "Research Lab · Sex Tomb",
  description: "Off-chain research tools and parameter simulations. No live deposits or wallet custody.",
};
export const dynamic = "force-dynamic";

export default async function LabPage() {
  let state;
  try {
    state = await getState();
  } catch (error) {
    console.error("Sex Tomb research database unavailable:", error);
    state = getOfflineState();
  }
  return <Console initialState={state} />;
}
