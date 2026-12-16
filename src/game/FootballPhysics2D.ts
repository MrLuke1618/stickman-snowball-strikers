// ============================================================================
// SESSION 12: SELECTABLE DOMINANT FOOT, GROUNDED 2D FOOTBALL PHYSICS,
// AERODYNAMICS, ROUND-TUBE WOODWORK REBOUNDS & DIRECTIONAL STADIUM LIGHTING
// ============================================================================
// - Selectable Dominant Foot ('left' | 'right' | 'auto') with Inside Curl vs.
//   Outside Curl (+150) classification and smooth stance offsets
// - True airborne-only crosswind (zero drift on grounded/stationary balls)
// - Aerodynamic Magnus horizontal curve bend & late topspin crossbar dip
// - Strict ground-level (altitudePx <= 12) vs. elevated crossbar separation
// - Exact round-tube post/crossbar surface normal rebounds with 0.62-0.72
//   restitution energy loss & spin-induced deflection
// - Consistent per-stadium Directional Sunlight profiles across ALL 15
//   real-world winter stadiums for contact shadows & subtle character rim-lights
// ============================================================================

import type {FreeKickLane, Vec3} from '../../gameEngine';
import {clamp} from '../../utils/helper';

// ============================================================================
// 1. DOMINANT FOOT & INSIDE / OUTSIDE CURL CLASSIFICATION
// ============================================================================

export type DominantFoot = 'left' | 'right' | 'auto';
export type ResolvedKickFoot = 'left' | 'right';
export type CurlFootClassification = 'NONE' | 'INSIDE_CURL' | 'OUTSIDE_CURL';

export const DEFAULT_DOMINANT_FOOT: DominantFoot = 'auto';
export const OUTSIDE_CURL_BONUS_POINTS = 150;
export const GROUND_CONTACT_ALTITUDE_PX = 12;
export const AIRBORNE_WIND_MIN_ALTITUDE_PX = 2;

export function isValidDominantFoot(v: unknown): v is DominantFoot {
  return v === 'left' || v === 'right' || v === 'auto';
}

export function cycleDominantFoot(current: DominantFoot): DominantFoot {
  if (current === 'auto') return 'right';
  if (current === 'right') return 'left';
  return 'auto';
}

export function formatDominantFootLabel(foot: DominantFoot): string {
  if (foot === 'left') return 'LEFT';
  if (foot === 'right') return 'RIGHT';
  return 'AUTO';
}

/**
 * Computes net horizontal curve bend direction of a 3D spline from start to goal:
 * - Positive (> 0): ball curls left-to-right (concave right, whipping right).
 * - Negative (< 0): ball curls right-to-left (concave left, whipping left).
 * - Near 0: straight shot or balanced S-curve.
 */
export function computeNetHorizontalCurveDir(
  waypoints: readonly Vec3[],
  goalIndex: number,
): number {
  const endIdx = clamp(goalIndex, 2, waypoints.length - 1);
  if (waypoints.length < 4 || endIdx < 3) return 0;

  const start = waypoints[0];
  const end = waypoints[endIdx];
  const spanZ = Math.max(0.1, end.z - start.z);

  let weightedLatSum = 0;
  let weightTotal = 0;
  for (let i = 1; i < endIdx; i++) {
    const p = waypoints[i];
    const u = clamp((p.z - start.z) / spanZ, 0, 1);
    const straightX = start.x + (end.x - start.x) * u;
    const latDev = p.x - straightX;
    // Weight the second half of flight slightly higher so late whip defines curve direction
    const w = 0.65 + u * 0.7;
    weightedLatSum += latDev * w;
    weightTotal += w;
  }
  const avgLatDev = weightTotal > 0 ? weightedLatSum / weightTotal : 0;

  // Compare initial vs. final horizontal tangent slope (dx / dz)
  const initIdx = clamp(Math.floor(endIdx * 0.16), 1, endIdx - 1);
  const lateStartIdx = clamp(Math.floor(endIdx * 0.72), 1, endIdx - 1);
  const initSlope =
    (waypoints[initIdx].x - start.x) /
    Math.max(0.25, waypoints[initIdx].z - start.z);
  const endSlope =
    (end.x - waypoints[lateStartIdx].x) /
    Math.max(0.25, end.z - waypoints[lateStartIdx].z);
  const slopeDelta = endSlope - initSlope;

  // Bowing LEFT (avgLatDev < 0) curves LEFT-TO-RIGHT (+1), matching positive slopeDelta (+x whip)!
  const combined = -avgLatDev * 1.15 + slopeDelta * 0.85;
  return clamp(combined, -3.5, 3.5);
}

