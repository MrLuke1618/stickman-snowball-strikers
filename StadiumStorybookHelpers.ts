// ============================================================================
// HOTFIX 7C: ILLUSTRATED STORYBOOK STADIUM PAINTING HELPERS
// Strict Illustrated Storybook Background Art Rule:
//   - ZERO crude flat triangles, ZERO untextured blocky rectangles, ZERO thick
//     black (`#0f172a` 2px+) cartoon outlines on distant background scenery.
//   - Soft harmonious tonal shading, multi-stop atmospheric gradients, misty
//     horizon veils, layered scalloped snow pines, perspective-slatted bleachers,
//     white picket railings, snow-topped dugout booths, and catenary bunting /
//     string lanterns — zero `shadowBlur` loops, zero per-frame allocations!
// ============================================================================

import {UI_SANS_FONT} from './unifiedUI';

export interface StarSeed {
  x: number;
  yFrac: number;
  r: number;
  phase: number;
  speed: number;
  tint: string;
}

export interface MountainPeakDef {
  xL: number;
  xPeak: number;
  xR: number;
  peakY: number;
  shoulderLFrac: number;
  shoulderLYOff: number;
  shoulderRFrac: number;
  shoulderRYOff: number;
  spurXFrac: number;
}

export interface PineTreeSeed {
  x: number;
  h: number;
  w: number;
  yOff: number;
  tierCount: number;
  shadeMix: number;
}

export interface CrowdDotSeed {
  xFrac: number;
  row: number;
  color: string;
  phase: number;
  hasScarf: boolean;
}

export const STAR_SEEDS: readonly StarSeed[] = Array.from({length: 42}, (_, i) => ({
  x: ((i * 79 + 23) % 516) + 12,
  yFrac: ((i * 53 + 17) % 100) / 100,
  r: i % 5 === 0 ? 1.9 : i % 3 === 0 ? 1.35 : 0.95,
  phase: i * 1.37,
  speed: 2.0 + (i % 4) * 0.5,
  tint: i % 6 === 0 ? '#fef08a' : i % 4 === 0 ? '#bae6fd' : '#ffffff',
}));

export const FAR_ALPINE_PEAKS: readonly MountainPeakDef[] = [
  {xL: -58, xPeak: 42, xR: 158, peakY: 144, shoulderLFrac: 0.42, shoulderLYOff: 38, shoulderRFrac: 0.56, shoulderRYOff: 44, spurXFrac: 0.14},
  {xL: 92, xPeak: 196, xR: 318, peakY: 162, shoulderLFrac: 0.36, shoulderLYOff: 32, shoulderRFrac: 0.58, shoulderRYOff: 40, spurXFrac: 0.18},
  {xL: 248, xPeak: 356, xR: 472, peakY: 152, shoulderLFrac: 0.44, shoulderLYOff: 34, shoulderRFrac: 0.62, shoulderRYOff: 46, spurXFrac: 0.12},
  {xL: 404, xPeak: 506, xR: 610, peakY: 140, shoulderLFrac: 0.38, shoulderLYOff: 36, shoulderRFrac: 0.55, shoulderRYOff: 42, spurXFrac: 0.16},
];

export const MID_ALPINE_PEAKS: readonly MountainPeakDef[] = [
  {xL: -48, xPeak: 78, xR: 214, peakY: 132, shoulderLFrac: 0.38, shoulderLYOff: 46, shoulderRFrac: 0.52, shoulderRYOff: 52, spurXFrac: 0.18},
  {xL: 138, xPeak: 274, xR: 416, peakY: 118, shoulderLFrac: 0.44, shoulderLYOff: 54, shoulderRFrac: 0.58, shoulderRYOff: 48, spurXFrac: 0.22},
  {xL: 342, xPeak: 468, xR: 604, peakY: 138, shoulderLFrac: 0.42, shoulderLYOff: 44, shoulderRFrac: 0.54, shoulderRYOff: 50, spurXFrac: 0.16},
];

export const DISTANT_PINE_SEEDS: readonly PineTreeSeed[] = [
  {x: 18, h: 32, w: 16, yOff: 2, tierCount: 4, shadeMix: 0.2},
  {x: 42, h: 38, w: 19, yOff: 0, tierCount: 4, shadeMix: 0.5},
  {x: 68, h: 28, w: 15, yOff: 4, tierCount: 3, shadeMix: 0.8},
  {x: 118, h: 26, w: 14, yOff: 6, tierCount: 3, shadeMix: 0.3},
  {x: 140, h: 34, w: 17, yOff: 3, tierCount: 4, shadeMix: 0.6},
  {x: 164, h: 29, w: 15, yOff: 5, tierCount: 3, shadeMix: 0.4},
  {x: 204, h: 24, w: 13, yOff: 8, tierCount: 3, shadeMix: 0.2},
  {x: 334, h: 25, w: 14, yOff: 7, tierCount: 3, shadeMix: 0.7},
  {x: 368, h: 32, w: 16, yOff: 4, tierCount: 4, shadeMix: 0.3},
  {x: 392, h: 36, w: 18, yOff: 2, tierCount: 4, shadeMix: 0.6},
  {x: 418, h: 28, w: 15, yOff: 5, tierCount: 3, shadeMix: 0.9},
  {x: 472, h: 34, w: 17, yOff: 2, tierCount: 4, shadeMix: 0.4},
  {x: 504, h: 39, w: 20, yOff: 0, tierCount: 4, shadeMix: 0.7},
];

export const MID_PINE_SEEDS: readonly PineTreeSeed[] = [
  {x: -6, h: 68, w: 34, yOff: 0, tierCount: 5, shadeMix: 0.25},
  {x: 26, h: 80, w: 38, yOff: 3, tierCount: 5, shadeMix: 0.6},
  {x: 58, h: 62, w: 30, yOff: 6, tierCount: 4, shadeMix: 0.85},
  {x: 88, h: 70, w: 34, yOff: 2, tierCount: 5, shadeMix: 0.4},
  {x: 120, h: 52, w: 26, yOff: 8, tierCount: 4, shadeMix: 0.7},
  {x: 152, h: 46, w: 24, yOff: 10, tierCount: 4, shadeMix: 0.3},
  {x: 388, h: 48, w: 24, yOff: 10, tierCount: 4, shadeMix: 0.6},
  {x: 420, h: 56, w: 28, yOff: 7, tierCount: 4, shadeMix: 0.35},
  {x: 452, h: 72, w: 36, yOff: 3, tierCount: 5, shadeMix: 0.75},
  {x: 486, h: 64, w: 32, yOff: 6, tierCount: 4, shadeMix: 0.2},
  {x: 518, h: 78, w: 38, yOff: 2, tierCount: 5, shadeMix: 0.55},
  {x: 546, h: 66, w: 34, yOff: 0, tierCount: 5, shadeMix: 0.8},
];

