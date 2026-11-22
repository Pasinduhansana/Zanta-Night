import type { CanvasTexture } from "three";

export interface CloudConfig {
  id: number;
  origin: readonly [number, number, number];
  direction: readonly [number, number, number];
  speed: number;
  spread: number;
  color: string;
  delay: number;
  weight: number;
}

export interface ParticleData {
  count: number;
  origins: Float32Array;
  velocities: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  alphas: Float32Array;
  delays: Float32Array;
  lives: Float32Array;
  seeds: Float32Array;
}

export interface PowderSceneOptions {
  count: number;
  reducedMotion: boolean;
  getTime: () => number;
  onError?: () => void;
}

export interface PowderTextures {
  powder: CanvasTexture;
  grain: CanvasTexture;
}
