"use client";

import { useEffect, useRef } from "react";

const MAX_BLOBS = 30;

interface BlobNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  maxR: number;
  bornAt: number;
  life: number;
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Polynomial smooth-min metaball field — fuses blobs like molten liquid / mercury
const FRAG_SRC = `
precision mediump float;
uniform vec2 uRes;
uniform vec3 uBlobs[${MAX_BLOBS}];
uniform float uSmooth;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float d = 1e5;

  for (int i = 0; i < ${MAX_BLOBS}; i++) {
    vec3 b = uBlobs[i];
    if (b.z > 0.4) {
      float di = length(p - b.xy) - b.z;
      d = smin(d, di, uSmooth);
    }
  }

  // Crisp anti-aliased edge — pure white for mix-blend-mode: difference contrast inversion
  float alpha = 1.0 - smoothstep(-1.2, 1.2, d);
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    // Full-screen quad
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uSmooth = gl.getUniformLocation(program, "uSmooth");
    const uBlobsLoc = gl.getUniformLocation(program, "uBlobs");

    let width = Math.max(1, window.innerWidth);
    let height = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();

    const blobs: BlobNode[] = [];
    const uniformData = new Float32Array(MAX_BLOBS * 3);

    let lastX = -1000;
    let lastY = -1000;
    let curX = -1000;
    let curY = -1000;
    let hasMoved = false;
    let hovering = false;
    let lastSpawnDist = 0;

    const pushBlob = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      maxR: number,
      life: number
    ) => {
      if (blobs.length >= MAX_BLOBS) {
        blobs.shift();
      }
      blobs.push({ x, y, vx, vy, r: maxR * 0.65, maxR, bornAt: performance.now(), life });
    };

    const spawnAlongMotion = (x0: number, y0: number, x1: number, y1: number) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.2) return;

      const speed = Math.min(1, dist / 46);
      const baseHead = hovering ? 51 : 36;
      const steps = Math.min(6, Math.max(1, Math.floor(dist / 20)));

      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const px = x0 + dx * t;
        const py = y0 + dy * t;
        const r = (baseHead + speed * 21) * (0.8 + Math.random() * 0.26);
        // Gentle fluid drift trailing opposite/perpendicular to stroke
        const jitterX = (Math.random() - 0.5) * speed * 1.6;
        const jitterY = (Math.random() - 0.5) * speed * 1.6;
        pushBlob(
          px,
          py,
          dx * 0.045 + jitterX,
          dy * 0.045 + jitterY,
          r,
          0.95 + speed * 0.38
        );
      }

      // Occasional organic splatter droplets flung out on fast flicks
      lastSpawnDist += dist;
      if (dist > 14 && lastSpawnDist > 46) {
        lastSpawnDist = 0;
        const nx = -dy / dist;
        const ny = dx / dist;
        const side = Math.random() > 0.5 ? 1 : -1;
        const off = (24 + Math.random() * 24) * side;
        pushBlob(
          x1 + nx * off,
          y1 + ny * off,
          nx * side * (1.2 + Math.random() * 1.9) + dx * 0.04,
          ny * side * (1.2 + Math.random() * 1.9) + dy * 0.04,
          12 + Math.random() * 13,
          0.95 + Math.random() * 0.35
        );
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const el = e.target as HTMLElement | null;
      hovering = Boolean(
        el?.closest("a, button, input, textarea, [data-pop], article")
      );

      if (!hasMoved) {
        hasMoved = true;
        lastX = x;
        lastY = y;
        curX = x;
        curY = y;
        pushBlob(x, y, 0, 0, hovering ? 45 : 33, 0.92);
        return;
      }

      curX = x;
      curY = y;
      spawnAlongMotion(lastX, lastY, curX, curY);
      lastX = x;
      lastY = y;
    };

    const onPointerLeave = () => {
      hasMoved = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Update blobs: fluid momentum + exact wall-clock evaporation to 0 when idle
      for (let i = blobs.length - 1; i >= 0; i--) {
        const b = blobs[i];
        const age = (now - b.bornAt) / 1000;
        b.x += b.vx * (dt * 60);
        b.y += b.vy * (dt * 60);
        // Soft calming water drag
        b.vx *= Math.pow(0.9, dt * 60);
        b.vy *= Math.pow(0.9, dt * 60);

        const p = age / b.life;
        if (p >= 1) {
          blobs.splice(i, 1);
          continue;
        }

        // Swell out cleanly then calm gradually down to exact 0 like settling water
        if (p < 0.16) {
          b.r = b.maxR * (0.68 + (p / 0.16) * 0.32);
        } else {
          const decay = 1 - (p - 0.16) / 0.84;
          b.r = b.maxR * Math.pow(decay, 1.25);
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (blobs.length === 0) return;

      uniformData.fill(0);
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        uniformData[i * 3] = b.x * dpr;
        uniformData[i * 3 + 1] = b.y * dpr;
        uniformData[i * 3 + 2] = Math.max(0, b.r * dpr);
      }

      gl.uniform1f(uSmooth, (hovering ? 48 : 40) * dpr);
      gl.uniform3fv(uBlobsLoc, uniformData);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] mix-blend-difference"
    />
  );
}
