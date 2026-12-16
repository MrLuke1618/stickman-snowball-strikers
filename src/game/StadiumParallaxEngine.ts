// ============================================================================
// HOTFIX 11A-2, 11A-3 & 11A-4: LAYERED 2D PARALLAX DEPTH ENGINE & ALL 15 OF 15
// REAL-WORLD WINTER LOCATIONS (#1 ALPINE MORNING through #15 ETERNAL 2027 CITADEL)
//
// Core Rules:
//   - 5 Explicit 2D Depth Planes:
//       Layer 1 (0.08x): Sky, celestial glow, stars & soft volumetric clouds
//       Layer 2 (0.20x): Smooth organic bezierCurveTo mountain/skyline + mist
//       Layer 3 (0.42x): Authentic real-world human winter architecture & woods
//       Layer 4 (0.72x): Bleachers, cheering spectators, bunting, lanterns,
//                        railings & asymmetric touchline booths
//       Layer 5 (1.00x): Perspective winter pitch, goal, athletes & multi-depth
//                        foreground snow responding to parallax & North Wind
//   - ZERO giant jagged triangle ice-block polygons!
//   - ZERO symmetrically copy-pasted left/right cloned cabins!
//   - ZERO heavy black (#0f172a 2px+) cartoon outlines on distant scenery!
//   - Generous horizontal overdraw (-80..620 on 540px stage) so ±28px parallax
//     shifts NEVER expose empty canvas edges!
//   - Zero shadowBlur loops, finite gradient & Math.max(0, r) safety guards.
// ============================================================================

import {
  drawAuroraCurtains,
  drawDugoutBooth,
  drawFestiveBunting,
  drawGoalContrastVeil,
  drawPaintedClocktower,
  drawRollingSnowdrift,
  drawSkyGradient,
  drawSnowbankFence,
  drawSoftFireworkBursts,
  drawSoftLightCone,
  drawStorybookBleachers,
  drawStorybookPineCluster,
  drawStringLanterns,
  drawTwinklingStars,
  PineTreeSeed,
  STADIUM_CROWD_SEEDS,
  traceRoundedBox,
} from '../../StadiumStorybookHelpers';
import {UI_SANS_FONT} from '../../unifiedUI';

// ============================================================================
// 5-PLANE 2D PARALLAX CONTROLLER
// ============================================================================

export const PARALLAX_PLANE_FACTORS = {
  sky: 0.08,
  mountains: 0.2,
  architecture: 0.42,
  perimeter: 0.72,
  foreground: 1.0,
} as const;

export const MAX_PARALLAX_OFFSET_X = 28;
export const MAX_PARALLAX_OFFSET_Y = 6;

export type ParallaxDriverMode =
  | 'MENU_BREATHE'
  | 'AIM_DRAG'
  | 'BALL_FLIGHT'
  | 'IDLE_PITCH';

export interface ParallaxUpdateInput {
  mode: ParallaxDriverMode;
  time: number;
  /** Logical aim pointer X in 0..540 (used in AIM_DRAG mode). */
  aimScreenX?: number;
  /** Logical aim pointer Y in 0..960 (used in AIM_DRAG mode). */
  aimScreenY?: number;
  /** Projected ball X in 0..540 (used in BALL_FLIGHT / replays). */
  ballScreenX?: number;
  /** Projected ball Y in 0..960 (used in BALL_FLIGHT / replays). */
  ballScreenY?: number;
  /** Active world camera lateral offset (free-kick lanes / camera pan). */
  camX?: number;
  /** Smooth 0..1 cheer intensity when a goal is scored. */
  goalCheerBoost?: number;
}

export interface ParallaxFrameState {
  /** Base horizontal parallax shift in logical px (clamped to ±28px). */
  offsetX: number;
  /** Base subtle vertical parallax shift in logical px (clamped to ±6px). */
  offsetY: number;
  /** Layer 1 (0.08x) sky & horizon shift. */
  skyX: number;
  skyY: number;
  /** Layer 2 (0.20x) distant natural curved mountain ridges shift. */
  mountainsX: number;
  mountainsY: number;
  /** Layer 3 (0.42x) real-world human winter architecture & woods shift. */
  architectureX: number;
  architectureY: number;
  /** Layer 4 (0.72x) pitch perimeter, crowd, bleachers & bunting shift. */
  perimeterX: number;
  perimeterY: number;
  /** Layer 5 (1.00x) foreground snow & pitch parallax reference. */
  foregroundX: number;
  foregroundY: number;
  /** Smooth 0..1 spectator cheering bounce boost on goals. */
  goalCheerBoost: number;
}

export interface RealWorldStadiumRenderContext {
  viewW: number;
  viewH: number;
  pitchTopY: number;
  time: number;
  parallax: ParallaxFrameState;
  crispWinterBlend?: number;
  twilightAuroraBlend?: number;
  finalArenaBlend?: number;
  /** Session 3 Chapter 5 & Season 16 Citadel: minutes remaining until 12:00 (5..0). */
  clockMinutesToMidnight?: number;
}