/**
 * Resolves the concrete kicking foot ('left' | 'right') for the current shot or live drag:
 * - 'left'  -> always left foot (stands naturally right of snowball, offsetX ~ +26px)
 * - 'right' -> always right foot (stands naturally left of snowball, offsetX ~ -26px)
 * - 'auto'  -> dynamically matches the live horizontal curve direction for natural athletic flow!
 */
export function resolveActiveKickFoot(
  dominantFoot: DominantFoot,
  netCurveDir: number,
  activeLane: FreeKickLane,
  fallbackFoot: ResolvedKickFoot = 'right',
): ResolvedKickFoot {
  if (dominantFoot === 'left') return 'left';
  if (dominantFoot === 'right') return 'right';

  // AUTO (Two-Footed): match natural inside-curl foot whenever curve intent is clear
  if (netCurveDir > 0.14) return 'left';
  if (netCurveDir < -0.14) return 'right';

  if (activeLane === 'RIGHT') return 'left';
  if (activeLane === 'LEFT') return 'right';
  return fallbackFoot;
}

/**
 * Classifies a curved goal as INSIDE CURL vs. OUTSIDE CURL (+150) based on the active
 * kicking foot vs. net horizontal curve direction:
 * - INSIDE CURL:  Left foot curling left-to-right (curveDir > 0) OR Right foot curling right-to-left (curveDir < 0)
 * - OUTSIDE CURL: Left foot curling right-to-left (curveDir < 0) OR Right foot curling left-to-right (curveDir > 0)
 */
export function classifyCurlByFoot(
  resolvedFoot: ResolvedKickFoot,
  netCurveDir: number,
  curveBendMeters: number,
  isSCurve: boolean,
): CurlFootClassification {
  const meaningfulBend =
    curveBendMeters >= 0.56 || (isSCurve && Math.abs(netCurveDir) >= 0.14);
  if (!meaningfulBend || Math.abs(netCurveDir) < 0.14) {
    return 'NONE';
  }

  const isInside =
    (resolvedFoot === 'left' && netCurveDir > 0) ||
    (resolvedFoot === 'right' && netCurveDir < 0);
  return isInside ? 'INSIDE_CURL' : 'OUTSIDE_CURL';
}

// ============================================================================
// 2. AERODYNAMICS: AIRBORNE-ONLY CROSSWIND, MAGNUS CURVE & LATE TOPSPIN DIP
// ============================================================================

export interface AirborneCrosswindParams {
  enabled: boolean;
  inFlight: boolean;
  altitudePx: number;
  windDirection: -1 | 1;
  windSpeedKmh: number;
  maxDriftMeters: number;
  windMitigationScale: number;
  swirlMod: number;
  estFlightSec: number;
  dt: number;
}

/**
 * Strictly enforces airborne-only crosswind:
 * - Stationary ready balls and grounded balls (altitudePx <= 2) experience ZERO wind drift!
 * - Airborne balls ramp smoothly into full crosswind drift once elevated above the snowy turf.
 */
