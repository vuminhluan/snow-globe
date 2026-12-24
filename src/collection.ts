import { Achievements, awards, type Award } from "./achievements.ts";
import { drawMedallion } from "./medallions.ts";
import { createImage, saveImage, shareImage } from "./keepsake.ts";

function badge(id: Award) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = canvas.height = 180;
  drawMedallion(canvas.getContext("2d")!, id, 0, 0, 180);
  return canvas;
}

export function collection() {
  const button = (id: string) =>
    document.getElementById(id) as HTMLButtonElement;
  const trophy = button("trophy"),
    toast = button("unlocked");
  const dialog = document.getElementById("collection") as HTMLDialogElement;
  const list = document.getElementById("earned")!;
  const status = document.getElementById("share-status")!;
  const share = button("share"),
    save = button("save");
  const queue: Award[] = [];
  let timer: number | undefined;
  let image: Blob | undefined;
  let generation = 0;

  function next() {
    if (!toast.hidden || document.querySelector("dialog[open]")) return;
    const id = queue.shift();
    if (!id) return;
    toast.querySelector(".badge")!.replaceChildren(badge(id));
    toast.querySelector("strong")!.textContent = awards[id][0];
    toast.hidden = false;
    timer = window.setTimeout(() => {
      toast.hidden = true;
      next();
    }, 4200);
  }

  // Prepare the PNG before the next click. Both share and clipboard access
  // can lose the user's activation if encoding happens in the click handler.
  async function prepare() {
    const current = ++generation;
    share.disabled = save.disabled = true;
    status.textContent = "";
    try {
      const result = await createImage(progress.unlocked);
      if (current !== generation) return;
      image = result;
      share.disabled = save.disabled = false;
    } catch {
      if (current !== generation) return;
      status.textContent = "Couldn’t prepare the image. Reopen to try again.";
    }
  }

  const progress = new Achievements((id) => {
    trophy.hidden = false;
    const row = document.createElement("li");
    const text = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = awards[id][0];
    text.append(title, awards[id][1]);
    row.append(badge(id), text);
    list.append(row);
    queue.push(id);
    ++generation; // Discard pending encodes even after the dialog closes.
    image = undefined;
    if (dialog.open) void prepare();
    next();
  });

  trophy.onclick = toast.onclick = () => {
    window.clearTimeout(timer);
    toast.hidden = true;
    status.textContent = "";
    dialog.showModal();
    if (!image) void prepare();
  };
  button("close-collection").onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  };
  document.addEventListener("close", next, true);
  share.onclick = async () => {
    if (!image) return;
    const current = generation;
    share.disabled = true;
    const mobile =
      matchMedia("(pointer: coarse)").matches ||
      (navigator.maxTouchPoints > 1 && !matchMedia("(hover: hover)").matches);
    const result = await shareImage(image, mobile);
    if (current === generation) {
      status.textContent = result;
      share.disabled = false;
    }
  };
  save.onclick = () => {
    if (image) saveImage(image);
  };
  return progress;
}