export const STADIUM_CROWD_SEEDS: readonly CrowdDotSeed[] = (() => {
  const colors = ['#dc2626', '#f59e0b', '#0284c7', '#f8fafc', '#10b981', '#e11d48', '#94a3b8'];
  const out: CrowdDotSeed[] = [];
  for (let row = 0; row < 4; row++) {
    const count = 28;
    for (let c = 0; c < count; c++) {
      const idx = row * count + c;
      out.push({
        xFrac: (c + 0.5) / count,
        row,
        color: colors[(idx * 5 + row * 2) % colors.length],
        phase: idx * 0.71,
        hasScarf: idx % 6 === 0,
      });
    }
  }
  return out;
})();

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function traceRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTop: number,
  rBot = rTop,
): void {
  const rt = Math.max(0, Math.min(rTop, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
  const rb = Math.max(0, Math.min(rBot, Math.abs(w) * 0.5, Math.abs(h) * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rt, y);
  ctx.lineTo(x + w - rt, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rt);
  ctx.lineTo(x + w, y + h - rb);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rb, y + h);
  ctx.lineTo(x + rb, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rb);
  ctx.lineTo(x, y + rt);
  ctx.quadraticCurveTo(x, y, x + rt, y);
  ctx.closePath();
}

export function drawSkyGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  top: string,
  mid: string,
  bottom: string,
): void {
  const safeH = Math.max(12, h);
  const grad = ctx.createLinearGradient(0, 0, 0, safeH);
  grad.addColorStop(0, top);
  grad.addColorStop(0.52, mid);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, safeH);
}

