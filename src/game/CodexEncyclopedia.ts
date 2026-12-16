// ============================================================================
// SESSION 11 + 15A: INTERACTIVE ILLUSTRATED `HOW TO PLAY CODEX` ENCYCLOPEDIA
// Strict 9:16 (540x960) Zero-Overflow Visual Guide • 10 Animated Chapters
// Includes Chapter 10 (`MOVIE THEATER AND STORY REELS`) from Session 15A
// ============================================================================
import {sanitizeStoryText} from '../../RealmOneStoryData';
import {
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_BANNER_FONT,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';

export type CodexDiagramId =
  | 'controls'
  | 'curve_power'
  | 'wind_trenches'
  | 'frost_solar'
  | 'wingman_combos'
  | 'bumpers_portals'
  | 'boss_rewind'
  | 'mascots_skills'
  | 'wingman_assist'
  | 'movie_theater';

export interface CodexChapterSpec {
  id: string;
  diagramId: CodexDiagramId;
  title: string;
  tips: readonly [string, string, string];
}

export interface CodexRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CodexHitLayout {
  panel: CodexRect;
  prevArrow: CodexRect;
  nextArrow: CodexRect;
  doneButton: CodexRect;
  diagram: CodexRect;
  dotCenters: ReadonlyArray<{x: number; y: number; index: number}>;
}

export interface CodexRenderState {
  chapterIndex: number;
  codexTime: number;
  pressedControl: 'prev' | 'next' | 'done' | null;
  dragOffsetX?: number;
}

/**
 * Strips any hyphens, em-dashes, en-dashes, asterisks, bullets, or ellipsis
 * characters while routing through canonical `sanitizeStoryText()`.
 */
export function cleanCodexText(raw: string): string {
  return sanitizeStoryText(raw)
    .replace(/[•·…]/g, ' ')
    .replace(/\.\.\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Complete 10-Chapter Codex Registry (Chapters 01 through 10).
 */
export const CODEX_CHAPTERS: readonly CodexChapterSpec[] = [
  {
    id: 'controls',
    diagramId: 'controls',
    title: 'DESKTOP AND MOBILE CONTROLS',
    tips: [
      'Press near the snowball and drag a smooth curve toward goal.',
      'On phones, hold with one hand and curve shots with your thumb.',
      'Drag fast for power or nudge left and right midair to bend.',
    ],
  },
  {
    id: 'curve_power',
    diagramId: 'curve_power',
    title: 'CURVE SPIN AND POWER GAUGE',
    tips: [
      'Drag gently around blockers for a smooth finesse curve shot.',
      'Swipe fast or hold briefly at the end to charge past 85 percent.',
      'Hit swaying corner ornaments to shatter them and restore a star.',
    ],
  },
  {
    id: 'wind_trenches',
    diagramId: 'wind_trenches',
    title: 'NORTH WIND AND SNOW TRENCHES',
    tips: [
      'Check the wind arrow first because high shots drift in gusts.',
      'Low skimming shots carve deep snow trenches across the turf.',
      'Kick a second low shot along a trench to glide faster to goal.',
    ],
  },
  {
    id: 'frost_solar',
    diagramId: 'frost_solar',
    title: 'FROST FREEZE AND SOLAR MELT',
    tips: [
      'Soft frost shots freeze ice boost tiles and chill snowmen solid.',
      'Strong solar shots at 85 percent power melt snowmen into puddles.',
      'Blast a solar shot over an ice tile to trigger a steam nova.',
    ],
  },
  {
    id: 'wingman_combos',
    diagramId: 'wingman_combos',
    title: 'WINGMAN PASSES AND TEAM COMBOS',
    tips: [
      'Sweep one smooth curve through glowing teammate rings to link up.',
      'Your wide winger lofts an aerial cross to your target striker.',
      'Finish with a diving header or scissor volley for bonus gold.',
    ],
  },
  {
    id: 'bumpers_portals',
    diagramId: 'bumpers_portals',
    title: 'CANDY BUMPERS AND WARP PORTALS',
    tips: [
      'Bank your curve off candy bumpers for a faster rebound to goal.',
      'Aim into the cyan portal to warp out of the violet exit portal.',
      'Bank shots and portal goals award huge bonus points and gold.',
    ],
  },
  {
    id: 'boss_rewind',
    diagramId: 'boss_rewind',
    title: 'BOSS KEEPERS AND HOLIDAY REWIND',
    tips: [
      'Watch boss keepers closely as they rush out or bluff dives.',
      'Curve through the moving golden ring to double your goal reward.',
      'Tap holiday rewind right after a miss to restore your lost star.',
    ],
  },
  {
    id: 'mascots_skills',
    diagramId: 'mascots_skills',
    title: 'MASCOTS, PRO SKILLS AND LOCKER ROOM',
    tips: [
      'Equip sideline mascots for cheering animations and match perks.',
      'Upgrade twelve pro striker skills with gold for stronger kicks.',
      'Unlock 110 kits, hats, balls, stadiums, mascots, and explosions.',
    ],
  },
  {
    id: 'wingman_assist',
    diagramId: 'wingman_assist',
    title: 'WINGMAN TACTICAL ASSIST',
    tips: [
      'Slide your cyan wingman into open lanes with arrows or taps.',
      'Trigger a volley pass or spirit gust midflight to build synergy.',
      'Reach 100 percent synergy to unleash a twin fireball strike.',
    ],
  },
  {
    id: 'movie_theater',
    diagramId: 'movie_theater',
    title: 'MOVIE THEATER AND STORY REELS',
    tips: [
      'Clear prologue chapters, season finales, and the cup to unlock 26 reels.',
      'Finish seasons 5, 10, 15, and 20 to unlock 4 grand endings.',
      'Tap watch reel to replay scenes with pause, skip, and bouncing captions.',
    ],
  },
];

// ============================================================================
// EXACT 540x960 ZERO-OVERFLOW PORTRAIT LAYOUT CONSTANTS & HITBOX HELPERS
// ============================================================================

export function getCodexHitLayout(
  totalChapters = CODEX_CHAPTERS.length,
): CodexHitLayout {
  const safeCount = Math.max(1, totalChapters);
  const dotSpan = Math.min(340, Math.max(180, (safeCount - 1) * 32));
  const dotStep = safeCount > 1 ? dotSpan / (safeCount - 1) : 0;
  const startX = 270 - dotSpan * 0.5;
  const dotCenters = Array.from({length: safeCount}, (_, idx) => ({
    x: startX + idx * dotStep,
    y: 236,
    index: idx,
  }));

  return {
    panel: {x: 20, y: 146, w: 500, h: 722},
    prevArrow: {x: 34, y: 168, w: 50, h: 50},
    nextArrow: {x: 456, y: 168, w: 50, h: 50},
    diagram: {x: 42, y: 254, w: 456, h: 256},
    doneButton: {x: 150, y: 884, w: 240, h: 54},
    dotCenters,
  };
}

export function hitTestCodexRect(
  lx: number,
  ly: number,
  rect: CodexRect,
  pad = 0,
): boolean {
  return (
    lx >= rect.x - pad &&
    lx <= rect.x + rect.w + pad &&
    ly >= rect.y - pad &&
    ly <= rect.y + rect.h + pad
  );
}

export function hitTestCodexDot(
  lx: number,
  ly: number,
  layout: CodexHitLayout,
): number {
  let bestIdx = -1;
  let bestDist = 17;
  for (const dot of layout.dotCenters) {
    const dx = lx - dot.x;
    const dy = ly - dot.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= bestDist) {
      bestDist = dist;
      bestIdx = dot.index;
    }
  }
  return bestIdx;
}

// ============================================================================
// SHARED PROCEDURAL CANVAS DRAWING HELPERS (ZERO NEGATIVE RADII, SAFE SAVE)
// ============================================================================

function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const sw = Math.max(0, w);
  const sh = Math.max(0, h);
  const rad = Math.max(0, Math.min(r, sw * 0.5, sh * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + sw - rad, y);
  ctx.quadraticCurveTo(x + sw, y, x + sw, y + rad);
  ctx.lineTo(x + sw, y + sh - rad);
  ctx.quadraticCurveTo(x + sw, y + sh, x + sw - rad, y + sh);
  ctx.lineTo(x + rad, y + sh);
  ctx.quadraticCurveTo(x, y + sh, x, y + sh - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawSafeCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill?: string,
  stroke?: string,
  lineWidth = 2,
): void {
  const sr = Math.max(0, r);
  if (!Number.isFinite(x) || !Number.isFinite(y) || sr <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, sr, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawSnowball(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  tint: 'classic' | 'frost' | 'solar' = 'classic',
): void {
  const sr = Math.max(2, r);
  ctx.save();
  if (tint === 'frost') {
    drawSafeCircle(ctx, x, y, sr + 4, 'rgba(56, 189, 248, 0.35)');
  } else if (tint === 'solar') {
    drawSafeCircle(ctx, x, y, sr + 5, 'rgba(249, 115, 22, 0.42)');
  }
  const fill =
    tint === 'frost' ? '#e0f2fe' : tint === 'solar' ? '#fef08a' : '#f8fafc';
  drawSafeCircle(ctx, x, y, sr, fill, '#0f172a', 2.2);
  const accent =
    tint === 'frost' ? '#38bdf8' : tint === 'solar' ? '#f97316' : '#38bdf8';
  drawSafeCircle(ctx, x + sr * 0.12, y + sr * 0.1, sr * 0.42, accent);
  drawSafeCircle(ctx, x - sr * 0.3, y - sr * 0.32, sr * 0.24, '#ffffff');
  ctx.restore();
}

function drawMiniStickman(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  jerseyColor: string,
  scarfColor: string,
  pose: 'idle' | 'kick' | 'dive' | 'arms_up' = 'idle',
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pose === 'dive') {
    ctx.rotate(-0.65);
  }

  // Legs
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-7, 15);
  ctx.moveTo(0, 0);
  ctx.lineTo(pose === 'kick' ? 12 : 7, pose === 'kick' ? 9 : 15);
  ctx.stroke();

  // Torso colored directly (sleek stick-athlete silhouette)
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.lineTo(0, 1);
  ctx.stroke();
  ctx.strokeStyle = jerseyColor;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.lineTo(0, 1);
  ctx.stroke();

  // Arms
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  if (pose === 'arms_up') {
    ctx.moveTo(0, -14);
    ctx.lineTo(-11, -24);
    ctx.moveTo(0, -14);
    ctx.lineTo(11, -24);
  } else {
    ctx.moveTo(0, -14);
    ctx.lineTo(-10, -5);
    ctx.moveTo(0, -14);
    ctx.lineTo(10, -7);
  }
  ctx.stroke();

  // Scarf ribbon
  ctx.strokeStyle = scarfColor;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-4, -17);
  ctx.lineTo(12, -13);
  ctx.stroke();

  // Expressive white head
  drawSafeCircle(ctx, 0, -25, 7, '#ffffff', '#0f172a', 2.2);
  ctx.restore();
}

function drawMiniGoal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.save();
  // Soft inner net backdrop
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(x, y, w, h);

  // Subtle net mesh
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.42)';
  ctx.lineWidth = 1;
  const cols = Math.max(4, Math.round(w / 14));
  const rows = Math.max(3, Math.round(h / 12));
  ctx.beginPath();
  for (let c = 1; c < cols; c++) {
    const gx = x + (w * c) / cols;
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
  }
  for (let r = 1; r < rows; r++) {
    const gy = y + (h * r) / rows;
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
  }
  ctx.stroke();

  // Crisp cel-shaded white posts and crossbar
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.restore();
}

function drawMiniPitchBackdrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  skyTop = '#38bdf8',
  skyBot = '#bae6fd',
  horizonRatio = 0.27,
): number {
  const horizonY = y + Math.round(h * horizonRatio);
  ctx.save();
  // Winter sky gradient
  const skyGrad = ctx.createLinearGradient(x, y, x, horizonY);
  skyGrad.addColorStop(0, skyTop);
  skyGrad.addColorStop(1, skyBot);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, horizonY - y + 2);

  // Soft storybook misty mountain silhouette (zero black outlines)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.moveTo(x, horizonY);
  ctx.lineTo(x + w * 0.14, horizonY - 24);
  ctx.lineTo(x + w * 0.28, horizonY - 11);
  ctx.lineTo(x + w * 0.48, horizonY - 34);
  ctx.lineTo(x + w * 0.68, horizonY - 14);
  ctx.lineTo(x + w * 0.85, horizonY - 28);
  ctx.lineTo(x + w, horizonY - 8);
  ctx.lineTo(x + w, horizonY);
  ctx.closePath();
  ctx.fill();

  // Storybook snowy turf stripes
  const turfH = y + h - horizonY;
  const stripeCount = 6;
  for (let i = 0; i < stripeCount; i++) {
    const sy = horizonY + (turfH * i) / stripeCount;
    const sh = turfH / stripeCount + 1;
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
    ctx.fillRect(x, sy, w, sh);
  }

  // Light frost shimmer along horizon
  const frostGrad = ctx.createLinearGradient(x, horizonY, x, horizonY + 26);
  frostGrad.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
  frostGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
  ctx.fillStyle = frostGrad;
  ctx.fillRect(x, horizonY, w, 26);

  // Crisp chalk goal line & perspective penalty box
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, horizonY + 18);
  ctx.lineTo(x + w, horizonY + 18);
  ctx.moveTo(x + w * 0.2, horizonY + 18);
  ctx.lineTo(x + w * 0.11, horizonY + 106);
  ctx.lineTo(x + w * 0.89, horizonY + 106);
  ctx.lineTo(x + w * 0.8, horizonY + 18);
  ctx.stroke();

  ctx.restore();
  return horizonY;
}

function drawDiagramTag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  label: string,
  textColor: string = UNIFIED_UI.gold,
  borderColor: string = UNIFIED_UI.gold,
): void {
  drawUnifiedPill(ctx, cx, cy, w, h, {
    variant: 'navy',
    borderColor,
    borderWidth: 1.8,
    shadowOffsetY: 2,
    label: cleanCodexText(label),
    textColor,
    fontSize: 13,
    minFontSize: 11,
    paddingX: 8,
    font: `800 13px ${UI_SANS_FONT}`,
  });
}

function evalCubic(
  p0: {x: number; y: number},
  p1: {x: number; y: number},
  p2: {x: number; y: number},
  p3: {x: number; y: number},
  t: number,
): {x: number; y: number} {
  const u = Math.max(0, Math.min(1, t));
  const omt = 1 - u;
  return {
    x:
      omt * omt * omt * p0.x +
      3 * omt * omt * u * p1.x +
      3 * omt * u * u * p2.x +
      u * u * u * p3.x,
    y:
      omt * omt * omt * p0.y +
      3 * omt * omt * u * p1.y +
      3 * omt * u * u * p2.y +
      u * u * u * p3.y,
  };
}

function drawAnimatedCurveTrail(
  ctx: CanvasRenderingContext2D,
  p0: {x: number; y: number},
  p1: {x: number; y: number},
  p2: {x: number; y: number},
  p3: {x: number; y: number},
  progress: number,
  color: string,
  dashedGuide = true,
): {x: number; y: number} {
  ctx.save();
  if (dashedGuide) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const steps = 20;
  const maxU = Math.max(0.02, Math.min(1, progress));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const pt = evalCubic(p0, p1, p2, p3, (i / steps) * maxU);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const pt = evalCubic(p0, p1, p2, p3, (i / steps) * maxU);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
  ctx.restore();

  return evalCubic(p0, p1, p2, p3, maxU);
}

// ============================================================================
// 10 BESPOKE 60 FPS LIVE ANIMATED 2D MINI-PITCH DIAGRAMS
// ============================================================================