export function computeAirborneCrosswindStep(
  params: AirborneCrosswindParams,
): {stepDrift: number; maxTotalDrift: number} {
  if (
    !params.enabled ||
    !params.inFlight ||
    params.altitudePx <= AIRBORNE_WIND_MIN_ALTITUDE_PX
  ) {
    return {stepDrift: 0, maxTotalDrift: 0};
  }

  const speedNorm = clamp(params.windSpeedKmh / 24, 0.35, 1.0);
  const maxTotalDrift =
    params.maxDriftMeters * speedNorm * params.windMitigationScale;

  // Smooth aerodynamic ramp from 0 at 2px altitude to full wind authority at 16px+
  const altitudeFactor = clamp(
    (params.altitudePx - AIRBORNE_WIND_MIN_ALTITUDE_PX) / 14,
    0,
    1,
  );
  const stepDrift =
    params.windDirection *
    (maxTotalDrift / Math.max(0.45, params.estFlightSec)) *
    params.swirlMod *
    altitudeFactor *
    params.dt;

  return {stepDrift, maxTotalDrift};
}

export interface AerodynamicRefinementParams {
  powerPct: number;
  goalH: number;
  ballR: number;
  outsideFootCurveBoost: number;
  dippingKnuckleLevel: number;
  isOutsideCurl: boolean;
  isVolley: boolean;
  isWingmanCombo: boolean;
}

/**
 * Applies realistic aerodynamic Magnus horizontal curve bend & late topspin dip
 * directly onto the flight waypoints:
 * - High-arc / high-power strikes dip crisply beneath the crossbar on the final
 *   55% of flight instead of floating flat over the bar (harmonizing cleanly with
 *   the Dipping Knuckle Shot Pro Skill!).
 * - Outside-foot trivela curls receive crisp late aerodynamic whip while staying
 *   faithful to the player's target point.
 */
export function applyAerodynamicMagnusAndTopspinDip(
  waypoints: Vec3[],
  goalIndex: number,
  params: AerodynamicRefinementParams,
): void {
  const endIdx = clamp(goalIndex, 3, waypoints.length - 1);
  if (endIdx < 4) return;

  const start = waypoints[0];
  const goalPt = waypoints[endIdx];
  const spanZ = Math.max(0.2, goalPt.z - start.z);

  // 1. Subtle aerodynamic Magnus curve amplification (peaks smoothly mid-to-late flight)
  if (!params.isWingmanCombo) {
    const magnusFactor =
      0.045 +
      params.outsideFootCurveBoost +
      (params.isOutsideCurl ? 0.055 : 0.02);
    for (let i = 1; i < endIdx; i++) {
      const u = clamp((waypoints[i].z - start.z) / spanZ, 0, 1);
      const straightX = start.x + (goalPt.x - start.x) * u;
      const latDev = waypoints[i].x - straightX;
      // Asymmetric sine curve peaking around u ~ 0.58 for authentic late Magnus whip
      const aeroEnvelope = Math.sin(Math.pow(u, 0.86) * Math.PI);
      waypoints[i].x = straightX + latDev * (1 + magnusFactor * aeroEnvelope);
    }
  }

  // 2. Late Topspin Dip on high-arc / high-power shots (harmonizes with Dipping Knuckle Shot!)
  let peakY = goalPt.y;
  for (let i = 1; i <= endIdx; i++) {
    if (waypoints[i].y > peakY) peakY = waypoints[i].y;
  }

  const highPowerNorm = clamp((params.powerPct - 74) / 26, 0, 1);
  const isHighArc = peakY >= params.goalH * 0.68 || goalPt.y >= params.goalH * 0.72;
  if (!params.isVolley && (highPowerNorm > 0.05 || isHighArc)) {
    const baseTopspinDip =
      (0.08 + highPowerNorm * 0.16) * (isHighArc ? 1.15 : 0.65);
    const skillBonusDip = params.dippingKnuckleLevel * 0.028;

    // Gentle crossbar-friendly dip when aimed near/just over the top bar
    let desiredDrop = baseTopspinDip + skillBonusDip;
    if (goalPt.y > params.goalH - 0.34 && goalPt.y < params.goalH + 0.58) {
      const targetUnderBar =
        params.goalH - 0.2 - params.dippingKnuckleLevel * 0.012;
      desiredDrop = Math.min(
        Math.max(desiredDrop, (goalPt.y - targetUnderBar) * 0.72),
        0.26 + params.dippingKnuckleLevel * 0.044,
      );
    } else {
      // Keep mid-height shots true to player aim with only subtle realistic gravity-topspin feel
      desiredDrop = Math.min(desiredDrop, 0.14 + params.dippingKnuckleLevel * 0.012);
    }

    if (desiredDrop > 0.01) {
      const dipStartIdx = Math.floor(endIdx * 0.42);
      for (let i = dipStartIdx; i <= endIdx; i++) {
        const uLate = clamp(
          (i - dipStartIdx) / Math.max(1, endIdx - dipStartIdx),
          0,
          1,
        );
        // Smooth late cubic-quadratic dip under the crossbar
        const dipCurve = Math.pow(uLate, 2.15);
        waypoints[i].y = Math.max(
          params.ballR,
          waypoints[i].y - desiredDrop * dipCurve,
        );
      }
      // Match post-goal continuation tail smoothly to new dipped goal-line height
      const newGoalY = waypoints[endIdx].y;
      const tailDelta = newGoalY - goalPt.y;
      for (let i = endIdx + 1; i < waypoints.length; i++) {
        waypoints[i].y = Math.max(params.ballR, waypoints[i].y + tailDelta);
      }
    }
  }
}

