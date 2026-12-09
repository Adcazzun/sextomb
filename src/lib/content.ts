export const CHAIN = {
  name: "Robinhood Chain",
  chainId: 4663,
  testnetChainId: 46630,
  rpc: "https://rpc.mainnet.chain.robinhood.com",
  testnetRpc: "https://rpc.testnet.chain.robinhood.com",
  explorer: "https://robinhoodchain.blockscout.com",
  gas: "ETH",
  stack: "Arbitrum Orbit L2 · EVM",
  docs: "https://docs.robinhood.com/chain",
};

export const PEG = {
  ratio: 0.001,
  label: "1 $SEX = 0,001 ETH",
  targetPrice: "0.001 ETH",
  note: "Rapporto di peg fissato al deploy e immutabile: riduce la scala dei numeri senza cambiare la logica di stabilità.",
};

export const TOKENS = [
  {
    ticker: "$SEX",
    name: "SEXTOMB",
    role: "Token a peg algoritmico",
    maps: "TOMB → SEXTOMB",
    peg: "1 SEX = 0,001 ETH",
    supply: "Algoritmica, con cap di emissione per epoch",
    accent: "pink",
    blurb:
      "Il cuore del protocollo. Non è una stablecoin collateralizzata: insegue 0,001 ETH con seigniorage, bond e contrazione. Il peg è un obiettivo, non una garanzia.",
  },
  {
    ticker: "$PUSSYSHARE",
    name: "PUSSYSHARE",
    role: "Share / governance",
    maps: "TSHARE → PUSSYSHARE (aggiunto SHARE)",
    peg: "Nessun peg, prezzo di mercato",
    supply: "70.000 cap rigido, mint disabilitato dopo il cap",
    accent: "gold",
    blurb:
      "Misura la fiducia nel protocollo. Stakato nella Masonry incassa l'espansione quando $SEX è sopra il peg. Nome in slang inglese (VAGINA → PUSSY), come richiesto.",
  },
  {
    ticker: "$DICKBOND",
    name: "DICKBOND",
    role: "Bond di contrazione",
    maps: "TBOND → DICKBOND",
    peg: "Riscattabile solo con surplus reale del Treasury",
    supply: "Emesso solo in contrazione, bruciando $SEX",
    accent: "red",
    blurb:
      "Si compra bruciando $SEX sotto il peg e si riscatta sopra il peg. Il riscatto è limitato al surplus reale: niente debito infinito, niente promesse senza copertura.",
  },
];

export const GENESIS_POOLS = [
  {
    symbol: "SEX-ETH",
    name: "The Red Room",
    pair: "$SEX / ETH",
    kind: "Core",
    allocationPct: 32,
    lockHours: 24,
    boostBps: 0,
    targetLiquidityEth: 18,
    minEth: 4,
    maxEth: 35,
    risk: "Medio",
    note: "Pool del peg: determina il TWAP di riferimento. Serve la liquidità più profonda e la soglia minima più alta.",
    core: true,
  },
  {
    symbol: "PUSSYSHARE-ETH",
    name: "The Pleasure Palace",
    pair: "$PUSSYSHARE / ETH",
    kind: "Core",
    allocationPct: 24,
    lockHours: 24,
    boostBps: 150,
    targetLiquidityEth: 13,
    minEth: 2,
    maxEth: 25,
    risk: "Alto",
    note: "Distribuisce $PUSSYSHARE ai LP. Cap rigido di emissione, nessun mint oltre 70.000.",
    core: true,
  },
  {
    symbol: "USDC-SEX",
    name: "Safe Word Suite",
    pair: "USDC / $SEX",
    kind: "Stabilità",
    allocationPct: 16,
    lockHours: 24,
    boostBps: 100,
    targetLiquidityEth: 12,
    minEth: 1.5,
    maxEth: 18,
    risk: "Medio",
    note: "Rampa in dollaro (USDC bridged): riduce la doppia esposizione a ETH. Mai fonte primaria del TWAP.",
    core: false,
  },
  {
    symbol: "PONS-ETH",
    name: "The Afterparty",
    pair: "$PONS / ETH",
    kind: "Partner",
    allocationPct: 18,
    lockHours: 36,
    boostBps: 200,
    targetLiquidityEth: 10,
    minEth: 1.5,
    maxEth: 15,
    risk: "Molto alto",
    note: "$PONS è il token del launchpad Pons (terze parti, nessuna affiliazione con Robinhood). Cap per wallet, fuori dall'oracle, max 20% delle emissioni.",
    core: false,
  },
  {
    symbol: "ETH-ONLY",
    name: "The Safe Word Vault",
    pair: "ETH single stake",
    kind: "Riserva",
    allocationPct: 10,
    lockHours: 12,
    boostBps: 0,
    targetLiquidityEth: 5,
    minEth: 1,
    maxEth: 7,
    risk: "Basso",
    note: "Riserva ETH; policy di emissione da validare. Nessuna custodia reale nella demo.",
    core: false,
  },
];

export const GENESIS_THRESHOLDS = {
  minTotalEth: 10,
  maxTotalEth: 100,
  walletCapBps: 500,
  commitHours: 48,
  durationDays: 14,
  vestingDays: 30,
  payoutAtClosePct: 60,
  note: "Soft cap 10 ETH e hard cap 100 ETH in equivalente ETH: il soft cap richiede almeno 4 ETH nella pool SEX/ETH; sopra hard cap si rifiutano nuovi pledge. Sono soglie di progetto, non garanzie di liquidità. Con cap 5% per wallet per pool servono almeno 20 wallet distinti per saturare ciascuna pool.",
};

export const DAO_FEE_POLICY = {
  name: "Tesoreria DAO · 100% delle trattenute",
  note: "La penalty share e l'exit tax genesis vengono trasferite interamente al wallet Tesoreria DAO, nell'asset effettivamente trattenuto. Nessuno swap o buyback automatico: la multisig decide manualmente e pubblicamente se accumulare $PUSSYSHARE, acquistare $SEX sotto peg oppure perseguire altri interventi.",
  caution: "La discrezionalità del wallet DAO comporta rischio di governance e concentrazione. Prima di fondi reali: multisig 3/5, indirizzo pubblico e verificabile, politica di trasparenza, rendicontazione on-chain e revisione legale.",
};

export const TAX_POLICY = {
  name: "Exit tax genesis 10% → 0 in 7 giorni",
  startPct: 10,
  decayDays: 7,
  note: "Distinta dalla penalty share ma con lo stesso destinatario: il 100% va al wallet Tesoreria DAO nell'asset trattenuto.",
};

export const PENALTY_POLICY = {
  name: "Penalty share 6% → 0 in 48h",
  note: "Inizia al termine del lock da 48h e decade a zero nell'arco delle successive 48h. Tutto ciò che viene trattenuto va al wallet Tesoreria DAO, senza conversione automatica.",
};