function drawDiagramControls(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const phase = (t * 0.42) % 1;
  const dragU = Math.min(1, phase / 0.72);

  // Soft winter background
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(x, y, w, h);

  const gap = 8;
  const pad = 10;
  const panelW = (w - pad * 2 - gap * 2) / 3;
  const panelH = h - pad * 2;

  const panels = [
    {label: 'DESKTOP MOUSE', mode: 'mouse' as const},
    {label: 'ONE HAND PHONE', mode: 'phone' as const},
    {label: 'TWO HAND TABLET', mode: 'tablet' as const},
  ];

  panels.forEach((p, idx) => {
    const px = x + pad + idx * (panelW + gap);
    const py = y + pad;

    ctx.save();
    traceRoundRect(ctx, px, py, panelW, panelH, 12);
    ctx.clip();

    drawMiniPitchBackdrop(ctx, px, py, panelW, panelH, '#38bdf8', '#bae6fd', 0.26);

    if (p.mode === 'mouse') {
      drawMiniGoal(ctx, px + 26, py + 30, panelW - 52, 34);
      const p0 = {x: px + panelW * 0.5, y: py + panelH - 52};
      const p1 = {x: px + 24, y: py + panelH * 0.56};
      const p2 = {x: px + 34, y: py + 62};
      const p3 = {x: px + panelW - 38, y: py + 42};
      const cur = drawAnimatedCurveTrail(ctx, p0, p1, p2, p3, dragU, '#fbbf24');
      drawSnowball(ctx, p0.x, p0.y, 7, 'classic');

      // Crisp Desktop Mouse Cursor Pointer
      ctx.save();
      ctx.translate(cur.x, cur.y);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(5, 14);
      ctx.lineTo(9, 21);
      ctx.lineTo(13, 19);
      ctx.lineTo(9, 12);
      ctx.lineTo(15, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (p.mode === 'phone') {
      // Portrait Phone Silhouette Frame
      const fw = 84;
      const fh = 152;
      const fx = px + (panelW - fw) * 0.5;
      const fy = py + 24;
      drawUnifiedCard(ctx, fx, fy, fw, fh, {
        variant: 'navy',
        radius: 14,
        borderColor: '#fbbf24',
        borderWidth: 2,
        shadowOffsetY: 3,
      });
      ctx.save();
      traceRoundRect(ctx, fx + 5, fy + 8, fw - 10, fh - 16, 9);
      ctx.clip();
      drawMiniPitchBackdrop(ctx, fx + 5, fy + 8, fw - 10, fh - 16, '#38bdf8', '#bae6fd', 0.25);
      drawMiniGoal(ctx, fx + 18, fy + 24, fw - 36, 22);
      const p0 = {x: fx + fw * 0.5, y: fy + fh - 34};
      const p1 = {x: fx + fw - 14, y: fy + fh * 0.58};
      const p2 = {x: fx + fw - 16, y: fy + 58};
      const p3 = {x: fx + 27, y: fy + 34};
      const cur = drawAnimatedCurveTrail(ctx, p0, p1, p2, p3, dragU, '#38bdf8');
      drawSnowball(ctx, p0.x, p0.y, 5.5, 'classic');
      // Animated thumb touch halo
      drawSafeCircle(ctx, cur.x, cur.y, 11, 'rgba(251, 191, 36, 0.38)', '#fbbf24', 2);
      drawSafeCircle(ctx, cur.x, cur.y, 5, '#fef3c7', '#0f172a', 1.8);
      ctx.restore();
    } else {
      // Landscape Tablet Grip Silhouette
      const tw = panelW - 14;
      const th = 98;
      const tx = px + 7;
      const ty = py + 52;
      drawUnifiedCard(ctx, tx, ty, tw, th, {
        variant: 'navy',
        radius: 12,
        borderColor: '#fbbf24',
        borderWidth: 2,
        shadowOffsetY: 3,
      });
      ctx.save();
      traceRoundRect(ctx, tx + 10, ty + 6, tw - 20, th - 12, 7);
      ctx.clip();
      drawMiniPitchBackdrop(ctx, tx + 10, ty + 6, tw - 20, th - 12, '#38bdf8', '#bae6fd', 0.28);
      drawMiniGoal(ctx, tx + 32, ty + 16, tw - 64, 20);
      const p0 = {x: tx + tw * 0.5, y: ty + th - 20};
      const p1 = {x: tx + tw - 20, y: ty + th * 0.56};
      const p2 = {x: tx + tw - 24, y: ty + 32};
      const p3 = {x: tx + tw * 0.36, y: ty + 23};
      const cur = drawAnimatedCurveTrail(ctx, p0, p1, p2, p3, dragU, '#10b981');
      drawSnowball(ctx, p0.x, p0.y, 5, 'classic');
      // Right thumb whipping curve
      drawSafeCircle(ctx, cur.x, cur.y, 9, 'rgba(16, 185, 129, 0.42)', '#10b981', 2);
      drawSafeCircle(ctx, cur.x, cur.y, 4.5, '#fef3c7', '#0f172a', 1.6);
      ctx.restore();
      // Left steady grip thumb icon on bezel
      drawSafeCircle(ctx, tx + 10, ty + th * 0.54, 7.5, '#fbbf24', '#0f172a', 2);
      drawSafeCircle(ctx, tx + tw - 10, ty + th * 0.54, 7.5, '#10b981', '#0f172a', 2);
    }

    // Crisp bottom tag inside each panel
    drawDiagramTag(
      ctx,
      px + panelW * 0.5,
      py + panelH - 18,
      panelW - 10,
      24,
      p.label,
      '#ffffff',
      '#fbbf24',
    );
    ctx.restore();

    traceRoundRect(ctx, px, py, panelW, panelH, 12);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

function drawDiagramCurvePower(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const phase = (t * 0.44) % 1;
  const halfW = w * 0.5;
  const midX = x + halfW;

  drawMiniPitchBackdrop(ctx, x, y, w, h, '#38bdf8', '#bae6fd', 0.25);

  // Center split divider
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(midX, y + 6);
  ctx.lineTo(midX, y + h - 6);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // LEFT SIDE: 65% Finesse Curve bending smoothly around blocker
  drawMiniGoal(ctx, x + 40, y + 36, halfW - 80, 44);
  const lp0 = {x: x + halfW * 0.5, y: y + h - 48};
  const lp1 = {x: x + 22, y: y + h * 0.62};
  const lp2 = {x: x + 36, y: y + 92};
  const lp3 = {x: x + halfW - 56, y: y + 54};
  const lBall = drawAnimatedCurveTrail(
    ctx,
    lp0,
    lp1,
    lp2,
    lp3,
    Math.min(1, phase / 0.8),
    '#38bdf8',
  );
  // Candy-cane blocker in center path
  drawUnifiedCard(ctx, x + halfW * 0.5 - 12, y + 118, 24, 42, {
    variant: 'crimson',
    radius: 6,
    borderColor: '#0f172a',
    borderWidth: 2,
    shadowOffsetY: 2,
  });
  drawSnowball(ctx, lBall.x, lBall.y, 7.5, 'frost');
  drawDiagramTag(
    ctx,
    x + halfW * 0.5,
    y + 20,
    182,
    24,
    '65% FINESSE CURVE',
    '#38bdf8',
    '#38bdf8',
  );

  // RIGHT SIDE: 85%+ Solar Power Strike charging arc & shattering swaying ornament
  drawMiniGoal(ctx, midX + 40, y + 36, halfW - 80, 44);
  const ornX = midX + halfW - 54;
  const ornY = y + 51;
  const chargePhase = Math.min(1, phase / 0.35);
  const shootPhase = Math.max(0, Math.min(1, (phase - 0.35) / 0.4));
  const shattered = phase > 0.72;

  // Power Charge Gauge Arc beside ball
  const rStart = {x: midX + halfW * 0.5, y: y + h - 48};
  const powerPct = Math.round(65 + chargePhase * 33);
  ctx.save();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(rStart.x, rStart.y, 24, Math.PI * 0.85, Math.PI * 2.15);
  ctx.stroke();
  ctx.strokeStyle = powerPct >= 85 ? '#f97316' : '#fbbf24';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(
    rStart.x,
    rStart.y,
    24,
    Math.PI * 0.85,
    Math.PI * (0.85 + 1.3 * chargePhase),
  );
  ctx.stroke();
  ctx.restore();

  if (!shattered) {
    const sway = Math.sin(t * 4) * 3;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ornX, y + 36);
    ctx.lineTo(ornX + sway, ornY - 8);
    ctx.stroke();
    drawSafeCircle(ctx, ornX + sway, ornY, 9.5, '#ef4444', '#0f172a', 2.2);
    drawSafeCircle(ctx, ornX + sway - 3, ornY - 3, 2.6, '#ffffff');
  } else {
    // Sparkling ornament shards burst!
    const burstT = Math.min(1, (phase - 0.72) / 0.28);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.3;
      const dist = 8 + burstT * 26;
      drawSafeCircle(
        ctx,
        ornX + Math.cos(ang) * dist,
        ornY + Math.sin(ang) * dist,
        Math.max(1, 4.5 * (1 - burstT * 0.7)),
        i % 2 === 0 ? '#fbbf24' : '#ef4444',
        '#0f172a',
        1.2,
      );
    }
    drawDiagramTag(ctx, ornX - 18, ornY + 26, 114, 22, 'SHATTER +1 STAR', '#fbbf24', '#fbbf24');
  }

  const rp1 = {x: midX + halfW * 0.56, y: y + 150};
  const rp2 = {x: midX + halfW * 0.68, y: y + 92};
  const rBall = drawAnimatedCurveTrail(
    ctx,
    rStart,
    rp1,
    rp2,
    {x: ornX, y: ornY},
    shootPhase > 0 ? shootPhase : 0.02,
    '#f97316',
  );
  drawSnowball(
    ctx,
    shootPhase > 0 ? rBall.x : rStart.x,
    shootPhase > 0 ? rBall.y : rStart.y,
    8,
    powerPct >= 85 ? 'solar' : 'classic',
  );

  drawDiagramTag(
    ctx,
    midX + halfW * 0.5,
    y + 20,
    182,
    24,
    `POWER ${powerPct}% SOLAR`,
    '#fbbf24',
    '#f97316',
  );
}

function drawDiagramWindTrenches(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const phase = (t * 0.38) % 1;
  drawMiniPitchBackdrop(ctx, x, y, w, h, '#38bdf8', '#e0f2fe', 0.28);
  drawMiniGoal(ctx, x + 136, y + 36, 184, 48);

  // Flowing animated wind ribbons across upper pitch
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const gy = y + 36 + i * 24;
    const gx = x + ((t * 115 + i * 112) % (w + 90)) - 60;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 34, gy - 7, gx + 68, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Animated Weather Vane on top left
  drawDiagramTag(ctx, x + 84, y + 22, 146, 24, 'NORTH WIND 18 KM/H', '#38bdf8', '#38bdf8');

  // Sculpted Storybook Snow Trench carved along right-side low path (zero black outline!)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(x + 318, y + h - 26);
  ctx.quadraticCurveTo(x + 312, y + 162, x + 280, y + 84);
  ctx.stroke();

  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 318, y + h - 26);
  ctx.quadraticCurveTo(x + 312, y + 162, x + 280, y + 84);
  ctx.stroke();
  ctx.restore();

  // Left: High airborne ball drifting laterally right in North Wind
  const airP0 = {x: x + 140, y: y + h - 32};
  const airP1 = {x: x + 128, y: y + 148};
  const airP2 = {x: x + 166, y: y + 88};
  const airP3 = {x: x + 214, y: y + 54};
  const airBall = drawAnimatedCurveTrail(
    ctx,
    airP0,
    airP1,
    airP2,
    airP3,
    Math.min(1, phase / 0.85),
    '#e0f2fe',
  );
  // Ground shadow showing airborne elevation
  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(airBall.x, airBall.y + 18, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  drawSnowball(ctx, airBall.x, airBall.y, 8, 'classic');
  drawDiagramTag(ctx, x + 102, y + 132, 118, 22, 'WIND DRIFT', '#ffffff', '#38bdf8');

  // Right: Second low shot gliding 1.12x faster along the carved snow trench with rooster-tail spray
  const trPhase = (phase + 0.35) % 1;
  const trPt = evalCubic(
    {x: x + 318, y: y + h - 26},
    {x: x + 314, y: y + 178},
    {x: x + 302, y: y + 130},
    {x: x + 280, y: y + 84},
    Math.min(1, trPhase / 0.78),
  );
  // Rooster-tail snow spray
  for (let s = 0; s < 5; s++) {
    drawSafeCircle(
      ctx,
      trPt.x + (s - 2) * 5,
      trPt.y + 10 + s * 3,
      Math.max(1.5, 4 - s * 0.5),
      'rgba(255, 255, 255, 0.85)',
    );
  }
  drawSnowball(ctx, trPt.x, trPt.y, 7.5, 'frost');
  drawDiagramTag(ctx, x + 366, y + 168, 134, 24, 'TRENCH 1.12X GLIDE', '#fbbf24', '#fbbf24');
}

function drawDiagramFrostSolar(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const cycle = (t * 0.28) % 1;
  const isSolarBeat = cycle >= 0.48;
  const beatT = isSolarBeat ? (cycle - 0.48) / 0.52 : cycle / 0.48;

  drawMiniPitchBackdrop(ctx, x, y, w, h, '#0284c7', '#bae6fd', 0.26);
  drawMiniGoal(ctx, x + 132, y + 36, 192, 48);

  const tileX = x + 160;
  const tileY = y + 144;
  const snowX = x + 304;
  const snowY = y + 132;
  const keeperX = x + 228;
  const keeperY = y + 66;

  // Rival Keeper (misted during Steam Nova!)
  const steamActive = isSolarBeat && beatT > 0.36;
  drawMiniStickman(
    ctx,
    keeperX + (steamActive ? Math.sin(t * 14) * 3 : Math.sin(t * 3) * 16),
    keeperY,
    0.85,
    '#0f766e',
    '#fbbf24',
    'idle',
  );

  // Ice Boost Tile (frozen in Beat 1, vaporizes into STEAM NOVA 3X! in Beat 2)
  if (!steamActive) {
    ctx.save();
    ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(tileX, tileY, 34, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawDiagramTag(ctx, tileX, tileY + 30, 130, 22, 'ICE TILE 1.22X', '#38bdf8', '#38bdf8');
  } else {
    // Expanding STEAM NOVA 3X! mist burst + keeper blinding cloud
    const novaT = Math.min(1, (beatT - 0.36) / 0.5);
    drawSafeCircle(
      ctx,
      tileX,
      tileY,
      18 + novaT * 46,
      `rgba(254, 240, 138, ${Math.max(0.05, 0.45 * (1 - novaT))})`,
      '#fbbf24',
      2.5,
    );
    for (let m = 0; m < 6; m++) {
      const mx = keeperX - 30 + m * 12 + Math.sin(t * 5 + m) * 4;
      const my = keeperY - 6 + Math.cos(t * 4 + m) * 5;
      drawSafeCircle(ctx, mx, my, 15, 'rgba(248, 250, 252, 0.68)');
    }
    drawDiagramTag(ctx, tileX + 26, tileY - 4, 156, 26, 'STEAM NOVA 3X!', '#fbbf24', '#fbbf24');
    drawDiagramTag(ctx, keeperX, y + 24, 118, 22, 'KEEPER MISTED', '#ffffff', '#fbbf24');
  }

  // Sliding Snowman: Frozen solid in Beat 1, Melted into water puddle in Beat 2
  const snowmanMelted = isSolarBeat && beatT > 0.45;
  if (!snowmanMelted) {
    // Classic 2-tier snowman
    drawSafeCircle(ctx, snowX, snowY + 8, 12, '#ffffff', '#0f172a', 2);
    drawSafeCircle(ctx, snowX, snowY - 7, 8.5, '#ffffff', '#0f172a', 2);
    drawSafeCircle(ctx, snowX - 3, snowY - 9, 1.4, '#0f172a');
    drawSafeCircle(ctx, snowX + 3, snowY - 9, 1.4, '#0f172a');
    // Faceted ice block when frozen in Beat 1
    if (!isSolarBeat && beatT > 0.35) {
      ctx.save();
      traceRoundRect(ctx, snowX - 18, snowY - 22, 36, 46, 6);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();
      drawDiagramTag(ctx, snowX, snowY + 38, 134, 22, 'FROZEN 2.5 SEC', '#38bdf8', '#38bdf8');
    }
  } else {
    // Shimmering melted water puddle
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.62)';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(snowX, snowY + 14, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawDiagramTag(ctx, snowX, snowY + 38, 128, 22, 'SOLAR MELT!', '#fbbf24', '#f97316');
  }

  // Active shot ball
  const start = {x: x + w * 0.5, y: y + h - 28};
  const end = isSolarBeat ? {x: keeperX + 46, y: y + 54} : {x: snowX - 8, y: snowY};
  const c1 = isSolarBeat ? {x: tileX - 12, y: tileY + 20} : {x: tileX - 10, y: tileY + 12};
  const c2 = isSolarBeat ? {x: tileX + 18, y: tileY - 22} : {x: x + 245, y: y + 135};
  const bPt = drawAnimatedCurveTrail(
    ctx,
    start,
    c1,
    c2,
    end,
    Math.min(1, beatT * 1.15),
    isSolarBeat ? '#f97316' : '#38bdf8',
  );
  drawSnowball(ctx, bPt.x, bPt.y, 8, isSolarBeat ? 'solar' : 'frost');

  drawDiagramTag(
    ctx,
    x + 92,
    y + 22,
    164,
    24,
    isSolarBeat ? 'BEAT 2: SOLAR MELT' : 'BEAT 1: FROST FREEZE',
    isSolarBeat ? '#fbbf24' : '#38bdf8',
    isSolarBeat ? '#f97316' : '#38bdf8',
  );
}

function drawDiagramWingmanCombos(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const phase = (t * 0.35) % 1;
  drawMiniPitchBackdrop(ctx, x, y, w, h, '#38bdf8', '#bae6fd', 0.25);
  drawMiniGoal(ctx, x + 132, y + 36, 192, 48);

  const striker = {x: x + 228, y: y + h - 30};
  const tm1 = {x: x + 114, y: y + 156};
  const tm2 = {x: x + 286, y: y + 114};
  const goalPt = {x: x + 182, y: y + 54};

  // Numbered Gold Rings 1 & 2
  const hit1 = phase >= 0.32;
  const hit2 = phase >= 0.66;
  drawSafeCircle(
    ctx,
    tm1.x,
    tm1.y + 8,
    18,
    hit1 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(251, 191, 36, 0.25)',
    hit1 ? '#10b981' : '#fbbf24',
    2.6,
  );
  drawSafeCircle(
    ctx,
    tm2.x,
    tm2.y + 8,
    18,
    hit2 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(251, 191, 36, 0.25)',
    hit2 ? '#10b981' : '#fbbf24',
    2.6,
  );

  // Full 1 -> 2 -> GOAL dotted chain guide
  ctx.save();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(striker.x, striker.y);
  ctx.quadraticCurveTo(x + 150, y + 206, tm1.x, tm1.y);
  ctx.quadraticCurveTo(x + 205, y + 92, tm2.x, tm2.y);
  ctx.lineTo(goalPt.x, goalPt.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Actors
  drawMiniStickman(ctx, striker.x + 18, striker.y + 4, 0.85, '#ef4444', '#fbbf24', phase < 0.2 ? 'kick' : 'idle');
  drawMiniStickman(ctx, tm1.x, tm1.y, 0.85, '#ef4444', '#fbbf24', hit1 && !hit2 ? 'kick' : 'idle');
  drawMiniStickman(
    ctx,
    tm2.x,
    tm2.y - (hit2 ? 10 : 0),
    0.85,
    '#ef4444',
    '#fbbf24',
    hit2 ? 'dive' : 'idle',
  );

  // Numbered Badges 1 & 2
  drawSafeCircle(ctx, tm1.x - 22, tm1.y - 14, 11, '#fbbf24', '#0f172a', 2);
  drawFittedText(ctx, '1', tm1.x - 22, tm1.y - 13, 18, `800 13px ${UI_SANS_FONT}`, 11, {
    fillColor: '#0f172a',
    align: 'center',
    baseline: 'middle',
    outline: false,
  });
  drawSafeCircle(ctx, tm2.x + 22, tm2.y - 14, 11, '#fbbf24', '#0f172a', 2);
  drawFittedText(ctx, '2', tm2.x + 22, tm2.y - 13, 18, `800 13px ${UI_SANS_FONT}`, 11, {
    fillColor: '#0f172a',
    align: 'center',
    baseline: 'middle',
    outline: false,
  });

  // Ball traveling along Leg 1 -> Lofted Cross Leg 2 -> Diving Header Goal!
  let bx = striker.x;
  let by = striker.y;
  let bScale = 1;
  if (phase < 0.32) {
    const u = phase / 0.32;
    const p = evalCubic(striker, {x: x + 170, y: y + 210}, {x: x + 135, y: y + 182}, tm1, u);
    bx = p.x;
    by = p.y;
  } else if (phase < 0.66) {
    const u = (phase - 0.32) / 0.34;
    const p = evalCubic(tm1, {x: x + 176, y: y + 84}, {x: x + 235, y: y + 84}, tm2, u);
    bx = p.x;
    by = p.y;
    bScale = 1 + Math.sin(u * Math.PI) * 0.35;
  } else {
    const u = Math.min(1, (phase - 0.66) / 0.24);
    bx = tm2.x + (goalPt.x - tm2.x) * u;
    by = tm2.y + (goalPt.y - tm2.y) * u;
  }
  drawSnowball(ctx, bx, by, 7.5 * bScale, phase >= 0.66 ? 'solar' : 'classic');

  drawDiagramTag(
    ctx,
    x + 92,
    y + 22,
    160,
    24,
    'PASS 1 TO 2 TO GOAL',
    '#fbbf24',
    '#fbbf24',
  );
  if (phase >= 0.68) {
    drawDiagramTag(ctx, x + 356, y + 54, 152, 24, 'DIVING HEADER!', '#fbbf24', '#10b981');
  } else if (phase >= 0.34) {
    drawDiagramTag(ctx, x + 356, y + 54, 146, 24, 'LOFTED CROSS', '#ffffff', '#fbbf24');
  }
}

function drawDiagramBumpersPortals(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const phase = (t * 0.42) % 1;
  const halfW = w * 0.5;
  const midX = x + halfW;

  drawMiniPitchBackdrop(ctx, x, y, w, h, '#38bdf8', '#bae6fd', 0.25);

  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(midX, y + 6);
  ctx.lineTo(midX, y + h - 6);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // LEFT HALF: Candy Cane Bounce Bumper Bank Shot
  drawMiniGoal(ctx, x + 42, y + 36, halfW - 84, 44);
  const bumpX = x + 54;
  const bumpY = y + 142;
  const bounceHit = phase > 0.45 && phase < 0.6;
  const squash = bounceHit ? 1.18 : 1;

  // Candy Cane Pillar
  ctx.save();
  ctx.translate(bumpX, bumpY);
  ctx.scale(squash, 1 / squash);
  traceRoundRect(ctx, -11, -24, 22, 48, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#ef4444';
  for (let s = -24; s < 36; s += 14) {
    ctx.beginPath();
    ctx.moveTo(-14, s);
    ctx.lineTo(14, s - 10);
    ctx.lineTo(14, s - 3);
    ctx.lineTo(-14, s + 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  traceRoundRect(ctx, -11, -24, 22, 48, 8);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  traceRoundRect(ctx, -13, -28, 26, 7, 3);
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const bStart = {x: x + halfW * 0.56, y: y + h - 30};
  const bImpact = {x: bumpX + 14, y: bumpY};
  const bGoal = {x: x + halfW - 60, y: y + 54};
  let lbx = bStart.x;
  let lby = bStart.y;
  if (phase < 0.46) {
    const u = phase / 0.46;
    lbx = bStart.x + (bImpact.x - bStart.x) * u;
    lby = bStart.y + (bImpact.y - bStart.y) * u;
  } else {
    const u = Math.min(1, (phase - 0.46) / 0.42);
    lbx = bImpact.x + (bGoal.x - bImpact.x) * u;
    lby = bImpact.y + (bGoal.y - bImpact.y) * u;
  }
  ctx.save();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(bStart.x, bStart.y);
  ctx.lineTo(bImpact.x, bImpact.y);
  ctx.lineTo(bGoal.x, bGoal.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  drawSnowball(ctx, lbx, lby, 7.5, 'classic');
  drawDiagramTag(ctx, x + halfW * 0.5, y + 20, 176, 24, 'BANK SHOT +300', '#fbbf24', '#ef4444');

  // RIGHT HALF: Swirling Cyan IN -> Violet OUT Aurora Warp Portals
  drawMiniGoal(ctx, midX + 42, y + 36, halfW - 84, 44);
  const inP = {x: midX + 58, y: y + 162};
  const outP = {x: midX + halfW - 50, y: y + 106};
  const pGoal = {x: midX + 76, y: y + 56};

  // Shimmering dotted aurora tether
  ctx.save();
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(inP.x, inP.y);
  ctx.quadraticCurveTo(midX + halfW * 0.5, y + 118, outP.x, outP.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Cyan IN Portal
  drawSafeCircle(ctx, inP.x, inP.y, 17 + Math.sin(t * 5) * 1.5, 'rgba(34, 211, 238, 0.35)', '#22d3ee', 2.8);
  drawSafeCircle(ctx, inP.x, inP.y, 10, '#0f172a', '#67e8f9', 2);
  drawFittedText(ctx, 'IN', inP.x, inP.y + 0.5, 24, `800 11px ${UI_SANS_FONT}`, 10, {
    fillColor: '#67e8f9',
    align: 'center',
    baseline: 'middle',
  });

  // Violet OUT Portal
  drawSafeCircle(ctx, outP.x, outP.y, 17 + Math.cos(t * 5) * 1.5, 'rgba(192, 132, 252, 0.38)', '#c084fc', 2.8);
  drawSafeCircle(ctx, outP.x, outP.y, 10, '#0f172a', '#e879f9', 2);
  drawFittedText(ctx, 'OUT', outP.x, outP.y + 0.5, 26, `800 10.5px ${UI_SANS_FONT}`, 10, {
    fillColor: '#f5d0fe',
    align: 'center',
    baseline: 'middle',
  });

  const pStart = {x: midX + halfW * 0.52, y: y + h - 30};
  let rbx = pStart.x;
  let rby = pStart.y;
  if (phase < 0.45) {
    const u = phase / 0.45;
    rbx = pStart.x + (inP.x - pStart.x) * u;
    rby = pStart.y + (inP.y - pStart.y) * u;
  } else {
    const u = Math.min(1, (phase - 0.45) / 0.42);
    rbx = outP.x + (pGoal.x - outP.x) * u;
    rby = outP.y + (pGoal.y - outP.y) * u;
  }
  drawSnowball(ctx, rbx, rby, 7.5, phase >= 0.45 ? 'frost' : 'classic');
  drawDiagramTag(ctx, midX + halfW * 0.5, y + 20, 176, 24, 'PORTAL GOAL +400', '#c084fc', '#22d3ee');
}

function drawDiagramBossRewind(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const cycle = (t * 0.3) % 1;
  const isRewindBeat = cycle >= 0.5;
  const beatT = isRewindBeat ? (cycle - 0.5) / 0.5 : cycle / 0.5;

  drawMiniPitchBackdrop(ctx, x, y, w, h, '#1e3a8a', '#38bdf8', 0.26);
  drawMiniGoal(ctx, x + 128, y + 38, 200, 50);

  // Moving 2X Bonus Ring gliding inside goal mouth
  const ringX = x + 228 + Math.sin(t * 2.8) * 58;
  const ringY = y + 61;
  drawSafeCircle(ctx, ringX, ringY, 17, 'rgba(251, 191, 36, 0.24)', '#fbbf24', 3.4);
  drawFittedText(ctx, '2X', ringX, ringY + 0.5, 26, `800 14px ${UI_SANS_FONT}`, 12, {
    fillColor: '#fbbf24',
    align: 'center',
    baseline: 'middle',
  });

  // Crowned Boss Keeper bluff diving left while shot goes through ring
  const bossDive = !isRewindBeat && beatT > 0.35;
  const bx = x + 228 - (bossDive ? 42 : 0);
  drawMiniStickman(ctx, bx, y + 74, 0.9, '#fbbf24', '#ef4444', bossDive ? 'dive' : 'idle');
  // Tiny golden boss crown
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx - 7, y + 44);
  ctx.lineTo(bx - 6, y + 36);
  ctx.lineTo(bx, y + 40);
  ctx.lineTo(bx + 6, y + 36);
  ctx.lineTo(bx + 7, y + 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const spot = {x: x + 228, y: y + h - 34};

  if (!isRewindBeat) {
    const p1 = {x: x + 318, y: y + 178};
    const p2 = {x: x + 310, y: y + 106};
    const pt = drawAnimatedCurveTrail(ctx, spot, p1, p2, {x: ringX, y: ringY}, Math.min(1, beatT * 1.15), '#fbbf24');
    drawSnowball(ctx, pt.x, pt.y, 8, 'solar');
    drawDiagramTag(ctx, x + 98, y + 22, 166, 24, 'BOSS BLUFF AND 2X RING', '#fbbf24', '#fbbf24');
  } else {
    // Beat 2: Missed shot wide right, then Golden Rewind zips ball back to spot & restores Star!
    const missSpot = {x: x + 372, y: y + 66};
    const zipU = Math.min(1, Math.max(0, (beatT - 0.22) / 0.56));
    const curX = missSpot.x + (spot.x - missSpot.x) * zipU;
    const curY = missSpot.y + (spot.y - missSpot.y) * zipU;

    // Glowing Golden Rewind Reverse Arrow
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(missSpot.x, missSpot.y);
    ctx.quadraticCurveTo(x + 332, y + 165, spot.x, spot.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    drawSnowball(ctx, curX, curY, 8, 'classic');
    drawDiagramTag(ctx, x + 108, y + 22, 184, 24, 'HOLIDAY REWIND RESTORES STAR', '#fbbf24', '#10b981');
    if (zipU > 0.75) {
      drawDiagramTag(ctx, spot.x, spot.y - 34, 150, 24, 'STAR RESTORED!', '#10b981', '#10b981');
    }
  }
}

function drawDiagramMascotsSkills(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  drawMiniPitchBackdrop(ctx, x, y, w, h, '#1e1b4b', '#38bdf8', 0.32);

  const pad = 12;
  const gap = 10;
  const cardW = (w - pad * 2 - gap * 2) / 3;
  const cardH = h - pad * 2;

  // 1. Sideline Mascot Pedestal (Cheering Pip the Penguin)
  const c1x = x + pad;
  const cy = y + pad;
  drawUnifiedCard(ctx, c1x, cy, cardW, cardH, {
    variant: 'navy',
    radius: 14,
    borderColor: '#38bdf8',
    borderWidth: 2,
    shadowOffsetY: 3,
  });
  const bounce = Math.abs(Math.sin(t * 4.5)) * 11;
  const mx = c1x + cardW * 0.5;
  const my = cy + 126 - bounce;
  // Snow pedestal
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.ellipse(mx, cy + 150, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cute Penguin Mascot
  drawSafeCircle(ctx, mx, my + 8, 17, '#0f172a', '#f8fafc', 2);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(mx, my + 10, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  drawSafeCircle(ctx, mx, my - 12, 12, '#0f172a', '#f8fafc', 2);
  drawSafeCircle(ctx, mx - 4, my - 13, 2.2, '#ffffff');
  drawSafeCircle(ctx, mx + 4, my - 13, 2.2, '#ffffff');
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(mx - 4, my - 9);
  ctx.lineTo(mx + 4, my - 9);
  ctx.lineTo(mx, my - 4);
  ctx.closePath();
  ctx.fill();
  // Scarf
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(mx - 11, my - 3, 22, 5);
  // Confetti sparkles
  drawSafeCircle(ctx, mx - 24, my - 22, 3.2, '#fbbf24');
  drawSafeCircle(ctx, mx + 24, my - 18, 3, '#10b981');
  drawDiagramTag(ctx, mx, cy + 24, cardW - 14, 24, '10 MASCOTS', '#38bdf8', '#38bdf8');
  drawDiagramTag(ctx, mx, cy + cardH - 22, cardW - 14, 24, 'PASSIVE PERKS', '#ffffff', '#fbbf24');

  // 2. Pro Striker Skills 10-Bar Climbing Meter
  const c2x = c1x + cardW + gap;
  drawUnifiedCard(ctx, c2x, cy, cardW, cardH, {
    variant: 'navy',
    radius: 14,
    borderColor: '#fbbf24',
    borderWidth: 2,
    shadowOffsetY: 3,
  });
  const sx = c2x + cardW * 0.5;
  // Lightning Hexagon Emblem
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
    const vx = sx + Math.cos(ang) * 26;
    const vy = cy + 84 + Math.sin(ang) * 26;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(sx + 4, cy + 68);
  ctx.lineTo(sx - 9, cy + 86);
  ctx.lineTo(sx, cy + 86);
  ctx.lineTo(sx - 4, cy + 101);
  ctx.lineTo(sx + 10, cy + 82);
  ctx.lineTo(sx + 1, cy + 82);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const activeLvl = 1 + (Math.floor(t * 3.2) % 10);
  const barW = cardW - 22;
  const segW = (barW - 9 * 2) / 10;
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle =
      i < activeLvl ? (activeLvl === 10 ? '#10b981' : '#fbbf24') : '#1e293b';
    ctx.fillRect(c2x + 11 + i * (segW + 2), cy + 132, segW, 14);
  }
  drawFittedText(
    ctx,
    `LEVEL ${activeLvl} OF 10`,
    sx,
    cy + 162,
    cardW - 14,
    `800 13px ${UI_SANS_FONT}`,
    11,
    {fillColor: '#fbbf24', align: 'center', baseline: 'middle'},
  );
  drawDiagramTag(ctx, sx, cy + 24, cardW - 14, 24, '12 PRO SKILLS', '#fbbf24', '#fbbf24');
  drawDiagramTag(ctx, sx, cy + cardH - 22, cardW - 14, 24, 'UPGRADE WITH GOLD', '#ffffff', '#fbbf24');

  // 3. Locker Room 110 Items Trophy Grid Badge
  const c3x = c2x + cardW + gap;
  drawUnifiedCard(ctx, c3x, cy, cardW, cardH, {
    variant: 'navy',
    radius: 14,
    borderColor: '#10b981',
    borderWidth: 2,
    shadowOffsetY: 3,
  });
  const lx = c3x + cardW * 0.5;
  const tileColors = ['#ef4444', '#fbbf24', '#38bdf8', '#10b981', '#a855f7', '#f97316'];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const idx = r * 3 + c;
      const gx = c3x + 15 + c * 36;
      const gy = cy + 62 + r * 38;
      const pulse = Math.floor(t * 2.5) % 6 === idx;
      drawUnifiedCard(ctx, gx, gy, 30, 30, {
        variant: 'navy',
        radius: 7,
        borderColor: pulse ? '#fbbf24' : tileColors[idx],
        borderWidth: pulse ? 2.5 : 1.8,
        shadowOffsetY: 2,
      });
      drawSafeCircle(ctx, gx + 15, gy + 15, 7, tileColors[idx], '#0f172a', 1.5);
    }
  }
  drawFittedText(
    ctx,
    '9 CUSTOM TABS',
    lx,
    cy + 162,
    cardW - 14,
    `800 13px ${UI_SANS_FONT}`,
    11,
    {fillColor: '#10b981', align: 'center', baseline: 'middle'},
  );
  drawDiagramTag(ctx, lx, cy + 24, cardW - 14, 24, '110 ITEMS', '#10b981', '#10b981');
  drawDiagramTag(ctx, lx, cy + cardH - 22, cardW - 14, 24, 'LOCKER ROOM', '#ffffff', '#fbbf24');
}

function drawDiagramWingmanAssist(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const cycle = (t * 0.28) % 1;
  const isTwinBeat = cycle >= 0.56;
  const beatT = isTwinBeat ? (cycle - 0.56) / 0.44 : cycle / 0.56;

  drawMiniPitchBackdrop(ctx, x, y, w, h, '#1e3a8a', '#38bdf8', 0.25);
  drawMiniGoal(ctx, x + 130, y + 40, 196, 46);

  // Top-center live TEAM SYNERGY bar (fills 34% -> 100%)
  const synPct = isTwinBeat ? 100 : Math.min(99, Math.round(34 + beatT * 66));
  const barX = x + 128;
  const barY = y + 10;
  const barW = 200;
  const barH = 22;
  drawUnifiedCard(ctx, barX, barY, barW, barH, {
    variant: 'navy',
    radius: 11,
    borderColor: isTwinBeat ? '#fbbf24' : '#38bdf8',
    borderWidth: 2,
    shadowOffsetY: 2,
  });
  const fillW = Math.max(8, ((barW - 8) * synPct) / 100);
  const synGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  synGrad.addColorStop(0, '#38bdf8');
  synGrad.addColorStop(1, '#fbbf24');
  ctx.save();
  traceRoundRect(ctx, barX + 4, barY + 4, fillW, barH - 8, 7);
  ctx.fillStyle = synGrad;
  ctx.fill();
  ctx.restore();
  drawFittedText(
    ctx,
    isTwinBeat ? 'TEAM SYNERGY 100% READY!' : `TEAM SYNERGY ${synPct}%`,
    barX + barW * 0.5,
    barY + barH * 0.5 + 0.5,
    barW - 14,
    `800 12px ${UI_SANS_FONT}`,
    10.5,
    {fillColor: '#ffffff', align: 'center', baseline: 'middle'},
  );

  // Striker inside pulsing Gold Ring (#fbbf24)
  const strikerX = x + 228;
  const strikerY = y + h - 30;
  const pulse = Math.sin(t * 6) * 2;
  ctx.save();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(strikerX, strikerY + 12, 22 + pulse, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawMiniStickman(ctx, strikerX, strikerY - 2, 0.85, '#ef4444', '#fbbf24', beatT < 0.25 ? 'kick' : 'idle');

  // AI Wingman inside pulsing Cyan Ring (#38bdf8) sliding smoothly laterally into open lane
  const wingX = isTwinBeat
    ? x + 312
    : x + 278 + Math.sin(beatT * Math.PI) * 58;
  const wingY = y + 146;
  ctx.save();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(wingX, wingY + 12, 22 - pulse, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  drawMiniStickman(
    ctx,
    wingX,
    wingY - 2,
    0.85,
    '#ef4444',
    '#38bdf8',
    !isTwinBeat && beatT > 0.4 ? 'arms_up' : 'idle',
  );

  if (!isTwinBeat) {
    // Beat 1: One Touch Volley Pass + Cyan Spirit Gust bending toward far post
    const p0 = {x: strikerX, y: strikerY - 6};
    const p1 = {x: wingX - 10, y: wingY + 14};
    const p2 = {x: wingX + 10, y: wingY - 22};
    const p3 = {x: x + 168, y: y + 58};
    const pt = drawAnimatedCurveTrail(ctx, p0, p1, p2, p3, Math.min(1, beatT * 1.15), '#38bdf8');
    // Swirling Cyan Spirit Gust Vortex Ribbons
    if (beatT > 0.38) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 2.6;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.moveTo(wingX - 12, wingY - 12 + g * 8);
        ctx.quadraticCurveTo(x + 236, y + 96 + g * 6, x + 184, y + 66 + g * 4);
        ctx.stroke();
      }
      ctx.restore();
      drawDiagramTag(ctx, x + 98, y + 120, 128, 22, 'SPIRIT GUST!', '#38bdf8', '#38bdf8');
    }
    drawSnowball(ctx, pt.x, pt.y, 7.5, 'frost');
    drawDiagramTag(ctx, x + 368, y + 206, 138, 22, 'CYAN WINGMAN', '#38bdf8', '#38bdf8');
  } else {
    // Beat 2: TWIN FIREBALL STRIKE! Double-helix spiraling Frost (cyan) & Solar (gold-orange) snowballs!
    const u = Math.min(1, beatT * 1.2);
    const startY = strikerY - 8;
    const endY = y + 58;
    const curY = startY + (endY - startY) * u;
    const steps = 24;

    // Draw double-helix ribbons up to current flight progress
    for (const strand of [0, 1]) {
      ctx.save();
      ctx.strokeStyle = strand === 0 ? '#38bdf8' : '#f97316';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const s = (i / steps) * u;
        const sy = startY + (endY - startY) * s;
        const sx =
          strikerX + Math.sin(s * Math.PI * 5 + strand * Math.PI) * 18;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    const frostX = strikerX + Math.sin(u * Math.PI * 5) * 18;
    const solarX = strikerX + Math.sin(u * Math.PI * 5 + Math.PI) * 18;
    drawSnowball(ctx, frostX, curY, 7.5, 'frost');
    drawSnowball(ctx, solarX, curY, 7.5, 'solar');
    drawDiagramTag(
      ctx,
      x + 228,
      y + 116,
      196,
      26,
      'TWIN FIREBALL STRIKE!',
      '#fbbf24',
      '#f97316',
    );
  }
}

function drawDiagramMovieTheater(
  ctx: CanvasRenderingContext2D,
  box: CodexRect,
  t: number,
): void {
  const {x, y, w, h} = box;
  const zoomPulse = 1 + Math.sin(t * 1.6) * 0.05;
  const panShift = Math.sin(t * 1.1) * 10;

  // 1. Animated miniature cinema stage with zoom & pan framing
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.44);
  ctx.scale(zoomPulse, zoomPulse);
  ctx.translate(-(x + w * 0.5) + panShift, -(y + h * 0.44));
  drawMiniPitchBackdrop(ctx, x - 20, y - 10, w + 40, h + 20, '#1e1b4b', '#38bdf8', 0.34);
  drawMiniGoal(ctx, x + 148, y + 48, 160, 44);

  // Cheering hero striker + golden celebration stars inside frame
  const hop = Math.abs(Math.sin(t * 5.2)) * 8;
  drawMiniStickman(ctx, x + 228, y + 128 - hop, 1.0, '#ef4444', '#fbbf24', 'arms_up');
  drawMiniStickman(ctx, x + 286, y + 124 - hop * 0.7, 0.9, '#10b981', '#fbbf24', 'arms_up');

  // Celebratory firework sparkles in upper sky
  const fwColors = ['#fbbf24', '#38bdf8', '#10b981', '#ef4444'];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + t * 0.9;
    const rad = 10 + ((t * 18) % 20);
    drawSafeCircle(
      ctx,
      x + 120 + Math.cos(ang) * rad,
      y + 52 + Math.sin(ang) * rad,
      2.4,
      fwColors[i % fwColors.length],
    );
    drawSafeCircle(
      ctx,
      x + 340 + Math.cos(ang + 0.4) * rad,
      y + 54 + Math.sin(ang + 0.4) * rad,
      2.4,
      fwColors[(i + 2) % fwColors.length],
    );
  }
  ctx.restore();

  // 2. Cinema letterbox bars with golden filmstrip sprockets
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x, y, w, 24);
  ctx.fillRect(x, y + h - 22, w, 22);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x, y + 23, w, 2);
  ctx.fillRect(x, y + h - 22, w, 2);
  for (let sx = x + 12; sx < x + w - 16; sx += 26) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.fillRect(sx, y + 7, 12, 9);
    ctx.fillRect(sx, y + h - 15, 12, 8);
  }

  // 3. Animated Golden Zoom Framing Reticle Corners
  const rx = x + 148;
  const ry = y + 40;
  const rw = 160;
  const rh = 112;
  const cornerLen = 16;
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(rx, ry + cornerLen);
  ctx.lineTo(rx, ry);
  ctx.lineTo(rx + cornerLen, ry);
  ctx.moveTo(rx + rw - cornerLen, ry);
  ctx.lineTo(rx + rw, ry);
  ctx.lineTo(rx + rw, ry + cornerLen);
  ctx.moveTo(rx, ry + rh - cornerLen);
  ctx.lineTo(rx, ry + rh);
  ctx.lineTo(rx + cornerLen, ry + rh);
  ctx.moveTo(rx + rw - cornerLen, ry + rh);
  ctx.lineTo(rx + rw, ry + rh);
  ctx.lineTo(rx + rw, ry + rh - cornerLen);
  ctx.stroke();
  ctx.restore();

  // 4. Spinning Golden Film Reel Emblem on Left
  const reelCx = x + 68;
  const reelCy = y + 98;
  ctx.save();
  ctx.translate(reelCx, reelCy);
  ctx.rotate(t * 1.8);
  drawSafeCircle(ctx, 0, 0, 24, '#1e293b', '#fbbf24', 2.8);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    drawSafeCircle(ctx, Math.cos(a) * 13, Math.sin(a) * 13, 4.2, '#0f172a', '#fbbf24', 1.2);
  }
  drawSafeCircle(ctx, 0, 0, 6, '#fbbf24', '#0f172a', 1.8);
  ctx.restore();

  // 5. Top Status Tags (`26 STORY REELS` & `4 GRAND ENDINGS`)
  drawDiagramTag(ctx, x + 90, y + 40, 140, 24, '26 STORY REELS', '#fbbf24', '#fbbf24');
  drawDiagramTag(ctx, x + w - 90, y + 40, 146, 24, '4 GRAND ENDINGS', '#ffffff', '#10b981');

  // 6. Live Word-Synced Bouncing Karaoke Caption Box at Bottom
  const capX = x + 36;
  const capY = y + h - 78;
  const capW = w - 72;
  const capH = 48;
  drawUnifiedCard(ctx, capX, capY, capW, capH, {
    variant: 'navy',
    radius: 12,
    borderColor: '#fbbf24',
    borderWidth: 2,
    shadowOffsetY: 2.5,
  });

  const sampleWords = ['WATCH', 'EVERY', 'STORY', 'REEL', 'AND', 'ENDING'];
  const wordSlot = 0.48;
  const cyclePos = (t / wordSlot) % sampleWords.length;
  const activeIdx = Math.floor(cyclePos);
  const wordProg = cyclePos - activeIdx;

  ctx.save();
  const baseFont = `800 14.5px ${UI_SANS_FONT}`;
  ctx.font = baseFont;
  const spaceW = ctx.measureText(' ').width + 3;
  const widths = sampleWords.map((word) => ctx.measureText(word).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + (sampleWords.length - 1) * spaceW;
  let curX = capX + (capW - totalW) * 0.5;
  const midY = capY + capH * 0.5 + 1;

  for (let i = 0; i < sampleWords.length; i++) {
    const isActive = i === activeIdx;
    const isSpoken = i < activeIdx;
    const bounceY = isActive ? -Math.sin(wordProg * Math.PI) * 5.5 : 0;
    const col = isActive ? '#fbbf24' : isSpoken ? '#f8fafc' : '#cbd5e1';
    drawCrispText(ctx, sampleWords[i], curX, midY + bounceY, {
      font: baseFont,
      fillColor: col,
      align: 'left',
      baseline: 'middle',
    });
    curX += widths[i] + spaceW;
  }
  ctx.restore();
}

export function renderCodexMiniPitchDiagram(
  ctx: CanvasRenderingContext2D,
  diagramId: CodexDiagramId,
  box: CodexRect,
  codexTime: number,
): void {
  ctx.save();
  // Dark ink frame shadow
  traceRoundRect(ctx, box.x, box.y + 4, box.w, box.h, 16);
  ctx.fillStyle = UNIFIED_UI.shadowColor;
  ctx.fill();

  // Clipped rounded mini-pitch viewport
  ctx.save();
  traceRoundRect(ctx, box.x, box.y, box.w, box.h, 16);
  ctx.clip();

  switch (diagramId) {
    case 'controls':
      drawDiagramControls(ctx, box, codexTime);
      break;
    case 'curve_power':
      drawDiagramCurvePower(ctx, box, codexTime);
      break;
    case 'wind_trenches':
      drawDiagramWindTrenches(ctx, box, codexTime);
      break;
    case 'frost_solar':
      drawDiagramFrostSolar(ctx, box, codexTime);
      break;
    case 'wingman_combos':
      drawDiagramWingmanCombos(ctx, box, codexTime);
      break;
    case 'bumpers_portals':
      drawDiagramBumpersPortals(ctx, box, codexTime);
      break;
    case 'boss_rewind':
      drawDiagramBossRewind(ctx, box, codexTime);
      break;
    case 'mascots_skills':
      drawDiagramMascotsSkills(ctx, box, codexTime);
      break;
    case 'wingman_assist':
      drawDiagramWingmanAssist(ctx, box, codexTime);
      break;
    case 'movie_theater':
      drawDiagramMovieTheater(ctx, box, codexTime);
      break;
  }

  ctx.restore();

  // Crisp 2.5px dark-ink outer border + subtle inner gold rim
  traceRoundRect(ctx, box.x, box.y, box.w, box.h, 16);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.stroke();

  traceRoundRect(ctx, box.x + 1.5, box.y + 1.5, box.w - 3, box.h - 3, 14.5);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// WORD WRAPPER WITH `drawFittedText()` FALLBACK (ZERO CLIPPING / ZERO ELLIPSIS)
// ============================================================================

function drawWrappedTipText(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  x: number,
  centerY: number,
  maxWidth: number,
  maxLines = 2,
): void {
  const text = cleanCodexText(rawText);
  const baseFont = `700 15px ${UI_SANS_FONT}`;
  ctx.save();
  ctx.font = baseFont;

  const words = text.split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  // Balance cleanly into max 2 crisp lines so `drawFittedText()` fits at >= 14px with zero ellipsis
  while (lines.length > maxLines) {
    const tail = lines.pop()!;
    lines[lines.length - 1] = `${lines[lines.length - 1]} ${tail}`;
  }

  const lineHeight = 23;
  const totalH = (lines.length - 1) * lineHeight;
  const startY = centerY - totalH * 0.5;

  lines.forEach((line, idx) => {
    drawFittedText(
      ctx,
      line,
      x,
      startY + idx * lineHeight,
      maxWidth,
      baseFont,
      14,
      {
        fillColor: UNIFIED_UI.crispBodyWhite,
        strokeColor: UNIFIED_UI.inkStroke,
        align: 'left',
        baseline: 'middle',
      },
    );
  });

  ctx.restore();
}

// ============================================================================
// FULL 540x960 PORTRAIT `HOW TO PLAY CODEX` CANVAS RENDERER
// ============================================================================

export function renderCodexEncyclopedia(
  ctx: CanvasRenderingContext2D,
  state: CodexRenderState,
  chapters: readonly CodexChapterSpec[] = CODEX_CHAPTERS,
): CodexHitLayout {
  const safeCount = Math.max(1, chapters.length);
  const safeIdx = ((state.chapterIndex % safeCount) + safeCount) % safeCount;
  const chapter = chapters[safeIdx];
  const layout = getCodexHitLayout(safeCount);

  ctx.save();
  ctx.clearRect(0, 0, 540, 960);

  // Subtle dark alpine backdrop veil keeping top 76px YouTube safe zone completely unobstructed
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 960);
  bgGrad.addColorStop(0, 'rgba(9, 13, 22, 0.62)');
  bgGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.78)');
  bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0.72)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 540, 960);

  // 1. TOP CRIMSON HEADER CREST (strictly below 76px safe zone: x: 80, y: 84, w: 380, h: 48)
  drawUnifiedCard(ctx, 80, 84, 380, 48, {
    variant: 'crimson',
    radius: 16,
    borderColor: '#0f172a',
    borderWidth: 2,
    shadowOffsetY: 4,
    glossHighlight: true,
  });
  drawFittedText(
    ctx,
    cleanCodexText('HOW TO PLAY CODEX'),
    270,
    109,
    350,
    `900 28px ${UI_BANNER_FONT}`,
    22,
    {
      fillColor: '#ffffff',
      align: 'center',
      baseline: 'middle',
    },
  );

  // 2. MAIN UNIFIED DEEP ALPINE NAVY + 2PX WARM GOLD CODEX BOOK PANEL (x: 20, y: 146, w: 500, h: 722)
  const dragX = Math.max(-24, Math.min(24, state.dragOffsetX ?? 0));
  drawUnifiedCard(
    ctx,
    layout.panel.x,
    layout.panel.y,
    layout.panel.w,
    layout.panel.h,
    {
      variant: 'navy',
      radius: 18,
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: 5,
    },
  );

  // 3. CHAPTER NAVIGATION HEADER (y: 162..234)
  // Left < Arrow Button (50x50px at x: 34, y: 168)
  const prevDy = state.pressedControl === 'prev' ? 2 : 0;
  drawUnifiedCard(
    ctx,
    layout.prevArrow.x,
    layout.prevArrow.y + prevDy,
    layout.prevArrow.w,
    layout.prevArrow.h,
    {
      variant: 'navy',
      radius: 14,
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: prevDy > 0 ? 1 : 3,
    },
  );
  ctx.save();
  ctx.strokeStyle = UNIFIED_UI.gold;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(layout.prevArrow.x + 30, layout.prevArrow.y + prevDy + 15);
  ctx.lineTo(layout.prevArrow.x + 18, layout.prevArrow.y + prevDy + 25);
  ctx.lineTo(layout.prevArrow.x + 30, layout.prevArrow.y + prevDy + 35);
  ctx.stroke();
  ctx.restore();

  // Right > Arrow Button (50x50px at x: 456, y: 168)
  const nextDy = state.pressedControl === 'next' ? 2 : 0;
  drawUnifiedCard(
    ctx,
    layout.nextArrow.x,
    layout.nextArrow.y + nextDy,
    layout.nextArrow.w,
    layout.nextArrow.h,
    {
      variant: 'navy',
      radius: 14,
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: nextDy > 0 ? 1 : 3,
    },
  );
  ctx.save();
  ctx.strokeStyle = UNIFIED_UI.gold;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(layout.nextArrow.x + 20, layout.nextArrow.y + nextDy + 15);
  ctx.lineTo(layout.nextArrow.x + 32, layout.nextArrow.y + nextDy + 25);
  ctx.lineTo(layout.nextArrow.x + 20, layout.nextArrow.y + nextDy + 35);
  ctx.stroke();
  ctx.restore();

  // Warm Gold Chapter Index Pill (`CHAPTER 01 OF 10`)
  const chLabel = cleanCodexText(
    `CHAPTER ${String(safeIdx + 1).padStart(2, '0')} OF ${String(safeCount).padStart(2, '0')}`,
  );
  drawUnifiedPill(ctx, 270 + dragX * 0.35, 176, 196, 26, {
    variant: 'gold',
    borderColor: '#0f172a',
    borderWidth: 1.8,
    shadowOffsetY: 2,
    label: chLabel,
    textColor: '#0f172a',
    fontSize: 14,
    minFontSize: 13,
    font: `800 14px ${UI_SANS_FONT}`,
  });

  // Full Unclipped Extra-Bold White Chapter Title (18px-20px UI_SANS_FONT) via `drawFittedText()`
  drawFittedText(
    ctx,
    cleanCodexText(chapter.title),
    270 + dragX * 0.35,
    210,
    356,
    `800 19.5px ${UI_SANS_FONT}`,
    15,
    {
      fillColor: '#ffffff',
      align: 'center',
      baseline: 'middle',
    },
  );

  // 10 Crisp Interactive Chapter Dot Indicators at y: 236
  for (const dot of layout.dotCenters) {
    const active = dot.index === safeIdx;
    ctx.save();
    if (active) {
      traceRoundRect(ctx, dot.x - 12, dot.y - 5, 24, 10, 5);
      ctx.fillStyle = UNIFIED_UI.gold;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else {
      drawSafeCircle(
        ctx,
        dot.x,
        dot.y,
        5,
        '#0f172a',
        'rgba(251, 191, 36, 0.78)',
        1.8,
      );
    }
    ctx.restore();
  }

  // 4. LIVE ANIMATED 2D MINI-PITCH DIAGRAM (x: 42, y: 254, w: 456, h: 256)
  ctx.save();
  ctx.translate(dragX * 0.45, 0);
  renderCodexMiniPitchDiagram(ctx, chapter.diagramId, layout.diagram, state.codexTime);
  ctx.restore();

  // 5. THREE CLEAR B2-ENGLISH TIP CARDS (x: 42, w: 456, h: 92px each, 12px spacing -> y: 526, 630, 734)
  chapter.tips.forEach((tipText, idx) => {
    const ty = 526 + idx * 104; // 92px card height + 12px spacing
    ctx.save();
    // Recessed dark-slate / deep-navy inner tip row with warm gold border
    traceRoundRect(ctx, 42, ty + 3, 456, 92, 14);
    ctx.fillStyle = '#020617';
    ctx.fill();

    traceRoundRect(ctx, 42, ty, 456, 92, 14);
    ctx.fillStyle = UNIFIED_UI.navySolid;
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crisp Circular Warm Gold Numbered Badge (1, 2, 3) on the left
    const badgeCx = 74;
    const badgeCy = ty + 46;
    drawSafeCircle(ctx, badgeCx, badgeCy + 2, 18, '#020617');
    drawSafeCircle(ctx, badgeCx, badgeCy, 18, UNIFIED_UI.gold, '#0f172a', 2.4);
    drawFittedText(
      ctx,
      String(idx + 1),
      badgeCx,
      badgeCy + 0.5,
      26,
      `800 18px ${UI_SANS_FONT}`,
      14,
      {
        fillColor: '#0f172a',
        align: 'center',
        baseline: 'middle',
        outline: false,
      },
    );

    // Cleanly wrapped 15px B2-English Tip (max 2 lines, #f8fafc on #0f172a) with zero ellipsis
    drawWrappedTipText(ctx, tipText, 104, ty + 46, 380, 2);
    ctx.restore();
  });

  // Subtle clean navigation footer caption inside bottom margin of panel (y: 848)
  drawFittedText(
    ctx,
    cleanCodexText('SWIPE OR TAP ARROWS TO EXPLORE EVERY CHAPTER'),
    270,
    848,
    456,
    `700 14px ${UI_SANS_FONT}`,
    12.5,
    {
      fillColor: '#e2e8f0',
      align: 'center',
      baseline: 'middle',
    },
  );

  // 6. PRIMARY EMERALD GREEN BOTTOM CTA BUTTON (x: 150, y: 884, w: 240, h: 54 -> `DONE`)
  const doneDy = state.pressedControl === 'done' ? 3 : 0;
  drawUnifiedPill(
    ctx,
    layout.doneButton.x + layout.doneButton.w * 0.5,
    layout.doneButton.y + layout.doneButton.h * 0.5 + doneDy,
    layout.doneButton.w,
    layout.doneButton.h,
    {
      variant: 'emerald',
      borderColor: '#0f172a',
      borderWidth: 2.2,
      shadowOffsetY: doneDy > 0 ? 1 : 4,
      label: cleanCodexText('DONE'),
      textColor: '#ffffff',
      fontSize: 20,
      minFontSize: 16,
      font: `800 20px ${UI_SANS_FONT}`,
    },
  );

  // Subtle top gloss highlight on Emerald DONE CTA
  ctx.save();
  traceRoundRect(
    ctx,
    layout.doneButton.x + 26,
    layout.doneButton.y + doneDy + 5,
    layout.doneButton.w - 52,
    4,
    2,
  );
  ctx.fillStyle = 'rgba(167, 243, 208, 0.42)';
  ctx.fill();
  ctx.restore();

  // Keep drawCrispText reference cleanly used if needed by tooling
  void drawCrispText;
  ctx.restore();
  return layout;
}
