// Only transform the outer spread. Both pages keep their original typesetting.
export function inspectSpread(stage: HTMLElement, spread: HTMLElement) {
  const width = spread.offsetWidth,
    height = spread.offsetHeight;
  let fit = 1,
    scale = 1,
    x = 0,
    y = 0;
  const margin = 8;
  function constrain(offset: number, size: number, viewport: number) {
    if (scale === fit) return 0;
    const limit = Math.max(0, (size * scale - viewport) / 2 + margin);
    return Math.max(-limit, Math.min(limit, offset));
  }
  function render() {
    x = constrain(x, width, stage.clientWidth);
    y = constrain(y, height, stage.clientHeight);
    spread.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    stage.classList.toggle("zoomed", scale > fit);
  }
  function resize() {
    fit = Math.min(
      1,
      Math.max(1, stage.clientWidth - margin * 2) / width,
      Math.max(1, stage.clientHeight - margin * 2) / height,
    );
    scale = fit;
    x = y = 0;
    render();
  }
  function zoom(
    factor: number,
    clientX: number,
    clientY: number,
    dx = 0,
    dy = 0,
  ) {
    const rect = stage.getBoundingClientRect();
    const cx = clientX - rect.left - rect.width / 2;
    const cy = clientY - rect.top - rect.height / 2;
    const next = Math.max(fit, Math.min(fit * 5, scale * factor));
    // The paper under the original midpoint follows the moving fingertips.
    x = cx + ((x - cx) * next) / scale + dx;
    y = cy + ((y - cy) * next) / scale + dy;
    scale = next;
    render();
  }
  const pointers = new Map<number, PointerEvent>();
  stage.onpointerdown = (event) => {
    if (event.button !== 0 || pointers.size >= 2) return;
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
  };
  stage.onpointermove = (event) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const dx = event.clientX - last.clientX;
    const dy = event.clientY - last.clientY;
    const other = [...pointers.values()].find((p) => p !== last);
    if (other) {
      const distance = (p: PointerEvent) =>
        Math.max(
          1,
          Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY),
        );
      zoom(
        distance(event) / distance(last),
        (last.clientX + other.clientX) / 2,
        (last.clientY + other.clientY) / 2,
        dx / 2,
        dy / 2,
      );
    } else {
      x += dx;
      y += dy;
      render();
    }
    pointers.set(event.pointerId, event);
  };
  stage.onpointerup =
    stage.onpointercancel =
    stage.onlostpointercapture =
      (event) => {
        pointers.delete(event.pointerId);
      };
  function wheel(e: WheelEvent) {
    e.preventDefault();
    const units =
      e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1;
    zoom(Math.exp(-e.deltaY * units * 0.002), e.clientX, e.clientY);
  }
  stage.addEventListener("wheel", wheel, { passive: false });
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  return () => {
    observer.disconnect();
    stage.removeEventListener("wheel", wheel);
    stage.onpointerdown =
      stage.onpointermove =
      stage.onpointerup =
      stage.onpointercancel =
      stage.onlostpointercapture =
        null;
  };
}