function clampNum(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export class StadiumParallaxEngine {
  private offsetX = 0;
  private offsetY = 0;
  private goalCheerBoost = 0;

  update(rawDt: number, input: ParallaxUpdateInput): ParallaxFrameState {
    const dt = clampNum(Number.isFinite(rawDt) ? rawDt : 0.016, 0, 0.05);
    const camBiasX = clampNum(-(input.camX ?? 0) * 10, -14, 14);

    let targetX = camBiasX;
    let targetY = 0;
    let dampRate = 5.2;

    if (input.mode === 'MENU_BREATHE') {
      // Silky gentle sinusoidal panoramic breathing on Title, Locker Room, Music Box & Cutscenes
      targetX = Math.sin(input.time * 0.35) * 14 + camBiasX * 0.35;
      targetY = Math.cos(input.time * 0.26) * 2.2;
      dampRate = 3.6;
    } else if (input.mode === 'AIM_DRAG') {
      const aimOffsetNorm = clampNum(((input.aimScreenX ?? 270) - 270) / 220, -1, 1);
      const aimVertNorm = clampNum(((input.aimScreenY ?? 560) - 560) / 300, -1, 1);
      // Shifting left moves distant scenery right naturally like panning a real lens across the pitch
      targetX = clampNum(
        -aimOffsetNorm * 24 + camBiasX * 0.5,
        -MAX_PARALLAX_OFFSET_X,
        MAX_PARALLAX_OFFSET_X,
      );
      targetY = clampNum(
        -aimVertNorm * 4.2,
        -MAX_PARALLAX_OFFSET_Y,
        MAX_PARALLAX_OFFSET_Y,
      );
      dampRate = 6.8;
    } else if (input.mode === 'BALL_FLIGHT') {
      const ballDx = (input.ballScreenX ?? 270) - 270;
      const ballDy = (input.ballScreenY ?? 460) - 460;
      targetX = clampNum(
        -(ballDx / 215) * 25 + camBiasX * 0.35,
        -MAX_PARALLAX_OFFSET_X,
        MAX_PARALLAX_OFFSET_X,
      );
      targetY = clampNum(
        -(ballDy / 280) * 4.5,
        -MAX_PARALLAX_OFFSET_Y,
        MAX_PARALLAX_OFFSET_Y,
      );
      dampRate = 5.8;
    } else {
      // Subtle ambient breathing on idle match ready stance + active free-kick lane framing
      targetX = clampNum(
        camBiasX + Math.sin(input.time * 0.45) * 2.4,
        -MAX_PARALLAX_OFFSET_X,
        MAX_PARALLAX_OFFSET_X,
      );
      targetY = Math.cos(input.time * 0.35) * 0.9;
      dampRate = 4.6;
    }

    const alpha = 1 - Math.exp(-dampRate * dt);
    this.offsetX += (targetX - this.offsetX) * alpha;
    this.offsetY += (targetY - this.offsetY) * alpha;

    const targetCheer = clampNum(input.goalCheerBoost ?? 0, 0, 1);
    const cheerAlpha = 1 - Math.exp(-7.5 * dt);
    this.goalCheerBoost += (targetCheer - this.goalCheerBoost) * cheerAlpha;

    return this.getState();
  }

  snapTo(offsetX = 0, offsetY = 0): void {
    this.offsetX = clampNum(offsetX, -MAX_PARALLAX_OFFSET_X, MAX_PARALLAX_OFFSET_X);
    this.offsetY = clampNum(offsetY, -MAX_PARALLAX_OFFSET_Y, MAX_PARALLAX_OFFSET_Y);
  }

  getState(): ParallaxFrameState {
    const ox = this.offsetX;
    const oy = this.offsetY;
    return {
      offsetX: ox,
      offsetY: oy,
      skyX: ox * PARALLAX_PLANE_FACTORS.sky,
      skyY: oy * PARALLAX_PLANE_FACTORS.sky,
      mountainsX: ox * PARALLAX_PLANE_FACTORS.mountains,
      mountainsY: oy * PARALLAX_PLANE_FACTORS.mountains,
      architectureX: ox * PARALLAX_PLANE_FACTORS.architecture,
      architectureY: oy * PARALLAX_PLANE_FACTORS.architecture,
      perimeterX: ox * PARALLAX_PLANE_FACTORS.perimeter,
      perimeterY: oy * PARALLAX_PLANE_FACTORS.perimeter,
      foregroundX: ox * PARALLAX_PLANE_FACTORS.foreground,
      foregroundY: oy * PARALLAX_PLANE_FACTORS.foreground,
      goalCheerBoost: this.goalCheerBoost,
    };
  }
}

export function createFallbackParallaxState(camX = 0): ParallaxFrameState {
  const ox = clampNum(-camX * 14, -MAX_PARALLAX_OFFSET_X, MAX_PARALLAX_OFFSET_X);
  return {
    offsetX: ox,
    offsetY: 0,
    skyX: ox * PARALLAX_PLANE_FACTORS.sky,
    skyY: 0,
    mountainsX: ox * PARALLAX_PLANE_FACTORS.mountains,
    mountainsY: 0,
    architectureX: ox * PARALLAX_PLANE_FACTORS.architecture,
    architectureY: 0,
    perimeterX: ox * PARALLAX_PLANE_FACTORS.perimeter,
    perimeterY: 0,
    foregroundX: ox,
    foregroundY: 0,
    goalCheerBoost: 0,
  };
}

// ============================================================================
// LAYER 5 (1.00x): MULTI-DEPTH PARALLAX SNOWFLAKE FIELD (60 FPS, ZERO ALLOCS)
// ============================================================================

export interface DepthSnowflake {
  x: number; // normalized 0..1 across overdrawn horizontal band
  y: number; // normalized 0..1
  depth: number; // 0.25 (far), 0.60 (mid), 1.0 (near foreground)
  speedY: number;
  driftX: number;
  radius: number;
  alpha: number;
  phase: number;
}

export function createMultiDepthSnowflakes(count = 64): DepthSnowflake[] {
  const out: DepthSnowflake[] = [];
  for (let i = 0; i < count; i++) {
    const tier = i % 10;
    // 50% subtle distant tiny flakes, 30% mid-depth flakes, 20% larger close foreground flakes
    const depth = tier < 5 ? 0.28 : tier < 8 ? 0.62 : 1.0;
    const radius =
      depth < 0.4
        ? 1.0 + Math.random() * 0.9
        : depth < 0.8
          ? 1.7 + Math.random() * 1.1
          : 2.5 + Math.random() * 1.6;
    const speedY =
      depth < 0.4
        ? 0.024 + Math.random() * 0.025
        : depth < 0.8
          ? 0.048 + Math.random() * 0.036
          : 0.082 + Math.random() * 0.052;
    const alpha =
      depth < 0.4
        ? 0.36 + Math.random() * 0.22
        : depth < 0.8
          ? 0.58 + Math.random() * 0.22
          : 0.78 + Math.random() * 0.2;
    out.push({
      x: Math.random(),
      y: Math.random(),
      depth,
      speedY,
      driftX: (Math.random() - 0.36) * (0.018 + depth * 0.028),
      radius,
      alpha,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return out;
}

export function stepMultiDepthSnowflakes(
  flakes: DepthSnowflake[],
  dt: number,
  time: number,
  northWindEnabled: boolean,
  windDirection: -1 | 1,
  windSpeedKmh: number,
): void {
  const windBase = northWindEnabled
    ? windDirection * (windSpeedKmh / 24) * 0.28
    : 0;
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.speedY * dt;
    const sway = Math.sin(time * (1.0 + f.depth * 0.8) + f.phase) * (0.008 + f.depth * 0.012);
    f.x += (f.driftX + windBase * (0.35 + f.depth * 0.75) + sway) * dt;
    if (f.y > 1.04) {
      f.y = -0.04;
      f.x = Math.random();
    }
    if (f.x < -0.08) f.x = 1.08;
    if (f.x > 1.08) f.x = -0.08;
  }
}

export function drawMultiDepthSnowflakes(
  ctx: CanvasRenderingContext2D,
  flakes: readonly DepthSnowflake[],
  viewW: number,
  viewH: number,
  parallax: ParallaxFrameState,
): void {
  ctx.save();
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    const px = f.x * viewW + parallax.foregroundX * f.depth * 0.9;
    const py = f.y * viewH + parallax.foregroundY * f.depth * 0.65;
    if (px < -8 || px > viewW + 8 || py < -8 || py > viewH + 8) continue;
    ctx.globalAlpha = f.alpha;
    ctx.fillStyle = f.depth > 0.85 ? '#ffffff' : '#f1f5f9';
    ctx.beginPath();
    ctx.arc(px, py, Math.max(0.6, f.radius), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// SHARED PAINTERLY LAYER 1 & LAYER 2 HELPERS (ZERO SHARP TRIANGLES!)
// ============================================================================

export interface OrganicRidgeKnot {
  x: number;
  y: number;
}

export interface OrganicMountainRangeOptions {
  /** Smooth curve control anchors spanning generously from x <= -80 to x >= 620. */
  knots: readonly OrganicRidgeKnot[];
  baseY: number;
  parX: number;
  parY: number;
  sunTop: string;
  sunBot: string;
  shadeTop: string;
  shadeBot: string;
  ridgeGlow: string;
  mistColor: string;
  mistHeight?: number;
  /** Direction sunlight arrives from: -1 = left sunlit, 1 = right sunlit. */
  sunSide?: -1 | 1;
}

/**
 * Layer 2 (0.20x): Smooth Organic Natural Mountain Ridges built STRICTLY with
 * smooth `bezierCurveTo` / quadratic curves — ZERO giant sharp triangles,
 * ZERO harsh `#0f172a` ink outlines!
 */
export function drawOrganicBezierMountainRange(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  opts: OrganicMountainRangeOptions,
): void {
  const {
    knots,
    baseY,
    parX,
    parY,
    sunTop,
    sunBot,
    shadeTop,
    shadeBot,
    ridgeGlow,
    mistColor,
    mistHeight = 40,
    sunSide = -1,
  } = opts;
  if (knots.length < 3) return;

  const yBase = baseY + parY;
  let minY = yBase;
  for (let i = 0; i < knots.length; i++) {
    const ky = knots[i].y + parY;
    if (ky < minY) minY = ky;
  }

  const traceSmoothRidge = () => {
    const first = knots[0];
    const last = knots[knots.length - 1];
    ctx.beginPath();
    ctx.moveTo(first.x + parX, yBase + 16);
    ctx.lineTo(first.x + parX, first.y + parY);
    for (let i = 0; i < knots.length - 1; i++) {
      const p0 = knots[Math.max(0, i - 1)];
      const p1 = knots[i];
      const p2 = knots[i + 1];
      const p3 = knots[Math.min(knots.length - 1, i + 2)];
      const c1x = p1.x + (p2.x - p0.x) / 6 + parX;
      const c1y = p1.y + (p2.y - p0.y) / 6 + parY;
      const c2x = p2.x - (p3.x - p1.x) / 6 + parX;
      const c2y = p2.y - (p3.y - p1.y) / 6 + parY;
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2.x + parX, p2.y + parY);
    }
    ctx.lineTo(last.x + parX, yBase + 16);
    ctx.closePath();
  };

  ctx.save();

  // 1. Base sunlit alpine mountain silhouette with soft vertical gradient
  const sunGrad = ctx.createLinearGradient(0, minY, 0, yBase + 12);
  sunGrad.addColorStop(0, sunTop);
  sunGrad.addColorStop(1, sunBot);
  traceSmoothRidge();
  ctx.fillStyle = sunGrad;
  ctx.fill();

  // 2. Sculpted cool shaded valley slopes clipped cleanly inside the smooth ridge contour
  ctx.save();
  traceSmoothRidge();
  ctx.clip();

  const shadeGrad = ctx.createLinearGradient(0, minY, 0, yBase + 12);
  shadeGrad.addColorStop(0, shadeTop);
  shadeGrad.addColorStop(1, shadeBot);
  ctx.fillStyle = shadeGrad;

  for (let i = 1; i < knots.length - 1; i++) {
    const prev = knots[i - 1];
    const cur = knots[i];
    const next = knots[i + 1];
    // Local crest (higher than neighbors -> smaller y)
    if (cur.y <= prev.y && cur.y <= next.y) {
      const cx = cur.x + parX;
      const cy = cur.y + parY;
      const target = sunSide < 0 ? next : prev;
      const tx = target.x + parX;
      const ty = target.y + parY;
      const midX = (cx + tx) * 0.5;
      const valleyDipX = cx + (tx - cx) * 0.22;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo(
        cx + (tx - cx) * 0.32,
        cy + (yBase - cy) * 0.25,
        midX,
        ty + 8,
        tx,
        ty + 4,
      );
      ctx.lineTo(tx, yBase + 18);
      ctx.lineTo(valleyDipX, yBase + 18);
      ctx.bezierCurveTo(
        valleyDipX - (tx - cx) * 0.08,
        cy + (yBase - cy) * 0.62,
        cx + (tx - cx) * 0.05,
        cy + (yBase - cy) * 0.34,
        cx,
        cy,
      );
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // 3. Soft translucent sunlit crest highlight along the curved ridgeline (NO dark ink!)
  ctx.strokeStyle = ridgeGlow;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(knots[0].x + parX, knots[0].y + parY);
  for (let i = 0; i < knots.length - 1; i++) {
    const p0 = knots[Math.max(0, i - 1)];
    const p1 = knots[i];
    const p2 = knots[i + 1];
    const p3 = knots[Math.min(knots.length - 1, i + 2)];
    ctx.bezierCurveTo(
      p1.x + (p2.x - p0.x) / 6 + parX,
      p1.y + (p2.y - p0.y) / 6 + parY,
      p2.x - (p3.x - p1.x) / 6 + parX,
      p2.y - (p3.y - p1.y) / 6 + parY,
      p2.x + parX,
      p2.y + parY,
    );
  }
  ctx.stroke();

  // 4. Translucent atmospheric depth mist veil separating far ridges from mid-ground
  const mistTop = yBase - mistHeight;
  const mistGrad = ctx.createLinearGradient(0, mistTop, 0, yBase + 14);
  mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  mistGrad.addColorStop(0.76, mistColor);
  mistGrad.addColorStop(1, mistColor);
  ctx.fillStyle = mistGrad;
  ctx.fillRect(-80, mistTop, viewW + 160, mistHeight + 18);

  ctx.restore();
}

/**
 * Layer 1 (0.08x): Soft Volumetric Layered Cloud Banks built with bezier puffs
 * and warm/cool translucent underside shading (strictly below y: 76 safe zone!).
 */
export function drawVolumetricCloudBanks(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  time: number,
  parX: number,
  parY: number,
  topLightCol: string,
  bottomShadeCol: string,
  alpha = 0.86,
): void {
  const span = viewW + 300;
  const drift = (time * 3.2) % span;
  const clouds: ReadonlyArray<{x0: number; y: number; sc: number}> = [
    {x0: 45, y: 108, sc: 1.15},
    {x0: 255, y: 132, sc: 0.92},
    {x0: 458, y: 98, sc: 0.86},
    {x0: 625, y: 122, sc: 1.02},
  ];

  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const cx = ((c.x0 + drift) % span) - 150 + parX;
    const cy = c.y + parY;
    const sc = c.sc;

    // Soft tinted volumetric underside shadow
    ctx.fillStyle = bottomShadeCol;
    ctx.beginPath();
    ctx.ellipse(cx + 2 * sc, cy + 6 * sc, 46 * sc, 11 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // Organic bezier volumetric cloud body with sunlit upper billows
    ctx.fillStyle = topLightCol;
    ctx.beginPath();
    ctx.moveTo(cx - 42 * sc, cy + 6 * sc);
    ctx.bezierCurveTo(
      cx - 46 * sc,
      cy - 8 * sc,
      cx - 28 * sc,
      cy - 14 * sc,
      cx - 18 * sc,
      cy - 7 * sc,
    );
    ctx.bezierCurveTo(
      cx - 14 * sc,
      cy - 22 * sc,
      cx + 12 * sc,
      cy - 23 * sc,
      cx + 17 * sc,
      cy - 8 * sc,
    );
    ctx.bezierCurveTo(
      cx + 30 * sc,
      cy - 13 * sc,
      cx + 46 * sc,
      cy - 4 * sc,
      cx + 42 * sc,
      cy + 6 * sc,
    );
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// REUSABLE LAYER 3 HUMAN WINTER ARCHITECTURE HELPERS (NO BLACK INK OUTLINES!)
// ============================================================================

function drawSoftSmokePlume(
  ctx: CanvasRenderingContext2D,
  chimX: number,
  chimTopY: number,
  time: number,
  seed: number,
  tintRgbaPrefix = 'rgba(248, 250, 252,',
): void {
  for (let s = 0; s < 5; s++) {
    const cyc = (time * 0.24 + seed + s * 0.2) % 1;
    const py = Math.max(78, chimTopY - 4 - cyc * 46);
    const px =
      chimX +
      Math.sin(cyc * Math.PI * 2 + seed * 6) * (4 + cyc * 9) +
      cyc * 12;
    const pr = 3.2 + cyc * 8.2;
    const a = Math.sin(cyc * Math.PI) * 0.34;
    ctx.fillStyle = `${tintRgbaPrefix} ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1, pr), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMullionedWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  glowCol: string,
  haloRgba: string,
  frameCol: string,
  arched = false,
): void {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const haloR = Math.max(6, Math.max(w, h) * 1.45);
  const halo = ctx.createRadialGradient(cx, cy, 1.5, cx, cy, haloR);
  halo.addColorStop(0, haloRgba);
  halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = glowCol;
  traceRoundedBox(ctx, x, y, w, h, arched ? w * 0.5 : 2, 1);
  ctx.fill();

  ctx.strokeStyle = frameCol;
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y + 1);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.moveTo(x + 1, y + h * 0.54);
  ctx.lineTo(x + w - 1, y + h * 0.54);
  ctx.stroke();
}

interface SwissChaletOpts {
  x: number;
  baseY: number;
  w: number;
  h: number;
  timberLit: string;
  timberDark: string;
  plasterLower?: string;
  roofCol: string;
  snowCol: string;
  windowGlow: string;
  windowHalo: string;
  hasBalcony?: boolean;
  chimneySide?: -1 | 0 | 1;
  smokeSeed?: number;
  time: number;
}

function drawSwissChalet(
  ctx: CanvasRenderingContext2D,
  o: SwissChaletOpts,
): void {
  const topY = o.baseY - o.h;
  const roofH = Math.max(18, o.h * 0.4);
  const peakY = Math.max(82, topY - roofH);

  ctx.save();
  if (o.chimneySide) {
    const chimX = o.x + (o.chimneySide < 0 ? o.w * 0.2 : o.w * 0.72);
    const chimY = Math.max(84, peakY + 4);
    drawSoftSmokePlume(ctx, chimX + 4, chimY, o.time, o.smokeSeed ?? 0.2);
    ctx.fillStyle = o.timberDark;
    ctx.fillRect(chimX, chimY, 8.5, 22);
    ctx.fillStyle = o.snowCol;
    ctx.beginPath();
    ctx.ellipse(chimX + 4.2, chimY, 5.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower stone/plaster foundation + upper alpine timber chalet body
  ctx.fillStyle = o.timberLit;
  ctx.fillRect(o.x, topY, o.w, o.h + 4);
  if (o.plasterLower) {
    ctx.fillStyle = o.plasterLower;
    ctx.fillRect(o.x, topY + o.h * 0.54, o.w, o.h * 0.46 + 4);
  }
  // Soft perspective shaded right side wall
  ctx.fillStyle = o.timberDark;
  ctx.globalAlpha = 0.52;
  ctx.fillRect(o.x + o.w * 0.72, topY, o.w * 0.28, o.h + 4);
  ctx.globalAlpha = 1;

  // Gable attic fill
  ctx.fillStyle = o.timberLit;
  ctx.beginPath();
  ctx.moveTo(o.x - 1, topY + 2);
  ctx.lineTo(o.x + o.w * 0.5, peakY + 5);
  ctx.lineTo(o.x + o.w + 1, topY + 2);
  ctx.closePath();
  ctx.fill();

  // Horizontal log timber seams
  ctx.strokeStyle = o.timberDark;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  for (let ly = topY + 6; ly < topY + o.h * 0.54; ly += 6) {
    ctx.beginPath();
    ctx.moveTo(o.x + 1, ly);
    ctx.lineTo(o.x + o.w - 1, ly);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Warm glowing mullioned windows
  const cols = o.w >= 76 ? 3 : 2;
  const winW = Math.max(8, Math.min(13, (o.w - 18) / cols - 6));
  const winH = Math.max(10, Math.min(14, o.h * 0.24));
  for (let c = 0; c < cols; c++) {
    const wx = o.x + 9 + (c + 0.5) * ((o.w - 18) / cols) - winW * 0.5;
    drawMullionedWindow(
      ctx,
      wx,
      topY + 8,
      winW,
      winH,
      o.windowGlow,
      o.windowHalo,
      o.timberDark,
      false,
    );
    if (o.h >= 50) {
      drawMullionedWindow(
        ctx,
        wx,
        topY + o.h * 0.58,
        winW,
        winH * 0.92,
        o.windowGlow,
        o.windowHalo,
        o.timberDark,
        false,
      );
    }
  }

  // Carved wooden Swiss balcony railing across upper floor
  if (o.hasBalcony) {
    const by = topY + o.h * 0.44;
    ctx.fillStyle = o.timberDark;
    ctx.fillRect(o.x - 3, by, o.w + 6, 3.2);
    ctx.fillRect(o.x - 3, by + 7, o.w + 6, 2.8);
    for (let px = o.x - 1; px <= o.x + o.w + 1; px += 7) {
      ctx.fillRect(px, by + 2, 2.2, 6);
    }
    ctx.fillStyle = o.snowCol;
    ctx.fillRect(o.x - 3, by - 1.5, o.w + 6, 2);
  }

  // Overhanging Swiss chalet gable roof + snow-blanketed eaves
  ctx.fillStyle = o.roofCol;
  ctx.beginPath();
  ctx.moveTo(o.x - 9, topY + 5);
  ctx.lineTo(o.x + o.w * 0.5, peakY);
  ctx.lineTo(o.x + o.w + 9, topY + 5);
  ctx.lineTo(o.x + o.w + 6, topY + 10);
  ctx.lineTo(o.x + o.w * 0.5, peakY + 7);
  ctx.lineTo(o.x - 6, topY + 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = o.snowCol;
  ctx.beginPath();
  ctx.moveTo(o.x - 10, topY + 4);
  ctx.lineTo(o.x + o.w * 0.5, peakY - 1.5);
  ctx.lineTo(o.x + o.w + 10, topY + 4);
  ctx.quadraticCurveTo(o.x + o.w * 0.75, topY + 10, o.x + o.w * 0.5, peakY + 6);
  ctx.quadraticCurveTo(o.x + o.w * 0.25, topY + 10, o.x - 10, topY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawArchedSnowyFootbridge(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  archRise: number,
  woodLit: string,
  woodDark: string,
  snowCol: string,
  streamColTop: string,
  streamColBot: string,
): void {
  ctx.save();
  // Frosty alpine stream ravine shimmering beneath the arched wooden bridge
  const streamGrad = ctx.createLinearGradient(x, baseY - 4, x, baseY + 18);
  streamGrad.addColorStop(0, streamColTop);
  streamGrad.addColorStop(1, streamColBot);
  ctx.fillStyle = streamGrad;
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY + 18);
  ctx.quadraticCurveTo(x + w * 0.35, baseY - 2, x + w * 0.55, baseY - 3);
  ctx.quadraticCurveTo(x + w * 0.82, baseY - 1, x + w + 18, baseY + 18);
  ctx.closePath();
  ctx.fill();

  // Subtle ice highlight streaks on stream
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, baseY + 6);
  ctx.quadraticCurveTo(x + w * 0.5, baseY + 2, x + w * 0.78, baseY + 7);
  ctx.stroke();

  // Arched timber deck span
  const cx = x + w * 0.5;
  ctx.fillStyle = woodDark;
  ctx.beginPath();
  ctx.moveTo(x, baseY + 4);
  ctx.quadraticCurveTo(cx, baseY - archRise * 1.6, x + w, baseY + 4);
  ctx.lineTo(x + w, baseY + 11);
  ctx.quadraticCurveTo(cx, baseY - archRise * 1.15 + 8, x, baseY + 11);
  ctx.closePath();
  ctx.fill();

  // Upper snow-draped bridge walkway
  ctx.strokeStyle = snowCol;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 2, baseY + 3);
  ctx.quadraticCurveTo(cx, baseY - archRise * 1.55, x + w - 2, baseY + 3);
  ctx.stroke();

  // Vertical railing posts & arched timber handrail
  const postCount = 6;
  ctx.strokeStyle = woodLit;
  ctx.lineWidth = 2.1;
  for (let i = 0; i <= postCount; i++) {
    const u = i / postCount;
    const px = x + u * w;
    const deckY = baseY + 3 - 4 * (archRise * 0.78) * u * (1 - u);
    ctx.beginPath();
    ctx.moveTo(px, deckY);
    ctx.lineTo(px, deckY - 13);
    ctx.stroke();
  }
  ctx.strokeStyle = woodLit;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, baseY - 10);
  ctx.quadraticCurveTo(cx, baseY - archRise * 1.55 - 13, x + w, baseY - 10);
  ctx.stroke();

  ctx.strokeStyle = snowCol;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, baseY - 11.5);
  ctx.quadraticCurveTo(cx, baseY - archRise * 1.55 - 14.5, x + w, baseY - 11.5);
  ctx.stroke();

  // Two warm glowing lantern posts anchoring the footbridge ends
  for (const lx of [x + 2, x + w - 2]) {
    const ly = baseY - 17;
    const halo = ctx.createRadialGradient(lx, ly, 1, lx, ly, 14);
    halo.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
    halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, ly, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(lx, ly, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawScandinavianBoathouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  quayY: number,
  w: number,
  h: number,
  wallMain: string,
  wallShade: string,
  roofCol: string,
  snowCol: string,
  trimCol: string,
  time: number,
  hasChimney = false,
): void {
  const topY = quayY - h;
  const peakY = Math.max(86, topY - h * 0.54);
  ctx.save();

  // Weathered timber quay stilts dipping into the fjord water
  ctx.fillStyle = '#251a17';
  const stilts = Math.max(3, Math.round(w / 18));
  for (let i = 0; i < stilts; i++) {
    const sx = x + 4 + (i / Math.max(1, stilts - 1)) * (w - 8);
    ctx.fillRect(sx - 1.6, quayY, 3.2, 16);
  }
  // Wooden quay deck plank
  ctx.fillStyle = '#4a352a';
  ctx.fillRect(x - 6, quayY - 2, w + 12, 4.5);
  ctx.fillStyle = snowCol;
  ctx.fillRect(x - 6, quayY - 3.5, w + 12, 1.8);

  if (hasChimney) {
    drawSoftSmokePlume(ctx, x + w * 0.74, peakY + 4, time, 0.42, 'rgba(209, 250, 229,');
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + w * 0.7, peakY + 5, 6, 16);
  }

  // Painted Scandinavian vertical plank walls + gable triangle
  ctx.fillStyle = wallMain;
  ctx.fillRect(x, topY, w, h);
  ctx.beginPath();
  ctx.moveTo(x, topY + 1);
  ctx.lineTo(x + w * 0.5, peakY + 3);
  ctx.lineTo(x + w, topY + 1);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = wallShade;
  ctx.fillRect(x + w * 0.72, topY, w * 0.28, h);

  // Subtle vertical clapboard lines + crisp white Nordic corner trim
  ctx.strokeStyle = wallShade;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  for (let vx = x + 6; vx < x + w - 4; vx += 6) {
    ctx.beginPath();
    ctx.moveTo(vx, topY + 2);
    ctx.lineTo(vx, quayY - 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = trimCol;
  ctx.fillRect(x, topY, 2.2, h);
  ctx.fillRect(x + w - 2.2, topY, 2.2, h);

  // Boathouse double timber boat-door + warm paned harbor windows
  const doorW = Math.min(18, w * 0.34);
  const doorH = Math.min(20, h * 0.46);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + w * 0.5 - doorW * 0.5, quayY - doorH - 2, doorW, doorH);
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(x + w * 0.5 - doorW * 0.5, quayY - doorH - 2, doorW, doorH);

  drawMullionedWindow(
    ctx,
    x + w * 0.5 - 5.5,
    topY + 5,
    11,
    11,
    '#fef08a',
    'rgba(254, 240, 138, 0.56)',
    trimCol,
    false,
  );
  if (w >= 48) {
    drawMullionedWindow(
      ctx,
      x + 6,
      topY + h * 0.48,
      8.5,
      9.5,
      '#fde68a',
      'rgba(251, 191, 36, 0.44)',
      trimCol,
      false,
    );
  }

  // Steep pitched Nordic slate roof with snow blanket
  ctx.fillStyle = roofCol;
  ctx.beginPath();
  ctx.moveTo(x - 6, topY + 3);
  ctx.lineTo(x + w * 0.5, peakY - 1);
  ctx.lineTo(x + w + 6, topY + 3);
  ctx.lineTo(x + w + 3, topY + 7);
  ctx.lineTo(x + w * 0.5, peakY + 5);
  ctx.lineTo(x - 3, topY + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = snowCol;
  ctx.beginPath();
  ctx.moveTo(x - 6.5, topY + 2);
  ctx.lineTo(x + w * 0.5, peakY - 2.5);
  ctx.lineTo(x + w + 6.5, topY + 2);
  ctx.lineTo(x + w + 4, topY + 5.5);
  ctx.lineTo(x + w * 0.5, peakY + 3);
  ctx.lineTo(x - 4, topY + 5.5);
  ctx.closePath();
  ctx.fill();

  // Warm shimmering window reflection directly on the fjord water beneath
  const refl = ctx.createRadialGradient(
    x + w * 0.5,
    quayY + 12,
    2,
    x + w * 0.5,
    quayY + 12,
    w * 0.48,
  );
  refl.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
  refl.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = refl;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, quayY + 12, Math.max(8, w * 0.48), 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawChristmasMarketStall(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  stripeA: string,
  stripeB: string,
  snowCol: string,
): void {
  const topY = baseY - h;
  const counterY = baseY - h * 0.4;
  ctx.save();

  // Warm glowing stall interior halo
  const halo = ctx.createRadialGradient(
    x + w * 0.5,
    topY + h * 0.45,
    4,
    x + w * 0.5,
    topY + h * 0.45,
    w * 0.7,
  );
  halo.addColorStop(0, 'rgba(254, 240, 138, 0.54)');
  halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x + w * 0.5, topY + h * 0.45, Math.max(10, w * 0.7), 0, Math.PI * 2);
  ctx.fill();

  // Back timber wall & glowing warm market interior
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 4, topY + 10, w - 8, h * 0.55);
  ctx.fillStyle = 'rgba(217, 119, 6, 0.45)';
  ctx.fillRect(x + 4, topY + 10, w - 8, h * 0.25);

  // Wooden counter front
  ctx.fillStyle = '#7c4a2d';
  ctx.fillRect(x + 2, counterY, w - 4, baseY - counterY);
  ctx.fillStyle = '#5a321d';
  ctx.fillRect(x + 2, counterY, w - 4, 3);

  // Side posts
  ctx.fillStyle = '#5a321d';
  ctx.fillRect(x + 3, topY + 10, 3.5, h - 10);
  ctx.fillRect(x + w - 6.5, topY + 10, 3.5, h - 10);

  // Striped scalloped market stall awning
  const stripes = 6;
  const sw = (w + 6) / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 3 + i * sw;
    ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    ctx.beginPath();
    ctx.moveTo(sx, topY + 2);
    ctx.lineTo(sx + sw, topY + 2);
    ctx.lineTo(sx + sw, topY + 13);
    ctx.quadraticCurveTo(sx + sw * 0.5, topY + 17, sx, topY + 13);
    ctx.closePath();
    ctx.fill();
  }

  // Snow blanket resting atop the awning
  ctx.fillStyle = snowCol;
  ctx.beginPath();
  ctx.moveTo(x - 4, topY + 3);
  ctx.quadraticCurveTo(x + w * 0.5, topY - 4, x + w + 4, topY + 3);
  ctx.lineTo(x + w + 2, topY + 6);
  ctx.lineTo(x - 2, topY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Overdrawn spruce tree seeds spanning x: -72..612 so ±28px parallax never reveals gaps
const OVERDRAW_FAR_SPRUCE: readonly PineTreeSeed[] = [
  {x: -64, h: 34, w: 18, yOff: 2, tierCount: 4, shadeMix: 0.3},
  {x: -36, h: 40, w: 20, yOff: 0, tierCount: 4, shadeMix: 0.6},
  {x: -8, h: 30, w: 16, yOff: 4, tierCount: 3, shadeMix: 0.8},
  {x: 24, h: 36, w: 18, yOff: 2, tierCount: 4, shadeMix: 0.4},
  {x: 56, h: 30, w: 16, yOff: 4, tierCount: 3, shadeMix: 0.7},
  {x: 136, h: 28, w: 15, yOff: 5, tierCount: 3, shadeMix: 0.3},
  {x: 168, h: 34, w: 17, yOff: 3, tierCount: 4, shadeMix: 0.6},
  {x: 202, h: 26, w: 14, yOff: 7, tierCount: 3, shadeMix: 0.2},
  {x: 332, h: 26, w: 14, yOff: 7, tierCount: 3, shadeMix: 0.7},
  {x: 366, h: 34, w: 17, yOff: 3, tierCount: 4, shadeMix: 0.3},
  {x: 396, h: 38, w: 19, yOff: 1, tierCount: 4, shadeMix: 0.6},
  {x: 428, h: 30, w: 15, yOff: 5, tierCount: 3, shadeMix: 0.8},
  {x: 472, h: 36, w: 18, yOff: 2, tierCount: 4, shadeMix: 0.4},
  {x: 506, h: 40, w: 20, yOff: 0, tierCount: 4, shadeMix: 0.7},
  {x: 542, h: 34, w: 18, yOff: 2, tierCount: 4, shadeMix: 0.3},
  {x: 576, h: 38, w: 19, yOff: 1, tierCount: 4, shadeMix: 0.6},
  {x: 604, h: 32, w: 16, yOff: 3, tierCount: 3, shadeMix: 0.8},
];

const OVERDRAW_MID_SPRUCE: readonly PineTreeSeed[] = [
  {x: -68, h: 72, w: 36, yOff: 1, tierCount: 5, shadeMix: 0.3},
  {x: -36, h: 82, w: 38, yOff: 2, tierCount: 5, shadeMix: 0.65},
  {x: -4, h: 66, w: 32, yOff: 5, tierCount: 4, shadeMix: 0.85},
  {x: 28, h: 74, w: 36, yOff: 2, tierCount: 5, shadeMix: 0.4},
  {x: 142, h: 52, w: 26, yOff: 8, tierCount: 4, shadeMix: 0.65},
  {x: 172, h: 44, w: 23, yOff: 10, tierCount: 4, shadeMix: 0.3},
  {x: 376, h: 46, w: 24, yOff: 10, tierCount: 4, shadeMix: 0.6},
  {x: 406, h: 58, w: 29, yOff: 7, tierCount: 4, shadeMix: 0.35},
  {x: 440, h: 74, w: 36, yOff: 2, tierCount: 5, shadeMix: 0.75},
  {x: 474, h: 68, w: 34, yOff: 5, tierCount: 4, shadeMix: 0.25},
  {x: 508, h: 80, w: 38, yOff: 1, tierCount: 5, shadeMix: 0.55},
  {x: 544, h: 72, w: 36, yOff: 2, tierCount: 5, shadeMix: 0.8},
  {x: 580, h: 76, w: 36, yOff: 1, tierCount: 5, shadeMix: 0.4},
  {x: 610, h: 66, w: 32, yOff: 4, tierCount: 4, shadeMix: 0.7},
];

// Smooth organic alpine mountain ridgelines (spanning -90..630, ZERO sharp triangles!)
const FAR_VALLEY_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 186},
  {x: -20, y: 142},
  {x: 62, y: 164},
  {x: 144, y: 126},
  {x: 224, y: 158},
  {x: 312, y: 132},
  {x: 396, y: 162},
  {x: 486, y: 124},
  {x: 566, y: 154},
  {x: 634, y: 178},
];

const MID_VALLEY_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 196},
  {x: 16, y: 148},
  {x: 112, y: 178},
  {x: 218, y: 138},
  {x: 318, y: 172},
  {x: 422, y: 144},
  {x: 528, y: 176},
  {x: 634, y: 152},
];

// ============================================================================
// STADIUM #1: `alpine_morning` — AUTHENTIC MOUNTAIN VALLEY FOOTBALL GROUND
// ============================================================================

export function renderRealWorldAlpineMorning(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Crisp Alpine Morning Sky, Soft Sun Glow & Volumetric Clouds ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#2196e3', '#7dd3fc', '#e8f6ff');

  const sunX = 94 + parallax.skyX;
  const sunY = 104 + parallax.skyY;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 96);
  sunGlow.addColorStop(0, 'rgba(255, 253, 240, 0.94)');
  sunGlow.addColorStop(0.36, 'rgba(254, 249, 195, 0.44)');
  sunGlow.addColorStop(1, 'rgba(254, 249, 195, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 96, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time,
    parallax.skyX,
    parallax.skyY,
    'rgba(255, 255, 255, 0.92)',
    'rgba(186, 230, 253, 0.56)',
    0.88,
  );

  // --- LAYER 2 (0.20x): Smooth Organic Curved Misty Alpine Mountain Ridges ---
  drawOrganicBezierMountainRange(ctx, w, {
    knots: FAR_VALLEY_KNOTS,
    baseY: standBaseY - 46,
    parX: parallax.mountainsX * 0.72,
    parY: parallax.mountainsY * 0.7,
    sunTop: '#ffffff',
    sunBot: '#dbeafe',
    shadeTop: '#b7d6f2',
    shadeBot: '#93bde2',
    ridgeGlow: 'rgba(255, 255, 255, 0.65)',
    mistColor: 'rgba(232, 246, 255, 0.62)',
    mistHeight: 42,
    sunSide: -1,
  });

  drawOrganicBezierMountainRange(ctx, w, {
    knots: MID_VALLEY_KNOTS,
    baseY: standBaseY - 30,
    parX: parallax.mountainsX,
    parY: parallax.mountainsY,
    sunTop: '#ffffff',
    sunBot: '#e2f1fd',
    shadeTop: '#9ec5e8',
    shadeBot: '#7ca9d4',
    ridgeGlow: 'rgba(255, 255, 255, 0.72)',
    mistColor: 'rgba(236, 247, 255, 0.56)',
    mistHeight: 34,
    sunSide: -1,
  });

  // --- LAYER 3 (0.42x): Dense Snow-Dusted Spruce Woods & Off-Center Alpine Clubhouse ---
  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 44 + parallax.architectureY * 0.5,
    standBaseY + 14,
    parallax.architectureX * 0.65,
    15,
    '#f8fcff',
    '#dceefb',
    'rgba(255, 255, 255, 0.88)',
  );

  drawStorybookPineCluster(
    ctx,
    OVERDRAW_FAR_SPRUCE,
    standBaseY - 42 + parallax.architectureY * 0.6,
    parallax.architectureX * 0.75,
    {
      foliageDark: '#4a7a8a',
      foliageMid: '#5f919e',
      foliageLight: '#76a6b2',
      snowLit: '#f8fcff',
      snowShadow: '#cde6f7',
      trunk: '#526573',
      alpha: 0.84,
    },
  );

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 26 + parallax.architectureY,
    pitchTopY + 16,
    parallax.architectureX,
    11,
    '#ffffff',
    '#e2f0fa',
    'rgba(255, 255, 255, 0.94)',
  );

  // Quaint asymmetric off-center hillside alpine football clubhouse/chalet on the left slope
  drawSwissChalet(ctx, {
    x: 42 + parallax.architectureX,
    baseY: standBaseY - 12 + parallax.architectureY,
    w: 92,
    h: 50,
    timberLit: '#9c6844',
    timberDark: '#69422a',
    plasterLower: '#e8eff5',
    roofCol: '#6b332d',
    snowCol: '#ffffff',
    windowGlow: '#fef08a',
    windowHalo: 'rgba(254, 240, 138, 0.36)',
    hasBalcony: true,
    chimneySide: 1,
    smokeSeed: 0.18,
    time,
  });

  // Rich organic spruce woods flanking the valley (denser stepped grove on the right slope!)
  drawStorybookPineCluster(
    ctx,
    OVERDRAW_MID_SPRUCE,
    standBaseY - 12 + parallax.architectureY,
    parallax.architectureX,
    {
      foliageDark: '#1d4d4f',
      foliageMid: '#26635c',
      foliageLight: '#33786a',
      snowLit: '#ffffff',
      snowShadow: '#c7e2f5',
      trunk: '#4a3b32',
    },
  );

  // --- LAYER 4 (0.72x): Wooden Bleachers, Cheering Crowd, Picket Fences, Dugout & Bunting ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawStorybookBleachers(ctx, {
    x: -56 + pX,
    yBot: standBaseY + 8 + pY,
    w: 132,
    h: 36,
    rows: 4,
    plankLit: '#d8e3ee',
    plankDark: '#9fb3c8',
    riserCol: '#6b7f96',
    railCol: '#64748b',
    snowEdge: '#ffffff',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: 168 + pX,
    yBot: standBaseY + 10 + pY,
    w: 204,
    h: 44,
    rows: 4,
    plankLit: '#d8e3ee',
    plankDark: '#9fb3c8',
    riserCol: '#6b7f96',
    railCol: '#64748b',
    snowEdge: '#ffffff',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: 478 + pX,
    yBot: standBaseY + 8 + pY,
    w: 126,
    h: 36,
    rows: 4,
    plankLit: '#d8e3ee',
    plankDark: '#9fb3c8',
    riserCol: '#6b7f96',
    railCol: '#64748b',
    snowEdge: '#ffffff',
    showSpectators: true,
    time: cheerTime,
  });

  // White picket fence railings following the snowbank
  drawSnowbankFence(ctx, 80 + pX, 164 + pX, standBaseY + 8 + pY, 15, '#f8fafc', '#94a3b8', '#ffffff');
  drawSnowbankFence(ctx, 376 + pX, 408 + pX, standBaseY + 8 + pY, 15, '#f8fafc', '#94a3b8', '#ffffff');

  // Asymmetric snow-topped wooden dugout booth on the right touchline
  drawDugoutBooth(ctx, 412 + pX, standBaseY + 10 + pY, 62, 34, '#8d9eb0', '#5e7085', '#ffffff', '#475569');

  // Sagging crimson, warm gold & teal festive bunting spanning generous overdraw (-64..604)
  drawFestiveBunting(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    66,
    6,
    '#6b4532',
    '#9a6b50',
    '#ffffff',
    ['#dc2626', '#f59e0b', '#0d9488'],
    'rgba(71, 85, 105, 0.72)',
  );

  // Preserve 2027 Holiday Cup tournament atmosphere progression (Stages 2–5)
  const crisp = p.crispWinterBlend ?? 0;
  const tw = p.twilightAuroraBlend ?? 0;
  const fa = p.finalArenaBlend ?? 0;

  if (crisp > 0.01) {
    ctx.save();
    ctx.globalAlpha = crisp * 0.18;
    drawSkyGradient(ctx, w, pitchTopY + 30, '#0284c7', '#7dd3fc', '#f0f9ff');
    ctx.restore();
  }
  if (tw > 0.01) {
    ctx.save();
    const duskGrad = ctx.createLinearGradient(0, 0, 0, pitchTopY + 34);
    duskGrad.addColorStop(0, `rgba(15, 23, 42, ${0.82 * tw})`);
    duskGrad.addColorStop(0.45, `rgba(49, 46, 129, ${0.64 * tw})`);
    duskGrad.addColorStop(0.8, `rgba(88, 28, 135, ${0.42 * tw})`);
    duskGrad.addColorStop(1, `rgba(30, 58, 95, ${0.26 * tw})`);
    ctx.fillStyle = duskGrad;
    ctx.fillRect(0, 0, w, pitchTopY + 34);
    drawTwinklingStars(ctx, 210, time, 20, tw * 0.8);
    drawAuroraCurtains(ctx, w, 86, time, tw, false);
    ctx.restore();
  }
  if (fa > 0.01) {
    ctx.save();
    const nightGrad = ctx.createLinearGradient(0, 0, 0, pitchTopY + 34);
    nightGrad.addColorStop(0, `rgba(9, 13, 22, ${0.88 * fa})`);
    nightGrad.addColorStop(0.5, `rgba(23, 37, 84, ${0.72 * fa})`);
    nightGrad.addColorStop(1, `rgba(30, 27, 75, ${0.46 * fa})`);
    ctx.fillStyle = nightGrad;
    ctx.fillRect(0, 0, w, pitchTopY + 34);
    drawSoftLightCone(ctx, 42 + pX * 0.5, 82, w * 0.34, pitchTopY + 120, 92, time, 0, fa, '251, 191, 36', '254, 240, 138');
    drawSoftLightCone(ctx, w - 42 + pX * 0.5, 82, w * 0.66, pitchTopY + 120, 92, time, Math.PI * 0.7, fa, '251, 191, 36', '254, 240, 138');
    ctx.restore();
  }

  drawGoalContrastVeil(
    ctx,
    w,
    pitchTopY,
    'rgba(224, 242, 254, 0)',
    tw > 0.3 || fa > 0.3 ? 'rgba(15, 23, 42, 0.34)' : 'rgba(241, 245, 249, 0.28)',
  );
}

// ============================================================================
// STADIUM #2: `frosty_crisp_dawn` — AUTHENTIC SWISS ALPINE SKI VILLAGE AT SUNRISE
// ============================================================================

const DAWN_FAR_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 178},
  {x: -14, y: 138},
  {x: 78, y: 162},
  {x: 176, y: 132},
  {x: 274, y: 168},
  {x: 374, y: 128},
  {x: 472, y: 158},
  {x: 562, y: 134},
  {x: 634, y: 174},
];

const DAWN_MID_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 194},
  {x: 24, y: 152},
  {x: 134, y: 184},
  {x: 256, y: 154},
  {x: 364, y: 182},
  {x: 476, y: 146},
  {x: 586, y: 176},
  {x: 634, y: 162},
];

export function renderRealWorldFrostyDawn(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Pastel Rose-Gold-to-Frost-Blue Sunrise Sky & Volumetric Dawn Clouds ---
  const skyGrad = ctx.createLinearGradient(0, 0, 0, pitchTopY + 44);
  skyGrad.addColorStop(0, '#4f6d9e');
  skyGrad.addColorStop(0.36, '#c4839f');
  skyGrad.addColorStop(0.72, '#f2b1a8');
  skyGrad.addColorStop(1, '#fde6c2');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, pitchTopY + 44);

  const sunX = 294 + parallax.skyX;
  const sunY = Math.max(106, standBaseY - 120 + parallax.skyY);
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 152);
  sunHalo.addColorStop(0, 'rgba(255, 251, 235, 0.94)');
  sunHalo.addColorStop(0.34, 'rgba(253, 224, 130, 0.46)');
  sunHalo.addColorStop(0.68, 'rgba(244, 155, 174, 0.22)');
  sunHalo.addColorStop(1, 'rgba(244, 155, 174, 0)');
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 152, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time,
    parallax.skyX,
    parallax.skyY,
    'rgba(255, 244, 235, 0.86)',
    'rgba(216, 138, 162, 0.46)',
    0.84,
  );

  // --- LAYER 2 (0.20x): Smooth Organic Curved Misty Dawn Mountain Ridges ---
  drawOrganicBezierMountainRange(ctx, w, {
    knots: DAWN_FAR_KNOTS,
    baseY: standBaseY - 40,
    parX: parallax.mountainsX * 0.72,
    parY: parallax.mountainsY * 0.7,
    sunTop: '#fff3ec',
    sunBot: '#f8cbc6',
    shadeTop: '#b77694',
    shadeBot: '#8b5779',
    ridgeGlow: 'rgba(255, 241, 235, 0.66)',
    mistColor: 'rgba(255, 232, 224, 0.56)',
    mistHeight: 38,
    sunSide: 1,
  });

  drawOrganicBezierMountainRange(ctx, w, {
    knots: DAWN_MID_KNOTS,
    baseY: standBaseY - 24,
    parX: parallax.mountainsX,
    parY: parallax.mountainsY,
    sunTop: '#fff7ed',
    sunBot: '#f6d1c6',
    shadeTop: '#a46482',
    shadeBot: '#764566',
    ridgeGlow: 'rgba(255, 237, 213, 0.68)',
    mistColor: 'rgba(255, 238, 230, 0.5)',
    mistHeight: 30,
    sunSide: 1,
  });

  // --- LAYER 3 (0.42x): Asymmetric Terraced Swiss Chalets, Arched Snowy Footbridge & Spruce Groves ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 32 + aY,
    pitchTopY + 16,
    aX,
    12,
    '#fff5f2',
    '#edd4d8',
    'rgba(255, 255, 255, 0.88)',
  );

  // Frosted spruce groves tucked behind and between the Swiss village terraces
  const dawnSpruce: PineTreeSeed[] = [
    {x: -66, h: 68, w: 34, yOff: 2, tierCount: 5, shadeMix: 0.3},
    {x: -34, h: 78, w: 36, yOff: 0, tierCount: 5, shadeMix: 0.6},
    {x: 158, h: 52, w: 26, yOff: 6, tierCount: 4, shadeMix: 0.4},
    {x: 184, h: 44, w: 22, yOff: 9, tierCount: 4, shadeMix: 0.75},
    {x: 264, h: 42, w: 21, yOff: 10, tierCount: 3, shadeMix: 0.5},
    {x: 400, h: 56, w: 28, yOff: 5, tierCount: 4, shadeMix: 0.35},
    {x: 546, h: 76, w: 36, yOff: 1, tierCount: 5, shadeMix: 0.65},
    {x: 582, h: 68, w: 34, yOff: 3, tierCount: 4, shadeMix: 0.3},
    {x: 612, h: 62, w: 30, yOff: 5, tierCount: 4, shadeMix: 0.8},
  ];
  drawStorybookPineCluster(ctx, dawnSpruce, standBaseY - 16 + aY, aX, {
    foliageDark: '#36415c',
    foliageMid: '#4c5b78',
    foliageLight: '#647694',
    snowLit: '#fff4f2',
    snowShadow: '#e4c4cf',
    trunk: '#4a3539',
  });

  // Left Hillside Terrace: taller 2-story Swiss chalet stepped beside a smaller lower ski-shop chalet
  drawSwissChalet(ctx, {
    x: -16 + aX,
    baseY: standBaseY - 10 + aY,
    w: 94,
    h: 64,
    timberLit: '#a86b45',
    timberDark: '#6e4228',
    plasterLower: '#f3e5dc',
    roofCol: '#7f2f45',
    snowCol: '#fff5f2',
    windowGlow: '#fef08a',
    windowHalo: 'rgba(253, 224, 71, 0.44)',
    hasBalcony: true,
    chimneySide: 1,
    smokeSeed: 0.14,
    time,
  });

  drawSwissChalet(ctx, {
    x: 80 + aX,
    baseY: standBaseY - 4 + aY,
    w: 66,
    h: 44,
    timberLit: '#b87d56',
    timberDark: '#7b4d31',
    roofCol: '#693444',
    snowCol: '#fff5f2',
    windowGlow: '#fde68a',
    windowHalo: 'rgba(253, 224, 71, 0.38)',
    hasBalcony: false,
    chimneySide: 0,
    time,
  });

  // Center-Right Alpine Stream Ravine: Arched Snowy Wooden Footbridge!
  drawArchedSnowyFootbridge(
    ctx,
    296 + aX,
    standBaseY - 10 + aY,
    94,
    18,
    '#9a6140',
    '#663d27',
    '#fff5f2',
    '#7ab8d8',
    '#3f6c91',
  );

  // Far-Right Hillside: broad low-slung Swiss wood-shingle lodge (distinctly asymmetric!)
  drawSwissChalet(ctx, {
    x: 422 + aX,
    baseY: standBaseY - 6 + aY,
    w: 112,
    h: 48,
    timberLit: '#965c3b',
    timberDark: '#5e3622',
    plasterLower: '#f0dfd6',
    roofCol: '#5e3148',
    snowCol: '#fff5f2',
    windowGlow: '#fef08a',
    windowHalo: 'rgba(253, 224, 71, 0.44)',
    hasBalcony: true,
    chimneySide: -1,
    smokeSeed: 0.62,
    time,
  });

  // --- LAYER 4 (0.72x): Timber Lodge Terrace Bleachers, Spectators, Fences & Dawn Bunting ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawStorybookBleachers(ctx, {
    x: -54 + pX,
    yBot: standBaseY + 8 + pY,
    w: 136,
    h: 36,
    rows: 4,
    plankLit: '#c98a63',
    plankDark: '#8c583a',
    riserCol: '#543326',
    railCol: '#f3d7da',
    snowEdge: '#fff1f2',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: 148 + pX,
    yBot: standBaseY + 10 + pY,
    w: 226,
    h: 42,
    rows: 4,
    plankLit: '#c98a63',
    plankDark: '#8c583a',
    riserCol: '#543326',
    railCol: '#f3d7da',
    snowEdge: '#fff1f2',
    showSpectators: true,
    time: cheerTime,
  });

  drawSnowbankFence(ctx, 86 + pX, 144 + pX, standBaseY + 8 + pY, 15, '#fff1f2', '#c0929d', '#ffffff');
  drawSnowbankFence(ctx, 378 + pX, 422 + pX, standBaseY + 8 + pY, 15, '#fff1f2', '#c0929d', '#ffffff');
  drawDugoutBooth(ctx, 426 + pX, standBaseY + 10 + pY, 64, 34, '#9c6444', '#693f28', '#fff1f2', '#fde68a');
  drawSnowbankFence(ctx, 494 + pX, w + 64 + pX, standBaseY + 8 + pY, 15, '#fff1f2', '#c0929d', '#ffffff');

  drawFestiveBunting(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    62,
    6,
    '#6e4230',
    '#a3664c',
    '#fff1f2',
    ['#e11d48', '#fbbf24', '#38bdf8'],
    'rgba(100, 52, 68, 0.62)',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(255, 241, 242, 0)', 'rgba(254, 215, 170, 0.28)');
}

// ============================================================================
// STADIUM #3: `cozy_sunset_peaks` — AUTHENTIC MOUNTAIN PASS LOOKOUT AT SUNSET
// ============================================================================

const SUNSET_FAR_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 184},
  {x: -8, y: 136},
  {x: 94, y: 168},
  {x: 198, y: 126},
  {x: 304, y: 162},
  {x: 410, y: 132},
  {x: 508, y: 164},
  {x: 590, y: 138},
  {x: 634, y: 174},
];

const SUNSET_MID_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 194},
  {x: 34, y: 146},
  {x: 142, y: 180},
  {x: 266, y: 148},
  {x: 382, y: 176},
  {x: 492, y: 142},
  {x: 634, y: 174},
];

function drawGrandStonePassLodge(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  time: number,
): void {
  const mainW = 114;
  const mainH = 68;
  const topY = baseY - mainH;
  const peakY = Math.max(88, topY - 34);
  const wingX = x + mainW - 6;
  const wingW = 54;
  const wingH = 48;
  const wingTopY = baseY - wingH;

  ctx.save();
  // Stone hearth chimney + soft curling chimney smoke
  const chimX = x + 22;
  const chimY = Math.max(84, peakY + 2);
  drawSoftSmokePlume(ctx, chimX + 6, chimY, time, 0.26, 'rgba(255, 237, 213,');
  ctx.fillStyle = '#5c4b52';
  ctx.fillRect(chimX, chimY, 12, 30);
  ctx.fillStyle = '#786269';
  ctx.fillRect(chimX, chimY, 6, 30);
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.ellipse(chimX + 6, chimY, 7.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Right attached timber-and-stone lodge side wing
  ctx.fillStyle = '#8a5337';
  ctx.fillRect(wingX, wingTopY, wingW, wingH + 4);
  ctx.fillStyle = '#62535c';
  ctx.fillRect(wingX, wingTopY + wingH * 0.56, wingW, wingH * 0.44 + 4);
  // Wing pitched roof + snow cap
  ctx.fillStyle = '#592329';
  ctx.beginPath();
  ctx.moveTo(wingX - 4, wingTopY + 3);
  ctx.lineTo(wingX + wingW * 0.46, wingTopY - 18);
  ctx.lineTo(wingX + wingW + 7, wingTopY + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.moveTo(wingX - 4, wingTopY + 2);
  ctx.lineTo(wingX + wingW * 0.46, wingTopY - 19.5);
  ctx.lineTo(wingX + wingW + 8, wingTopY + 2);
  ctx.lineTo(wingX + wingW + 5, wingTopY + 6);
  ctx.lineTo(wingX + wingW * 0.46, wingTopY - 13);
  ctx.lineTo(wingX - 2, wingTopY + 6);
  ctx.closePath();
  ctx.fill();

  drawMullionedWindow(
    ctx,
    wingX + 12,
    wingTopY + 9,
    12,
    13,
    '#fef08a',
    'rgba(251, 191, 36, 0.5)',
    '#4a2818',
    true,
  );
  drawMullionedWindow(
    ctx,
    wingX + 31,
    wingTopY + 9,
    12,
    13,
    '#fde047',
    'rgba(251, 191, 36, 0.46)',
    '#4a2818',
    true,
  );

  // Main grand mountain pass lodge body: rough-hewn stone lower story + warm timber upper story
  ctx.fillStyle = '#9e623d';
  ctx.fillRect(x, topY, mainW, mainH + 4);
  ctx.fillStyle = '#6c5a63';
  ctx.fillRect(x, topY + mainH * 0.52, mainW, mainH * 0.48 + 4);
  ctx.fillStyle = '#50404a';
  ctx.globalAlpha = 0.55;
  ctx.fillRect(x + mainW * 0.74, topY, mainW * 0.26, mainH + 4);
  ctx.globalAlpha = 1;

  // Subtle painted stone ashlar blocks along lower wall
  ctx.fillStyle = 'rgba(255, 237, 213, 0.14)';
  for (let row = 0; row < 3; row++) {
    const sy = topY + mainH * 0.56 + row * 9;
    for (let col = 0; col < 5; col++) {
      const sx = x + 6 + col * 20 + (row % 2) * 8;
      if (sx + 14 < x + mainW - 4) {
        ctx.fillRect(sx, sy, 14, 6);
      }
    }
  }

  // Timber gable
  ctx.fillStyle = '#a86a43';
  ctx.beginPath();
  ctx.moveTo(x - 1, topY + 2);
  ctx.lineTo(x + mainW * 0.5, peakY + 4);
  ctx.lineTo(x + mainW + 1, topY + 2);
  ctx.closePath();
  ctx.fill();

  // Glowing arched mountain lodge windows (3 upper, 2 large grand arched hearth windows below)
  for (let i = 0; i < 3; i++) {
    drawMullionedWindow(
      ctx,
      x + 14 + i * 32,
      topY + 10,
      15,
      16,
      '#fef08a',
      'rgba(251, 191, 36, 0.54)',
      '#4a2818',
      true,
    );
  }
  drawMullionedWindow(
    ctx,
    x + 20,
    topY + mainH * 0.58,
    22,
    20,
    '#fef08a',
    'rgba(251, 191, 36, 0.58)',
    '#3d241b',
    true,
  );
  drawMullionedWindow(
    ctx,
    x + 64,
    topY + mainH * 0.58,
    22,
    20,
    '#fde047',
    'rgba(251, 191, 36, 0.54)',
    '#3d241b',
    true,
  );

  // Steep snow-laden overhanging main lodge roof
  ctx.fillStyle = '#6b2226';
  ctx.beginPath();
  ctx.moveTo(x - 10, topY + 6);
  ctx.lineTo(x + mainW * 0.5, peakY);
  ctx.lineTo(x + mainW + 10, topY + 6);
  ctx.lineTo(x + mainW + 6, topY + 11);
  ctx.lineTo(x + mainW * 0.5, peakY + 7);
  ctx.lineTo(x - 6, topY + 11);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.moveTo(x - 11, topY + 5);
  ctx.lineTo(x + mainW * 0.5, peakY - 1.5);
  ctx.lineTo(x + mainW + 11, topY + 5);
  ctx.quadraticCurveTo(x + mainW * 0.76, topY + 11, x + mainW * 0.5, peakY + 6);
  ctx.quadraticCurveTo(x + mainW * 0.24, topY + 11, x - 11, topY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderRealWorldCozySunset(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Rich Amber, Apricot & Soft Violet Alpenglow Sunset Sky ---
  const skyGrad = ctx.createLinearGradient(0, 0, 0, pitchTopY + 46);
  skyGrad.addColorStop(0, '#462452');
  skyGrad.addColorStop(0.38, '#b54e4b');
  skyGrad.addColorStop(0.74, '#ee9658');
  skyGrad.addColorStop(1, '#fde0a6');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, pitchTopY + 46);

  const sunX = 334 + parallax.skyX;
  const sunY = Math.max(110, standBaseY - 118 + parallax.skyY);
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 172);
  sunGrad.addColorStop(0, 'rgba(255, 250, 224, 0.94)');
  sunGrad.addColorStop(0.34, 'rgba(251, 146, 60, 0.52)');
  sunGrad.addColorStop(0.72, 'rgba(217, 107, 67, 0.22)');
  sunGrad.addColorStop(1, 'rgba(217, 107, 67, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 172, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time,
    parallax.skyX,
    parallax.skyY,
    'rgba(254, 215, 170, 0.84)',
    'rgba(154, 65, 76, 0.44)',
    0.82,
  );

  // --- LAYER 2 (0.20x): Smooth Layered Golden-Haze Valley Ridges ---
  drawOrganicBezierMountainRange(ctx, w, {
    knots: SUNSET_FAR_KNOTS,
    baseY: standBaseY - 38,
    parX: parallax.mountainsX * 0.72,
    parY: parallax.mountainsY * 0.7,
    sunTop: '#ffedd5',
    sunBot: '#f3a16d',
    shadeTop: '#883f54',
    shadeBot: '#53263d',
    ridgeGlow: 'rgba(254, 215, 170, 0.65)',
    mistColor: 'rgba(251, 176, 114, 0.42)',
    mistHeight: 38,
    sunSide: 1,
  });

  drawOrganicBezierMountainRange(ctx, w, {
    knots: SUNSET_MID_KNOTS,
    baseY: standBaseY - 22,
    parX: parallax.mountainsX,
    parY: parallax.mountainsY,
    sunTop: '#fed7aa',
    sunBot: '#e38552',
    shadeTop: '#753349',
    shadeBot: '#431d32',
    ridgeGlow: 'rgba(255, 237, 213, 0.62)',
    mistColor: 'rgba(249, 168, 108, 0.36)',
    mistHeight: 30,
    sunSide: 1,
  });

  // --- LAYER 3 (0.42x): Asymmetric Grand Stone-and-Timber Lodge (Left) + Lookout Railings & Pines (Right) ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 28 + aY,
    pitchTopY + 16,
    aX,
    11,
    '#fde8d0',
    '#d4a088',
    'rgba(255, 247, 237, 0.85)',
  );

  // Asymmetric stepped sunset pine clusters (heavy natural mountain pine wood stepping down the right slope)
  const sunsetPines: PineTreeSeed[] = [
    {x: -64, h: 72, w: 34, yOff: 2, tierCount: 5, shadeMix: 0.3},
    {x: -36, h: 80, w: 38, yOff: 0, tierCount: 5, shadeMix: 0.65},
    {x: 162, h: 52, w: 26, yOff: 6, tierCount: 4, shadeMix: 0.4},
    {x: 372, h: 50, w: 25, yOff: 9, tierCount: 4, shadeMix: 0.6},
    {x: 406, h: 62, w: 30, yOff: 5, tierCount: 4, shadeMix: 0.35},
    {x: 444, h: 76, w: 36, yOff: 1, tierCount: 5, shadeMix: 0.75},
    {x: 482, h: 68, w: 33, yOff: 4, tierCount: 4, shadeMix: 0.25},
    {x: 518, h: 84, w: 40, yOff: 0, tierCount: 5, shadeMix: 0.55},
    {x: 556, h: 74, w: 36, yOff: 2, tierCount: 5, shadeMix: 0.8},
    {x: 594, h: 70, w: 34, yOff: 3, tierCount: 4, shadeMix: 0.4},
  ];
  drawStorybookPineCluster(ctx, sunsetPines, standBaseY - 12 + aY, aX, {
    foliageDark: '#2c303e',
    foliageMid: '#3f4554',
    foliageLight: '#565c6b',
    snowLit: '#ffedd5',
    snowShadow: '#c79687',
    trunk: '#3d241b',
  });

  // Grand asymmetric stone-and-timber mountain pass lodge perched on the left ridge
  drawGrandStonePassLodge(ctx, -10 + aX, standBaseY - 6 + aY, time);

  // Alpine pass lookout timber railing & trail signpost stepping down the right slope (NO cloned lodge!)
  const railY = standBaseY - 14 + aY;
  ctx.save();
  ctx.fillStyle = '#5c3624';
  for (let rx = 384 + aX; rx <= 548 + aX; rx += 22) {
    const slopeY = railY + (rx - (384 + aX)) * 0.04;
    ctx.fillRect(rx, slopeY - 14, 3.6, 18);
  }
  ctx.strokeStyle = '#7d4c33';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(382 + aX, railY - 12);
  ctx.lineTo(552 + aX, railY - 5);
  ctx.moveTo(382 + aX, railY - 5);
  ctx.lineTo(552 + aX, railY + 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffedd5';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(382 + aX, railY - 13.5);
  ctx.lineTo(552 + aX, railY - 6.5);
  ctx.stroke();

  // Quaint wooden alpine lookout signpost at the right crest
  const signX = 414 + aX;
  const signY = railY - 34;
  ctx.fillStyle = '#4e2b1b';
  ctx.fillRect(signX - 2, signY, 4, 38);
  ctx.fillStyle = '#a36841';
  ctx.beginPath();
  ctx.moveTo(signX - 16, signY + 5);
  ctx.lineTo(signX + 12, signY + 3);
  ctx.lineTo(signX + 18, signY + 7);
  ctx.lineTo(signX + 12, signY + 11);
  ctx.lineTo(signX - 16, signY + 11);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- LAYER 4 (0.72x): Wooden Bleachers, Picket Fences, Dugout & Warm Glowing String Lanterns ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawStorybookBleachers(ctx, {
    x: 158 + pX,
    yBot: standBaseY + 10 + pY,
    w: 224,
    h: 42,
    rows: 4,
    plankLit: '#b8764b',
    plankDark: '#7d4a2d',
    riserCol: '#45261c',
    railCol: '#fed7aa',
    snowEdge: '#ffedd5',
    showSpectators: true,
    time: cheerTime,
  });
  drawSnowbankFence(ctx, -60 + pX, 152 + pX, standBaseY + 8 + pY, 15, '#ffedd5', '#9c6a52', '#fff7ed');
  drawDugoutBooth(ctx, 392 + pX, standBaseY + 10 + pY, 60, 32, '#8c5332', '#57311d', '#ffedd5', '#fef08a');
  drawSnowbankFence(ctx, 458 + pX, w + 64 + pX, standBaseY + 8 + pY, 15, '#ffedd5', '#9c6a52', '#fff7ed');

  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    62,
    5,
    '#5c3422',
    ['#fef08a', '#fbbf24', '#fed7aa'],
    'rgba(254, 240, 138, 0.58)',
    time,
    '#ffedd5',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(254, 215, 170, 0)', 'rgba(70, 36, 82, 0.28)');
}

// ============================================================================
// STADIUM #4: `twilight_northern_aurora` — AUTHENTIC NORDIC COASTAL VILLAGE
// ============================================================================

const FJORD_CLIFF_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 174},
  {x: 6, y: 132},
  {x: 108, y: 170},
  {x: 204, y: 146},
  {x: 294, y: 186},
  {x: 388, y: 142},
  {x: 494, y: 128},
  {x: 590, y: 162},
  {x: 634, y: 178},
];

export function renderRealWorldTwilightAurora(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;
  const fjordY = standBaseY - 38;

  // --- LAYER 1 (0.08x): Deep Nordic Twilight Sky, Stars & Swaying Emerald/Violet Aurora ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#060e24', '#152250', '#382569');
  drawTwinklingStars(ctx, 210, time, 34, 0.88);
  drawAuroraCurtains(ctx, w, 82 + parallax.skyY, time, 1.0, true);

  // --- LAYER 2 (0.20x): Smooth Snow-Mantled Coastal Fjord Cliffs & Reflective Twilight Water ---
  drawOrganicBezierMountainRange(ctx, w, {
    knots: FJORD_CLIFF_KNOTS,
    baseY: fjordY + 6,
    parX: parallax.mountainsX,
    parY: parallax.mountainsY,
    sunTop: '#cbd5e1',
    sunBot: '#5c85b5',
    shadeTop: '#1d3460',
    shadeBot: '#0f1c3a',
    ridgeGlow: 'rgba(110, 231, 183, 0.36)',
    mistColor: 'rgba(42, 74, 118, 0.44)',
    mistHeight: 32,
    sunSide: -1,
  });

  // Reflective twilight fjord water catching aurora shimmer & harbor reflections
  const waterTopY = fjordY + parallax.mountainsY;
  const fjordGrad = ctx.createLinearGradient(0, waterTopY, 0, standBaseY + 18);
  fjordGrad.addColorStop(0, '#0b1933');
  fjordGrad.addColorStop(0.55, '#113a4a');
  fjordGrad.addColorStop(1, '#081426');
  ctx.fillStyle = fjordGrad;
  ctx.fillRect(-80, waterTopY, w + 160, standBaseY - waterTopY + 24);

  for (let r = 0; r < 9; r++) {
    const ry = waterTopY + 4 + r * 4.6;
    const rx =
      ((r * 74 + Math.sin(time * 1.35 + r) * 20 + parallax.mountainsX * 0.6) % (w + 80)) - 40;
    ctx.fillStyle =
      r % 3 === 0
        ? 'rgba(52, 211, 153, 0.3)'
        : r % 3 === 1
          ? 'rgba(192, 132, 252, 0.24)'
          : 'rgba(254, 240, 138, 0.22)';
    ctx.fillRect(rx, ry, 38 + (r % 3) * 16, 1.8);
  }

  // --- LAYER 3 (0.42x): Staggered Crimson & Ochre Scandinavian Boathouses, Quay & Nordic Pines ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const quayY = fjordY + 12 + aY;

  // Snow-covered Nordic coastal pines tucked behind the boathouse quays
  const nordicPines: PineTreeSeed[] = [
    {x: -66, h: 66, w: 32, yOff: 2, tierCount: 4, shadeMix: 0.3},
    {x: 158, h: 48, w: 24, yOff: 4, tierCount: 4, shadeMix: 0.6},
    {x: 184, h: 42, w: 21, yOff: 7, tierCount: 3, shadeMix: 0.35},
    {x: 406, h: 52, w: 26, yOff: 5, tierCount: 4, shadeMix: 0.7},
    {x: 534, h: 72, w: 34, yOff: 1, tierCount: 5, shadeMix: 0.45},
    {x: 568, h: 64, w: 32, yOff: 3, tierCount: 4, shadeMix: 0.8},
    {x: 602, h: 58, w: 28, yOff: 5, tierCount: 4, shadeMix: 0.3},
  ];
  drawStorybookPineCluster(ctx, nordicPines, standBaseY - 16 + aY, aX, {
    foliageDark: '#0b192c',
    foliageMid: '#132a42',
    foliageLight: '#1c3e59',
    snowLit: '#a7f3d0',
    snowShadow: '#3b6d85',
    trunk: '#0f172a',
  });

  // Left Coastal Quay: Staggered cluster of 3 crimson & ochre Scandinavian boathouses (varied widths/heights!)
  drawScandinavianBoathouse(
    ctx,
    -28 + aX,
    quayY,
    56,
    46,
    '#9e2a2b',
    '#6d1a1b',
    '#1e293b',
    '#d1fae5',
    '#e2e8f0',
    time,
    true,
  );
  drawScandinavianBoathouse(
    ctx,
    34 + aX,
    quayY + 3,
    46,
    38,
    '#c57b27',
    '#8c5316',
    '#1e293b',
    '#d1fae5',
    '#f8fafc',
    time,
    false,
  );
  drawScandinavianBoathouse(
    ctx,
    86 + aX,
    quayY + 1,
    58,
    50,
    '#8f2429',
    '#5e1519',
    '#1e293b',
    '#d1fae5',
    '#e2e8f0',
    time,
    true,
  );

  // Subtle bobbing moored Nordic wooden dory floating in the center-right fjord channel
  const boatX = 338 + aX * 0.85;
  const boatY = quayY + 10 + Math.sin(time * 1.9) * 1.2;
  ctx.save();
  ctx.fillStyle = '#5c3b28';
  ctx.beginPath();
  ctx.moveTo(boatX - 20, boatY - 2);
  ctx.lineTo(boatX + 22, boatY - 2);
  ctx.lineTo(boatX + 15, boatY + 5);
  ctx.lineTo(boatX - 14, boatY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(boatX - 2, boatY - 2);
  ctx.lineTo(boatX - 2, boatY - 22);
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(boatX + 4, boatY - 6, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Far-Right Quay: Tall ochre harbor warehouse + smaller crimson fish-shed (asymmetric!)
  drawScandinavianBoathouse(
    ctx,
    432 + aX,
    quayY + 1,
    66,
    54,
    '#b86d23',
    '#7d4814',
    '#1e293b',
    '#d1fae5',
    '#f8fafc',
    time,
    true,
  );
  drawScandinavianBoathouse(
    ctx,
    504 + aX,
    quayY + 4,
    48,
    40,
    '#9e2a2b',
    '#6d1a1b',
    '#1e293b',
    '#d1fae5',
    '#e2e8f0',
    time,
    false,
  );

  // --- LAYER 4 (0.72x): Weathered Waterfront Bleachers, Harbor Railing & Twilight String Lights ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 8 + pY,
    pitchTopY + 14,
    pX,
    7,
    '#cce6f4',
    '#6483a3',
    'rgba(167, 243, 208, 0.55)',
  );

  drawStorybookBleachers(ctx, {
    x: 150 + pX,
    yBot: standBaseY + 10 + pY,
    w: 240,
    h: 38,
    rows: 4,
    plankLit: '#647991',
    plankDark: '#3f5066',
    riserCol: '#18253b',
    railCol: '#99f6e4',
    snowEdge: '#d1fae5',
    showSpectators: true,
    time: cheerTime,
  });

  drawSnowbankFence(ctx, -64 + pX, 144 + pX, standBaseY + 8 + pY, 14, '#cbd5e1', '#475569', '#d1fae5');
  drawSnowbankFence(ctx, 396 + pX, w + 64 + pX, standBaseY + 8 + pY, 14, '#cbd5e1', '#475569', '#d1fae5');

  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    62,
    5,
    '#334155',
    ['#fef08a', '#6ee7b7', '#fde68a'],
    'rgba(254, 240, 138, 0.54)',
    time,
    '#d1fae5',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(9, 13, 22, 0.34)');
}

// ============================================================================
// STADIUM #5: `starlit_midnight_snow` — AUTHENTIC EUROPEAN WINTER TOWN SQUARE
// ============================================================================

const MIDNIGHT_HILLS_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 198},
  {x: 28, y: 168},
  {x: 146, y: 190},
  {x: 268, y: 162},
  {x: 392, y: 188},
  {x: 514, y: 164},
  {x: 634, y: 194},
];

function drawHalfTimberTownhouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  wallLit: string,
  wallShade: string,
  roofCol: string,
  snowCol: string,
  steppedGable: boolean,
): void {
  const topY = baseY - h;
  const peakY = Math.max(92, topY - h * 0.38);
  ctx.save();
  ctx.fillStyle = wallLit;
  ctx.fillRect(x, topY, w, h + 4);
  ctx.fillStyle = wallShade;
  ctx.fillRect(x + w * 0.72, topY, w * 0.28, h + 4);

  if (steppedGable) {
    // Classic European stepped brick/timber townhouse gable
    ctx.fillStyle = wallLit;
    const steps = 4;
    for (let s = 0; s < steps; s++) {
      const frac = s / steps;
      const sw = w * (1 - frac * 0.72);
      const sy = topY - (s + 1) * ((topY - peakY) / steps);
      ctx.fillRect(x + (w - sw) * 0.5, sy, sw, (topY - peakY) / steps + 2);
      ctx.fillStyle = snowCol;
      ctx.fillRect(x + (w - sw) * 0.5 - 1, sy - 1.5, sw + 2, 2.2);
      ctx.fillStyle = wallLit;
    }
  } else {
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(x - 5, topY + 2);
    ctx.lineTo(x + w * 0.5, peakY);
    ctx.lineTo(x + w + 5, topY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = snowCol;
    ctx.beginPath();
    ctx.moveTo(x - 6, topY + 2);
    ctx.lineTo(x + w * 0.5, peakY - 1.5);
    ctx.lineTo(x + w + 6, topY + 2);
    ctx.lineTo(x + w + 3, topY + 5);
    ctx.lineTo(x + w * 0.5, peakY + 4.5);
    ctx.lineTo(x - 3, topY + 5);
    ctx.closePath();
    ctx.fill();
  }

  // Half-timber framing strips
  ctx.strokeStyle = '#111a33';
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, topY + h * 0.45);
  ctx.lineTo(x + w, topY + h * 0.45);
  ctx.moveTo(x + w * 0.5, topY);
  ctx.lineTo(x + w * 0.5, baseY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Glowing attic & story windows
  const cols = w >= 66 ? 3 : 2;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 8 + (c + 0.5) * ((w - 16) / cols) - 5;
      const wy = topY + 10 + r * (h * 0.42);
      drawMullionedWindow(
        ctx,
        wx,
        wy,
        10,
        13,
        (r + c) % 2 === 0 ? '#fef08a' : '#fde047',
        'rgba(251, 191, 36, 0.42)',
        '#111a33',
        false,
      );
    }
  }
  // Glowing warm attic dormer window
  drawMullionedWindow(
    ctx,
    x + w * 0.5 - 4.5,
    peakY + (topY - peakY) * 0.42,
    9,
    10,
    '#fef9c3',
    'rgba(254, 240, 138, 0.46)',
    '#111a33',
    true,
  );
  ctx.restore();
}

export function renderRealWorldStarlitMidnight(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Deep Starry Midnight Sky, Crescent Moon Glow & Subtle Night Clouds ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#040a1a', '#0f1c3d', '#243c73');
  drawTwinklingStars(ctx, 224, time, 42, 0.94);

  const moonX = 452 + parallax.skyX;
  const moonY = 106 + parallax.skyY;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 68);
  moonHalo.addColorStop(0, 'rgba(226, 232, 240, 0.46)');
  moonHalo.addColorStop(1, 'rgba(147, 197, 253, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#091532';
  ctx.beginPath();
  ctx.arc(moonX + 6.2, moonY - 3.2, 13.2, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time * 0.7,
    parallax.skyX,
    parallax.skyY,
    'rgba(148, 179, 219, 0.22)',
    'rgba(15, 28, 61, 0.26)',
    0.72,
  );

  // --- LAYER 2 (0.20x): Smooth Organic Misty Moonlit Snowy Hills ---
  drawOrganicBezierMountainRange(ctx, w, {
    knots: MIDNIGHT_HILLS_KNOTS,
    baseY: standBaseY + 6,
    parX: parallax.mountainsX,
    parY: parallax.mountainsY,
    sunTop: '#324d80',
    sunBot: '#1d325c',
    shadeTop: '#1a2c54',
    shadeBot: '#101d3b',
    ridgeGlow: 'rgba(191, 219, 254, 0.34)',
    mistColor: 'rgba(30, 52, 96, 0.48)',
    mistHeight: 34,
    sunSide: 1,
  });

  // --- LAYER 3 (0.42x): Asymmetric European Winter Town Skyline ---
  // (Left Stone Clocktower + Stepped-Gable Townhouse | Right Twin Gothic Cathedral Spires + Guildhouse | Striped Market Stalls)
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const townBaseY = standBaseY + 2 + aY;

  // 1. Far-left stepped-gable half-timbered townhouse
  drawHalfTimberTownhouse(
    ctx,
    -38 + aX,
    townBaseY,
    84,
    92,
    '#2a3d66',
    '#192644',
    '#10182e',
    '#dbeafe',
    true,
  );

  // 2. Left-center illuminated stone historic town clocktower (strictly below y: 78!)
  const ctX = 94 + aX;
  const ctW = 54;
  const ctTopY = Math.max(134, townBaseY - 144);
  const ctSpireY = Math.max(82, ctTopY - 46);
  ctx.save();
  ctx.fillStyle = '#25365c';
  ctx.fillRect(ctX - ctW * 0.5, ctTopY, ctW, townBaseY - ctTopY + 4);
  ctx.fillStyle = '#15213d';
  ctx.fillRect(ctX + ctW * 0.16, ctTopY, ctW * 0.34, townBaseY - ctTopY + 4);
  // Cornice & snow-rimmed slate spire
  ctx.fillStyle = '#384c78';
  ctx.fillRect(ctX - ctW * 0.54, ctTopY - 3, ctW * 1.08, 4.5);
  ctx.fillStyle = '#19294d';
  ctx.beginPath();
  ctx.moveTo(ctX - ctW * 0.54, ctTopY - 1);
  ctx.lineTo(ctX, ctSpireY);
  ctx.lineTo(ctX + ctW * 0.54, ctTopY - 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(219, 234, 254, 0.52)';
  ctx.beginPath();
  ctx.moveTo(ctX - ctW * 0.54, ctTopY - 1);
  ctx.lineTo(ctX, ctSpireY);
  ctx.lineTo(ctX - ctW * 0.12, ctTopY - 1);
  ctx.closePath();
  ctx.fill();

  // Illuminated golden town clock face
  const clkY = ctTopY + 26;
  const clkR = 13.5;
  const clkGlow = ctx.createRadialGradient(ctX, clkY, 4, ctX, clkY, clkR * 1.9);
  clkGlow.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
  clkGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = clkGlow;
  ctx.beginPath();
  ctx.arc(ctX, clkY, clkR * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(ctX, clkY, clkR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Clock hands near midnight
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ctX, clkY);
  ctx.lineTo(ctX - 1.5, clkY - clkR * 0.58);
  ctx.moveTo(ctX, clkY);
  ctx.lineTo(ctX - clkR * 0.35, clkY - clkR * 0.65);
  ctx.stroke();

  // Arched stone clocktower windows
  drawMullionedWindow(ctx, ctX - 7, ctTopY + 54, 14, 20, '#fde047', 'rgba(251, 191, 36, 0.42)', '#111a33', true);
  ctx.restore();

  // 3. Center-left cozy low steep-roofed bakery townhouse
  drawHalfTimberTownhouse(
    ctx,
    126 + aX,
    townBaseY,
    66,
    66,
    '#304570',
    '#1e2e52',
    '#141e38',
    '#dbeafe',
    false,
  );

  // 4. Right-center Twin Gothic Cathedral Spires & Glowing Rose Window (asymmetric position x ~ 388!)
  const cathX = 386 + aX;
  ctx.save();
  ctx.fillStyle = '#18274d';
  ctx.fillRect(cathX - 54, townBaseY - 122, 108, 128);
  ctx.fillStyle = '#101b38';
  ctx.fillRect(cathX + 16, townBaseY - 122, 38, 128);

  // Gothic pediment gable
  ctx.fillStyle = '#203361';
  ctx.beginPath();
  ctx.moveTo(cathX - 32, townBaseY - 120);
  ctx.lineTo(cathX, townBaseY - 152);
  ctx.lineTo(cathX + 32, townBaseY - 120);
  ctx.closePath();
  ctx.fill();

  for (const sgn of [-1, 1]) {
    const sx = cathX + sgn * 42;
    const towerTopY = Math.max(146, townBaseY - 152);
    const spirePeakY = Math.max(82, towerTopY - 56);

    ctx.fillStyle = '#1b2d57';
    ctx.fillRect(sx - 13, towerTopY, 26, townBaseY - towerTopY + 6);
    ctx.fillStyle = '#0f1b38';
    ctx.fillRect(sx + 2, towerTopY, 11, townBaseY - towerTopY + 6);

    drawMullionedWindow(
      ctx,
      sx - 4.5,
      towerTopY + 12,
      9,
      20,
      '#fef08a',
      'rgba(254, 240, 138, 0.46)',
      '#0f172a',
      true,
    );

    ctx.fillStyle = '#223666';
    ctx.beginPath();
    ctx.moveTo(sx - 15, towerTopY + 2);
    ctx.lineTo(sx, spirePeakY);
    ctx.lineTo(sx + 15, towerTopY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(219, 234, 254, 0.54)';
    ctx.beginPath();
    ctx.moveTo(sx - 15, towerTopY + 2);
    ctx.lineTo(sx, spirePeakY);
    ctx.lineTo(sx - 4, towerTopY + 2);
    ctx.closePath();
    ctx.fill();
  }

  // Luminous cathedral rose window
  const roseY = townBaseY - 96;
  const roseHalo = ctx.createRadialGradient(cathX, roseY, 4, cathX, roseY, 26);
  roseHalo.addColorStop(0, 'rgba(254, 240, 138, 0.78)');
  roseHalo.addColorStop(0.55, 'rgba(251, 191, 36, 0.28)');
  roseHalo.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = roseHalo;
  ctx.beginPath();
  ctx.arc(cathX, roseY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(cathX, roseY, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. Far-right steep-roofed half-timbered guildhouse
  drawHalfTimberTownhouse(
    ctx,
    452 + aX,
    townBaseY,
    86,
    84,
    '#273961',
    '#162340',
    '#10182e',
    '#dbeafe',
    false,
  );
  drawHalfTimberTownhouse(
    ctx,
    538 + aX,
    townBaseY,
    76,
    74,
    '#2c406b',
    '#192644',
    '#141e38',
    '#dbeafe',
    true,
  );

  // 6. Snow-topped wooden Christmas Market Stalls with striped awnings!
  drawChristmasMarketStall(ctx, 18 + aX, townBaseY + 2, 76, 38, '#dc2626', '#fef3c7', '#e2e8f0');
  drawChristmasMarketStall(ctx, 434 + aX, townBaseY + 2, 78, 38, '#15803d', '#fef3c7', '#e2e8f0');

  // --- LAYER 4 (0.72x): Snowy Bleachers, Cheering Spectators, Garlands & Wrought-Iron Streetlamps ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 8 + pY,
    pitchTopY + 14,
    pX,
    6,
    '#dbeafe',
    '#94a3b8',
    'rgba(248, 250, 252, 0.72)',
  );

  drawStorybookBleachers(ctx, {
    x: 152 + pX,
    yBot: standBaseY + 10 + pY,
    w: 236,
    h: 38,
    rows: 4,
    plankLit: '#6b7e99',
    plankDark: '#43536b',
    riserCol: '#1c2842',
    railCol: '#cbd5e1',
    snowEdge: '#e2e8f0',
    showSpectators: true,
    time: cheerTime,
  });

  // Festive evergreen square garlands draped between wrought-iron streetlamps
  const lampXs = [-38, 56, 152, 392, 488, 582];
  ctx.save();
  for (let i = 0; i < lampXs.length - 1; i++) {
    const x0 = lampXs[i] + pX;
    const x1 = lampXs[i + 1] + pX;
    const gy = standBaseY - 40 + pY;
    const midX = (x0 + x1) * 0.5;
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, gy);
    ctx.quadraticCurveTo(midX, gy + 18, x1, gy);
    ctx.stroke();

    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Tiny warm fairy lights along evergreen garland
    for (let b = 1; b <= 3; b++) {
      const u = b / 4;
      const bx = x0 + (x1 - x0) * u;
      const by = gy + 36 * u * (1 - u);
      ctx.fillStyle = b % 2 === 0 ? '#fef08a' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Ornate dark wrought-iron European streetlamps casting soft warm radial halos
  for (let i = 0; i < lampXs.length; i++) {
    const lx = lampXs[i] + pX;
    const topY = standBaseY - 56 + pY;
    const flicker = 0.92 + 0.08 * Math.sin(time * 4.2 + i * 1.7);

    const halo = ctx.createRadialGradient(lx, topY, 3, lx, topY, 40);
    halo.addColorStop(0, `rgba(254, 240, 138, ${(0.78 * flicker).toFixed(2)})`);
    halo.addColorStop(0.45, `rgba(251, 191, 36, ${(0.28 * flicker).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, topY, 40, 0, Math.PI * 2);
    ctx.fill();

    // Ornate wrought-iron lamppost shaft & bracket curls
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(lx - 2, topY + 6, 4, standBaseY + 10 + pY - topY);
    ctx.fillRect(lx - 4.5, standBaseY + 4 + pY, 9, 6);
    ctx.fillStyle = '#fef9c3';
    traceRoundedBox(ctx, lx - 4.4, topY - 4, 8.8, 10.5, 2, 1);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(lx - 7, topY - 4);
    ctx.lineTo(lx, topY - 10.5);
    ctx.lineTo(lx + 7, topY - 4);
    ctx.closePath();
    ctx.fill();
  }

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(9, 13, 22, 0.36)');
}

// ============================================================================
// STADIUM #6: `candy_cane_wonderland` — FESTIVE CHRISTMAS MARKET FAIRGROUND
// ============================================================================

const CANDY_FAR_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 194},
  {x: 12, y: 158},
  {x: 126, y: 184},
  {x: 244, y: 152},
  {x: 362, y: 180},
  {x: 478, y: 150},
  {x: 586, y: 176},
  {x: 634, y: 188},
];

const CANDY_MID_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 204},
  {x: 42, y: 170},
  {x: 174, y: 196},
  {x: 306, y: 168},
  {x: 438, y: 194},
  {x: 564, y: 166},
  {x: 634, y: 192},
];

function drawPeppermintCarouselPavilion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  h: number,
  time: number,
): void {
  const halfW = w * 0.5;
  const eaveY = baseY - h * 0.64;
  const spireY = Math.max(88, baseY - h);
  const deckY = baseY - 11;

  ctx.save();
  // Warm ambient fairground lantern glow enveloping the carousel pavilion
  const pavGlow = ctx.createRadialGradient(
    cx,
    eaveY + 18,
    8,
    cx,
    eaveY + 18,
    halfW * 1.45,
  );
  pavGlow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
  pavGlow.addColorStop(0.6, 'rgba(251, 191, 36, 0.18)');
  pavGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = pavGlow;
  ctx.beginPath();
  ctx.arc(cx, eaveY + 18, Math.max(10, halfW * 1.45), 0, Math.PI * 2);
  ctx.fill();

  // Warm illuminated interior carousel drum
  const intGrad = ctx.createLinearGradient(cx, eaveY, cx, deckY);
  intGrad.addColorStop(0, '#fef08a');
  intGrad.addColorStop(0.55, '#fbbf24');
  intGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = intGrad;
  ctx.fillRect(cx - halfW * 0.84, eaveY + 4, w * 0.84, deckY - eaveY - 2);

  // Shaded decorative center carousel column
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(cx - 8, eaveY + 5, 16, deckY - eaveY - 4);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(cx - 3, eaveY + 5, 6, deckY - eaveY - 4);

  // Brass carousel poles & gently bobbing silhouettes of painted carousel horses
  const horseCols = ['#ffffff', '#fecdd3', '#fef3c7', '#e0f2fe'];
  for (let i = 0; i < 4; i++) {
    const phase = (time * 0.72 + i * 0.25) % 1;
    const angle = phase * Math.PI * 2;
    const hx = cx + Math.sin(angle) * (halfW * 0.66);
    const bob = Math.sin(time * 3.8 + i * 1.6) * 3.2;
    const hy = eaveY + (deckY - eaveY) * 0.56 + bob;
    const frontFactor = 0.72 + 0.28 * Math.cos(angle);

    // Slender brass carousel pole
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.88)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx, eaveY + 5);
    ctx.lineTo(hx, deckY);
    ctx.stroke();

    // Painted wooden carousel horse silhouette
    ctx.save();
    ctx.globalAlpha = frontFactor;
    ctx.fillStyle = horseCols[i % horseCols.length];
    ctx.beginPath();
    ctx.ellipse(hx, hy, 7.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(hx + (Math.cos(angle) >= 0 ? 4 : -7), hy - 6, 3.2, 5.5);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(hx - 2.6, hy - 2.5, 5.2, 2.5);
    ctx.restore();
  }

  // Painted wooden carousel deck plinth with crimson & cream trim
  ctx.fillStyle = '#9f1d2c';
  ctx.fillRect(cx - halfW * 0.94, deckY, w * 0.94, baseY - deckY + 4);
  ctx.fillStyle = '#fff5eb';
  ctx.fillRect(cx - halfW * 0.96, deckY - 1.5, w * 0.96, 3.2);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cx - halfW * 0.92, deckY + 4, w * 0.92, 2);

  // Curved striped peppermint conical canopy built with smooth quadratic ribs
  const gores = 6;
  const canopyLeft = cx - halfW * 1.06;
  const canopyW = w * 1.06;
  for (let g = 0; g < gores; g++) {
    const x0 = canopyLeft + (g / gores) * canopyW;
    const x1 = canopyLeft + ((g + 1) / gores) * canopyW;
    ctx.fillStyle = g % 2 === 0 ? '#dc2626' : '#fff7ed';
    ctx.beginPath();
    ctx.moveTo(cx, spireY + 7);
    ctx.quadraticCurveTo((cx + x0) * 0.5, eaveY - 8, x0, eaveY + 2);
    ctx.lineTo(x1, eaveY + 2);
    ctx.quadraticCurveTo((cx + x1) * 0.5, eaveY - 8, cx, spireY + 7);
    ctx.closePath();
    ctx.fill();
  }

  // Soft snow frosting resting along the upper canopy slopes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.moveTo(cx, spireY + 6);
  ctx.quadraticCurveTo(cx - halfW * 0.52, eaveY - 10, canopyLeft + 2, eaveY + 1);
  ctx.quadraticCurveTo(cx - halfW * 0.42, eaveY - 2, cx, spireY + 15);
  ctx.quadraticCurveTo(cx + halfW * 0.42, eaveY - 2, canopyLeft + canopyW - 2, eaveY + 1);
  ctx.quadraticCurveTo(cx + halfW * 0.52, eaveY - 10, cx, spireY + 6);
  ctx.closePath();
  ctx.fill();

  // Scalloped crimson-and-gold canopy fascia with glowing warm canopy lights
  const scallops = 8;
  const scW = canopyW / scallops;
  for (let s = 0; s < scallops; s++) {
    const sx = canopyLeft + s * scW;
    ctx.fillStyle = s % 2 === 0 ? '#b91c1c' : '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(sx, eaveY + 1);
    ctx.lineTo(sx + scW, eaveY + 1);
    ctx.lineTo(sx + scW, eaveY + 8);
    ctx.quadraticCurveTo(sx + scW * 0.5, eaveY + 13, sx, eaveY + 8);
    ctx.closePath();
    ctx.fill();

    // Glowing golden canopy bulb
    const bx = sx + scW * 0.5;
    const by = eaveY + 5.5;
    const twinkle = 0.78 + 0.22 * Math.sin(time * 4.4 + s * 1.1);
    ctx.fillStyle = `rgba(254, 249, 195, ${twinkle.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden carousel spire finial
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cx - 2, spireY, 4, 9);
  ctx.beginPath();
  ctx.arc(cx, spireY, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawArtisanBakeryCottage(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  wallLit: string,
  wallShade: string,
  roofCol: string,
  awningA: string,
  awningB: string,
  time: number,
  smokeSeed: number,
): void {
  const topY = baseY - h;
  const peakY = Math.max(92, topY - h * 0.44);

  ctx.save();
  // Cozy warm bakery chimney + curling sweet steam plume
  const chimX = x + w * 0.7;
  const chimY = Math.max(90, peakY + 4);
  drawSoftSmokePlume(ctx, chimX + 4, chimY, time, smokeSeed, 'rgba(255, 247, 237,');
  ctx.fillStyle = '#7c4a32';
  ctx.fillRect(chimX, chimY, 8.5, 22);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(chimX + 4.2, chimY, 5.4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm plastered/brick artisan bakery walls
  ctx.fillStyle = wallLit;
  ctx.fillRect(x, topY, w, h + 4);
  ctx.fillStyle = wallShade;
  ctx.fillRect(x + w * 0.72, topY, w * 0.28, h + 4);

  // Gable wall
  ctx.fillStyle = wallLit;
  ctx.beginPath();
  ctx.moveTo(x - 1, topY + 2);
  ctx.lineTo(x + w * 0.5, peakY + 5);
  ctx.lineTo(x + w + 1, topY + 2);
  ctx.closePath();
  ctx.fill();

  // Upper cozy attic paned window
  drawMullionedWindow(
    ctx,
    x + w * 0.5 - 6.5,
    topY + 6,
    13,
    13,
    '#fef08a',
    'rgba(254, 240, 138, 0.52)',
    '#6b3a24',
    true,
  );

  // Glowing lower shopfront display windows beneath striped bakery awning
  const shopY = topY + h * 0.5;
  const shopH = Math.max(14, h * 0.36);
  drawMullionedWindow(
    ctx,
    x + 9,
    shopY + 4,
    w * 0.38,
    shopH,
    '#fef08a',
    'rgba(251, 191, 36, 0.54)',
    '#5c311d',
    false,
  );
  drawMullionedWindow(
    ctx,
    x + w * 0.54,
    shopY + 4,
    w * 0.34,
    shopH,
    '#fde047',
    'rgba(251, 191, 36, 0.48)',
    '#5c311d',
    true,
  );

  // Striped red-and-cream artisan shopfront awning
  const stripes = 6;
  const sw = (w - 8) / stripes;
  for (let s = 0; s < stripes; s++) {
    const sx = x + 4 + s * sw;
    ctx.fillStyle = s % 2 === 0 ? awningA : awningB;
    ctx.beginPath();
    ctx.moveTo(sx, shopY - 2);
    ctx.lineTo(sx + sw, shopY - 2);
    ctx.lineTo(sx + sw, shopY + 6);
    ctx.quadraticCurveTo(sx + sw * 0.5, shopY + 9, sx, shopY + 6);
    ctx.closePath();
    ctx.fill();
  }

  // Steep pitched roof with frosted scalloped snow eaves
  ctx.fillStyle = roofCol;
  ctx.beginPath();
  ctx.moveTo(x - 8, topY + 5);
  ctx.lineTo(x + w * 0.5, peakY);
  ctx.lineTo(x + w + 8, topY + 5);
  ctx.lineTo(x + w + 5, topY + 10);
  ctx.lineTo(x + w * 0.5, peakY + 7);
  ctx.lineTo(x - 5, topY + 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x - 9, topY + 4);
  ctx.lineTo(x + w * 0.5, peakY - 1.5);
  ctx.lineTo(x + w + 9, topY + 4);
  const scallops = 5;
  for (let b = scallops; b >= 1; b--) {
    const bx1 = x - 9 + (b / scallops) * (w + 18);
    const bx0 = x - 9 + ((b - 1) / scallops) * (w + 18);
    ctx.quadraticCurveTo((bx0 + bx1) * 0.5, topY + 12, bx0, topY + 5);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderRealWorldCandyWonderland(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Soft Pastel Winter Twilight Sky & Warm Golden Clouds ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#5ca4d4', '#e8b5c8', '#fff2e4');

  const glowX = 276 + parallax.skyX;
  const glowY = Math.max(106, standBaseY - 116 + parallax.skyY);
  const skyHalo = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, 168);
  skyHalo.addColorStop(0, 'rgba(255, 250, 230, 0.88)');
  skyHalo.addColorStop(0.42, 'rgba(253, 224, 150, 0.38)');
  skyHalo.addColorStop(1, 'rgba(244, 175, 198, 0)');
  ctx.fillStyle = skyHalo;
  ctx.beginPath();
  ctx.arc(glowX, glowY, 168, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time,
    parallax.skyX,
    parallax.skyY,
    'rgba(255, 250, 238, 0.92)',
    'rgba(232, 165, 186, 0.44)',
    0.88,
  );

  // --- LAYER 2 (0.20x): Smooth Rolling Snow-Covered Valley Hills & Rose-Cream Mist ---
  drawOrganicBezierMountainRange(ctx, w, {
    knots: CANDY_FAR_KNOTS,
    baseY: standBaseY - 38,
    parX: parallax.mountainsX * 0.72,
    parY: parallax.mountainsY * 0.7,
    sunTop: '#fff7f5',
    sunBot: '#f9d5df',
    shadeTop: '#d49cb4',
    shadeBot: '#b67d9a',
    ridgeGlow: 'rgba(255, 252, 245, 0.7)',
    mistColor: 'rgba(255, 236, 236, 0.62)',
    mistHeight: 40,
    sunSide: -1,
  });

  drawOrganicBezierMountainRange(ctx, w, {
    knots: CANDY_MID_KNOTS,
    baseY: standBaseY - 22,
    parX: parallax.mountainsX,
    parY: parallax.mountainsY,
    sunTop: '#ffffff',
    sunBot: '#fce7f0',
    shadeTop: '#c98ea9',
    shadeBot: '#a8718d',
    ridgeGlow: 'rgba(255, 255, 255, 0.76)',
    mistColor: 'rgba(255, 241, 242, 0.56)',
    mistHeight: 32,
    sunSide: -1,
  });

  // --- LAYER 3 (0.42x): Asymmetric Christmas Market Fairground ---
  // (Striped Peppermint Carousel Pavilion Left | Staggered Artisan Bakery Cottages Right | Snow-Dusted Spruce Trees)
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 30 + aY,
    pitchTopY + 16,
    aX,
    11,
    '#ffffff',
    '#f7dde4',
    'rgba(255, 255, 255, 0.94)',
  );

  // Far and mid snow-dusted fairground spruce clusters framing the carousel and bakeries
  drawStorybookPineCluster(ctx, OVERDRAW_FAR_SPRUCE, standBaseY - 36 + aY * 0.65, aX * 0.75, {
    foliageDark: '#2c6b63',
    foliageMid: '#3c8579',
    foliageLight: '#529e90',
    snowLit: '#ffffff',
    snowShadow: '#f9d5e2',
    trunk: '#6e4733',
    alpha: 0.86,
  });

  const fairSpruce: PineTreeSeed[] = [
    {x: -64, h: 68, w: 34, yOff: 2, tierCount: 5, shadeMix: 0.3},
    {x: 158, h: 52, w: 26, yOff: 6, tierCount: 4, shadeMix: 0.5},
    {x: 184, h: 42, w: 22, yOff: 10, tierCount: 4, shadeMix: 0.8},
    {x: 334, h: 48, w: 24, yOff: 8, tierCount: 4, shadeMix: 0.35},
    {x: 544, h: 72, w: 36, yOff: 1, tierCount: 5, shadeMix: 0.65},
    {x: 580, h: 64, w: 32, yOff: 4, tierCount: 4, shadeMix: 0.3},
    {x: 610, h: 58, w: 28, yOff: 5, tierCount: 4, shadeMix: 0.75},
  ];
  drawStorybookPineCluster(ctx, fairSpruce, standBaseY - 12 + aY, aX, {
    foliageDark: '#1e5c52',
    foliageMid: '#2a7567',
    foliageLight: '#3b8f7e',
    snowLit: '#ffffff',
    snowShadow: '#f5cddc',
    trunk: '#5e3c29',
  });

  // Far-left festive cocoa market stall for seamless horizontal overdraw
  drawChristmasMarketStall(ctx, -56 + aX, standBaseY - 4 + aY, 68, 36, '#dc2626', '#fff7ed', '#ffffff');

  // Left Flank Hero Landmark: Striped Peppermint Carousel Pavilion with glowing golden canopy lights!
  drawPeppermintCarouselPavilion(ctx, 84 + aX, standBaseY - 4 + aY, 126, 98, time);

  // Right Flank Asymmetric Staggered Artisan Bakery Cottages with frosted scalloped roofs!
  drawArtisanBakeryCottage(
    ctx,
    356 + aX,
    standBaseY - 6 + aY,
    88,
    58,
    '#d99357',
    '#a36434',
    '#b92b3b',
    '#dc2626',
    '#ffffff',
    time,
    0.22,
  );
  drawArtisanBakeryCottage(
    ctx,
    450 + aX,
    standBaseY - 2 + aY,
    102,
    70,
    '#c77f45',
    '#915628',
    '#8f2235',
    '#15803d',
    '#fff7ed',
    time,
    0.66,
  );

  // --- LAYER 4 (0.72x): Painted Festive Bleachers, Cheering Spectators, White Railings & Fairy Lights ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawStorybookBleachers(ctx, {
    x: -54 + pX,
    yBot: standBaseY + 8 + pY,
    w: 126,
    h: 36,
    rows: 4,
    plankLit: '#fff7ed',
    plankDark: '#e6c8d2',
    riserCol: '#b83244',
    railCol: '#f43f5e',
    snowEdge: '#ffffff',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: 158 + pX,
    yBot: standBaseY + 10 + pY,
    w: 224,
    h: 42,
    rows: 4,
    plankLit: '#fff7ed',
    plankDark: '#e6c8d2',
    riserCol: '#b83244',
    railCol: '#f43f5e',
    snowEdge: '#ffffff',
    showSpectators: true,
    time: cheerTime,
  });

  drawSnowbankFence(ctx, 76 + pX, 154 + pX, standBaseY + 8 + pY, 15, '#ffffff', '#e2b4c4', '#ffffff');
  drawSnowbankFence(ctx, 386 + pX, 412 + pX, standBaseY + 8 + pY, 15, '#ffffff', '#e2b4c4', '#ffffff');
  drawDugoutBooth(ctx, 416 + pX, standBaseY + 10 + pY, 62, 34, '#c73446', '#8f2130', '#ffffff', '#fef08a');
  drawSnowbankFence(ctx, 482 + pX, w + 68 + pX, standBaseY + 8 + pY, 15, '#ffffff', '#e2b4c4', '#ffffff');

  // Warm glowing fairy lights strung across painted holiday timber posts
  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    64,
    6,
    '#7c4a2d',
    ['#fef08a', '#fbbf24', '#fff7ed', '#fda4af'],
    'rgba(254, 240, 138, 0.62)',
    time,
    '#ffffff',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(255, 241, 242, 0)', 'rgba(255, 248, 245, 0.28)');
}

// ============================================================================
// STADIUM #7: `glacier_ice_cavern` — ARCTIC RESEARCH & VAULTED BLUE ICE GROTTO
// (STRICTLY smooth curved bezierCurveTo ice vaults — ZERO jagged triangles!)
// ============================================================================

function drawSmoothVaultedIceArch(
  ctx: CanvasRenderingContext2D,
  w: number,
  topY: number,
  archApexY: number,
  sideDropY: number,
  baseY: number,
  parX: number,
  parY: number,
  fillTop: string,
  fillBot: string,
  rimHighlight: string,
): void {
  const leftX = -86 + parX;
  const rightX = w + 86 + parX;
  const cx = w * 0.5 + parX;
  const safeTop = Math.max(0, topY);
  const apexY = Math.max(82, archApexY + parY);
  const dropY = sideDropY + parY;
  const yBot = baseY + parY;

  ctx.save();
  const grad = ctx.createLinearGradient(0, safeTop, 0, yBot);
  grad.addColorStop(0, fillTop);
  grad.addColorStop(1, fillBot);
  ctx.fillStyle = grad;

  // Sweeping vaulted blue ice ceiling + curved side cavern pillars using smooth cubic beziers ONLY
  ctx.beginPath();
  ctx.moveTo(leftX, safeTop);
  ctx.lineTo(rightX, safeTop);
  ctx.lineTo(rightX, yBot);
  ctx.lineTo(w - 36 + parX, yBot);
  ctx.bezierCurveTo(
    w - 64 + parX,
    yBot - (yBot - dropY) * 0.55,
    w - 28 + parX,
    dropY + 28,
    w - 76 + parX,
    dropY - 12,
  );
  ctx.bezierCurveTo(
    cx + 150,
    apexY + 4,
    cx + 76,
    apexY - 4,
    cx,
    apexY,
  );
  ctx.bezierCurveTo(
    cx - 76,
    apexY - 4,
    cx - 150,
    apexY + 4,
    76 + parX,
    dropY - 12,
  );
  ctx.bezierCurveTo(
    28 + parX,
    dropY + 28,
    64 + parX,
    yBot - (yBot - dropY) * 0.55,
    36 + parX,
    yBot,
  );
  ctx.lineTo(leftX, yBot);
  ctx.closePath();
  ctx.fill();

  // Soft translucent aqua specular highlight tracing the curved ice vault rim
  ctx.strokeStyle = rimHighlight;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(36 + parX, yBot - 6);
  ctx.bezierCurveTo(
    64 + parX,
    yBot - (yBot - dropY) * 0.55,
    28 + parX,
    dropY + 28,
    76 + parX,
    dropY - 12,
  );
  ctx.bezierCurveTo(
    cx - 150,
    apexY + 4,
    cx - 76,
    apexY - 4,
    cx,
    apexY,
  );
  ctx.bezierCurveTo(
    cx + 76,
    apexY - 4,
    cx + 150,
    apexY + 4,
    w - 76 + parX,
    dropY - 12,
  );
  ctx.bezierCurveTo(
    w - 28 + parX,
    dropY + 28,
    w - 64 + parX,
    yBot - (yBot - dropY) * 0.55,
    w - 36 + parX,
    yBot - 6,
  );
  ctx.stroke();
  ctx.restore();
}

function drawArcticResearchOutpost(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  time: number,
): void {
  const deckY = baseY - 14;
  const topY = deckY - h;
  const roofPeakY = Math.max(92, topY - 22);

  ctx.save();
  // Warm stove chimney smoke curling gently into the blue grotto air
  const chimX = x + w * 0.72;
  drawSoftSmokePlume(ctx, chimX + 4, roofPeakY + 4, time, 0.34, 'rgba(224, 242, 254,');
  ctx.fillStyle = '#475569';
  ctx.fillRect(chimX, roofPeakY + 5, 7, 22);

  // Weather station mast & spinning anemometer cup on the left eaves
  const mastX = x + 16;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(mastX, topY + 2);
  ctx.lineTo(mastX, Math.max(88, roofPeakY - 14));
  ctx.stroke();
  const spinW = 6 * Math.cos(time * 3.6);
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(mastX - spinW, Math.max(91, roofPeakY - 11));
  ctx.lineTo(mastX + spinW, Math.max(91, roofPeakY - 11));
  ctx.stroke();

  // Sturdy wooden Arctic piling deck supports
  ctx.fillStyle = '#4f3322';
  for (let i = 0; i < 4; i++) {
    const px = x + 6 + (i / 3) * (w - 12);
    ctx.fillRect(px - 2, deckY, 4, baseY - deckY + 4);
  }
  ctx.fillStyle = '#8b5a3c';
  ctx.fillRect(x - 8, deckY - 3, w + 16, 4.5);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x - 8, deckY - 4.5, w + 16, 2);

  // Insulated cedar-and-slate research outpost body
  ctx.fillStyle = '#9c623d';
  ctx.fillRect(x, topY, w, h);
  ctx.fillStyle = '#6c4228';
  ctx.fillRect(x + w * 0.72, topY, w * 0.28, h);
  // Subtle crimson expedition accent band
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(x, topY + h - 8, w, 4.5);

  // Warm glowing amber-gold outpost research windows
  drawMullionedWindow(ctx, x + 10, topY + 10, 17, 15, '#fef08a', 'rgba(251, 191, 36, 0.58)', '#4a2818', false);
  drawMullionedWindow(ctx, x + 34, topY + 10, 17, 15, '#fde047', 'rgba(251, 191, 36, 0.54)', '#4a2818', false);
  if (w >= 82) {
    drawMullionedWindow(ctx, x + 58, topY + 10, 15, 15, '#fef08a', 'rgba(251, 191, 36, 0.5)', '#4a2818', false);
  }

  // Sloped shed/gable expedition roof with soft snow blanket
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(x - 8, topY + 4);
  ctx.lineTo(x + w * 0.45, roofPeakY);
  ctx.lineTo(x + w + 8, topY + 4);
  ctx.lineTo(x + w + 5, topY + 9);
  ctx.lineTo(x + w * 0.45, roofPeakY + 6);
  ctx.lineTo(x - 5, topY + 9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.moveTo(x - 9, topY + 3);
  ctx.lineTo(x + w * 0.45, roofPeakY - 1.5);
  ctx.lineTo(x + w + 9, topY + 3);
  ctx.quadraticCurveTo(x + w * 0.65, topY + 8, x + w * 0.45, roofPeakY + 5);
  ctx.quadraticCurveTo(x + w * 0.25, topY + 8, x - 9, topY + 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawExpeditionViewingDeck(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  deckHeight: number,
  time: number,
): void {
  const deckY = baseY - deckHeight;
  ctx.save();
  // Cross-braced timber trestle pilings
  ctx.fillStyle = '#4e3120';
  const posts = Math.max(4, Math.round(w / 32));
  for (let i = 0; i <= posts; i++) {
    const px = x + (i / posts) * w;
    ctx.fillRect(px - 2, deckY, 4, deckHeight + 4);
    if (i < posts) {
      const nx = x + ((i + 1) / posts) * w;
      ctx.strokeStyle = 'rgba(78, 49, 32, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, deckY + 4);
      ctx.lineTo(nx, baseY);
      ctx.moveTo(nx, deckY + 4);
      ctx.lineTo(px, baseY);
      ctx.stroke();
    }
  }

  // Timber walkway beam + snow dusting
  ctx.fillStyle = '#94613f';
  ctx.fillRect(x - 4, deckY - 3, w + 8, 5);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(x - 4, deckY - 4.5, w + 8, 2);

  // Sturdy wooden viewing handrail + stanchions
  ctx.strokeStyle = '#7c4c2f';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(x - 2, deckY - 15);
  ctx.lineTo(x + w + 2, deckY - 15);
  ctx.moveTo(x - 2, deckY - 8);
  ctx.lineTo(x + w + 2, deckY - 8);
  ctx.stroke();
  for (let i = 0; i <= posts; i++) {
    const px = x + (i / posts) * w;
    ctx.fillStyle = '#6c4026';
    ctx.fillRect(px - 1.6, deckY - 16, 3.2, 14);
  }
  ctx.fillStyle = '#f0f9ff';
  ctx.fillRect(x - 2, deckY - 16.5, w + 4, 1.8);

  // Warm expedition lanterns perched along viewing deck stanchions
  for (let i = 0; i <= posts; i += 2) {
    const lx = x + (i / posts) * w;
    const ly = deckY - 22;
    const flicker = 0.88 + 0.12 * Math.sin(time * 3.8 + i * 1.9);
    const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 22);
    halo.addColorStop(0, `rgba(254, 240, 138, ${(0.72 * flicker).toFixed(2)})`);
    halo.addColorStop(0.55, `rgba(251, 191, 36, ${(0.24 * flicker).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, ly, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5c3420';
    ctx.fillRect(lx - 1.4, ly + 2, 2.8, 12);
    ctx.fillStyle = '#fef9c3';
    traceRoundedBox(ctx, lx - 3.2, ly - 3.5, 6.4, 7, 1.8, 1);
    ctx.fill();
  }
  ctx.restore();
}

export function renderRealWorldGlacierCavern(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Softly Illuminated Glacial Ice-Blue Vault Chamber Sky ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#07243a', '#0f5273', '#6ad0e6');

  // Soft vaulted ice skylight glow filtering down through curved glacier ceiling
  const skyCx = w * 0.5 + parallax.skyX;
  const skyCy = 128 + parallax.skyY;
  const vaultGlow = ctx.createRadialGradient(skyCx, skyCy, 14, skyCx, skyCy, 200);
  vaultGlow.addColorStop(0, 'rgba(224, 252, 255, 0.72)');
  vaultGlow.addColorStop(0.45, 'rgba(103, 232, 249, 0.34)');
  vaultGlow.addColorStop(1, 'rgba(14, 116, 144, 0)');
  ctx.fillStyle = vaultGlow;
  ctx.beginPath();
  ctx.arc(skyCx, skyCy, 200, 0, Math.PI * 2);
  ctx.fill();

  // --- LAYER 2 (0.20x): Smooth Sweeping Curved Translucent Ice Vault Arches (ZERO jagged triangles!) ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  // Deep background curved grotto gallery arch
  drawSmoothVaultedIceArch(
    ctx,
    w,
    0,
    114,
    176,
    standBaseY + 12,
    mX * 0.65,
    mY * 0.65,
    'rgba(10, 62, 92, 0.78)',
    'rgba(34, 166, 206, 0.48)',
    'rgba(224, 252, 255, 0.42)',
  );

  // Softly shimmering frozen ice-curtain cascade flowing down the smooth inner grotto wall
  ctx.save();
  for (const [cxRaw, cw] of [[208, 48], [326, 44]] as const) {
    const fx = cxRaw + mX * 0.75;
    const fTop = 140 + mY * 0.75;
    const fh = standBaseY - fTop + 10;
    const wfGrad = ctx.createLinearGradient(fx, fTop, fx, fTop + fh);
    wfGrad.addColorStop(0, 'rgba(224, 252, 255, 0.46)');
    wfGrad.addColorStop(0.55, 'rgba(103, 232, 249, 0.32)');
    wfGrad.addColorStop(1, 'rgba(236, 254, 255, 0.56)');
    ctx.fillStyle = wfGrad;
    ctx.beginPath();
    ctx.moveTo(fx - cw * 0.42, fTop);
    ctx.quadraticCurveTo(fx, fTop - 8, fx + cw * 0.42, fTop);
    ctx.bezierCurveTo(fx + cw * 0.52, fTop + fh * 0.5, fx + cw * 0.54, fTop + fh, fx + cw * 0.5, fTop + fh);
    ctx.lineTo(fx - cw * 0.5, fTop + fh);
    ctx.bezierCurveTo(fx - cw * 0.54, fTop + fh, fx - cw * 0.52, fTop + fh * 0.5, fx - cw * 0.42, fTop);
    ctx.closePath();
    ctx.fill();

    for (let s = 0; s < 3; s++) {
      const sy = fTop + ((time * 20 + s * (fh * 0.33)) % Math.max(12, fh));
      const a = Math.sin(((sy - fTop) / Math.max(1, fh)) * Math.PI) * 0.36;
      ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
      ctx.fillRect(fx - cw * 0.34, sy, cw * 0.68, 3);
    }
  }
  ctx.restore();

  // Mid-depth sweeping translucent blue ice vault arch framing the arena
  drawSmoothVaultedIceArch(
    ctx,
    w,
    0,
    88,
    158,
    standBaseY + 14,
    mX,
    mY,
    'rgba(8, 51, 78, 0.84)',
    'rgba(14, 116, 144, 0.62)',
    'rgba(186, 243, 255, 0.6)',
  );

  // Soft icy cavern atmospheric mist separating back grotto from wooden expedition terraces
  const iceMist = ctx.createLinearGradient(0, standBaseY - 56, 0, standBaseY + 14);
  iceMist.addColorStop(0, 'rgba(186, 230, 253, 0)');
  iceMist.addColorStop(1, 'rgba(186, 230, 253, 0.34)');
  ctx.fillStyle = iceMist;
  ctx.fillRect(-80, standBaseY - 56, w + 160, 72);

  // --- LAYER 3 (0.42x): Sculpted Smooth Ice Colonnades, Arctic Research Outpost & Terraced Wooden Decks ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 26 + aY,
    pitchTopY + 16,
    aX,
    9,
    '#e0f7ff',
    '#93d5eb',
    'rgba(255, 255, 255, 0.84)',
  );

  // Sculpted smooth arched ice colonnades recessed gently along center-back grotto wall
  ctx.save();
  const colY = standBaseY - 62 + aY;
  for (let i = 0; i < 4; i++) {
    const cx = 166 + i * 68 + aX;
    const cGrad = ctx.createLinearGradient(cx - 10, colY, cx + 10, standBaseY + aY);
    cGrad.addColorStop(0, 'rgba(224, 252, 255, 0.72)');
    cGrad.addColorStop(0.55, 'rgba(103, 232, 249, 0.56)');
    cGrad.addColorStop(1, 'rgba(14, 116, 144, 0.52)');
    ctx.fillStyle = cGrad;
    traceRoundedBox(ctx, cx - 9, colY, 18, 66, 9, 2);
    ctx.fill();
    if (i < 3) {
      ctx.strokeStyle = 'rgba(224, 252, 255, 0.62)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx + 34, colY + 16, 26, Math.PI, 0);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Left Flank: Human-built Arctic Research Outpost Cabin with warm glowing amber windows!
  drawArcticResearchOutpost(ctx, 18 + aX, standBaseY - 4 + aY, 92, 46, time);
  // Secondary far-left wooden expedition deck extension for full parallax overdraw
  drawExpeditionViewingDeck(ctx, -74 + aX, standBaseY - 2 + aY, 86, 28, time);

  // Right Flank: Two-level Terraced Human-Built Wooden Expedition Viewing Decks!
  drawExpeditionViewingDeck(ctx, 356 + aX, standBaseY - 4 + aY, 118, 42, time);
  drawExpeditionViewingDeck(ctx, 476 + aX, standBaseY - 2 + aY, 134, 26, time);

  // --- LAYER 4 (0.72x): Sturdy Timber Bleachers, Bundled Arctic Spectators, Snowy Handrails & Deck Lanterns ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawStorybookBleachers(ctx, {
    x: -54 + pX,
    yBot: standBaseY + 8 + pY,
    w: 122,
    h: 36,
    rows: 4,
    plankLit: '#a87148',
    plankDark: '#6e452a',
    riserCol: '#293548',
    railCol: '#bae6fd',
    snowEdge: '#e0f7ff',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: 152 + pX,
    yBot: standBaseY + 10 + pY,
    w: 236,
    h: 40,
    rows: 4,
    plankLit: '#a87148',
    plankDark: '#6e452a',
    riserCol: '#293548',
    railCol: '#bae6fd',
    snowEdge: '#e0f7ff',
    showSpectators: true,
    time: cheerTime,
  });

  // Snowy cedar wood handrails & warm expedition dugout shelter
  drawSnowbankFence(ctx, 72 + pX, 148 + pX, standBaseY + 8 + pY, 15, '#9c6642', '#5c3923', '#e0f7ff');
  drawDugoutBooth(ctx, 396 + pX, standBaseY + 10 + pY, 64, 34, '#8c5a38', '#54341f', '#e0f7ff', '#fef08a');
  drawSnowbankFence(ctx, 464 + pX, w + 68 + pX, standBaseY + 8 + pY, 15, '#9c6642', '#5c3923', '#e0f7ff');

  // Warm cozy amber expedition deck lanterns strung along timber stanchions
  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    60,
    5,
    '#633d24',
    ['#fef08a', '#fbbf24', '#fed7aa'],
    'rgba(254, 240, 138, 0.64)',
    time,
    '#e0f7ff',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(165, 243, 252, 0)', 'rgba(7, 36, 58, 0.34)');
}

// ============================================================================
// STADIUM #8: `gold_floodlight_night_2027` — INTERNATIONAL WINTER STADIUM NIGHT
// ============================================================================

const FLOODLIGHT_HORIZON_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 186},
  {x: 18, y: 152},
  {x: 132, y: 176},
  {x: 248, y: 148},
  {x: 368, y: 174},
  {x: 484, y: 146},
  {x: 594, y: 172},
  {x: 634, y: 184},
];

export function renderRealWorldGoldFloodlight(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Deep Indigo Evening Sky, Crisp Stars & Stadium Light Haze ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#060b1a', '#101f44', '#213163');
  drawTwinklingStars(ctx, 198, time, 30, 0.78);

  // Soft warm stadium light dome haze glowing gently above the packed arena
  const hazeCx = w * 0.5 + parallax.skyX;
  const hazeCy = standBaseY - 76 + parallax.skyY;
  const domeHaze = ctx.createRadialGradient(hazeCx, hazeCy, 24, hazeCx, hazeCy, 260);
  domeHaze.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
  domeHaze.addColorStop(0.55, 'rgba(147, 197, 253, 0.12)');
  domeHaze.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = domeHaze;
  ctx.beginPath();
  ctx.arc(hazeCx, hazeCy, 260, 0, Math.PI * 2);
  ctx.fill();

  // --- LAYER 2 (0.20x): Smooth Distant Snowy Mountain & Illuminated City Horizon ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  drawOrganicBezierMountainRange(ctx, w, {
    knots: FLOODLIGHT_HORIZON_KNOTS,
    baseY: standBaseY - 68,
    parX: mX * 0.7,
    parY: mY * 0.7,
    sunTop: '#3b5180',
    sunBot: '#1d2d52',
    shadeTop: '#182445',
    shadeBot: '#0d152b',
    ridgeGlow: 'rgba(191, 219, 254, 0.22)',
    mistColor: 'rgba(24, 38, 78, 0.56)',
    mistHeight: 34,
    sunSide: -1,
  });

  // Subtle distant illuminated winter city silhouettes tucked along the horizon
  const distCity: ReadonlyArray<[number, number, number]> = [
    [-56, 26, 36], [-24, 22, 46], [8, 28, 34], [46, 20, 42],
    [136, 24, 38], [176, 28, 48], [218, 22, 34], [308, 26, 44],
    [348, 24, 38], [412, 28, 46], [462, 22, 36], [510, 26, 42], [556, 28, 38],
  ];
  ctx.save();
  for (let i = 0; i < distCity.length; i++) {
    const [bxRaw, bw, bh] = distCity[i];
    const bx = bxRaw + mX;
    const by = standBaseY - 68 - bh + mY;
    ctx.fillStyle = '#142142';
    ctx.fillRect(bx, by, bw, bh + 18);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.34)';
    for (let wy = by + 6; wy < standBaseY - 76 + mY; wy += 8) {
      ctx.fillRect(bx + 5, wy, bw - 10, 2);
    }
  }
  ctx.restore();

  // --- LAYER 3 (0.42x): Lattice Floodlight Towers, Two-Tier Grandstands & Championship Roof Banners ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.4);

  const towers: ReadonlyArray<{
    x: number;
    topY: number;
    bw: number;
    bh: number;
    sweepX: number;
    phase: number;
    strong: boolean;
  }> = [
    {x: 34, topY: 84, bw: 44, bh: 18, sweepX: w * 0.3, phase: 0.0, strong: true},
    {x: 152, topY: 106, bw: 34, bh: 14, sweepX: w * 0.45, phase: 1.3, strong: false},
    {x: w - 152, topY: 106, bw: 34, bh: 14, sweepX: w * 0.55, phase: 2.6, strong: false},
    {x: w - 34, topY: 84, bw: 44, bh: 18, sweepX: w * 0.7, phase: 3.9, strong: true},
  ];

  // 1. Tall lattice steel floodlight towers
  for (const tw of towers) {
    const tx = tw.x + aX * (tw.strong ? 0.96 : 0.76);
    const tTop = tw.topY + aY * 0.7;
    const tBase = standBaseY - 64 + aY;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(tx - 10, tBase);
    ctx.lineTo(tx - 4.5, tTop + tw.bh);
    ctx.moveTo(tx + 10, tBase);
    ctx.lineTo(tx + 4.5, tTop + tw.bh);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.0;
    for (let y = tTop + tw.bh + 6; y < tBase - 8; y += 13) {
      const u = (y - tTop) / Math.max(1, tBase - tTop);
      const hw = 4.5 + u * 5.2;
      ctx.beginPath();
      ctx.moveTo(tx - hw, y);
      ctx.lineTo(tx + hw, y + 11);
      ctx.moveTo(tx + hw, y);
      ctx.lineTo(tx - hw, y + 11);
      ctx.stroke();
    }

    ctx.fillStyle = '#1e293b';
    traceRoundedBox(ctx, tx - tw.bw * 0.5, tTop, tw.bw, tw.bh, 3, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    for (let b = 0; b < 5; b++) {
      const bx = tx - tw.bw * 0.36 + (b / 4) * tw.bw * 0.72;
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(bx, tTop + tw.bh * 0.32, 2.0, 0, Math.PI * 2);
      ctx.arc(bx, tTop + tw.bh * 0.72, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Soft translucent golden-white light cones sweeping across evening mist
  for (const tw of towers) {
    const tx = tw.x + aX * (tw.strong ? 0.96 : 0.76);
    const tTop = tw.topY + aY * 0.7;
    drawSoftLightCone(
      ctx,
      tx,
      tTop + tw.bh * 0.5,
      tw.sweepX,
      pitchTopY + 118,
      tw.strong ? 94 : 72,
      time,
      tw.phase,
      tw.strong ? 0.84 : 0.54,
      '254, 240, 138',
      '251, 191, 36',
    );
  }

  // 3. Towering Two-Tier International Spectator Grandstands (full overdraw -80..w+80)
  const upperTopY = standBaseY - 102 + aY;
  const fasciaY = upperTopY + 38;

  // Sweeping curved cantilevered stadium roof canopy with snow-dusted rim
  ctx.fillStyle = '#121d3a';
  ctx.beginPath();
  ctx.moveTo(-84 + aX, upperTopY + 12);
  ctx.quadraticCurveTo(w * 0.5 + aX, upperTopY - 16, w + 84 + aX, upperTopY + 12);
  ctx.lineTo(w + 84 + aX, upperTopY + 23);
  ctx.quadraticCurveTo(w * 0.5 + aX, upperTopY - 5, -84 + aX, upperTopY + 23);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Fluttering championship roof banners along the cantilevered stadium roof
  const roofBannerCols = ['#dc2626', '#fbbf24', '#f8fafc'];
  for (let i = 0; i < 11; i++) {
    const bx = -46 + i * 62 + aX;
    const u = clampNum((bx - (-84 + aX)) / (w + 168), 0, 1);
    const roofY = upperTopY + 12 - 26 * 4 * u * (1 - u) * 0.5 + 10;
    const wave = Math.sin(time * 3.6 + i * 0.9) * 2.4;
    ctx.fillStyle = roofBannerCols[i % roofBannerCols.length];
    ctx.beginPath();
    ctx.moveTo(bx, roofY);
    ctx.lineTo(bx + 12, roofY);
    ctx.lineTo(bx + 12 + wave, roofY + 14);
    ctx.lineTo(bx + 6 + wave * 0.8, roofY + 19);
    ctx.lineTo(bx + wave, roofY + 14);
    ctx.closePath();
    ctx.fill();
  }

  // Upper & lower international stadium grandstand bowls
  ctx.fillStyle = '#172554';
  ctx.fillRect(-84 + aX, upperTopY + 16, w + 168, fasciaY - (upperTopY + 16) + 4);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-84 + aX, fasciaY + 14, w + 168, standBaseY - fasciaY + 16);

  // Packed cheering winter fans across both tiers (with extra overdraw seating)
  for (let i = 0; i < STADIUM_CROWD_SEEDS.length; i++) {
    const cd = STADIUM_CROWD_SEEDS[i];
    const cx = -56 + cd.xFrac * (w + 112) + aX;
    const isUpper = cd.row < 2;
    const cy = isUpper
      ? upperTopY + 23 + cd.row * 8.5
      : fasciaY + 22 + (cd.row - 2) * 14;
    if (cy > standBaseY + 6 + aY) continue;
    const bob = Math.sin(cheerTime * 4.4 + cd.phase) * 1.25;

    ctx.fillStyle = cd.color;
    ctx.globalAlpha = isUpper ? 0.68 : 0.84;
    ctx.beginPath();
    ctx.arc(cx, cy + bob, isUpper ? 2.1 : 2.6, 0, Math.PI * 2);
    ctx.fill();
    if (cd.hasScarf) {
      ctx.strokeStyle = i % 2 === 0 ? '#fbbf24' : '#ef4444';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 4.5, cy - 3.2 + bob);
      ctx.lineTo(cx + 4.5, cy - 4.2 + bob);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // Illuminated gold-trimmed middle fascia separating upper & lower tiers
  ctx.fillStyle = '#0b1224';
  ctx.fillRect(-84 + aX, fasciaY, w + 168, 14);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
  ctx.fillRect(-84 + aX, fasciaY, w + 168, 1.8);
  ctx.fillRect(-84 + aX, fasciaY + 12.2, w + 168, 1.8);

  for (let rx = -48; rx < w + 64; rx += 68) {
    const bx = rx + aX;
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(bx, fasciaY + 3, 28, 7.5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx + 34, fasciaY + 4, 20, 5.5);
  }

  // --- LAYER 4 (0.72x): Perimeter Boards, Press Dugout, Glowing Rails & Championship Pennants ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;

  // Lower-tier illuminated stadium perimeter boards
  const boardY = standBaseY - 12 + pY;
  ctx.fillStyle = '#0b132b';
  ctx.fillRect(-84 + pX, boardY, w + 168, 22);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.8)';
  ctx.fillRect(-84 + pX, boardY, w + 168, 2);
  for (let px = -64; px < w + 80; px += 76) {
    const bx = px + pX;
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(bx + 2, boardY + 4, 34, 14);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(bx + 40, boardY + 4, 30, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(bx + 46, boardY + 9, 18, 4);
  }

  // Snow-dusted press dugout on the right touchline
  drawDugoutBooth(ctx, 410 + pX, standBaseY + 12 + pY, 68, 34, '#334155', '#1e293b', '#f8fafc', '#fef08a');

  // Festive championship pennants spanning perimeter rails
  drawFestiveBunting(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    58,
    6,
    '#334155',
    '#64748b',
    '#fef3c7',
    ['#dc2626', '#fbbf24', '#f8fafc'],
    'rgba(251, 191, 36, 0.56)',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(9, 13, 22, 0.36)');
}

// ============================================================================
// STADIUM #9: `cyber_winter_neon_arena` — MODERN METROPOLITAN ROOFTOP ARENA
// ============================================================================

interface MetroTowerSeed {
  x: number;
  w: number;
  h: number;
  layer: 0 | 1; // 0 = far mist skyline, 1 = mid illuminated skyline
  accent: '#38bdf8' | '#fbbf24';
  hasCrown: boolean;
}

const METRO_SKYLINE_TOWERS: readonly MetroTowerSeed[] = [
  // Far misty background skyline layer
  {x: -76, w: 46, h: 122, layer: 0, accent: '#38bdf8', hasCrown: false},
  {x: -18, w: 42, h: 146, layer: 0, accent: '#fbbf24', hasCrown: true},
  {x: 34, w: 50, h: 118, layer: 0, accent: '#38bdf8', hasCrown: false},
  {x: 94, w: 44, h: 156, layer: 0, accent: '#38bdf8', hasCrown: true},
  {x: 152, w: 48, h: 112, layer: 0, accent: '#fbbf24', hasCrown: false},
  {x: 214, w: 42, h: 128, layer: 0, accent: '#38bdf8', hasCrown: false},
  {x: 288, w: 44, h: 132, layer: 0, accent: '#fbbf24', hasCrown: false},
  {x: 346, w: 48, h: 116, layer: 0, accent: '#38bdf8', hasCrown: false},
  {x: 404, w: 46, h: 158, layer: 0, accent: '#fbbf24', hasCrown: true},
  {x: 460, w: 52, h: 124, layer: 0, accent: '#38bdf8', hasCrown: false},
  {x: 522, w: 44, h: 148, layer: 0, accent: '#38bdf8', hasCrown: true},
  {x: 576, w: 48, h: 126, layer: 0, accent: '#fbbf24', hasCrown: false},
  // Closer illuminated skyscraper towers
  {x: -54, w: 42, h: 108, layer: 1, accent: '#fbbf24', hasCrown: false},
  {x: 8, w: 46, h: 132, layer: 1, accent: '#38bdf8', hasCrown: true},
  {x: 68, w: 38, h: 98, layer: 1, accent: '#fbbf24', hasCrown: false},
  {x: 126, w: 44, h: 116, layer: 1, accent: '#38bdf8', hasCrown: false},
  {x: 374, w: 44, h: 120, layer: 1, accent: '#38bdf8', hasCrown: false},
  {x: 432, w: 46, h: 138, layer: 1, accent: '#fbbf24', hasCrown: true},
  {x: 492, w: 40, h: 104, layer: 1, accent: '#38bdf8', hasCrown: false},
  {x: 548, w: 46, h: 128, layer: 1, accent: '#fbbf24', hasCrown: false},
];

function drawRooftopPinePlanter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  w: number,
  accentCol: string,
): void {
  const boxH = 14;
  const topY = baseY - boxH;
  ctx.save();
  // Manicured snow-dusted rooftop pine cluster rising from planter
  const planterTrees: PineTreeSeed[] = [
    {x: cx - w * 0.24, h: 36, w: 20, yOff: 0, tierCount: 4, shadeMix: 0.35},
    {x: cx + w * 0.04, h: 46, w: 24, yOff: -1, tierCount: 4, shadeMix: 0.65},
    {x: cx + w * 0.26, h: 32, w: 18, yOff: 1, tierCount: 3, shadeMix: 0.25},
  ];
  drawStorybookPineCluster(ctx, planterTrees, topY + 2, 0, {
    foliageDark: '#163d4a',
    foliageMid: '#1f5463',
    foliageLight: '#2c6d7d',
    snowLit: '#e0f2fe',
    snowShadow: '#7dd3fc',
    trunk: '#334155',
  });

  // Architectural brushed-steel planter box with warm/cyan under-strip light
  ctx.fillStyle = '#1e293b';
  traceRoundedBox(ctx, cx - w * 0.5, topY, w, boxH, 3, 1);
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - w * 0.5, topY, w, 3);
  ctx.fillStyle = accentCol;
  ctx.globalAlpha = 0.85;
  ctx.fillRect(cx - w * 0.44, baseY - 2.5, w * 0.88, 2);
  ctx.restore();
}

export function renderRealWorldCyberNeon(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Deep Crisp Midnight-Blue Metropolitan Twilight Sky ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#040a1a', '#0c1d40', '#1d3666');
  drawTwinklingStars(ctx, 194, time, 28, 0.78);

  // Subtle metropolitan horizon sky glow
  const skyGlow = ctx.createRadialGradient(
    w * 0.5 + parallax.skyX,
    standBaseY - 70 + parallax.skyY,
    24,
    w * 0.5 + parallax.skyX,
    standBaseY - 70 + parallax.skyY,
    250,
  );
  skyGlow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  skyGlow.addColorStop(0.5, 'rgba(251, 191, 36, 0.1)');
  skyGlow.addColorStop(1, 'rgba(12, 29, 64, 0)');
  ctx.fillStyle = skyGlow;
  ctx.beginPath();
  ctx.arc(w * 0.5 + parallax.skyX, standBaseY - 70 + parallax.skyY, 250, 0, Math.PI * 2);
  ctx.fill();

  // --- LAYER 2 (0.20x): Layered Atmospheric Distant Illuminated City Skyline + Mist ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  for (let pass = 0; pass < 2; pass++) {
    const parScale = pass === 0 ? 0.62 : 1.0;
    for (let i = 0; i < METRO_SKYLINE_TOWERS.length; i++) {
      const t = METRO_SKYLINE_TOWERS[i];
      if (t.layer !== pass) continue;
      const tx = t.x + mX * parScale;
      const topY = Math.max(88, standBaseY - t.h + mY * parScale);
      const th = standBaseY - topY + 24;

      const bGrad = ctx.createLinearGradient(tx, topY, tx + t.w, standBaseY);
      bGrad.addColorStop(0, pass === 0 ? '#112244' : '#152950');
      bGrad.addColorStop(1, pass === 0 ? '#0c1833' : '#0f1e3d');
      ctx.fillStyle = bGrad;
      ctx.fillRect(tx, topY, t.w, th);

      // Subtle architectural glass highlight face
      ctx.fillStyle = 'rgba(186, 230, 253, 0.06)';
      ctx.fillRect(tx + 2, topY + 2, t.w * 0.42, th - 4);

      // Refined cool cyan or warm gold architectural trim strip along skyscraper edge
      ctx.fillStyle = t.accent;
      ctx.globalAlpha = pass === 0 ? 0.28 : 0.48;
      ctx.fillRect(tx, topY, 1.8, th);
      ctx.fillRect(tx + t.w - 1.8, topY, 1.8, th);

      // Softly illuminated skyscraper office window bands
      for (let wy = topY + 10; wy < standBaseY - 14; wy += 11) {
        const shimmer = 0.24 + 0.28 * Math.sin(time * 2.1 + i * 1.4 + wy * 0.08);
        ctx.fillStyle = (i + Math.floor(wy)) % 3 === 0 ? '#fef08a' : '#bae6fd';
        ctx.globalAlpha = shimmer * (pass === 0 ? 0.72 : 1.0);
        ctx.fillRect(tx + 6, wy, t.w - 12, 2.4);
      }
      ctx.globalAlpha = 1;

      if (t.hasCrown) {
        const sx = tx + t.w * 0.5;
        const tipY = Math.max(80, topY - 14);
        ctx.strokeStyle = t.accent;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx, topY);
        ctx.lineTo(sx, tipY);
        ctx.stroke();
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(sx, tipY, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }

  // Soft metropolitan twilight mist separating distant skyline from rooftop stadium tiers
  const cityMist = ctx.createLinearGradient(0, standBaseY - 82, 0, standBaseY + 12);
  cityMist.addColorStop(0, 'rgba(15, 29, 61, 0)');
  cityMist.addColorStop(1, 'rgba(29, 54, 102, 0.62)');
  ctx.fillStyle = cityMist;
  ctx.fillRect(-80, standBaseY - 82, w + 160, 96);

  // --- LAYER 3 (0.42x): Curved Glass-and-Steel Rooftop Stadium Tiers, Cyan/Gold Strips & Pine Planters ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const deckTopY = standBaseY - 76 + aY;

  // Soft architectural rooftop spotlights in cool cyan (#38bdf8) & warm gold (#fbbf24)
  drawSoftLightCone(ctx, 42 + aX * 0.6, 86, w * 0.34, pitchTopY + 96, 84, time, 0, 0.58, '56, 189, 248', '186, 230, 253');
  drawSoftLightCone(ctx, w - 42 + aX * 0.6, 86, w * 0.66, pitchTopY + 96, 84, time, Math.PI * 0.72, 0.58, '251, 191, 36', '254, 240, 138');

  // Sleek curved glass-and-steel rooftop bowl sweeping across -84..w+84
  const bowlGrad = ctx.createLinearGradient(0, deckTopY - 8, 0, standBaseY + 26);
  bowlGrad.addColorStop(0, '#162647');
  bowlGrad.addColorStop(1, '#0b1428');
  ctx.fillStyle = bowlGrad;
  ctx.beginPath();
  ctx.moveTo(-84 + aX, standBaseY + 26 + aY);
  ctx.lineTo(-84 + aX, deckTopY + 16);
  ctx.quadraticCurveTo(w * 0.5 + aX, deckTopY - 12, w + 84 + aX, deckTopY + 16);
  ctx.lineTo(w + 84 + aX, standBaseY + 26 + aY);
  ctx.closePath();
  ctx.fill();

  // Brushed-steel curved structural ribs across glass stadium facade
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = 1.4;
  for (let rx = -52; rx <= w + 52; rx += 54) {
    ctx.beginPath();
    ctx.moveTo(rx + aX, deckTopY + 8);
    ctx.lineTo(rx + aX, standBaseY + 14 + aY);
    ctx.stroke();
  }

  // Refined cool cyan (#38bdf8) & warm gold (#fbbf24) architectural light strips along tiers
  const stripCols = ['rgba(56, 189, 248, 0.86)', 'rgba(251, 191, 36, 0.82)', 'rgba(56, 189, 248, 0.66)'];
  for (let tier = 0; tier < 3; tier++) {
    const ty = deckTopY + 16 + tier * 20;
    ctx.strokeStyle = stripCols[tier];
    ctx.lineWidth = tier === 0 ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(-84 + aX, ty + 10);
    ctx.quadraticCurveTo(w * 0.5 + aX, ty - 10, w + 84 + aX, ty + 10);
    ctx.stroke();
  }

  // Centered sleek glass-and-steel rooftop 2027 display panel
  const sbW = 152;
  const sbH = 44;
  const sbX = w * 0.5 - sbW * 0.5 + aX * 0.8;
  const sbY = Math.max(166, deckTopY - 38);
  ctx.fillStyle = 'rgba(9, 17, 36, 0.9)';
  traceRoundedBox(ctx, sbX, sbY, sbW, sbH, 7, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = 'rgba(251, 191, 36, 0.82)';
  ctx.fillRect(sbX + 12, sbY + 1.5, sbW - 24, 1.8);

  const label =
    typeof p.clockMinutesToMidnight === 'number'
      ? p.clockMinutesToMidnight <= 0.08
        ? '12:00 AM • 2027!'
        : `11:${String(Math.max(58, Math.min(59, 60 - Math.ceil(p.clockMinutesToMidnight)))).padStart(2, '0')} PM • 2027`
      : '2027 METRO CUP';
  ctx.font = `800 15px ${UI_SANS_FONT}`;
  ctx.fillStyle = typeof p.clockMinutesToMidnight === 'number' ? '#fbbf24' : '#e0f2fe';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, sbX + sbW * 0.5, sbY + 17);

  for (let k = 0; k < 10; k++) {
    const bx = sbX + 14 + k * ((sbW - 28) / 10);
    const bh = 4 + Math.abs(Math.sin(time * 4.4 + k * 0.7)) * 10;
    ctx.fillStyle = k % 2 === 0 ? '#38bdf8' : '#fbbf24';
    ctx.fillRect(bx, sbY + sbH - 6 - bh, (sbW - 28) / 10 - 3, bh);
  }

  // Asymmetric modern rooftop winter pine planters flanking the rooftop deck
  drawRooftopPinePlanter(ctx, 56 + aX, standBaseY - 4 + aY, 54, '#38bdf8');
  drawRooftopPinePlanter(ctx, 474 + aX, standBaseY - 4 + aY, 60, '#fbbf24');
  drawRooftopPinePlanter(ctx, 558 + aX, standBaseY - 2 + aY, 48, '#38bdf8');

  // --- LAYER 4 (0.72x): Frosted-Glass Balustrades, Cheering Rooftop Spectators & Cyan/Gold Cables ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawStorybookBleachers(ctx, {
    x: 150 + pX,
    yBot: standBaseY + 10 + pY,
    w: 240,
    h: 38,
    rows: 4,
    plankLit: '#334155',
    plankDark: '#1e293b',
    riserCol: '#0f172a',
    railCol: '#38bdf8',
    snowEdge: '#e0f2fe',
    showSpectators: true,
    time: cheerTime,
  });

  // Modern frosted-glass rooftop perimeter balustrades on left & right wings
  const drawGlassBalustrade = (x0: number, x1: number, by: number) => {
    const gh = 17;
    ctx.save();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.fillRect(x0, by - gh, x1 - x0, gh);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x0, by - gh, x1 - x0, 2.2);
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.72;
    ctx.fillRect(x0, by - 2.2, x1 - x0, 2.2);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#64748b';
    for (let sx = x0; sx <= x1; sx += 26) {
      ctx.fillRect(sx - 1.4, by - gh, 2.8, gh);
    }
    ctx.restore();
  };
  drawGlassBalustrade(-76 + pX, 146 + pX, standBaseY + 10 + pY);
  drawGlassBalustrade(394 + pX, w + 76 + pX, standBaseY + 10 + pY);

  // Overhead glowing cyan-and-gold architectural light cables
  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    62,
    5,
    '#334155',
    ['#38bdf8', '#fbbf24', '#e0f2fe'],
    'rgba(56, 189, 248, 0.56)',
    time,
    '#e0f2fe',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(9, 13, 22, 0.36)');
}