export const NFT_PRICING = {
  royaltyBps: 500,
  maxPerWallet: 3,
  saleWindowDays: 14,
  allocations: [
    { key: "lp", label: "Liquidità permanente (SEX-ETH LP bruciato)", pct: 45, why: "Il ricavato compra ETH e $SEX, li unisce in LP e brucia i token: profondità del peg non revocabile." },
    { key: "audit", label: "Audit & bug bounty", pct: 25, why: "Prima del mainnet serve un audit indipendente: il ricavato lo finanzia in modo trasparente." },
    { key: "stabilization", label: "Buffer di stabilizzazione", pct: 20, why: "Copre i riscatti bond e gli interventi in contrazione." },
    { key: "team", label: "Team & creatori, vesting 12 mesi", pct: 10, why: "Unica quota soggetta a vesting: allinea senza creare pressione immediata." },
  ],
};

export const NFT_CARDS = [
  { slug: "velvet-kiss", name: "Velvet Kiss", rarity: "Common", boostBps: 120, sustain: 88, synergy: "PEG", supply: 1200, priceEth: 0.008, image: "/images/nft-velvet.jpg", description: "Il sigillo del peg: bacio pop-art su marmo nero con candlestick dorato." },
  { slug: "neon-crystal", name: "Neon Crystal", rarity: "Common", boostBps: 140, sustain: 84, synergy: "PEG", supply: 1000, priceEth: 0.008, image: "/images/nft-neon.jpg", description: "Cuore al neon e cristallo ETH: romanticismo elettrico in un vicolo piovoso." },
  { slug: "reel-moon", name: "Reel Moon", rarity: "Uncommon", boostBps: 260, sustain: 78, synergy: "LIQUIDITA", supply: 600, priceEth: 0.025, image: "/images/nft-moon.jpg", description: "Luna come rullo cinematografico sopra il giardino di ossidiana." },
  { slug: "curtain-call", name: "Curtain Call", rarity: "Uncommon", boostBps: 240, sustain: 90, synergy: "LIQUIDITA", supply: 600, priceEth: 0.025, image: "/images/hero-poster.jpg", description: "Sipario di velluto e lapide art-deco: l'immagine manifesto della collezione." },
  { slug: "safe-word", name: "Safe Word", rarity: "Rare", boostBps: 420, sustain: 92, synergy: "SICUREZZA", supply: 240, priceEth: 0.08, image: "/images/nft-velvet.jpg", description: "Circuit breaker inciso su ossidiana: il limite prima del danno." },
  { slug: "slow-burn", name: "Slow Burn", rarity: "Rare", boostBps: 380, sustain: 96, synergy: "SICUREZZA", supply: 240, priceEth: 0.08, image: "/images/nft-moon.jpg", description: "Luce che svanisce lentamente: la penalty decrescente fatta immagine." },
  { slug: "afterglow", name: "Afterglow", rarity: "Legendary", boostBps: 700, sustain: 70, synergy: "GOVERNANCE", supply: 60, priceEth: 0.25, image: "/images/nft-neon.jpg", description: "Il pezzo più potente e più rischioso: boost alto, sostenibilità bassa se combinato male." },
  { slug: "final-cut", name: "Final Cut", rarity: "Legendary", boostBps: 520, sustain: 86, synergy: "GOVERNANCE", supply: 60, priceEth: 0.25, image: "/images/hero-poster.jpg", description: "Il taglio finale del film: governa il peso dei parametri, non li scrive da solo." },
];

export const PARAMS = [
  { key: "peg_ratio", label: "Rapporto di peg", value: "0.001", unit: "ETH per SEX", category: "Peg" },
  { key: "epoch_hours", label: "Durata epoch", value: "8", unit: "ore", category: "Emissioni" },
  { key: "expansion_cap_pct", label: "Cap di espansione per epoch", value: "1.50", unit: "% supply", category: "Emissioni" },
  { key: "expansion_threshold", label: "Soglia di espansione (TWAP)", value: "1.03", unit: "× peg", category: "Emissioni" },
  { key: "contraction_threshold", label: "Soglia di contrazione (TWAP)", value: "0.97", unit: "× peg", category: "Emissioni" },
  { key: "pussy_max_supply", label: "Cap rigido $PUSSYSHARE", value: "70000", unit: "token", category: "Emissioni" },
  { key: "withdraw_lock_hours", label: "Lock prelievi Pleasure Palace", value: "48", unit: "ore (6 epoch)", category: "Prelievi" },
  { key: "reward_lock_hours", label: "Lock claim reward $SEX", value: "24", unit: "ore (3 epoch)", category: "Prelievi" },
  { key: "genesis_lock_hours", label: "Lock prelievi Genesis", value: "24", unit: "ore", category: "Prelievi" },
  { key: "exit_tax_start_pct", label: "Exit tax iniziale", value: "10", unit: "%", category: "Tasse" },
  { key: "exit_tax_decay_days", label: "Decadimento exit tax a 0", value: "7", unit: "giorni", category: "Tasse" },
  { key: "exit_tax_policy", label: "Destinazione exit tax", value: "100% wallet Tesoreria DAO", unit: "policy", category: "Tasse" },
  { key: "penalty_start_pct", label: "Penalty Masonry iniziale", value: "6.0", unit: "%", category: "Penalità" },
  { key: "penalty_decay_hours", label: "Decadimento penalty a 0", value: "48", unit: "ore", category: "Penalità" },
  { key: "penalty_policy", label: "Destinazione penalty", value: "100% wallet Tesoreria DAO", unit: "policy", category: "Penalità" },
  { key: "genesis_min_eth", label: "Soglia minima genesis", value: "10", unit: "ETH", category: "Genesis" },
  { key: "genesis_max_eth", label: "Tetto massimo genesis", value: "100", unit: "ETH equivalenti", category: "Genesis" },
  { key: "referral_bonus_per_qualified", label: "Peso per invitato qualificato", value: "1", unit: "% (max 10%)", category: "Referral" },
  { key: "nft_status", label: "NFT", value: "Rinviati", unit: "fase 2", category: "NFT" },
  { key: "wallet_cap_bps", label: "Cap per wallet (VULN-08)", value: "5.0", unit: "% pool", category: "Genesis" },
  { key: "nft_price_common", label: "Prezzo NFT Common", value: "0.008", unit: "ETH", category: "NFT" },
  { key: "nft_price_legendary", label: "Prezzo NFT Legendary", value: "0.25", unit: "ETH", category: "NFT" },
  { key: "nft_royalty_bps", label: "Royalty secondario", value: "5.0", unit: "%", category: "NFT" },
  { key: "nft_boost_cap_bps", label: "Cap boost NFT cumulativo", value: "1200", unit: "bps", category: "NFT" },
  { key: "oracle_twap_minutes", label: "Finestra TWAP", value: "30", unit: "minuti", category: "Sicurezza" },
  { key: "oracle_max_deviation_pct", label: "Deviazione max tra oracoli", value: "2.0", unit: "%", category: "Sicurezza" },
  { key: "timelock_hours", label: "Timelock governance", value: "48", unit: "ore", category: "Sicurezza" },
];

