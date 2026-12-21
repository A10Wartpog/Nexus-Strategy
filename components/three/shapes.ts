import type * as THREE from "three";

type ThreeNS = typeof THREE;
type Point = [number, number];

// Switch to "knot" to fall back to the torus knot
export const SHAPE: "logo" | "knot" = "logo";

const STROKE = 0.13;

// "NS" ligature as one continuous stroke: the N's last upright is replaced by the S.
// Each row is a cubic Bezier: start, control, control, end.
const LOGO_STROKE: [Point, Point, Point, Point][] = [
  [[-0.92, -1], [-0.92, -0.4], [-0.92, 0.2], [-0.92, 0.72]],
  [[-0.92, 0.72], [-0.92, 1.04], [-0.62, 1.1], [-0.47, 0.84]],
  [[-0.47, 0.84], [-0.3, 0.53], [-0.13, -0.23], [0.04, -0.62]],
  [[0.04, -0.62], [0.14, -0.86], [0.28, -1], [0.5, -1]],
  [[0.5, -1], [0.76, -1], [0.94, -0.82], [0.94, -0.56]],
  [[0.94, -0.56], [0.94, -0.24], [0.7, -0.12], [0.5, 0]],
  [[0.5, 0], [0.3, 0.12], [0.1, 0.24], [0.1, 0.55]],
  [[0.1, 0.55], [0.1, 0.82], [0.28, 1], [0.52, 1]],
  [[0.52, 1], [0.7, 1], [0.84, 0.92], [0.93, 0.76]],
];

export async function createLogoGeometry(T: ThreeNS): Promise<THREE.BufferGeometry> {
  const { mergeGeometries } = await import("three/examples/jsm/utils/BufferGeometryUtils.js");
  const v = ([x, y]: Point) => new T.Vector3(x, y, 0);

  const path = new T.CurvePath<THREE.Vector3>();
  LOGO_STROKE.forEach(([a, b, c, d]) => path.add(new T.CubicBezierCurve3(v(a), v(b), v(c), v(d))));

  const tube = new T.TubeGeometry(path, 400, STROKE, 40);
  // Round off both open ends
  const caps = [path.getPoint(0), path.getPoint(1)].map((p) =>
    new T.SphereGeometry(STROKE, 40, 24).translate(p.x, p.y, p.z),
  );

  const parts = [tube, ...caps];
  const geometry = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  geometry.center();
  return geometry;
}

export function createKnotGeometry(T: ThreeNS): THREE.BufferGeometry {
  return new T.TorusKnotGeometry(1, 0.32, 220, 32);
}

export async function createShape(T: ThreeNS): Promise<THREE.BufferGeometry> {
  return SHAPE === "logo" ? createLogoGeometry(T) : createKnotGeometry(T);
}