// ============================================================================
// STADIUM #10: `grand_championship_gala` — HISTORIC WINTER PALACE COURTYARD
// ============================================================================

const GALA_GARDEN_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 192},
  {x: 24, y: 160},
  {x: 146, y: 184},
  {x: 270, y: 158},
  {x: 394, y: 184},
  {x: 516, y: 162},
  {x: 634, y: 190},
];

function drawGildedIronRailing(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  baseY: number,
  h: number,
): void {
  if (x1 <= x0 + 8) return;
  const topY = baseY - h;
  ctx.save();
  // Stone plinth base
  ctx.fillStyle = '#334155';
  ctx.fillRect(x0, baseY - 4, x1 - x0, 5);
  // Horizontal iron bars
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x0, topY + 3, x1 - x0, 2);
  ctx.fillRect(x0, baseY - 6, x1 - x0, 2);
  // Vertical wrought-iron pickets with gilded golden finial tips
  for (let px = x0 + 4; px <= x1 - 4; px += 9) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px - 1, topY + 2, 2, h - 6);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(px, topY + 1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderRealWorldGrandGala(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Rich Royal Twilight Sky, Shimmering Stars & Celebratory New Year Fireworks ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#080e24', '#1b2354', '#523222');
  drawTwinklingStars(ctx, 214, time, 36, 0.9);
  drawSoftFireworkBursts(
    ctx,
    [
      [92 + parallax.skyX, 112 + parallax.skyY, '#fbbf24', 0.0],
      [448 + parallax.skyX, 108 + parallax.skyY, '#f472b6', 0.42],
      [172 + parallax.skyX, 144 + parallax.skyY, '#38bdf8', 0.7],
      [372 + parallax.skyX, 140 + parallax.skyY, '#fef08a', 0.24],
    ],
    time,
    0.52,
  );

  // Soft royal golden gala spotlight cones
  drawSoftLightCone(ctx, 36 + parallax.skyX, 86, w * 0.3, pitchTopY + 104, 86, time, 0, 0.72, '251, 191, 36', '254, 249, 195');
  drawSoftLightCone(ctx, w - 36 + parallax.skyX, 86, w * 0.7, pitchTopY + 104, 86, time, Math.PI * 0.72, 0.72, '251, 191, 36', '254, 249, 195');

  // --- LAYER 2 (0.20x): Smooth Misty Palace Garden Ridges & Layered Snowy Evergreens ---
  drawOrganicBezierMountainRange(ctx, w, {
    knots: GALA_GARDEN_KNOTS,
    baseY: standBaseY - 34,
    parX: parallax.mountainsX,
    parY: parallax.mountainsY,
    sunTop: '#3e4d7a',
    sunBot: '#212b4d',
    shadeTop: '#1b2342',
    shadeBot: '#10162e',
    ridgeGlow: 'rgba(254, 240, 138, 0.26)',
    mistColor: 'rgba(42, 37, 74, 0.48)',
    mistHeight: 34,
    sunSide: -1,
  });

  drawStorybookPineCluster(
    ctx,
    OVERDRAW_FAR_SPRUCE,
    standBaseY - 40 + parallax.mountainsY * 0.8,
    parallax.mountainsX * 0.9,
    {
      foliageDark: '#0f2036',
      foliageMid: '#1a3552',
      foliageLight: '#264869',
      snowLit: '#fde68a',
      snowShadow: '#64748b',
      trunk: '#1e293b',
      alpha: 0.9,
    },
  );

  // --- LAYER 3 (0.42x): Grand Winter Palace Stone Colonnade Arches & Centered 2027 Countdown Clocktower ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const colTopY = standBaseY - 94 + aY;

  const drawPalaceColonnadeWing = (xStart: number, wingW: number) => {
    const x = xStart + aX;
    const h = standBaseY + aY - colTopY + 18;
    const fGrad = ctx.createLinearGradient(x, colTopY, x, standBaseY + aY);
    fGrad.addColorStop(0, '#303b60');
    fGrad.addColorStop(1, '#18203d');
    ctx.fillStyle = fGrad;
    ctx.fillRect(x, colTopY, wingW, h);

    // Subtle dressed stone pilasters between ballroom arches
    ctx.fillStyle = 'rgba(226, 232, 240, 0.12)';
    const arches = 4;
    const pad = 10;
    const span = (wingW - pad * 2) / arches;
    for (let pIdx = 0; pIdx <= arches; pIdx++) {
      ctx.fillRect(x + pad + pIdx * span - 3, colTopY + 4, 6, h - 6);
    }

    // Gilded royal palace cornice & snow-draped classical roof parapet
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x - 3, colTopY - 4, wingW + 6, 4.2);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x - 3, colTopY - 6.8, wingW + 6, 2.8);

    // Tall arched warm glowing palace ballroom windows
    for (let a = 0; a < arches; a++) {
      const ax = x + pad + a * span + 6;
      const aw = span - 12;
      const ay = colTopY + 14;
      const ah = Math.max(38, h - 26);

      const halo = ctx.createRadialGradient(
        ax + aw * 0.5,
        ay + ah * 0.45,
        3,
        ax + aw * 0.5,
        ay + ah * 0.45,
        aw * 1.15,
      );
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.46)');
      halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(ax + aw * 0.5, ay + ah * 0.45, Math.max(6, aw * 1.15), 0, Math.PI * 2);
      ctx.fill();

      const archGrad = ctx.createLinearGradient(ax, ay, ax, ay + ah);
      archGrad.addColorStop(0, '#fef9c3');
      archGrad.addColorStop(0.54, '#f59e0b');
      archGrad.addColorStop(1, '#78350f');
      ctx.fillStyle = archGrad;
      traceRoundedBox(ctx, ax, ay, aw, ah, aw * 0.5, 0);
      ctx.fill();

      // Delicate arched ballroom window mullions
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.46)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ax + aw * 0.5, ay + 4);
      ctx.lineTo(ax + aw * 0.5, ay + ah);
      ctx.moveTo(ax + 2, ay + aw * 0.56);
      ctx.lineTo(ax + aw - 2, ay + aw * 0.56);
      ctx.moveTo(ax + 2, ay + ah * 0.62);
      ctx.lineTo(ax + aw - 2, ay + ah * 0.62);
      ctx.stroke();
    }
  };

  drawPalaceColonnadeWing(-72, 258);
  drawPalaceColonnadeWing(w - 186, 258);

  // Heroic Centered Finely Detailed 2027 Countdown Clocktower behind the goal (spire strictly below y: 78!)
  drawPaintedClocktower(
    ctx,
    w * 0.5 + aX * 0.84,
    standBaseY + 12 + aY,
    124 + aY * 0.7,
    80 + aY * 0.5,
    100,
    time,
    p.clockMinutesToMidnight,
    '#202c4f',
    '#101830',
    '#fbbf24',
    '#312e81',
  );

  // --- LAYER 4 (0.72x): Ornate Stone-and-Timber Gala Grandstands, Gilded Railings & Golden Bunting ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.4);

  drawStorybookBleachers(ctx, {
    x: -56 + pX,
    yBot: standBaseY + 10 + pY,
    w: 222,
    h: 42,
    rows: 4,
    plankLit: '#9e531c',
    plankDark: '#6b3410',
    riserCol: '#291712',
    railCol: '#fbbf24',
    snowEdge: '#fef3c7',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: w - 166 + pX,
    yBot: standBaseY + 10 + pY,
    w: 222,
    h: 42,
    rows: 4,
    plankLit: '#9e531c',
    plankDark: '#6b3410',
    riserCol: '#291712',
    railCol: '#fbbf24',
    snowEdge: '#fef3c7',
    showSpectators: true,
    time: cheerTime,
  });

  // Ornate gilded wrought-iron courtyard railings connecting the gala stands
  drawGildedIronRailing(ctx, 168 + pX, w - 168 + pX, standBaseY + 10 + pY, 17);

  // Sagging golden ceremonial bunting spanning generous overdraw (-64..w+64)
  drawFestiveBunting(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 10 + pY,
    62,
    6,
    '#78350f',
    '#d97706',
    '#fef3c7',
    ['#fbbf24', '#fef08a', '#dc2626'],
    'rgba(251, 191, 36, 0.62)',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(9, 13, 22, 0.34)');
}