// ============================================================================
// 3. STRICT GROUND VS. AIR SEPARATION & ROUND-TUBE POST/CROSSBAR REBOUNDS
// ============================================================================

export interface WoodworkCollisionInput {
  crossX: number;
  crossY: number;
  prevX: number;
  prevY: number;
  prevZ: number;
  goalZ: number;
  goalHalfW: number;
  goalH: number;
  ballR: number;
  altitudePx: number;
  ballVel: Vec3;
  ballSpinX: number;
}

export interface WoodworkCollisionResult {
  hit: boolean;
  part: 'NONE' | 'LEFT_POST' | 'RIGHT_POST' | 'CROSSBAR';
  goesInGoal: boolean;
  reflectedVel: Vec3;
  contactPos: Vec3;
  shakeDirX: number;
  shakeDirY: number;
}

/**
 * Evaluates exact round-tube post & crossbar collisions with:
 * - Strict ground-level (altitudePx <= 12) vs. elevated air separation:
 *   grounded rolling/skimming balls NEVER trigger mid-air crossbar collisions!
 * - Exact round-tube surface normal reflection from the tube centerline to ball contact.
 * - Realistic elastic restitution / energy loss (0.64-0.68 damping) + spin-induced deflection.
 */
export function evaluateGoalWoodworkCollision(
  input: WoodworkCollisionInput,
): WoodworkCollisionResult {
  const {
    crossX,
    crossY,
    prevZ,
    goalZ,
    goalHalfW,
    goalH,
    ballR,
    altitudePx,
    ballVel,
    ballSpinX,
  } = input;

  const postRadius = 0.135;
  const tubeContactR = postRadius + ballR * 0.62;

  // Strict Ground-Level vs. Elevated Air Separation:
  // Crossbar is strictly elevated; low ground balls (altitudePx <= 12) can NEVER collide with crossbar!
  const isElevatedForCrossbar =
    altitudePx > GROUND_CONTACT_ALTITUDE_PX &&
    crossY >= goalH - tubeContactR &&
    crossY <= goalH + tubeContactR &&
    Math.abs(crossX) <= goalHalfW + tubeContactR;

  const nearLeftPost =
    Math.abs(crossX + goalHalfW) <= tubeContactR &&
    crossY <= goalH + tubeContactR;

  const nearRightPost =
    Math.abs(crossX - goalHalfW) <= tubeContactR &&
    crossY <= goalH + tubeContactR;

  if (!isElevatedForCrossbar && !nearLeftPost && !nearRightPost) {
    return {
      hit: false,
      part: 'NONE',
      goesInGoal: false,
      reflectedVel: {...ballVel},
      contactPos: {x: crossX, y: crossY, z: goalZ},
      shakeDirX: 0,
      shakeDirY: 0,
    };
  }

  // Pick closest tube when ball clips the top-corner 90-degree junction
  const distLeft = nearLeftPost ? Math.abs(crossX + goalHalfW) : Infinity;
  const distRight = nearRightPost ? Math.abs(crossX - goalHalfW) : Infinity;
  const distBar = isElevatedForCrossbar ? Math.abs(crossY - goalH) : Infinity;

  let part: 'LEFT_POST' | 'RIGHT_POST' | 'CROSSBAR' = 'CROSSBAR';
  if (distLeft <= distRight && distLeft <= distBar) {
    part = 'LEFT_POST';
  } else if (distRight <= distLeft && distRight <= distBar) {
    part = 'RIGHT_POST';
  }

  // Realistic metal-tube elastic restitution (~0.66 energy retention -> 0.62..0.72 band)
  const restitution = part === 'CROSSBAR' ? 0.65 : 0.68;
  const tangentialRetention = 0.86;
  const spinKick = clamp(ballSpinX * 0.24, -2.6, 2.6);

  if (part === 'CROSSBAR') {
    // Round horizontal tube centered at (crossX, goalH, goalZ)
    const dy = crossY - goalH;
    const dz = Math.min(-0.04, prevZ - goalZ);
    const nLen = Math.max(0.001, Math.hypot(dy, dz));
    const ny = dy / nLen;
    const nz = dz / nLen;

    const vDotN = ballVel.y * ny + ballVel.z * nz;
    let rvx = ballVel.x * tangentialRetention + spinKick * 0.35;
    let rvy =
      vDotN < 0
        ? (ballVel.y - (1 + restitution) * vDotN * ny)
        : ballVel.y * restitution;
    let rvz =
      vDotN < 0
        ? (ballVel.z - (1 + restitution) * vDotN * nz)
        : -Math.abs(ballVel.z) * restitution;

    // Under-edge contact inside goal width deflects steeply down across the goal line (BAR DOWN!)
    const hitsUnderside =
      crossY < goalH - 0.015 && Math.abs(crossX) < goalHalfW - 0.03;
    if (hitsUnderside) {
      rvy = -Math.max(2.6, Math.abs(rvy) * 0.82 + 1.4);
      rvz = Math.max(4.8, Math.abs(ballVel.z) * 0.56);
    } else {
      // Top/front face rebound bounces naturally back out onto the snowy turf with gravity!
      rvy = Math.max(2.4, Math.abs(rvy) * 0.72 + 1.8);
      rvz = -Math.max(4.4, Math.abs(rvz));
    }

    return {
      hit: true,
      part: 'CROSSBAR',
      goesInGoal: hitsUnderside,
      reflectedVel: {x: rvx, y: rvy, z: rvz},
      contactPos: {
        x: crossX,
        y: goalH + ny * tubeContactR,
        z: goalZ + nz * (hitsUnderside ? 0.04 : tubeContactR),
      },
      shakeDirX: 0,
      shakeDirY: hitsUnderside ? 1 : -0.8,
    };
  }

  // Round vertical Left or Right Post tube centered at (postX, crossY, goalZ)
  const postX = part === 'LEFT_POST' ? -goalHalfW : goalHalfW;
  const dx = crossX - postX;
  const dz = Math.min(-0.04, prevZ - goalZ);
  const nLen = Math.max(0.001, Math.hypot(dx, dz));
  const nx = dx / nLen;
  const nz = dz / nLen;

  const vDotN = ballVel.x * nx + ballVel.z * nz;
  let rvx =
    vDotN < 0
      ? ballVel.x - (1 + restitution) * vDotN * nx
      : ballVel.x * restitution;
  let rvz =
    vDotN < 0
      ? ballVel.z - (1 + restitution) * vDotN * nz
      : -Math.abs(ballVel.z) * restitution;
  let rvy = Math.max(1.8, ballVel.y * 0.64 + 1.6);

  // Spin-induced deflection along post surface tangent
  rvx += spinKick * 0.52;

  const insidePostEdge =
    Math.abs(crossX) < goalHalfW - 0.02 && crossY < goalH - 0.02;
  if (insidePostEdge) {
    // Inner round-tube glance kicks off the inside of the post into the side netting!
    const inwardSign = part === 'LEFT_POST' ? 1 : -1;
    rvx = inwardSign * Math.max(2.2, Math.abs(rvx) * 0.72);
    rvz = Math.max(4.6, Math.abs(ballVel.z) * 0.58);
  } else {
    // Outer/front tube rebound bounces naturally away from the goal frame onto the turf
    const outwardSign = part === 'LEFT_POST' ? -1 : 1;
    rvx =
      Math.abs(rvx) < 2.4
        ? outwardSign * (2.6 + Math.abs(ballVel.x) * 0.35)
        : rvx;
    rvz = -Math.max(4.2, Math.abs(rvz));
  }

  return {
    hit: true,
    part,
    goesInGoal: insidePostEdge,
    reflectedVel: {x: rvx, y: rvy, z: rvz},
    contactPos: {
      x: postX + nx * tubeContactR,
      y: Math.max(ballR, crossY),
      z: goalZ + nz * (insidePostEdge ? 0.04 : tubeContactR),
    },
    shakeDirX: part === 'LEFT_POST' ? 1 : -1,
    shakeDirY: 0.25,
  };
}

