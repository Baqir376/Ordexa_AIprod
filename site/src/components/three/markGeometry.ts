import * as THREE from "three";

/*
 * The Ordexa mark as 3D shapes, built from the logo's own SVG geometry (submission/logo/mark-*.svg):
 * an O ring (outer ellipse 114x140, inner 70x104) cut along the blade line (858,0)->(294,848), the thin blade,
 * and the X (two strokes). SVG y grows down, so y is flipped; everything is centred on the ring and scaled to ~2 units.
 */
const C = { x: 600, y: 340 };
const S = 1 / 160;
const P = (x: number, y: number) => new THREE.Vector2((x - C.x) * S, -(y - C.y) * S);

// keep the side of the blade line where the O lives (left of the cut)
const left = (x: number, y: number) => (294 - 858) * (y - 0) - (848 - 0) * (x - 858) > 0;

function ellipseRun(cx: number, cy: number, rx: number, ry: number, n = 240): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  // rotate the list so it starts at the first kept point after a dropped one: one contiguous run
  const keep = pts.map(([x, y]) => left(x, y));
  const start = keep.findIndex((k, i) => k && !keep[(i - 1 + n) % n]);
  const run: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const j = (start + i) % n;
    if (keep[j]) run.push(pts[j]);
  }
  return run;
}

export function markShapes(): THREE.Shape[] {
  // ring: outer arc, then the inner arc backwards, closed along the cut
  const outer = ellipseRun(577, 333, 114, 140);
  const inner = ellipseRun(578, 334, 70, 104).reverse();
  const ring = new THREE.Shape([...outer, ...inner].map(([x, y]) => P(x, y)));

  // blade: the two quadratic curves of the logo path, sampled
  const blade = new THREE.Shape();
  const q = (t: number, a: number[], b: number[], c: number[]) =>
    [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
  const pts: number[][] = [];
  for (let i = 0; i <= 24; i++) pts.push(q(i / 24, [772, 155], [659, 346], [527, 523]));
  for (let i = 0; i <= 24; i++) pts.push(q(i / 24, [527, 523], [640, 332], [772, 155]));
  blade.setFromPoints(pts.map(([x, y]) => P(x, y)));

  const x1 = new THREE.Shape([P(777, 200), P(817, 200), P(636, 473), P(593, 473)]);
  const x2 = new THREE.Shape([P(714.6, 310), P(815, 473), P(768, 473), P(689, 340)]);
  return [ring, blade, x1, x2];
}

const EXTRUDE = { bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 6, curveSegments: 48 };

/** one extruded piece per part (ring, blade, X stroke, X leg), centred together so they can carry their own colours */
export function markParts(depth = 0.32): THREE.ExtrudeGeometry[] {
  const parts = markShapes().map((sh) => new THREE.ExtrudeGeometry(sh, { depth, ...EXTRUDE }));
  const box = new THREE.Box3();
  parts.forEach((g) => {
    g.computeBoundingBox();
    box.union(g.boundingBox!);
  });
  const c = box.getCenter(new THREE.Vector3());
  parts.forEach((g) => {
    g.translate(-c.x, -c.y, -c.z);
    g.computeVertexNormals();
  });
  return parts;
}
