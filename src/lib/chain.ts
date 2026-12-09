export const ROBINHOOD_TESTNET = {
  chainId: 46630,
  rpc: "https://rpc.testnet.chain.robinhood.com",
  explorer: "https://explorer.testnet.chain.robinhood.com",
} as const;

/**
 * Best currently identified Robinhood testnet v2-compatible candidate.
 * NOT an official Uniswap deployment. Values were read from chain 46630:
 * both addresses have code, and router.factory()/WETH() resolve as below.
 * Never reuse the official Robinhood mainnet v2 addresses on this network.
 */
export const TESTNET_V2_CANDIDATE = {
  status: "Candidate only · read-only RPC verified · source/ownership not endorsed",
  factory: "0xa0cec339C549BB10b9720744CdAfb15A21B085A9",
  router: "0xdd67C669F804e36F496Eb228a361A465a1DDDAac",
  weth: "0xFea12dfD7FA27BFf872AEA477f728099B1c71Bd4",
  factoryCodeBytes: 10_988,
  routerCodeBytes: 17_944,
  allPairsLength: 6,
  candidateSource: "https://github.com/dericklau3/mochi-swap",
  explorer: "https://explorer.testnet.chain.robinhood.com",
} as const;