// ============================================================================
// 4. CONSISTENT PER-STADIUM DIRECTIONAL SUNLIGHT, CONTACT SHADOWS & RIM-LIGHTS
// Mapped accurately to ALL 15 authentic real-world winter locations!
// ============================================================================

export interface StadiumLightingProfile {
  /** Horizontal light direction (-1 = lit from left, 0 = overhead, +1 = lit from right). */
  lightDirX: number;
  /** Vertical light direction (-1 = overhead). */
  lightDirY: number;
  /** Horizontal shadow shift per unit altitude/size (points opposite lightDirX). */
  shadowOffsetX: number;
  /** Vertical ground shadow projection bias. */
  shadowOffsetY: number;
  /** Ground shadow base opacity. */
  shadowAlpha: number;
  /** Directional rim-light highlight color matching active sky illumination. */
  rimColor: string;
  /** Directional rim-light opacity (subtle & crisp). */
  rimIntensity: number;
}

const STADIUM_LIGHTING_PROFILES: Readonly<
  Record<string, StadiumLightingProfile>
> = {
  // 1. Alpine Morning — bright morning sun top-left (sunX = 94)
  alpine_morning: {
    lightDirX: -0.78,
    lightDirY: -0.62,
    shadowOffsetX: 0.34,
    shadowOffsetY: 0.14,
    shadowAlpha: 0.34,
    rimColor: '#fffbeb',
    rimIntensity: 0.52,
  },
  // 2. Frosty Crisp Dawn — rose-gold sunrise slightly right of center (sunX = 294)
  frosty_crisp_dawn: {
    lightDirX: 0.34,
    lightDirY: -0.58,
    shadowOffsetX: -0.18,
    shadowOffsetY: 0.16,
    shadowAlpha: 0.3,
    rimColor: '#fde6c2',
    rimIntensity: 0.48,
  },
  // 3. Cozy Sunset Peaks — warm alpenglow sunset on right (sunX = 334)
  cozy_sunset_peaks: {
    lightDirX: 0.66,
    lightDirY: -0.52,
    shadowOffsetX: -0.34,
    shadowOffsetY: 0.18,
    shadowAlpha: 0.32,
    rimColor: '#fed7aa',
    rimIntensity: 0.54,
  },
  // 4. Twilight Northern Aurora — emerald-violet aurora overhead
  twilight_northern_aurora: {
    lightDirX: -0.14,
    lightDirY: -0.92,
    shadowOffsetX: 0.09,
    shadowOffsetY: 0.12,
    shadowAlpha: 0.28,
    rimColor: '#6ee7b7',
    rimIntensity: 0.46,
  },
  // 5. Starlit Midnight Snow — silver crescent moon top-right (moonX = 452)
  starlit_midnight_snow: {
    lightDirX: 0.72,
    lightDirY: -0.66,
    shadowOffsetX: -0.28,
    shadowOffsetY: 0.14,
    shadowAlpha: 0.3,
    rimColor: '#dbeafe',
    rimIntensity: 0.46,
  },
  // 6. Candy Cane Wonderland — pastel twilight & left carousel lantern glow
  candy_cane_wonderland: {
    lightDirX: -0.26,
    lightDirY: -0.76,
    shadowOffsetX: 0.14,
    shadowOffsetY: 0.14,
    shadowAlpha: 0.28,
    rimColor: '#fef08a',
    rimIntensity: 0.46,
  },
  // 7. Glacier Ice Cavern — glacial skylight vault directly overhead
  glacier_ice_cavern: {
    lightDirX: 0.0,
    lightDirY: -0.96,
    shadowOffsetX: 0.04,
    shadowOffsetY: 0.12,
    shadowAlpha: 0.26,
    rimColor: '#a5f3fc',
    rimIntensity: 0.5,
  },
  // 8. 2027 Gold Floodlight Night — tall stadium floodlight beams overhead
  gold_floodlight_night_2027: {
    lightDirX: 0.1,
    lightDirY: -0.94,
    shadowOffsetX: -0.06,
    shadowOffsetY: 0.12,
    shadowAlpha: 0.32,
    rimColor: '#fef9c3',
    rimIntensity: 0.52,
  },
  // 9. Cyber Winter Neon Arena — cyan left / gold right rooftop beams
  cyber_winter_neon_arena: {
    lightDirX: -0.34,
    lightDirY: -0.82,
    shadowOffsetX: 0.18,
    shadowOffsetY: 0.12,
    shadowAlpha: 0.3,
    rimColor: '#38bdf8',
    rimIntensity: 0.54,
  },
  // 10. Grand Championship Gala — royal golden floodlights & palace fireworks
  grand_championship_gala: {
    lightDirX: 0.16,
    lightDirY: -0.9,
    shadowOffsetX: -0.1,
    shadowOffsetY: 0.13,
    shadowAlpha: 0.31,
    rimColor: '#fde047',
    rimIntensity: 0.52,
  },
  // 11. Starlight Fjord Harbor — silver moon top-left (moonX = 112)
  snowman_village_square: {
    lightDirX: -0.68,
    lightDirY: -0.68,
    shadowOffsetX: 0.28,
    shadowOffsetY: 0.14,
    shadowAlpha: 0.3,
    rimColor: '#e0f2fe',
    rimIntensity: 0.46,
  },
  // 12. Toymaker Clockwork Plaza — warm plaza glow & brass streetlamps
  toymaker_clockwork_factory: {
    lightDirX: 0.24,
    lightDirY: -0.8,
    shadowOffsetX: -0.14,
    shadowOffsetY: 0.14,
    shadowAlpha: 0.29,
    rimColor: '#fde68a',
    rimIntensity: 0.5,
  },
  // 13. Crystal Palace Gardens — frosted twilight & glowing glass conservatory
  frozen_harbor_lighthouse: {
    lightDirX: -0.26,
    lightDirY: -0.78,
    shadowOffsetX: 0.14,
    shadowOffsetY: 0.14,
    shadowAlpha: 0.28,
    rimColor: '#fce7f3',
    rimIntensity: 0.46,
  },
  // 14. Aurora Summit Observatory — high-altitude aurora overhead
  starlight_observatory_peak: {
    lightDirX: -0.16,
    lightDirY: -0.92,
    shadowOffsetX: 0.1,
    shadowOffsetY: 0.12,
    shadowAlpha: 0.28,
    rimColor: '#5eead4',
    rimIntensity: 0.5,
  },
  // 15. Eternal 2027 Citadel — celestial golden clocktower & festival floodlights
  eternal_2027_citadel: {
    lightDirX: 0.12,
    lightDirY: -0.92,
    shadowOffsetX: -0.08,
    shadowOffsetY: 0.13,
    shadowAlpha: 0.32,
    rimColor: '#fef08a',
    rimIntensity: 0.56,
  },
};