export const SAFETY_SWITCHES = [
  { key: "wallet_cap", label: "Cap 5% per wallet in genesis (VULN-08)", detail: "ATTIVO: max 5% della pool per singolo indirizzo, anti-whale e anti-sniping. Applicato anche lato API in questa console.", enabled: true },
  { key: "circuit_breaker", label: "Circuit breaker sul TWAP", detail: "Pausa automatica di mint/bond se il TWAP devia >5% in 1h o se i due oracoli divergono >2%.", enabled: false },
  { key: "bond_debt_ceiling", label: "Debt ceiling sui bond", detail: "Riscatto bond consentito solo dal surplus reale del Treasury, con tetto per epoch.", enabled: false },
  { key: "pausable_guardian", label: "Guardian 3/5 multisig", detail: "Pausa d'emergenza con multisig 3/5 e chiavi separate, senza potere di mint.", enabled: false },
  { key: "rate_limiter", label: "Rate limiter sui riscatti", detail: "Limite di flusso di uscita per epoch per evitare bank run atomici.", enabled: false },
  { key: "emergency_withdraw_delay", label: "Emergency exit con delay", detail: "Uscita d'emergenza sempre disponibile, ma con finestra di 24h e nessun reward.", enabled: false },
  { key: "external_reward_cap", label: "Cap reward pool partner", detail: "Le pool con token terzi ($PONS) non possono superare il 20% delle emissioni.", enabled: false },
  { key: "immutable_oracle", label: "Oracle non settabile dall'operator", detail: "Indirizzi oracle fissati al deploy, ogni cambio passa da timelock 48h.", enabled: false },
];

export const SECURITY_FIXES = [
  {
    code: "VULN-01",
    title: "Gatekeeper tax aggirabile",
    severity: "Critica",
    originalRisk: "La sell tax dinamica nel token TOMB (fino al 20%) era aggirabile con un contratto intermedio: il bug noto dall'audit Obelisk causò il bank run del 3 settembre 2021 e il crollo del peg a 0,2–0,3 FTM.",
    mitigation: "Nessuna tassa di vendita nel token. La stabilizzazione avviene nel Treasury con regole verificabili e la tassazione è solo sulle uscite anticipate dalle pool, decrescente e trasparente (exit tax 10%→0 in 7 giorni).",
    status: "Rimosso dal design",
  },
  {
    code: "VULN-02",
    title: "Oracle manipolabile e prezzo spot",
    severity: "Critica",
    originalRisk: "Oracle a prezzo istantaneo / aggiornabile dall'operator: manipolazione con flash loan o swap in pool poco liquide per attivare espansioni fasulle.",
    mitigation: "Doppio oracolo (Uniswap V3 TWAP 30 min + feed secondario), deviazione massima 2%, controllo di freschezza, indirizzi immutabili al deploy. Il peg di riferimento è 1 $SEX = 0,001 ETH.",
    status: "Specificato · integrazione e audit necessari",
  },
  {
    code: "VULN-03",
    title: "Espansione senza tetto",
    severity: "Alta",
    originalRisk: "Mint proporzionale alla supply ad ogni epoch sopra il peg: supply esplosiva e dump strutturale dei reward.",
    mitigation: "Cap di espansione 1,50% della supply per epoch, soglia TWAP 1,03×, deviazione massima dal peg per il mint.",
    status: "Specificato · integrazione e audit necessari",
  },
  {
    code: "VULN-04",
    title: "Debito da bond infinito (death spiral)",
    severity: "Critica",
    originalRisk: "TBOND riscattabile con premio in qualunque momento sopra il peg: la contrazione non è mai permanente, l'inflazione sì. È il difetto economico che ha ucciso Tomb e quasi tutti i fork.",
    mitigation: "Riscatto solo da surplus effettivo del Treasury, debt ceiling per epoch, premio decrescente, finestra di redemption, nessuna promessa di repeg.",
    status: "Specificato · integrazione e audit necessari",
  },
  {
    code: "VULN-05",
    title: "Masonry: timing degli stake (rischio di design)",
    severity: "Alta",
    originalRisk: "Nel Tomb originale si poteva entrare prima della fine di un epoch e ricevere la stampa potenziale; l'uscita delle TSHARE era bloccata per 6 epoch (36h), senza penalty percentuale nella Masonry. La diluizione è un rischio del meccanismo, non un exploit documentato.",
    mitigation: "Nella specifica Sex Tomb: snapshot all'inizio dell'epoch, lock $PUSSYSHARE 6 epoch = 48h, claim reward $SEX 3 epoch = 24h, penalty 6%→0 nelle 48h successive allo sblocco; 100% al wallet Tesoreria DAO nell’asset trattenuto; eventuali acquisti sono manuali e discrezionali. Non sono regole storiche di Tomb né contratti auditati.",
    status: "Prototipo · router da integrare e auditare",
  },
  {
    code: "VULN-06",
    title: "Supply share infinita / operator mint",
    severity: "Alta",
    originalRisk: "Fork con funzioni di mint lasciate all'operator o reward pool senza cap: diluizione arbitraria di TSHARE.",
    mitigation: "Cap rigido 70.000 $PUSSYSHARE, mint disabilitato al cap, ruoli separati (operator ≠ governance ≠ guardian), timelock 48h + multisig 3/5.",
    status: "Specificato · integrazione e audit necessari",
  },
  {
    code: "VULN-07",
    title: "Reentrancy e pattern CEI assente",
    severity: "Alta",
    originalRisk: "Contratti Solidity 0.6.12 con transfer prima dell'aggiornamento di stato nei pool di genesis e nella Masonry (come nel caso esterno Grim Finance).",
    mitigation: "Solidity 0.8.24, ReentrancyGuard, Checks-Effects-Interactions, pull-payment, ERC20 safe transfer, invariant test con fuzzing.",
    status: "Prototipo · test e audit necessari",
  },
  {
    code: "VULN-08",
    title: "Genesis pool sniping / whale dominance",
    severity: "Media",
    originalRisk: "Bot entrano nel primo blocco, raccolgono la maggior parte delle emissioni e dumpano all'unlock.",
    mitigation: "ATTIVO nella demo API: cap 5% per wallet su ogni pool, finestra di commit di 48h, lock 24h, soglie minime e massime di raccolta, emissioni proporzionali al tempo di permanenza.",
    status: "Attivo nella demo API · non on-chain",
  },
  {
    code: "VULN-09",
    title: "Nessun circuit breaker",
    severity: "Alta",
    originalRisk: "In caso de-peg violento il protocollo continua a emettere e a riscattare, accelerando la spirale.",
    mitigation: "Pausa automatica su deviazione TWAP >5%/1h, rate limiter sui riscatti, guardian 3/5 che può solo mettere in pausa, mai mintare.",
    status: "Opzionale, non attivo di default",
  },
  {
    code: "VULN-10",
    title: "Dipendenza da asset volatile + token terzi",
    severity: "Media",
    originalRisk: "Peg a ETH (non a USD) = doppia esposizione; pool con $PONS o stock token introducono rischio di controparte e di brand confusion.",
    mitigation: "Pool partner escluse dall'oracle, cap 20% delle emissioni, rampa USDC/$SEX e ETH single stake come riserva, disclosure esplicita che $PONS non è affiliato a Robinhood.",
    status: "Policy di listing",
  },
  {
    code: "VULN-11",
    title: "UI misleading e rischio di censura / brand",
    severity: "Media",
    originalRisk: "Interfacce grigie che nascondono i rischi; immagini esplicite che portano a rimozione da store, wallet e listing.",
    mitigation: "Tema cinematografico cartoonizzato e non esplicito, disclaimer a prima vista, metriche e parametri sempre visibili, nessuna promessa di rendimento.",
    status: "Visibile in UI · non auditato",
  },
];

