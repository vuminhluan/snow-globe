import * as T from "three";
import { inspectSpread } from "./card-reader.ts";
import { cardAnchors } from "./layout.ts";
import { bake, ball, block, gold, group, line, shape } from "./model.ts";

const notes = [
  {
    color: "#b93842",
    greeting: "Dear traveller,",
    text: "I’ve saved you the seat by the café window. Look for the cocoa with two marshmallows. One is for stirring and one is for luck.",
    sign: "An, at the café",
  },
  {
    color: "#216d65",
    greeting: "Dear night skater,",
    text: "I found your mitten by the lake. It’s drying by our stove, right next to its twin. Come by after your last lap!",
    sign: "Elsie, the knitter",
  },
  {
    color: "#38538f",
    greeting: "Dear friend,",
    text: "A robin rode on my postbag all the way up the hill. I’ve drawn him here so he can go a little farther with you.",
    sign: "Minh, the postman",
  },
  {
    color: "#974565",
    greeting: "To my first customer,",
    text: "Dad says stars need five points. My little sister says six. I baked a tray of each. Will you come and settle it?",
    sign: "Pip, the baker’s son",
  },
  {
    color: "#296980",
    greeting: "Dear late walker,",
    text: "I leave the lakeside lamps burning a little longer on Christmas Eve. I like seeing two rows of lights, one on the path and one in the ice.",
    sign: "Rosa, the lamplighter",
  },
  {
    color: "#ad512c",
    greeting: "To the quiet listener,",
    text: "I tuned the chapel bells this morning. At midnight listen for the smallest one. My grandson gets to ring it for the first time.",
    sign: "Otto, the bell keeper",
  },
];

