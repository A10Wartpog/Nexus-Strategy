import type * as THREE from "three";
import type { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

import { createBackdrop, createLiquidMaterial, createSoftBand } from "./liquid";

type ThreeNS = typeof THREE;
type Point = [number, number];
type Glyph = { outline: Point[]; hole?: Point[] };

export const PYRAMID_HEIGHT = 2.2;
export const PYRAMID_HALF_BASE = 0.94; // axis to the middle of a base edge

const SLOPE = Math.atan(PYRAMID_HALF_BASE / PYRAMID_HEIGHT);
const WORD_GAP = 0.025; // air above and below a word slab
const SEAM = 0.012; // hairline between blank bands

// Bold angular capitals on a grid 1 high and LETTER wide, counter-clockwise outlines
const LETTER = 0.72;
const TRACKING = 0.18;
const GLYPHS: Record<string, Glyph> = {
  N: { outline: [[0, 0], [0.2, 0], [0.2, 0.66], [0.52, 0], [0.72, 0], [0.72, 1], [0.52, 1], [0.52, 0.34], [0.2, 1], [0, 1]] },
  E: { outline: [[0, 0], [0.72, 0], [0.72, 0.2], [0.2, 0.2], [0.2, 0.4], [0.62, 0.4], [0.62, 0.6], [0.2, 0.6], [0.2, 0.8], [0.72, 0.8], [0.72, 1], [0, 1]] },
  X: { outline: [[0, 0], [0.24, 0], [0.36, 0.25], [0.48, 0], [0.72, 0], [0.48, 0.5], [0.72, 1], [0.48, 1], [0.36, 0.75], [0.24, 1], [0, 1], [0.24, 0.5]] },
  U: { outline: [[0, 0.18], [0.18, 0], [0.54, 0], [0.72, 0.18], [0.72, 1], [0.52, 1], [0.52, 0.26], [0.46, 0.2], [0.26, 0.2], [0.2, 0.26], [0.2, 1], [0, 1]] },
  S: { outline: [[0, 0], [0.58, 0], [0.72, 0.14], [0.72, 0.46], [0.58, 0.6], [0.2, 0.6], [0.2, 0.8], [0.72, 0.8], [0.72, 1], [0.14, 1], [0, 0.86], [0, 0.54], [0.14, 0.4], [0.52, 0.4], [0.52, 0.2], [0, 0.2]] },
  T: { outline: [[0.26, 0], [0.46, 0], [0.46, 0.8], [0.72, 0.8], [0.72, 1], [0, 1], [0, 0.8], [0.26, 0.8]] },
  R: {
    outline: [[0, 0], [0.2, 0], [0.2, 0.4], [0.33, 0.4], [0.49, 0], [0.72, 0], [0.54, 0.42], [0.72, 0.56], [0.72, 0.86], [0.58, 1], [0, 1]],
    hole: [[0.2, 0.6], [0.2, 0.8], [0.52, 0.8], [0.52, 0.6]],
  },
  A: {
    outline: [[0, 0], [0.2, 0], [0.2, 0.24], [0.52, 0.24], [0.52, 0], [0.72, 0], [0.72, 0.78], [0.5, 1], [0.22, 1], [0, 0.78]],
    hole: [[0.2, 0.44], [0.2, 0.74], [0.27, 0.8], [0.45, 0.8], [0.52, 0.74], [0.52, 0.44]],
  },
  G: { outline: [[0.14, 0], [0.72, 0], [0.72, 0.52], [0.36, 0.52], [0.36, 0.34], [0.52, 0.34], [0.52, 0.2], [0.2, 0.2], [0.2, 0.8], [0.72, 0.8], [0.72, 1], [0.14, 1], [0, 0.86], [0, 0.14]] },
  Y: { outline: [[0.26, 0], [0.46, 0], [0.46, 0.42], [0.72, 1], [0.5, 1], [0.36, 0.63], [0.22, 1], [0, 1], [0.26, 0.42]] },
};

// f is the distance from the tip as a fraction of the pyramid height
const yAt = (f: number) => PYRAMID_HEIGHT * (0.5 - f);
const halfAt = (f: number) => PYRAMID_HALF_BASE * f;

export function createPyramid(
  T: ThreeNS,
  envMap: THREE.Texture,
  RoundedBox: typeof RoundedBoxGeometry,
) {
  const disposables: { dispose: () => void }[] = [];
  const keep = <D extends { dispose: () => void }>(item: D) => {
    disposables.push(item);
    return item;
  };

  // Black bodies vanish under the screen blend, leaving reflections and iridescence
  // envMap is set per material: envMapIntensity is ignored for scene.environment
  const glassProps = {
    envMap,
    color: 0x000000,
    roughness: 0,
    ior: 1.8,
    iridescence: 1,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 200,
    iridescenceThicknessMaximum: 600,
    flatShading: true,
  };
  // Blank bands: liquid glass, refracting a backdrop that only they can see
  const liquid = createLiquidMaterial(T, envMap);
  const clear = keep(liquid.material);
  const backdrop = createBackdrop(T);
  keep(backdrop.geometry);
  keep(backdrop.material);
  // Word slabs: opaque in the canvas, so letters on the far faces stay hidden
  const slab = keep(new T.MeshPhysicalMaterial({ ...glassProps, envMapIntensity: 0.05 }));
  const edge = keep(
    new T.LineBasicMaterial({
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.7,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const face = keep(new T.MeshBasicMaterial({ color: 0xece9f2, toneMapped: false }));
  const side = keep(new T.MeshBasicMaterial({ color: 0xa78bfa, toneMapped: false }));

  const band = (group: THREE.Group, from: number, to: number, material: THREE.Material) => {
    // Four sides, turned 45 degrees so a flat face points at the camera
    const geometry = keep(
      new T.CylinderGeometry(
        halfAt(from) * Math.SQRT2,
        halfAt(to) * Math.SQRT2,
        (to - from) * PYRAMID_HEIGHT,
        4,
        1,
        false,
        Math.PI / 4,
      ),
    );
    const mesh = new T.Mesh(geometry, material);
    const lines = new T.LineSegments(keep(new T.EdgesGeometry(geometry)), edge);
    mesh.position.y = lines.position.y = yAt((from + to) / 2);
    group.add(mesh, lines);
  };

  // The blank bands get soft edges and no outlines
  const softBand = (group: THREE.Group, from: number, to: number) => {
    const geometry = keep(
      createSoftBand(T, RoundedBox, halfAt(from), halfAt(to), (to - from) * PYRAMID_HEIGHT),
    );
    const mesh = new T.Mesh(geometry, clear);
    mesh.position.y = yAt((from + to) / 2);
    group.add(mesh);
    return mesh;
  };

  const shapesFor = (word: string) =>
    [...word].flatMap((char, i) => {
      const x = i * (LETTER + TRACKING);
      const { outline, hole } = GLYPHS[char];
      const trace = <P extends THREE.Path>(path: P, points: Point[]) => {
        points.forEach(([px, py], j) =>
          j === 0 ? path.moveTo(x + px, py) : path.lineTo(x + px, py),
        );
        path.closePath();
        return path;
      };
      const shape = trace(new T.Shape(), outline);
      if (hole) shape.holes.push(trace(new T.Path(), hole));
      return [shape];
    });

  const wordSlab = (word: string, from: number, to: number) => {
    const group = new T.Group();
    band(group, from, to, slab);

    const mid = (from + to) / 2;
    const width = word.length * LETTER + (word.length - 1) * TRACKING;
    const height = (to - from) * PYRAMID_HEIGHT * 0.66;
    // Long words are condensed rather than shrunk, to keep the letter height
    const scaleX = Math.min(height, (halfAt(mid) * 2 * 0.86) / width);

    const letters = keep(
      new T.ExtrudeGeometry(shapesFor(word), {
        depth: 0.02,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.012,
        bevelSegments: 2,
      }),
    );
    letters.translate(-width / 2, -0.5, 0);
    letters.scale(scaleX, height, 1);

    // One copy per face, leaning back with the slope
    for (let i = 0; i < 4; i++) {
      const turn = new T.Group();
      turn.rotation.y = (i * Math.PI) / 2;
      const mesh = new T.Mesh(letters, [face, side]);
      mesh.position.set(0, yAt(mid), halfAt(mid) + 0.008);
      mesh.rotation.x = -SLOPE;
      turn.add(mesh);
      group.add(turn);
    }
    return group;
  };

  const glass = new T.Group();
  // Blank bands from the tip down
  const bands = [
    softBand(glass, 0, 0.24 - SEAM / PYRAMID_HEIGHT / 2),
    softBand(glass, 0.24 + SEAM / PYRAMID_HEIGHT / 2, 0.42 - WORD_GAP / 2),
    softBand(glass, 0.73 + WORD_GAP / 2, 0.89 - SEAM / PYRAMID_HEIGHT / 2),
    softBand(glass, 0.89 + SEAM / PYRAMID_HEIGHT / 2, 1),
  ];

  const nexus = wordSlab("NEXUS", 0.42 + WORD_GAP / 2, 0.57 - WORD_GAP / 2);
  const strategy = wordSlab("STRATEGY", 0.57 + WORD_GAP / 2, 0.73 - WORD_GAP / 2);

  const root = new T.Group();
  root.add(glass, nexus, strategy);


  return {
    root,
    glass,
    bands, // each mesh already has its own position.y; offset from that
    nexus,
    strategy,
    letterMaterials: [face, side], // fronts and sides of NEXUS and STRATEGY
    backdrop: backdrop.mesh, // added to the scene, so it does not turn with the pyramid
    setTime(seconds: number) {
      liquid.uniforms.uTime.value = seconds;
      backdrop.material.uniforms.uTime.value = seconds;
    },
    setHue(color: THREE.Color, hue: number) {
      edge.color.copy(color);
      liquid.uniforms.uRim.value.copy(color);
      backdrop.material.uniforms.uColor.value.copy(color);
      slab.iridescenceThicknessMinimum = 200 + hue * 200;
      slab.iridescenceThicknessMaximum = 500 + hue * 300;
    },
    dispose: () => disposables.forEach((item) => item.dispose()),
  };
}
