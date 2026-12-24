import type { Vector3 } from "three";
import {
  ACESFilmicToneMapping,
  BufferGeometry,
  DirectionalLight,
  HemisphereLight,
  Material,
  MathUtils,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Texture,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { at, BOARD, fretX, nutOf, stringY } from "#/modules/guitar/geometry.ts";
import { createMarkers } from "#/modules/guitar/markers.ts";
import { createMaterials } from "#/modules/guitar/materials.ts";
import { createGuitar } from "#/modules/guitar/model.ts";
import { createStrings } from "#/modules/guitar/strings.ts";
import type { Position, StringNumber } from "#/music/guitar/tuning.ts";

const RIGHT_SECONDS = 0.6;
const RING_SECONDS = 1.6;
const LONGEST_FRAME = 0.1;

const SLOW_FRAME = 50;
const SLOW_FRAMES_ALLOWED = 4;
const LOWEST_RESOLUTION = 0.5;
const MANY_FRETS = 9;
const NUT_MARGIN = -0.35;
const SPARE_ON_LEFT = 0.2;

export type View = "guitar" | "neck";

export interface FretRange {
  /** The first fret shown is the one after. 0 shows the nut. */
  readonly from: number;
  readonly to: number;
}

interface Motion {
  lastFrame: number;
  lift: number;
  pressed: ReadonlyMap<StringNumber, Vector3>;
  rightAge: number;
  resolution: number;
  ring: number;
  slowFrames: number;
  view: View;
}

interface Framing {
  readonly direction: Vector3;
  readonly height: number;
  readonly target: Vector3;
  readonly width: number;
}

const framingOf = (
  view: View,
  { from, to }: FretRange,
  aspect: number
): Framing => {
  if (view === "guitar") {
    return {
      direction: at(-0.22, -0.3, 1),
      height: 4.4,
      target: at(3.25, -0.1),
      width: 11,
    };
  }

  const left = from === 0 ? NUT_MARGIN : fretX(from) - 0.05;
  const height = 1.5;
  const needed = fretX(to) + 0.08 - left;
  const width = Math.max(needed, height * aspect);
  const start = left - (width - needed) * SPARE_ON_LEFT;

  return {
    direction: at(-0.1, -0.32, 1),
    height,
    target: at(start + width / 2, -0.06, BOARD),
    width,
  };
};

const drawsOnProcessor = () => {
  const context = document.createElement("canvas").getContext("webgl2");
  const names = context?.getExtension("WEBGL_debug_renderer_info");

  if (!context || !names) {
    return false;
  }

  const name: unknown = context.getParameter(names.UNMASKED_RENDERER_WEBGL);

  context.getExtension("WEBGL_lose_context")?.loseContext();

  return /swiftshader|llvmpipe|software|basic render/iu.test(String(name));
};

const createReflections = (renderer: WebGLRenderer) => {
  const room = new PMREMGenerator(renderer);
  const reflections = room.fromScene(new RoomEnvironment(), 0.03);

  room.dispose();

  return reflections;
};

const pressedStrings = (positions: readonly Position[]) =>
  new Map(
    positions.map(({ fret, string }) => {
      const x = fretX(fret);

      return [
        string,
        fret === 0 ? nutOf(string) : at(x, stringY(string, x), BOARD + 0.03),
      ] as const;
    })
  );

const disposeOf = (scene: Scene) => {
  scene.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    if (object.geometry instanceof BufferGeometry) {
      object.geometry.dispose();
    }

    for (const look of [object.material].flat()) {
      if (look instanceof Material) {
        if ("map" in look && look.map instanceof Texture) {
          look.map.dispose();
        }

        look.dispose();
      }
    }
  });
};

/**
 * Draws the guitar in `container`. It throws where WebGL is missing. It renders
 * only while something moves, to spare the battery.
 */