export const DOCUMENTS = [
  {
    slug: "overview",
    title: "Cos'è Sex Tomb",
    category: "Protocollo",
    summary: "Manifesto, architettura e posizionamento del fork su Robinhood Chain.",
    body: `## Manifesto
Sex Tomb è un fork didattico e sperimentale del modello seigniorage di Tomb Finance, riscritto per Robinhood Chain (Arbitrum Orbit L2, EVM, chain ID 4663, gas in ETH) con un'estetica cinematografica noir, irriverente ma non esplicita.

## Il modello
Solo tre token, come nel protocollo originale: $SEX (SEXTOMB) insegue 0,001 ETH, $PUSSYSHARE (PUSSYSHARE) raccoglie l'espansione nella Masonry, $DICKBOND (DICKBOND) assorbe supply in contrazione. Nessun token supplementare: i referral redistribuiscono il budget reward esistente. NFT rinviati senza token di boost.

## Perché 0,001 ETH invece di 1 ETH
Un rapporto di peg più piccolo rende leggibili le cifre: 1 $SEX vale circa un millesimo di ETH, senza decimali mostruosi né confusioni di unità. La logica di stabilità non cambia: il protocollo lavora sul rapporto TWAP/prezzo-target, non sulla scala. Il rapporto è fissato al deploy ed è immutabile.

## Specifica proposta rispetto a Tomb (non deployata)
Niente Gatekeeper tax, oracolo doppio con TWAP, cap di espansione, riscatto bond solo da surplus reale, lock $PUSSYSHARE di 48h, claim $SEX dopo 24h e penalty 6%→0 nelle successive 48h, exit tax 10%→0 su 7 giorni, cap 5% per wallet nella demo, soglie minime e massime in genesis, cap di supply per gli share e timelock di governance.

## Natura del progetto
Questa console è una specifica tecnica interattiva con contratti Solidity e test Foundry allegati: raccoglie parametri, calcola combinazioni sostenibili e registra pledge dimostrativi in PostgreSQL. NON è un contratto deployato e NON custodisce fondi.`,
  },
  {
    slug: "tokenomics",
    title: "Tokenomics, tasse e parametri",
    category: "Protocollo",
    summary: "Peg a 0,001 ETH, emissioni, exit tax 10%→0 in 7 giorni, penalty e destini dei flussi.",
    body: `## Peg
1 $SEX = 0,001 ETH. Soglia di espansione 1,03×, soglia di contrazione 0,97×, misurate sul TWAP di 30 minuti con doppio oracolo.

## Epoch ed emissioni
Epoch da 8 ore. Espansione con TWAP ≥ 1,03× e tetto dell'1,50% della supply per epoch (circa 4,5% giornaliero massimo). Sotto 0,97× si apre la contrazione con emissione di bond.

## Exit tax: 10% → 0 in 7 giorni
Sul prelievo delle genesis pool si applica una tassa iniziale del 10% che decade linearmente a zero dopo 7 giorni (168h) di permanenza. Obiettivo: rendere costoso l'ingresso speculativo e gratuito il mantenimento, senza sequestrare mai i fondi.
Destinazione: il 100% va al wallet Tesoreria DAO nell'asset effettivamente trattenuto (share o LP). La multisig potrà decidere manualmente se mantenere gli asset, comprare $PUSSYSHARE dal mercato, scambiarli in $SEX per aiutare il peg, oppure altro da rendicontare. Nessun acquisto è automatico né garantito; ogni operazione espone a rischio di prezzo e slippage.
Questa scelta semplifica i contratti ma concentra discrezionalità nella DAO: wallet multisig, controlli interni, transazioni pubbliche e rendicontazione sono indispensabili. Il protocollo non promette buyback.

## Penalty proposta per Sex Tomb (non prevista nel Tomb originale)
Il blocco $PUSSYSHARE dura 6 epoch da 8h = 48h; il claim delle reward $SEX richiede 3 epoch = 24h. Nel prototipo, depositare o reclamare reward riavvia entrambi i timer dall'ultima interazione: un claim a 24h sposta il primo possibile ritiro share a 72h dal deposito iniziale. Questo comportamento è esplicito e deve essere approvato prima di qualunque deploy. La penalty 6% NON esisteva in Tomb ed è una nuova regola della specifica Sex Tomb (non deployata): non puoi ritirare prima di 48h; se ritiri esattamente allo sblocco pagheresti il 6% delle $PUSSYSHARE ritirate; a 72h il 3%; a 96h lo 0%. Esempio: su 100 share, a 48h riceveresti 94 share e 6 share andrebbero al router; a 72h 97 e 3; da 96h 100 e 0. Le 6 share trattenute a 48h vanno integralmente al wallet Tesoreria DAO come share, non diventano ETH o $SEX automaticamente. Anche la exit tax genesis va al medesimo wallet nell'asset trattenuto (es. LP). La DAO sceglierà manualmente come usarle e pubblicherà le transazioni. Un eventuale acquisto $SEX sotto peg non è programmato né garantito. La destinazione è fissa per il prototipo; un futuro cambio del wallet richiede proposta, timelock, audit e migrazione esplicita, non modifica discrezionale nell'interfaccia.

## Distribuzione dell'espansione
80% alla Masonry, 15% al Treasury come buffer per i riscatti bond, 5% al fondo di stabilizzazione. Nessuna allocazione discrezionale al team durante la genesis.

## $DICKBOND
Emesso solo bruciando $SEX sotto peg. Riscattabile solo quando il Treasury ha surplus effettivo, con debt ceiling per epoch e premio decrescente.

## Parametri modificabili
Tutti i parametri sono proposte con timelock 48h e multisig 3/5. Gli interruttori di sicurezza aggiuntivi sono disattivati di default, tranne il cap 5% per wallet che è attivo.`,
  },
  {
    slug: "genesis",
    title: "Genesis, 5 pool e soglie di lancio",
    category: "Lancio",
    summary: "Come si raccoglie liquidità, con soglia minima 10 ETH e tetto 100 ETH, e come entra USDC.",
    body: `## Sì, parte dalla genesis
Nessuna espansione e nessun peg attivo all'inizio: la futura implementazione dovrebbe allocare un budget fisso di reward agli LP per costruire la liquidità necessaria al TWAP. Le pool sono 5, non 9: concentrazione della liquidità e meno frammentazione.

## Le 5 pool
1. SEX/ETH — Core, 32%, lock 24h, min 4 / max 35 ETH. È il pool del peg.
2. PUSSYSHARE/ETH — Core, 24%, lock 24h, min 2 / max 25 ETH.
3. USDC/$SEX — Stabilità, 16%, lock 24h, min 1,5 / max 18 ETH. USDC bridged come rampa in dollaro, mai fonte primaria del TWAP.
4. $PONS/ETH — Partner, 18%, lock 36h, min 1,5 / max 15 ETH. Token terzo, fuori dall'oracle, max 20% delle emissioni.
5. ETH single stake — Riserva, 10%, lock 12h, min 1 / max 7 ETH.

## Soglie minime e massime
Soft cap proposto: 10 ETH equivalenti, con minimi per pool. La sola somma non autorizza il lancio: devono essere soddisfatte TUTTE le soglie per pool e un oracle indipendente. Se non si raggiunge, la genesis viene estesa di 7 giorni invece di forzare il lancio: nessun peg al buio.
Hard cap proposto: 100 ETH equivalenti, con massimi per pool. Oltre il tetto la pool si chiude e i pledge eccedenti vengono rifiutati: evita concentrazioni eccessive e offre certezza ai primi entranti.

## Token celebri della chain
$PONS entra come pool partner: è il token del launchpad Pons, ha liquidità reale su Uniswap V3/V4 della chain e porta utenti. Ma è un asset terzo volatile, non affiliato a Robinhood: fuori dall'oracle, con lock 36h e tetto emissioni. USDC risolve invece la rampa in dollaro che mancava. Gli stock token (NVDA, SPY) restano opzionali e vanno trattati come rampe, non come collateral.

## Sequenza operativa
Deploy su testnet (46630) → creazione pool Uniswap con LP lockato → GenesisRewardPool da 5 pool con cap 5% per wallet → commit 48h → 14 giorni di genesis → payout 60% immediato e 40% vestito in 30 giorni → attivazione Treasury e Masonry.`,
  },
  {
    slug: "nft",
    title: "Collezione NFT, prezzi e ricavato",
    category: "Incentivi",
    summary: "Quanto costano le carte e dove va il ricavato: liquidità permanente, audit, stabilità, team vestito.",
    body: `## La collezione
Collezione futura di 8 carte in stile poster cinematografico cartoonizzato, non esplicito: velluto, labbra pop-art, cristalli ETH al neon, lapidi art-deco. Quattro rarità, quattro tag di sinergia (PEG, LIQUIDITA, SICUREZZA, GOVERNANCE).

## Prezzi
Common 0,008 ETH (1200+1000 pezzi), Uncommon 0,025 ETH (600+600), Rare 0,08 ETH (240+240), Legendary 0,25 ETH (60+60). Royalty 5% sul secondario, finestra di vendita 14 giorni, max 3 NFT per wallet. Ricavato teorico a sell-out: 116 ETH. Nessuna vendita o royalties attive; ipotesi fase 2.

## Dove va il ricavato
45% liquidità permanente: il fondo compra ETH e $SEX, li unisce in LP e brucia i token di posizione, così la profondità del peg non è revocabile.
25% audit e bug bounty: prima del mainnet serve un audit indipendente, e il ricavato lo finanzia in modo tracciabile.
20% buffer di stabilizzazione: copre i riscatti bond.
10% team e creatori con vesting 12 mesi: unica quota soggetta a lock.

## Come si calcolerebbe un boost (NON attivo)
Solo in fase 2, dopo audit: fino a 3 NFT per wallet. Boost = somma dei bps con diminishing returns oltre 800 bps, tagliata al cap di 1200 bps (12%). La sostenibilità pesa più del boost puro: l'ottimizzatore premia combinazioni con almeno 2 tag di sinergia diversi e penalizza la concentrazione su Legendary a bassa sostenibilità.

## Perché il boost NFT è rinviato
Una combinazione con il boost più alto alza le emissioni effettive oltre il cap e riduce la vita utile del Treasury. L'ottimizzatore cerca il massimo di (boost × sostenibilità^1.35 × diversità) sotto vincolo di cap: mix bilanciati battono le combo pure Legendary.

## Genesis blocks
Il boost NFT non è attivo: la collezione è rimandata alla fase 2 dopo audit e stabilizzazione.`,
  },
  {
    slug: "tomb-history",
    title: "Tomb storico: lock, penali e Gatekeeper",
    category: "Ricerca",
    summary: "La Masonry originale bloccava i prelievi ma non riscuoteva la penalty proposta per Sex Tomb.",
    body: `## Masonry: lock, non multa
La FAQ ufficiale Tomb indica 6 epoch da 6h (36h) per ritirare le TSHARE e 3 epoch da 6h (18h) per richiedere reward TOMB: ogni interazione resettava i timer. In Sex Tomb proponiamo invece epoch da 8h, quindi 6 epoch = 48h sulle $PUSSYSHARE e 3 epoch = 24h sul claim $SEX. La funzione withdraw() del sorgente storico Masonry restituiva l'intero ammontare stakato; non c'era una commissione di uscita percentuale da destinare al Treasury o bruciare. Lo stake prima della fine dell'epoch poteva ricevere reward potenziali: è un rischio di design, non prova di un exploit.

## Genesis
Nel sorgente storico TombGenesisRewardPool esaminato, withdraw() invia al wallet l'intera quantità di LP depositata; emergencyWithdraw() rinuncia ai reward ma restituisce il capitale, senza sottrarre una fee.

## Cosa invece incassava il protocollo
La Gatekeeper era una tassa distinta sulla vendita di TOMB (non una penalty Masonry). Nei materiali Tomb è descritta come inviata alla DAO o bruciata a seconda del prezzo/configurazione. Inoltre la DAO riceveva una quota della nuova emissione (la FAQ indica 18% DAO e 2% dev nei normali epoch di quella versione; durante la debt phase 65% al Treasury per il rimborso dei bond). Sono flussi diversi dalle penalità di prelievo.

## Sex Tomb è una proposta differente
Con epoch Sex Tomb da 8h, il nuovo lock proposto è 6 epoch = 48h sulle share e 3 epoch = 24h sulle reward. Il 6%→0 nel Pleasure Palace e il 10%→0 nelle genesis pool sono stati introdotti in questa specifica Sex Tomb. Non provengono dai contratti Tomb originali. Non sono deployate né auditabili come implementazione completa; servono ulteriori decisioni prima dell'uso.

## Fonti
FAQ ufficiale: https://docs.tomb.com/faq-1
Contratti storici consultati: https://github.com/mentasuave01/tomb-finance-core/blob/master/Masonry/Masonry.sol e https://github.com/mentasuave01/tomb-finance-core/blob/master/TombGenesisRewardPool/TombGenesisRewardPool.sol
Panoramica Gatekeeper del team Tomb: https://tombfinance.medium.com/what-is-tomb-finance-82e8b3db2c09`,
  },
  {
    slug: "security",
    title: "Sicurezza, audit e fork del codice",
    category: "Sicurezza",
    summary: "Il codice originale è pubblico? Cosa correggiamo e cosa serve prima del mainnet.",
    body: `## Il codice è pubblico?
Il codice di Tomb Finance è storico e con licenza MIT: l'organizzazione GitHub @tombfinance oggi conserva soprattutto il repo pubblico tombfinance-assets, mentre i contratti originali (Treasury, Masonry, Oracle, GenesisRewardPool, Solidity 0.6.12) sono documentati su docs.tomb.com e presenti in numerosi fork pubblici e re-implementazioni. Indirizzi Fantom e architettura sono verificabili nella documentazione ufficiale.

## Cosa correggiamo
Le 11 vulnerabilità elencate nella sezione Sicurezza sono obiettivi di revisione, NON fix verificati da audit. In particolare: la Gatekeeper tax viene eliminata, l'oracle diventa doppio con TWAP 30 min, l'espansione ha cap 1,50%, il riscatto bond è condizionato al surplus reale, la Masonry ha 6 epoch (48h) di lock share e 3 epoch (24h) per il claim; la penalty 6% scende a zero nelle 48h successive allo sblocco ed è solo un prototipo, il cap 5% per wallet in genesis è attivo, l'exit tax decade in 7 giorni. Solidity 0.8.24, OpenZeppelin aggiornato, ReentrancyGuard, CEI.

## I contratti inclusi
In questo repository trovi i sorgenti Solidity in /contracts (SextombToken, PussyShare, SexBond, PenaltyRouter, RevenueSplitter, Treasury, Masonry, GenesisPool e un prototipo NFT rinviato) e i test Foundry in /contracts/test con casi sperimentali. Non sono auditati, parte dei contratti legacy è incompleta e lo script deploy NON va usato con fondi reali.

## Cosa NON basta
Un fork non è sicuro perché ha belle parole. Servono: fuzzing e invariant test completi, simulazioni di de-peg, audit esterno indipendente, bug bounty, verifica su Blockscout, multisig con chiavi separate, monitoraggio e incident response pubblicata prima del mainnet.

## Rete
Robinhood Chain: chain ID 4663, testnet 46630, RPC https://rpc.mainnet.chain.robinhood.com, explorer robinhoodchain.blockscout.com, gas ETH, nessun token nativo e nessun airdrop. Qualsiasi 'Robinhood Chain token' è falso.`,
  },
  {
    slug: "governance",
    title: "Governance & parametri opzionali",
    category: "Governance",
    summary: "Timelock, multisig, proposte e interruttori di sicurezza non attivi di default.",
    body: `## Processo
Proposta on-chain → voto ponderato su $PUSSYSHARE stakato → timelock 48h → esecuzione da multisig 3/5. Nessun ruolo può mintare $SEX fuori dalle regole di espansione.

## Interruttori
ATTIVO solo nella demo API: cap 5% per wallet in genesis (VULN-08). La produzione richiede un limite on-chain e oracle verificato.
NON attivi di default: circuit breaker TWAP, debt ceiling dinamico, guardian pausable, rate limiter sui riscatti, emergency exit con delay, cap reward pool partner, oracle immutable. Sono configurabili come proposta: attivarli tutti subito riduce la flessibilità del bootstrap, lasciarli tutti spenti espone a shock. Raccomandazione: 5 su 8 alla fine della genesis, tutti entro la quarta epoch.

## Flussi da approvare
Il 100% delle trattenute genesis e share andrà al wallet Tesoreria DAO. La DAO multisig avrà discrezionalità su eventuali acquisti di $PUSSYSHARE, acquisti di $SEX o altre azioni pubblicate on-chain. La destinazione wallet non è liberamente modificabile: per cambiarla dopo il lancio serve una proposta formale, timelock, audit e migrazione. Non esiste un buyback automatico né una percentuale 30/70 da variare.

## Trasparenza
Ogni proposta e ogni simulazione di parametri restano registrate e consultabili in questa console.`,
  },
  {
    slug: "disclaimer",
    title: "Disclaimer & rischi",
    category: "Legale",
    summary: "Rischio molto alto, nessuna garanzia, nessuna affiliazione.",
    body: `## RISCHIO MOLTO ALTO — LEGGI PRIMA DI QUALSIASI COSA
I protocolli seigniorage/algorithmic peg hanno una storia di fallimenti documentati: Tomb Finance ha perso il peg (fino a 0,2–0,3 FTM nel 2021), la maggior parte dei fork è crollata o è stata rug-pullata, e il TVL del protocollo originale è passato da ~1 miliardo di dollari a poche decine di migliaia. I rendimenti mostrati dai fork erano inflazione di token, non ricavi reali.

## Puoi perdere tutto
$SEX NON è una stablecoin, NON è collateralizzata e NON è garantita. Il peg a 0,001 ETH è un obiettivo algoritmico che può rompersi in modo permanente. $PUSSYSHARE, $DICKBOND e gli eventuali NFT futuri possono valere zero. Bond, liquidità, impermanent loss, bug dei contratti, manipolazione dell'oracle, de-peg di ETH/USDC, rischio di controparte dei token terzi e shock di liquidità sono rischi concreti.

## Tasse e lock
Nel design Sex Tomb (NON nel Tomb originale), la genesis avrebbe lock 24h con exit tax 10%→0 in 7 giorni; la Masonry avrebbe lock share 48h e claim reward 24h. La penalty nuova 6%→0 tra 48h e 96h è definita nella specifica, ma non esiste alcun deploy auditato. Le tasse non sono rimborsabili e vengono riallocate secondo le politiche pubblicate.

## Nessuna affiliazione
Sex Tomb, $SEX e i relativi nomi sono un concept dimostrativo. Non siamo affiliati a Robinhood Markets, a Robinhood Chain, a Pons Labs, a Tomb Finance o ai loro brand. $PONS non è un token ufficiale Robinhood. I marchi citati appartengono ai rispettivi proprietari.

## Nessuna consulenza
Questo sito non è consulenza finanziaria, non è un'offerta di investimento, non raccoglie fondi reali e non è un contratto deployato. I pledge e le simulazioni sono dati dimostrativi salvati in un database locale. Il tema è volutamente ironico e cartoonizzato, senza contenuti espliciti.

## Responsabilità
Non deployare su mainnet senza audit indipendente, revisione legale sulla naming/brand e sulla natura dei token, e piena consapevolezza che la maggior parte dei fork algorithmic-peg fallisce. Contenuti a tema adulto ironico, destinati a un pubblico adulto.`,
  },
];

