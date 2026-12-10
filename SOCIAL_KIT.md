# Sex Tomb · Pre-launch social kit

Download the nine final PNGs from the website's **Social Kit** section. Public URLs are served by `/api/art/sex-tomb-*.png` using images bundled into server code, so they work even if a Git deployment omits the original `public/social/` directory.

- `sex-tomb-x.png` — X, 1600×900
- `sex-tomb-square.png` — Instagram, 1080×1080
- `sex-tomb-story.png` — Stories, 1080×1920
- `sex-tomb-proof.png` — "Before the peg, the proof", 1080×1080
- `sex-tomb-redroom.png` — "The Red Room is not open", 1600×900
- `sex-tomb-testnet.png` — "The curtain rises on testnet", 1600×900
- `sex-tomb-target.png` — "A target is not a promise", 1080×1080
- `sex-tomb-liquidity.png` — "Liquidity before hype", 1080×1080
- `sex-tomb-shortcuts.png` — "No shortcuts to opening night", 1080×1920

The original JPGs in `public/` are working artwork. If you change them, run `node scripts/embed-art.mjs` and commit the regenerated `src/lib/art-data.ts`; the live API builds images from that source module. `node scripts/build-social.mjs` also creates optional standalone PNGs in `public/social/` for local editing.

## Publication rules

1. Always say **concept / in preparation**, not live. No audited deployment or real deposits exist.
2. The target **1 SEX ≈ 0.001 ETH is NOT guaranteed**. The risk of total loss is very high.
3. Do not promise APY, profit, buybacks, full collateralization, guaranteed redemption or a launch date.
4. This is an **independent project not affiliated with Robinhood Markets**. Do not use third-party logos as your own identity.
5. Do not solicit ETH or wallet connections before testnet integration, audits, legal review, genuine refund mechanics and a documented go/no-go decision.
6. Treasury custody is centralized in the proposed single-key wallet. Publish material risks; never imply independent custody safeguards that do not exist.
7. Text in `src/lib/social.ts` is draft pre-launch copy. Recheck facts, market/chain details and legal rules before publishing.

These assets are **informational pre-launch material**, not an investment offer or a certification of safety.
