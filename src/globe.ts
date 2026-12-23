import * as T from "three";

const glassCenter = 12,
  radius = Math.hypot(24, glassCenter);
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
uniform float fade;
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
  gl_FragColor=vec4(col,fade*(.026+.76*edge+.10*pow(f,1.3)+glow));
}`;
export function glass(scene: T.Scene) {
  const geo = new T.SphereGeometry(
    radius,
    96,
    48,
    0,
    Math.PI * 2,
    0,
    Math.acos(-glassCenter / radius),
  );
  const shell = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { fade: { value: 1 } },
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
  return (opacity: number) => {
    shell.visible = back.visible = opacity > 0.001;
    shell.material.uniforms.fade.value = opacity;
    back.material.opacity = 0.1 * opacity;
  };
}
export function flakes(scene: T.Scene) {
  const total = 4000;
  const coords = new Float32Array(total * 3);
  const seeds = new Float32Array(total * 4);
  let seed = 2027;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < total; i++) {
    const r = Math.sqrt(rand()) * (radius - 0.25),
      a = rand() * 2 * Math.PI;
    const extent = Math.sqrt((radius - 0.18) ** 2 - r * r);
    const top = glassCenter + extent,
      bottom = Math.max(0.05, glassCenter - extent);
    coords.set(
      [r * Math.sin(a), bottom + rand() * (top - bottom), r * Math.cos(a)],
      i * 3,
    );
    seeds.set([bottom, top, 0.55 + rand() * 1.04, 0.43 + rand() * 0.8], i * 4);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(coords, 3));
  geometry.setAttribute("seed", new T.BufferAttribute(seeds, 4));
  const uniforms = {
    time: { value: 0 },
    spin: { value: 0 },
    storm: { value: 0 },
    ratio: { value: 1 },
  };
  const snow = new T.Points(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: `attribute vec4 seed;
   uniform float time,spin,storm,ratio;
   varying float alpha;
   void main(){
    float h=seed.y-seed.x;
    float y=seed.x+mod(position.y-seed.x-time*seed.z+spin*seed.w*6.,h);
    float a=spin*seed.w*.7+.026*sin(time*.72+seed.x+position.z);
    vec2 xz=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xz;
    vec4 p=modelViewMatrix*vec4(xz.x,y,xz.y,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((145.+seed.w*185.)/(-p.z),1.4,5.8)*ratio;
    alpha=(.53+.28*seed.w)*smoothstep(.4,3.,-p.z)*(mod(float(gl_VertexID),3.)<.5?1.:storm);
   }`,
      fragmentShader: `varying float alpha;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.93,.97,1.,alpha*(1.-smoothstep(.35,1.,d)));}`,
    }),
  );
  snow.renderOrder = 2;
  scene.add(snow);
  let burst = 0;
  return {
    visible(value: boolean) {
      snow.visible = value;
    },
    shake() {
      burst = 1;
    },
    quality(count: number, ratio: number) {
      geometry.setDrawRange(0, count);
      uniforms.ratio.value = ratio;
    },
    update(dt: number) {
      burst = Math.max(0, burst - dt / 6);
      uniforms.time.value += dt;
      uniforms.spin.value += dt * burst ** 3 * 2.45;
      uniforms.storm.value = T.MathUtils.smoothstep(burst, 0, 0.7);
    },
  };
}
