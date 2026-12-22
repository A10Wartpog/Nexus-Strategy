import type * as THREE from "three";

import { createBackdrop, createLiquidMaterial } from "./liquid";

type ThreeNS = typeof THREE;
export type EmblemKind = "wheat" | "wheel" | "ridges";

export type Emblem = {
  root: THREE.Group; // position and scale this
  width: number; // room it needs, in its own units
  height: number;
  // turn: extra rotation in radians fed by scrolling; lean: pointer attention, 0 to 1
  update: (time: number, turn: number, lean: number) => void;
  dispose: () => void;
};

const TAU = Math.PI * 2;

export function createEmblem(T: ThreeNS, envMap: THREE.Texture, kind: EmblemKind): Emblem {
  const disposables: { dispose: () => void }[] = [];
  const keep = <D extends { dispose: () => void }>(item: D) => {
    disposables.push(item);
    return item;
  };

  // The body: liquid glass, dyed violet and lit a little from within so the shape stays solid
  const liquid = createLiquidMaterial(T, envMap);
  const glass = keep(liquid.material);
  glass.color.set(0xd2bfff);
  glass.attenuationColor.set(0x9261ff);
  glass.attenuationDistance = 2.4;
  glass.envMapIntensity = 0.55;
  glass.emissive.set(0x6d28d9);
  glass.emissiveIntensity = 0.42;
  glass.side = T.FrontSide;

  // Thin parts would disappear as glass, so they are polished violet metal
  const metal = keep(
    new T.MeshPhysicalMaterial({
      envMap,
      envMapIntensity: 1.1,
      color: 0xc4b2ff,
      metalness: 0.85,
      roughness: 0.22,
      emissive: 0x3b1d8f,
      emissiveIntensity: 0.45,
    }),
  );

  const root = new T.Group();
  const model = new T.Group();
  const backdrop = createBackdrop(T);
  keep(backdrop.geometry);
  keep(backdrop.material);
  backdrop.material.blending = T.AdditiveBlending; // neighbours must not black each other out
  backdrop.mesh.scale.setScalar(0.75);
  root.add(backdrop.mesh, model);

  const add = (
    parent: THREE.Object3D,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
  ) => {
    const mesh = new T.Mesh(keep(geometry), material);
    parent.add(mesh);
    return mesh;
  };

  const up = new T.Vector3(0, 1, 0);
  // A round bar from a to b
  const rod = (
    parent: THREE.Object3D,
    a: THREE.Vector3,
    b: THREE.Vector3,
    radius: number,
    material: THREE.Material,
    sides = 8,
  ) => {
    const axis = b.clone().sub(a);
    const mesh = add(
      parent,
      new T.CylinderGeometry(radius, radius, axis.length(), sides),
      material,
    );
    mesh.position.copy(a).addScaledVector(axis, 0.5);
    mesh.quaternion.setFromUnitVectors(up, axis.normalize());
    return mesh;
  };

  // A tube that thins towards its end
  const taper = (
    parent: THREE.Object3D,
    points: THREE.Vector3[],
    from: number,
    to: number,
    material: THREE.Material,
  ) => {
    const curve = new T.CatmullRomCurve3(points);
    const segments = 40;
    const sides = 8;
    const geometry = new T.TubeGeometry(curve, segments, 1, sides);
    const position = geometry.getAttribute("position");
    const centre = new T.Vector3();
    const v = new T.Vector3();
    for (let i = 0; i <= segments; i++) {
      curve.getPointAt(i / segments, centre);
      const radius = from + (to - from) * (i / segments);
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j;
        v.fromBufferAttribute(position, k).sub(centre).multiplyScalar(radius).add(centre);
        position.setXYZ(k, v.x, v.y, v.z);
      }
    }
    return add(parent, geometry, material);
  };

  let width = 3;
  let height = 3;
  let pose: (time: number, turn: number, lean: number) => void = () => {};

  if (kind === "wheat") {
    const ear = new T.Group();
    model.add(ear);
    const v = (x: number, y: number, z = 0) => new T.Vector3(x, y, z);

    taper(ear, [v(0.1, -2.25), v(0, -1.3), v(-0.03, -0.3), v(0, 0.55), v(0.02, 1.15)], 0.075, 0.035, metal);

    // One kernel: a plump drop with a pointed tip, base at the origin
    const LENGTH = 0.64;
    const profile = Array.from({ length: 25 }, (_, i) => {
      const u = i / 24;
      const r = 0.17 * Math.sin(Math.PI * u ** 0.82) ** 0.85 * (1 - 0.28 * u);
      return new T.Vector2(Math.max(r, 0.001), u * LENGTH);
    });
    const kernel = keep(new T.LatheGeometry(profile, 28));
    kernel.scale(1, 1, 0.78);

    // angle leans it sideways, pitch towards the viewer; awn is the length of its bristle
    const grain = (at: THREE.Vector3, angle: number, pitch: number, size: number, awn: number) => {
      const group = new T.Group();
      group.position.copy(at);
      group.rotation.set(pitch, 0, -angle);
      group.scale.setScalar(size);
      group.add(new T.Mesh(kernel, glass));
      // The husk's keel runs up the face and carries on as the awn
      const keel = [0.12, 0.35, 0.6, 0.82].map((u) => {
        const r = 0.17 * Math.sin(Math.PI * u ** 0.82) ** 0.85 * (1 - 0.28 * u);
        return v(0, u * LENGTH, r * 0.78 + 0.004);
      });
      taper(group, [...keel, v(0, LENGTH, 0.01)], 0.008, 0.014, metal);
      ear.add(group);
      if (!awn) return;
      group.updateMatrix();
      const tip = v(0, LENGTH * 0.98).applyMatrix4(group.matrix);
      const along = v(0, 1).applyQuaternion(group.quaternion);
      const out = Math.sin(angle);
      taper(
        ear,
        [
          tip,
          tip.clone().addScaledVector(along, awn * 0.35),
          tip.clone().add(v(along.x * awn * 0.5 - out * 0.03, awn * 0.72, along.z * awn * 0.45)),
          tip.clone().add(v(along.x * awn * 0.62 - out * 0.02, awn, along.z * awn * 0.5)),
        ],
        0.016,
        0.003,
        metal,
      );
    };

    // Two rows of kernels, alternating up the stem, the herringbone of an ear of wheat
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      const y = -0.72 + i * 0.165;
      const size = 1 - Math.max(0, i - 6) * 0.045 - (i < 2 ? 0.12 : 0);
      grain(v(side * 0.1, y), side * (0.68 - i * 0.015), 0, size, 0.75 + (i % 3) * 0.08 + i * 0.012);
    }
    // Kernels facing front and back give the ear its thickness
    for (let i = 0; i < 5; i++) {
      const y = -0.4 + i * 0.33;
      grain(v(0, y, 0.09), 0, 0.2, 0.78 - i * 0.04, 0);
      grain(v(0, y + 0.1, -0.09), 0, -0.24, 0.85 - i * 0.04, i % 2 ? 0.6 : 0);
    }
    grain(v(0.015, 1.14), 0.02, 0, 0.82, 0.8);

    // A long blade of leaf, arching away from the stem
    const spine = new T.CatmullRomCurve3([
      v(0.04, -1.75),
      v(-0.32, -1.15, 0.12),
      v(-0.72, -0.72, 0.16),
      v(-1.08, -0.78, 0.05),
    ]);
    const STEPS = 40;
    const positions: number[] = [];
    const index: number[] = [];
    for (let i = 0; i <= STEPS; i++) {
      const u = i / STEPS;
      const p = spine.getPoint(u);
      const t = spine.getTangent(u);
      const across = v(-t.y, t.x, 0).normalize();
      const w = 0.13 * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.08)) ** 0.8;
      for (const [s, depth] of [[-1, 0], [0, -0.045], [1, 0]]) {
        positions.push(p.x + across.x * w * s, p.y + across.y * w * s, p.z + depth);
      }
      if (i === STEPS) continue;
      const a = i * 3;
      for (const k of [0, 1]) index.push(a + k, a + k + 3, a + k + 1, a + k + 1, a + k + 3, a + k + 4);
    }
    const blade = new T.BufferGeometry();
    blade.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    blade.setIndex(index);
    blade.computeVertexNormals();
    const leaf = keep(metal.clone());
    leaf.side = T.DoubleSide;
    leaf.roughness = 0.35;
    leaf.color.set(0x8f74f0);
    add(ear, blade, leaf);
    taper(ear, spine.getPoints(16).map((p) => p.add(v(0, 0, 0.005))), 0.016, 0.004, metal);

    ear.position.set(0.14, -0.12, 0);
    width = 2.5;
    height = 5.1;
    pose = (time, turn, lean) => {
      model.rotation.y = Math.sin(time * 0.35) * 0.38 + turn * 0.3 + lean * 0.3;
      model.rotation.z = -0.08 + Math.sin(time * 0.8) * (0.018 + lean * 0.025);
    };
  }

  if (kind === "wheel") {
    const wheel = new T.Group(); // everything that rolls
    model.add(wheel);

    add(wheel, new T.TorusGeometry(1.4, 0.14, 32, 180), glass);

    // The rim: a flat channel with a lip on each edge, a clear step inside the tyre
    const ring = new T.Shape().absarc(0, 0, 1.25, 0, TAU, false);
    ring.holes.push(new T.Path().absarc(0, 0, 1.17, 0, TAU, true));
    const band = new T.ExtrudeGeometry(ring, { depth: 0.14, bevelEnabled: false, curveSegments: 96 });
    band.translate(0, 0, -0.07);
    add(wheel, band, metal);
    for (const z of [-0.07, 0.07]) {
      add(wheel, new T.TorusGeometry(1.25, 0.014, 8, 160), metal).position.z = z;
    }

    // Hub shell between two flanges, on an axle with nuts
    const along = (geometry: THREE.BufferGeometry, z: number) => {
      geometry.rotateX(Math.PI / 2);
      add(wheel, geometry, metal).position.z = z;
    };
    along(new T.CylinderGeometry(0.085, 0.085, 0.52, 24), 0);
    for (const z of [-0.24, 0.24]) along(new T.CylinderGeometry(0.19, 0.19, 0.04, 40), z);
    along(new T.CylinderGeometry(0.04, 0.04, 1.02, 16), 0);
    for (const z of [-0.42, 0.42]) along(new T.CylinderGeometry(0.09, 0.09, 0.09, 6), z);

    // Spokes leave each flange at a slant and cross one another, as on a real bicycle
    const SPOKES = 32;
    for (let k = 0; k < SPOKES; k++) {
      const side = k % 2 ? 1 : -1;
      const a = (k / SPOKES) * TAU;
      const b = a + (Math.floor(k / 2) % 2 ? 0.78 : -0.78);
      rod(
        wheel,
        new T.Vector3(Math.cos(a) * 0.17, Math.sin(a) * 0.17, side * 0.24),
        new T.Vector3(Math.cos(b) * 1.18, Math.sin(b) * 1.18, side * 0.02),
        0.011,
        metal,
        6,
      );
      // The nipple where a spoke meets the rim
      rod(
        wheel,
        new T.Vector3(Math.cos(b) * 1.1, Math.sin(b) * 1.1, side * 0.025),
        new T.Vector3(Math.cos(b) * 1.18, Math.sin(b) * 1.18, side * 0.02),
        0.022,
        metal,
        6,
      );
    }

    // Sprocket behind the hub
    const TEETH = 18;
    const gear = new T.Shape();
    for (let i = 0; i < TEETH * 4; i++) {
      const a = (i / (TEETH * 4)) * TAU;
      const r = i % 4 < 2 ? 0.42 : 0.35;
      if (i === 0) gear.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else gear.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      gear.holes.push(
        new T.Path().absarc(Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.075, 0, TAU, true),
      );
    }
    const cog = new T.ExtrudeGeometry(gear, { depth: 0.04, bevelEnabled: false });
    add(wheel, cog, metal).position.z = -0.34;

    // Valve stem
    const valve = (r: number) => new T.Vector3(Math.cos(-1.3) * r, Math.sin(-1.3) * r, 0);
    rod(wheel, valve(1.18), valve(1.0), 0.028, metal);
    rod(wheel, valve(1.02), valve(0.95), 0.042, metal);

    width = 3.3;
    height = 3.25;
    pose = (time, turn, lean) => {
      wheel.rotation.z = -(time * 0.22 + turn * 2.4 + lean * 0.9);
      model.rotation.y = 0.5 + Math.sin(time * 0.4) * 0.16 - lean * 0.22;
      model.rotation.x = -0.06;
    };
  }

  if (kind === "ridges") {
    const range = new T.Group();
    model.add(range);
    glass.flatShading = true;
    glass.emissiveIntensity = 0.3;
    glass.envMapIntensity = 0.25;
    glass.roughness = 0.09;
    const snow = keep(
      new T.MeshPhysicalMaterial({
        envMap,
        envMapIntensity: 0.7,
        color: 0xe6dcff,
        roughness: 0.3,
        clearcoat: 1,
        emissive: 0x8d74e8,
        emissiveIntensity: 0.3,
        flatShading: true,
      }),
    );

    // Fixed "random" numbers, so the range looks the same on every visit
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // A faceted peak: sharp ridges running down from the summit, gullies between them
    const peak = (x: number, z: number, h: number, radius: number, turn: number) => {
      const RIDGES = 6;
      const AROUND = RIDGES * 2;
      const LEVELS = 7;
      const apex = new T.Vector3(x, h, z);
      const rings = Array.from({ length: LEVELS }, (_, level) => {
        const t = (level + 1) / LEVELS;
        return Array.from({ length: AROUND }, (_, i) => {
          const ridge = i % 2 === 0;
          const last = level === LEVELS - 1;
          const a = (i / AROUND) * TAU + turn + (random() - 0.5) * 0.22;
          const r = radius * t * (ridge ? 1 : 0.62) * (0.88 + random() * 0.24);
          // Concave flanks: steep under the summit, spreading at the foot
          const drop = ridge ? (1 - t) ** 1.25 : (1 - t) ** 1.7;
          const y = last ? 0 : Math.max(0.02, h * (drop + (random() - 0.5) * 0.07));
          return new T.Vector3(x + Math.cos(a) * r, y, z + Math.sin(a) * r);
        });
      });

      const rock: number[] = [];
      const cap: number[] = [];
      const face = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
        const y = (a.y + b.y + c.y) / 3;
        const line = h * (0.6 + (random() - 0.5) * 0.14);
        const target = y > line ? cap : rock;
        for (const p of [a, b, c]) target.push(p.x, p.y, p.z);
      };
      const floor = new T.Vector3(x, 0, z);
      for (let i = 0; i < AROUND; i++) {
        const j = (i + 1) % AROUND;
        face(apex, rings[0][j], rings[0][i]);
        for (let level = 0; level < LEVELS - 1; level++) {
          const a = rings[level];
          const b = rings[level + 1];
          face(a[i], a[j], b[j]);
          face(a[i], b[j], b[i]);
        }
        face(floor, rings[LEVELS - 1][i], rings[LEVELS - 1][j]);
      }
      for (const [list, material] of [[rock, glass], [cap, snow]] as const) {
        const geometry = new T.BufferGeometry();
        geometry.setAttribute("position", new T.Float32BufferAttribute(list, 3));
        geometry.computeVertexNormals();
        add(range, geometry, material);
      }
    };

    peak(0.05, -0.35, 2.3, 1.45, 1.35);
    peak(-1.15, 0.3, 1.45, 1.0, 1.75);
    peak(1.15, 0.25, 1.7, 1.1, 1.2);

    range.position.y = -0.95;
    width = 4.3;
    height = 2.8;
    pose = (time, turn, lean) => {
      model.rotation.y = Math.sin(time * 0.3) * 0.28 + turn * 0.45 + lean * 0.25;
      model.rotation.x = 0.13;
    };
  }

  return {
    root,
    width,
    height,
    update(time, turn, lean) {
      liquid.uniforms.uTime.value = time;
      backdrop.material.uniforms.uTime.value = time;
      pose(time, turn, lean);
    },
    dispose: () => disposables.forEach((item) => item.dispose()),
  };
}
