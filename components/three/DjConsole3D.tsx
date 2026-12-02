"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import Image from "next/image";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EVENT } from "@/lib/event-config";

type ConsoleMotion = { x: number; y: number };

type DjConsole3DProps = {
  className?: string;
  motionRef?: RefObject<ConsoleMotion>;
};

export default function DjConsole3D({ className = "", motionRef }: DjConsole3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let disposed = false;
    let dispose3d: (() => void) | null = null;

    try {
      dispose3d = buildScene(host, motionRef);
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
  }, [motionRef]);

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

/** Fine horizontal brushing used as roughness / bump detail on metal panels. */
function makeBrushedTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#8a8a8a";
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * 256;
    const x = Math.random() * 512;
    const len = 30 + Math.random() * 220;
    const v = 110 + Math.floor(Math.random() * 90);
    ctx.strokeStyle = `rgba(${v},${v},${v},${0.06 + Math.random() * 0.16})`;
    ctx.lineWidth = Math.random() < 0.8 ? 1 : 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.needsUpdate = true;
  return tex;
}

/** Concentric micro-grooves for rubber jog-wheel platters. */
function makeRubberTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3a3a3a";
  ctx.fillRect(0, 0, 256, 256);
  for (let r = 4; r < 128; r += 3) {
    ctx.strokeStyle = r % 2 ? "rgba(20,20,20,.55)" : "rgba(120,120,120,.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 5000; i++) {
    const v = 40 + Math.floor(Math.random() * 80);
    ctx.fillStyle = `rgba(${v},${v},${v},.2)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/** Abstract decoder / waveform display — no text, just instrument graphics. */
function makeScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#101012";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "rgba(120,220,180,.09)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(182,255,0,.85)";
  for (let i = 0; i < 38; i++) {
    const h = 12 + Math.abs(Math.sin(i * 0.7)) * 78 + Math.random() * 18;
    ctx.fillRect(18 + i * 13, 132 - h * 0.5, 7, h);
  }
  ctx.fillStyle = "rgba(120,235,255,.75)";
  for (let i = 0; i < 5; i++) {
    const h = 18 + Math.abs(Math.cos(i * 1.3)) * 52;
    ctx.fillRect(370 + i * 24, 222 - h, 12, h);
  }
  ctx.strokeStyle = "rgba(182,255,0,.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(430, 72, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(430, 72);
  ctx.lineTo(458, 48);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildScene(host: HTMLElement, motionRef?: RefObject<ConsoleMotion>) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const BASE_FOV = 33;
  const VIEW_EXPANSION = 2.6;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.1, 100);
  camera.position.set(0, 2.1, 10.8);
  camera.lookAt(0, 0.45, 0);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.style.position = "absolute";
  canvas.style.left = "0";
  canvas.style.width = "100%";
  canvas.style.touchAction = "pan-y";
  canvas.style.cursor = "grab";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  // studio reflections for the metal and gloss surfaces
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  scene.environment = envRT.texture;
  room.dispose();
  pmrem.dispose();

  // ------------------------------------------------------------------ lighting
  scene.add(new THREE.HemisphereLight(0xa9c0bc, 0x0a0a0b, 0.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 30;
  key.shadow.camera.left = -8;
  key.shadow.camera.right = 8;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -6;
  key.shadow.bias = -0.0005;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xd6e6ff, 0.75);
  fill.position.set(-6, 4, 5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0x9fd8ff, 1.1);
  rim.position.set(0, 5, -8);
  scene.add(rim);
  const green = new THREE.PointLight(0xb6ff00, 26, 18, 2);
  green.position.set(-4.5, 2.2, 3.2);
  scene.add(green);
  const warm = new THREE.PointLight(0xffa64d, 16, 16, 2);
  warm.position.set(4.5, 1.8, -1.5);
  scene.add(warm);

  // ------------------------------------------------------------------ materials
  const brushed = makeBrushedTexture();
  const rubber = makeRubberTexture();
  const screenTex = makeScreenTexture();
  const textures = [brushed, rubber, screenTex];

  const shell = new THREE.MeshPhysicalMaterial({
    color: 0x14181a,
    metalness: 0.6,
    roughness: 0.46,
    roughnessMap: brushed,
    bumpMap: brushed,
    bumpScale: 0.012,
    clearcoat: 0.3,
    clearcoatRoughness: 0.45,
  });
  const deckM = new THREE.MeshPhysicalMaterial({
    color: 0x20262a,
    metalness: 0.78,
    roughness: 0.32,
    roughnessMap: brushed,
    clearcoat: 0.5,
    clearcoatRoughness: 0.26,
  });
  const rubberM = new THREE.MeshStandardMaterial({
    color: 0x121616,
    metalness: 0.05,
    roughness: 0.86,
    roughnessMap: rubber,
    bumpMap: rubber,
    bumpScale: 0.05,
  });
  const steel = new THREE.MeshPhysicalMaterial({
    color: 0xb7c0c3,
    metalness: 0.95,
    roughness: 0.24,
    clearcoat: 0.25,
    clearcoatRoughness: 0.2,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x0b0f10,
    metalness: 0.7,
    roughness: 0.42,
  });
  const capM = new THREE.MeshPhysicalMaterial({
    color: 0xd9dddc,
    metalness: 0.35,
    roughness: 0.42,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
  });
  const led = new THREE.MeshStandardMaterial({
    color: 0x7ba000,
    emissive: 0xb6ff00,
    emissiveIntensity: 0.7,
    metalness: 0.05,
    roughness: 0.38,
  });
  const warmLed = new THREE.MeshStandardMaterial({
    color: 0x9a5a12,
    emissive: 0xff9b32,
    emissiveIntensity: 0.5,
    metalness: 0.05,
    roughness: 0.4,
  });
  const screenM = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissiveMap: screenTex,
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    metalness: 0.1,
    roughness: 0.28,
  });
  const materials: THREE.Material[] = [shell, deckM, rubberM, steel, darkMetal, capM, led, warmLed, screenM];

  // -------------------------------------------------------------------- geometry
  const rig = new THREE.Group();
  scene.add(rig);

  const geometries: THREE.BufferGeometry[] = [];
  const add = (mesh: THREE.Mesh, cast = true, receive = true) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    rig.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geometries.push(geo);
    return add(new THREE.Mesh(geo, mat)).translateX(x).translateY(y).translateZ(z) as THREE.Mesh;
  };
  const cyl = (rt: number, rb: number, h: number, seg: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const geo = new THREE.CylinderGeometry(rt, rb, h, seg);
    geometries.push(geo);
    return add(new THREE.Mesh(geo, mat)).translateX(x).translateY(y).translateZ(z) as THREE.Mesh;
  };

  // chassis + top plate
  box(12, 0.72, 4.2, shell, 0, 0.36, 0);
  box(12.06, 0.07, 4.26, darkMetal, 0, 0.12, 0);
  box(11.96, 0.14, 4.14, deckM, 0, 0.79, 0);

  // two jog decks
  for (const side of [-3.75, 3.75]) {
    cyl(1.55, 1.55, 0.08, 64, deckM, side, 0.88, 0);
    cyl(1.33, 1.33, 0.1, 64, rubberM, side, 0.95, 0);
    cyl(0.98, 0.98, 0.035, 64, steel, side, 1.005, 0);
    const ringGeo = new THREE.TorusGeometry(1.45, 0.055, 12, 72);
    geometries.push(ringGeo);
    const ring = new THREE.Mesh(ringGeo, steel);
    ring.rotation.x = -Math.PI / 2;
    add(ring).position.set(side, 0.97, 0);

    // strobe dots + spindle + deck display
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      cyl(0.025, 0.025, 0.008, 8, capM, side + Math.cos(a) * 1.2, 1.007, Math.sin(a) * 1.2);
    }
    cyl(0.055, 0.055, 0.24, 20, steel, side, 1.06, 0);
    box(0.95, 0.04, 0.44, screenM, side, 1.015, -1.78);
    box(0.34, 0.07, 0.26, led, side - 0.55, 1.0, 1.62);
    box(0.34, 0.07, 0.26, darkMetal, side + 0.55, 1.0, 1.62);

    // tempo fader
    box(0.075, 0.04, 1.0, darkMetal, side + 1.78, 0.97, 0.35);
    box(0.24, 0.1, 0.15, capM, side + 1.78, 1.03, 0.2);
  }

  // mixer section
  box(3.1, 0.16, 3.72, deckM, 0, 0.9, 0);
  box(2.9, 0.02, 3.5, shell, 0, 0.99, 0);
  box(1.45, 0.04, 0.52, screenM, 0, 1.03, -1.36);

  // four channel faders + crossfader
  for (let i = 0; i < 4; i++) {
    const x = -0.78 + i * 0.52;
    box(0.075, 0.04, 1.12, darkMetal, x, 1.02, 0.48);
    box(0.26, 0.11, 0.15, capM, x, 1.08, 0.48 + (i - 1.5) * 0.12);
  }
  box(1.3, 0.04, 0.085, darkMetal, 0, 1.02, 1.48);
  box(0.18, 0.11, 0.16, capM, 0, 1.08, 1.48);

  // EQ / gain knobs with indicator ticks
  for (let i = 0; i < 4; i++) {
    const x = -0.78 + i * 0.52;
    for (const z of [-0.38, -0.88]) {
      cyl(0.13, 0.13, 0.15, 24, capM, x, 1.08, z);
      const tick = box(0.02, 0.012, 0.1, led, x, 1.16, z - 0.04);
      tick.rotation.y = (i * 0.7 + z) * 0.6;
    }
  }

  // VU meter + pads + transport buttons
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const mat = i < 6 ? led : i < 8 ? warmLed : darkMetal;
      box(0.045, 0.02, 0.07, mat, side * 1.28, 1.015, -1.1 + i * 0.16);
    }
  }
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 4; i++) {
      box(0.25, 0.06, 0.2, row === 1 && i % 2 === 0 ? led : darkMetal, -0.78 + i * 0.52, 1.02, 0.95 + row * 0.28);
    }
  }
  for (let i = 0; i < 4; i++) {
    box(0.2, 0.05, 0.14, i === 0 || i === 3 ? warmLed : darkMetal, -0.78 + i * 0.52, 1.015, -1.66);
  }

  // front trim, LED bar, rear panel with ports and vents
  box(11.6, 0.05, 0.06, steel, 0, 0.72, 2.14);
  box(11.1, 0.035, 0.04, led, 0, 0.58, 2.16);
  box(4.2, 0.5, 0.2, shell, 0, 0.48, -2.15);
  for (const x of [-1.35, -0.75, 0.75, 1.35]) {
    const port = cyl(0.14, 0.14, 0.2, 18, steel, x, 0.5, -2.16);
    port.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 6; i++) {
    box(0.42, 0.025, 0.03, darkMetal, -0.2 + i * 0.08, 0.62, -2.26);
  }

  // corner screws + rubber feet
  for (const x of [-5.7, 5.7]) {
    for (const z of [-1.9, 1.9]) {
      cyl(0.07, 0.07, 0.015, 12, steel, x, 0.87, z);
      box(0.09, 0.006, 0.018, darkMetal, x, 0.88, z).rotation.y = x > 0 ? 0.6 : -0.6;
    }
  }
  for (const [x, z] of [
    [-5.3, 1.7],
    [5.3, 1.7],
    [-5.3, -1.7],
    [5.3, -1.7],
  ]) {
    cyl(0.3, 0.34, 0.14, 18, rubberM, x, -0.05, z);
  }

  // contact shadow grounding the console
  const shadowGeo = new THREE.PlaneGeometry(30, 20);
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.3 });
  const ground = new THREE.Mesh(shadowGeo, shadowMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.13;
  ground.receiveShadow = true;
  scene.add(ground);
  geometries.push(shadowGeo);
  materials.push(shadowMat);

  // ------------------------------------------------------------- interaction
  const BASE_Y = 0;
  let spin = BASE_Y;
  let tilt = 0;
  let tiltTarget = 0;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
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
    velocity = clamp(dx * 0.005, -0.03, 0.03);
    spin = clamp(spin + velocity, BASE_Y - 0.4, BASE_Y + 0.4);
    tiltTarget = clamp(tiltTarget + dy * 0.0025, -0.1, 0.35);
  };
  const onUp = (e: PointerEvent) => {
    dragging = false;
    canvas.style.cursor = "grab";
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  // ------------------------------------------------------------- render loop
  const resize = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    const canvasHeight = h * VIEW_EXPANSION;
    const halfFov = Math.tan(THREE.MathUtils.degToRad(BASE_FOV) * 0.5);

    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfFov * VIEW_EXPANSION));
    camera.aspect = w / canvasHeight;
    camera.updateProjectionMatrix();

    canvas.style.top = `${-(canvasHeight - h) / 2}px`;
    canvas.style.height = `${canvasHeight}px`;
    renderer.setSize(w, canvasHeight, false);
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
    clock.getDelta();
    const t = clock.elapsedTime;

    if (!dragging && Math.abs(velocity) > 0.0004) {
      spin = clamp(spin + velocity, BASE_Y - 0.4, BASE_Y + 0.4);
      velocity *= 0.9;
    } else {
      velocity = 0;
    }
    tilt += (tiltTarget - tilt) * 0.08;
    rig.rotation.y = spin + (motionRef?.current?.y ?? 0);
    rig.rotation.x = tilt + (motionRef?.current?.x ?? 0);

    if (!reduce) {
      led.emissiveIntensity = 0.7 + Math.sin(t * 1.7) * 0.1;
      warmLed.emissiveIntensity = 0.5 + Math.sin(t * 2.3) * 0.07;
      screenM.emissiveIntensity = 0.84 + Math.sin(t * 1.1) * 0.05;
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
    textures.forEach((tex) => tex.dispose());
    envRT.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
