import sharp from "sharp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#170912" stroke="#d8aa63" stroke-width="2.5"/>
  <path d="M12 35 C19 28 23 25 30 29 C33 25 39 26 52 34 C47 39 41 44 32 44 C23 44 17 40 12 35Z" fill="#e33852" stroke="#f79a96" stroke-width=".8"/>
  <path d="M15 35 C24 38 40 38 49 34 C40 41 24 42 15 35Z" fill="#670b20"/>
  <path d="M48 16 L48 26 M44 20 L48 16 L52 20" fill="none" stroke="#d8aa63" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

let cached: Promise<Buffer> | undefined;

export async function GET() {
  try {
    if (!cached) {
      cached = sharp(Buffer.from(iconSvg)).resize(32, 32).png().toBuffer().then((png) => {
        // Single-image ICO container with an embedded 32x32 PNG.
        const header = Buffer.alloc(22);
        header.writeUInt16LE(1, 2); // icon, not cursor
        header.writeUInt16LE(1, 4); // one image
        header.writeUInt8(32, 6);
        header.writeUInt8(32, 7);
        header.writeUInt16LE(1, 10);
        header.writeUInt16LE(32, 12);
        header.writeUInt32LE(png.length, 14);
        header.writeUInt32LE(22, 18);
        return Buffer.concat([header, png]);
      });
    }
    const bytes = await cached;
    return new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": "image/x-icon", "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    });
  } catch (error) {
    cached = undefined;
    console.error("Favicon render error:", error);
    return new Response("Icon unavailable", { status: 503 });
  }
}
