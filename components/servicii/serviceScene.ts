import gsap from "gsap";
import type * as THREE from "three";

import { fitDistance, type Stage } from "@/components/three/stage";
import { createPyramid, PYRAMID_HEIGHT } from "@/components/three/pyramid";

export type Selection = { open: number | null; hover: number | null };

const DEG = Math.PI / 180;

// Heights of the pyramid's slices, measured from the tip as fractions of its height
const yAt = (f: number) => PYRAMID_HEIGHT * (0.5 - f);

// The resting pose behind each view, in degrees. nexus and strategy sit a few degrees off a
// quarter turn (every side carries the word), so both stay readable; glass is kept well off
// a quarter turn, so the faces never all line up.
const IDLE = { tilt: 11, roll: 0, glass: 36, nexus: 6, strategy: -6, hue: 0.74 };
const OPEN: (typeof IDLE)[] = [
  { tilt: 16, roll: -4, glass: 142, nexus: 94, strategy: 349, hue: 0.72 },
  { tilt: 20, roll: 5, glass: -126, nexus: -348, strategy: -183, hue: 0.8 },
  { tilt: 8, roll: 7, glass: 315, nexus: 172, strategy: 96, hue: 0.64 },
  { tilt: 24, roll: -6, glass: -58, nexus: -81, strategy: -275, hue: 0.86 },
];

// Where an opened layer goes, how large it gets, its extra turn on top of the blank glass, and
// where the rest of the stack makes way. The base drops out below; the others rise above.
const FOCUS = [
  { y: 0.72, stack: -0.7, scale: 1.5, turn: 0 }, // Strategie: the STRATEGY slice
  { y: 0.72, stack: -0.7, scale: 1.8, turn: 0 }, // Branding: the NEXUS slice
  { y: 0.72, stack: -0.7, scale: 1.65, turn: 110 }, // Campanii digitale: the tip
  { y: -0.6, stack: 0.62, scale: 1.08, turn: -150 }, // Conținut: the base
];
const STACK_SHRINK = 0.38;

