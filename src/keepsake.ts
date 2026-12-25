import { awards, type Award } from "./achievements.ts";
import { drawMedallion } from "./medallions.ts";
import { publicAsset } from "./assets.ts";

export const filename = "snowbound-village.png";
export function drawKeepsake(
  ctx: CanvasRenderingContext2D,
  earned: Award[],
  globe?: CanvasImageSource,
) {
  const solo = earned.length === 1;
  const w = (ctx.canvas.width = 1080);
  const h = (ctx.canvas.height = solo
    ? 1080
    : Math.max(1000, 436 + 200 * earned.length));
  const gold = "#f6ce91",
    cream = "#fff7e7";
  const night = ctx.createLinearGradient(0, 0, w, h);
  night.addColorStop(0, "#1e4260");
  night.addColorStop(0.55, "#132940");
  night.addColorStop(1, "#091427");
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, w, h);
  if (globe) {
    ctx.save();
    if ("filter" in ctx) {
      ctx.filter = "blur(8px)";
    } else {
      // Soften the background on mobile browsers without canvas filters.
      const small = document.createElement("canvas");
      small.width = small.height = 68;
      small.getContext("2d")!.drawImage(globe, 0, 0, 68, 68);
      globe = small;
    }
    ctx.drawImage(globe, -15, 18, 1110, 1110);
    ctx.restore();
    const veil = ctx.createLinearGradient(0, 0, 0, h);
    veil.addColorStop(0, "#0a1933ab");
    veil.addColorStop(0.32, "#0d234186");
    veil.addColorStop(1, "#091528d9");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);
  }
  for (let i = 1; i < 190; i++) {
    const x = (i * 697.3) % w,
      y = (i * i * 271.91) % h;
    ctx.fillStyle = i % 9 ? "#f5faff79" : gold;
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  function rule(x: number, y: number, end: number) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(end, y);
    ctx.stroke();
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#e6c89799";
  ctx.strokeRect(29, 29, w - 58, h - 58);
  ctx.textAlign = "center";
  ctx.font = "30px DM, sans-serif";
  ctx.fillStyle = gold;
  ctx.fillText("A C H I E V E M E N T S", 540, 131);
  rule(141, 120, 318);
  rule(762, 120, 939);
  ctx.font = "600 104px Cormorant, Georgia, serif";
  ctx.fillStyle = cream;
  ctx.shadowColor = "#061427";
  ctx.shadowBlur = 20;
  ctx.fillText("Snowbound Village", 540, 257, 954);
  ctx.shadowBlur = 0;
  const top = (h - 200 * earned.length + 238) / 2;
  if (solo) {
    drawMedallion(ctx, earned[0], 339, 339, 402);
    const [name, desc] = awards[earned[0]];
    ctx.font = "bold 65px DM, sans-serif";
    ctx.fillStyle = gold;
    ctx.fillText(name, 540, 855, 946);
    ctx.font = "43px DM, sans-serif";
    ctx.fillStyle = cream;
    ctx.fillText(desc, 540, 935, 964);
    return;
  }
  ctx.fillStyle = "#0a1c33df";
  ctx.beginPath();
  if (ctx.roundRect)
    ctx.roundRect(63, top - 11, w - 126, 200 * earned.length + 22, 38);
  else ctx.rect(63, top - 11, w - 126, 200 * earned.length + 22);
  ctx.fill();
  ctx.textAlign = "left";
  earned.forEach((id, index) => {
    const y = top + index * 200;
    const [name, desc] = awards[id];
    if (index) {
      ctx.strokeStyle = "#bcd5e738";
      rule(107, y, 973);
    }
    drawMedallion(ctx, id, 102, y + 21, 158);
    ctx.font = "bold 48px DM, sans-serif";
    ctx.fillStyle = gold;
    ctx.fillText(name, 298, y + 85, 675);
    ctx.font = "36px DM, sans-serif";
    ctx.fillStyle = cream;
    ctx.fillText(desc, 298, y + 143, 687);
  });
}

export async function createImage(earned: Award[]) {
  const globe = new Image();
  globe.src = publicAsset("village-still.webp");
  await Promise.all([
    globe.decode().catch(() => {}),
    document.fonts.load("600 104px Cormorant").catch(() => {}),
    document.fonts.load("36px DM").catch(() => {}),
  ]);
  const canvas = document.createElement("canvas");
  drawKeepsake(
    canvas.getContext("2d")!,
    earned,
    globe.naturalWidth ? globe : undefined,
  );
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("PNG encoding failed")),
      "image/png",
    ),
  );
}

export async function shareImage(blob: Blob, mobile: boolean) {
  const fallback = "Sharing is unavailable. Choose Save image to keep a copy.";
  try {
    if (mobile) {
      if (
        !navigator.share ||
        !navigator.canShare ||
        typeof File === "undefined"
      )
        return fallback;
      const data = { files: [new File([blob], filename, { type: blob.type })] };
      if (!navigator.canShare(data)) return fallback;
      await navigator.share(data);
      return "";
    }
    if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined")
      return fallback;
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    return "Image copied to clipboard.";
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") return "";
    return mobile
      ? fallback
      : "Couldn’t copy the image. Choose Save image instead.";
  }
}

export function saveImage(blob: Blob) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = filename;
  link.target = "_blank";
  link.rel = "noopener";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
}
