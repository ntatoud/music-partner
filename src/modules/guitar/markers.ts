import {
  CapsuleGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
} from "three";
import type { Object3D, Texture } from "three";

import {
  at,
  BOARD,
  boardHalf,
  fingerAt,
  middleOf,
  STRINGS,
} from "#/modules/guitar/geometry.ts";
import { drawTexture } from "#/modules/guitar/materials.ts";
import type { Position } from "#/music/guitar/tuning.ts";

export const PLAY_COLOR = "#1f45ff";

const RIGHT_COLOR = "#0c8a3e";
const LABEL_COLOR = "#7a7a7a";
const TEXTURE = 128;
const SINGLE_SIZE = 0.24;
const SINGLE_SIZE_FROM_AFAR = 0.31;
const CHORD_SIZE = 0.17;
const FRET_LABEL_SIZE = 0.2;

const LAST_FRET_WITH_ROOM = 12;

type Kind = "label" | "muted" | "next" | "open" | "play" | "right";

const write = (context: CanvasRenderingContext2D, text: string) => {
  context.font = "800 80px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, TEXTURE / 2, TEXTURE / 2 + 5);
};

const drawDisc = (
  context: CanvasRenderingContext2D,
  fill: string,
  stroke: string,
  width: number
) => {
  context.beginPath();
  context.arc(TEXTURE / 2, TEXTURE / 2, 54, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
  context.lineWidth = width;
  context.strokeStyle = stroke;
  context.stroke();
  context.fillStyle = "#fff";
};

const DRAW: Record<
  Kind,
  (context: CanvasRenderingContext2D, text: string) => void
> = {
  label: (context, text) => {
    context.fillStyle = LABEL_COLOR;
    write(context, text);
  },
  muted: (context) => {
    drawDisc(context, "#333", "#fff", 5);
    write(context, "×");
  },
  next: (context, text) => {
    context.setLineDash([22, 14]);
    drawDisc(context, "rgb(0 0 0 / 55%)", "#fff", 9);
    write(context, text);
  },
  open: (context) => {
    drawDisc(context, "#fff", PLAY_COLOR, 18);
  },
  play: (context, text) => {
    drawDisc(context, PLAY_COLOR, "#fff", 9);
    write(context, text);
  },
  right: (context) => {
    drawDisc(context, RIGHT_COLOR, "#fff", 9);
    write(context, "✓");
  },
};

const isBarre = (positions: readonly Position[]) =>
  positions.length > 1 && positions.every(({ fret }) => fret > 0);

const isChord = (positions: readonly Position[]) =>
  positions.length > 1 && positions.some(({ finger }) => finger !== undefined);

const hasLabel = (fret: number) =>
  fret <= LAST_FRET_WITH_ROOM || (fret % 2 === 1 && fret > 13);

const createBarre = (positions: readonly Position[]) => {
  const ends = positions
    .map((position) => fingerAt(position))
    .toSorted((left, right) => left.y - right.y);

  const low = ends.at(0) ?? at(0, 0);
  const high = ends.at(-1) ?? low;

  const barre = new Mesh(
    new CapsuleGeometry(CHORD_SIZE * 0.42, high.y - low.y, 6, 16),
    new MeshBasicMaterial({
      color: PLAY_COLOR,
      depthTest: false,
      opacity: 0.6,
      toneMapped: false,
      transparent: true,
    })
  );

  barre.position.copy(low).lerp(high, 0.5);
  barre.renderOrder = 1;

  return barre;
};

const empty = (group: Group) => {
  for (const child of group.children) {
    if (child instanceof Mesh && child.material instanceof MeshBasicMaterial) {
      child.material.dispose();
    }

    if (child instanceof Mesh && child.geometry instanceof CapsuleGeometry) {
      child.geometry.dispose();
    }
  }

  group.clear();
};

/** The fingers and symbols drawn over the neck, always above the strings. */
export const createMarkers = (guitar: Object3D, fromAfar: boolean) => {
  const singleSize = fromAfar ? SINGLE_SIZE_FROM_AFAR : SINGLE_SIZE;
  const plane = new PlaneGeometry(1, 1);
  const textures = new Map<string, Texture>();
  const playing = new Group();
  const coming = new Group();
  const cheering = new Group();

  guitar.add(playing, coming, cheering);

  const textureOf = (kind: Kind, text: string) => {
    const key = `${kind}${text}`;

    const texture =
      textures.get(key) ??
      drawTexture(TEXTURE, (context) => {
        DRAW[kind](context, text);
      });

    textures.set(key, texture);

    return texture;
  };

  const createMarker = (kind: Kind, text: string, size: number) => {
    const marker = new Mesh(
      plane,
      new MeshBasicMaterial({
        depthTest: false,
        map: textureOf(kind, text),
        toneMapped: false,
        transparent: true,
      })
    );

    marker.scale.setScalar(size);
    marker.renderOrder = kind === "next" ? 2 : 3;

    return marker;
  };

  const addAll = (
    group: Group,
    positions: readonly Position[],
    size: number,
    kindOf: (position: Position) => Kind
  ) => {
    for (const position of positions) {
      const marker = createMarker(
        kindOf(position),
        String(position.finger ?? position.fret),
        size
      );

      marker.position.copy(fingerAt(position));
      group.add(marker);
    }
  };

  const addFretLabels = (from: number, to: number) => {
    for (const index of Array.from({ length: to - from + 1 }).keys()) {
      const fret = from + index;

      if (hasLabel(fret)) {
        const label = createMarker("label", String(fret), FRET_LABEL_SIZE);

        label.position.copy(
          at(middleOf(fret), -boardHalf(middleOf(fret)) - 0.13, BOARD)
        );
        guitar.add(label);
      }
    }
  };

  const showPlaying = (positions: readonly Position[]) => {
    empty(playing);

    for (const finger of [1, 2, 3, 4]) {
      const held = positions.filter((position) => position.finger === finger);

      if (isBarre(held)) {
        playing.add(createBarre(held));
      }
    }

    addAll(
      playing,
      positions,
      positions.length > 1 ? CHORD_SIZE : singleSize,
      ({ fret }) => (fret === 0 ? "open" : "play")
    );

    if (positions.length > 1) {
      const muted = STRINGS.filter((string) =>
        positions.every((position) => position.string !== string)
      );

      addAll(
        playing,
        muted.map((string) => ({ fret: 0, string })),
        CHORD_SIZE,
        () => "muted"
      );
    }
  };

  const showComing = (positions: readonly Position[]) => {
    empty(coming);
    addAll(
      coming,
      positions,
      isChord(positions) ? CHORD_SIZE : singleSize,
      () => "next"
    );
  };

  const showRight = (positions: readonly Position[]) => {
    empty(cheering);
    addAll(
      cheering,
      positions,
      positions.length > 1 ? CHORD_SIZE : singleSize,
      () => "right"
    );
  };

  const ageRight = (age: number) => {
    cheering.visible = age < 1;

    for (const child of cheering.children) {
      child.scale.setScalar(singleSize * (1 + age * 0.9));

      if (
        child instanceof Mesh &&
        child.material instanceof MeshBasicMaterial
      ) {
        child.material.opacity = 1 - age ** 2;
      }
    }
  };

  const dispose = () => {
    for (const texture of textures.values()) {
      texture.dispose();
    }
  };

  return {
    addFretLabels,
    ageRight,
    dispose,
    lift: (height: number) => {
      playing.position.z = height * 0.6;
    },
    showComing,
    showPlaying,
    showRight,
  };
};
