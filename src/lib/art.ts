import { ART_DATA } from "@/lib/art-data";

export const SCENES: Record<string, string> = {
  "hero.jpg": "hero",
  "profile.jpg": "hero",
  "red-room.jpg": "redRoom",
  "after-hours.jpg": "afterHours",
  "room-moon.jpg": "roomMoon",
  "room-neon.jpg": "roomNeon",
  "room-velvet.jpg": "roomVelvet",
};

export type PosterSpec = {
  background: string; width: number; height: number; variant: string;
  headline?: string; accent?: string; detail?: string;
};
export const POSTERS: Record<string, PosterSpec> = {
  "sex-tomb-x.png": { background: "velvetWide", width: 1600, height: 900, variant: "wide" },
  "sex-tomb-square.png": { background: "velvetWide", width: 1080, height: 1080, variant: "square" },
  "sex-tomb-story.png": { background: "velvetPortrait", width: 1080, height: 1920, variant: "story" },
  "sex-tomb-proof.png": { background: "proof", width: 1080, height: 1080, variant: "proof" },
  "sex-tomb-redroom.png": { background: "redDoor", width: 1600, height: 900, variant: "redroom" },
  "sex-tomb-testnet.png": { background: "afterHours", width: 1600, height: 900, variant: "quote", headline: "THE CURTAIN RISES", accent: "ON TESTNET.", detail: "Valueless rehearsal first. No real deposits." },
  "sex-tomb-target.png": { background: "roomNeon", width: 1080, height: 1080, variant: "quote", headline: "A TARGET IS", accent: "NOT A PROMISE.", detail: "0.001 ETH is a design objective, never a guarantee." },
  "sex-tomb-liquidity.png": { background: "roomMoon", width: 1080, height: 1080, variant: "quote", headline: "LIQUIDITY", accent: "BEFORE HYPE.", detail: "Depth, pricing and refunds come before attention." },
  "sex-tomb-shortcuts.png": { background: "roomVelvet", width: 1080, height: 1920, variant: "quote", headline: "NO SHORTCUTS", accent: "TO OPENING NIGHT.", detail: "Testnet. Audit. Legal review. Then a decision." },
};