// ============================================================================
// STADIUM #11: `snowman_village_square` — STARLIGHT FJORD HARBOR
//   Working northern fishing harbor in winter: starlit Nordic twilight sky +
//   coastal clouds (0.08x), smooth curved snow-mantled fjord mountain cliffs
//   receding behind glassy dark harbor water with gentle reflections (0.20x),
//   staggered hillside Scandinavian village homes with glowing windows above
//   snow-covered wooden harbor docks, timber pier pilings & moored winter
//   fishing boats with glowing cabins & swaying masts (0.42x), weathered
//   waterfront timber bleachers, harbor rope railings & string lights (0.72x).
// ============================================================================

const HARBOR_FJORD_FAR_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 176},
  {x: -10, y: 132},
  {x: 84, y: 164},
  {x: 182, y: 126},
  {x: 274, y: 172},
  {x: 370, y: 134},
  {x: 468, y: 120},
  {x: 562, y: 158},
  {x: 634, y: 174},
];

const HARBOR_FJORD_MID_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 190},
  {x: 24, y: 150},
  {x: 136, y: 184},
  {x: 246, y: 164},
  {x: 342, y: 188},
  {x: 454, y: 146},
  {x: 568, y: 174},
  {x: 634, y: 162},
];

function drawMooredFishingBoat(
  ctx: CanvasRenderingContext2D,
  bx: number,
  waterY: number,
  sc: number,
  hullCol: string,
  cabinTrimCol: string,
  time: number,
  phase: number,
): void {
  const bob = Math.sin(time * 1.7 + phase) * 1.3;
  const mastSway = Math.sin(time * 1.35 + phase) * 0.045;
  ctx.save();
  ctx.translate(bx, waterY + bob);
  ctx.scale(sc, sc);

  // Soft warm golden reflection shimmering on the dark harbor water below hull
  const refl = ctx.createRadialGradient(0, 11, 2, 0, 11, 28);
  refl.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
  refl.addColorStop(0.55, 'rgba(251, 191, 36, 0.14)');
  refl.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = refl;
  ctx.beginPath();
  ctx.ellipse(0, 12, 28, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gently swaying wooden fishing mast, yardarm & rigging lines
  ctx.save();
  ctx.translate(-3, -6);
  ctx.rotate(mastSway);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -44);
  ctx.moveTo(-13, -30);
  ctx.lineTo(13, -30);
  ctx.stroke();

  // Delicate angled mast stay wires & warm masthead harbor beacon
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, -40);
  ctx.lineTo(-20, 0);
  ctx.moveTo(0, -40);
  ctx.lineTo(22, 0);
  ctx.stroke();

  const beaconGlow = ctx.createRadialGradient(0, -44, 1, 0, -44, 9);
  beaconGlow.addColorStop(0, 'rgba(254, 240, 138, 0.78)');
  beaconGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = beaconGlow;
  ctx.beginPath();
  ctx.arc(0, -44, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(0, -44, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cozy wheelhouse cabin with warm glowing harbor windows & snow cap
  ctx.fillStyle = '#e2e8f0';
  traceRoundedBox(ctx, -13, -20, 24, 15, 3, 1);
  ctx.fill();
  ctx.fillStyle = cabinTrimCol;
  ctx.fillRect(-13, -8, 24, 3);
  drawMullionedWindow(
    ctx,
    -9.5,
    -16.5,
    8,
    6.5,
    '#fef08a',
    'rgba(254, 240, 138, 0.56)',
    '#334155',
    false,
  );
  drawMullionedWindow(
    ctx,
    1.5,
    -16.5,
    6.5,
    6.5,
    '#fde047',
    'rgba(251, 191, 36, 0.48)',
    '#334155',
    false,
  );
  // Snow pillow resting on wheelhouse roof
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-14.5, -19.5);
  ctx.quadraticCurveTo(-1, -24, 12.5, -19.5);
  ctx.lineTo(11.5, -17.5);
  ctx.lineTo(-13.5, -17.5);
  ctx.closePath();
  ctx.fill();

  // Painted working wooden fishing hull + snowy gunwale rim
  ctx.fillStyle = hullCol;
  ctx.beginPath();
  ctx.moveTo(-27, -5.5);
  ctx.lineTo(29, -5.5);
  ctx.quadraticCurveTo(25, 4.5, 18, 6.5);
  ctx.lineTo(-19, 6.5);
  ctx.quadraticCurveTo(-24, 4, -27, -5.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fillRect(-20, 1.5, 40, 5);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-26, -7, 54, 2.2);
  ctx.restore();
}

