import * as T from "three";
import { cafe, cardAnchors } from "./layout.ts";

export type Mode = "globe" | "village" | "inside";
export type Viewpoint = "tree" | "lake" | "cafe" | number;
const { clamp, smoothstep } = T.MathUtils;
const halfFov = (degrees: number) =>
  Math.tan(T.MathUtils.degToRad(degrees / 2));
const globeLens = halfFov(31),
  villageLens = halfFov(49);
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
    travel: boolean;
  };
  fade = 0;
  locked = false;
  private shell = 1;

  private touch: boolean;
  constructor(touch = false) {
    this.touch = touch;
    this.update(0);
  }
  get changing() {
    return !!this.trip;
  }
  get glass() {
    return this.shell;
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

  go(mode: Mode, stop: Viewpoint = "tree", reset = false) {
    if (this.changing || this.locked) return;
    const travel =
      !reset && mode !== this.mode && mode !== "inside" && !this.inside;
    if (travel || (reset && mode !== this.mode)) {
      const dest = mode === "globe" ? orbit(10, -0.34) : orbit(2, -0.61);
      if (travel) {
        dest.yaw = this.overview.yaw;
        dest.pitch = this.overview.pitch;
        if (mode === "village") {
          dest.zoom = Math.min(1, this.globe.zoom);
          dest.pitch = Math.min(
            dest.pitch,
            -Math.asin(
              15 / (Math.max(56, 55 / this.camera.aspect) * dest.zoom),
            ),
          );
        }
      }
      if (mode === "globe") this.globe = dest;
      else this.village = dest;
    }
    this.trip = {
      travel,
      mode,
      stop,
      t: 0,
      duration: travel ? 1 : 0.46,
      swapped: false,
    };
  }
  private arrive(mode: Mode, stop: Viewpoint) {
    if (mode === this.mode && mode !== "inside") {
      if (mode === "globe") this.globe = orbit(10, -0.34);
      else this.village = orbit(2, -0.61);
    }
    this.mode = mode;
    this.stop = stop;
    if (mode !== "inside") return;
    switch (stop) {
      case "tree":
        this.eye.set(0, 2.05, 9.28);
        this.look = { yaw: 0, pitch: 0.02 };
        break;
      case "lake":
        this.eye.set(0, 1.56, 17.48);
        this.look = { yaw: 0, pitch: -0.24 };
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
        this.look.yaw = clamp(this.look.yaw, cafe.yaw - 0.55, cafe.yaw + 0.55);
      this.look.pitch = clamp(
        this.look.pitch + dy * speed,
        windowView ? -0.4 : -1.43,
        windowView ? 0.18 : 1.48,
      );
    } else {
      const o = this.overview;
      o.yaw -= dx * 0.004;
      o.pitch = clamp(o.pitch - dy * 0.003, -1.46, this.pitchLimit());
    }
  }
  private get villageDistance() {
    return Math.max(56, 55 / this.camera.aspect);
  }
  scale(amount: number) {
    if (this.changing || this.inside || this.locked) return;
    const o = this.overview;
    // Portrait screens start farther out. Give them the same closest orbit
    // as landscape screens, so the lake can be explored by pinch and pan.
    const nearest = this.glass ? 0.49 : 17.92 / this.villageDistance;
    o.zoom = clamp(o.zoom * Math.exp(amount), nearest, 1.52);
  }
  private distance(o = this.overview) {
    if (o === this.village) return this.villageDistance * o.zoom;
    return 139 * Math.max(1, 0.84 / this.camera.aspect) * o.zoom;
  }
  private pitchLimit() {
    return this.mode === "globe" ? -0.1 : -Math.asin(15 / this.distance());
  }
  pan(dx: number, dy: number, height: number) {
    if (this.changing || this.mode !== "village" || this.locked) return;
    const { yaw, center } = this.village;
    const factor = (this.distance() * 0.91) / height;
    center.x -= factor * (dx * Math.cos(yaw) + dy * Math.sin(yaw));
    center.z -= factor * (dy * Math.cos(yaw) - dx * Math.sin(yaw));
    center.y = 0;
    center.clampLength(0, 19);
    center.y = 2;
  }
  update(dt: number) {
    // Keep the pitch limit valid when a fully zoomed phone rotates.
    this.village.zoom = Math.max(
      this.village.zoom,
      17.92 / this.villageDistance,
    );
    const trip = this.trip;
    if (trip) {
      trip.t += dt / trip.duration;
      if (trip.travel && trip.t < 1) {
        const f = smoothstep(trip.t, 0, 1);
        const from = this.overview;
        const to = trip.mode === "globe" ? this.globe : this.village;
        this.shell = trip.mode === "globe" ? f : 1 - f;
        const pitch = T.MathUtils.lerp(from.pitch, to.pitch, f);
        // Interpolate focus and orbit separately to avoid drifting sideways.
        this.camera.position
          .setFromSphericalCoords(
            this.distance(from) ** (1 - f) * this.distance(to) ** f,
            Math.PI / 2 + pitch,
            from.yaw,
          )
          .addScaledVector(from.center, 1 - f)
          .addScaledVector(to.center, f);
        this.camera.rotation.set(pitch, from.yaw, 0, "YXZ");
        // Interpolate the lens on the same logarithmic scale as distance.
        this.camera.fov =
          2 *
          T.MathUtils.radToDeg(
            Math.atan(
              globeLens ** this.shell * villageLens ** (1 - this.shell),
            ),
          );
        this.camera.updateProjectionMatrix();
        this.camera.updateMatrixWorld();
        return;
      }
      // Render at least one fully covered frame, even when frames are slow.
      if (!trip.swapped && trip.t >= 0.5) {
        trip.swapped = true;
        this.arrive(trip.mode, trip.stop);
        if (!trip.travel && dt < trip.duration) trip.t = 0.5;
      }
      this.fade = smoothstep(Math.min(trip.t, 1 - trip.t), 0, 0.48);
      if (trip.t >= 1) this.trip = undefined;
    }
    this.shell = Number(this.mode === "globe");
    if (!this.inside)
      this.overview.pitch = Math.min(this.overview.pitch, this.pitchLimit());
    const camera = this.camera;
    const { pitch, yaw } = this.inside ? this.look : this.overview;
    if (this.inside) {
      camera.position.copy(this.eye);
      const fov = this.fixed ? 42 : this.stop === "cafe" ? 62 : 78;
      const minWidth = this.fixed
        ? 37
        : this.stop === "cafe"
          ? 43
          : this.stop === "tree"
            ? 44
            : 39;
      camera.fov = Math.max(
        fov,
        Math.min(
          this.stop === "tree" ? 100 : 96,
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
      camera.fov = this.glass ? 31 : 49;
    }
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
}
