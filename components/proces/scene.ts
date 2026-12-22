import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { createPyramid } from "@/components/three/pyramid";
import { fitDistance, type Stage, type StageScene } from "@/components/three/stage";

gsap.registerPlugin(ScrollTrigger);

const DEG = Math.PI / 180;
// World units that must stay in view, so no layout is ever cut by the canvas edge
const VIEW_HEIGHT = 4.6;
const VIEW_WIDTH = 4.1;
const DIM = 0.16; // letter brightness before launch: an unlit sign, still legible

// Pieces in stacking order from the tip: two blank bands, NEXUS, STRATEGY, two blank bands.
// Each row is x, y, z and the three turns in degrees.
type Place = [number, number, number, number, number, number];

// 1. Listening: everything loose, tumbled and spread out
const SCATTERED: Place[] = [
  [-1.0, 1.55, 0.3, 34, 40, 28],
  [0.95, 1.15, -0.5, -26, 58, -34],
  [-0.65, 0.4, 0.1, 14, -28, 17],
  [0.6, -0.35, 0.5, 20, 24, -15],
  [-0.8, -1.15, -0.6, 38, 24, -22],
  [0.65, -1.55, -0.3, -28, -42, 16],
];

// 2. One direction: sorted by size along a single line, all facing the same way
const SORTED: Place[] = [
  [1.05, 1.75, 0, 0, 28, 0],
  [0.7, 1.12, 0, 0, 28, 0],
  [0.35, 0.51, 0, 0, 28, 0],
  [0.0, -0.11, 0, 0, 28, 0],
  [-0.35, -0.8, 0, 0, 28, 0],
  [-0.6, -1.47, 0, 0, 28, 0],
];

// 3 and 4, the pyramid: only the turn differs per piece. Blank bands turn together, the two
// words rest 12 degrees apart, and launch adds quarter turns (every side carries the word).
const BUILT = { glass: 16, nexus: -18, strategy: -30 };
const LAUNCHED = { glass: 162, nexus: -246, strategy: 192 };

// Piece size per step: smaller while loose, so there is air between them
const SIZE = [0.82, 0.94, 1, 1];

