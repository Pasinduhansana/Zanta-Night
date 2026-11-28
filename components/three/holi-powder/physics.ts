import type { CloudConfig, ParticleData } from "./types";

/** Eight overlapping bursts — pink / yellow / orange / blue / purple. */
export const HOLI_CLOUDS: readonly CloudConfig[] = [
  { id: 0, origin: [-5.3, -0.9, 0.6], direction: [1, 0.22, 0.08], speed: 2.8, spread: 0.55, color: "#ff2f7e", delay: 0.33, weight: 0.16 },
  { id: 1, origin: [5.1, -0.75, 0.4], direction: [-1, 0.28, 0.05], speed: 3.0, spread: 0.6, color: "#2f7dff", delay: 0.38, weight: 0.15 },
  { id: 2, origin: [-4.8, 1.2, -0.6], direction: [0.95, -0.05, 0.12], speed: 2.4, spread: 0.6, color: "#ffcf3a", delay: 0.55, weight: 0.13 },
  { id: 3, origin: [4.6, 1.05, -0.4], direction: [-0.95, 0.05, 0.1], speed: 2.6, spread: 0.65, color: "#8b46f5", delay: 0.62, weight: 0.13 },
  { id: 4, origin: [-3.9, -2.2, 0.9], direction: [0.65, 0.9, 0.05], speed: 2.6, spread: 0.7, color: "#ff7a1a", delay: 0.78, weight: 0.12 },
  { id: 5, origin: [4.0, -2.0, 0.8], direction: [-0.7, 0.85, 0.05], speed: 2.7, spread: 0.7, color: "#ff2f7e", delay: 0.85, weight: 0.11 },
  { id: 6, origin: [-5.6, 0.45, -1.1], direction: [1, 0.12, 0.12], speed: 2.2, spread: 0.62, color: "#ffcf3a", delay: 1.02, weight: 0.1 },
  { id: 7, origin: [5.5, 0.2, -1.0], direction: [-1, 0.16, 0.1], speed: 2.3, spread: 0.66, color: "#ff7a1a", delay: 1.12, weight: 0.1 },
];

const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/**
 * Deterministic particle seeding. Tiering (fine mist / medium puffs / large
 * soft plumes) is what makes the result read as powder rather than spheres.
 */
export function createParticleData(clouds: readonly CloudConfig[], count: number): ParticleData {
  const rng = mulberry32(0x5eed1234);
  const gauss = () => {
    const u = Math.max(1e-6, rng());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
  };

  const data: ParticleData = {
    count,
    origins: new Float32Array(count * 3),
    velocities: new Float32Array(count * 3),
    colors: new Float32Array(count * 3),
    sizes: new Float32Array(count),
    alphas: new Float32Array(count),
    delays: new Float32Array(count),
    lives: new Float32Array(count),
    seeds: new Float32Array(count * 4),
  };

  const perCloud = clouds.map((c) => Math.floor(count * c.weight));
  let assigned = perCloud.reduce((a, b) => a + b, 0);
  perCloud[perCloud.length - 1] += count - assigned;
  assigned = count;

  let i = 0;
  for (let ci = 0; ci < clouds.length; ci++) {
    const cloud = clouds[ci];
    const [cr, cg, cb] = hexToRgb(cloud.color);

    for (let n = 0; n < perCloud[ci] && i < assigned; n++, i++) {
      const tier = rng();
      let size: number;
      let alpha: number;
      let speedVar: number;
      let life: number;
      let spreadFactor: number;

      if (tier < 0.62) {
        size = 0.045 + rng() * 0.135;
        alpha = 0.28 + rng() * 0.38;
        speedVar = 0.85 + rng() * 0.65;
        life = 1.0 + rng() * 0.8;
        spreadFactor = 1;
      } else if (tier < 0.9) {
        size = 0.2 + rng() * 0.35;
        alpha = 0.14 + rng() * 0.16;
        speedVar = 0.55 + rng() * 0.45;
        life = 1.2 + rng() * 0.8;
        spreadFactor = 0.8;
      } else {
        size = 0.6 + rng() * 0.45;
        alpha = 0.055 + rng() * 0.06;
        speedVar = 0.35 + rng() * 0.35;
        life = 1.4 + rng() * 0.8;
        spreadFactor = 0.5;
      }

      const sp = cloud.spread * spreadFactor;
      const o = i * 3;
      data.origins[o] = cloud.origin[0] + gauss() * sp;
      data.origins[o + 1] = cloud.origin[1] + gauss() * sp * 0.8;
      data.origins[o + 2] = cloud.origin[2] + gauss() * sp * 0.6;

      const v = cloud.speed * speedVar;
      data.velocities[o] = cloud.direction[0] * v + gauss() * 0.8;
      data.velocities[o + 1] = cloud.direction[1] * v + gauss() * 0.7;
      data.velocities[o + 2] = cloud.direction[2] * v + gauss() * 0.5;

      const jitter = (c: number) => Math.max(0, Math.min(1, c + (rng() - 0.5) * 0.12));
      const lift = rng() < 0.12 ? 0.3 + rng() * 0.25 : 0;
      data.colors[o] = jitter(cr) * (1 - lift) + lift;
      data.colors[o + 1] = jitter(cg) * (1 - lift) + lift;
      data.colors[o + 2] = jitter(cb) * (1 - lift) + lift;

      data.sizes[i] = size;
      data.alphas[i] = alpha;
      data.delays[i] = cloud.delay + rng() * 0.3 + (tier >= 0.9 ? 0.06 : 0);
      data.lives[i] = life;

      const s = i * 4;
      data.seeds[s] = rng();
      data.seeds[s + 1] = rng();
      data.seeds[s + 2] = rng();
      data.seeds[s + 3] = rng();
    }
  }

  return data;
}