export function getStadiumLightingProfile(
  stadiumId: string,
  overrides?: {
    twilightAuroraBlend?: number;
    finalArenaBlend?: number;
  },
): StadiumLightingProfile {
  const base =
    STADIUM_LIGHTING_PROFILES[stadiumId] ??
    STADIUM_LIGHTING_PROFILES.alpine_morning;

  // Honor 2027 Holiday Cup tournament atmosphere progression when playing on Alpine Morning
  if (stadiumId === 'alpine_morning' && overrides) {
    const fa = clamp(overrides.finalArenaBlend ?? 0, 0, 1);
    const tw = clamp(overrides.twilightAuroraBlend ?? 0, 0, 1);
    if (fa > 0.45) {
      return STADIUM_LIGHTING_PROFILES.gold_floodlight_night_2027;
    }
    if (tw > 0.45) {
      return STADIUM_LIGHTING_PROFILES.twilight_northern_aurora;
    }
  }
  return base;
}

/**
 * Draws a grounded contact shadow aligned cleanly to the active stadium's sky light source.
 * Shifts smoothly along (lighting.shadowOffsetX, lighting.shadowOffsetY) as object altitude rises!
 */
export function drawDirectionalContactShadow(
  ctx: CanvasRenderingContext2D,
  groundSx: number,
  groundSy: number,
  rx: number,
  ry: number,
  altitudePx: number,
  heightScalePx: number,
  lighting: StadiumLightingProfile,
  opacityScale = 1,
): void {
  const safeAlt = Math.max(0, altitudePx);
  const altShrink = clamp(1 - safeAlt * 0.0042, 0.34, 1);
  const castDist = Math.min(46, (heightScalePx * 0.2 + safeAlt * 0.48));
  const sx = groundSx + lighting.shadowOffsetX * castDist;
  const sy = groundSy + 3 + lighting.shadowOffsetY * Math.min(18, safeAlt * 0.22);
  const alpha = clamp(lighting.shadowAlpha * altShrink * opacityScale, 0.06, 0.42);

  ctx.save();
  ctx.fillStyle = `rgba(15, 23, 42, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(
    sx,
    sy,
    Math.max(0, rx * altShrink),
    Math.max(0, ry * altShrink),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();
}

/**
 * Paints a crisp, subtle directional rim-light edge highlight along the lit side
 * of a circular head or snowball, harmonized with the active stadium's sky lighting.
 */
export function drawCircularRimLight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  lighting: StadiumLightingProfile,
  thicknessScale = 0.14,
): void {
  const r = Math.max(2, radius);
  const rimR = Math.max(1.2, r * 0.88);
  const lightAngle = Math.atan2(lighting.lightDirY, lighting.lightDirX);
  const arcHalfSpan = 0.85;

  ctx.save();
  ctx.globalAlpha = lighting.rimIntensity;
  ctx.strokeStyle = lighting.rimColor;
  ctx.lineWidth = Math.max(1.4, Math.min(3.4, r * thicknessScale));
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(
    cx,
    cy,
    rimR,
    lightAngle - arcHalfSpan,
    lightAngle + arcHalfSpan,
  );
  ctx.stroke();
  ctx.restore();
}
