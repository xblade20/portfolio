"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "./ThemeProvider";

export type HeroMode = "letters" | "keycaps" | "warp";

const DARK_HEX = [0xff3b9a, 0xff7a18, 0xfacc15, 0x4ade80, 0x00f0ff, 0xa855f7, 0xf472b6];
const DARK_CSS = ["#ff3b9a", "#ff7a18", "#facc15", "#4ade80", "#00f0ff", "#c084fc", "#f9a8d4"];

const LIGHT_HEX = [0x101010, 0xff5b49, 0x7c3aed, 0x0284c7, 0x16a34a, 0xc026d3, 0xea580c];
const LIGHT_CSS = ["#101010", "#ff5b49", "#7c3aed", "#0284c7", "#16a34a", "#c026d3", "#ea580c"];

const GLYPHS = [
  "A", "I", "P", "Y", "L", "M", "R", "G", "0", "1", "X", "Z",
  "{", "}", "<", ">", "/", "*", "+", "=", "?", "#", "$", "%",
  "E", "N", "T", "K", "S", "C", "Q", "V", "7", "9", ":", ";",
];

const KEY_LABELS = [
  "AI", "PY", "LM", "RG", "GO", "FN", "//", "{}", "λ", "01",
  "⌘", "⌥", "↵", "↹", "⌘K", ">>", "++", "&&", "=>", "UI",
];

