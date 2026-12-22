import { CylinderGeometry, Mesh, MeshBasicMaterial } from "three";
import type { Material, Object3D, Vector3 } from "three";

import {
  mix,
  nutOf,
  saddleOf,
  STRINGS,
  stringRadius,
} from "#/modules/practice/guitar/geometry.ts";
import { PLAY_COLOR } from "#/modules/practice/guitar/markers.ts";
import type { Materials } from "#/modules/practice/guitar/materials.ts";
import type { StringNumber } from "#/music/guitar/tuning.ts";

const SEGMENTS = 40;
const GLOW_RADIUS = 0.024;
const SWING = 0.03;

const createSoftRod = (parent: Object3D, radius: number, look: Material) => {
  const geometry = new CylinderGeometry(radius, radius, 1, 8, SEGMENTS, true)
    .rotateZ(-Math.PI / 2)
    .translate(0.5, 0, 0);

  const mesh = new Mesh(geometry, look);
  const points = geometry.getAttribute("position");

  const rest = Array.from({ length: points.count }, (_, index) => ({
    share: points.getX(index),
    y: points.getY(index),
    z: points.getZ(index),
  }));

  mesh.frustumCulled = false;
  parent.add(mesh);

  const stretch = (from: Vector3, to: Vector3, swing: number) => {
    for (const [index, { share, y, z }] of rest.entries()) {
      points.setXYZ(
        index,
        mix(from.x, to.x, share),
        mix(from.y, to.y, share) + y + swing * Math.sin(Math.PI * share),
        mix(from.z, to.z, share) + z
      );
    }

    points.needsUpdate = true;
  };

  return { mesh, stretch };
};

/** The six strings: the part that sounds takes the colour of the fingers. */
export const createStrings = (
  guitar: Object3D,
  { bronze, steel }: Materials
) => {
  const glow = new MeshBasicMaterial({ color: PLAY_COLOR, toneMapped: false });

  const strings = STRINGS.map((string) => ({
    silent: createSoftRod(
      guitar,
      stringRadius(string),
      string > 3 ? bronze : steel
    ),
    sounding: createSoftRod(guitar, GLOW_RADIUS, glow),
    string,
  }));

  return (pressed: ReadonlyMap<StringNumber, Vector3>, swing: number) => {
    for (const { silent, sounding, string } of strings) {
      const held = pressed.get(string);
      const nut = nutOf(string);
      const saddle = saddleOf(string);

      sounding.mesh.visible = held !== undefined;
      silent.mesh.visible = held === undefined || held.x > 0;
      silent.stretch(nut, held ?? saddle, 0);

      if (held !== undefined) {
        sounding.stretch(held, saddle, swing * SWING);
      }
    }
  };
};
