import * as T from "three";
import { cafe, cardAnchors } from "./layout.ts";

export type Mode = "globe" | "village" | "inside";
export type Viewpoint = "tree" | "lake" | "cafe" | number;
const { clamp, smoothstep } = T.MathUtils;
const orbit = (y: number, pitch: number) => ({
  center: new T.Vector3(0, y, 0),
  yaw: 0,
  pitch,
  zoom: 1,
});

export class CameraRig {
  readonly camera = new T.PerspectiveCamera(31, 1, 0.045, 420);
  mode: Mode = "globe";
  stop: Viewpoint = "tree";
  private globe = orbit(10, -0.34);
  private village = orbit(2, -0.61);
  private look = { yaw: 0, pitch: 0 };
  private eye = new T.Vector3();
  private trip?: {
    mode: Mode;
    stop: Viewpoint;
    t: number;
    duration: number;
    swapped: boolean;
  };
  fade = 0;
  locked = false;

  private touch: boolean;
  constructor(touch = false) {
    this.touch = touch;
    this.update(0);
  }
  get changing() {
    return !!this.trip;
  }
  get glass() {
    return Number(this.mode === "globe");
  }
  get inside() {
    return Number(this.mode === "inside");
  }
  get fixed() {
    return this.mode === "inside" && typeof this.stop === "number";
  }
  private get overview() {
    return this.mode === "globe" ? this.globe : this.village;
  }

  go(mode: Mode, stop: Viewpoint = "tree") {
    if (this.changing || this.locked) return;
    this.trip = {
      mode,
      stop,
      t: 0,
      duration: this.touch ? 0.44 : 0.38,
      swapped: false,
    };
  }
  private arrive(mode: Mode, stop: Viewpoint) {
    if (mode === "globe") this.globe = orbit(10, -0.34);
    if (mode === "village" && this.mode !== "inside") {
      this.village = orbit(2, -0.61);
      if (this.mode === "globe") this.village.yaw = this.globe.yaw;
    }
    this.mode = mode;
    this.stop = stop;
    if (mode !== "inside") return;
    switch (stop) {
      case "tree":
        this.eye.set(0, 1.62, 7.35);
        this.look = { yaw: 0, pitch: 0.48 };
        break;
      case "lake":
        this.eye.set(0, 1.56, 17.48);
        this.look = { yaw: 0, pitch: 0.035 };
        break;
      case "cafe":
        this.eye.set(
          Math.sin(cafe.yaw) * 3.25,
          1.62,
          Math.cos(cafe.yaw) * 3.25,
        );
        this.eye.add(new T.Vector3(cafe.x, 0, cafe.z));
        this.look = { yaw: cafe.yaw, pitch: -0.15 };
        break;
      default: {
        const { angle, y, r } = cardAnchors[stop];
        this.eye.set(
          Math.sin(angle) * (r + 3.1),
          y + 0.58,
          Math.cos(angle) * (r + 3.1) - 1,
        );
        this.look = { yaw: angle, pitch: -0.18 };
      }
    }
  }
  rotate(dx: number, dy: number, touch = this.touch) {
    if (this.changing || this.locked || this.fixed) return;
    if (this.mode === "inside") {
      const windowView = this.stop === "cafe";
      const speed = (touch ? 0.00275 : 0.00205) * (windowView ? 0.62 : 1);
      this.look.yaw += dx * speed;
      if (windowView)
        this.look.yaw = clamp(this.look.yaw, cafe.yaw - 0.36, cafe.yaw + 0.36);
      this.look.pitch = clamp(
        this.look.pitch + dy * speed,
        windowView ? -0.4 : -1.43,
        windowView ? 0.18 : 1.48,
      );
    } else {
      const o = this.overview;
      o.yaw -= dx * 0.004;
      o.pitch = clamp(
        o.pitch - dy * 0.003,
        this.glass ? -1.24 : -1.46,
        this.glass ? -0.1 : -0.46,
      );
    }
  }
  scale(amount: number) {
    if (this.changing || this.inside || this.locked) return;
    const o = this.overview;
    o.zoom = clamp(o.zoom * Math.exp(amount), this.glass ? 0.49 : 0.32, 1.52);
  }
  private distance() {
    const { pitch, zoom } = this.overview;
    const aspect = this.camera.aspect;
    return this.glass
      ? 139 * Math.max(1, 0.84 / aspect) * zoom
      : Math.max(17.3 / -Math.sin(pitch), Math.max(56, 55 / aspect) * zoom);
  }
  pan(dx: number, dy: number, height: number) {
    if (this.changing || this.mode !== "village" || this.locked) return;
    const { yaw, center } = this.village;
    const factor = (this.distance() * 0.91) / height;
    center.x -= factor * (dx * Math.cos(yaw) + dy * Math.sin(yaw));
    center.z -= factor * (dy * Math.cos(yaw) - dx * Math.sin(yaw));
    center.clampLength(0, 19);
  }
  update(dt: number) {
    const trip = this.trip;
    if (trip) {
      trip.t += dt / trip.duration;
      // Render at least one fully covered frame, even when frames are slow.
      if (!trip.swapped && trip.t >= 0.5) {
        trip.swapped = true;
        this.arrive(trip.mode, trip.stop);
        if (dt < trip.duration) trip.t = 0.5;
      }
      this.fade = smoothstep(Math.min(trip.t, 1 - trip.t), 0, 0.48);
      if (trip.t >= 1) this.trip = undefined;
    }
    const camera = this.camera;
    const { pitch, yaw } = this.inside ? this.look : this.overview;
    if (this.inside) {
      camera.position.copy(this.eye);
      const fov = this.fixed ? 42 : this.stop === "cafe" ? 62 : 78;
      const minWidth = this.fixed ? 37 : this.stop === "cafe" ? 38 : 36;
      camera.fov = Math.max(
        fov,
        Math.min(
          96,
          2 *
            T.MathUtils.radToDeg(
              Math.atan(
                Math.tan(T.MathUtils.degToRad(minWidth / 2)) / camera.aspect,
              ),
            ),
        ),
      );
    } else {
      camera.position
        .setFromSphericalCoords(this.distance(), Math.PI / 2 + pitch, yaw)
        .add(this.overview.center);
      // Leave room for the front shore above the toolbar. Ease back to
      // the plaza center when zoomed in or looking almost straight down.
      if (!this.glass)
        camera.position.y -=
          5.8 *
          smoothstep(this.distance(), 36, 55) *
          (1 - smoothstep(this.distance(), 66, 99)) *
          (1 - smoothstep(-pitch, 0.68, 1.26));
      camera.fov = this.glass ? 31 : 49;
    }
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}