export function createServiceScene(
  { T, RoundedBox, scene, camera, renderer, envMap, rim }: Stage,
  selection: () => Selection,
) {
  renderer.transmissionResolutionScale = 0.75;
  const pyramid = createPyramid(T, envMap, RoundedBox);
  scene.add(pyramid.root, pyramid.backdrop);

  // STRATEGY gets its own letter materials, so the two words can dim separately
  const [face, side] = pyramid.letterMaterials;
  const faceB = face.clone();
  const sideB = side.clone();
  pyramid.strategy.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh && Array.isArray(mesh.material)) mesh.material = [faceB, sideB];
  });
  const faceColor = face.color.clone();
  const sideColor = side.color.clone();

  const [tip, upper, lower, foot] = pyramid.bands;
  type Unit = {
    service: number | null;
    y: number; // its own centre inside the whole pyramid
    parts: { object: THREE.Object3D; offset: number }[]; // height above that centre
    angle: "glass" | "nexus" | "strategy";
  };
  const band = (mesh: THREE.Mesh, y: number) => ({ object: mesh, offset: mesh.position.y - y });
  // A word slab's group sits on the pyramid's axis, its mesh already at the right height
  const word = (group: THREE.Group, y: number) => ({ object: group, offset: -y });
  const nexusY = yAt(0.495);
  const strategyY = yAt(0.65);
  const baseY = yAt((0.73 + 1) / 2);
  const units: Unit[] = [
    { service: 2, y: tip.position.y, parts: [band(tip, tip.position.y)], angle: "glass" },
    { service: null, y: upper.position.y, parts: [band(upper, upper.position.y)], angle: "glass" },
    { service: 1, y: nexusY, parts: [word(pyramid.nexus, nexusY)], angle: "nexus" },
    { service: 0, y: strategyY, parts: [word(pyramid.strategy, strategyY)], angle: "strategy" },
    { service: 3, y: baseY, parts: [band(lower, baseY), band(foot, baseY)], angle: "glass" },
  ];

  const pose = { ...IDLE };
  const out = [0, 0, 0, 0]; // how far each service's layer has left the stack
  const nudge = [0, 0, 0, 0]; // hover and keyboard focus
  const color = new T.Color();

  let shown: Selection = { open: null, hover: null };
  const apply = (instant = false) => {
    const next = selection();
    if (next.open !== shown.open) {
      // Ease in from rest, but do not stall a move that is already under way
      const ease = gsap.isTweening(pose) ? "power2.out" : "power2.inOut";
      const duration = instant ? 0 : 1.3;
      gsap.to(pose, {
        ...(next.open === null ? IDLE : OPEN[next.open]),
        duration,
        ease,
        overwrite: true,
      });
      out.forEach((_, i) => {
        gsap.to(out, { [i]: next.open === i ? 1 : 0, duration, ease, overwrite: "auto" });
      });
    }
    nudge.forEach((_, i) => {
      gsap.to(nudge, {
        [i]: next.hover === i ? 1 : 0,
        duration: instant ? 0 : 0.6,
        ease: "power2.inOut",
        overwrite: "auto",
      });
    });
    shown = next;
  };
  apply(true);
  gsap.from(renderer.domElement, { opacity: 0, duration: 1, ease: "power2.inOut" });

  const frame = (time: number) => {
    const open = Math.min(1, out[0] + out[1] + out[2] + out[3]);
    const sway = Math.sin(time * 0.4) * 4;
    const shift = out.reduce((sum, weight, i) => sum + weight * FOCUS[i].stack, 0);

    pyramid.root.rotation.set(pose.tilt * DEG, 0, pose.roll * DEG);
    for (const unit of units) {
      const w = unit.service === null ? 0 : out[unit.service];
      const h = unit.service === null ? 0 : nudge[unit.service] * (1 - w);
      const focus = unit.service === null ? null : FOCUS[unit.service];

      const stackScale = 1 - STACK_SHRINK * open;
      const stackY = shift + stackScale * unit.y;
      const scale = stackScale + ((focus?.scale ?? stackScale) - stackScale) * w;
      const y = stackY + ((focus?.y ?? stackY) - stackY) * w + Math.sin(time * 0.8) * 0.025 * w;
      const x = -0.3 * h;
      const z = 0.35 * h + Math.sin(w * Math.PI) * 0.9; // swings forward on its way out
      const angle = (pose[unit.angle] + (focus?.turn ?? 0) * w + 14 * h + sway) * DEG;

      for (const { object, offset } of unit.parts) {
        object.position.set(x, y + scale * offset, z);
        object.scale.setScalar(scale);
        object.rotation.y = angle;
      }
    }

    faceB.color.copy(faceColor).multiplyScalar(1 - 0.7 * open * (1 - out[0]));
    sideB.color.copy(sideColor).multiplyScalar(1 - 0.7 * open * (1 - out[0]));
    face.color.copy(faceColor).multiplyScalar(1 - 0.7 * open * (1 - out[1]));
    side.color.copy(sideColor).multiplyScalar(1 - 0.7 * open * (1 - out[1]));

    color.setHSL(pose.hue, 0.8, 0.7);
    rim.color.copy(color);
    pyramid.setHue(color, pose.hue);
    pyramid.setTime(time);
  };

  return {
    apply,
    frame,
    resize() {
      // Fill 62% of the height, but never let a turned base or a grown layer touch the sides
      const height = Math.max(PYRAMID_HEIGHT / 0.62, 3.05 / camera.aspect);
      camera.position.z = fitDistance(camera, height, 1);
    },
    dispose() {
      gsap.killTweensOf([pose, out, nudge]);
      faceB.dispose();
      sideB.dispose();
      pyramid.dispose();
    },
  };
}
