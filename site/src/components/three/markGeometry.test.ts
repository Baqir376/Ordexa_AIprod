import * as THREE from "three";
import { describe, expect, it } from "vitest";

import { markParts, markShapes } from "./markGeometry";

describe("Ordexa 3D mark", () => {
  it("is built from the logo's four parts: ring, blade and the two strokes of the X", () => {
    expect(markShapes()).toHaveLength(4);
    expect(markParts()).toHaveLength(4);
  });

  it("is centred on the origin so it turns around its middle", () => {
    const box = new THREE.Box3();
    for (const g of markParts()) {
      g.computeBoundingBox();
      box.union(g.boundingBox!);
    }
    const c = box.getCenter(new THREE.Vector3());
    expect(Math.abs(c.x)).toBeLessThan(1e-6);
    expect(Math.abs(c.y)).toBeLessThan(1e-6);
  });

  it("keeps the O cut open along the blade (the ring is not a full ellipse)", () => {
    const ring = markShapes()[0].getPoints();
    // the cut removes the right-hand part of the ring: nothing far to the right of the X's start
    expect(Math.max(...ring.map((p) => p.x))).toBeLessThan(0.6);
  });
});
