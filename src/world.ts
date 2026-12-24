import type { Achievements } from "./achievements.ts";
import * as T from "three";
import { CameraRig, type Mode, type Viewpoint } from "./camera.ts";
import { detailLevels } from "./model.ts";
import { controls } from "./controls.ts";
import { glass, flakes } from "./globe.ts";
import { makeVillage, type Item } from "./village.ts";
import { showNote } from "./cards.ts";

export const quality = {
  low: { resolution: 0.78, detail: 8, count: 1250 },
  medium: { resolution: 1.35, detail: 15, count: 2450 },
  high: { resolution: 2, detail: 25, count: 4000 },
};
export type Quality = keyof typeof quality;

export class GlobeWorld {
  private renderer: T.WebGLRenderer;
  private scene = new T.Scene();
  private rig = new CameraRig(matchMedia("(pointer: coarse)").matches);
  private village: ReturnType<typeof makeVillage>;
  private detail: ReturnType<typeof detailLevels>;
  private snow = flakes(this.scene);
  private fadeGlass = glass(this.scene);
  private updateMarkers: () => void;
  private curtain = document.getElementById("curtain")!;
  private lastFrame = 0;
  private elapsed = 0;
  private preset: Quality = "medium";
  private fog = new T.Fog("#7391bf", 25, 54);
  private reduced = matchMedia("(prefers-reduced-motion: reduce)");
  constructor(
    private canvas: HTMLCanvasElement,
    play: (item: Item) => void,
    achievements: Achievements,
    private change: (mode: Mode, busy: boolean) => void,
  ) {
    this.village = makeVillage(
      this.scene,
      play,
      () => {
        this.renderer.shadowMap.needsUpdate = true;
      },
      achievements,
    );
    this.detail = detailLevels(this.scene);
    this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.89;
    const moon = new T.DirectionalLight("#f2e5ef", 1.45);
    moon.position.set(-19, 36, 22);
    moon.castShadow = true;
    Object.assign(moon.shadow.camera, {
      left: -26,
      right: 26,
      bottom: -26,
      top: 26,
      near: 1,
      far: 95,
    });
    moon.shadow.camera.updateProjectionMatrix();
    moon.shadow.mapSize.set(2048, 2048);
    moon.shadow.bias = -0.00017;
    moon.shadow.normalBias = 0.042;
    const rim = new T.DirectionalLight("#7fafff", 1.18);
    rim.position.set(1, 2, -3);
    this.scene.add(
      new T.HemisphereLight("#c1d4ff", "#a6aeda", 1.12),
      moon,
      rim,
    );
    this.scene.fog = this.fog;
    this.updateMarkers = controls(
      canvas,
      this.rig,
      this.scene,
      play,
      (stop) => this.go("inside", stop),
      (index) => {
        this.rig.locked = true;
        showNote(
          index,
          () => play("paper"),
          () => {
            this.rig.locked = false;
            canvas.focus();
          },
        );
      },
    );
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
    this.renderer.setAnimationLoop(this.frame);
  }
  go(mode: Mode, stop?: Viewpoint, reset = false) {
    if (this.rig.changing || this.rig.locked) return;
    this.rig.go(mode, stop, reset);
    this.change(this.rig.mode, true);
  }
  shake() {
    if (this.rig.mode === "globe" && !this.rig.changing) this.snow.shake();
  }
  setQuality(preset: Quality) {
    this.preset = preset;
    this.resize();
  }
  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const { resolution, count } = quality[this.preset];
    const ratio =
      this.preset === "high"
        ? Math.min(2, Math.max(1.5, devicePixelRatio))
        : Math.min(resolution, devicePixelRatio);
    this.rig.camera.aspect = w / h;
    this.renderer.setDrawingBufferSize(w, h, ratio);
    this.snow.quality(count, ratio);
  }
  private frame = (time: number) => {
    const dt = Math.min(0.25, (time - (this.lastFrame || time)) * 0.001);
    this.lastFrame = time;
    if (document.hidden) return;
    this.elapsed += dt;
    const rig = this.rig;
    const changing = rig.changing,
      before = rig.mode;
    rig.update(dt);
    if (changing) this.curtain.style.opacity = String(rig.fade);
    if (before !== rig.mode || (changing && !rig.changing)) {
      this.change(rig.mode, rig.changing);
      document.body.classList.toggle("fixed", rig.fixed);
    }
    this.fadeGlass(rig.glass);
    this.detail(rig.camera, quality[this.preset].detail);
    this.fog.near = 14 + 240 * (1 - rig.inside) ** 2;
    this.fog.far = 46 + 250 * (1 - rig.inside) ** 2;
    this.village.horizon(rig.camera.position.y);
    const cafe = rig.mode === "inside" && rig.stop === "cafe";
    this.village.update(
      this.elapsed,
      dt,
      rig.fixed || this.reduced.matches,
      cafe,
      rig.camera.position,
    );
    this.snow.visible(!cafe);
    this.snow.update(this.reduced.matches ? dt * 0.3 : dt);
    this.updateMarkers();
    this.renderer.render(this.scene, rig.camera);
  };
}
