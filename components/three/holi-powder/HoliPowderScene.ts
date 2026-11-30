import * as THREE from "three";
import { PowderParticleSystem } from "./ParticleSystem";
import type { PowderSceneOptions } from "./types";

/**
 * Renders the powder burst on a transparent stage over the intro. Rendering is
 * synchronised to the intro's GSAP timeline through getTime() — no competing
 * animation clock.
 */
export class HoliPowderScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly system: PowderParticleSystem;
  private readonly getTime: () => number;
  private readonly canvas: HTMLCanvasElement;
  private raf = 0;
  private disposed = false;

  constructor(host: HTMLElement, options: PowderSceneOptions) {
    this.getTime = options.getTime;

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2),
    );
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.debug.onShaderError = () => options.onError?.();

    this.canvas = this.renderer.domElement;
    this.canvas.style.position = "absolute";
    this.canvas.style.inset = "0";
    this.canvas.style.width = "100%";
    this.canvas.style.height = "100%";
    this.canvas.setAttribute("aria-hidden", "true");
    host.appendChild(this.canvas);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(0, 0, 10);
    this.camera.lookAt(0, 0, 0);

    this.system = new PowderParticleSystem(options.count);
    this.scene.add(this.system.mesh);

    this.resize();
    window.addEventListener("resize", this.resize);

    const loop = () => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);

      const t = this.getTime();
      const opacity = t < 2.15 ? 1 : Math.max(0, 1 - (t - 2.15) / 0.7);
      this.system.setTime(t, opacity);
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  private resize = (): void => {
    const w = Math.max(1, this.canvas.parentElement?.clientWidth || window.innerWidth);
    const h = Math.max(1, this.canvas.parentElement?.clientHeight || window.innerHeight);
    const aspect = w / h;
    this.camera.aspect = aspect;

    // keep the edge bursts inside the frame on narrow / portrait viewports
    const halfFov = THREE.MathUtils.degToRad(this.camera.fov) * 0.5;
    this.camera.position.z = Math.max(10, 7.6 / (Math.tan(halfFov) * Math.max(0.35, aspect)));
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  };

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    this.system.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}
