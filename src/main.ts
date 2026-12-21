import "./style.css";
import { GlobeWorld } from "./world";
import { VillageAudio } from "./audio";
import type { Quality } from "./world";
import type { Mode } from "./camera";
import type { District } from "./layout";

const paths: Record<string, string> = {
  globe:
    '<circle cx="12" cy="10" r="8"/><path d="M7 17 5 21h14l-2-4M7.7 9A5 5 0 0 1 11 5.7"/>',
  quality:
    '<path d="M3 6h5m4 0h9M3 12h10m4 0h4M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  back: '<path d="m10 5-7 7 7 7M3 12h18"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  walk: '<circle cx="14" cy="4" r="2"/><path d="m5 13 2-4 5-1 4 4 4 1m-8-5-2 6 5 3 1 5M9 16l-1 3-4 3"/>',
  shake:
    '<path d="M12 2v20M3.3 7l17.4 10m0-10L3.3 17M9 4l3 3 3-3M9 20l3-3 3 3M4 10l3.7-.5L7 6m10 12-.7-3.5L20 14M7 18l.7-3.5L4 14M20 10l-3.7-.5L17 6"/>',
  muted: '<path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6m0-6-5 6"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink: '<path d="M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4"/>',
  reset: '<path d="M4 4v6h6M4.3 10a8 8 0 1 1 .9 7"/>',
  tree: '<path d="m12 2-5 7h3l-5 6h4l-4 4h14l-4-4h4l-5-6h3zM12 19v3"/>',
  cottage: '<path d="m2 11 10-8 10 8M5 9v12h14V9M10 21v-7h4v7M17 6V3h2v5"/>',
  snowman:
    '<path d="M6 7h12m-10 0 .4-4h7.2L16 7M8 8a4 4 0 1 0 8 0M8.5 14c-5.6 3.5-3.4 8 3.5 8s9.1-4.5 3.5-8M7 16l-4-3m14 3 4-3"/><circle cx="12" cy="17" r=".5"/>',
  drag: '<path d="M7 13V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7c0 4-2 7-6 7h-1c-2 0-4-1-5-3l-4-5q-.6-2 1-2z"/>',
  mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 5v4"/>',
};
function icon(name: string) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths[name] +
    "</svg>"
  );
}
document
  .querySelectorAll<HTMLElement>("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon!)));
const sky = document.querySelector("#sky")!;
let seed = 2027;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
for (let i = 0; i < 145; i++) {
  const f = document.createElement("span"),
    spark = i % 11 === 0,
    size = (spark ? 8 : 1) + random() * (spark ? 4 : 2);
  f.className = spark ? "star" : "flake";
  if (spark) f.textContent = "✦";
  Object.assign(f.style, {
    left: random() * 100 + "%",
    top: random() * 100 + "%",
    width: size + "px",
    height: size + "px",
    fontSize: size + "px",
    opacity: String(0.15 + random() * 0.44),
    animationDelay: -random() * 15 + "s",
  });
  sky.append(f);
}
const get = (id: string) => document.getElementById(id)!;
const status = get("status"),
  hints = get("hints");
let noticeTimer: number | undefined;
function notice(s: string) {
  status.textContent = s;
  status.classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => status.classList.remove("show"), 2500);
}
const audio = new VillageAudio();
const district = get("district"),
  places = get("places");
function menu(open: boolean) {
  district.setAttribute("aria-expanded", String(open));
  places.hidden = !open;
}
district.onclick = () => menu(places.hidden);
document.addEventListener("pointerdown", (e) => {
  if (!(e.target as Element).closest(".entry")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !places.hidden) {
    menu(false);
    district.focus();
  }
});
function update(mode: Mode, busy: boolean) {
  menu(false);
  document.body.dataset.mode = mode;
  get("outside").setAttribute("aria-pressed", String(mode === "globe"));
  get("village").setAttribute("aria-pressed", String(mode === "village"));
  get("shake").hidden = mode !== "globe";
  get("exit").hidden = mode !== "inside";
  document
    .querySelectorAll<HTMLButtonElement>("section button")
    .forEach((b) => (b.disabled = busy));
  const inside = mode === "inside";
  const drag = inside ? "Drag to look around" : "Drag to rotate";
  const move = inside ? "Click rings to walk" : "Scroll to zoom";
  const pan = mode === "village" ? "<span>Shift + drag to pan</span>" : "";
  hints.innerHTML =
    "<span>" +
    icon("drag") +
    drag +
    "</span><span>" +
    icon("mouse") +
    move +
    "</span>" +
    pan +
    "<span>Click objects to interact</span>";
  get("globe").setAttribute("aria-label", hints.innerText);
}
update("globe", false);
try {
  const world = new GlobeWorld(
    get("globe") as HTMLCanvasElement,
    (item) => audio.ring(item),
    update,
  );
  get("outside").onclick = get("reset").onclick = () => world.go("globe");
  get("village").onclick = () => {
    if (document.body.dataset.mode !== "village") world.go("village");
  };
  get("enter").onclick = () => world.go("inside");
  get("exit").onclick = () => world.go("globe");
  get("shake").onclick = () => world.shake();
  const quality = get("quality") as HTMLSelectElement;
  quality.value = "medium";
  quality.onchange = () => world.setQuality(quality.value as Quality);
  document
    .querySelectorAll<HTMLButtonElement>("[data-district]")
    .forEach(
      (b) =>
        (b.onclick = () => world.go("inside", b.dataset.district as District)),
    );
} catch (err) {
  document.body.classList.add("still-view");
  get("fallback").hidden = false;
  console.error("Snow globe initialization failed", err);
}
const sound = document.querySelector<HTMLButtonElement>("#sound")!;
sound.onclick = async () => {
  sound.disabled = true;
  try {
    await audio.setEnabled(!audio.enabled);
    sound.setAttribute("aria-pressed", String(audio.enabled));
    sound.querySelector("i")!.innerHTML = icon(
      audio.enabled ? "sound" : "muted",
    );
    sound.querySelector("span")!.textContent = audio.enabled
      ? "Sound on"
      : "Sound off";
  } catch {
    notice("Audio is unavailable in this browser.");
  } finally {
    sound.disabled = false;
  }
};
const fullscreen = document.querySelector<HTMLButtonElement>("#fullscreen")!;
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      notice("Fullscreen is unavailable here.");
    }
  };
  document.addEventListener("fullscreenchange", () => {
    const full = Boolean(document.fullscreenElement);
    fullscreen.innerHTML = icon(full ? "shrink" : "expand");
    fullscreen.title = full ? "Exit fullscreen" : "Enter fullscreen";
    fullscreen.setAttribute("aria-label", fullscreen.title);
  });
}