export function renderPosterSvg(name: string): string | null {
  const spec = POSTERS[name];
  if (!spec || !ART_DATA[spec.background]) return null;
  const { width, height, variant } = spec;
  const wide = variant === "wide" || variant === "redroom";
  const x = wide ? 100 : 70;
  const heroY = variant === "story" ? 355 : wide ? 345 : 330;
  const mainFont = wide ? 130 : variant === "story" ? 102 : 100;
  const footerY = height - (wide ? 88 : 135);
  const base = `<defs>
    <linearGradient id="shade"><stop stop-color="#080305" stop-opacity=".96"/><stop offset=".68" stop-color="#170409" stop-opacity=".73"/><stop offset="1" stop-color="#080305" stop-opacity=".22"/></linearGradient>
    <linearGradient id="bottom" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#090305" stop-opacity="0"/><stop offset="1" stop-color="#090305" stop-opacity=".94"/></linearGradient>
  </defs>
  <image href="data:image/jpeg;base64,${ART_DATA[spec.background]}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/>
  <rect width="${width}" height="${height}" fill="url(#shade)"/>
  <rect y="${height - 360}" width="${width}" height="360" fill="url(#bottom)"/>
  <rect x="${x}" y="${wide ? 107 : 118}" width="${wide ? 358 : 425}" height="55" rx="27" fill="#37101b" stroke="#d7ae68" stroke-width="2"/>
  <text x="${x + 21}" y="${wide ? 143 : 153}" fill="#e9c47a" font-size="${wide ? 22 : 20}" font-family="DejaVu Sans" letter-spacing="2">INDEPENDENT PROJECT</text>`;
  const footer = `<text x="${x}" y="${footerY}" fill="#ff9ca6" font-size="${wide ? 23 : 20}" font-family="DejaVu Sans" font-weight="bold">CONCEPT · NOT LIVE · VERY HIGH RISK</text>
    <text x="${x}" y="${footerY + 35}" fill="#d7c2be" font-size="${wide ? 19 : 16}" font-family="DejaVu Sans">On Robinhood Chain · Not affiliated with Robinhood Markets</text>`;
  let body;
  if (variant === "quote") {
    body = `<text x="${x}" y="${heroY}" fill="#fff1e8" font-size="${variant === "quote" && height > 1400 ? 86 : 76}" font-family="DejaVu Serif" font-weight="bold">${spec.headline ?? "SEX TOMB"}</text>
      <text x="${x}" y="${heroY + 104}" fill="#ff5b6b" font-size="${height > 1400 ? 82 : 74}" font-family="DejaVu Serif" font-weight="bold" font-style="italic">${spec.accent ?? ""}</text>
      <rect x="${x}" y="${heroY + 132}" width="${Math.min(width - x * 2, 760)}" height="3" fill="#d7ae68"/>
      <text x="${x}" y="${heroY + 218}" fill="#fff1e8" font-size="30" font-family="DejaVu Sans">Sex Tomb · Independent DeFi concept</text>
      <text x="${x}" y="${heroY + 274}" fill="#e9c47a" font-size="26" font-family="DejaVu Sans">${spec.detail ?? "No deposits. No live contracts."}</text>`;
  } else if (variant === "proof") {
    body = `<text x="${x}" y="${heroY}" fill="#fff1e8" font-size="73" font-family="DejaVu Serif" font-weight="bold">BEFORE THE PEG,</text>
      <text x="${x}" y="${heroY + 103}" fill="#ff5b6b" font-size="99" font-family="DejaVu Serif" font-weight="bold" font-style="italic">THE PROOF.</text>
      <rect x="${x}" y="${heroY + 133}" width="650" height="3" fill="#d7ae68"/>
      <text x="${x}" y="${heroY + 216}" fill="#fff1e8" font-size="32" font-family="DejaVu Sans">Sex Tomb · Testnet first. Audit next.</text>
      <text x="${x}" y="${heroY + 273}" fill="#e9c47a" font-size="26" font-family="DejaVu Sans">$SEX targets 0.001 ETH. Not guaranteed.</text>
      <text x="${x}" y="${heroY + 332}" fill="#fff1e8" font-size="25" font-family="DejaVu Sans">No deposits. No live contracts.</text>`;
  } else if (variant === "redroom") {
    body = `<text x="${x}" y="${heroY}" fill="#fff1e8" font-size="105" font-family="DejaVu Serif" font-weight="bold">THE RED ROOM</text>
      <text x="${x}" y="${heroY + 112}" fill="#ff5b6b" font-size="105" font-family="DejaVu Serif" font-weight="bold" font-style="italic">IS NOT OPEN.</text>
      <rect x="${x}" y="${heroY + 139}" width="910" height="3" fill="#d7ae68"/>
      <text x="${x}" y="${heroY + 218}" fill="#fff1e8" font-size="32" font-family="DejaVu Sans">Sex Tomb · Genesis in preparation.</text>
      <text x="${x}" y="${heroY + 273}" fill="#e9c47a" font-size="28" font-family="DejaVu Sans">No funds accepted. Peg not guaranteed.</text>`;
  } else {
    body = `<text x="${x}" y="${heroY}" fill="#fff1e8" font-size="${mainFont}" font-family="DejaVu Serif" font-weight="bold" letter-spacing="-5">SEX</text>
      <text x="${x + (wide ? 330 : 260)}" y="${heroY}" fill="#ff5b6b" font-size="${mainFont}" font-family="DejaVu Serif" font-weight="bold" font-style="italic" letter-spacing="-5">TOMB</text>
      <rect x="${x}" y="${heroY + 20}" width="${wide ? 870 : 650}" height="3" fill="#d7ae68"/>
      <text x="${x}" y="${heroY + 102}" fill="#fff1e8" font-size="${wide ? 37 : 29}" font-family="DejaVu Sans" font-weight="bold">$SEX · $PUSSYSHARE · $DICKBOND</text>
      <text x="${x}" y="${heroY + 157}" fill="#e9c47a" font-size="${wide ? 30 : 26}" font-family="DejaVu Sans">1 SEX ≈ 0.001 ETH · Target, not a promise</text>
      <text x="${x}" y="${heroY + 216}" fill="#fff1e8" font-size="${wide ? 30 : 25}" font-family="DejaVu Sans">Genesis in preparation · No deposits open</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${base}${body}${footer}</svg>`;
}
