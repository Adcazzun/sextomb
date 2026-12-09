import sharp from "sharp";
import { ART_DATA } from "@/lib/art-data";
import { POSTERS, SCENES, renderPosterSvg } from "@/lib/art";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const pngCache = new Map<string, Promise<Buffer>>();
const cacheHeaders = { "Cache-Control": "public, max-age=86400, s-maxage=604800" };

export async function GET(_request: Request, context: { params: Promise<{ name: string }> }) {
  const { name } = await context.params;
  const sceneKey = SCENES[name];
  if (sceneKey && ART_DATA[sceneKey]) {
    const bytes = Buffer.from(ART_DATA[sceneKey], "base64");
    return new Response(new Uint8Array(bytes), {
      headers: { ...cacheHeaders, "Content-Type": "image/jpeg", "Content-Length": String(bytes.length) },
    });
  }
  if (POSTERS[name]) {
    const svg = renderPosterSvg(name);
    if (!svg) return new Response("Artwork unavailable", { status: 404 });
    try {
      let task = pngCache.get(name);
      if (!task) {
        task = sharp(Buffer.from(svg)).png().toBuffer();
        pngCache.set(name, task);
      }
      const bytes = await task;
      return new Response(new Uint8Array(bytes), {
        headers: { ...cacheHeaders, "Content-Type": "image/png", "Content-Length": String(bytes.length) },
      });
    } catch (error) {
      pngCache.delete(name);
      console.error("Failed to render social artwork:", error);
      return new Response("Artwork render unavailable", { status: 503 });
    }
  }
  return new Response("Unknown artwork", { status: 404 });
}