export const createGuitarScene = (container: HTMLElement, range: FretRange) => {
  const plain = drawsOnProcessor();
  const renderer = new WebGLRenderer({ alpha: true, antialias: !plain });
  const stillness = matchMedia("(prefers-reduced-motion: reduce)");
  const darkness = matchMedia("(prefers-color-scheme: dark)");
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  const materials = createMaterials(plain);
  const guitar = createGuitar(materials);
  const drawStrings = createStrings(guitar, materials);
  const markers = createMarkers(guitar, range.to - range.from > MANY_FRETS);

  const motion: Motion = {
    lastFrame: 0,
    lift: 0,
    pressed: new Map(),
    rightAge: 1,
    resolution: plain ? LOWEST_RESOLUTION : Math.min(devicePixelRatio, 2),
    ring: 0,
    slowFrames: 0,
    view: "neck",
  };

  renderer.setPixelRatio(motion.resolution);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !plain;
  renderer.shadowMap.type = PCFShadowMap;
  // WARNING: only what never moves may cast a shadow, as shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.className = "absolute inset-0 touch-none";
  container.replaceChildren(renderer.domElement);

  const reflections = plain ? undefined : createReflections(renderer);

  scene.environment = reflections?.texture ?? null;
  scene.environmentIntensity = 0.85;

  if (plain) {
    scene.add(new HemisphereLight(0xff_ff_ff, 0x8a_80_78, 2.5));
  }

  const sun = new DirectionalLight(0xff_f1_d8, 2.6);

  sun.position.set(-5, 7, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { bottom: -6, left: -6, right: 9, top: 6 });
  scene.add(sun, guitar);
  markers.showFretLabels(range.from + 1, range.to);

  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minAzimuthAngle = -0.8;
  controls.maxAzimuthAngle = 0.8;
  controls.minPolarAngle = Math.PI / 2 - 0.5;
  controls.maxPolarAngle = Math.PI / 2 + 0.9;

  const keepUp = (frameLength: number) => {
    motion.slowFrames = frameLength > SLOW_FRAME ? motion.slowFrames + 1 : 0;

    if (
      motion.slowFrames >= SLOW_FRAMES_ALLOWED &&
      motion.resolution > LOWEST_RESOLUTION
    ) {
      motion.resolution = Math.max(LOWEST_RESOLUTION, motion.resolution / 2);
      motion.slowFrames = 0;
      renderer.setPixelRatio(motion.resolution);
    }
  };

  const draw = (now: number) => {
    const elapsed = Math.min((now - motion.lastFrame) / 1000, LONGEST_FRAME);
    const still = stillness.matches;

    keepUp(now - motion.lastFrame);
    motion.lastFrame = now;
    motion.lift = still ? 0 : motion.lift * Math.exp(-14 * elapsed);
    motion.ring = still ? 0 : Math.max(0, motion.ring - elapsed / RING_SECONDS);
    motion.rightAge = Math.min(1, motion.rightAge + elapsed / RIGHT_SECONDS);

    markers.lift(motion.lift);
    markers.ageRight(motion.rightAge);
    drawStrings(motion.pressed, motion.ring ** 2 * Math.sin(now * 0.07));

    const turning = controls.update();

    renderer.render(scene, camera);

    if (
      !turning &&
      motion.lift < 0.005 &&
      motion.ring === 0 &&
      motion.rightAge === 1
    ) {
      renderer.setAnimationLoop(null);
    }
  };

  const wake = () => {
    motion.lastFrame = performance.now();
    renderer.setAnimationLoop(draw);
  };

  const frame = () => {
    const { clientHeight, clientWidth } = container;

    if (clientHeight === 0 || clientWidth === 0) {
      return;
    }

    camera.aspect = clientWidth / clientHeight;

    const { direction, height, target, width } = framingOf(
      motion.view,
      range,
      camera.aspect
    );

    camera.updateProjectionMatrix();

    const distance =
      Math.max(height, width / camera.aspect) /
      2 /
      Math.tan(MathUtils.degToRad(camera.fov / 2));

    controls.minDistance = distance * 0.4;
    controls.maxDistance = distance * 1.5;
    controls.target.copy(target);
    camera.position.copy(direction).setLength(distance).add(target);
    wake();
  };

  const resize = () => {
    renderer.setSize(container.clientWidth, container.clientHeight);
    frame();
    draw(performance.now());
  };

  // WARNING: the first frame compiles the shaders and can block for a second: keep it before any sound.
  resize();

  const observer = new ResizeObserver(resize);

  const recolor = () => {
    markers.showFretLabels(range.from + 1, range.to);
    wake();
  };

  observer.observe(container);
  darkness.addEventListener("change", recolor);
  controls.addEventListener("start", wake);
  controls.addEventListener("change", () => {
    renderer.setAnimationLoop(draw);
  });

  return {
    dispose: () => {
      observer.disconnect();
      darkness.removeEventListener("change", recolor);
      renderer.setAnimationLoop(null);
      controls.dispose();
      markers.dispose();
      disposeOf(scene);
      reflections?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
    cheer: (positions: readonly Position[]) => {
      markers.showRight(positions);
      motion.rightAge = 0;
      wake();
    },
    look: (view: View) => {
      motion.view = view;
      frame();
    },
    show: (
      playing: readonly Position[],
      coming: readonly Position[],
      ringing: boolean
    ) => {
      markers.showPlaying(playing);
      markers.showComing(coming);
      motion.pressed = pressedStrings(playing);
      motion.lift = 1;
      motion.ring = ringing ? 1 : 0;
      wake();
    },
  };
};

export type GuitarScene = ReturnType<typeof createGuitarScene>;
