import {
  CanvasTexture,
  DoubleSide,
  MeshPhysicalMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import type { MeshPhysicalMaterialParameters } from "three";

const GRAIN = 512;

export const drawTexture = (
  size: number,
  draw: (context: CanvasRenderingContext2D) => void
) => {
  const canvas = document.createElement("canvas");

  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");

  if (context !== null) {
    draw(context);
  }

  const texture = new CanvasTexture(canvas);

  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;

  return texture;
};

/** The colour that `styles.css` gives a token, for what CSS does not draw. */
export const tokenColor = (token: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(token).trim();

const scatter = (seed: number) => {
  const value = Math.sin((seed + 1) * 12.9898) * 43_758.5453;

  return value - Math.floor(value);
};

const wood = (base: string, vein: string, veins: number, repeat: number) => {
  const texture = drawTexture(GRAIN, (context) => {
    context.fillStyle = base;
    context.fillRect(0, 0, GRAIN, GRAIN);
    context.strokeStyle = vein;

    for (const index of Array.from({ length: veins }).keys()) {
      const y = scatter(index) * GRAIN;
      const sway = 2 + scatter(index + 0.2) * 5;
      const waves = 1 + Math.floor(scatter(index + 0.4) * 2);

      context.globalAlpha = 0.05 + scatter(index + 0.6) * 0.22;
      context.lineWidth = 0.5 + scatter(index + 0.8) * 2;
      context.beginPath();

      for (const step of Array.from({ length: 33 }).keys()) {
        const x = (step / 32) * GRAIN;

        context.lineTo(
          x,
          y + Math.sin((step / 32) * Math.PI * 2 * waves) * sway
        );
      }

      context.stroke();
    }
  });

  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeat, repeat);

  return texture;
};

/** `plain` leaves out what only shows with reflections: metal and varnish. */
export const createMaterials = (plain: boolean) => {
  const material = ({
    clearcoat = 0,
    metalness = 0,
    ...parameters
  }: MeshPhysicalMaterialParameters) =>
    new MeshPhysicalMaterial({
      roughness: 0.4,
      side: DoubleSide,
      ...parameters,
      clearcoat: plain ? 0 : clearcoat,
      metalness: plain ? 0 : metalness,
    });

  return {
    bronze: material({ color: 0xd3_9a_55, metalness: 1, roughness: 0.3 }),
    ebony: material({
      map: wood("#33211a", "#120a07", 120, 0.6),
      roughness: 0.6,
    }),
    ivory: material({ color: 0xf3_ea_d6 }),
    neck: material({
      clearcoat: 0.4,
      map: wood("#8f5128", "#4a230d", 90, 0.5),
    }),
    side: material({
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
      map: wood("#6b3219", "#2a0f06", 120, 0.4),
    }),
    steel: material({ color: 0xe4_e6_ea, metalness: 1, roughness: 0.25 }),
    top: material({
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
      map: wood("#dc9a4e", "#8a4a16", 150, 0.3),
    }),
  };
};

export type Materials = ReturnType<typeof createMaterials>;
