"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";

type GlyphStyle = "blocks" | "dots" | "characters";
type ClickEffect = "glitch" | "degauss" | "none";

export interface FaultyTerminalProps {
  tint?: string;
  glyphs?: GlyphStyle;
  scale?: number;
  digitSize?: number;
  timeScale?: number;
  brightness?: number;
  glow?: number;
  persistence?: number;
  mouseStrength?: number;
  mouseGlow?: number;
  curvature?: number;
  vignette?: number;
  clickEffect?: ClickEffect;
  glitchAmount?: number;
  noiseAmp?: number;
  chromaticAberration?: number;
  className?: string;
  style?: CSSProperties;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function parseTint(value: string): [number, number, number] {
  const hex = value.trim().replace(/^#/, "");
  const normalized = hex.length === 3
    ? hex.split("").map((part) => part + part).join("")
    : hex;

  if (/^[\da-f]{6}$/i.test(normalized)) {
    return [
      Number.parseInt(normalized.slice(0, 2), 16),
      Number.parseInt(normalized.slice(2, 4), 16),
      Number.parseInt(normalized.slice(4, 6), 16),
    ];
  }
  return [249, 115, 22];
}

function seededRandom(index: number): number {
  // Deterministic integer hash: calculate once per cell, not on every frame.
  let value = index + 0x6d2b79f5;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

const BLOCK_PATTERNS = [
  0b111101101,
  0b110111011,
  0b111010111,
  0b101111101,
  0b111100111,
  0b110101110,
  0b101110101,
  0b111011100,
];
const CHARACTERS = "01ZXCVNRTY#%+=*<>/\\";
const FRAME_INTERVAL = 1000 / 20; // Decorative background: cap at 20 FPS.

/**
 * Performance-tuned canvas terminal background.
 * Uses a low-resolution canvas, precomputed cell data and batched Path2D draws.
 * No per-glyph canvas shadows or expensive per-frame random calculations.
 */
export default function FaultyTerminal({
  tint = "#f97316",
  glyphs = "blocks",
  scale = 1,
  digitSize = 1.5,
  timeScale = 0.3,
  brightness = 1,
  glow = 0.5,
  persistence = 0.65,
  mouseStrength = 0.2,
  mouseGlow = 0.6,
  curvature = 0,
  vignette = 0.25,
  clickEffect = "glitch",
  glitchAmount = 1,
  noiseAmp = 0.6,
  chromaticAberration = 0,
  className = "",
  style,
}: FaultyTerminalProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false, desynchronized: true });
    if (!host || !canvas || !context) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const [red, green, blue] = parseTint(tint);
    const pointer = { x: -1000, y: -1000, active: false };
    const click = { x: 0, y: 0, startedAt: -10000 };
    const startedAt = performance.now();
    const safeScale = clamp(scale, 0.6, 3.5);
    const safeDigitSize = clamp(digitSize, 0.5, 2.5);
    const safeBrightness = clamp(brightness, 0, 2);
    const safeGlow = clamp(glow, 0, 2);
    const safePersistence = clamp(persistence, 0, 1);
    const safeMouseStrength = clamp(mouseStrength, 0, 2);
    const safeMouseGlow = clamp(mouseGlow, 0, 2);
    const safeVignette = clamp(vignette, 0, 1);
    const safeNoise = clamp(noiseAmp, 0, 2);
    const safeGlitch = clamp(glitchAmount, 0, 4);
    const safeChroma = clamp(chromaticAberration, 0, 8);
    const safeCurvature = clamp(curvature, 0, 1);

    let width = 1;
    let height = 1;
    let columns = 1;
    let rows = 1;
    let cellWidth = 28;
    let cellHeight = 30;
    let renderCells: Array<{ random: number; pattern: number; character: string }> = [];
    let rowWaves: number[] = [];
    let columnWaves: number[] = [];
    let frameId = 0;
    let lastFrame = 0;
    let disposed = false;

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);

