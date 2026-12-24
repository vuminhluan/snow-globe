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
    greeting: "Dear traveller,",
    text: "Something the colour of autumn has been sleeping where the fir branches meet. I thought it was a fallen leaf, until it moved.",
    sign: "— Elsie",
  },
  {
    color: "#38538f",
    greeting: "Dear friend,",
    text: "Last night, a cloud above the rooftops caught a little golden light. Then came a familiar chime. My Christmas letters can wait a little longer, I think.",
    sign: "— Minh",
  },
  {
    color: "#974565",
    greeting: "Dear friend,",
    text: "Our garden keeper never complains about the cold. Even after last night's snowfall, all I could see was a tiny red point.",
    sign: "— Pip",
  },
  {
    color: "#296980",
    greeting: "Dear night walker,",
    text: "The lamps make little moons on the lake. Sometimes, between them, a shadow goes by. I've never seen it leave a footprint.",
    sign: "— Rosa",
  },
  {
    color: "#ad512c",
    greeting: "To the quiet listener,",
    text: "I tied a red ribbon somewhere among the little firs. On very quiet evenings, I still wonder if I can hear it.",
    sign: "— Otto",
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
  } else if (index === 1 || index === 5) {
    const green = cover ? "#9cccac" : "#286956";
    for (const side of [-1, 1]) {
      pen.save();
      pen.translate(240, 218);
      pen.scale(side, 1);
      stroke("M0 0Q98 -35 134 -124", green, 11);
      for (let i = 0; i < 7; i++) {
        pen.save();
        pen.translate(22 + i * 16, -9 - i * 6 - i * i * 1.26);
        pen.rotate(-i * 0.08);
        stroke("M0 0l9 -48M0 0l50 1", green, 9);
        stroke("M5 -31l4 -17M32 0h17", "#fffaf0", 5);
        pen.restore();
      }
      pen.restore();
    }
    if (index === 1) {
      pen.fillStyle = "#eb762f";
      pen.fill(new Path2D("M156 314Q181 221 304 247Q253 343 156 314"));
      stroke("M145 322L273 260M218 283L215 260M201 292L227 304", golden, 5);
    } else {
      stroke("M232 221Q235 298 174 319M249 221Q254 278 302 295", red, 19);
      stroke(
        "M240 219C143 218 143 122 240 219C334 120 335 220 240 219",
        red,
        21,
      );
      ellipse(240, 217, 20, 17, "#b63436");
    }
  } else if (index === 2) {
    for (const x of [140, 244, 334]) {
      const y = x === 244 ? 208 : 240;
      stroke(`M${x - 50} ${y + 44}l50 -43 50 43`, accent, 16);
      stroke(`M${x - 52} ${y + 35}l52 -45 52 45`, "#fffefa", 11);
      for (const w of [-17, 17]) ellipse(x + w, y + 57, 9, 15, golden);
    }
    ellipse(222, 138, 113, 28, golden);
    for (const [x, y, r] of [
      [160, 116, 39],
      [223, 91, 59],
      [286, 112, 42],
    ])
      ellipse(x, y, r + 15, r, "#fffdf6");
    stroke("M298 144l33 -13M308 161l41 3M286 159l11 16", golden, 6);
  } else if (index === 3) {
    for (let x = 120; x <= 360; x += 48)
      stroke(`M${x} 245v-92l13 -20 13 20v90`, accent, 9);
    stroke("M97 188H386", accent, 10);
    ellipse(236, 269, 155, 59, "#b5cee5");
    pen.fillStyle = red;
    pen.fill(new Path2D("M190 267Q229 198 245 190L265 268Z"));
    ellipse(227, 286, 157, 42, "#fffdf6", -0.06);
    stroke("M142 306q65 -19 127 -8", "#cbddec", 5);
  } else {
    ellipse(236, 253, 165, 74, cover ? "#72abbf" : "#a3cdda");
    for (const x of [147, 324]) {
      stroke(`M${x} 201v-93`, accent, 10);
      ellipse(x, 110, 26, 32, golden);
      ellipse(x, 108, 13, 24, cream);
      stroke(`M${x - 27} 88l27 -24 27 24Z`, accent, 10);
      ellipse(x, 243, 26, 18, golden);
      for (let j = 0; j < 3; j++)
        ellipse(x, 261 + 10 * j, 22 - j * 5, 3, cream);
    }
    ellipse(235, 267, 43, 10, "#447f9b", -0.25);
    stroke("M195 244l59 -5M222 290l53 -4", cream, 4);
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
  const dialog = document.querySelector<HTMLDialogElement>("#card")!;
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
