import * as T from "three";

// Camera-facing, feathered discs blend without sorting individual puffs.
export function chimneySmoke(scene: T.Scene, count: number) {
  const perChimney = 7;
  const puffs = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying float alpha;
      varying vec2 uvLocal;
      void main(){
        alpha=instanceColor.r;
        uvLocal=position.xy;
        vec4 center = modelViewMatrix * instanceMatrix[3];
        center.xy += position.xy * instanceMatrix[0].x;
        gl_Position = projectionMatrix * center;
      }`,
      fragmentShader: `varying float alpha;
      varying vec2 uvLocal;
      void main(){
        float soft=1.-smoothstep(.08,1.,dot(uvLocal,uvLocal));
        gl_FragColor=vec4(.89,.91,.96,alpha*soft);
      }`,
    }),
    count * perChimney,
  );
  puffs.frustumCulled = false;
  scene.add(puffs);
  const matrix = new T.Matrix4(),
    color = new T.Color();
  let next = 0;
  return (home: T.Group, index: number, lift = 0) => {
    const start = next++ * perChimney;
    home.updateWorldMatrix(true, false);
    const source = new T.Vector3(0.39, 2.045 + lift, -0.21).applyMatrix4(
      home.matrixWorld,
    );
    let clock = index * 0.719,
      extra = 1;
    return {
      activate() {
        extra = 0;
      },
      update(t: number, dt: number) {
        clock += dt * (0.18 + 0.005 * (index % 4));
        extra = Math.min(1, extra + dt * 0.29);
        for (let j = 0; j < perChimney; j++) {
          const burst = j === perChimney - 1;
          const phase = burst ? extra : (clock + j / (perChimney - 1)) % 1;
          const radius = (0.29 + 0.59 * phase) * (burst ? 1.36 : 1);
          matrix.makeScale(radius, radius, radius);
          matrix.setPosition(
            source.x +
              phase * (0.91 + 0.18 * Math.sin(t * 1.1 + index + phase * 7)),
            source.y + 0.07 + phase * 3.09,
            source.z + 0.24 * phase,
          );
          const id = start + j;
          puffs.setMatrixAt(id, matrix);
          const alpha =
            T.MathUtils.smoothstep(phase, 0, 0.14) *
            (1 - T.MathUtils.smoothstep(phase, 0.28, 1));
          puffs.setColorAt(id, color.setScalar(alpha * (burst ? 0.54 : 0.38)));
        }
        puffs.instanceMatrix.needsUpdate = true;
        puffs.instanceColor!.needsUpdate = true;
      },
    };
  };
}
