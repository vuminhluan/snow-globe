import "./style.css";
import { GlobeWorld } from "./world";
import { VillageAudio } from "./audio";
import type { Item } from "./model";

const paths: Record<string, string> = {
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
    spark = i % 18 === 0,
    size = (spark ? 5 : 1) + random() * (spark ? 4 : 2);
  f.className = spark ? "star" : "flake";
  if (spark) f.textContent = "✧";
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
const status = document.querySelector<HTMLElement>("#status")!,
  hints = document.querySelector("#hints")!;
let hintTimer: number | undefined,
  noticeTimer: number | undefined,
  activeButton: HTMLElement | undefined;
function hint() {
  hints.classList.remove("dim");
  clearTimeout(hintTimer);
  hintTimer = window.setTimeout(() => hints.classList.add("dim"), 15000);
}
function notice(s: string) {
  status.textContent = s;
  status.classList.add("show");
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => {
    status.classList.remove("show");
    activeButton?.classList.remove("active");
  }, 2600);
}
const audio = new VillageAudio();
let world: GlobeWorld | undefined;
function activate(key: Item) {
  if (!world) return;
  notice(world.interact(key));
  audio.ring(key);
  activeButton?.classList.remove("active");
  activeButton = document.querySelector<HTMLElement>(
    '[data-object="' + key + '"]',
  )!;
  activeButton.classList.add("active");
}
try {
  world = new GlobeWorld(document.querySelector("#globe")!, activate, hint);
} catch (err) {
  document.body.classList.add("still-view");
  document.querySelector<HTMLElement>("#fallback")!.hidden = false;
  const stage = document.querySelector<HTMLElement>("#stage")!;
  const still = new Image();
  still.src = "/village-still.webp";
  still.alt =
    "A snowman and a lit cottage beneath a gold-topped Christmas tree inside the glass globe.";
  stage.prepend(still);
  document.querySelector<HTMLCanvasElement>("#globe")!.hidden = true;
  document
    .querySelectorAll<HTMLButtonElement>("[data-object],#reset")
    .forEach((b) => (b.disabled = true));
  console.error("Snow globe initialization failed", err);
}
document
  .querySelectorAll<HTMLButtonElement>("[data-object]")
  .forEach((b) => (b.onclick = () => activate(b.dataset.object as Item)));
document.querySelector<HTMLButtonElement>("#reset")!.onclick = () => {
  world?.reset();
  notice("View reset.");
};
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
document.querySelector("footer")!.addEventListener("pointerenter", hint);
hint();