function drawing(index: number, cover: boolean) {
  const c = document.createElement("canvas");
  const resolution = cover ? 1 : 3;
  c.width = 480 * resolution;
  c.height = (cover ? 600 : 420) * resolution;
  const pen = c.getContext("2d")!;
  pen.scale(resolution, resolution);
  const cream = "#fff0cc",
    red = "#e75043",
    golden = "#f6bf58",
    ink = "#4f342d";
  function ellipse(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    angle = 0,
  ) {
    pen.beginPath();
    pen.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    pen.fillStyle = color;
    pen.fill();
  }
  function stroke(d: string, color: string, width: number) {
    pen.lineWidth = width;
    pen.strokeStyle = color;
    pen.stroke(new Path2D(d));
  }
  pen.lineCap = "round";
  if (cover) {
    pen.fillStyle = notes[index].color;
    pen.fillRect(0, 0, 480, 600);
    pen.setLineDash([11, 11]);
    pen.lineWidth = 4;
    pen.strokeStyle = cream;
    pen.strokeRect(22, 22, 436, 556);
    pen.setLineDash([]);
    pen.translate(0, 86);
  } else {
    // Two translucent washes and little flecks of unpainted paper.
    const tint = notes[index].color;
    ellipse(236, 214, 172, 165, tint + "16", -0.35);
    ellipse(243, 207, 161, 174, tint + "10", 0.23);
    for (let i = 0; i < 31; i++) {
      const a = i * 2.4,
        r = 140 + Math.sin(i * 1.4) * 24;
      ellipse(
        240 + Math.sin(a) * r,
        212 + Math.cos(a) * r,
        2 + (i % 3),
        2 + (i % 3),
        "#fffdf4",
      );
    }
  }
  const accent = cover ? cream : notes[index].color;
  for (const [x, y] of [
    [86, 150],
    [374, 101],
    [360, 321],
    [132, 64],
    [64, 290],
  ]) {
    pen.save();
    pen.translate(x, y);
    stroke("M-12 0H12M0 -16V16", golden, 6);
    pen.restore();
  }
  if (index === 0) {
    stroke("M312 194 C407 159 388 284 301 270", cover ? cream : "#478a7a", 22);
    ellipse(228, 327, 126, 18, golden);
    pen.fillStyle = cover ? cream : "#478a7a";
    pen.fill(new Path2D("M127 169H331Q331 335 226 328Q127 326 127 169"));
    ellipse(229, 170, 102, 23, cream);
    ellipse(229, 171, 88, 16, ink);
    for (const x of [203, 254]) {
      ellipse(x, 159, 18, 12, "white", 0.3);
      stroke("M" + x + " 128 q-22 -20 0 -38 q18 -14 0 -35", accent, 7);
    }
    pen.fillStyle = red;
    pen.fill(
      new Path2D("M229 277C135 217 225 201 229 236C249 191 310 230 229 277"),
    );
  } else if (index === 1) {
    pen.translate(240, 210);
    pen.rotate(0.27);
    pen.translate(-240, -210);
    pen.fillStyle = red;
    pen.fill(new Path2D("M162 305L154 160C147 32 326 29 321 165L316 297Z"));
    ellipse(157, 221, 34, 79, red, -0.63);
    stroke("M174 309H309", accent, 60);
    for (let i = 0; i < 6; i++) {
      pen.save();
      pen.translate(238, 178);
      pen.rotate((i * Math.PI) / 3);
      stroke("M0 0V-56M-12 -42L0 -29L12 -42", cream, 6);
      pen.restore();
    }
    stroke("M184 259H304", golden, 9);
    if (!cover) {
      pen.setLineDash([3, 9]);
      stroke("M170 309H314", cream, 6);
      pen.setLineDash([]);
      stroke(
        "M324 311C361 306 392 255 369 243C344 231 334 308 399 302",
        accent,
        5,
      );
    }
  } else if (index === 3) {
    pen.fillStyle = golden;
    const star = new Path2D(
      "M240 64L281 159L388 169L306 240L329 349L240 293L146 349L170 240L90 169L199 159Z",
    );
    pen.fill(star);
    pen.strokeStyle = cream;
    pen.lineWidth = 10;
    pen.stroke(star);
    for (const x of [213, 267]) ellipse(x, 202, 8, 10, ink);
    stroke("M216 234Q240 256 264 234", ink, 8);
    if (!cover) {
      const six = new Path2D(
        "M347 237L367 263L400 263L389 295L404 324L369 327L350 354L331 326L297 326L311 295L296 266L329 265Z",
      );
      pen.fillStyle = "#bd733d";
      pen.fill(six);
      pen.strokeStyle = cream;
      pen.lineWidth = 6;
      pen.stroke(six);
      stroke(
        "M331 294Q336 287 341 293M358 293Q363 286 368 293M343 306Q350 311 357 305",
        ink,
        4,
      );
    }
  } else if (index === 4) {
    stroke("M198 114Q240 22 282 114", golden, 12);
    pen.fillStyle = golden;
    pen.fill(new Path2D("M160 162H320L296 306H184Z"));
    stroke("M240 163V302M148 159L240 97L332 159ZM165 308H315", accent, 18);
    ellipse(240, 246, 28, 44, cream);
    if (!cover) {
      stroke("M107 328Q226 321 368 326M141 350L189 351M326 342H365", accent, 4);
      stroke("M211 337L272 338M224 349L267 350M232 363H257", golden, 6);
    }
  } else if (index === 5) {
    ellipse(240, 302, 36, 36, red);
    pen.fillStyle = golden;
    pen.fill(
      new Path2D("M118 290C176 240 112 106 240 106C368 106 304 240 362 290Z"),
    );
    stroke("M122 287H358M162 246H317", cream, 14);
    ellipse(201, 93, 50, 25, red, 0.4);
    ellipse(279, 93, 50, 25, red, -0.4);
    ellipse(240, 106, 23, 22, "#b63336");
    if (!cover)
      stroke(
        "M110 204L80 194M112 232L75 244M364 201L395 187M368 232L402 238",
        accent,
        7,
      );
  } else {
    stroke("M79 329 Q264 350 388 289M167 322L214 274M241 321L264 281", ink, 10);
    ellipse(331, 236, 94, 26, ink, -0.46);
    ellipse(238, 217, 118, 92, cream);
    ellipse(186, 165, 76, 75, ink);
    ellipse(174, 201, 74, 70, red);
    ellipse(262, 203, 74, 42, "#a55e3c", 0.28);
    ellipse(149, 145, 10, 10, cream);
    stroke("M121 170L87 184L123 185", golden, 10);
    ellipse(357, 316, 33, 12, "#418966", 0.4);
    if (!cover) {
      ellipse(314, 294, 25, 9, "#307662", 0.66);
      ellipse(347, 281, 21, 9, "#439466", -0.91);
      for (const x of [321, 339, 332])
        ellipse(x, x === 332 ? 313 : 301, 9, 9, red);
      ellipse(152, 144, 3, 3, "white");
    }
  }
  return c;
}
export function hangingCards(scene: T.Scene) {
  const cards = cardAnchors.map(({ angle, y, r }, index) => {
    const anchor = group(
      scene,
      Math.sin(angle) * r,
      y,
      Math.cos(angle) * r - 1,
    );
    anchor.rotation.y = angle;
    const card = group(anchor);
    card.scale.setScalar(0.7);
    line(
      card,
      [
        [-0.35, 0.54, 0],
        [0, 1.2, -0.24],
        [0, 1.35, -1.65],
      ],
      0.024,
      gold,
    );
    line(
      card,
      [
        [0.35, 0.54, 0],
        [0, 1.2, -0.24],
      ],
      0.024,
      gold,
    );
    ball(card, 0, 1.18, -0.24, 0.085, 0.085, 0.085, gold);
    block(card, 0, 0, 0, 1.06, 1.31, 0.09, "#ffdc98");
    block(card, -0.49, 0, 0.04, 0.09, 1.29, 0.055, notes[index].color);
    block(card, 0, 0, -0.08, 1.06, 1.31, 0.035, notes[index].color).rotation.y =
      0.05;
    bake(card);
    const map = new T.CanvasTexture(drawing(index, true));
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    shape(
      card,
      new T.PlaneGeometry(1, 1.25),
      new T.MeshBasicMaterial({ map, toneMapped: false }),
      0,
      0,
      0.047,
    );
    card.userData.action = { kind: "card", index };
    card.userData.hitRadius = 25;
    return card;
  });
  return (t: number, fixed: boolean) => {
    cards.forEach((card, i) => {
      const sway = fixed || i !== 0 ? 0 : Math.sin(t * 1.38 + i) * 0.082;
      card.rotation.set(-0.21, sway * 0.45, sway - 0.045);
      card.position.x = sway * 0.85;
    });
  };
}
export function showNote(index: number, paper: () => void, close: () => void) {
  const dialog = document.querySelector("dialog")!;
  const note = notes[index];
  dialog.querySelector<HTMLImageElement>(".cover")!.src = drawing(
    index,
    true,
  ).toDataURL();
  dialog.querySelector<HTMLImageElement>(".illustration img")!.src = drawing(
    index,
    false,
  ).toDataURL();
  dialog.style.setProperty("--ink", note.color);
  dialog.querySelector("h2")!.textContent = note.greeting;
  dialog.querySelector("p")!.textContent = note.text;
  dialog.querySelector("strong")!.textContent = note.sign;
  dialog.querySelector("button")!.onclick = () => dialog.close();
  const leaf = dialog.querySelector<HTMLElement>(".leaf")!;
  leaf.onanimationstart = () => {
    if (dialog.open) paper();
  };
  dialog.showModal();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) paper();
  const dispose = inspectSpread(
    dialog.querySelector<HTMLElement>(".reader")!,
    dialog.querySelector<HTMLElement>(".spread")!,
  );
  dialog.onclose = () => {
    leaf.onanimationstart = null;
    dispose();
    close();
  };
}
