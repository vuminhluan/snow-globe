import * as T from "three";
import { entries, neighbors, stops, type District } from "./layout.ts";
export type Mode = "globe" | "village" | "inside";
const { clamp, lerp, smoothstep } = T.MathUtils;
const eye = 1.62;
const point = (id: string) => new T.Vector3(stops[id][0], eye, stops[id][1]);
const angle = (from: number, to: number) =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from));
type Pose = {
  position: T.Vector3;
  yaw: number;
  pitch: number;
  fov: number;
  glass: number;
  inside: number;
};
type Trip = {
  start: Pose;
  elapsed: number;
  duration: number;
  orbit: boolean;
  startTarget: T.Vector3;
};

export class CameraRig {
  readonly camera = new T.PerspectiveCamera(31, 1, 0.07, 360);
  mode: Mode = "globe";
  stop = "plaza";
  glass = 1;
  inside = 0;
  private yaw = 0;
  private pitch = -0.34;
  private zoom = 1;
  private target = new T.Vector3(0, 10, 0);
  private move?: {
    from: T.Vector3;
    to: string;
    duration: number;
    elapsed: number;
  };
  private trip?: Trip;
  private actualYaw = 0;
  private actualPitch = this.pitch;
  private actualZoom = 1;
  private focus = this.target.clone();
  constructor() {
    this.update(0);
  }
  get walking() {
    return !!this.move;
  }
  get changing() {
    return !!this.trip;
  }
  get destinations() {
    return this.mode === "inside" && !this.trip && !this.move
      ? neighbors(this.stop)
      : [];
  }
  private orbit(
    yaw: number,
    pitch: number,
    zoom: number,
    target: T.Vector3,
  ): Pose {
    const globe = this.mode === "globe";
    const distance = globe
      ? 139 * Math.max(1, 0.84 / this.camera.aspect) * zoom
      : Math.max(17.3 / -Math.sin(pitch), 38 * zoom);
    const position = new T.Vector3()
      .setFromSphericalCoords(distance, Math.PI / 2 + pitch, yaw)
      .add(target);
    return {
      position,
      yaw,
      pitch,
      fov: globe ? 31 : 49,
      glass: globe ? 1 : 0,
      inside: 0,
    };
  }
  private pose(): Pose {
    return {
      position: this.camera.position.clone(),
      yaw: this.camera.rotation.y,
      pitch: this.camera.rotation.x,
      fov: this.camera.fov,
      glass: this.glass,
      inside: this.inside,
    };
  }
  go(mode: Mode, district: District = "plaza") {
    if (this.trip && mode !== "globe") return;
    if (this.mode === "inside" && mode !== "globe") return;
    const start = this.pose();
    const orbit = mode !== "inside" && this.mode !== "inside" && !this.trip;
    this.trip = {
      start,
      elapsed: 0,
      duration: orbit ? 1.15 : 2.55,
      orbit,
      startTarget: this.focus.clone(),
    };
    this.move = undefined;
    const entry = entries[district];
    this.stop = entry.stop;
    this.mode = mode;
    this.target.set(0, mode === "globe" ? 10 : 2, 0);
    this.yaw = this.actualYaw =
      mode === "inside" ? entry.yaw : mode === "village" ? start.yaw : 0;
    this.pitch = this.actualPitch =
      mode === "inside" ? entry.pitch : mode === "village" ? -0.91 : -0.34;
    this.zoom = this.actualZoom = 1;
  }
  walk(id: string) {
    if (!this.destinations.includes(id)) return;
    const from = this.camera.position.clone();
    this.move = {
      from,
      to: id,
      duration: from.distanceTo(point(id)) / 2.55 + 0.32,
      elapsed: 0,
    };
  }
  rotate(dx: number, dy: number) {
    if (this.trip) return;
    const inside = this.mode === "inside";
    this.yaw -= dx * 0.005;
    const [min, max] = inside
      ? [-1.12, 1.35]
      : this.mode === "globe"
        ? [-1.24, -0.1]
        : [-1.48, -0.47];
    this.pitch = clamp(this.pitch + (inside ? 1 : -1) * dy * 0.004, min, max);
  }
  scale(amount: number) {
    if (this.trip || this.mode === "inside") return;
    this.zoom = clamp(
      this.zoom * Math.exp(amount),
      this.mode === "globe" ? 0.49 : 0.5,
      1.52,
    );
  }
  pan(dx: number, dy: number, height: number) {
    if (this.trip || this.mode !== "village") return;
    const factor = (38 * this.zoom) / height;
    this.target.x -=
      factor * (dx * Math.cos(this.yaw) + dy * Math.sin(this.yaw));
    this.target.z -=
      factor * (dy * Math.cos(this.yaw) - dx * Math.sin(this.yaw));
    const radius = Math.hypot(this.target.x, this.target.z);
    if (radius > 19) {
      this.target.x *= 19 / radius;
      this.target.z *= 19 / radius;
    }
  }
  private blend(trip: Trip, end: Pose, t: number): Pose {
    const a = trip.start;
    const yaw = a.yaw + angle(a.yaw, end.yaw) * t;
    let pitch = lerp(a.pitch, end.pitch, t);
    let position: T.Vector3;
    if (trip.orbit) {
      const center = trip.startTarget.clone().lerp(this.target, t);
      const r = lerp(
        a.position.distanceTo(trip.startTarget),
        end.position.distanceTo(this.target),
        t,
      );
      position = new T.Vector3()
        .setFromSphericalCoords(r, Math.PI / 2 + pitch, yaw)
        .add(center);
    } else {
      // Keep the low part of the descent directly above the destination path.
      const inward = this.mode === "inside";
      const high = inward ? a.position : end.position,
        low = inward ? end.position : a.position;
      const u = inward ? t : 1 - t;
      const approach = smoothstep(u, 0, 0.77);
      const center = inward ? trip.startTarget : this.target;
      const radius =
        Math.hypot(high.x - center.x, high.z - center.z) * (1 - approach);
      // Follow the current bearing to keep the village in frame even after a half turn.
      position = center.clone().lerp(low, approach);
      position.x += Math.sin(yaw) * radius;
      position.z += Math.cos(yaw) * radius;
      position.y = lerp(high.y, low.y, u) + Math.sin(Math.PI * u) * 11;
      // Aim down during the flight, then tilt up as the camera reaches eye height.
      const highPitch = inward ? a.pitch : end.pitch;
      const lowPitch = inward ? end.pitch : a.pitch;
      const aim = Math.atan2(
        low.y + Math.tan(lowPitch) * 9 * smoothstep(u, 0.55, 1) - position.y,
        radius + 9,
      );
      pitch = lerp(highPitch, aim, smoothstep(u, 0, 0.5));
    }
    return {
      position,
      yaw,
      pitch,
      fov: lerp(a.fov, end.fov, t),
      glass: lerp(
        a.glass,
        end.glass,
        end.glass ? smoothstep(t, 0.54, 1) : smoothstep(t, 0, 0.34),
      ),
      inside: lerp(a.inside, end.inside, t),
    };
  }
  update(dt: number) {
    const k = 1 - Math.exp(-dt * 16);
    this.actualYaw = lerp(this.actualYaw, this.yaw, k);
    this.actualPitch = lerp(this.actualPitch, this.pitch, k);
    this.actualZoom = lerp(this.actualZoom, this.zoom, k);
    this.focus.lerp(this.target, k);
    let pose: Pose;
    if (this.mode === "inside") {
      let position = point(this.stop);
      if (this.move) {
        const m = this.move;
        m.elapsed += dt;
        const t = Math.min(1, m.elapsed / m.duration);
        position = m.from
          .clone()
          .lerp(point(m.to), t - Math.sin(2 * Math.PI * t) * 0.065);
        if (t === 1) {
          this.stop = m.to;
          this.move = undefined;
        }
      }
      pose = {
        position,
        yaw: this.actualYaw,
        pitch: this.actualPitch,
        glass: 0,
        fov: 82,
        inside: 1,
      };
    } else
      pose = this.orbit(
        this.actualYaw,
        this.actualPitch,
        this.actualZoom,
        this.focus,
      );
    if (this.trip) {
      this.trip.elapsed += dt;
      const t = smoothstep(this.trip.elapsed, 0, this.trip.duration);
      if (t < 1) pose = this.blend(this.trip, pose, t);
      else this.trip = undefined;
    }
    this.camera.position.copy(pose.position);
    this.camera.rotation.set(pose.pitch, pose.yaw, 0, "YXZ");
    this.camera.fov = pose.fov;
    this.camera.updateProjectionMatrix();
    this.glass = pose.glass;
    this.inside = pose.inside;
  }
}
