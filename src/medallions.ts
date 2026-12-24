// All seven vignettes share a 100-unit drawing surface. Drawing directly at
// the destination scale keeps the same edges in a toast and a full-size PNG.
const enamel = {
  jolly: ["#337e7e", "#113646"],
  melody: ["#984661", "#451d43"],
  lamps: ["#4677a2", "#162f50"],
  snowmen: ["#437e92", "#193858"],
  star: ["#735182", "#271e49"],
  cups: ["#34877c", "#103d45"],
  cottages: ["#576e9d", "#23234e"],
};

export function drawMedallion(
  ctx: CanvasRenderingContext2D,
  id: keyof typeof enamel,
  x: number,
  y: number,
  size: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.lineJoin = ctx.lineCap = "round";

  type Paint = string | CanvasGradient;
  const ink = "#202342",
    gold = "#f5b956",
    light = "#fff0b8",
    white = "#fffcf0";
  function wash(top: number, bottom: number, a: string, b: string) {
    const paint = ctx.createLinearGradient(0, top, 0, bottom);
    paint.addColorStop(0, a);
    paint.addColorStop(1, b);
    return paint;
  }
  function finish(
    path: Path2D,
    color: Paint | null,
    edge?: Paint,
    weight = 1.7,
  ) {
    if (color) {
      ctx.fillStyle = color;
      ctx.fill(path);
    }
    if (edge) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = edge;
      ctx.stroke(path);
    }
  }
  function shape(d: string, color: Paint, edge?: Paint, weight?: number) {
    finish(new Path2D(d), color, edge, weight);
  }
  function line(d: string, color: Paint, weight: number) {
    finish(new Path2D(d), null, color, weight);
  }
  function oval(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: Paint,
    edge?: Paint,
    weight?: number,
  ) {
    const path = new Path2D();
    path.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    finish(path, color, edge, weight);
  }
  function glint(cx: number, cy: number, r: number, color: Paint = light) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(r, r);
    shape(
      "M0 -1.2Q.1 -.15 .9 0Q.1 .15 0 1.2Q-.1 .15 -.9 0Q-.1 -.15 0 -1.2",
      color,
    );
    ctx.restore();
  }
  const snow = wash(50, 90, white, "#b9dff4");
  const scarlet = wash(28, 69, "#fd5640", "#b01839");
  const rim = ctx.createLinearGradient(30, 0, 70, 100);
  ["#fff9dc", "#eeb35c", "#a95a2a", "#ffec9a", "#da8d41"].forEach((tone, i) =>
    rim.addColorStop(i / 4, tone),
  );
  const [lit, dark] = enamel[id];
  oval(50, 50, 49, 49, rim, "#502f31", 1);
  oval(50, 50, 46, 46, wash(9, 90, lit, dark), ink, 1);
  const clip = new Path2D();
  clip.arc(50, 50, 43.5, 0, 2 * Math.PI);
  ctx.save();
  ctx.clip(clip);
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4,
      r = 30 + ((i * 7) % 13);
    const w = 0.7 + (i % 3) * 0.28;
    oval(50 + r * Math.sin(a), 50 + r * Math.cos(a), w, w, "#fffcf0ad");
  }

  switch (id) {
    case "jolly": {
      // Tilt the whole face, including the snowy trim and the bobble.
      ctx.translate(50, 50);
      ctx.rotate(-0.13);
      ctx.translate(-50, -50);
      oval(25, 52, 6, 7, "#f19c77", ink);
      oval(75, 52, 6, 7, "#f19c77", ink);
      shape(
        "M24 48H76Q85 68 69 74Q65 84 55 84Q42 94 33 80Q16 76 24 48Z",
        snow,
        ink,
      );
      oval(50, 48, 24, 20, wash(36, 65, "#ffda9b", "#f58465"));
      for (const cx of [34, 66]) oval(cx, 55, 6, 4.5, "#f16d60");
      line("M34 50Q39 42 44 50M56 50Q61 42 66 50", "#42233a", 3);
      shape("M38 60Q50 57 62 60Q60 74 50 74Q40 74 38 60", "#562338");
      oval(50, 70, 6, 3, "#fb7777");
      shape(
        "M50 56C36 48 36 62 28 61Q41 70 50 61Q59 70 72 61C64 62 64 48 50 56",
        white,
      );
      oval(50, 54, 6.8, 5.3, "#eb6850");
      oval(48, 52, 2.2, 1.1, "#ffcc9d");
      shape("M22 37Q31 5 63 17Q79 20 82 39L66 32L68 40Z", scarlet, ink);
      line("M35 26Q43 19 54 20", "#ff9472", 2.5);
      shape(
        "M21 33Q47 24 75 34Q81 44 74 45Q49 38 23 45Q16 44 21 33Z",
        white,
        ink,
      );
      oval(81, 39, 8, 8, snow, ink);
      break;
    }
    case "melody": {
      // Hinged walnut case, brass key and a floating beamed pair.
      shape("M18 34L57 27L65 54L24 62Z", "#9b4734", ink, 2.5);
      shape("M23 38L54 32L60 52L28 57Z", "#592438", gold);
      glint(35, 45, 6);
      line("M69 65L80 61", gold, 4);
      oval(82, 57, 3.3, 4.1, dark, gold, 2.6);
      oval(85, 64, 3.3, 4.1, dark, gold, 2.6);
      shape("M22 57L63 49L74 55V72L63 81L22 76Z", "#713044", ink, 2.6);
      shape("M22 57L63 49L74 55L62 62Z", "#ffde95", "#ad5128");
      shape("M22 57L62 62V81L22 76Z", wash(58, 80, "#e67640", "#992f32"), ink);
      line("M23 59L62 64L73 57M24 74L61 78L72 71", gold, 2.5);
      oval(43, 69, 4.4, 4, gold, "#903529");
      shape(
        "M48 44V23L74 16V38H69V26L53 31V44Z",
        wash(22, 44, light, gold),
        "#944128",
        1.1,
      );
      oval(45, 44, 8, 5.8, gold);
      oval(66, 38, 8, 5.8, gold);
      line("M41 43L44 41M62 37L65 35M51 25L70 20", light, 1.8);
      glint(30, 24, 4);
      glint(82, 44, 4);
      break;
    }
    case "lamps": {
      glint(19, 47, 4);
      glint(76, 26, 5);
      line("M50 64V94", ink, 11);
      line("M48 67V90", "#586078", 2);
      oval(50, 23, 6, 8, ink, gold, 1.8);
      shape("M29 34H71L63 64H37Z", wash(37, 61, "#111a38", "#384264"), ink, 4);
      shape("M33 39H47L37 53Z", "#485b79");
      line("M56 57L62 48M53 54L59 45", "#7182a2", 1.5);
      line("M50 37V62M36 64H64", ink, 4);
      shape("M23 35L50 19L77 35V39H23Z", ink, "#df9750");
      shape(
        "M22 33Q31 27 38 24Q49 15 58 22L78 33Q77 38 69 35Q63 35 62 40Q57 45 55 35Q32 32 22 36Z",
        white,
      );
      line("M39 66H61M44 72H56", gold, 2.8);
      shape(
        "M46 75Q24 63 25 79Q28 89 49 78L43 91L51 87L54 79Q78 85 73 71Q71 63 52 74Z",
        scarlet,
        ink,
      );
      oval(50, 76, 5, 5, "#ff6954");
      break;
    }
    case "snowmen": {
      shape("M0 74Q39 60 100 71V100H0Z", snow);
      oval(48, 75, 32, 5, "#83aecb");
      line("M38 59L25 37L17 34M25 37L25 29", "#512c2e", 3.3);
      oval(33, 59, 18, 19, snow, ink);
      for (const cx of [27, 37]) oval(cx, 60, 2.5, 2.5, ink);
      shape("M45 72Q41 57 49 45L56 51L61 79L51 80L51 73Z", scarlet, "#972343");
      line("M46 67Q44 56 51 48", gold, 2.2);
      oval(65, 59, 15.5, 16, snow, ink);
      line("M70 52L74 55M70 55L74 52M69 65L73 68M69 68L73 65", ink, 2.1);
      shape("M65 56L65 64L46 54Z", "#ff8d2b", "#bb4b23", 1.3);
      for (let i = 0; i < 4; i++)
        oval(56 - Math.sin(i) * 2, 60 + i * 2.7, 1.1, 1.1, ink);
      ctx.save();
      ctx.translate(48, 28);
      ctx.rotate(0.32);
      shape("M-12 -14H12L10 5H-10Z", ink, "#c3d5da", 1.2);
      line("M-10 0H10", "#ed4b3c", 5);
      line("M-17 6H17", "#b5cee6", 7);
      line("M-17 6H17", ink, 5);
      ctx.restore();
      glint(74, 32, 4);
      break;
    }
    case "star": {
      const halo = ctx.createRadialGradient(50, 50, 4, 50, 50, 44);
      halo.addColorStop(0, "#ffe269");
      halo.addColorStop(0.6, "#ffaa317d");
      halo.addColorStop(1, "#ffa03500");
      oval(50, 50, 44, 44, halo);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.translate(50, 51);
        ctx.rotate((i * 2 * Math.PI) / 5);
        shape(
          "M0 0L-10 -14L0 -37Z",
          wash(-37, 0, "#fffbe1", "#ffdf68"),
          light,
          0.9,
        );
        shape(
          "M0 0L10 -14L0 -37Z",
          wash(-37, 0, "#ffcb5a", "#de7829"),
          light,
          0.9,
        );
        ctx.restore();
      }
      glint(50, 51, 9, white);
      for (const [cx, cy] of [
        [30, 26],
        [74, 24],
        [18, 62],
        [82, 58],
        [50, 79],
      ])
        glint(cx, cy, 3.6);
      break;
    }
    case "cups": {
      oval(48, 72, 33, 6, "#0a233e87");
      // Each half has its own jagged lip and a piece of the painted band.
      line("M27 45C6 36 9 63 28 61", white, 5);
      shape("M17 36L39 29L34 43L46 47L40 56L49 64Q28 74 22 55Z", snow, ink);
      line("M20 41L34 36M27 56L39 52", "#d93240", 4);
      line("M65 46C79 29 94 56 74 60", snow, 5);
      shape("M47 46L69 34L78 55Q84 70 59 73L62 62L51 61L56 52Z", snow, ink);
      line("M54 48L70 40M61 67L75 60", "#d93240", 4);
      glint(66, 54, 5, "#c88534");
      shape(
        "M47 17L58 24L43 36ZM32 74L45 70L42 83ZM47 67L56 72L51 78Z",
        white,
        ink,
        1.2,
      );
      line("M30 25L25 19M62 29L68 23", gold, 3);
      break;
    }
    case "cottages": {
      oval(61, 26, 11, 11, light);
      oval(65, 22, 9, 9, lit);
      for (const [cx, cy, scale] of [
        [68, 51, 0.75],
        [38, 54, 1],
      ]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        shape("M6 -13V-26H14V-7", "#884339", ink);
        line("M6 -25H14", white, 5);
        shape(
          "M-19 0L0 -19L19 0V25H-19Z",
          wash(-8, 22, "#9c4938", "#d4834d"),
          ink,
        );
        line("M-23 1L0 -22L23 1", ink, 10);
        line("M-23 -2L0 -24L23 -2", white, 7);
        shape("M-11 1H11V18H-11Z", "#141f3a", "#e5b372", 2.3);
        line("M0 2V17M-10 9H10", "#8b7a75", 1.8);
        line("M-12 19H12", snow, 4.2);
        ctx.restore();
      }
      shape("M0 74Q21 79 43 77T100 66V100H0Z", snow);
      glint(32, 22, 4);
      break;
    }
  }
  ctx.restore();
  oval(50, 50, 43.5, 43.5, "transparent", "#ffe6a0", 1);
  ctx.restore();
}