export function drawSoftClouds(
  ctx: CanvasRenderingContext2D,
  w: number,
  time: number,
  par: number,
  lightCol: string,
  shadowCol: string,
  alpha = 0.85,
): void {
  const drift = (time * 3.8) % (w + 220);
  const clusters: Array<[number, number, number]> = [
    [((drift + 40) % (w + 220)) - 110 + par * 0.25, 102, 1.05],
    [((drift + 240) % (w + 220)) - 110 + par * 0.25, 128, 0.85],
    [((drift + 420) % (w + 220)) - 110 + par * 0.25, 94, 0.78],
  ];
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const [cx, cy, sc] of clusters) {
    // Soft underside shadow puff
    ctx.fillStyle = shadowCol;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5 * sc, 36 * sc, 9 * sc, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sunlit soft cloud billows (zero outlines!)
    ctx.fillStyle = lightCol;
    ctx.beginPath();
    ctx.arc(cx - 20 * sc, cy + 2 * sc, Math.max(2, 12 * sc), 0, Math.PI * 2);
    ctx.arc(cx - 4 * sc, cy - 5 * sc, Math.max(2, 16 * sc), 0, Math.PI * 2);
    ctx.arc(cx + 14 * sc, cy - 1 * sc, Math.max(2, 13 * sc), 0, Math.PI * 2);
    ctx.arc(cx + 26 * sc, cy + 4 * sc, Math.max(2, 9 * sc), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawTwinklingStars(
  ctx: CanvasRenderingContext2D,
  maxY: number,
  time: number,
  count: number,
  alphaScale = 0.88,
): void {
  const safeMaxY = Math.max(96, maxY);
  const spanY = Math.max(24, safeMaxY - 78);
  const limit = Math.min(count, STAR_SEEDS.length);
  ctx.save();
  for (let i = 0; i < limit; i++) {
    const s = STAR_SEEDS[i];
    const sy = 78 + s.yFrac * spanY;
    const twinkle = 0.36 + 0.64 * Math.sin(time * s.speed + s.phase);
    ctx.globalAlpha = twinkle * alphaScale;
    ctx.fillStyle = s.tint;
    ctx.beginPath();
    ctx.arc(s.x, sy, Math.max(0.5, s.r), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export interface MistyMountainOptions {
  peaks: readonly MountainPeakDef[];
  baseY: number;
  parX: number;
  litTop: string;
  litBot: string;
  shadowTop: string;
  shadowBot: string;
  ridgeHighlight: string;
  mistColor: string;
  mistHeight?: number;
  yOffset?: number;
}

/**
 * Illustrated Storybook Mountain Range (Hotfix 11A-2 Smooth Bezier Upgrade):
 * Smooth organic curved mountain contours built strictly with bezierCurveTo
 * (ZERO giant sharp triangles and ZERO thick black outlines!), sunlit snow
 * ridges, cool shaded valley slopes, and a translucent atmospheric mist veil.
 */
export function drawMistyMountainRange(
  ctx: CanvasRenderingContext2D,
  w: number,
  opts: MistyMountainOptions,
): void {
  const {
    peaks,
    baseY,
    parX,
    litTop,
    litBot,
    shadowTop,
    shadowBot,
    ridgeHighlight,
    mistColor,
    mistHeight = 44,
    yOffset = 0,
  } = opts;

  ctx.save();
  for (let i = 0; i < peaks.length; i++) {
    const pk = peaks[i];
    const xL = pk.xL - 18 + parX;
    const xP = pk.xPeak + parX;
    const xR = pk.xR + 18 + parX;
    const yP = pk.peakY + yOffset;
    const h = Math.max(24, baseY - yP);

    const shLX = xL + (xP - xL) * pk.shoulderLFrac;
    const shLY = yP + pk.shoulderLYOff;
    const shRX = xP + (xR - xP) * pk.shoulderRFrac;
    const shRY = yP + pk.shoulderRYOff;
    const midSpineX = xP + (xR - xP) * pk.spurXFrac;
    const midSpineY = yP + h * 0.48;
    const lowSpineX = xP + (xR - xP) * (pk.spurXFrac + 0.1);

    const traceOrganicRidge = () => {
      ctx.beginPath();
      ctx.moveTo(xL, baseY + 10);
      ctx.bezierCurveTo(
        xL + (shLX - xL) * 0.45,
        baseY - h * 0.3,
        shLX - (shLX - xL) * 0.25,
        shLY + 12,
        shLX,
        shLY,
      );
      ctx.bezierCurveTo(
        shLX + (xP - shLX) * 0.42,
        shLY - 10,
        xP - (xP - shLX) * 0.28,
        yP + 4,
        xP,
        yP,
      );
      ctx.bezierCurveTo(
        xP + (shRX - xP) * 0.28,
        yP + 4,
        shRX - (shRX - xP) * 0.36,
        shRY - 10,
        shRX,
        shRY,
      );
      ctx.bezierCurveTo(
        shRX + (xR - shRX) * 0.35,
        shRY + 12,
        xR - (xR - shRX) * 0.38,
        baseY - h * 0.26,
        xR,
        baseY + 10,
      );
      ctx.closePath();
    };

    // 1. Full smooth curved mountain contour filled with cool shaded valley gradient
    const shGrad = ctx.createLinearGradient(xP, yP, xP, baseY);
    shGrad.addColorStop(0, shadowTop);
    shGrad.addColorStop(1, shadowBot);
    ctx.fillStyle = shGrad;
    traceOrganicRidge();
    ctx.fill();

    // 2. Sunlit snow-draped slope clipped smoothly inside the organic curved ridge
    ctx.save();
    traceOrganicRidge();
    ctx.clip();

    const litGrad = ctx.createLinearGradient(xL, yP, midSpineX, baseY);
    litGrad.addColorStop(0, litTop);
    litGrad.addColorStop(1, litBot);
    ctx.fillStyle = litGrad;
    ctx.beginPath();
    ctx.moveTo(xL - 8, baseY + 12);
    ctx.lineTo(xL - 8, yP - 8);
    ctx.lineTo(xP, yP - 4);
    ctx.bezierCurveTo(
      xP - (xP - shLX) * 0.06,
      yP + h * 0.26,
      midSpineX + 6,
      midSpineY,
      lowSpineX,
      baseY + 12,
    );
    ctx.closePath();
    ctx.fill();

    // 3. Soft rounded snow spur catching light on right ridge shoulder
    ctx.fillStyle = litBot;
    ctx.globalAlpha = 0.44;
    ctx.beginPath();
    ctx.moveTo(xP + (shRX - xP) * 0.26, yP + (shRY - yP) * 0.36);
    ctx.quadraticCurveTo(shRX, shRY, shRX - (shRX - xP) * 0.14, baseY + 12);
    ctx.lineTo(lowSpineX, baseY + 12);
    ctx.quadraticCurveTo(midSpineX, midSpineY, xP + (shRX - xP) * 0.26, yP + (shRY - yP) * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    // 4. Soft sunlit crest highlight along curved ridgeline (NO heavy dark outline!)
    ctx.strokeStyle = ridgeHighlight;
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xL, baseY);
    ctx.bezierCurveTo(
      xL + (shLX - xL) * 0.45,
      baseY - h * 0.3,
      shLX - (shLX - xL) * 0.25,
      shLY + 12,
      shLX,
      shLY,
    );
    ctx.bezierCurveTo(
      shLX + (xP - shLX) * 0.42,
      shLY - 10,
      xP - (xP - shLX) * 0.28,
      yP + 4,
      xP,
      yP,
    );
    ctx.bezierCurveTo(
      xP + (shRX - xP) * 0.28,
      yP + 4,
      shRX - (shRX - xP) * 0.36,
      shRY - 10,
      shRX,
      shRY,
    );
    ctx.bezierCurveTo(
      shRX + (xR - shRX) * 0.35,
      shRY + 12,
      xR - (xR - shRX) * 0.38,
      baseY - h * 0.26,
      xR,
      baseY,
    );
    ctx.stroke();
  }

  // 5. Translucent atmospheric mist gradient veil separating peaks from midground (overdrawn past edges!)
  const mistTop = baseY - mistHeight;
  const mistGrad = ctx.createLinearGradient(0, mistTop, 0, baseY + 14);
  mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  mistGrad.addColorStop(0.75, mistColor);
  mistGrad.addColorStop(1, mistColor);
  ctx.fillStyle = mistGrad;
  ctx.fillRect(-80, mistTop, w + 160, mistHeight + 16);
  ctx.restore();
}

/**
 * Gently curving rolling snowdrift separating mountain foothills, pine banks, and bleachers.
 */
export function drawRollingSnowdrift(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  bottomY: number,
  parX: number,
  amp: number,
  topCol: string,
  botCol: string,
  crestHighlight: string,
): void {
  const safeH = Math.max(12, bottomY - (baseY - amp));
  const grad = ctx.createLinearGradient(0, baseY - amp, 0, baseY - amp + safeH);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, botCol);

  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-80, bottomY);
  ctx.lineTo(-80, baseY);
  ctx.bezierCurveTo(
    w * 0.22 + parX * 0.35,
    baseY - amp,
    w * 0.42 + parX * 0.35,
    baseY + amp * 0.45,
    w * 0.62 + parX * 0.35,
    baseY - amp * 0.62,
  );
  ctx.bezierCurveTo(
    w * 0.8 + parX * 0.35,
    baseY - amp * 1.1,
    w * 0.96 + parX * 0.35,
    baseY - amp * 0.25,
    w + 80,
    baseY - amp * 0.4,
  );
  ctx.lineTo(w + 80, bottomY);
  ctx.closePath();
  ctx.fill();

  // Soft sunlit snow crest rim
  ctx.strokeStyle = crestHighlight;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-80, baseY);
  ctx.bezierCurveTo(
    w * 0.22 + parX * 0.35,
    baseY - amp,
    w * 0.42 + parX * 0.35,
    baseY + amp * 0.45,
    w * 0.62 + parX * 0.35,
    baseY - amp * 0.62,
  );
  ctx.bezierCurveTo(
    w * 0.8 + parX * 0.35,
    baseY - amp * 1.1,
    w * 0.96 + parX * 0.35,
    baseY - amp * 0.25,
    w + 80,
    baseY - amp * 0.4,
  );
  ctx.stroke();
  ctx.restore();
}

export interface PinePalette {
  foliageDark: string;
  foliageMid: string;
  foliageLight: string;
  snowLit: string;
  snowShadow: string;
  trunk: string;
  alpha?: number;
}

/**
 * Illustrated Storybook Multi-Tier Snow-Covered Pine Cluster:
 * Layered scalloped/curved evergreen boughs with snow-draped caps and cool
 * shadow undercuts — ZERO plain flat triangles and ZERO harsh black outlines!
 */
export function drawStorybookPineCluster(
  ctx: CanvasRenderingContext2D,
  trees: readonly PineTreeSeed[],
  baseY: number,
  parX: number,
  pal: PinePalette,
): void {
  ctx.save();
  if (pal.alpha !== undefined) ctx.globalAlpha = pal.alpha;

  for (let i = 0; i < trees.length; i++) {
    const tr = trees[i];
    const cx = tr.x + parX;
    const by = baseY + tr.yOff;
    const h = tr.h;
    const w = tr.w;
    const tiers = tr.tierCount;

    // Subtle shaded evergreen trunk peeking below bottom bough
    ctx.fillStyle = pal.trunk;
    ctx.fillRect(cx - w * 0.08, by - h * 0.14, w * 0.16, h * 0.16);

    const bodyCol =
      tr.shadeMix < 0.35
        ? pal.foliageDark
        : tr.shadeMix < 0.7
          ? pal.foliageMid
          : pal.foliageLight;

    for (let t = 0; t < tiers; t++) {
      const frac = t / Math.max(1, tiers - 1);
      const tBotY = by - h * (0.09 + frac * 0.62);
      const tH = h * (0.36 - frac * 0.12);
      const tTopY = tBotY - tH;
      const halfW = w * 0.54 * (1 - frac * 0.56);

      // Scalloped drooping evergreen bough silhouette
      ctx.fillStyle = bodyCol;
      ctx.beginPath();
      ctx.moveTo(cx, tTopY);
      ctx.quadraticCurveTo(cx + halfW * 0.55, tTopY + tH * 0.55, cx + halfW, tBotY);
      ctx.quadraticCurveTo(cx + halfW * 0.52, tBotY + tH * 0.14, cx + halfW * 0.22, tBotY - tH * 0.04);
      ctx.quadraticCurveTo(cx, tBotY + tH * 0.14, cx - halfW * 0.22, tBotY - tH * 0.04);
      ctx.quadraticCurveTo(cx - halfW * 0.52, tBotY + tH * 0.14, cx - halfW, tBotY);
      ctx.quadraticCurveTo(cx - halfW * 0.55, tTopY + tH * 0.55, cx, tTopY);
      ctx.closePath();
      ctx.fill();

      // Deeper shaded right half of evergreen bough for natural volume
      ctx.fillStyle = pal.foliageDark;
      ctx.globalAlpha = (pal.alpha ?? 1) * 0.42;
      ctx.beginPath();
      ctx.moveTo(cx, tTopY);
      ctx.quadraticCurveTo(cx + halfW * 0.55, tTopY + tH * 0.55, cx + halfW, tBotY);
      ctx.quadraticCurveTo(cx + halfW * 0.52, tBotY + tH * 0.14, cx + halfW * 0.22, tBotY - tH * 0.04);
      ctx.lineTo(cx, tBotY + tH * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = pal.alpha ?? 1;

      // Snow-draped bough cap with cool shadow underside (soft painted curves)
      const snowBotY = tTopY + tH * 0.58;
      const snowHW = halfW * 0.72;
      ctx.fillStyle = pal.snowShadow;
      ctx.beginPath();
      ctx.moveTo(cx, tTopY - 0.5);
      ctx.quadraticCurveTo(cx + snowHW * 0.56, tTopY + tH * 0.28, cx + snowHW, snowBotY + 1.5);
      ctx.quadraticCurveTo(cx + snowHW * 0.42, snowBotY + 4.5, cx, snowBotY + 1.5);
      ctx.quadraticCurveTo(cx - snowHW * 0.42, snowBotY + 4.5, cx - snowHW, snowBotY + 1.5);
      ctx.quadraticCurveTo(cx - snowHW * 0.56, tTopY + tH * 0.28, cx, tTopY - 0.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pal.snowLit;
      ctx.beginPath();
      ctx.moveTo(cx, tTopY - 0.8);
      ctx.quadraticCurveTo(cx + snowHW * 0.48, tTopY + tH * 0.22, cx + snowHW * 0.92, snowBotY);
      ctx.quadraticCurveTo(cx + snowHW * 0.35, snowBotY + 2.2, cx, snowBotY - 0.6);
      ctx.quadraticCurveTo(cx - snowHW * 0.42, snowBotY + 2.6, cx - snowHW * 0.96, snowBotY + 0.5);
      ctx.quadraticCurveTo(cx - snowHW * 0.52, tTopY + tH * 0.22, cx, tTopY - 0.8);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export interface StorybookBleachersOptions {
  x: number;
  yBot: number;
  w: number;
  h: number;
  rows?: number;
  plankLit: string;
  plankDark: string;
  riserCol: string;
  railCol: string;
  snowEdge: string;
  showSpectators?: boolean;
  time?: number;
  hasRoof?: boolean;
  roofCol?: string;
}

/**
 * Perspective-Slatted Multi-Tier Wooden or Arena Bleachers:
 * Slatted bench tiers, snow-dusted rims, subtle railings, optional snow-laden
 * canopy roof, and gently bobbing spectator scarf accents — ZERO harsh black outlines!
 */
export function drawStorybookBleachers(
  ctx: CanvasRenderingContext2D,
  opts: StorybookBleachersOptions,
): void {
  const {
    x,
    yBot,
    w,
    h,
    rows = 4,
    plankLit,
    plankDark,
    riserCol,
    railCol,
    snowEdge,
    showSpectators = true,
    time = 0,
    hasRoof = false,
    roofCol = '#475569',
  } = opts;
  const topY = yBot - h;
  const inset = Math.min(10, w * 0.05);

  ctx.save();
  // Soft grounded shadow under bleacher base
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(x - 2, yBot - 2, w + 4, 5);

  // Back frame trapezoid (perspective taper toward top tier)
  ctx.fillStyle = riserCol;
  ctx.beginPath();
  ctx.moveTo(x, yBot);
  ctx.lineTo(x + inset, topY);
  ctx.lineTo(x + w - inset, topY);
  ctx.lineTo(x + w, yBot);
  ctx.closePath();
  ctx.fill();

  // Perspective-slatted multi-tier benches + seated spectator dots
  const rowStep = h / rows;
  for (let r = 0; r < rows; r++) {
    const frac = r / Math.max(1, rows);
    const ry = topY + r * rowStep;
    const rowInset = inset * (1 - frac);
    const rx = x + rowInset;
    const rw = w - rowInset * 2;
    const plankH = Math.max(3.5, rowStep * 0.44);

    // Subtle seated spectators behind bench plank
    if (showSpectators) {
      const fanCount = Math.max(5, Math.floor(rw / 15));
      for (let f = 0; f < fanCount; f++) {
        const seed = STADIUM_CROWD_SEEDS[(r * 19 + f * 3) % STADIUM_CROWD_SEEDS.length];
        if ((f + r) % 4 === 2) continue; // natural winter seating gaps
        const fx = rx + 9 + (f / Math.max(1, fanCount - 1)) * (rw - 18);
        const bob = Math.sin(time * 3.1 + seed.phase) * 0.9;
        // Coat torso
        ctx.fillStyle = seed.color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(fx, ry + 1 + bob, 3.0, Math.PI, 0);
        ctx.fill();
        // Winter beanie head
        ctx.fillStyle = f % 2 === 0 ? '#f8fafc' : '#fde68a';
        ctx.beginPath();
        ctx.arc(fx, ry - 2.6 + bob, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Bench riser shadow strip
    ctx.fillStyle = riserCol;
    ctx.fillRect(rx, ry + plankH, rw, Math.max(1.5, rowStep - plankH));

    // Sunlit bench slat plank
    const pGrad = ctx.createLinearGradient(rx, ry, rx, ry + plankH);
    pGrad.addColorStop(0, plankLit);
    pGrad.addColorStop(1, plankDark);
    ctx.fillStyle = pGrad;
    ctx.fillRect(rx, ry, rw, plankH);

    // Delicate snow-dusted bench rim highlight
    ctx.fillStyle = snowEdge;
    ctx.fillRect(rx, ry, rw, 1.6);
  }

  // Side stair/aisle guard rails & top handrail
  ctx.strokeStyle = railCol;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + inset, topY - 4);
  ctx.lineTo(x + w - inset, topY - 4);
  ctx.moveTo(x + inset, topY - 4);
  ctx.lineTo(x, yBot);
  ctx.moveTo(x + w - inset, topY - 4);
  ctx.lineTo(x + w, yBot);
  ctx.stroke();

  // Vertical railing stanchions across top rail
  ctx.lineWidth = 1.2;
  const posts = Math.max(4, Math.floor((w - inset * 2) / 22));
  for (let p = 0; p <= posts; p++) {
    const px = x + inset + (p / posts) * (w - inset * 2);
    ctx.beginPath();
    ctx.moveTo(px, topY - 4);
    ctx.lineTo(px, topY + 2);
    ctx.stroke();
  }

  // Optional snow-dusted timber roof canopy over bleachers
  if (hasRoof) {
    const roofY = topY - 18;
    ctx.strokeStyle = plankDark;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x + inset + 6, topY);
    ctx.lineTo(x + inset + 6, roofY + 4);
    ctx.moveTo(x + w - inset - 6, topY);
    ctx.lineTo(x + w - inset - 6, roofY + 4);
    ctx.stroke();

    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(x + inset - 6, roofY + 6);
    ctx.lineTo(x + inset + 6, roofY - 4);
    ctx.lineTo(x + w - inset - 6, roofY - 4);
    ctx.lineTo(x + w - inset + 6, roofY + 6);
    ctx.closePath();
    ctx.fill();

    // Snow-laden roof eaves
    ctx.fillStyle = snowEdge;
    ctx.beginPath();
    ctx.moveTo(x + inset - 7, roofY + 3);
    ctx.lineTo(x + inset + 6, roofY - 5);
    ctx.lineTo(x + w - inset - 6, roofY - 5);
    ctx.lineTo(x + w - inset + 7, roofY + 3);
    ctx.quadraticCurveTo(x + w * 0.5, roofY + 6, x + inset - 7, roofY + 3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * White (or themed) Picket Fence Railings following the snowbank line.
 */
export function drawSnowbankFence(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  baseY: number,
  height: number,
  picketCol: string,
  shadowCol: string,
  snowCapCol: string,
): void {
  if (x1 <= x0 + 6) return;
  const topY = baseY - height;
  ctx.save();

  // Horizontal fence rails with subtle shadow line
  ctx.fillStyle = shadowCol;
  ctx.fillRect(x0, topY + height * 0.28 + 1, x1 - x0, 2.2);
  ctx.fillRect(x0, topY + height * 0.72 + 1, x1 - x0, 2.2);
  ctx.fillStyle = picketCol;
  ctx.fillRect(x0, topY + height * 0.26, x1 - x0, 2.2);
  ctx.fillRect(x0, topY + height * 0.7, x1 - x0, 2.2);

  // Evenly spaced slim vertical pickets
  const spacing = 8.5;
  for (let px = x0 + 2; px <= x1 - 2; px += spacing) {
    ctx.fillStyle = shadowCol;
    ctx.fillRect(px + 1, topY + 1, 2.8, height);
    ctx.fillStyle = picketCol;
    ctx.fillRect(px, topY, 2.8, height);
  }

  // Soft snow-pillow ribbon draped along top of fence
  ctx.fillStyle = snowCapCol;
  ctx.beginPath();
  ctx.moveTo(x0 - 1, topY + 1.5);
  for (let px = x0; px <= x1; px += 14) {
    ctx.quadraticCurveTo(px + 7, topY - 2.2, Math.min(x1 + 1, px + 14), topY + 1.2);
  }
  ctx.lineTo(x1 + 1, topY + 2.6);
  ctx.lineTo(x0 - 1, topY + 2.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Cozy Snow-Topped Wooden Dugout Booth on the touchline.
 */
export function drawDugoutBooth(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  woodMain: string,
  woodDark: string,
  snowCol: string,
  interiorGlow?: string,
): void {
  const topY = baseY - h;
  ctx.save();

  // Soft snowbank shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, baseY + 1, w * 0.54, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer timber shell
  ctx.fillStyle = woodMain;
  traceRoundedBox(ctx, x, topY + 6, w, h - 6, 3, 1);
  ctx.fill();

  // Shaded side wall bevel
  ctx.fillStyle = woodDark;
  ctx.fillRect(x + w * 0.72, topY + 6, w * 0.28, h - 6);

  // Shaded interior recessed player bench opening
  const openX = x + 4;
  const openY = topY + 12;
  const openW = w * 0.62;
  const openH = h - 18;
  ctx.fillStyle = interiorGlow ?? '#334155';
  ctx.fillRect(openX, openY, openW, openH);

  // Bench plank inside dugout
  ctx.fillStyle = woodMain;
  ctx.fillRect(openX + 1, openY + openH * 0.62, openW - 2, 3);

  // Pitched overhanging roof with thick painted snow drift cap
  ctx.fillStyle = woodDark;
  ctx.beginPath();
  ctx.moveTo(x - 4, topY + 9);
  ctx.lineTo(x + 2, topY + 1);
  ctx.lineTo(x + w - 2, topY + 1);
  ctx.lineTo(x + w + 4, topY + 9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = snowCol;
  ctx.beginPath();
  ctx.moveTo(x - 5, topY + 6);
  ctx.quadraticCurveTo(x + w * 0.25, topY - 4, x + w * 0.52, topY - 1);
  ctx.quadraticCurveTo(x + w * 0.78, topY - 4, x + w + 5, topY + 6);
  ctx.quadraticCurveTo(x + w * 0.5, topY + 10, x - 5, topY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Wooden/Iron Perimeter Posts connected by Graceful Catenary-Sagging Cables
 * hung with alternating triangular festive bunting flags (crimson, warm gold, teal).
 */
export function drawFestiveBunting(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  postBaseY: number,
  postH: number,
  spans: number,
  postCol: string,
  postLit: string,
  snowCap: string,
  flagColors: readonly string[],
  cableCol = 'rgba(51, 65, 85, 0.72)',
): void {
  const topY = Math.max(80, postBaseY - postH);
  const spanW = (x1 - x0) / Math.max(1, spans);

  ctx.save();
  // 1. Catenary cables & alternating triangular flags per span
  for (let s = 0; s < spans; s++) {
    const sx0 = x0 + s * spanW;
    const sx1 = sx0 + spanW;
    const midX = (sx0 + sx1) * 0.5;
    const sag = Math.min(20, spanW * 0.16);
    const cableY = topY + 6;

    ctx.strokeStyle = cableCol;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(sx0, cableY);
    ctx.quadraticCurveTo(midX, cableY + sag * 2, sx1, cableY);
    ctx.stroke();

    const flagsPerSpan = Math.max(6, Math.round(spanW / 14));
    for (let f = 0; f < flagsPerSpan; f++) {
      const u0 = (f + 0.14) / flagsPerSpan;
      const u1 = (f + 0.86) / flagsPerSpan;
      const uM = (u0 + u1) * 0.5;
      const evalY = (u: number) => cableY + 4 * sag * u * (1 - u);
      const fx0 = sx0 + (sx1 - sx0) * u0;
      const fy0 = evalY(u0);
      const fx1 = sx0 + (sx1 - sx0) * u1;
      const fy1 = evalY(u1);
      const tipX = sx0 + (sx1 - sx0) * uM;
      const tipY = evalY(uM) + 10.5;
      const col = flagColors[(s * flagsPerSpan + f) % flagColors.length];

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(fx0, fy0);
      ctx.lineTo(fx1, fy1);
      ctx.lineTo(tipX, tipY);
      ctx.closePath();
      ctx.fill();

      // Subtle painted fold shadow on right half of each pennant
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.beginPath();
      ctx.moveTo((fx0 + fx1) * 0.5, (fy0 + fy1) * 0.5);
      ctx.lineTo(fx1, fy1);
      ctx.lineTo(tipX, tipY);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 2. Wooden/iron perimeter posts with snow caps
  for (let p = 0; p <= spans; p++) {
    const px = x0 + p * spanW;
    ctx.fillStyle = postCol;
    ctx.fillRect(px - 2.6, topY, 5.2, postBaseY - topY);
    ctx.fillStyle = postLit;
    ctx.fillRect(px - 2.2, topY, 1.8, postBaseY - topY);

    ctx.fillStyle = snowCap;
    ctx.beginPath();
    ctx.ellipse(px, topY, 3.6, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Perimeter Posts connected by Sagging Cables hung with Softly Glowing String Lanterns.
 */
export function drawStringLanterns(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  postBaseY: number,
  postH: number,
  spans: number,
  postCol: string,
  bulbColors: readonly string[],
  glowRgba: string,
  time: number,
  snowCap = '#e2e8f0',
): void {
  const topY = Math.max(82, postBaseY - postH);
  const spanW = (x1 - x0) / Math.max(1, spans);

  ctx.save();
  for (let s = 0; s < spans; s++) {
    const sx0 = x0 + s * spanW;
    const sx1 = sx0 + spanW;
    const midX = (sx0 + sx1) * 0.5;
    const sag = Math.min(20, spanW * 0.16);
    const cableY = topY + 6;

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(sx0, cableY);
    ctx.quadraticCurveTo(midX, cableY + sag * 2, sx1, cableY);
    ctx.stroke();

    const bulbs = Math.max(4, Math.round(spanW / 24));
    for (let b = 1; b < bulbs; b++) {
      const u = b / bulbs;
      const bx = sx0 + (sx1 - sx0) * u;
      const by = cableY + 4 * sag * u * (1 - u) + 3.2;
      const pulse = 0.8 + 0.2 * Math.sin(time * 3.8 + s * 2.1 + b * 1.4);

      const halo = ctx.createRadialGradient(bx, by, 1, bx, by, 12);
      halo.addColorStop(0, glowRgba);
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.globalAlpha = pulse;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = bulbColors[(s * bulbs + b) % bulbColors.length];
      ctx.beginPath();
      ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  for (let p = 0; p <= spans; p++) {
    const px = x0 + p * spanW;
    ctx.fillStyle = postCol;
    ctx.fillRect(px - 2.4, topY, 4.8, postBaseY - topY);
    ctx.fillStyle = snowCap;
    ctx.beginPath();
    ctx.ellipse(px, topY, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export interface StorybookCottageOptions {
  x: number;
  baseY: number;
  w: number;
  h: number;
  wallLit: string;
  wallShadow: string;
  roofCol: string;
  snowRoof: string;
  trimCol: string;
  windowGlow: string;
  windowHalo: string;
  stories?: 1 | 2;
  chimneySide?: -1 | 0 | 1;
  smokeSeed?: number;
  time?: number;
  scallopedIcing?: boolean;
  timberBeams?: boolean;
}

/**
 * Illustrated Storybook Multi-Story Cottage / Alpine Chalet / Gingerbread House / Workshop:
 * Shaded gable facade, overhanging snow-laden eaves, warm glowing paned windows
 * with gentle radial halos, and softly curling translucent chimney smoke wisps.
 */
export function drawStorybookCottage(
  ctx: CanvasRenderingContext2D,
  opts: StorybookCottageOptions,
): void {
  const {
    x,
    baseY,
    w,
    h,
    wallLit,
    wallShadow,
    roofCol,
    snowRoof,
    trimCol,
    windowGlow,
    windowHalo,
    stories = 1,
    chimneySide = 0,
    smokeSeed = 0.2,
    time = 0,
    scallopedIcing = false,
    timberBeams = true,
  } = opts;

  const topY = baseY - h;
  const roofH = Math.max(18, h * (stories === 2 ? 0.34 : 0.48));
  const peakY = Math.max(82, topY - roofH);

  ctx.save();
  // Chimney + soft curling smoke wisps behind roof
  if (chimneySide !== 0) {
    const chimX = x + (chimneySide < 0 ? w * 0.18 : w * 0.72);
    const chimTopY = Math.max(84, peakY + 4);
    for (let s = 0; s < 4; s++) {
      const cyc = (time * 0.28 + smokeSeed + s * 0.25) % 1;
      const py = Math.max(78, chimTopY - 4 - cyc * 46);
      const px =
        chimX +
        5 +
        Math.sin(cyc * Math.PI * 2 + smokeSeed * 5) * (5 + cyc * 8) +
        cyc * 10;
      const pr = 3.5 + cyc * 8.5;
      const a = Math.sin(cyc * Math.PI) * 0.34;
      ctx.fillStyle = `rgba(248, 250, 252, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1, pr), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = wallShadow;
    ctx.fillRect(chimX, chimTopY, 9, 22);
    ctx.fillStyle = snowRoof;
    ctx.beginPath();
    ctx.ellipse(chimX + 4.5, chimTopY, 5.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main facade wall + shaded right perspective wing
  ctx.fillStyle = wallLit;
  ctx.fillRect(x, topY, w, h + 4);
  ctx.fillStyle = wallShadow;
  ctx.fillRect(x + w * 0.68, topY, w * 0.32, h + 4);

  // Gable triangle extension smoothly matching facade
  ctx.fillStyle = wallLit;
  ctx.beginPath();
  ctx.moveTo(x, topY + 2);
  ctx.lineTo(x + w * 0.5, peakY + 6);
  ctx.lineTo(x + w, topY + 2);
  ctx.closePath();
  ctx.fill();

  // Subtle horizontal timber/stone courses or half-timber beams
  if (timberBeams) {
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.65;
    if (stories === 2) {
      ctx.beginPath();
      ctx.moveTo(x, topY + h * 0.48);
      ctx.lineTo(x + w, topY + h * 0.48);
      ctx.moveTo(x + w * 0.5, topY + 2);
      ctx.lineTo(x + w * 0.5, baseY);
      ctx.stroke();
    } else {
      for (let ly = topY + 10; ly < baseY; ly += 8) {
        ctx.beginPath();
        ctx.moveTo(x + 1, ly);
        ctx.lineTo(x + w - 1, ly);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Multi-paned warm glowing windows with soft radial halos
  const cols = w >= 72 ? 3 : 2;
  const rows = stories;
  const winW = Math.max(9, Math.min(14, (w - 18) / cols - 6));
  const winH = Math.max(10, Math.min(15, (h / rows) * 0.46));

  for (let r = 0; r < rows; r++) {
    const wy = topY + 9 + r * (h * 0.48);
    for (let c = 0; c < cols; c++) {
      const wx = x + 9 + (c + 0.5) * ((w - 18) / cols) - winW * 0.5;
      const gCx = wx + winW * 0.5;
      const gCy = wy + winH * 0.5;

      const halo = ctx.createRadialGradient(gCx, gCy, 2, gCx, gCy, winW * 1.65);
      halo.addColorStop(0, windowHalo);
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(gCx, gCy, Math.max(4, winW * 1.65), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = windowGlow;
      traceRoundedBox(ctx, wx, wy, winW, winH, 2, 1);
      ctx.fill();

      // Delicate paned muntin crossbars
      ctx.strokeStyle = trimCol;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(wx + winW * 0.5, wy);
      ctx.lineTo(wx + winW * 0.5, wy + winH);
      ctx.moveTo(wx, wy + winH * 0.5);
      ctx.lineTo(wx + winW, wy + winH * 0.5);
      ctx.stroke();
    }
  }

  // Attic gable window
  if (roofH >= 20) {
    const ax = x + w * 0.5;
    const ay = peakY + roofH * 0.62;
    ctx.fillStyle = windowGlow;
    ctx.beginPath();
    ctx.arc(ax, ay, Math.max(3, Math.min(5, w * 0.065)), 0, Math.PI * 2);
    ctx.fill();
  }

  // Steep pitched overhanging roof eaves
  ctx.fillStyle = roofCol;
  ctx.beginPath();
  ctx.moveTo(x - 7, topY + 4);
  ctx.lineTo(x + w * 0.5, peakY);
  ctx.lineTo(x + w + 7, topY + 4);
  ctx.lineTo(x + w + 4, topY + 8);
  ctx.lineTo(x + w * 0.5, peakY + 7);
  ctx.lineTo(x - 4, topY + 8);
  ctx.closePath();
  ctx.fill();

  // Snow-laden roof drift blanket (or scalloped piped icing for Candy Cane Wonderland!)
  ctx.fillStyle = snowRoof;
  ctx.beginPath();
  ctx.moveTo(x - 8, topY + 4);
  ctx.lineTo(x + w * 0.5, peakY - 1.5);
  ctx.lineTo(x + w + 8, topY + 4);
  if (scallopedIcing) {
    const bumps = 5;
    for (let b = bumps; b >= 1; b--) {
      const bx1 = x - 8 + (b / bumps) * (w + 16);
      const bx0 = x - 8 + ((b - 1) / bumps) * (w + 16);
      ctx.quadraticCurveTo((bx0 + bx1) * 0.5, topY + 12, bx0, topY + 5);
    }
  } else {
    ctx.lineTo(x + w + 5, topY + 7);
    ctx.lineTo(x + w * 0.5, peakY + 6.5);
    ctx.lineTo(x - 5, topY + 7);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawAuroraCurtains(
  ctx: CanvasRenderingContext2D,
  w: number,
  topY: number,
  time: number,
  alpha: number,
  vividNordic: boolean,
): void {
  ctx.save();
  const ribbons = vividNordic ? 3 : 2;
  for (let r = 0; r < ribbons; r++) {
    const baseY = topY + r * 28;
    const ribbonH = 38 + r * 12;
    const aurGrad = ctx.createLinearGradient(0, baseY - ribbonH * 0.4, 0, baseY + ribbonH);
    if (r === 0) {
      aurGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      aurGrad.addColorStop(0.4, `rgba(52, 211, 153, ${0.46 * alpha})`);
      aurGrad.addColorStop(0.76, `rgba(56, 189, 248, ${0.28 * alpha})`);
      aurGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else if (r === 1) {
      aurGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
      aurGrad.addColorStop(0.44, `rgba(192, 132, 252, ${0.4 * alpha})`);
      aurGrad.addColorStop(0.8, `rgba(16, 185, 129, ${0.26 * alpha})`);
      aurGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    } else {
      aurGrad.addColorStop(0, 'rgba(34, 211, 238, 0)');
      aurGrad.addColorStop(0.46, `rgba(45, 212, 191, ${0.36 * alpha})`);
      aurGrad.addColorStop(0.84, `rgba(139, 92, 246, ${0.22 * alpha})`);
      aurGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
    }

    ctx.fillStyle = aurGrad;
    ctx.beginPath();
    ctx.moveTo(0, baseY + ribbonH);
    for (let x = 0; x <= w; x += 27) {
      const wave =
        Math.sin(x * 0.015 + time * (0.85 + r * 0.28) + r * 2.1) * 13 +
        Math.cos(x * 0.03 - time * 0.6 + r) * 6;
      ctx.lineTo(x, baseY + wave);
    }
    ctx.lineTo(w, baseY + ribbonH + 16);
    for (let x = w; x >= 0; x -= 27) {
      const wave =
        Math.sin(x * 0.015 + time * (0.85 + r * 0.28) + r * 2.1) * 13 +
        Math.cos(x * 0.03 - time * 0.6 + r) * 6;
      ctx.lineTo(x, baseY + wave + ribbonH);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawSoftLightCone(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  sweepCenterX: number,
  targetY: number,
  spreadHalfW: number,
  time: number,
  phaseOffset: number,
  alpha: number,
  rgbCore: string,
  rgbHalo: string,
): void {
  const sweepX = sweepCenterX + Math.sin(time * 0.85 + phaseOffset) * 52;
  const grad = ctx.createLinearGradient(originX, originY, sweepX, targetY);
  grad.addColorStop(0, `rgba(${rgbCore}, ${0.36 * alpha})`);
  grad.addColorStop(0.48, `rgba(${rgbHalo}, ${0.14 * alpha})`);
  grad.addColorStop(1, `rgba(${rgbCore}, 0)`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(originX - 9, originY);
  ctx.lineTo(originX + 9, originY);
  ctx.lineTo(sweepX + spreadHalfW, targetY);
  ctx.lineTo(sweepX - spreadHalfW, targetY);
  ctx.closePath();
  ctx.fill();

  const flareGrad = ctx.createRadialGradient(originX, originY, 2, originX, originY, 18);
  flareGrad.addColorStop(0, `rgba(255, 255, 255, ${0.86 * alpha})`);
  flareGrad.addColorStop(0.45, `rgba(${rgbCore}, ${0.46 * alpha})`);
  flareGrad.addColorStop(1, `rgba(${rgbCore}, 0)`);
  ctx.fillStyle = flareGrad;
  ctx.beginPath();
  ctx.arc(originX, originY, 18, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSoftFireworkBursts(
  ctx: CanvasRenderingContext2D,
  bursts: ReadonlyArray<[number, number, string, number]>,
  time: number,
  speed = 0.5,
): void {
  for (let i = 0; i < bursts.length; i++) {
    const [fx, fy, col, offset] = bursts[i];
    const prog = (time * speed + offset) % 1;
    const rad = 8 + prog * 30;
    const alpha = Math.sin(prog * Math.PI) * 0.68;
    if (alpha <= 0.04) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(fx + Math.cos(a) * rad * 0.42, fy + Math.sin(a) * rad * 0.42);
      ctx.lineTo(fx + Math.cos(a) * rad, fy + Math.sin(a) * rad);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawPaintedClocktower(
  ctx: CanvasRenderingContext2D,
  ctX: number,
  baseY: number,
  topY: number,
  spireY: number,
  width: number,
  time: number,
  clockMinutesToMidnight: number | undefined,
  stoneMain: string,
  stoneShade: string,
  trimGold: string,
  roofCol: string,
): void {
  const safeSpireY = Math.max(78, spireY);
  ctx.save();
  // Shaded limestone/navy tower shaft
  ctx.fillStyle = stoneMain;
  ctx.fillRect(ctX - width * 0.5, topY, width, baseY - topY);
  ctx.fillStyle = stoneShade;
  ctx.fillRect(ctX + width * 0.18, topY, width * 0.32, baseY - topY);

  // Subtle gilded corner pilasters & cornice molding
  ctx.fillStyle = trimGold;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(ctX - width * 0.5 + 3, topY + 2, 5, baseY - topY);
  ctx.fillRect(ctX + width * 0.5 - 8, topY + 2, 5, baseY - topY);
  ctx.fillRect(ctX - width * 0.54, topY - 2, width * 1.08, 4);
  ctx.globalAlpha = 1;

  // Tapered storybook spire roof with sunlit highlight facet
  ctx.fillStyle = roofCol;
  ctx.beginPath();
  ctx.moveTo(ctX - width * 0.56, topY);
  ctx.lineTo(ctX, safeSpireY);
  ctx.lineTo(ctX + width * 0.56, topY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(ctX - width * 0.56, topY);
  ctx.lineTo(ctX, safeSpireY);
  ctx.lineTo(ctX, topY);
  ctx.closePath();
  ctx.fill();

  // Golden star finial
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(ctX, safeSpireY, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 2027 crest plaque
  const pW = Math.min(68, width * 0.72);
  const pH = 18;
  const pY = topY + 8;
  ctx.fillStyle = '#b91c1c';
  traceRoundedBox(ctx, ctX - pW * 0.5, pY, pW, pH, 4, 4);
  ctx.fill();
  ctx.strokeStyle = trimGold;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.font = `800 14px ${UI_SANS_FONT}`;
  ctx.fillStyle = '#fef9c3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2027', ctX, pY + pH * 0.5 + 0.5);

  // Luminous golden clock face
  const clockCy = topY + 52;
  const clockR = Math.min(23, width * 0.27);
  const glow = ctx.createRadialGradient(ctX, clockCy, 6, ctX, clockCy, clockR * 1.75);
  glow.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
  glow.addColorStop(0.6, 'rgba(251, 191, 36, 0.25)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ctX, clockCy, clockR * 1.75, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(ctX, clockCy, Math.max(4, clockR), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = trimGold;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI * 0.5;
    const r0 = h % 3 === 0 ? clockR - 6.5 : clockR - 4.2;
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.lineWidth = h % 3 === 0 ? 1.6 : 1.0;
    ctx.beginPath();
    ctx.moveTo(ctX + Math.cos(a) * r0, clockCy + Math.sin(a) * r0);
    ctx.lineTo(ctX + Math.cos(a) * (clockR - 2), clockCy + Math.sin(a) * (clockR - 2));
    ctx.stroke();
  }

  const hasCountdown =
    typeof clockMinutesToMidnight === 'number' &&
    Number.isFinite(clockMinutesToMidnight);
  const minsLeft = hasCountdown ? clamp(clockMinutesToMidnight!, 0, 10) : 0;
  const hourAngle = hasCountdown
    ? -Math.PI * 0.5 - (minsLeft / 720) * Math.PI * 2
    : -Math.PI * 0.5 - 0.04;
  const minAngle = hasCountdown
    ? -Math.PI * 0.5 - (minsLeft / 60) * Math.PI * 2
    : -Math.PI * 0.5 - 0.14 + Math.sin(time * 0.65) * 0.06;

  ctx.strokeStyle = '#1e293b';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(ctX, clockCy);
  ctx.lineTo(ctX + Math.cos(hourAngle) * (clockR * 0.52), clockCy + Math.sin(hourAngle) * (clockR * 0.52));
  ctx.stroke();

  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(ctX, clockCy);
  ctx.lineTo(ctX + Math.cos(minAngle) * (clockR * 0.74), clockCy + Math.sin(minAngle) * (clockR * 0.74));
  ctx.stroke();

  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.arc(ctX, clockCy, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGoalContrastVeil(
  ctx: CanvasRenderingContext2D,
  w: number,
  pitchTopY: number,
  rgbaTop: string,
  rgbaBot: string,
): void {
  const y0 = Math.max(210, pitchTopY - 104);
  const h = Math.max(36, pitchTopY + 14 - y0);
  const grad = ctx.createLinearGradient(0, y0, 0, y0 + h);
  grad.addColorStop(0, rgbaTop);
  grad.addColorStop(1, rgbaBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, y0, w, h);
}