function createGlyphTexture(char: string, color: string): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color;
    ctx.font = '700 76px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(char, size / 2, size / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createKeycapTopTexture(label: string, color: string): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#140b2c";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, size - 16, size - 16);
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = color;
    ctx.font = '700 42px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, size / 2, size / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createCoreGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 59, 154, 0.42)");
    grad.addColorStop(0.32, "rgba(168, 85, 247, 0.25)");
    grad.addColorStop(0.65, "rgba(0, 240, 255, 0.12)");
    grad.addColorStop(1, "rgba(8, 4, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function WarpFieldHero({ mode }: { mode: HeroMode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const isLight = theme === "light";
    const PRISM_HEX = isLight ? LIGHT_HEX : DARK_HEX;
    const PRISM_CSS = isLight ? LIGHT_CSS : DARK_CSS;
    const blendMode = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const bgColor = isLight ? 0xffd800 : 0x080414;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(bgColor, isLight ? 0.00085 : 0.00092);

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);
    const camera = new THREE.PerspectiveCamera(72, width / height, 0.1, 2400);
    camera.position.z = 240;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(bgColor, 0);

    // Core glow sprite shared across all modes
    const coreTex = createCoreGlowTexture();
    const coreMat = new THREE.SpriteMaterial({
      map: coreTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreSprite = new THREE.Sprite(coreMat);
    coreSprite.position.set(110, 0, -900);
    coreSprite.scale.set(760, 760, 1);
    if (!isLight) {
      scene.add(coreSprite);
    }

    const disposables: Array<{ dispose: () => void }> = [coreTex, coreMat];

    type Updater = (dt: number, warpBoost: number) => void;
    let updateScene: Updater = () => {};

    if (mode === "letters") {
      // Letter Storm mode: tumbling colorful monospace AI/code glyphs
      const glyphGeo = new THREE.PlaneGeometry(34, 34);
      disposables.push(glyphGeo);

      const textures = GLYPHS.map((g, idx) => {
        const tex = createGlyphTexture(g, PRISM_CSS[idx % PRISM_CSS.length]);
        disposables.push(tex);
        return tex;
      });
      const materials = textures.map((map) => {
        const mat = new THREE.MeshBasicMaterial({
          map,
          transparent: true,
          opacity: isLight ? 0.72 : 0.86,
          side: THREE.DoubleSide,
          blending: blendMode,
          depthWrite: false,
        });
        disposables.push(mat);
        return mat;
      });

      const items: Array<{
        mesh: THREE.Mesh;
        speed: number;
        rx: number;
        ry: number;
        rz: number;
      }> = [];

      const count = 210;
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(glyphGeo, materials[i % materials.length]);
        const angle = Math.random() * Math.PI * 2;
        const radius = 55 + Math.pow(Math.random(), 0.75) * 560;
        mesh.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          Math.random() * 2000 - 1750
        );
        mesh.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        const s = 0.55 + Math.random() * 1.15;
        mesh.scale.setScalar(s);
        scene.add(mesh);
        items.push({
          mesh,
          speed: 2.2 + Math.random() * 4.4,
          rx: (Math.random() - 0.5) * 0.018,
          ry: (Math.random() - 0.5) * 0.018,
          rz: (Math.random() - 0.5) * 0.014,
        });
      }

      updateScene = (dt, warpBoost) => {
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          it.mesh.position.z += it.speed * warpBoost * dt;
          it.mesh.rotation.x += it.rx * dt;
          it.mesh.rotation.y += it.ry * dt;
          it.mesh.rotation.z += it.rz * dt;
          if (it.mesh.position.z > 290) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 55 + Math.pow(Math.random(), 0.75) * 560;
            it.mesh.position.set(
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              -1750 - Math.random() * 260
            );
          }
        }
      };
    } else if (mode === "keycaps") {
      // Keycap Drift mode: glowing 3D keycaps + neon spark field
      const ambient = new THREE.AmbientLight(0xffffff, 0.7);
      const pLight1 = new THREE.PointLight(0xff3b9a, 2.2, 1400);
      pLight1.position.set(-240, 180, 120);
      const pLight2 = new THREE.PointLight(0x00f0ff, 2.2, 1400);
      pLight2.position.set(240, -160, 80);
      scene.add(ambient, pLight1, pLight2);

      const capGeo = new THREE.BoxGeometry(36, 36, 18);
      disposables.push(capGeo);

      const sideMats = PRISM_HEX.map((hex) => {
        const mat = new THREE.MeshStandardMaterial({
          color: 0x160d30,
          emissive: hex,
          emissiveIntensity: 0.22,
          roughness: 0.35,
          metalness: 0.45,
        });
        disposables.push(mat);
        return mat;
      });

      const topMats = KEY_LABELS.map((label, i) => {
        const tex = createKeycapTopTexture(label, PRISM_CSS[i % PRISM_CSS.length]);
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        disposables.push(tex, mat);
        return mat;
      });

      const caps: Array<{
        mesh: THREE.Mesh;
        speed: number;
        rx: number;
        ry: number;
      }> = [];

      for (let i = 0; i < 68; i++) {
        const sm = sideMats[i % sideMats.length];
        const tm = topMats[i % topMats.length];
        const mesh = new THREE.Mesh(capGeo, [sm, sm, sm, sm, tm, sm]);
        const angle = Math.random() * Math.PI * 2;
        const radius = 85 + Math.random() * 480;
        mesh.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          Math.random() * 1950 - 1700
        );
        mesh.rotation.set(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * 0.6
        );
        mesh.scale.setScalar(0.65 + Math.random() * 0.75);
        scene.add(mesh);
        caps.push({
          mesh,
          speed: 1.9 + Math.random() * 3.1,
          rx: (Math.random() - 0.5) * 0.012,
          ry: (Math.random() - 0.5) * 0.015,
        });
      }

      // Additive neon spark particles
      const sparkCount = 460;
      const sparkPos = new Float32Array(sparkCount * 3);
      const sparkCol = new Float32Array(sparkCount * 3);
      const cTmp = new THREE.Color();
      for (let i = 0; i < sparkCount; i++) {
        sparkPos[i * 3] = (Math.random() - 0.5) * 1400;
        sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 1000;
        sparkPos[i * 3 + 2] = Math.random() * 2000 - 1750;
        cTmp.setHex(PRISM_HEX[i % PRISM_HEX.length]);
        sparkCol[i * 3] = cTmp.r;
        sparkCol[i * 3 + 1] = cTmp.g;
        sparkCol[i * 3 + 2] = cTmp.b;
      }
      const sparkGeo = new THREE.BufferGeometry();
      const sparkPosAttr = new THREE.BufferAttribute(sparkPos, 3);
      sparkGeo.setAttribute("position", sparkPosAttr);
      sparkGeo.setAttribute("color", new THREE.BufferAttribute(sparkCol, 3));
      const sparkMat = new THREE.PointsMaterial({
        size: 4.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      disposables.push(sparkGeo, sparkMat);
      scene.add(new THREE.Points(sparkGeo, sparkMat));

      updateScene = (dt, warpBoost) => {
        for (let i = 0; i < caps.length; i++) {
          const cap = caps[i];
          cap.mesh.position.z += cap.speed * warpBoost * dt;
          cap.mesh.rotation.x += cap.rx * dt;
          cap.mesh.rotation.y += cap.ry * dt;
          if (cap.mesh.position.z > 290) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 85 + Math.random() * 480;
            cap.mesh.position.set(
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              -1720 - Math.random() * 260
            );
          }
        }
        const arr = sparkPosAttr.array as Float32Array;
        for (let i = 0; i < sparkCount; i++) {
          arr[i * 3 + 2] += 3.2 * warpBoost * dt;
          if (arr[i * 3 + 2] > 280) arr[i * 3 + 2] = -1750;
        }
        sparkPosAttr.needsUpdate = true;
      };
    } else {
      // Prism Warp mode: rainbow-neon radial streaks + floating glass tiles
      const streakCount = 460;
      const positions = new Float32Array(streakCount * 6);
      const colors = new Float32Array(streakCount * 6);
      const speeds = new Float32Array(streakCount);
      const lengths = new Float32Array(streakCount);
      const cTmp = new THREE.Color();

      const resetStreak = (i: number, randZ: boolean) => {
        const angle = Math.random() * Math.PI * 2;
        const radius = 58 + Math.pow(Math.random(), 0.72) * 520;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const z = randZ ? Math.random() * 2000 - 1750 : -1750 - Math.random() * 260;
        const len = 42 + Math.random() * 104;
        lengths[i] = len;
        speeds[i] = 2.8 + Math.random() * 5.4;

        const idx = i * 6;
        positions[idx] = x;
        positions[idx + 1] = y;
        positions[idx + 2] = z;
        positions[idx + 3] = x;
        positions[idx + 4] = y;
        positions[idx + 5] = z - len;

        cTmp.setHex(PRISM_HEX[i % PRISM_HEX.length]);
        colors[idx] = cTmp.r;
        colors[idx + 1] = cTmp.g;
        colors[idx + 2] = cTmp.b;
        colors[idx + 3] = cTmp.r * 0.18;
        colors[idx + 4] = cTmp.g * 0.18;
        colors[idx + 5] = cTmp.b * 0.18;
      };
      for (let i = 0; i < streakCount; i++) resetStreak(i, true);

      const streakGeo = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(positions, 3);
      streakGeo.setAttribute("position", posAttr);
      streakGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const streakMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: isLight ? 0.65 : 0.88,
        blending: blendMode,
        depthWrite: false,
      });
      disposables.push(streakGeo, streakMat);
      scene.add(new THREE.LineSegments(streakGeo, streakMat));

      const tileGeo = new THREE.PlaneGeometry(8.5, 22);
      disposables.push(tileGeo);
      const tiles: Array<{ mesh: THREE.Mesh; speed: number; rz: number }> = [];
      for (let i = 0; i < 38; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: PRISM_HEX[i % PRISM_HEX.length],
          transparent: true,
          opacity: isLight ? 0.25 : 0.2 + Math.random() * 0.22,
          side: THREE.DoubleSide,
          blending: blendMode,
          depthWrite: false,
        });
        disposables.push(mat);
        const mesh = new THREE.Mesh(tileGeo, mat);
        const angle = Math.random() * Math.PI * 2;
        const radius = 95 + Math.random() * 390;
        mesh.position.set(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          Math.random() * 1950 - 1700
        );
        mesh.rotation.z = Math.random() * Math.PI;
        scene.add(mesh);
        tiles.push({
          mesh,
          speed: 2.0 + Math.random() * 3.4,
          rz: (Math.random() - 0.5) * 0.01,
        });
      }

      updateScene = (dt, warpBoost) => {
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < streakCount; i++) {
          const idx = i * 6;
          arr[idx + 2] += speeds[i] * warpBoost * dt;
          arr[idx + 5] = arr[idx + 2] - lengths[i] * (0.85 + warpBoost * 0.35);
          if (arr[idx + 2] > 280) resetStreak(i, false);
        }
        posAttr.needsUpdate = true;

        for (let i = 0; i < tiles.length; i++) {
          const t = tiles[i];
          t.mesh.position.z += t.speed * warpBoost * dt;
          t.mesh.rotation.z += t.rz * dt;
          if (t.mesh.position.z > 270) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 95 + Math.random() * 390;
            t.mesh.position.set(
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              -1750 - Math.random() * 250
            );
          }
        }
      };
    }

    // Pointer + scroll reactivity
    let targetCamX = 0;
    let targetCamY = 0;
    let warpBoost = 1;
    let targetWarpBoost = 1;
    let targetFov = 72;
    let inViewport = true;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetCamX = nx * 95;
      targetCamY = -ny * 65;
    };

    const onScroll = () => {
      const h = Math.max(1, container.offsetHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / h));
      targetWarpBoost = 1 + ratio * 3.1;
      targetFov = 72 + ratio * 16;
    };

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewport = entry?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      if (!prefersReduced) rafId = requestAnimationFrame(renderFrame);
      if (!inViewport && !prefersReduced) return;

      const dt = Math.min(2.5, (now - lastTime) / 16.67);
      lastTime = now;

      warpBoost += (targetWarpBoost - warpBoost) * 0.06;
      camera.position.x += (targetCamX - camera.position.x) * 0.045;
      camera.position.y += (targetCamY - camera.position.y) * 0.045;
      camera.fov += (targetFov - camera.fov) * 0.06;
      camera.updateProjectionMatrix();
      camera.lookAt(0, 0, -450);

      updateScene(dt, warpBoost);

      const pulse = 700 + Math.sin(now * 0.0014) * 65;
      coreSprite.scale.set(pulse, pulse, 1);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [mode, theme]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="hero-vignette absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_18%,rgba(8,4,20,0.72)_90%)]" />
      <div className="hero-bottom-fade absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#080414] via-[#080414]/75 to-transparent" />
    </div>
  );
}
