"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import * as THREE from "three";
import { EVENT } from "@/lib/event-config";

type DjConsole3DProps = {
  className?: string;
};

export default function DjConsole3D({ className = "" }: DjConsole3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let dispose3d: (() => void) | null = null;

    try {
      dispose3d = buildScene(host);
      if (!disposed) {
        fallbackRef.current?.style.setProperty("display", "none");
      } else {
        dispose3d();
      }
    } catch {
      dispose3d?.();
      // keep the SVG placeholder visible when WebGL is unavailable
    }

    return () => {
      disposed = true;
      dispose3d?.();
    };
  }, []);

  return (
    <div ref={hostRef} className={`relative ${className}`}>
      <Image
        ref={fallbackRef}
        src={EVENT.images.heroConsole}
        alt=""
        fill
        sizes="(max-width: 1024px) 92vw, 980px"
        className="object-contain opacity-95"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    </div>
  );
}

function buildScene(host: HTMLElement) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 100);
  camera.position.set(0, 3.9, 10.4);
  camera.lookAt(0, 0.35, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const canvas = renderer.domElement;
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  scene.add(new THREE.HemisphereLight(0x9fb8b2, 0x001a14, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(6, 9, 7);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fd8ff, 1.0);
  rim.position.set(-7, 4, -6);
  scene.add(rim);
  const glowA = new THREE.PointLight(0xb6ff00, 95, 26, 2);
  glowA.position.set(-4.5, 2.6, 3.4);
  scene.add(glowA);
  const glowB = new THREE.PointLight(0xb6ff00, 55, 22, 2);
  glowB.position.set(4.5, 2.2, -2.6);
  scene.add(glowB);

  const body = new THREE.MeshStandardMaterial({ color: 0x14181a, metalness: 0.5, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0e0f, metalness: 0.6, roughness: 0.42 });
  const panelM = new THREE.MeshStandardMaterial({ color: 0x1b2124, metalness: 0.55, roughness: 0.38 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa3a6, metalness: 0.9, roughness: 0.3 });
  const capM = new THREE.MeshStandardMaterial({ color: 0xd8dcda, metalness: 0.3, roughness: 0.5 });
  const acid = new THREE.MeshStandardMaterial({
    color: 0xb6ff00,
    emissive: 0xb6ff00,
    emissiveIntensity: 1.4,
    metalness: 0.2,
    roughness: 0.4,
  });
  const acidDim = new THREE.MeshStandardMaterial({
    color: 0x6f9400,
    emissive: 0xb6ff00,
    emissiveIntensity: 0.5,
    metalness: 0.3,
    roughness: 0.45,
  });
  const ledM = new THREE.MeshStandardMaterial({
    color: 0xb6ff00,
    emissive: 0xb6ff00,
    emissiveIntensity: 1.6,
    metalness: 0.1,
    roughness: 0.5,
  });
  const screenM = new THREE.MeshStandardMaterial({
    color: 0x061410,
    emissive: 0x2fe07a,
    emissiveIntensity: 0.9,
    metalness: 0.1,
    roughness: 0.6,
  });
  const materials = [body, dark, panelM, steel, capM, acid, acidDim, ledM, screenM];

  const rig = new THREE.Group();
  rig.rotation.y = -0.4;
  scene.add(rig);

  const geometries: THREE.BufferGeometry[] = [];
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    rig.add(mesh);
    return mesh;
  };
  const cyl = (
    rt: number,
    rb: number,
    h: number,
    seg: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const geo = new THREE.CylinderGeometry(rt, rb, h, seg);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    rig.add(mesh);
    return mesh;
  };

  // chassis
  box(12, 0.7, 4.2, dark, 0, 0.35, 0);
  box(11.9, 0.16, 4.1, body, 0, 0.74, 0);

  // decks (left + right)
  for (const side of [-3.75, 3.75]) {
    cyl(1.52, 1.52, 0.08, 48, panelM, side, 0.86, 0);
    cyl(1.3, 1.3, 0.1, 48, dark, side, 0.95, 0);
    const ringGeo = new THREE.TorusGeometry(1.4, 0.05, 12, 64);
    geometries.push(ringGeo);
    const ring = new THREE.Mesh(ringGeo, acid);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(side, 1.0, 0);
    rig.add(ring);
    cyl(0.07, 0.07, 0.2, 16, steel, side, 1.05, 0);
  }

  // mixer panel
  box(3, 0.14, 3.6, panelM, 0, 0.88, 0);
  box(1.9, 0.06, 0.75, screenM, 0, 0.98, -1.25);

  // faders
  const faderCaps: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  for (let i = 0; i < 4; i++) {
    const x = -0.75 + i * 0.5;
    box(0.08, 0.05, 1.2, dark, x, 0.96, 0.55);
    const cap = box(0.3, 0.12, 0.16, capM, x, 1.03, 0.55);
    faderCaps.push({ mesh: cap, phase: i * 1.7 });
  }

  // knobs
  for (let i = 0; i < 4; i++) {
    const x = -0.95 + i * 0.63;
    cyl(0.13, 0.13, 0.16, 20, panelM, x, 1.03, -0.45);
    if (i % 2 === 1) cyl(0.09, 0.09, 0.03, 20, acidDim, x, 1.12, -0.45);
  }

  // performance buttons
  for (let i = 0; i < 6; i++) {
    const x = -1.05 + i * 0.42;
    box(0.24, 0.08, 0.2, i === 1 || i === 4 ? acid : dark, x, 0.99, 1.25);
  }

  // front LED strip + rear panel
  box(11.6, 0.06, 0.08, ledM, 0, 0.7, 2.14);
  box(4, 0.5, 0.18, dark, 0, 0.5, -2.14);
  for (const x of [-1.2, 0, 1.2]) {
    const port = cyl(0.15, 0.15, 0.2, 16, steel, x, 0.5, -2.16);
    port.rotation.x = Math.PI / 2;
  }

  // feet
  for (const [x, z] of [
    [-5.3, 1.7],
    [5.3, 1.7],
    [-5.3, -1.7],
    [5.3, -1.7],
  ]) {
    cyl(0.3, 0.34, 0.14, 16, dark, x, -0.05, z);
  }

  // ------------------------------------------------------------- interaction
  let spin = rig.rotation.y;
  let tilt = 0;
  let tiltTarget = 0;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let lastInteraction = performance.now();

  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velocity = 0;
    canvas.style.cursor = "grabbing";
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velocity = dx * 0.006;
    spin += velocity;
    tiltTarget = Math.max(-0.16, Math.min(0.4, tiltTarget + dy * 0.003));
    lastInteraction = performance.now();
  };
  const onUp = (e: PointerEvent) => {
    dragging = false;
    canvas.style.cursor = "grab";
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    lastInteraction = performance.now();
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  // ------------------------------------------------------------- render loop
  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let visible = true;
  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
  });
  io.observe(host);

  let raf = 0;
  const clock = new THREE.Clock();
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (!dragging) {
      spin += velocity;
      velocity *= 0.94;
      if (!reduce && performance.now() - lastInteraction > 1600) spin += dt * 0.16;
    }
    tilt += (tiltTarget - tilt) * 0.08;
    rig.rotation.y = spin;
    rig.rotation.x = tilt;

    if (!reduce) {
      acid.emissiveIntensity = 1.35 + Math.sin(t * 2.2) * 0.45;
      ledM.emissiveIntensity = 1.5 + Math.sin(t * 3.1 + 1.2) * 0.5;
      screenM.emissiveIntensity = 0.85 + Math.sin(t * 1.4) * 0.2;
      glowA.intensity = 95 * (0.88 + Math.sin(t * 3.1) * 0.12);
      for (const f of faderCaps) f.mesh.position.z = 0.55 + Math.sin(t * 0.7 + f.phase) * 0.3;
    }

    renderer.render(scene, camera);
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    renderer.dispose();
    canvas.remove();
  };
}
