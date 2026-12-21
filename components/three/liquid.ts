import type * as THREE from "three";
import type { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type ThreeNS = typeof THREE;

const RADIUS = 0.035;

// A rounded box tapered into a slice of the pyramid, so its edges are soft like a droplet
export function createSoftBand(
  T: ThreeNS,
  Box: typeof RoundedBoxGeometry,
  topHalf: number,
  bottomHalf: number,
  height: number,
) {
  const geometry = new Box(1, height, 1, 4, Math.min(RADIUS, height / 3));
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const top = Math.max(topHalf * 2, 0.02); // never pinch to zero, the tip stays rounded
  const bottom = bottomHalf * 2;
  const slope = (top - bottom) / height;
  const n = new T.Vector3();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const width = bottom + slope * (position.getY(i) + height / 2);
    n.fromBufferAttribute(normal, i);
    n.set(n.x / width, n.y - (slope * (x * n.x + z * n.z)) / width, n.z / width).normalize();
    normal.setXYZ(i, n.x, n.y, n.z);
    position.setXYZ(i, x * width, position.getY(i), z * width);
  }
  return geometry;
}

// Refracting glass with rainbow fringes, a slow surface ripple and a tinted rim
export function createLiquidMaterial(T: ThreeNS, envMap: THREE.Texture) {
  const uniforms = { uTime: { value: 0 }, uRim: { value: new T.Color(0xa78bfa) } };
  const material = new T.MeshPhysicalMaterial({
    envMap,
    envMapIntensity: 0.08,
    color: 0xffffff,
    transmission: 1,
    thickness: 0.45,
    ior: 1.45,
    dispersion: 6,
    roughness: 0.02,
    iridescence: 0.4,
    iridescenceIOR: 1.6,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLiquid;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLiquid = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vLiquid;\nuniform float uTime;\nuniform vec3 uRim;",
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec3 wave = vec3(
          sin(vLiquid.y * 11.0 + vLiquid.z * 5.0 + uTime * 1.3),
          sin(vLiquid.x * 9.0 - uTime * 1.1),
          sin(vLiquid.x * 6.0 + vLiquid.y * 8.0 + uTime * 0.9));
        normal = normalize(normal + wave * 0.07);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float rim = 1.0 - abs(dot(normal, normalize(vViewPosition)));
        totalEmissiveRadiance += uRim * pow(rim, 2.5) * 0.7;`,
      );
  };
  return { material, uniforms };
}

// Something for the glass to bend. It is drawn only into the refraction pass,
// so it shows inside the glass and never on the page.
export function createBackdrop(T: ThreeNS) {
  const geometry = new T.PlaneGeometry(9, 9);
  const material = new T.ShaderMaterial({
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: new T.Color(0xa78bfa) } },
    vertexShader: `
      varying vec2 vPoint;
      void main() {
        vPoint = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vPoint;
      void main() {
        float wave = vPoint.y + 0.3 * sin(vPoint.x * 1.7 + uTime * 0.4);
        float lines = smoothstep(0.86, 1.0, sin(wave * 14.0));
        float glow = exp(-dot(vPoint, vPoint) * 0.45);
        gl_FragColor = vec4(uColor * (lines * 0.35 + glow * 0.12), 1.0);
      }`,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.position.z = -2.2;
  mesh.onBeforeRender = (renderer) => {
    material.colorWrite = renderer.getRenderTarget() !== null;
  };
  return { mesh, geometry, material };
}
