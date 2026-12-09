export type ParamRow = { id: number; key: string; label: string; value: string; unit: string; category: string };
export type PoolRow = {
  id: number; symbol: string; name: string; pair: string; kind: string;
  allocationPct: number; lockHours: number; boostBps: number;
  targetLiquidityEth: number; minEth: number; maxEth: number;
  risk: string; note: string; core: boolean;
};
export type PledgeRow = {
  id: number; wallet: string; poolSymbol: string; amount: number; boostBps: number; createdAt: string;
};
export type SimRow = {
  id: number; label: string; score: number; verdict: string; createdAt: string;
};
export type ProposalRow = {
  id: number; title: string; switches: string[]; note: string;
  applied: boolean; createdAt: string;
};
export type DocRow = { id: number; slug: string; title: string; category: string; summary: string; body: string };
export type FixRow = { id: number; code: string; title: string; severity: string; originalRisk: string; mitigation: string; status: string };
export type StepRow = { id: number; stepNo: number; phase: string; title: string; detail: string; duration: string };
export type SwitchRow = { id: number; key: string; label: string; detail: string; enabled: boolean };

export type AppState = {
  databaseReady: boolean;
  params: ParamRow[];
  pools: PoolRow[];
  pledges: PledgeRow[];
  simulations: SimRow[];
  proposals: ProposalRow[];
  documents: DocRow[];
  fixes: FixRow[];
  steps: StepRow[];
  switches: SwitchRow[];
  referralCodes: { wallet: string; code: string }[];
  referralLinks: { wallet: string; referrerWallet: string }[];
  rewardShares: { wallet: string; poolSymbol: string; amount: number; qualifiedReferrals: number; bonusPct: number; sharePct: number; reward: number }[];
  totalRaised: number;
};
