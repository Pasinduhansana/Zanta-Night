import * as THREE from "three";
import { createParticleData, HOLI_CLOUDS } from "./physics";
import { fragmentShader, vertexShader } from "./shaders";
import { createGrainTexture, createPowderTexture } from "./textures";
import type { PowderTextures } from "./types";

/** Instanced billboard quads driven entirely by the GPU. */
export class PowderParticleSystem {
  readonly mesh: THREE.Mesh;
  readonly material: THREE.ShaderMaterial;

  private readonly geometry: THREE.InstancedBufferGeometry;
  private readonly plane: THREE.PlaneGeometry;
  private readonly textures: PowderTextures;

  constructor(count: number) {
    const data = createParticleData(HOLI_CLOUDS, count);

    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const o = i * 3;
      color.setRGB(data.colors[o], data.colors[o + 1], data.colors[o + 2], THREE.SRGBColorSpace);
      data.colors[o] = color.r;
      data.colors[o + 1] = color.g;
      data.colors[o + 2] = color.b;
    }

    this.textures = {
      powder: createPowderTexture(),
      grain: createGrainTexture(),
    };

    this.plane = new THREE.PlaneGeometry(1, 1);
    this.geometry = new THREE.InstancedBufferGeometry();
    this.geometry.index = this.plane.index;
    this.geometry.setAttribute("position", this.plane.getAttribute("position"));
    this.geometry.setAttribute("uv", this.plane.getAttribute("uv"));
    this.geometry.instanceCount = count;

    const instanced = (array: Float32Array, itemSize: number) =>
      new THREE.InstancedBufferAttribute(array, itemSize);

    this.geometry.setAttribute("aOrigin", instanced(data.origins, 3));
    this.geometry.setAttribute("aVelocity", instanced(data.velocities, 3));
    this.geometry.setAttribute("aColor", instanced(data.colors, 3));
    this.geometry.setAttribute("aSeed", instanced(data.seeds, 4));
    this.geometry.setAttribute("aSize", instanced(data.sizes, 1));
    this.geometry.setAttribute("aAlpha", instanced(data.alphas, 1));
    this.geometry.setAttribute("aDelay", instanced(data.delays, 1));
    this.geometry.setAttribute("aLife", instanced(data.lives, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uGravity: { value: 1.0 },
        uDrag: { value: 1.5 },
        uTurbulence: { value: 0.55 },
        uPowder: { value: this.textures.powder },
        uGrain: { value: this.textures.grain },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }

  setTime(time: number, opacity: number): void {
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uOpacity.value = opacity;
  }

  dispose(): void {
    this.geometry.dispose();
    this.plane.dispose();
    this.material.dispose();
    this.textures.powder.dispose();
    this.textures.grain.dispose();
  }
}