export const LAUNCH_STEPS = [
  { stepNo: 1, phase: "Fase 0 · Preparazione", title: "Integra contratti e test, poi testnet", duration: "Da stimare", detail: "I contratti in /contracts sono prototipi NON deployabili e lo script di deploy è bloccato. Integra i moduli, risolvi i blocker in contracts/README.md, esegui forge test e invariant/fuzz test. Solo dopo audit indipendente ha senso testnet 46630; mai mainnet prima della revisione." },
  { stepNo: 2, phase: "Fase 0 · Preparazione", title: "Contratti, oracoli e governance", duration: "1 settimana", detail: "Deploy di $SEX (peg 0,001 ETH), $PUSSYSHARE (cap 70.000), $DICKBOND, Treasury, Masonry, PenaltyRouter, RevenueSplitter, doppio oracolo TWAP 30min, Timelock 48h e multisig 3/5. Indirizzi oracle fissati al deploy. Nessuna sell tax nel token." },
  { stepNo: 3, phase: "Fase 2 · Opzionale", title: "NFT fase 2: nessuna vendita nella genesis", duration: "Dopo lancio e audit", detail: "Nella fase 2 valuta la collezione da 8 carte a prezzi 0,008 / 0,025 / 0,08 / 0,25 ETH, royalty 5%, max 3 per wallet. Il RevenueSplitter indirizza il ricavato: 45% liquidità permanente (LP bruciato), 25% audit e bug bounty, 20% buffer, 10% team vestito 12 mesi." },
  { stepNo: 4, phase: "Fase 1 · Genesis", title: "Apri le 5 genesis pool e raccogli liquidità", duration: "48h commit + 14 giorni", detail: "Sì: si parte dalla genesis. Crea le 5 pool (SEX/ETH, PUSSYSHARE/ETH, USDC/$SEX, $PONS/ETH, ETH single), locka l'LP, applica cap 5% per wallet, soglia minima 10 ETH e tetto 100 ETH. Finestra di commit di 48h contro lo sniping, poi reward per blocco." },
  { stepNo: 5, phase: "Fase 1 · Genesis", title: "The Red List: referral a emissione fissa", duration: "In parallelo", detail: "Codice univoco per wallet; +1% del peso relativo per ogni invitato distinto con pledge, massimo +10%. Budget reward per pool fisso: quota = peso / somma pesi, senza mint extra. Prima del mainnet: firma wallet e anti-Sybil. NFT rimandati." },
  { stepNo: 6, phase: "Fase 1 · Genesis", title: "Verifica soglie e chiusura controllata", duration: "Giorno 12–14", detail: "Controlla liquidità minima (10 ETH) e massima (100 ETH), distribuzione dei LP e assenza di concentrazioni. Se il minimo non è raggiunto, estendi la genesis di 7 giorni invece di forzare il lancio. Se si raggiunge il massimo, chiudi le pool e rifiuta i pledge eccedenti." },
  { stepNo: 7, phase: "Fase 2 · Attivazione", title: "Abilita Treasury, Pleasure Palace e tasse", duration: "Giorno 15", detail: "Epoch fissa da 8h; share $PUSSYSHARE bloccate 6 epoch = 48h e claim reward $SEX dopo 3 epoch = 24h. Espansione solo sopra soglia e nel cap. Payout genesis 60% immediato, 40% vestito in 30 giorni. Exit tax genesis separata. La penalty 6%→0 tra 48h e 96h invia tutta la quota trattenuta alla Tesoreria DAO; nessun buyback automatico. Audit prima dell’attivazione." },
  { stepNo: 8, phase: "Fase 2 · Attivazione", title: "Monitoraggio e circuit breaker", duration: "Prime 4 epoch", detail: "Dashboard pubblica su TWAP, supply, debito bond, TVL per pool, concentrazione wallet e gettito delle tasse. Se deviazione >5%/1h scatta la pausa automatica. Attiva tutti gli interruttori opzionali entro la quarta epoch." },
  { stepNo: 9, phase: "Fase 3 · Maturità", title: "Governance, documenti e disclosure", duration: "Continuo", detail: "Pubblica whitepaper, audit, parametri, tasse, disclaimer e incident response. Ogni modifica passa da voto + timelock 48h. Mantieni una policy chiara sui token partner come $PONS e su USDC." },
  { stepNo: 10, phase: "Fase 3 · Maturità", title: "Ce la fai da solo?", duration: "Valutazione onesta", detail: "Con il mio aiuto puoi arrivare molto lontano: specifiche, UI, contratti, test, simulazioni e documenti. Ma NON farlo da solo per il mainnet: servono un auditor Solidity indipendente, un revisore legale per naming/brand e token, un multisig con persone fidate e un piano di incident response. Il fattore di rischio dominante non è il codice, è il modello economico: anche un fork perfetto può perdere il peg." },
];

