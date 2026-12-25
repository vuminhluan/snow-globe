import test from "node:test";
import assert from "node:assert/strict";
import { publicAsset } from "../src/assets.ts";

test("public assets respect root and relative deployment bases", () => {
  assert.equal(publicAsset("sounds/bell.mp3"), "/sounds/bell.mp3");
  assert.equal(publicAsset("/sounds/bell.mp3", "./"), "./sounds/bell.mp3");
  assert.equal(publicAsset("village-still.webp", "/snow-globe/"), "/snow-globe/village-still.webp");
  assert.equal(publicAsset("/globe.svg", "/snow-globe"), "/snow-globe/globe.svg");
});