function drawHarborRopeRailing(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  baseY: number,
  postH: number,
): void {
  if (x1 <= x0 + 12) return;
  const topY = baseY - postH;
  const posts = Math.max(2, Math.round((x1 - x0) / 34));
  const step = (x1 - x0) / posts;

  ctx.save();
  // Heavy sagging hemp harbor ropes between timber bollards
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  for (let i = 0; i < posts; i++) {
    const px0 = x0 + i * step;
    const px1 = px0 + step;
    const midX = (px0 + px1) * 0.5;
    ctx.beginPath();
    ctx.moveTo(px0, topY + 4);
    ctx.quadraticCurveTo(midX, topY + 11, px1, topY + 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px0, topY + 11);
    ctx.quadraticCurveTo(midX, topY + 16, px1, topY + 11);
    ctx.stroke();
  }

  // Weathered timber bollards topped with snow caps
  for (let i = 0; i <= posts; i++) {
    const px = x0 + i * step;
    ctx.fillStyle = '#5c3c29';
    ctx.fillRect(px - 3, topY, 6, postH + 2);
    ctx.fillStyle = '#855a40';
    ctx.fillRect(px - 2.6, topY, 2.2, postH + 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.ellipse(px, topY, 4.2, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderRealWorldStarlightFjordHarbor(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;
  const waterTopY = standBaseY - 46;

  // --- LAYER 1 (0.08x): Crisp Starlit Nordic Twilight Sky, Silver Moon & Soft Coastal Clouds ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#071226', '#152e54', '#4d769e');
  drawTwinklingStars(ctx, 206, time, 36, 0.9);

  const moonX = 112 + parallax.skyX;
  const moonY = 104 + parallax.skyY;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 66);
  moonHalo.addColorStop(0, 'rgba(241, 245, 249, 0.48)');
  moonHalo.addColorStop(0.5, 'rgba(148, 184, 218, 0.18)');
  moonHalo.addColorStop(1, 'rgba(148, 184, 218, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 13.5, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time * 0.8,
    parallax.skyX,
    parallax.skyY,
    'rgba(203, 224, 244, 0.36)',
    'rgba(21, 46, 84, 0.32)',
    0.78,
  );

  // --- LAYER 2 (0.20x): Smooth Curved Snow-Mantled Fjord Cliffs & Glassy Dark Harbor Water ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  drawOrganicBezierMountainRange(ctx, w, {
    knots: HARBOR_FJORD_FAR_KNOTS,
    baseY: waterTopY + 8,
    parX: mX * 0.72,
    parY: mY * 0.7,
    sunTop: '#e2e8f0',
    sunBot: '#7c9ec2',
    shadeTop: '#2f496e',
    shadeBot: '#182b47',
    ridgeGlow: 'rgba(226, 232, 240, 0.4)',
    mistColor: 'rgba(125, 162, 198, 0.36)',
    mistHeight: 34,
    sunSide: -1,
  });

  drawOrganicBezierMountainRange(ctx, w, {
    knots: HARBOR_FJORD_MID_KNOTS,
    baseY: waterTopY + 10,
    parX: mX,
    parY: mY,
    sunTop: '#dbeafe',
    sunBot: '#6288b0',
    shadeTop: '#243c5e',
    shadeBot: '#112138',
    ridgeGlow: 'rgba(224, 242, 254, 0.34)',
    mistColor: 'rgba(92, 130, 168, 0.34)',
    mistHeight: 28,
    sunSide: -1,
  });

  // Glassy dark northern harbor water catching gentle moon & warm village reflections
  const seaY = waterTopY + mY;
  const seaGrad = ctx.createLinearGradient(0, seaY, 0, standBaseY + 20);
  seaGrad.addColorStop(0, '#0c213a');
  seaGrad.addColorStop(0.52, '#133356');
  seaGrad.addColorStop(1, '#09192e');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(-80, seaY, w + 160, standBaseY - seaY + 28);

  for (let r = 0; r < 10; r++) {
    const ry = seaY + 4 + r * 4.5;
    const rx =
      ((r * 68 + Math.sin(time * 1.25 + r * 1.1) * 16 + mX * 0.55) % (w + 100)) - 50;
    ctx.fillStyle =
      r % 3 === 0
        ? 'rgba(254, 240, 138, 0.24)'
        : r % 3 === 1
          ? 'rgba(186, 230, 253, 0.22)'
          : 'rgba(241, 245, 249, 0.16)';
    ctx.fillRect(rx, ry, 34 + (r % 3) * 18, 1.7);
  }

  // --- LAYER 3 (0.42x): Hillside Scandinavian Village Homes, Snowy Wooden Docks & Moored Fishing Boats ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const shoreY = waterTopY + 6 + aY;

  // Snow-dusted Nordic pines tucked along the hillside village edge
  const harborPines: PineTreeSeed[] = [
    {x: -66, h: 62, w: 30, yOff: 2, tierCount: 4, shadeMix: 0.3},
    {x: 146, h: 46, w: 23, yOff: 4, tierCount: 4, shadeMix: 0.65},
    {x: 172, h: 38, w: 20, yOff: 7, tierCount: 3, shadeMix: 0.35},
    {x: 382, h: 44, w: 22, yOff: 6, tierCount: 4, shadeMix: 0.7},
    {x: 544, h: 68, w: 32, yOff: 1, tierCount: 5, shadeMix: 0.45},
    {x: 578, h: 58, w: 28, yOff: 4, tierCount: 4, shadeMix: 0.75},
  ];
  drawStorybookPineCluster(ctx, harborPines, shoreY + 4, aX, {
    foliageDark: '#0f2538',
    foliageMid: '#183852',
    foliageLight: '#234c6b',
    snowLit: '#e2e8f0',
    snowShadow: '#6485a3',
    trunk: '#1e293b',
  });

  // Staggered hillside Scandinavian village homes with glowing windows (asymmetric left & right clusters)
  drawScandinavianBoathouse(
    ctx,
    -52 + aX,
    shoreY + 2,
    56,
    46,
    '#9c2b2c',
    '#6a1a1c',
    '#1e293b',
    '#e2e8f0',
    '#f8fafc',
    time,
    true,
  );
  drawScandinavianBoathouse(
    ctx,
    10 + aX,
    shoreY - 2,
    52,
    52,
    '#c47c29',
    '#875216',
    '#1e293b',
    '#e2e8f0',
    '#f8fafc',
    time,
    true,
  );
  drawScandinavianBoathouse(
    ctx,
    68 + aX,
    shoreY + 4,
    44,
    38,
    '#2a577a',
    '#1a3a54',
    '#1e293b',
    '#e2e8f0',
    '#f8fafc',
    time,
    false,
  );

  // Far-right terraced hillside harbor homes (different heights/palettes — zero clones!)
  drawScandinavianBoathouse(
    ctx,
    414 + aX,
    shoreY + 2,
    58,
    48,
    '#8c262a',
    '#5c1519',
    '#1e293b',
    '#e2e8f0',
    '#f8fafc',
    time,
    true,
  );
  drawScandinavianBoathouse(
    ctx,
    478 + aX,
    shoreY - 3,
    64,
    56,
    '#b87425',
    '#7d4c14',
    '#1e293b',
    '#e2e8f0',
    '#f8fafc',
    time,
    true,
  );
  drawScandinavianBoathouse(
    ctx,
    548 + aX,
    shoreY + 3,
    52,
    42,
    '#295270',
    '#1a364d',
    '#1e293b',
    '#e2e8f0',
    '#f8fafc',
    time,
    false,
  );

  // Snow-covered wooden harbor docks & timber pier pilings stretching into the dark water
  const dockY = waterTopY + 18 + aY;
  const drawTimberDock = (dx: number, dw: number) => {
    ctx.save();
    // Timber pier pilings dipping into harbor water
    ctx.fillStyle = '#3b2518';
    const pileCount = Math.max(4, Math.round(dw / 34));
    for (let i = 0; i <= pileCount; i++) {
      const px = dx + 6 + (i / pileCount) * (dw - 12);
      ctx.fillRect(px - 2.4, dockY - 4, 4.8, 26);
      ctx.fillStyle = '#5c3c28';
      ctx.fillRect(px - 2.0, dockY - 4, 1.8, 24);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.ellipse(px, dockY - 4, 3.2, 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3b2518';
    }
    // Weathered timber plank decking + soft winter snow cover
    ctx.fillStyle = '#5e3d2a';
    ctx.fillRect(dx, dockY, dw, 6.5);
    ctx.fillStyle = '#7c533a';
    ctx.fillRect(dx, dockY, dw, 2.5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(dx, dockY - 2, dw, 2.6);
    ctx.restore();
  };
  drawTimberDock(-76 + aX, 246);
  drawTimberDock(w - 172 + aX, 248);

  // Moored winter fishing boats with glowing cabin windows & gently swaying masts
  drawMooredFishingBoat(ctx, 102 + aX * 0.92, waterTopY + 24 + aY, 0.98, '#852024', '#fbbf24', time, 0.2);
  drawMooredFishingBoat(ctx, 224 + aX * 0.82, waterTopY + 18 + aY, 0.76, '#1e3a6e', '#e2e8f0', time, 1.8);
  drawMooredFishingBoat(ctx, 356 + aX * 0.84, waterTopY + 20 + aY, 0.82, '#14533c', '#fde68a', time, 3.1);
  drawMooredFishingBoat(ctx, 456 + aX * 0.94, waterTopY + 25 + aY, 0.95, '#7c2d12', '#f8fafc', time, 4.4);

  // --- LAYER 4 (0.72x): Waterfront Timber Bleachers, Harbor Rope Railings, Boathouse Dugout & String Lights ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 10 + pY,
    pitchTopY + 16,
    pX,
    7,
    '#dbeafe',
    '#8fa4bc',
    'rgba(248, 250, 252, 0.76)',
  );

  drawStorybookBleachers(ctx, {
    x: -54 + pX,
    yBot: standBaseY + 10 + pY,
    w: 118,
    h: 36,
    rows: 4,
    plankLit: '#8d6e53',
    plankDark: '#5b4534',
    riserCol: '#243045',
    railCol: '#cbd5e1',
    snowEdge: '#e2e8f0',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: 146 + pX,
    yBot: standBaseY + 10 + pY,
    w: 244,
    h: 40,
    rows: 4,
    plankLit: '#8d6e53',
    plankDark: '#5b4534',
    riserCol: '#243045',
    railCol: '#cbd5e1',
    snowEdge: '#e2e8f0',
    showSpectators: true,
    time: cheerTime,
  });

  // Harbor rope-and-timber railings along the snowbank promenade
  drawHarborRopeRailing(ctx, 68 + pX, 142 + pX, standBaseY + 8 + pY, 16);
  drawHarborRopeRailing(ctx, 394 + pX, 416 + pX, standBaseY + 8 + pY, 16);
  drawDugoutBooth(ctx, 420 + pX, standBaseY + 10 + pY, 66, 34, '#7c5338', '#4a3122', '#e2e8f0', '#fef08a');
  drawHarborRopeRailing(ctx, 490 + pX, w + 72 + pX, standBaseY + 8 + pY, 16);

  // Warm harbor string lights stretched across timber dock posts (-64..w+64)
  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    64,
    5,
    '#4a3122',
    ['#fef08a', '#fbbf24', '#fed7aa'],
    'rgba(254, 240, 138, 0.56)',
    time,
    '#e2e8f0',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(7, 18, 38, 0.34)');
}

// ============================================================================
// STADIUM #12: `toymaker_clockwork_factory` — TOYMAKER CLOCKWORK PLAZA
//   Cobblestone European guild square: cozy twilight winter sky with warm
//   festive horizon glow (0.08x), smooth misty snow-covered hills & distant
//   town rooftops (0.20x), asymmetric historic European guild square lined
//   with detailed timber-framed clockmaker workshops with arched glowing
//   warm display windows, hanging wooden guild signs & a modest square clock
//   gable (0.42x), classic ornate brass streetlamps casting soft golden radial
//   halos, snow-dusted evergreen garlands & guild-square bleachers (0.72x).
// ============================================================================

const TOYMAKER_HILLS_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 192},
  {x: 18, y: 158},
  {x: 138, y: 182},
  {x: 262, y: 152},
  {x: 386, y: 180},
  {x: 506, y: 156},
  {x: 634, y: 188},
];

