// oxlint-disable anti-slop/no-shape-in-symbol-names -- Shape and ShapeGeometry are the names Three.js gives them
import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  Path,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector2,
} from "three";
import type { Material, Object3D, Vector3 } from "three";

import {
  at,
  BOARD,
  BOARD_END,
  boardHalf,
  fretX,
  HOLE,
  HOLE_RADIUS,
  middleOf,
  SCALE,
  STRINGS,
  stringRadius,
  stringY,
} from "#/modules/guitar/geometry.ts";
import type { Materials } from "#/modules/guitar/materials.ts";
import { LAST_FRET } from "#/music/guitar/tuning.ts";
import type { StringNumber } from "#/music/guitar/tuning.ts";

type Point = readonly [number, number];

const DEPTH = 1;

const HALF_BODY: readonly Point[] = [
  [3.62, 0.5],
  [3.74, 1],
  [4.1, 1.36],
  [4.6, 1.44],
  [5.1, 1.29],
  [5.55, 1.2],
  [6, 1.31],
  [6.55, 1.68],
  [7.15, 1.94],
  [7.75, 1.84],
  [8.22, 1.3],
  [8.43, 0.62],
];

const HEAD: readonly Point[] = [
  [0, -0.5],
  [-0.32, -0.64],
  [-1.78, -0.7],
  [-1.9, -0.3],
  [-1.84, 0],
  [-1.9, 0.3],
  [-1.78, 0.7],
  [-0.32, 0.64],
  [0, 0.5],
];

const INLAYS: readonly Point[] = [
  [3, 0],
  [5, 0],
  [7, 0],
  [9, 0],
  [12, -0.3],
  [12, 0.3],
  [15, 0],
];

const mirrored = HALF_BODY.toReversed().map(([x, y]): Point => [x, -y]);

const addTo = (parent: Object3D, geometry: BufferGeometry, look: Material) => {
  const mesh = new Mesh(geometry, look);

  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
};

const addFlat = (
  parent: Object3D,
  geometry: BufferGeometry,
  look: Material
) => {
  const mesh = addTo(parent, geometry, look);

  mesh.castShadow = false;

  return mesh;
};

const addRod = (
  parent: Object3D,
  from: Vector3,
  to: Vector3,
  radius: number,
  look: Material
) => {
  const mesh = addTo(
    parent,
    new CylinderGeometry(radius, radius, from.distanceTo(to), 14),
    look
  );

  mesh.position.copy(from).lerp(to, 0.5);
  mesh.quaternion.setFromUnitVectors(
    at(0, 1),
    to.clone().sub(from).normalize()
  );
};

const extrude = (points: readonly Point[], depth: number, bevel: number) =>
  new ExtrudeGeometry(new Shape(points.map(([x, y]) => new Vector2(x, y))), {
    bevelEnabled: bevel > 0,
    bevelSegments: 3,
    bevelSize: bevel,
    bevelThickness: bevel,
    depth,
  });

const sidesOf = (outline: readonly Vector3[]) => {
  const closed = [...outline, ...outline.slice(0, 1)];
  const geometry = new BufferGeometry();

  geometry.setAttribute(
    "position",
    new Float32BufferAttribute(
      closed.flatMap(({ x, y }) => [x, y, 0, x, y, -DEPTH]),
      3
    )
  );
  geometry.setAttribute(
    "uv",
    new Float32BufferAttribute(
      closed.flatMap((_, index) => [index * 0.07, 0, index * 0.07, 1]),
      2
    )
  );
  geometry.setIndex(
    outline.flatMap((_, index) => {
      const corner = 2 * index;

      return [
        corner,
        corner + 1,
        corner + 2,
        corner + 1,
        corner + 3,
        corner + 2,
      ];
    })
  );
  geometry.computeVertexNormals();

  return geometry;
};

const addBody = (guitar: Group, { ebony, ivory, side, top }: Materials) => {
  const corners: readonly Point[] = [
    [3.6, 0],
    ...HALF_BODY,
    [8.47, 0],
    ...mirrored,
  ];

  const outline = new CatmullRomCurve3(
    corners.map(([x, y]) => at(x, y)),
    true
  )
    .getSpacedPoints(180)
    .slice(0, -1);

  const outlineOf = () =>
    new Shape(outline.map(({ x, y }) => new Vector2(x, y)));

  const front = outlineOf();

  front.holes.push(
    new Path().absarc(HOLE, 0, HOLE_RADIUS, 0, Math.PI * 2, true)
  );
  addTo(guitar, new ShapeGeometry(front, 64), top);
  addTo(guitar, new ShapeGeometry(outlineOf()), side).position.z = -DEPTH;
  addTo(guitar, sidesOf(outline), side);

  for (const z of [0, -DEPTH]) {
    const edge = new CatmullRomCurve3(
      outline.map(({ x, y }) => at(x, y, z)),
      true
    );

    addTo(guitar, new TubeGeometry(edge, 260, 0.035, 8, true), ivory);
  }

  const rings = [
    { from: 0.5, look: ivory, to: 0.53 },
    { from: 0.56, look: ebony, to: 0.64 },
    { from: 0.66, look: ivory, to: 0.68 },
    { from: 0.7, look: ebony, to: 0.72 },
  ];

  for (const { from, look, to } of rings) {
    addFlat(guitar, new RingGeometry(from, to, 80), look).position.set(
      HOLE,
      0,
      0.004
    );
  }
};

