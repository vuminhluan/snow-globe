import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { showNote } from "../src/cards.ts";

const noop = () => {};
globalThis.Path2D = class {};
const pen = new Proxy({}, { get: (ctx, key) => ctx[key] ?? noop });
globalThis.matchMedia = () => ({ matches: false });
globalThis.ResizeObserver = class {
  constructor(fn) {
    this.resize = fn;
  }
  observe(stage) {
    stage.resize = this.resize;
  }
  disconnect() {}
};

function reader(w, h) {
  const stage = {
    clientWidth: w - 16,
    clientHeight: h - 74,
    classList: { toggle: noop },
    setPointerCapture: noop,
    getBoundingClientRect() {
      return {
        left: 8,
        top: 60,
        width: this.clientWidth,
        height: this.clientHeight,
      };
    },
    addEventListener(name, fn) {
      this[name] = fn;
    },
    removeEventListener(name, fn) {
      assert.equal(this[name], fn);
      delete this[name];
    },
  };
  const spread = { offsetWidth: 960, offsetHeight: 600, style: {} };
  const nodes = {
    ".reader": stage,
    ".spread": spread,
    ".cover": {},
    ".illustration img": {},
    ".leaf": {},
    button: {},
    h2: {},
    p: {},
    strong: {},
  };
  const dialog = {
    style: { setProperty: noop },
    querySelector: (name) => nodes[name],
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
      this.onclose();
    },
  };
  globalThis.document = {
    querySelector: () => dialog,
    createElement: () => ({
      getContext: () => pen,
      toDataURL: () => "drawing",
    }),
  };
  function bounds() {
    const [x, y, s] = spread.style.transform
      .match(/-?[\d.]+(?:e-?[0-9]+)?(?=px|\)$)/g)
      .map(Number);
    const cx = stage.clientWidth / 2 + x,
      cy = stage.clientHeight / 2 + y;
    const halfWidth = (spread.offsetWidth * s) / 2,
      halfHeight = (spread.offsetHeight * s) / 2;
    return {
      left: cx - halfWidth,
      right: cx + halfWidth,
      top: cy - halfHeight,
      bottom: cy + halfHeight,
      s,
    };
  }
  return { stage, nodes, bounds };
}
function pointer(pointerId, clientX, clientY) {
  return { pointerId, clientX, clientY, button: 0 };
}
for (const [w, h] of [
  [320, 884],
  [390, 844],
  [568, 320],
  [844, 390],
  [1280, 800],
]) {
  test(
    w +
      "×" +
      h +
      " opens six fitted spreads, zooms and drags to each edge without losing the card",
    () => {
      const { stage, nodes, bounds } = reader(w, h);
      const signatures = new Set();
      for (let i = 0; i < 6; i++) {
        let closed = 0,
          sounds = 0;
        showNote(
          i,
          () => sounds++,
          () => closed++,
        );
        assert.equal(sounds, 0);
        nodes[".leaf"].onanimationstart();
        assert.equal(sounds, 1);
        signatures.add(nodes.strong.textContent);
        const letter = nodes.p.textContent;
        assert.ok(letter.length > 100);
        const initial = bounds();
        assert.ok(initial.left >= 7.99 && initial.top >= 7.99);
        assert.ok(
          initial.right <= stage.clientWidth - 7.99 &&
            initial.bottom <= stage.clientHeight - 7.99,
        );
        const center = pointer(1, w / 2, h / 2);
        const wheel = (deltaY) =>
          stage.wheel({
            ...center,
            deltaY,
            deltaMode: 0,
            preventDefault: noop,
          });
        wheel(-2000);
        assert.equal(bounds().s, initial.s * 5);
        for (const dx of [-1, 1])
          for (const dy of [-1, 1]) {
            stage.onpointerdown(center);
            stage.onpointermove(pointer(1, dx * 10000, dy * 10000));
            stage.onpointerup(center);
            const { left, right, top, bottom } = bounds();
            assert.ok(
              Math.abs((dx > 0 ? left : stage.clientWidth - right) - 8) < 0.001,
            );
            assert.ok(
              Math.abs((dy > 0 ? top : stage.clientHeight - bottom) - 8) <
                0.001,
            );
          }
        wheel(2000);
        assert.deepEqual(bounds(), initial);
        stage.onpointerdown(center);
        stage.onpointerdown(pointer(2, w / 2 + 40, h / 2));
        stage.onpointermove(pointer(2, w / 2 + 120, h / 2));
        assert.equal(bounds().s, initial.s * 3);
        stage.onpointercancel({ pointerId: 2 });
        const x = bounds().left;
        stage.onpointermove(pointer(1, w / 2 + 12, h / 2));
        assert.ok(Math.abs(bounds().left - x - 12) < 0.001);
        stage.onlostpointercapture(center);
        assert.equal(nodes.p.textContent, letter);
        stage.resize();
        assert.deepEqual(bounds(), initial);
        nodes.button.onclick();
        assert.equal(closed, 1);
        assert.equal(stage.onpointerdown, null);
        assert.equal(stage.wheel, undefined);
      }
      assert.equal(signatures.size, 6);
    },
  );
}

test("the café note is unchanged and the five clues are readable in any order", () => {
  const { nodes } = reader(390, 844);
  const spec = readFileSync(
    new URL(
      "../docs/christmas-2027-playtest-update-7-spec.md",
      import.meta.url,
    ),
    "utf8",
  );
  for (const i of [4, 3, 0, 5, 1, 2]) {
    showNote(i, noop, noop);
    const note = [nodes.h2, nodes.p, nodes.strong].map((n) => n.textContent);
    if (i === 0)
      assert.deepEqual(note, [
        "Dear traveller,",
        "I’ve saved you the seat by the café window. Look for the cocoa with two marshmallows. One is for stirring and one is for luck.",
        "An, at the café",
      ]);
    else assert.ok(spec.includes("> " + note.join("  \n> ")));
    nodes.button.onclick();
  }
});