interface ClockmakerWorkshopOpts {
  x: number;
  baseY: number;
  w: number;
  h: number;
  wallLit: string;
  wallShade: string;
  roofCol: string;
  timberCol: string;
  signSide?: -1 | 0 | 1;
  signColor?: string;
  chimneySide?: -1 | 0 | 1;
  smokeSeed?: number;
  time: number;
}

function drawClockmakerWorkshop(
  ctx: CanvasRenderingContext2D,
  o: ClockmakerWorkshopOpts,
): void {
  const topY = o.baseY - o.h;
  const peakY = Math.max(88, topY - o.h * 0.38);

  ctx.save();
  if (o.chimneySide) {
    const chimX = o.x + (o.chimneySide < 0 ? o.w * 0.2 : o.w * 0.72);
    const chimY = Math.max(86, peakY + 4);
    drawSoftSmokePlume(ctx, chimX + 4, chimY, o.time, o.smokeSeed ?? 0.3, 'rgba(255, 247, 237,');
    ctx.fillStyle = '#5c3c29';
    ctx.fillRect(chimX, chimY, 8.5, 22);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(chimX + 4.2, chimY, 5.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stucco & timber-framed European guild workshop facade
  ctx.fillStyle = o.wallLit;
  ctx.fillRect(o.x, topY, o.w, o.h + 4);
  ctx.fillStyle = o.wallShade;
  ctx.fillRect(o.x + o.w * 0.72, topY, o.w * 0.28, o.h + 4);

  // Steep gable attic fill
  ctx.fillStyle = o.wallLit;
  ctx.beginPath();
  ctx.moveTo(o.x - 1, topY + 2);
  ctx.lineTo(o.x + o.w * 0.5, peakY + 4);
  ctx.lineTo(o.x + o.w + 1, topY + 2);
  ctx.closePath();
  ctx.fill();

  // Authentic half-timber guild bracing beams (horizontal stories + diagonal knee braces)
  ctx.strokeStyle = o.timberCol;
  ctx.lineWidth = 2.0;
  const midY = topY + o.h * 0.46;
  ctx.beginPath();
  ctx.moveTo(o.x, midY);
  ctx.lineTo(o.x + o.w, midY);
  ctx.moveTo(o.x + 2, topY);
  ctx.lineTo(o.x + 2, o.baseY);
  ctx.moveTo(o.x + o.w - 2, topY);
  ctx.lineTo(o.x + o.w - 2, o.baseY);
  ctx.moveTo(o.x + o.w * 0.5, topY + 2);
  ctx.lineTo(o.x + o.w * 0.5, midY);
  // Subtle diagonal European timber braces
  ctx.moveTo(o.x + 2, midY - 12);
  ctx.lineTo(o.x + 14, midY);
  ctx.moveTo(o.x + o.w - 2, midY - 12);
  ctx.lineTo(o.x + o.w - 14, midY);
  ctx.stroke();

  // Upper glowing leaded craft windows
  const upCols = o.w >= 84 ? 3 : 2;
  for (let c = 0; c < upCols; c++) {
    const wx = o.x + 9 + (c + 0.5) * ((o.w - 18) / upCols) - 6;
    drawMullionedWindow(
      ctx,
      wx,
      topY + 10,
      12,
      15,
      '#fef08a',
      'rgba(251, 191, 36, 0.48)',
      o.timberCol,
      false,
    );
  }

  // Ground-floor arched glowing warm display windows
  const archCount = o.w >= 86 ? 2 : 1;
  const archW = archCount === 2 ? Math.min(26, o.w * 0.34) : Math.min(34, o.w * 0.52);
  const archH = Math.max(20, o.h * 0.36);
  const archY = o.baseY - archH - 4;
  for (let a = 0; a < archCount; a++) {
    const ax =
      archCount === 2
        ? o.x + (a === 0 ? o.w * 0.27 : o.w * 0.73) - archW * 0.5
        : o.x + o.w * 0.5 - archW * 0.5;
    drawMullionedWindow(
      ctx,
      ax,
      archY,
      archW,
      archH,
      '#fef9c3',
      'rgba(251, 191, 36, 0.56)',
      o.timberCol,
      true,
    );
  }

  // Steep pitched European guild roof with snow blanket
  ctx.fillStyle = o.roofCol;
  ctx.beginPath();
  ctx.moveTo(o.x - 7, topY + 4);
  ctx.lineTo(o.x + o.w * 0.5, peakY);
  ctx.lineTo(o.x + o.w + 7, topY + 4);
  ctx.lineTo(o.x + o.w + 4, topY + 9);
  ctx.lineTo(o.x + o.w * 0.5, peakY + 7);
  ctx.lineTo(o.x - 4, topY + 9);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(o.x - 8, topY + 3.5);
  ctx.lineTo(o.x + o.w * 0.5, peakY - 1.5);
  ctx.lineTo(o.x + o.w + 8, topY + 3.5);
  ctx.quadraticCurveTo(o.x + o.w * 0.74, topY + 8, o.x + o.w * 0.5, peakY + 5.5);
  ctx.quadraticCurveTo(o.x + o.w * 0.26, topY + 8, o.x - 8, topY + 3.5);
  ctx.closePath();
  ctx.fill();

  // Hanging wooden guild sign swinging gently from an iron wall bracket
  if (o.signSide) {
    const wallX = o.signSide < 0 ? o.x : o.x + o.w;
    const brY = midY + 4;
    const dir = o.signSide;
    const sway = Math.sin(o.time * 2.1 + o.x * 0.05) * 0.08;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(wallX, brY);
    ctx.lineTo(wallX + dir * 17, brY);
    ctx.moveTo(wallX, brY + 7);
    ctx.lineTo(wallX + dir * 8, brY);
    ctx.stroke();

    ctx.save();
    ctx.translate(wallX + dir * 11, brY + 1);
    ctx.rotate(sway);
    ctx.fillStyle = o.signColor ?? '#7c2d12';
    traceRoundedBox(ctx, -7, 2, 14, 10, 2, 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    // Tiny gilded clock/gear emblem on hanging guild sign
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 7, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawBrassStreetlamp(
  ctx: CanvasRenderingContext2D,
  lx: number,
  topY: number,
  baseY: number,
  time: number,
  seed: number,
): void {
  const flicker = 0.92 + 0.08 * Math.sin(time * 4.0 + seed * 1.9);
  ctx.save();
  // Soft warm golden radial halo
  const halo = ctx.createRadialGradient(lx, topY, 3, lx, topY, 38);
  halo.addColorStop(0, `rgba(254, 240, 138, ${(0.8 * flicker).toFixed(2)})`);
  halo.addColorStop(0.45, `rgba(251, 191, 36, ${(0.3 * flicker).toFixed(2)})`);
  halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(lx, topY, 38, 0, Math.PI * 2);
  ctx.fill();

  // Ornate fluted brass & bronze streetlamp post + scrolled cross-arm
  ctx.fillStyle = '#785020';
  ctx.fillRect(lx - 2.2, topY + 6, 4.4, baseY - topY - 4);
  ctx.fillStyle = '#d99b38';
  ctx.fillRect(lx - 1.4, topY + 6, 1.6, baseY - topY - 4);
  // Flared cast base plinth
  ctx.fillStyle = '#5c3c18';
  ctx.fillRect(lx - 4.8, baseY - 6, 9.6, 7);
  ctx.fillStyle = '#d99b38';
  ctx.fillRect(lx - 7, topY + 12, 14, 2.2);

  // Brass lantern housing with warm glowing panes
  ctx.fillStyle = '#fef9c3';
  traceRoundedBox(ctx, lx - 4.6, topY - 4, 9.2, 10.5, 2, 1);
  ctx.fill();
  ctx.strokeStyle = '#925e1e';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Pointed brass lantern cupola cap & finial
  ctx.fillStyle = '#925e1e';
  ctx.beginPath();
  ctx.moveTo(lx - 7, topY - 4);
  ctx.lineTo(lx, topY - 11.5);
  ctx.lineTo(lx + 7, topY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(lx, topY - 12, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderRealWorldToymakerClockworkPlaza(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Cozy Twilight Winter Sky with Warm Festive Horizon Glow & Soft Clouds ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#17193a', '#4a3159', '#d8945c');
  drawTwinklingStars(ctx, 184, time, 26, 0.8);

  const glowX = w * 0.5 + parallax.skyX;
  const glowY = standBaseY - 56 + parallax.skyY;
  const warmGlow = ctx.createRadialGradient(glowX, glowY, 16, glowX, glowY, 224);
  warmGlow.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
  warmGlow.addColorStop(0.5, 'rgba(251, 146, 60, 0.18)');
  warmGlow.addColorStop(1, 'rgba(216, 148, 92, 0)');
  ctx.fillStyle = warmGlow;
  ctx.beginPath();
  ctx.arc(glowX, glowY, 224, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time * 0.75,
    parallax.skyX,
    parallax.skyY,
    'rgba(254, 215, 170, 0.42)',
    'rgba(74, 49, 89, 0.34)',
    0.76,
  );

  // --- LAYER 2 (0.20x): Smooth Misty Snow-Covered Hills & Distant European Town Rooftops ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  drawOrganicBezierMountainRange(ctx, w, {
    knots: TOYMAKER_HILLS_KNOTS,
    baseY: standBaseY - 32,
    parX: mX * 0.78,
    parY: mY * 0.75,
    sunTop: '#f3d8c4',
    sunBot: '#a67b87',
    shadeTop: '#563c5e',
    shadeBot: '#312340',
    ridgeGlow: 'rgba(254, 215, 170, 0.36)',
    mistColor: 'rgba(196, 138, 118, 0.34)',
    mistHeight: 34,
    sunSide: -1,
  });

  // Soft distant winter town rooftops tucked behind the guild square in warm mist
  const distRoofs: ReadonlyArray<[number, number, number]> = [
    [-64, 44, 42], [-12, 38, 52], [38, 42, 46], [96, 36, 56],
    [146, 44, 48], [202, 38, 54], [326, 42, 50], [380, 38, 58],
    [432, 46, 44], [492, 40, 52], [546, 44, 46],
  ];
  ctx.save();
  for (let i = 0; i < distRoofs.length; i++) {
    const [rxRaw, rw, rh] = distRoofs[i];
    const rx = rxRaw + mX;
    const ry = standBaseY - 40 - rh + mY;
    ctx.fillStyle = '#3c2a4d';
    ctx.fillRect(rx, ry + 14, rw, rh);
    ctx.beginPath();
    ctx.moveTo(rx - 3, ry + 15);
    ctx.lineTo(rx + rw * 0.5, ry);
    ctx.lineTo(rx + rw + 3, ry + 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.36)';
    ctx.fillRect(rx + rw * 0.36, ry + 20, 6, 8);
  }
  ctx.restore();

  // --- LAYER 3 (0.42x): Asymmetric Timber-Framed Clockmaker Workshops, Guild Signs & Square Clock Gable ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const shopBaseY = standBaseY - 4 + aY;

  // Far-left workshop (full overdraw to -74)
  drawClockmakerWorkshop(ctx, {
    x: -66 + aX,
    baseY: shopBaseY,
    w: 94,
    h: 92,
    wallLit: '#f2dcba',
    wallShade: '#c4a982',
    roofCol: '#7f1d1d',
    timberCol: '#59361f',
    signSide: 1,
    signColor: '#1e3a5f',
    chimneySide: 1,
    smokeSeed: 0.12,
    time,
  });

  // Left-center narrow tall timber clockmaker shop
  drawClockmakerWorkshop(ctx, {
    x: 34 + aX,
    baseY: shopBaseY,
    w: 76,
    h: 102,
    wallLit: '#e8c99e',
    wallShade: '#ba996d',
    roofCol: '#1e3a5f',
    timberCol: '#4d2e1a',
    signSide: 1,
    signColor: '#7f1d1d',
    chimneySide: -1,
    smokeSeed: 0.38,
    time,
  });

  // Inner-left lower cozy toy & gear workshop
  drawClockmakerWorkshop(ctx, {
    x: 114 + aX,
    baseY: shopBaseY,
    w: 84,
    h: 76,
    wallLit: '#f5e2c4',
    wallShade: '#c9ae89',
    roofCol: '#14532d',
    timberCol: '#5c3a21',
    signSide: -1,
    signColor: '#92400e',
    chimneySide: 0,
    time,
  });

  // Center-right modest historic guildhall with ornate square clock gable (asymmetric & grounded!)
  const gx = 286 + aX * 0.94;
  const gw = 114;
  const gh = 96;
  const gTopY = shopBaseY - gh;
  const gPeakY = Math.max(88, gTopY - 38);

  ctx.save();
  ctx.fillStyle = '#8f3d2d';
  ctx.fillRect(gx - gw * 0.5, gTopY, gw, gh + 8);
  ctx.fillStyle = '#6c2b1f';
  ctx.fillRect(gx + gw * 0.2, gTopY, gw * 0.3, gh + 8);
  // Modest stepped masonry gable cornice & snow-draped patina copper roof
  ctx.fillStyle = '#0f5c56';
  ctx.beginPath();
  ctx.moveTo(gx - gw * 0.56, gTopY + 3);
  ctx.lineTo(gx, gPeakY);
  ctx.lineTo(gx + gw * 0.56, gTopY + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(gx - gw * 0.58, gTopY + 2.5);
  ctx.lineTo(gx, gPeakY - 1.5);
  ctx.lineTo(gx + gw * 0.58, gTopY + 2.5);
  ctx.lineTo(gx + gw * 0.5, gTopY + 7);
  ctx.lineTo(gx, gPeakY + 5.5);
  ctx.lineTo(gx - gw * 0.5, gTopY + 7);
  ctx.closePath();
  ctx.fill();

  // Square timber-and-brass clock gable inset housing a warm glowing brass plaza clock
  const clkY = gTopY + 25;
  const clkR = 16;
  ctx.fillStyle = '#3b1f17';
  traceRoundedBox(ctx, gx - 23, clkY - 21, 46, 42, 4, 4);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Gently turning outer brass bezel ticks
  ctx.save();
  ctx.translate(gx, clkY);
  ctx.rotate(time * 0.32);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 2.8;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(0, 0, clkR + 2.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  const clkHalo = ctx.createRadialGradient(gx, clkY, 4, gx, clkY, clkR * 1.9);
  clkHalo.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
  clkHalo.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = clkHalo;
  ctx.beginPath();
  ctx.arc(gx, clkY, clkR * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(gx, clkY, clkR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2.0;
  ctx.stroke();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx, clkY);
  ctx.lineTo(gx, clkY - 9);
  ctx.moveTo(gx, clkY);
  ctx.lineTo(gx + 7, clkY + 3);
  ctx.stroke();

  // Arched glowing guildhall display arcade below the clock
  for (const dx of [-32, 0, 32]) {
    drawMullionedWindow(
      ctx,
      gx + dx - 10,
      shopBaseY - 36,
      20,
      30,
      '#fef08a',
      'rgba(251, 191, 36, 0.48)',
      '#451a03',
      true,
    );
  }
  ctx.restore();

  // Right-flank staggered European clockmaker workshops (varied widths/heights & hanging signs)
  drawClockmakerWorkshop(ctx, {
    x: 350 + aX,
    baseY: shopBaseY,
    w: 88,
    h: 86,
    wallLit: '#ebd2aa',
    wallShade: '#be9f74',
    roofCol: '#14532d',
    timberCol: '#59361f',
    signSide: -1,
    signColor: '#0f5c56',
    chimneySide: 1,
    smokeSeed: 0.64,
    time,
  });
  drawClockmakerWorkshop(ctx, {
    x: 444 + aX,
    baseY: shopBaseY,
    w: 102,
    h: 106,
    wallLit: '#f5e1c0',
    wallShade: '#c7ab84',
    roofCol: '#7f1d1d',
    timberCol: '#59361f',
    signSide: -1,
    signColor: '#b45309',
    chimneySide: -1,
    smokeSeed: 0.86,
    time,
  });
  drawClockmakerWorkshop(ctx, {
    x: 550 + aX,
    baseY: shopBaseY,
    w: 78,
    h: 82,
    wallLit: '#e6c89c',
    wallShade: '#b8986b',
    roofCol: '#1e3a5f',
    timberCol: '#4d2e1a',
    signSide: 0,
    chimneySide: 0,
    time,
  });

  // --- LAYER 4 (0.72x): Guild-Square Bleachers, Snow-Dusted Evergreen Garlands & Ornate Brass Streetlamps ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  // Subtle snow-dusted cobblestone square edge band
  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 8 + pY,
    pitchTopY + 16,
    pX,
    6,
    '#f1f5f9',
    '#b8c2cf',
    'rgba(255, 255, 255, 0.82)',
  );

  drawStorybookBleachers(ctx, {
    x: -54 + pX,
    yBot: standBaseY + 10 + pY,
    w: 120,
    h: 34,
    rows: 4,
    plankLit: '#a86942',
    plankDark: '#6e4228',
    riserCol: '#3d2417',
    railCol: '#fbbf24',
    snowEdge: '#f8fafc',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: 136 + pX,
    yBot: standBaseY + 10 + pY,
    w: 268,
    h: 38,
    rows: 4,
    plankLit: '#a86942',
    plankDark: '#6e4228',
    riserCol: '#3d2417',
    railCol: '#fbbf24',
    snowEdge: '#f8fafc',
    showSpectators: true,
    time: cheerTime,
  });

  drawSnowbankFence(ctx, 70 + pX, 132 + pX, standBaseY + 8 + pY, 15, '#f8fafc', '#94a3b8', '#ffffff');
  drawSnowbankFence(ctx, 408 + pX, w + 72 + pX, standBaseY + 8 + pY, 15, '#f8fafc', '#94a3b8', '#ffffff');

  // Snow-dusted festive evergreen garlands strung across the square between brass streetlamps
  const lampXs = [-42, 62, 154, 388, 480, 584];
  ctx.save();
  for (let i = 0; i < lampXs.length - 1; i++) {
    const x0 = lampXs[i] + pX;
    const x1 = lampXs[i + 1] + pX;
    const gy = standBaseY - 40 + pY;
    const midX = (x0 + x1) * 0.5;
    const sag = Math.min(20, (x1 - x0) * 0.14);

    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 5.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, gy);
    ctx.quadraticCurveTo(midX, gy + sag * 2, x1, gy);
    ctx.stroke();

    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Snow frosting & warm festive berries/bulbs along garland
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0 + 4, gy - 1.5);
    ctx.quadraticCurveTo(midX, gy + sag * 2 - 2.2, x1 - 4, gy - 1.5);
    ctx.stroke();

    for (let b = 1; b <= 3; b++) {
      const u = b / 4;
      const bx = x0 + (x1 - x0) * u;
      const by = gy + 4 * sag * u * (1 - u) + 1.5;
      ctx.fillStyle = b === 2 ? '#ef4444' : '#fef08a';
      ctx.beginPath();
      ctx.arc(bx, by, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Classic ornate brass streetlamps casting soft golden radial halos
  for (let i = 0; i < lampXs.length; i++) {
    drawBrassStreetlamp(
      ctx,
      lampXs[i] + pX,
      standBaseY - 56 + pY,
      standBaseY + 10 + pY,
      time,
      i,
    );
  }

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(24, 24, 56, 0)', 'rgba(24, 24, 56, 0.3)');
}

// ============================================================================
// STADIUM #13: `frozen_harbor_lighthouse` — CRYSTAL PALACE GARDENS
//   Winter conservatory park: serene crisp frost-blue & rose twilight winter
//   sky (0.08x), smooth misty snow-covered parkland hills & distant estate
//   trees (0.20x), elegant glass-domed botanical winter greenhouse conservatory
//   glowing softly from warm interior lamps framed by layered snow-covered
//   hedge mazes, sculpted winter shrubbery & snow-dusted stone balustrades
//   (0.42x), graceful wrought-iron lantern walkways with warm amber glow,
//   park terrace bleachers & delicate frosted garden fencing (0.72x).
// ============================================================================

const GARDENS_HILLS_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 190},
  {x: 16, y: 158},
  {x: 128, y: 180},
  {x: 248, y: 152},
  {x: 374, y: 178},
  {x: 492, y: 154},
  {x: 634, y: 186},
];

function drawGlassConservatoryGreenhouse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  time: number,
): void {
  const wingW = 104;
  const wingH = 54;
  const centerR = 54;
  const wallTopY = baseY - wingH;
  const domeTopY = Math.max(82, wallTopY - centerR - 6);

  ctx.save();
  // Soft warm amber interior botanical lamp glow radiating gently through the glass palace
  const glow = ctx.createRadialGradient(cx, wallTopY + 10, 12, cx, wallTopY + 10, 138);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.62)');
  glow.addColorStop(0.5, 'rgba(253, 224, 150, 0.24)');
  glow.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, wallTopY + 10, 138, 0, Math.PI * 2);
  ctx.fill();

  // Left & Right arched glass conservatory wings (asymmetric: right wing extends into a taller side orangerie pavilion!)
  const drawGlassWing = (wx: number, ww: number, wh: number, arches: number) => {
    const wt = baseY - wh;
    const glassGrad = ctx.createLinearGradient(wx, wt, wx, baseY);
    glassGrad.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
    glassGrad.addColorStop(0.5, 'rgba(254, 243, 199, 0.76)');
    glassGrad.addColorStop(1, 'rgba(245, 198, 120, 0.64)');
    ctx.fillStyle = glassGrad;
    traceRoundedBox(ctx, wx, wt, ww, wh + 4, 8, 0);
    ctx.fill();

    // Soft silhouetted lush evergreen conservatory palms inside the warm glass
    ctx.fillStyle = 'rgba(21, 94, 86, 0.32)';
    for (let p = 0; p < arches; p++) {
      const px = wx + (p + 0.5) * (ww / arches);
      ctx.beginPath();
      ctx.arc(px, baseY - 14, 11, Math.PI, 0);
      ctx.fill();
    }

    // Refined white-iron Victorian conservatory mullions & arched transoms
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.9)';
    ctx.lineWidth = 1.4;
    const span = ww / arches;
    for (let a = 0; a <= arches; a++) {
      const ax = wx + a * span;
      ctx.beginPath();
      ctx.moveTo(ax, wt);
      ctx.lineTo(ax, baseY);
      ctx.stroke();
      if (a < arches) {
        ctx.beginPath();
        ctx.arc(ax + span * 0.5, wt + 12, Math.max(2, span * 0.46), Math.PI, 0);
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(wx, wt + wh * 0.52);
    ctx.lineTo(wx + ww, wt + wh * 0.52);
    ctx.stroke();

    // Curved frosted glass roof vault with soft snow rim
    ctx.fillStyle = 'rgba(240, 249, 255, 0.84)';
    ctx.beginPath();
    ctx.moveTo(wx - 2, wt + 2);
    ctx.quadraticCurveTo(wx + ww * 0.5, wt - 13, wx + ww + 2, wt + 2);
    ctx.closePath();
    ctx.fill();

    // Dressed limestone conservatory dado plinth
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(wx - 2, baseY - 11, ww + 4, 13);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(wx - 2, baseY - 12, ww + 4, 2.2);
  };

  drawGlassWing(cx - centerR - wingW + 10, wingW, wingH, 4);
  drawGlassWing(cx + centerR - 10, wingW + 22, wingH + 6, 5);

  // Central vaulted Victorian Botanical Glass Dome (strictly smooth curves!)
  const domeBaseY = wallTopY - 6;
  const domeR = Math.max(12, centerR);
  const domeGrad = ctx.createLinearGradient(cx, domeTopY, cx, baseY);
  domeGrad.addColorStop(0, 'rgba(224, 242, 254, 0.84)');
  domeGrad.addColorStop(0.45, 'rgba(254, 243, 199, 0.82)');
  domeGrad.addColorStop(1, 'rgba(251, 191, 36, 0.58)');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - domeR, baseY);
  ctx.lineTo(cx - domeR, domeBaseY);
  ctx.bezierCurveTo(
    cx - domeR,
    domeTopY + 12,
    cx - domeR * 0.45,
    domeTopY,
    cx,
    domeTopY,
  );
  ctx.bezierCurveTo(
    cx + domeR * 0.45,
    domeTopY,
    cx + domeR,
    domeTopY + 12,
    cx + domeR,
    domeBaseY,
  );
  ctx.lineTo(cx + domeR, baseY);
  ctx.closePath();
  ctx.fill();

  // Warm interior chandelier lamp shimmering inside the central glass dome
  const lampPulse = 0.88 + 0.12 * Math.sin(time * 2.8);
  const innerLamp = ctx.createRadialGradient(
    cx,
    domeBaseY + 10,
    3,
    cx,
    domeBaseY + 10,
    domeR * 0.85,
  );
  innerLamp.addColorStop(0, `rgba(255, 251, 235, ${(0.84 * lampPulse).toFixed(2)})`);
  innerLamp.addColorStop(0.55, `rgba(251, 191, 36, ${(0.34 * lampPulse).toFixed(2)})`);
  innerLamp.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = innerLamp;
  ctx.beginPath();
  ctx.arc(cx, domeBaseY + 10, domeR * 0.85, 0, Math.PI * 2);
  ctx.fill();

  // Delicate curved white-iron glasshouse dome ribs
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.lineWidth = 1.5;
  for (const rFrac of [-0.66, -0.32, 0, 0.32, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(cx + domeR * rFrac, baseY - 11);
    ctx.lineTo(cx + domeR * rFrac, domeBaseY);
    ctx.quadraticCurveTo(
      cx + domeR * rFrac * 0.72,
      domeTopY + 8,
      cx,
      domeTopY,
    );
    ctx.stroke();
  }
  // Horizontal conservatory transom rings
  ctx.beginPath();
  ctx.moveTo(cx - domeR, domeBaseY);
  ctx.lineTo(cx + domeR, domeBaseY);
  ctx.moveTo(cx - domeR * 0.84, domeBaseY - (domeBaseY - domeTopY) * 0.45);
  ctx.lineTo(cx + domeR * 0.84, domeBaseY - (domeBaseY - domeTopY) * 0.45);
  ctx.stroke();

  // Grand arched conservatory entrance door & stone base plinth
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx - domeR - 2, baseY - 11, domeR * 2 + 4, 13);
  ctx.fillStyle = '#fef9c3';
  traceRoundedBox(ctx, cx - 14, baseY - 38, 28, 38, 14, 0);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Cupola crown finial (strictly below y: 78!)
  const finialY = Math.max(80, domeTopY - 8);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, domeTopY, 5, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, domeTopY - 4);
  ctx.lineTo(cx, finialY);
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(cx, finialY, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStoneBalustrade(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  baseY: number,
  h: number,
): void {
  if (x1 <= x0 + 10) return;
  const topY = baseY - h;
  ctx.save();
  // Stone plinth & coping rail
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x0, baseY - 4, x1 - x0, 5);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x0, topY, x1 - x0, 3.6);
  // Snow frosting resting atop stone rail
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x0, topY - 1.8, x1 - x0, 2.2);

  // Turned stone balusters & periodic square pier caps
  for (let bx = x0 + 4; bx <= x1 - 4; bx += 9) {
    const isPier = Math.round((bx - x0) / 9) % 7 === 0;
    if (isPier) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx - 3.5, topY - 1, 7, h + 1);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(bx, topY - 2.2, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx - 1.5, topY + 3, 3, h - 7);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(bx + 0.5, topY + 3, 1.2, h - 7);
    }
  }
  ctx.restore();
}