const addNeck = (guitar: Group, { ebony, ivory, neck, steel }: Materials) => {
  const length = 3.75;

  const back = addTo(
    guitar,
    new CylinderGeometry(
      boardHalf(length),
      boardHalf(0),
      length,
      40,
      1,
      false,
      Math.PI / 2,
      Math.PI
    ),
    neck
  );

  back.rotation.set(0, 0, -Math.PI / 2);
  back.scale.z = 0.55;
  back.position.x = length / 2;

  addTo(
    guitar,
    extrude(
      [
        [0, -boardHalf(0)],
        [BOARD_END, -boardHalf(BOARD_END)],
        [BOARD_END, boardHalf(BOARD_END)],
        [0, boardHalf(0)],
      ],
      BOARD,
      0
    ),
    ebony
  );

  for (const index of Array.from({ length: LAST_FRET }).keys()) {
    const x = fretX(index + 1);
    const half = boardHalf(x) - 0.01;

    if (x < BOARD_END - 0.02) {
      addRod(guitar, at(x, -half, BOARD), at(x, half, BOARD), 0.018, steel);
    }
  }

  for (const [fret, y] of INLAYS) {
    addFlat(guitar, new CircleGeometry(0.05, 28), ivory).position.set(
      middleOf(fret),
      y,
      BOARD + 0.002
    );
  }
};

const addHead = (guitar: Group, materials: Materials) => {
  const { bronze, ivory, neck, steel } = materials;
  const head = new Group();

  const tune = (string: StringNumber) => {
    const low = string > 3;
    const side = low ? -1 : 1;
    const x = -0.5 - 0.46 * (low ? 6 - string : string - 1);
    const y = side * 0.4;
    const knob = addTo(head, new SphereGeometry(0.13, 28, 18), ivory);

    knob.position.set(x, side * 0.95, -0.05);
    knob.scale.set(1, 0.8, 0.4);
    addRod(head, at(x, y), at(x, y, 0.24), 0.05, steel);
    addRod(head, at(x, y, -0.05), at(x, side * 0.86, -0.05), 0.028, steel);
    addRod(
      head,
      at(0, stringY(string, 0), 0.165),
      at(x, y - side * 0.05, 0.18),
      stringRadius(string),
      low ? bronze : steel
    );
  };

  head.rotation.y = -0.2;
  guitar.add(head);
  addTo(head, extrude(HEAD, 0.17, 0.02), neck).position.z = -0.14;

  for (const string of STRINGS) {
    tune(string);
  }
};

const addBridge = (guitar: Group, materials: Materials) => {
  const { bronze, ebony, ivory, steel } = materials;

  const addBox = (
    [width, height, depth]: readonly [number, number, number],
    x: number,
    look: Material
  ) => {
    addTo(guitar, new BoxGeometry(width, height, depth), look).position.set(
      x,
      0,
      depth / 2
    );
  };

  addBox([0.07, boardHalf(0) * 2, 0.17], -0.035, ivory);
  addBox([0.34, 1.7, 0.12], SCALE + 0.1, ebony);
  addBox([0.05, 1.15, 0.24], SCALE + 0.02, ivory);

  for (const string of STRINGS) {
    const y = stringY(string, SCALE);

    addTo(guitar, new SphereGeometry(0.035, 16, 12), ivory).position.set(
      SCALE + 0.2,
      y,
      0.13
    );
    addRod(
      guitar,
      at(SCALE + 0.02, y, 0.25),
      at(SCALE + 0.2, y, 0.12),
      stringRadius(string),
      string > 3 ? bronze : steel
    );
  }
};

/** The acoustic guitar, without its strings between the nut and the bridge. */
export const createGuitar = (materials: Materials) => {
  const guitar = new Group();

  addBody(guitar, materials);
  addNeck(guitar, materials);
  addHead(guitar, materials);
  addBridge(guitar, materials);

  return guitar;
};
