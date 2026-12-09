import type { Metadata } from "next";
import Press from "@/components/Press";

export const metadata: Metadata = {
  title: "Press Kit · Sex Tomb",
  description: "Pre-launch cinematic assets and English copy for an independent experimental project. No live deposits or guaranteed peg.",
};

export default function PressPage() {
  return <Press />;
}