// Whole-object pose for each step
const ROOT = [
  { tilt: 4, roll: 0, scale: 1, lift: 0, hue: 0.72 },
  { tilt: 15, roll: 0, scale: 1, lift: 0, hue: 0.66 },
  { tilt: 9, roll: -6, scale: 1.34, lift: 0, hue: 0.78 },
  { tilt: 20, roll: 7, scale: 1.4, lift: 0.1, hue: 0.73 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// `steps` is the list of the four step blocks; scroll through it drives the glass
export function journeyScene(stage: Stage, steps: HTMLElement): StageScene {
  const { T, RoundedBox, scene, camera, renderer, envMap, rim } = stage;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.transmissionResolutionScale = 0.75;

  const pyramid = createPyramid(T, envMap, RoundedBox);
  const disposables: { dispose: () => void }[] = [pyramid];
  scene.add(pyramid.root, pyramid.backdrop);

  // A word turns about its own centre once it sits in a pivot at that height
  const pivot = (word: InstanceType<typeof T.Group>) => {
    const y = word.children[0].position.y;
    const group = new T.Group();
    group.add(word);
    word.position.y = -y;
    group.position.y = y;
    pyramid.root.add(group);
    return group;
  };

  // STRATEGY gets its own letter materials, so the two words can switch on in turn
  const [face, side] = pyramid.letterMaterials;
  const faceLate = face.clone();
  const sideLate = side.clone();
  disposables.push(faceLate, sideLate);
  pyramid.strategy.traverse((object) => {
    if (object instanceof T.Mesh && Array.isArray(object.material)) {
      object.material = [faceLate, sideLate];
    }
  });
  const faceColor = face.color.clone();
  const sideColor = side.color.clone();

  const [b0, b1, b2, b3] = pyramid.bands;
  const nexus = pivot(pyramid.nexus);
  const strategy = pivot(pyramid.strategy);
  const pieces = [b0, b1, nexus, strategy, b2, b3].map((object, i) => ({
    object,
    home: object.position.y,
    turn: i === 2 ? "nexus" : i === 3 ? "strategy" : ("glass" as keyof typeof BUILT),
  }));
  const places = pieces.map(({ home, turn }, i): Place[] => [
    SCATTERED[i],
    SORTED[i],
    [0, home, 0, 0, BUILT[turn], 0],
    [0, home, 0, 0, LAUNCHED[turn], 0],
  ]);

  // The many small observations of step 1, winnowed away once a direction is chosen
  const chipGeometry = new RoundedBox(1, 1, 1, 3, 0.18);
  disposables.push(chipGeometry);
  const chips = Array.from({ length: 22 }, (_, i) => {
    const mesh = new T.Mesh(chipGeometry, b0.material);
    // Golden-angle spiral: even spread without randomness
    const angle = i * 2.4;
    const radius = 0.45 + 1.4 * Math.sqrt((i + 0.5) / 22);
    const from = new T.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.98,
      Math.sin(i * 1.7) * 0.8,
    );
    pyramid.root.add(mesh);
    return { mesh, from, size: 0.09 + (i % 4) * 0.035 };
  });

  // Violet light behind the stack at launch. It dies out well inside the canvas.
  const glowGeometry = new T.PlaneGeometry(4, 4);
  const glowMaterial = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { uLight: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uLight;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = pow(max(0.0, 1.0 - d), 2.2);
        gl_FragColor = vec4(vec3(0.45, 0.3, 0.95) * glow * uLight * 0.6, 1.0);
      }`,
  });
  disposables.push(glowGeometry, glowMaterial);
  const glow = new T.Mesh(glowGeometry, glowMaterial);
  glow.position.z = -2;
  scene.add(glow);

  // p runs 0 to 3, one unit per step, and trails the scroll slightly
  const state = { p: 0 };
  gsap.to(state, {
    p: 3,
    ease: "none",
    scrollTrigger: {
      trigger: steps,
      start: "top 64px", // under the fixed header
      end: "bottom bottom",
      scrub: 0.8,
    },
  });

  const color = new T.Color();

  const frame = (time: number) => {
    const i = Math.min(2, Math.floor(state.p));
    const f = state.p - i;
    // Rest near each step, ease in and out between them; later pieces set off a bit later
    const blend = (delay: number) => smooth((f - 0.08 - delay) / 0.68);
    const whole = blend(0.08);
    // How loose things are: fully adrift in step 1, a faint float when sorted, then still
    const drift = state.p < 1 ? mix(1, 0.08, smooth(state.p)) : 0.08 * (1 - smooth(state.p - 1));

    pieces.forEach(({ object }, k) => {
      const a = places[k][i];
      const b = places[k][i + 1];
      const t = blend(k * 0.032);
      const v = (n: number) => mix(a[n], b[n], t);
      const phase = time * 0.45 + k * 2.1;
      object.scale.setScalar(mix(SIZE[i], SIZE[i + 1], t));
      object.position.set(
        v(0) + Math.sin(phase) * 0.1 * drift,
        v(1) + Math.cos(phase * 0.8) * 0.12 * drift,
        v(2),
      );
      object.rotation.set(
        v(3) * DEG + Math.sin(phase * 0.7) * 0.3 * drift,
        v(4) * DEG + Math.sin(phase * 0.55) * 0.45 * drift,
        v(5) * DEG + Math.cos(phase * 0.6) * 0.2 * drift,
      );
    });

    chips.forEach(({ mesh, from, size }, k) => {
      const gone = smooth((state.p - 0.1 - (k % 7) * 0.05) / 0.55);
      mesh.visible = gone < 0.999;
      const phase = time * 0.35 + k;
      mesh.position.set(
        from.x * (1 - gone * 0.6) + Math.sin(phase) * 0.12,
        from.y * (1 - gone * 0.6) + Math.cos(phase * 0.9) * 0.12,
        from.z,
      );
      mesh.rotation.set(phase * 0.6, phase * 0.45, k);
      mesh.scale.setScalar(size * (1 - gone));
    });

    const a = ROOT[i];
    const b = ROOT[i + 1];
    const hue = mix(a.hue, b.hue, whole);
    pyramid.root.rotation.set(
      mix(a.tilt, b.tilt, whole) * DEG,
      // A slow sway once stacked, so the finished object never sits dead still
      Math.sin(time * 0.4) * 0.07 * smooth(state.p - 1.4),
      mix(a.roll, b.roll, whole) * DEG,
    );
    pyramid.root.scale.setScalar(mix(a.scale, b.scale, whole));
    pyramid.root.position.y = mix(a.lift, b.lift, whole);

    // Launch: NEXUS switches on first, STRATEGY right after, then the light spreads
    const first = smooth((state.p - 2.45) / 0.3);
    const second = smooth((state.p - 2.65) / 0.3);
    face.color.copy(faceColor).multiplyScalar(mix(DIM, 1, first));
    side.color.copy(sideColor).multiplyScalar(mix(DIM, 1, first));
    faceLate.color.copy(faceColor).multiplyScalar(mix(DIM, 1, second));
    sideLate.color.copy(sideColor).multiplyScalar(mix(DIM, 1, second));
    const light = smooth((state.p - 2.5) / 0.5);
    glowMaterial.uniforms.uLight.value = light * (0.92 + Math.sin(time * 1.4) * 0.08);

    color.setHSL(hue, 0.82, mix(0.7, 0.76, light));
    rim.color.copy(color);
    rim.intensity = mix(6, 11, light);
    pyramid.setHue(color, hue);
    pyramid.setTime(time);
  };

  return {
    frame,
    resize: () => {
      camera.position.z = Math.max(
        fitDistance(camera, VIEW_HEIGHT, 1),
        fitDistance(camera, VIEW_WIDTH / camera.aspect, 1),
      );
    },
    dispose: () => disposables.forEach((item) => item.dispose()),
  };
}
