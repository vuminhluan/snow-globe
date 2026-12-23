import * as T from "three";

// All chimneys share a single draw call. Each chimney has its own clock and burst.
export function chimneySmoke(scene: T.Scene, count: number) {
  const perChimney = 5;
  const puffs = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 5),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying float alpha;
   void main(){
    alpha=instanceColor.r;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
      fragmentShader: `varying float alpha;
    void main(){gl_FragColor=vec4(.94,.91,.98,alpha);}`,
    }),
    count * perChimney,
  );
  puffs.frustumCulled = false;
  scene.add(puffs);
  const matrix = new T.Matrix4(),
    color = new T.Color();
  return (home: T.Group, index: number, lift = 0) => {
    home.updateWorldMatrix(true, false);
    let clock = index * 0.71,
      burst = 0;
    return {
      activate() {
        burst = 2.6;
      },
      update(t: number, dt: number) {
        burst = Math.max(0, burst - dt);
        const strength = Math.min(burst, 1);
        clock += dt * (0.32 + 0.43 * strength);
        for (let j = 0; j < perChimney; j++) {
          const phase = (clock + j / perChimney) % 1;
          const radius = (0.053 + 0.09 * phase) * (1 + strength);
          matrix.makeScale(radius, radius, radius);
          matrix.setPosition(
            0.39 + 0.2 * phase + 0.05 * Math.sin(phase * 6 + t),
            2.045 + lift + phase * (0.86 + 0.47 * strength),
            -0.21,
          );
          const id = index * perChimney + j;
          puffs.setMatrixAt(id, matrix.premultiply(home.matrixWorld));
          puffs.setColorAt(
            id,
            color.setScalar((0.2 + 0.4 * strength) * Math.sin(phase * Math.PI)),
          );
        }
        puffs.instanceMatrix.needsUpdate = true;
        puffs.instanceColor!.needsUpdate = true;
      },
    };
  };
}