export const CONTRACT_SNIPPETS = [
  {
    name: "ReferralWeights.sol · peso relativo (prototipo)", language: "solidity",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;
// Nessun mint referral: budget fisso della pool
uint256 public constant BONUS_BPS_PER_INVITEE = 100; // +1% relativo
uint256 public constant MAX_BONUS_BPS = 1000;         // massimo +10%

function weight(address account, uint256 stake) public view returns (uint256) {
    uint256 bps = qualifiedCount[account] * BONUS_BPS_PER_INVITEE;
    if (bps > MAX_BONUS_BPS) bps = MAX_BONUS_BPS;
    return stake + (stake * bps) / 10_000;
}
// reward_i = budgetPool * weight_i / sumAllWeightsAtSnapshot;
// La somma delle reward NON supera budgetPool. Non usare pesi forniti dall'utente.`,
  },
  {
    name: "Deploy.s.sol · protezione", language: "solidity",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;
// Prototipi da integrare e auditare: NON inviare fondi.
contract Deploy is Script {
    error PrototypeNotReady();
    function run() external pure {
        revert PrototypeNotReady();
    }
}`, 
  },
];

export const FAQ = [
  {
    q: "Il codice del vecchio Tomb è pubblico?",
    a: "Sì, storicamente con licenza MIT. L'org GitHub @tombfinance oggi espone soprattutto tombfinance-assets; i contratti originali sono documentati su docs.tomb.com (indirizzi Fantom inclusi) e disponibili in fork/re-implementazioni pubbliche. Verifica sempre licenza e provenienza del repo che scegli.",
  },
  {
    q: "Perché 0,001 ETH e non 1 ETH?",
    a: "Per leggibilità: 1 $SEX vale circa un millesimo di ETH e si evitano decimali enormi. La stabilità lavora sul rapporto TWAP/prezzo-target, quindi la scala non cambia la logica. Il rapporto è fissato al deploy ed è immutabile.",
  },
  {
    q: "In Tomb dove andavano i fondi delle penalità?",
    a: "Nel Tomb originale la Masonry non applicava una penalty percentuale: le TSHARE erano bloccate 6 epoch (36h) e i reward 3 epoch (18h), poi il prelievo restituiva l'intera quota. Nel contratto storico Genesis esaminato, anche il withdraw restituiva il deposito senza fee. Da non confondere con la diversa tassa Gatekeeper sulle vendite di TOMB, destinata alla DAO o bruciata secondo il periodo/prezzo. Sex Tomb propone epoch da 8h e lock 6 epoch = 48h / claim 3 epoch = 24h. La penalty del 6% sulle share (solo dopo il lock) e la exit tax genesis del 10% non sono eredità di Tomb.",
  },
  {
    q: "Come funzionerebbe il 6% sulle share?",
    a: "Nuova regola proposta per Sex Tomb, non una tassa storica Tomb. Prima di 48h non puoi ritirare. Su 100 share, a 48h: 6 trattenute e 94 restituite; a 72h: 3 trattenute e 97 restituite; da 96h: zero trattenute e 100 restituite. Le 6 share vanno tutte al wallet Tesoreria DAO in natura, senza conversione automatica in ETH o $SEX. Se fai claim reward a 24h, i timer nel prototipo si riavviano e puoi ritirare solo 48h dopo. La fee genesis è separata ma segue la stessa destinazione 100% Tesoreria DAO.",
  },
  {
    q: "E se la genesis non raggiunge il minimo?",
    a: "Soglia minima 10 ETH, tetto 100 ETH. Sotto il minimo la genesis viene estendita di 7 giorni; sopra il massimo le pool si chiudono e i pledge eccedenti vengono rifiutati. Nessun lancio forzato al buio.",
  },
  {
    q: "Quanto costano gli NFT e dove va il ricavato?",
    a: "Common 0,008 ETH, Uncommon 0,025, Rare 0,08, Legendary 0,25, royalty 5%, max 3 per wallet. Il ricavato (circa 116 ETH a sell-out) va per 45% in liquidità permanente bruciata, 25% audit e bug bounty, 20% buffer, 10% team vestito 12 mesi.",
  },
  {
    q: "Posso fare tutto da solo con il tuo aiuto?",
    a: "Per specifiche, UI, contratti, test, simulazioni e documenti sì. Per il mainnet no: audit Solidity indipendente, revisore legale, multisig 3/5 con persone fidate e monitoraggio sono indispensabili. Il rischio principale resta il modello economico, non il codice.",
  },
  {
    q: "Il peg è garantito?",
    a: "No. $SEX insegue 0,001 ETH tramite seigniorage, non è collateralizzato. La storia di Tomb e dei suoi fork dimostra che il peg può rompersi in modo permanente.",
  },
];

export const ROOMS = [
  { name: "The Red Room", role: "Genesis", description: "Cinque pool, 10–100 ETH in controvalore. Nessun deposito reale nella demo.", image: "/images/red-room.jpg" },
  { name: "The Pleasure Palace", role: "Masonry", description: "Staking di $PUSSYSHARE e distribuzione delle espansioni, con snapshot di epoch.", image: "/images/after-hours.jpg" },
  { name: "The Bondage Chamber", role: "Bond desk", description: "$DICKBOND: contrazione e riscatti solo da surplus reale, mai garantiti.", image: "/images/nft-moon.jpg" },
  { name: "The Afterparty", role: "Partner pool", description: "Pool $PONS/ETH separata dall'oracolo del peg.", image: "/images/nft-neon.jpg" },
  { name: "The Safe Word Vault", role: "Treasury", description: "Buffer e freni d'emergenza trasparenti, senza promesse di rimborso.", image: "/images/nft-velvet.jpg" },
];

export const REFERRAL_POLICY = {
  bonusBpsPerQualified: 100,
  maxBonusBps: 1000,
  note: "Ogni invitato distinto con pledge registrato porta +1% di peso al farm del referrer, fino a +10%. Il budget della pool resta fisso: reward_i = budget_pool × peso_i / Σpesi_pool. Non si mintano token aggiuntivi.",
  caution: "Demo senza login né firma: un indirizzo inserito a mano non prova la proprietà del wallet. I referral qui sono solo simulati. Prima di fondi reali: firma SIWE, anti-Sybil e verifiche on-chain.",
};

export const REFERRAL_DOC = {
  slug: "referral", title: "The Red List · referral senza inflazione", category: "Genesis",
  summary: "Codice demo per wallet, +1% di peso per invitato qualificato, budget fisso e anti-Sybil prima del lancio.",
  body: `## Come funziona
Ogni wallet demo genera un codice RED- univoco. Un invitato distinto può usarlo solo PRIMA del primo pledge. Non è consentito auto-referral. Un invitato conta come qualificato solo se ha un pledge registrato; il referrer ottiene +1% sul PESO del proprio stake per invitato, fino al massimo del 10% (10 invitati).

## Formula anti-inflazione
Per ogni pool: peso_i = deposito_i × (1 + min(invitati_i,10) × 0,01). Reward_i = budget_pool × peso_i / somma(pesi_pool). Esempio budget 100 e due stake uguali: uno con 1 invitato prende 50,25; l'altro 49,75; la somma resta 100. Le reward referral diluiscono gli altri e NON aumentano le emissioni.

## Soglie
Genesis proposta: soft cap 10 ETH equivalenti, hard cap 100 ETH equivalenti. Minimi delle 5 pool: 4 + 2 + 1,5 + 1,5 + 1 = 10 ETH; massimi 35 + 25 + 18 + 15 + 7 = 100 ETH. Cap 5% per wallet per pool: per saturare il massimo di una pool servono almeno 20 wallet distinti. La demo non verifica la proprietà dei wallet né impedisce identità Sybil. Il valore equivalente ETH per LP e USDC richiede un oracle robusto; la demo usa importi dichiarati, non validati on-chain.

## Limitazioni della demo
Il wallet è una stringa inserita senza firma; chiunque può scrivere l'indirizzo di altri. Non usare dati di questa demo per assegnare token reali. Prima del deploy servono firma wallet (SIWE), regole anti-Sybil, finalizzazione on-chain delle posizioni e audit.`,
};
DOCUMENTS.push(REFERRAL_DOC);
