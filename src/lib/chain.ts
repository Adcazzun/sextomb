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
/** Public testnet deployer address only. The private key is local and never committed. */
export const TESTNET_DEPLOYER = "0xbA15A8D60eA4a53A91478d92815F121ab0198f42";

/** Valueless testnet rehearsal contracts. These are NOT the real Sex Tomb tokens. */
export const TESTNET_REHEARSAL = {
  tSex: "0x1B541680e16aD792Ff538D20d40bda8b02F155aD",
  tShare: "0x36E86c5D3304F7BbADa3C8521221b7428A1Ff941",
  tSexWethPair: "0x77d01C31b2a9e4Ae56052674f8B177088a474Bc6",
  seedTransaction: "0x61b7bc935a4873ebdccf3e943b1ab813766f5c543d86e96b5353b8ee4b6c4228",
  swapTransaction: "0xa259f3df5cd6a18dcc9a16a4a6b767b95926656723e6abf57324cb5ff2409b1a",
  withdrawalTransaction: "0x51381733134e23cf411fc33445072075ac55c8bbdce995c7d15f5f375910dbf0",
} as const;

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

/**
 * Alternate candidate found during review. Its factory runtime bytecode is
 * byte-for-byte identical to the official Robinhood MAINNET v2 factory, but
 * neither contract is source-verified on the testnet explorer. Do not treat
 * bytecode resemblance as an endorsement or proof of provenance.
 */
export const TESTNET_V2_ALTERNATE = {
  status: "Alternate candidate · factory bytecode matches mainnet · explorer source unverified",
  factory: "0x95891978Cb7b2f68Cf1DA5830255E559F829a828",
  router: "0x2E6adBE62B09341c39274E64B0b45E2EB61DbfFB",
  weth: "0x7943e237c7f95da44e0301572d358911207852fa",
  factoryCodeBytes: 13_859,
  routerCodeBytes: 21_943,
  allPairsLength: 4,
} as const;
