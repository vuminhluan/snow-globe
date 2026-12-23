import * as T from "three";
import { cardAnchors } from "./layout.ts";
import { ball, block, gold, group, line, shape } from "./model.ts";

const notes = [
  {
    color: "#b93842",
    lang: "vi",
    greeting: "Gửi người đi qua làng,",
    text: "Nếu đôi tay bạn đã lạnh, ghé quán nhé. Mình vừa đun một nồi ca cao và để dành cho bạn chiếc cốc có hai viên kẹo dẻo.",
    sign: "An, chủ quán cà phê",
  },
  {
    color: "#216d65",
    lang: "en",
    greeting: "Dear night skater,",
    text: "I found your mitten by the lake. It’s drying by our stove, right next to its twin. Come by after your last lap!",
    sign: "Elsie, the knitter",
  },
  {
    color: "#38538f",
    lang: "vi",
    greeting: "Bạn thân mến,",
    text: "Sáng nay có một chú chim sẻ đậu trên hộp thư. Mình vẽ chú vào đây để khi bạn mở thiệp, chú cũng được đi xa một chuyến.",
    sign: "Minh, người đưa thư",
  },
];

function drawing(index: number, cover: boolean) {
  const c = document.createElement("canvas");
  c.width = 480;
  c.height = cover ? 600 : 420;
  const pen = c.getContext("2d")!;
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
    stroke("M312 194 C407 159 388 284 301 270", cream, 22);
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
    stroke("M174 309H309", cream, 60);
    for (let i = 0; i < 6; i++) {
      pen.save();
      pen.translate(238, 178);
      pen.rotate((i * Math.PI) / 3);
      stroke("M0 0V-56M-12 -42L0 -29L12 -42", cream, 6);
      pen.restore();
    }
    stroke("M184 259H304", golden, 9);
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
    card.userData.hitRadius = 23;
    return card;
  });
  return (t: number, fixed: boolean, overview: boolean) => {
    cards.forEach((card, i) => {
      const sway = fixed ? 0 : Math.sin(t * 1.38 + i) * 0.082;
      card.scale.setScalar(overview ? 1.36 : 1);
      card.rotation.set(-0.21, sway * 0.45, sway - 0.045);
      card.position.x = sway * 1.2;
    });
  };
}
export function showNote(index: number, close: () => void) {
  const dialog = document.querySelector("dialog")!;
  const note = notes[index];
  dialog.lang = note.lang;
  dialog.style.setProperty("--ink", note.color);
  dialog.querySelector("img")!.src = drawing(index, false).toDataURL();
  dialog.querySelector("h2")!.textContent = note.greeting;
  dialog.querySelector("p")!.textContent = note.text;
  dialog.querySelector("strong")!.textContent = note.sign;
  const button = dialog.querySelector("button")!;
  button.ariaLabel = note.lang === "vi" ? "Đóng thiệp" : "Close card";
  button.onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  dialog.onclose = close;
  dialog.showModal();
}
