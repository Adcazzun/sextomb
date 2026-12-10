import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ART_DATA } from "../src/lib/art-data";
import { POSTERS, SCENES } from "../src/lib/art";
import { GET as getArtwork } from "../src/app/api/art/[name]/route";
import { GET as getFavicon } from "../src/app/api/favicon/route";
import { SOCIAL_ASSETS, SOCIAL_COPY } from "../src/lib/social";

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const context = (name: string) => ({ params: Promise.resolve({ name }) });

test("all homepage scenes are served from compiled source, not from public/", async () => {
  assert.equal(Object.keys(SCENES).length, 7);
  assert.equal(SCENES["profile.jpg"], "hero");
  for (const name of Object.keys(SCENES)) {
    const key = SCENES[name];
    assert.ok(ART_DATA[key]?.length > 1000);
    const response = await getArtwork(new Request(`http://localhost/api/art/${name}`), context(name));
    assert.equal(response.status, 200, name);
    assert.match(response.headers.get("content-type") ?? "", /image\/jpeg/);
    const bytes = Buffer.from(await response.arrayBuffer());
    assert.equal(bytes[0], 0xff);
    assert.equal(bytes[1], 0xd8);
  }
});

test("nine downloadable social PNGs are generated from source artwork", async () => {
  assert.equal(SOCIAL_ASSETS.length, 9);
  assert.equal(Object.keys(POSTERS).length, 9);
  for (const asset of SOCIAL_ASSETS) {
    const name = asset.path.split("/").at(-1)!;
    const response = await getArtwork(new Request(`http://localhost${asset.path}`), context(name));
    assert.equal(response.status, 200, name);
    assert.match(response.headers.get("content-type") ?? "", /image\/png/);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()).subarray(0, 8), pngSignature);
  }
});

test("unknown image names are rejected and brand favicon is a valid icon container", async () => {
  const missing = await getArtwork(new Request("http://localhost/api/art/unknown.jpg"), context("unknown.jpg"));
  assert.equal(missing.status, 404);
  assert.match(readFileSync("src/app/icon.svg", "utf8"), /viewBox="0 0 64 64"/);
  const favicon = await getFavicon();
  assert.equal(favicon.status, 200);
  const bytes = Buffer.from(await favicon.arrayBuffer());
  assert.equal(bytes.readUInt16LE(2), 1); // ICO type
  assert.equal(bytes.readUInt16LE(4), 1); // one embedded image
});

test("English captions never invite deposits or guarantee a peg", () => {
  assert.equal(SOCIAL_COPY.length, 9);
  for (const post of SOCIAL_COPY) {
    assert.match(post.text, /no deposits/i);
    assert.match(post.text, /(not guaranteed|not a promise|not a guarantee|no guaranteed peg)/i);
    assert.doesNotMatch(post.text, /guaranteed profit|earn\s+[1-9]|\bAPY\s*[1-9]/i);
  }
});