export function renderRealWorldCrystalPalaceGardens(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Serene Crisp Frost-Blue & Rose Twilight Winter Sky + Pastel Clouds ---
  const skyGrad = ctx.createLinearGradient(0, 0, 0, pitchTopY + 46);
  skyGrad.addColorStop(0, '#1f446c');
  skyGrad.addColorStop(0.42, '#699cc2');
  skyGrad.addColorStop(0.76, '#d9c6d6');
  skyGrad.addColorStop(1, '#f7dee3');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, pitchTopY + 46);

  const skyHaloX = 250 + parallax.skyX;
  const skyHaloY = Math.max(108, standBaseY - 114 + parallax.skyY);
  const skyHalo = ctx.createRadialGradient(skyHaloX, skyHaloY, 10, skyHaloX, skyHaloY, 178);
  skyHalo.addColorStop(0, 'rgba(255, 245, 242, 0.8)');
  skyHalo.addColorStop(0.5, 'rgba(244, 198, 214, 0.3)');
  skyHalo.addColorStop(1, 'rgba(244, 198, 214, 0)');
  ctx.fillStyle = skyHalo;
  ctx.beginPath();
  ctx.arc(skyHaloX, skyHaloY, 178, 0, Math.PI * 2);
  ctx.fill();

  drawVolumetricCloudBanks(
    ctx,
    w,
    time * 0.85,
    parallax.skyX,
    parallax.skyY,
    'rgba(255, 247, 250, 0.86)',
    'rgba(182, 168, 204, 0.42)',
    0.84,
  );

  // --- LAYER 2 (0.20x): Smooth Misty Snow-Covered Parkland Hills & Distant Estate Trees ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  drawOrganicBezierMountainRange(ctx, w, {
    knots: GARDENS_HILLS_KNOTS,
    baseY: standBaseY - 38,
    parX: mX * 0.78,
    parY: mY * 0.75,
    sunTop: '#f8fafc',
    sunBot: '#cfe4f5',
    shadeTop: '#90b3d1',
    shadeBot: '#698eb2',
    ridgeGlow: 'rgba(255, 255, 255, 0.62)',
    mistColor: 'rgba(238, 232, 242, 0.56)',
    mistHeight: 38,
    sunSide: -1,
  });

  drawStorybookPineCluster(
    ctx,
    OVERDRAW_FAR_SPRUCE,
    standBaseY - 40 + mY * 0.8,
    mX * 0.92,
    {
      foliageDark: '#2c5969',
      foliageMid: '#3d7485',
      foliageLight: '#548e9e',
      snowLit: '#f8fafc',
      snowShadow: '#cbd5e1',
      trunk: '#475569',
      alpha: 0.86,
    },
  );

  // --- LAYER 3 (0.42x): Glass-Domed Botanical Winter Greenhouse, Snow Hedge Mazes & Stone Balustrades ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 28 + aY,
    pitchTopY + 16,
    aX,
    9,
    '#f8fafc',
    '#d9e9f5',
    'rgba(255, 255, 255, 0.92)',
  );

  // Elegant Glass-Domed Botanical Winter Greenhouse Conservatory (slightly off-center at x: 256 for natural park framing!)
  drawGlassConservatoryGreenhouse(ctx, 256 + aX * 0.88, standBaseY - 20 + aY, time);

  // Layered Snow-Covered Hedge Mazes & Sculpted Rounded Winter Shrubbery flanking the conservatory
  ctx.save();
  const backHedgeY = standBaseY - 34 + aY;
  // Back manicured evergreen maze tier
  ctx.fillStyle = '#194a4c';
  ctx.fillRect(-84 + aX, backHedgeY, w + 168, 28);
  ctx.fillStyle = '#246365';
  for (let hx = -80 + aX; hx <= w + 84 + aX; hx += 34) {
    ctx.beginPath();
    ctx.arc(hx, backHedgeY + 2, 19, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(hx, backHedgeY - 1.5, 16, Math.PI * 1.12, Math.PI * 1.88);
    ctx.fill();
    ctx.fillStyle = '#246365';
  }

  // Front staggered boxwood maze blocks & sculpted spherical winter topiaries (asymmetric left/right groupings!)
  const mazeBlocks: ReadonlyArray<[number, number, number]> = [
    [-72, 118, 24], [58, 86, 20], [396, 94, 22], [502, 116, 24],
  ];
  for (const [bxRaw, bw, bh] of mazeBlocks) {
    const bx = bxRaw + aX;
    const by = standBaseY - 8 + aY - bh;
    ctx.fillStyle = '#153f40';
    traceRoundedBox(ctx, bx, by, bw, bh + 12, 6, 2);
    ctx.fill();
    ctx.fillStyle = '#20595b';
    traceRoundedBox(ctx, bx + 2, by, bw - 8, bh * 0.72, 5, 2);
    ctx.fill();
    // Crisp soft snow blanket draped atop each trimmed hedge maze wall
    ctx.fillStyle = '#ffffff';
    traceRoundedBox(ctx, bx - 1, by - 2, bw + 2, 6.5, 3.5, 2);
    ctx.fill();
  }

  // Sculpted snow-dusted round winter shrubbery & topiary urns
  const shrubs = [-14, 152, 384, 492, 566];
  for (let i = 0; i < shrubs.length; i++) {
    const sx = shrubs[i] + aX;
    const sy = standBaseY - 16 + aY;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(sx - 5, sy + 6, 10, 10);
    ctx.fillStyle = '#1f5a59';
    ctx.beginPath();
    ctx.arc(sx, sy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(sx, sy - 2.5, 10.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.fill();
  }
  ctx.restore();

  // Snow-dusted stone garden balustrades bordering the conservatory terrace
  drawStoneBalustrade(ctx, -80 + aX, 162 + aX, standBaseY - 2 + aY, 16);
  drawStoneBalustrade(ctx, 378 + aX, w + 80 + aX, standBaseY - 2 + aY, 16);

  // --- LAYER 4 (0.72x): Wrought-Iron Lantern Walkways, Park Terrace Bleachers & Frosted Garden Fencing ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawStorybookBleachers(ctx, {
    x: 142 + pX,
    yBot: standBaseY + 10 + pY,
    w: 256,
    h: 36,
    rows: 4,
    plankLit: '#e2e8f0',
    plankDark: '#94a3b8',
    riserCol: '#475569',
    railCol: '#cbd5e1',
    snowEdge: '#ffffff',
    showSpectators: true,
    time: cheerTime,
  });

  // Delicate frosted wrought-iron garden fencing flanking the park bleachers
  const drawFrostedGardenFence = (x0: number, x1: number, baseY: number) => {
    const fh = 16;
    const topY = baseY - fh;
    ctx.save();
    ctx.fillStyle = '#475569';
    ctx.fillRect(x0, topY + 3, x1 - x0, 1.8);
    ctx.fillRect(x0, baseY - 4, x1 - x0, 2.0);
    for (let fx = x0 + 4; fx <= x1 - 4; fx += 8.5) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(fx - 0.9, topY + 1, 1.8, fh - 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(fx, topY + 1, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  drawFrostedGardenFence(-76 + pX, 138 + pX, standBaseY + 10 + pY);
  drawFrostedGardenFence(402 + pX, w + 76 + pX, standBaseY + 10 + pY);

  // Graceful wrought-iron park walkway lanterns casting warm amber glow
  const lanternXs = [-32, 66, 146, 394, 476, 574];
  for (let i = 0; i < lanternXs.length; i++) {
    const lx = lanternXs[i] + pX;
    const ly = standBaseY - 48 + pY;
    const flicker = 0.9 + 0.1 * Math.sin(time * 3.5 + i * 1.6);

    const halo = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
    halo.addColorStop(0, `rgba(254, 240, 138, ${(0.76 * flicker).toFixed(2)})`);
    halo.addColorStop(0.5, `rgba(251, 191, 36, ${(0.26 * flicker).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, ly, 34, 0, Math.PI * 2);
    ctx.fill();

    // Slender wrought-iron post with subtle scrollwork curl
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(lx - 1.8, ly + 5, 3.6, standBaseY + 10 + pY - ly);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(lx - 4.5, ly + 10, 3.5, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lx + 4.5, ly + 10, 3.5, Math.PI * 1.6, Math.PI);
    ctx.stroke();

    // Glowing amber glass lantern globe
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(lx, ly, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(lx - 6, ly - 3.5);
    ctx.lineTo(lx, ly - 9);
    ctx.lineTo(lx + 6, ly - 3.5);
    ctx.closePath();
    ctx.fill();
  }

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(224, 242, 254, 0)', 'rgba(30, 58, 95, 0.24)');
}

// ============================================================================
// STADIUM #14: `starlight_observatory_peak` — AURORA SUMMIT OBSERVATORY
//   High-altitude mountain weather & astronomy station: deep crisp alpine
//   summit night sky swept by luminous swaying emerald-and-violet aurora
//   ribbons and starlight (0.08x), sweeping high-altitude smooth bezierCurveTo
//   snow-covered mountain peaks rising above soft valley cloud mist (0.20x),
//   asymmetric high-altitude mountain weather & astronomy station featuring
//   detailed copper-domed wooden observatory buildings with glowing telescope
//   slit windows, weathered stone retaining terraces & anemometer/beacon masts
//   (0.42x), alpine stone-and-timber summit bleachers, snow-dusted stone
//   parapet walls & warm summit string beacons (0.72x).
// ============================================================================

const SUMMIT_FAR_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 184},
  {x: 6, y: 128},
  {x: 112, y: 164},
  {x: 218, y: 118},
  {x: 326, y: 160},
  {x: 432, y: 122},
  {x: 534, y: 158},
  {x: 634, y: 176},
];

const SUMMIT_MID_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 196},
  {x: 38, y: 148},
  {x: 156, y: 182},
  {x: 282, y: 146},
  {x: 404, y: 180},
  {x: 518, y: 142},
  {x: 634, y: 178},
];

function drawCopperObservatoryBuilding(
  ctx: CanvasRenderingContext2D,
  ox: number,
  baseY: number,
  rad: number,
  drumH: number,
  aimDir: -1 | 1,
  time: number,
): void {
  const deckY = baseY - drumH;
  const domeTopY = Math.max(82, deckY - rad - 2);

  ctx.save();
  // Warm weathered timber observatory drum with stone retaining base
  const wallGrad = ctx.createLinearGradient(ox - rad, deckY, ox + rad, deckY);
  wallGrad.addColorStop(0, '#9a6d4d');
  wallGrad.addColorStop(0.58, '#6e4a33');
  wallGrad.addColorStop(1, '#3d281c');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(ox - rad * 1.04, deckY, rad * 2.08, drumH + 6);

  // Subtle horizontal wood plank seams
  ctx.strokeStyle = 'rgba(30, 20, 14, 0.35)';
  ctx.lineWidth = 1;
  for (let ly = deckY + 7; ly < baseY - 12; ly += 7) {
    ctx.beginPath();
    ctx.moveTo(ox - rad * 1.02, ly);
    ctx.lineTo(ox + rad * 1.02, ly);
    ctx.stroke();
  }

  // Stone base plinth & copper equatorial catwalk ring
  ctx.fillStyle = '#475569';
  ctx.fillRect(ox - rad * 1.1, baseY - 14, rad * 2.2, 16);
  ctx.fillStyle = '#c2782e';
  ctx.fillRect(ox - rad * 1.12, deckY - 3, rad * 2.24, 5);

  // Glowing observatory study windows
  for (const frac of [-0.52, 0.52]) {
    drawMullionedWindow(
      ctx,
      ox + rad * frac - 4.5,
      deckY + 12,
      9,
      12,
      '#fef08a',
      'rgba(254, 240, 138, 0.52)',
      '#3d281c',
      true,
    );
  }

  // Verdigris-copper astronomical dome with smooth ribbed shine
  const domeGrad = ctx.createLinearGradient(ox - rad, domeTopY, ox + rad, deckY);
  domeGrad.addColorStop(0, '#5eead4');
  domeGrad.addColorStop(0.45, '#0f9488');
  domeGrad.addColorStop(1, '#115e59');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(ox, deckY - 2, Math.max(8, rad), Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Warm glowing telescope observation slit window inside the copper dome
  ctx.fillStyle = '#fef08a';
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(ox + aimDir * rad * 0.08, deckY - 3);
  ctx.quadraticCurveTo(
    ox + aimDir * rad * 0.44,
    deckY - rad * 0.62,
    ox + aimDir * rad * 0.12,
    deckY - rad * 0.94,
  );
  ctx.lineTo(ox + aimDir * rad * 0.3, deckY - rad * 0.86);
  ctx.quadraticCurveTo(
    ox + aimDir * rad * 0.56,
    deckY - rad * 0.54,
    ox + aimDir * rad * 0.26,
    deckY - 3,
  );
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Brass telescope tube tracking the northern lights
  const ang = aimDir * (0.54 + Math.sin(time * 0.5 + ox * 0.04) * 0.06);
  ctx.save();
  ctx.translate(ox + aimDir * rad * 0.22, deckY - rad * 0.56);
  ctx.rotate(ang);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-3.4, -rad * 0.72, 6.8, rad * 0.74);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(0, -rad * 0.72, 4.4, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawWeatherAnemometerMast(
  ctx: CanvasRenderingContext2D,
  mx: number,
  baseY: number,
  height: number,
  time: number,
  seed: number,
): void {
  const topY = Math.max(84, baseY - height);
  ctx.save();
  // Slender guyed steel weather mast
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(mx - 4, baseY);
  ctx.lineTo(mx, topY);
  ctx.lineTo(mx + 4, baseY);
  ctx.stroke();

  // Horizontal anemometer cross-arm with spinning wind cups
  const armY = topY + 14;
  const spin = 8 * Math.cos(time * 4.2 + seed);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(mx - spin, armY);
  ctx.lineTo(mx + spin, armY);
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(mx - spin, armY, 2.0, 0, Math.PI * 2);
  ctx.arc(mx + spin, armY, 2.0, 0, Math.PI * 2);
  ctx.fill();

  // Softly pulsing warm amber/teal summit aviation beacon at mast tip
  const pulse = 0.65 + 0.35 * Math.sin(time * 3.4 + seed);
  const bHalo = ctx.createRadialGradient(mx, topY, 1, mx, topY, 16);
  bHalo.addColorStop(0, `rgba(254, 240, 138, ${(0.82 * pulse).toFixed(2)})`);
  bHalo.addColorStop(0.55, `rgba(45, 212, 191, ${(0.32 * pulse).toFixed(2)})`);
  bHalo.addColorStop(1, 'rgba(45, 212, 191, 0)');
  ctx.fillStyle = bHalo;
  ctx.beginPath();
  ctx.arc(mx, topY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(mx, topY, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderRealWorldAuroraSummitObservatory(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Deep Crisp Alpine Summit Night Sky, Starlight & Swirling Emerald-Violet Aurora ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#040b1d', '#10244a', '#294070');
  drawTwinklingStars(ctx, 224, time, 42, 0.94);
  drawAuroraCurtains(ctx, w, 82 + parallax.skyY, time, 1.0, true);

  // Subtle occasional shooting stars across the high-altitude cosmos
  for (let i = 0; i < 2; i++) {
    const cyc = (time * (0.32 + i * 0.07) + i * 0.48) % 1;
    if (cyc > 0.36) continue;
    const u = cyc / 0.36;
    const mx = (i === 0 ? 430 : 240) - u * 168 + parallax.skyX;
    const my = (i === 0 ? 88 : 100) + u * 62 + parallax.skyY;
    const a = Math.sin(u * Math.PI) * 0.78;
    ctx.save();
    ctx.globalAlpha = a;
    const tg = ctx.createLinearGradient(mx, my, mx + 44, my - 16);
    tg.addColorStop(0, '#fef9c3');
    tg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + 44, my - 16);
    ctx.stroke();
    ctx.restore();
  }

  // --- LAYER 2 (0.20x): High-Altitude Smooth Curved Snowy Peaks Rising Above Soft Valley Cloud Mist ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  drawOrganicBezierMountainRange(ctx, w, {
    knots: SUMMIT_FAR_KNOTS,
    baseY: standBaseY - 30,
    parX: mX * 0.72,
    parY: mY * 0.7,
    sunTop: '#e2e8f0',
    sunBot: '#6b8ab3',
    shadeTop: '#1c355c',
    shadeBot: '#0f1d38',
    ridgeGlow: 'rgba(110, 231, 183, 0.36)',
    mistColor: 'rgba(125, 178, 214, 0.34)',
    mistHeight: 38,
    sunSide: -1,
  });

  // Floating valley cloud mist banks drifting gently between far & mid high-altitude peaks
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const cx = -50 + i * 94 + mX * 0.55 + Math.sin(time * 0.35 + i) * 8;
    const cy = standBaseY - 46 + (i % 2) * 8 + mY * 0.6;
    const cGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 62);
    cGrad.addColorStop(0, 'rgba(203, 230, 248, 0.34)');
    cGrad.addColorStop(1, 'rgba(203, 230, 248, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawOrganicBezierMountainRange(ctx, w, {
    knots: SUMMIT_MID_KNOTS,
    baseY: standBaseY - 12,
    parX: mX,
    parY: mY,
    sunTop: '#cbd5e1',
    sunBot: '#56759c',
    shadeTop: '#162c4d',
    shadeBot: '#0b172e',
    ridgeGlow: 'rgba(167, 243, 208, 0.34)',
    mistColor: 'rgba(30, 58, 95, 0.44)',
    mistHeight: 32,
    sunSide: -1,
  });

  // --- LAYER 3 (0.42x): Asymmetric Copper-Domed Wooden Observatory Station, Stone Terraces & Weather Masts ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const terraceTopY = standBaseY - 26 + aY;

  // Weathered alpine dressed-stone retaining terrace wall spanning full overdraw (-84..w+84)
  ctx.save();
  const stoneGrad = ctx.createLinearGradient(0, terraceTopY, 0, standBaseY + 18 + aY);
  stoneGrad.addColorStop(0, '#475569');
  stoneGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = stoneGrad;
  ctx.fillRect(-84 + aX, terraceTopY, w + 168, standBaseY + 18 + aY - terraceTopY);
  // Subtle masonry ashlar block seams + snow ledge on retaining terrace
  ctx.fillStyle = 'rgba(226, 232, 240, 0.1)';
  for (let row = 0; row < 3; row++) {
    const sy = terraceTopY + 5 + row * 9;
    for (let sx = -76 + (row % 2) * 14; sx < w + 76; sx += 28) {
      ctx.fillRect(sx + aX, sy, 22, 6);
    }
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-84 + aX, terraceTopY - 2.5, w + 168, 3.5);
  ctx.restore();

  // Left-center Hero Landmark: Primary Large Copper-Domed Wooden Observatory Building
  drawCopperObservatoryBuilding(ctx, 118 + aX, terraceTopY + 4, 38, 66, 1, time);
  // Attached low timber astronomer bunkhouse extending left into overdraw
  drawSwissChalet(ctx, {
    x: -44 + aX,
    baseY: terraceTopY + 4,
    w: 98,
    h: 44,
    timberLit: '#8d6447',
    timberDark: '#593c28',
    plasterLower: '#475569',
    roofCol: '#115e59',
    snowCol: '#e2e8f0',
    windowGlow: '#fef08a',
    windowHalo: 'rgba(254, 240, 138, 0.46)',
    hasBalcony: false,
    chimneySide: -1,
    smokeSeed: 0.28,
    time,
  });

  // Right-flank Asymmetric Weather & Telemetry Wing: smaller copper transit dome + weather lodge + anemometer masts!
  drawCopperObservatoryBuilding(ctx, 412 + aX, terraceTopY + 4, 27, 48, -1, time);
  drawSwissChalet(ctx, {
    x: 454 + aX,
    baseY: terraceTopY + 4,
    w: 112,
    h: 50,
    timberLit: '#7d563c',
    timberDark: '#4a3120',
    plasterLower: '#334155',
    roofCol: '#0f766e',
    snowCol: '#e2e8f0',
    windowGlow: '#fde047',
    windowHalo: 'rgba(251, 191, 36, 0.44)',
    hasBalcony: true,
    chimneySide: 1,
    smokeSeed: 0.72,
    time,
  });

  // High-altitude steel anemometer & summit weather beacon masts
  drawWeatherAnemometerMast(ctx, 48 + aX, terraceTopY + 2, 74, time, 0.4);
  drawWeatherAnemometerMast(ctx, 368 + aX, terraceTopY + 2, 68, time, 2.1);
  drawWeatherAnemometerMast(ctx, 566 + aX, terraceTopY + 2, 78, time, 3.8);

  // --- LAYER 4 (0.72x): Alpine Stone-and-Timber Bleachers, Snow-Dusted Stone Parapet & Summit String Beacons ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.2);

  drawRollingSnowdrift(
    ctx,
    w,
    standBaseY - 8 + pY,
    pitchTopY + 16,
    pX,
    7,
    '#cbd5e1',
    '#64748b',
    'rgba(167, 243, 208, 0.52)',
  );

  drawStorybookBleachers(ctx, {
    x: 144 + pX,
    yBot: standBaseY + 10 + pY,
    w: 252,
    h: 38,
    rows: 4,
    plankLit: '#8d6447',
    plankDark: '#593c28',
    riserCol: '#1e293b',
    railCol: '#94a3b8',
    snowEdge: '#e2e8f0',
    showSpectators: true,
    time: cheerTime,
  });

  // Snow-dusted stone parapet walls along left & right summit edges
  const drawSummitParapet = (x0: number, x1: number, baseY: number) => {
    const ph = 16;
    const topY = baseY - ph;
    ctx.save();
    ctx.fillStyle = '#334155';
    ctx.fillRect(x0, topY, x1 - x0, ph + 2);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.16)';
    for (let sx = x0 + 4; sx < x1 - 12; sx += 22) {
      ctx.fillRect(sx, topY + 4, 16, 6);
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x0 - 1, topY - 2, x1 - x0 + 2, 3.2);
    ctx.restore();
  };
  drawSummitParapet(-78 + pX, 138 + pX, standBaseY + 10 + pY);
  drawDugoutBooth(ctx, 404 + pX, standBaseY + 10 + pY, 64, 34, '#6b4933', '#3e291c', '#e2e8f0', '#fef08a');
  drawSummitParapet(472 + pX, w + 78 + pX, standBaseY + 10 + pY);

  // Warm summit string beacons spanning across the alpine terrace (-64..w+64)
  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 12 + pY,
    60,
    5,
    '#475569',
    ['#fef08a', '#5eead4', '#fbbf24'],
    'rgba(254, 240, 138, 0.56)',
    time,
    '#e2e8f0',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(9, 13, 22, 0.36)');
}

// ============================================================================
// STADIUM #15: `eternal_2027_citadel` — ETERNAL 2027 CITADEL
//   Grand hilltop winter festival citadel: royal twilight sky overlooking
//   starlight & celebratory New Year fireworks (0.08x), sweeping panoramic
//   snowy mountain valleys & floating cloud-mist layers far below the hilltop
//   (0.20x), grand illuminated festival citadel architecture featuring tiered
//   stone amphitheater stands, arched royal terrace walls & a ceremonial 2027
//   Golden Clocktower Crest framed heroically above center (0.42x), festive
//   amphitheater perimeter stands packed with cheering spectators, gilded iron
//   railings & fluttering golden ceremonial banners spanning the pitch (0.72x).
// ============================================================================

const CITADEL_VALLEY_KNOTS: readonly OrganicRidgeKnot[] = [
  {x: -90, y: 184},
  {x: 12, y: 146},
  {x: 118, y: 178},
  {x: 224, y: 142},
  {x: 326, y: 174},
  {x: 434, y: 138},
  {x: 538, y: 170},
  {x: 634, y: 182},
];

export function renderRealWorldEternal2027Citadel(
  ctx: CanvasRenderingContext2D,
  p: RealWorldStadiumRenderContext,
): void {
  const {viewW: w, pitchTopY, time, parallax} = p;
  const standBaseY = pitchTopY - 34;

  // --- LAYER 1 (0.08x): Royal Twilight Sky, Starlight, Soft Aurora & Celebratory New Year Fireworks ---
  drawSkyGradient(ctx, w, pitchTopY + 46, '#070c1b', '#1a204d', '#693c14');
  drawTwinklingStars(ctx, 222, time, 40, 0.92);
  drawAuroraCurtains(ctx, w, 82 + parallax.skyY, time * 0.85, 0.58, false);

  drawSoftFireworkBursts(
    ctx,
    [
      [84 + parallax.skyX, 110 + parallax.skyY, '#fbbf24', 0.05],
      [456 + parallax.skyX, 106 + parallax.skyY, '#fef08a', 0.4],
      [164 + parallax.skyX, 140 + parallax.skyY, '#38bdf8', 0.72],
      [378 + parallax.skyX, 136 + parallax.skyY, '#f59e0b', 0.22],
    ],
    time,
    0.54,
  );

  // Soft royal golden festival spotlight cones sweeping the hilltop citadel
  drawSoftLightCone(ctx, 38 + parallax.skyX, 84, w * 0.32, pitchTopY + 108, 90, time, 0, 0.78, '251, 191, 36', '254, 249, 195');
  drawSoftLightCone(ctx, w - 38 + parallax.skyX, 84, w * 0.68, pitchTopY + 108, 90, time, Math.PI * 0.78, 0.78, '251, 191, 36', '254, 249, 195');

  // --- LAYER 2 (0.20x): Panoramic Snowy Mountain Valleys & Floating Cloud-Mist Layers Below Hilltop ---
  const mX = parallax.mountainsX;
  const mY = parallax.mountainsY;

  drawOrganicBezierMountainRange(ctx, w, {
    knots: CITADEL_VALLEY_KNOTS,
    baseY: standBaseY - 46,
    parX: mX * 0.72,
    parY: mY * 0.7,
    sunTop: '#fde68a',
    sunBot: '#a15a1c',
    shadeTop: '#312e81',
    shadeBot: '#1a1847',
    ridgeGlow: 'rgba(254, 240, 138, 0.36)',
    mistColor: 'rgba(253, 230, 138, 0.24)',
    mistHeight: 36,
    sunSide: -1,
  });

  // Drifting golden-lit floating cloud-mist sea far below the elevated hilltop citadel
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const cx = -64 + i * 74 + mX * 0.55 + Math.sin(time * 0.38 + i) * 7;
    const cy = standBaseY - 46 + (i % 2) * 7 + mY * 0.65;
    const cGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 56);
    cGrad.addColorStop(0, 'rgba(254, 243, 199, 0.36)');
    cGrad.addColorStop(1, 'rgba(254, 243, 199, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 56, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // --- LAYER 3 (0.42x): Tiered Stone Amphitheater Stands, Arched Royal Terrace Walls & 2027 Golden Clocktower Crest ---
  const aX = parallax.architectureX;
  const aY = parallax.architectureY;
  const ctX = w * 0.5 + aX * 0.84;

  // Delicate rotating golden celestial clockwork halo behind the central 2027 Clocktower Crest
  ctx.save();
  ctx.translate(ctX, 174 + aY * 0.6);
  ctx.rotate(time * 0.3);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.4)';
  ctx.lineWidth = 4;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.3)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 49, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Grand Illuminated Festival Citadel Wings: Tiered Stone Amphitheater + Arched Royal Terrace Walls (-84..w+84)
  const colTopY = standBaseY - 96 + aY;
  const drawCitadelAmphitheaterWing = (xStart: number, wingW: number, side: -1 | 1) => {
    const x = xStart + aX;
    const h = standBaseY + aY - colTopY + 18;

    // Upper dressed-stone amphitheater curved rim + spectator tier behind royal arcade
    ctx.fillStyle = '#1e2747';
    ctx.fillRect(x, colTopY - 14, wingW, 18);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.68)';
    ctx.fillRect(x, colTopY - 15.5, wingW, 2.2);

    // Main arched royal stone terrace wall
    const wallGrad = ctx.createLinearGradient(x, colTopY, x, standBaseY + aY);
    wallGrad.addColorStop(0, '#2a355c');
    wallGrad.addColorStop(1, '#121830');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(x, colTopY, wingW, h);

    // Gilded dome cupola crowning the outer bastion of each wing
    const cupX = side < 0 ? x + 94 : x + wingW - 94;
    const cupY = colTopY - 14;
    const domeGrad = ctx.createLinearGradient(cupX - 20, cupY - 34, cupX + 20, cupY);
    domeGrad.addColorStop(0, '#fef9c3');
    domeGrad.addColorStop(0.5, '#fbbf24');
    domeGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.moveTo(cupX - 20, cupY);
    ctx.quadraticCurveTo(cupX - 16, cupY - 22, cupX, Math.max(82, cupY - 34));
    ctx.quadraticCurveTo(cupX + 16, cupY - 22, cupX + 20, cupY);
    ctx.closePath();
    ctx.fill();

    // Gilded royal cornice + snow trim
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x - 2, colTopY - 3, wingW + 4, 4.2);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x - 2, colTopY - 5.5, wingW + 4, 2.4);

    // Illuminated arched royal terrace gallery openings
    const arches = 4;
    const pad = 10;
    const span = (wingW - pad * 2) / arches;
    for (let a = 0; a < arches; a++) {
      const ax = x + pad + a * span + 6;
      const aw = span - 12;
      const ay = colTopY + 14;
      const ah = Math.max(36, h - 26);

      const archGrad = ctx.createLinearGradient(ax, ay, ax, ay + ah);
      archGrad.addColorStop(0, '#fef9c3');
      archGrad.addColorStop(0.45, '#fbbf24');
      archGrad.addColorStop(1, '#92400e');
      ctx.fillStyle = archGrad;
      traceRoundedBox(ctx, ax, ay, aw, ah, aw * 0.5, 0);
      ctx.fill();
    }

    // Fluttering ceremonial crimson-and-gold royal banners between terrace arches
    for (let b = 0; b < arches - 1; b++) {
      const bx = x + pad + (b + 1) * span - 4;
      const by = colTopY + 6;
      const wave = Math.sin(time * 3.2 + b + side) * 1.8;
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 8.5, by);
      ctx.lineTo(bx + 8.5 + wave, by + 26);
      ctx.lineTo(bx + 4.2 + wave * 0.8, by + 33);
      ctx.lineTo(bx + wave, by + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(bx + 2.6 + wave * 0.35, by + 4, 3.2, 20);
    }
  };

  drawCitadelAmphitheaterWing(-80, 266, -1);
  drawCitadelAmphitheaterWing(w - 186, 266, 1);

  // Ceremonial Centered 2027 Golden Clocktower Crest framed heroically above center (spire strictly below y: 78!)
  drawPaintedClocktower(
    ctx,
    ctX,
    standBaseY + 12 + aY,
    120 + aY * 0.65,
    80 + aY * 0.5,
    104,
    time,
    p.clockMinutesToMidnight,
    '#1f294d',
    '#0e152b',
    '#fef08a',
    '#b45309',
  );

  // --- LAYER 4 (0.72x): Festive Amphitheater Stands, Cheering Spectators, Gilded Iron Railings & Golden Banners ---
  const pX = parallax.perimeterX;
  const pY = parallax.perimeterY;
  const cheerTime = time * (1 + parallax.goalCheerBoost * 2.4);

  drawStorybookBleachers(ctx, {
    x: -60 + pX,
    yBot: standBaseY + 10 + pY,
    w: 228,
    h: 44,
    rows: 4,
    plankLit: '#b45309',
    plankDark: '#78350f',
    riserCol: '#1e1b4b',
    railCol: '#fbbf24',
    snowEdge: '#fef3c7',
    showSpectators: true,
    time: cheerTime,
  });
  drawStorybookBleachers(ctx, {
    x: w - 168 + pX,
    yBot: standBaseY + 10 + pY,
    w: 228,
    h: 44,
    rows: 4,
    plankLit: '#b45309',
    plankDark: '#78350f',
    riserCol: '#1e1b4b',
    railCol: '#fbbf24',
    snowEdge: '#fef3c7',
    showSpectators: true,
    time: cheerTime,
  });

  // Ornate gilded wrought-iron railings linking the amphitheater stands behind the goal
  drawGildedIronRailing(ctx, 170 + pX, w - 170 + pX, standBaseY + 10 + pY, 17);

  // Fluttering golden ceremonial banners spanning the pitch perimeter (-64..w+64)
  drawFestiveBunting(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 10 + pY,
    64,
    6,
    '#78350f',
    '#fbbf24',
    '#fef3c7',
    ['#fbbf24', '#fef08a', '#f59e0b', '#dc2626'],
    'rgba(254, 240, 138, 0.72)',
  );

  drawStringLanterns(
    ctx,
    -64 + pX,
    w + 64 + pX,
    standBaseY + 10 + pY,
    46,
    5,
    '#92400e',
    ['#fef9c3', '#fbbf24', '#fde047'],
    'rgba(254, 240, 138, 0.56)',
    time,
    '#fef3c7',
  );

  drawGoalContrastVeil(ctx, w, pitchTopY, 'rgba(15, 23, 42, 0)', 'rgba(9, 13, 22, 0.34)');
}
