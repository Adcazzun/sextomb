import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { SOCIAL_ASSETS, SOCIAL_COPY } from "../src/lib/social";

const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

test("social kit provides five standalone nonempty PNG assets", () => {
  assert.equal(SOCIAL_ASSETS.length, 5);
  for (const asset of SOCIAL_ASSETS) {
    const file = `public${asset.path}`;
    assert.ok(statSync(file).size > 50_000, `${file} should not be blank`);
    assert.deepEqual(readFileSync(file).subarray(0, 8), pngSignature);
  }
});

test("pre-launch English captions do not invite deposits or promise a peg", () => {
  assert.equal(SOCIAL_COPY.length, 5);
  for (const post of SOCIAL_COPY) {
    assert.match(post.text, /no deposits/i);
    assert.match(post.text, /(not guaranteed|not a promise|not a guarantee|no guaranteed peg)/i);
    assert.doesNotMatch(post.text, /guaranteed profit|earn\s+[1-9]|\bAPY\s*[1-9]/i);
  }
});
