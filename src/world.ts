import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { makeVillage, type Item } from "./model";

const glassCenter = 2.12,
  radius = 3.34;
const vertexShader = `
varying vec3 vNormal;
varying vec3 vEye;
void main(){
  vec4 viewPos=modelViewMatrix*vec4(position,1.0);
  vNormal=normalize(normalMatrix*normal);
  vEye=-viewPos.xyz;
  gl_Position=projectionMatrix*viewPos;
}`;
const fragmentShader = `
varying vec3 vNormal;
varying vec3 vEye;
float reflection(vec2 p,vec2 center,vec2 stretch,float tilt){
  vec2 q=p-center;q=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*q;
  return exp(-pow(length(q/stretch),2.8));
}
void main(){
  vec3 n=normalize(vNormal);float f=1.0-max(dot(n,normalize(vEye)),0.);
  float edge=pow(f,3.7);
  float glow=reflection(n.xy,vec2(-.57,.60),vec2(.06,.225),.66)*.31
   +reflection(n.xy,vec2(-.68,.48),vec2(.027,.11),.6)*.15
   +reflection(n.xy,vec2(.77,.32),vec2(.034,.23),-.32)*.22
   +reflection(n.xy,vec2(.48,-.57),vec2(.15,.033),.6)*.07;
  vec3 col=mix(vec3(.33,.50,.69),vec3(.84,.91,.99),clamp(edge+glow*2.,0.,1.));
  gl_FragColor=vec4(col,.035+.76*edge+.10*pow(f,1.3)+glow);
}`;
function glass(scene: T.Scene) {
  const geo = new T.SphereGeometry(
    radius,
    112,
    80,
    0,
    Math.PI * 2,
    0,
    Math.acos(-glassCenter / radius),
  );
  const shell = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
    }),
  );
  shell.position.y = glassCenter;
  shell.renderOrder = 9;
  scene.add(shell);
  const back = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      color: "#758daf",
      transparent: true,
      opacity: 0.075,
      side: T.BackSide,
      depthWrite: false,
    }),
  );
  back.position.y = glassCenter;
  back.renderOrder = -1;
  scene.add(back);
}
function flakes(scene: T.Scene) {
  const total = 275,
    coords = new Float32Array(total * 3),
    speeds = new Float32Array(total),
    bottom = new Float32Array(total),
    top = new Float32Array(total);
  let seed = 2027;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < total; i++) {
    const r = Math.sqrt(rnd()) * (radius - 0.13),
      a = rnd() * Math.PI * 2,
      dy = Math.sqrt((radius - 0.08) ** 2 - r * r);
    bottom[i] = Math.max(0.23, glassCenter - dy);
    top[i] = glassCenter + dy;
    coords[i * 3] = r * Math.cos(a);
    coords[i * 3 + 1] = bottom[i] + rnd() * (top[i] - bottom[i]);
    coords[i * 3 + 2] = r * Math.sin(a);
    speeds[i] = 0.07 + rnd() * 0.16;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(coords, 3));
  const snow = new T.Points(
    geo,
    new T.ShaderMaterial({
      uniforms: { ratio: { value: 1 } },
      vertexShader: `uniform float ratio;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp((30.+mod(float(gl_VertexID),4.)*7.)/(-p.z),1.1,4.)*ratio;}`,
      fragmentShader: `void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(.90,.95,1.,.84*(1.-smoothstep(.4,1.,d)));}`,
      transparent: true,
      depthWrite: false,
    }),
  );
  snow.renderOrder = 2;
  scene.add(snow);
  return {
    snow,
    update(delta: number, multiplier: number) {
      for (let i = 0; i < total; i++) {
        coords[i * 3 + 1] -= delta * speeds[i] * multiplier;
        if (coords[i * 3 + 1] < bottom[i]) coords[i * 3 + 1] = top[i];
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
export class GlobeWorld {
  private renderer: T.WebGLRenderer;
  private camera = new T.PerspectiveCamera(28, 1, 0.1, 80);
  private scene = new T.Scene();
  private controls: OrbitControls;
  private village: ReturnType<typeof makeVillage>;
  private snowfall: ReturnType<typeof flakes>;
  private reduced = matchMedia("(prefers-reduced-motion: reduce)");
  private radius = 15.8;
  private activeGesture = false;
  private resetInProgress = false;
  private lastActivity = performance.now();
  private lastFrame = 0;
  private elapsed = 0;
  private treeLit = true;
  private cottageLit = true;
  private wave = 0;
  private burst = 0;
  private visits = 0;
  private pointerStart = new T.Vector2();
  private pointers = new Set<number>();
  private multiTouch = false;
  private ray = new T.Raycaster();
  constructor(
    private canvas: HTMLCanvasElement,
    activate: (item: Item) => void,
    private onMove: () => void,
  ) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "default",
    });
    this.renderer.setClearColor(0, 0);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.85));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.scene.add(new T.HemisphereLight(0xf6efdf, 0x91a8ca, 1.35));
    const key = new T.DirectionalLight(0xffe0b5, 2.95);
    key.position.set(-3.5, 7, 5);
    key.castShadow = true;
    Object.assign(key.shadow.camera, {
      left: -3.8,
      right: 3.8,
      top: 4.6,
      bottom: -3.8,
      far: 20,
    });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.normalBias = 0.028;
    key.shadow.bias = -0.00018;
    this.scene.add(key);
    const rim = new T.DirectionalLight(0xc3e1ff, 2.0);
    rim.position.set(2, 4, -4);
    this.scene.add(rim);
    this.village = makeVillage(this.scene);
    glass(this.scene);
    this.snowfall = flakes(this.scene);
    this.snowfall.snow.material.uniforms.ratio.value =
      this.renderer.getPixelRatio();
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 1.94, 0);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.085;
    this.controls.minPolarAngle = Math.PI * 0.26;
    this.controls.maxPolarAngle = Math.PI * 0.5;
    this.controls.rotateSpeed = 0.57;
    this.controls.zoomSpeed = 0.76;
    this.controls.autoRotateSpeed = 0.12;
    this.controls.addEventListener("start", () => {
      this.activeGesture = true;
      this.resetInProgress = false;
      this.activity();
    });
    this.controls.addEventListener("end", () => {
      this.activeGesture = false;
      this.activity();
    });
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize(true);
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      this.pointers.add(e.pointerId);
      if (this.pointers.size === 1) {
        this.pointerStart.set(e.clientX, e.clientY);
        this.multiTouch = false;
      } else this.multiTouch = true;
    });
    canvas.addEventListener("pointercancel", (e) => {
      this.pointers.delete(e.pointerId);
      this.multiTouch = true;
    });
    canvas.addEventListener("pointerup", (e) => {
      if (
        !this.pointers.delete(e.pointerId) ||
        this.multiTouch ||
        this.pointerStart.distanceTo(new T.Vector2(e.clientX, e.clientY)) > 5
      )
        return;
      const item = this.pick(e);
      if (item) activate(item);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!this.pointers.size && e.pointerType === "mouse")
        canvas.style.cursor = this.pick(e) ? "pointer" : "grab";
    });
    canvas.addEventListener("keydown", (e) => {
      const spherical = new T.Spherical().setFromVector3(
        this.camera.position.clone().sub(this.controls.target),
      );
      switch (e.key) {
        case "ArrowLeft":
          spherical.theta -= 0.12;
          break;
        case "ArrowRight":
          spherical.theta += 0.12;
          break;
        case "ArrowUp":
          spherical.phi -= 0.075;
          break;
        case "ArrowDown":
          spherical.phi += 0.075;
          break;
        case "+":
        case "=":
          spherical.radius *= 0.9;
          break;
        case "-":
          spherical.radius *= 1.1;
          break;
        default:
          return;
      }
      e.preventDefault();
      this.resetInProgress = false;
      this.activity();
      this.camera.position
        .setFromSpherical(spherical)
        .add(this.controls.target);
      this.controls.update();
    });
    this.renderer.setAnimationLoop(this.frame);
  }
  private activity() {
    this.lastActivity = performance.now();
    this.controls.autoRotate = false;
    this.onMove();
  }
  private home() {
    return new T.Vector3(0, 0.175, 1)
      .normalize()
      .multiplyScalar(this.radius)
      .add(this.controls.target);
  }
  private resize(initial = false) {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    const old = this.radius;
    this.radius = 15.8 * Math.max(1, (h / w) * 1.045);
    this.controls.minDistance = this.radius * 0.63;
    this.controls.maxDistance = this.radius * 1.62;
    if (initial) this.camera.position.copy(this.home());
    else
      this.camera.position
        .sub(this.controls.target)
        .multiplyScalar(this.radius / old)
        .add(this.controls.target);
    this.controls.update();
  }
  private pick(e: PointerEvent): Item | undefined {
    const rect = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      this.camera,
    );
    const hits = this.ray.intersectObjects(
      Object.values(this.village.items),
      true,
    );
    for (const hit of hits) {
      if (!(hit.object instanceof T.Mesh)) continue;
      let o: T.Object3D | null = hit.object;
      while (o) {
        if (o.userData.item) return o.userData.item;
        o = o.parent;
      }
    }
  }
  reset() {
    this.activity();
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.enableDamping = true;
    this.resetInProgress = true;
  }
  interact(item: Item) {
    this.activity();
    const v = this.village;
    if (item === "tree") {
      this.treeLit = !this.treeLit;
      v.glow.visible = this.treeLit;
      v.starHalo.visible = this.treeLit;
      this.burst = 3;
      v.bulbs.emissiveIntensity = this.treeLit ? 2 : 0.08;
      v.star.emissiveIntensity = this.treeLit ? 1.5 : 0.12;
      return this.treeLit
        ? "The Christmas lights are glowing."
        : "The tree lights dim to candlelight.";
    }
    if (item === "cottage") {
      this.cottageLit = !this.cottageLit;
      v.windowLight.color.set(this.cottageLit ? "#ffda8d" : "#596775");
      v.windowLight.emissiveIntensity = this.cottageLit ? 1.05 : 0;
      v.smoke.visible = this.cottageLit;
      v.hearth.visible = this.cottageLit;
      return this.cottageLit
        ? "A warm welcome from the cottage."
        : "The cottage settles in for the night.";
    }
    this.visits++;
    v.robin.visible = this.visits % 3 === 0;
    this.wave = this.reduced.matches ? 0.35 : 2.3;
    v.smile.scale.y = this.visits % 2 ? 1.9 : 1;
    return this.visits % 3 === 0
      ? "A little robin lands on his hat."
      : "The snowman waves hello.";
  }
  private frame = (time: number) => {
    const dt = Math.min((time - (this.lastFrame || time)) / 1000, 0.08);
    this.lastFrame = time;
    if (document.hidden) return;
    this.elapsed += dt;
    const v = this.village,
      reduced = this.reduced.matches;
    const idle = time - this.lastActivity;
    this.controls.autoRotate =
      !reduced && !this.resetInProgress && !this.activeGesture && idle > 12000;
    if (this.resetInProgress) {
      const home = this.home(),
        offset = this.camera.position.clone().sub(this.controls.target);
      const s = new T.Spherical().setFromVector3(offset),
        dest = new T.Spherical().setFromVector3(
          home.clone().sub(this.controls.target),
        );
      const a = reduced ? 1 : 1 - Math.exp(-dt * 7),
        angle = Math.atan2(
          Math.sin(dest.theta - s.theta),
          Math.cos(dest.theta - s.theta),
        );
      s.theta += angle * a;
      s.phi += (dest.phi - s.phi) * a;
      s.radius += (dest.radius - s.radius) * a;
      this.camera.position.setFromSpherical(s).add(this.controls.target);
      if (this.camera.position.distanceTo(home) < 0.005) {
        this.camera.position.copy(home);
        this.resetInProgress = false;
      }
    }
    this.controls.update(dt);
    if (!reduced) this.snowfall.update(dt, 1 + this.burst);
    this.burst = Math.max(0, this.burst - dt * 1.5);
    this.wave = Math.max(0, this.wave - dt);
    const w =
      this.wave > 0
        ? Math.sin((2.3 - this.wave) * 12) * Math.min(1, this.wave * 3)
        : 0;
    v.arm.rotation.z = w * 0.46;
    v.items.snowman.rotation.z = w * 0.052 * (this.visits % 3 === 0 ? 2 : 1);
    v.smokePuffs.forEach((p, i) => {
      const phase = (this.elapsed * 0.29 + i / 4) % 1;
      p.position.set(
        Math.sin(phase * 4.5) * 0.1 + phase * 0.12,
        phase * 0.62,
        phase * 0.025,
      );
      p.scale.setScalar(0.045 + phase * 0.1);
      (p.material as T.MeshBasicMaterial).opacity =
        0.16 * Math.sin(phase * Math.PI);
    });
    this.renderer.render(this.scene, this.camera);
  };
}