      // Deliberately render below native device resolution to reduce GPU/CPU work.
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1) * 0.72;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.imageSmoothingEnabled = false;

      // Fewer, slightly larger glyph cells are much cheaper to animate.
      cellWidth = clamp(18 * safeScale, 18, 34);
      cellHeight = clamp(cellWidth * 0.96 * safeDigitSize, 18, 40);
      columns = Math.ceil(width / cellWidth) + 1;
      rows = Math.ceil(height / cellHeight) + 1;

      renderCells = new Array(columns * rows);
      for (let index = 0; index < renderCells.length; index += 1) {
        const random = seededRandom(index + Math.floor(width) * 13 + Math.floor(height));
        renderCells[index] = {
          random,
          pattern: BLOCK_PATTERNS[Math.floor(random * BLOCK_PATTERNS.length)],
          character: CHARACTERS[Math.floor(random * CHARACTERS.length)],
        };
      }
      rowWaves = new Array(rows).fill(0);
      columnWaves = new Array(columns).fill(0);
      lastFrame = 0;
      context.fillStyle = `rgb(${Math.max(0, red * 0.032)}, ${Math.max(0, green * 0.032)}, ${Math.max(0, blue * 0.032)})`;
      context.fillRect(0, 0, width, height);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => { pointer.active = false; };
    const onClick = (event: MouseEvent) => {
      if (clickEffect === "none") return;
      click.x = event.clientX;
      click.y = event.clientY;
      click.startedAt = performance.now();
    };

    const draw = (now: number) => {
      frameId = 0;
      if (disposed || document.hidden) return;
      if (!reducedMotion && now - lastFrame < FRAME_INTERVAL) {
        frameId = requestAnimationFrame(draw);
        return;
      }
      lastFrame = now;

      const elapsed = ((now - startedAt) / 1000) * timeScale;
      const trailAlpha = reducedMotion ? 1 : 0.12 + (1 - safePersistence) * 0.66;
      const mouseRadius = Math.max(150, Math.min(width, height) * 0.27);
      const mouseRadiusSq = mouseRadius * mouseRadius;
      const clickAge = (now - click.startedAt) / 1000;
      const clickActive = clickAge >= 0 && clickAge < 0.8 && clickEffect !== "none";

      // Fade the previous frame for a restrained phosphor-trail effect.
      context.globalAlpha = 1;
      context.fillStyle = `rgba(8, 6, 5, ${trailAlpha})`;
      context.fillRect(0, 0, width, height);

      // One soft ambient glow instead of costly shadowBlur on thousands of glyphs.
      if (safeGlow > 0.02) {
        const glowGradient = context.createRadialGradient(
          width * 0.58, height * 0.48, 0,
          width * 0.58, height * 0.48, Math.max(width, height) * 0.66,
        );
        glowGradient.addColorStop(0, `rgba(${red}, ${green}, ${blue}, ${Math.min(0.12, safeGlow * 0.035)})`);
        glowGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        context.fillStyle = glowGradient;
        context.fillRect(0, 0, width, height);
      }

      if (pointer.active && safeMouseGlow > 0.02) {
        const mouseGradient = context.createRadialGradient(
          pointer.x, pointer.y, 0,
          pointer.x, pointer.y, mouseRadius,
        );
        mouseGradient.addColorStop(0, `rgba(${red}, ${green}, ${blue}, ${Math.min(0.16, safeMouseGlow * 0.055)})`);
        mouseGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        context.fillStyle = mouseGradient;
        context.fillRect(0, 0, width, height);
      }

      // Precompute one wave per row/column; no trig or random hash per cell.
      for (let row = 0; row < rows; row += 1) {
        rowWaves[row] = Math.sin(row * 0.31 + elapsed * 1.35);
      }
      for (let column = 0; column < columns; column += 1) {
        columnWaves[column] = Math.cos(column * 0.27 - elapsed * 1.1);
      }

      const paths = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const chromaPath = safeChroma > 0.05 ? new Path2D() : null;
      const bins = [0.11, 0.2, 0.31, 0.43, 0.58];
      const basePixel = clamp(cellWidth / 7, 1.7, 3.4);
      const pixelGap = basePixel * 1.05;
      const clickX = click.x;
      const clickY = click.y;
      const pointerX = pointer.x;
      const pointerY = pointer.y;
      const pointerCanAffect = pointer.active && (safeMouseStrength > 0 || safeMouseGlow > 0);

      if (glyphs === "characters") {
        context.font = `${Math.max(9, cellHeight * 0.56)}px monospace`;
        context.textBaseline = "alphabetic";
      }

      for (let row = 0; row < rows; row += 1) {
        const y = row * cellHeight;
        const rowShift = clickActive && clickEffect === "glitch"
          ? Math.sin(row * 0.73 + clickAge * 32) * safeGlitch * 3.2 * (1 - clickAge / 0.8)
          : 0;
        const rowWave = rowWaves[row];

        for (let column = 0; column < columns; column += 1) {
          const cell = renderCells[row * columns + column];
          const x = column * cellWidth + rowShift;
          let energy = 0.31 + rowWave * 0.13 + columnWaves[column] * 0.13
            + (cell.random - 0.5) * (0.22 + safeNoise * 0.22);

          if (pointerCanAffect) {
            const dx = x + cellWidth * 0.5 - pointerX;
            const dy = y + cellHeight * 0.5 - pointerY;
            const distanceSq = dx * dx + dy * dy;
            if (distanceSq < mouseRadiusSq) {
              const heat = 1 - distanceSq / mouseRadiusSq;
              energy += heat * (safeMouseStrength * 0.62 + safeMouseGlow * 0.32);
            }
          }

          if (clickActive && clickEffect === "degauss") {
            const dx = x + cellWidth * 0.5 - clickX;
            const dy = y + cellHeight * 0.5 - clickY;
            const distanceSq = dx * dx + dy * dy;
            const ringRadius = clickAge * 460;
            const ringDiff = Math.abs(Math.sqrt(distanceSq) - ringRadius);
            if (ringDiff < 72) energy += (1 - ringDiff / 72) * (1 - clickAge / 0.8) * 0.65;
          }

          if (energy < 0.34) continue;
          const alpha = clamp((energy - 0.25) * safeBrightness * 1.16, 0.035, 0.65);
          const bin = clamp(Math.floor(alpha * 7.2), 0, 4);
          const startX = x + cellWidth * 0.22;
          const startY = y + cellHeight * 0.2;

          if (glyphs === "characters") {
            context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${bins[bin]})`;
            context.fillText(cell.character, startX, y + cellHeight * 0.76);
          } else if (glyphs === "dots") {
            paths[bin].moveTo(x + cellWidth * 0.5 + basePixel * 1.5, y + cellHeight * 0.5);
            paths[bin].arc(x + cellWidth * 0.5, y + cellHeight * 0.5, basePixel * 1.5, 0, Math.PI * 2);
          } else {
            const pattern = cell.pattern;
            for (let bit = 0; bit < 9; bit += 1) {
              if ((pattern & (1 << (8 - bit))) === 0) continue;
              const px = bit % 3;
              const py = Math.floor(bit / 3);
              paths[bin].rect(startX + px * pixelGap, startY + py * pixelGap, basePixel, basePixel);
            }
          }

          if (chromaPath && cell.random > 0.9 && alpha > 0.22) {
            chromaPath.rect(startX + safeChroma * 0.32, startY, basePixel * 1.2, basePixel * 1.2);
          }
        }
      }

      if (glyphs !== "characters") {
        for (let bin = 0; bin < paths.length; bin += 1) {
          context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${bins[bin]})`;
          context.fill(paths[bin]);
        }
      }
      if (chromaPath) {
        context.fillStyle = "rgba(255, 112, 75, 0.13)";
        context.fill(chromaPath);
      }

      if (safeVignette > 0.01 || safeCurvature > 0.01) {
        const shade = context.createRadialGradient(
          width * 0.5, height * 0.48, Math.min(width, height) * 0.16,
          width * 0.5, height * 0.48, Math.max(width, height) * 0.76,
        );
        shade.addColorStop(0, "rgba(0, 0, 0, 0)");
        shade.addColorStop(1, `rgba(0, 0, 0, ${Math.min(0.85, safeVignette * 0.72 + safeCurvature * 0.035)})`);
        context.fillStyle = shade;
        context.fillRect(0, 0, width, height);
      }

      context.globalAlpha = 1;
      if (!reducedMotion) frameId = requestAnimationFrame(draw);
    };

    const start = () => {
      if (disposed || document.hidden || frameId || reducedMotion) return;
      frameId = requestAnimationFrame(draw);
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        if (frameId) cancelAnimationFrame(frameId);
        frameId = 0;
      } else {
        lastFrame = 0;
        draw(performance.now());
        start();
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) draw(performance.now());
    });
    resizeObserver.observe(host);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibilityChange);

    draw(startedAt);
    start();

    return () => {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [
    tint, glyphs, scale, digitSize, timeScale, brightness, glow, persistence,
    mouseStrength, mouseGlow, curvature, vignette, clickEffect, glitchAmount,
    noiseAmp, chromaticAberration,
  ]);

  return (
    <div
      ref={hostRef}
      className={`faulty-terminal ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="faulty-terminal__canvas" />
    </div>
  );
}
