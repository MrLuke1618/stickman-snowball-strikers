// ============================================================================
// SESSION 14B: CLUBHOUSE ROOM 03 (`VICTORY DANCE FLOOR`) &
//              ROOM 04 (`CHARITY SNOWBALL TOSS`) SINGLEPLAYER MINI-GAMES
// ============================================================================
// - 100% Free-to-Play, non-staked Clubhouse economy (ZERO entry fees/wagers!).
// - Strict B2 clear English, ZERO special characters (`-`, `—`, `–`, `*`),
//   ZERO `"..."` / `"…"` truncation via `sanitizeStoryText()` + `drawFittedText()`.
// - Mobile-first `14px+` bold `UI_SANS_FONT` across all UI, labels & buttons.
// - Room 03 syncs directly to active `SoundEngine` track & beat phase,
//   animating equipped Striker, AI Wingman, and equipped Sideline Mascot.
// - Room 04 renders a cel-shaded winter courtyard with 3 depth-staged moving
//   holiday sleigh baskets (Red 100 PTS, Emerald 150 PTS, Golden 250 PTS),
//   supporting both tap-to-toss & drag-to-aim parabolic holiday gift arcs!
// ============================================================================

import {resolveLoadoutSpecs} from '../../LockerRoomStore';
import {drawSidelineMascot} from '../../MascotAndSkillsData';
import {sanitizeStoryText} from '../../RealmOneStoryData';
import type {ProfileSave} from '../../SaveVault';
import type {ActiveTrackInfo, BeatPhaseInfo} from '../../SoundEngine';
import {
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';
import {clamp} from '../../utils/helper';
import {formatGoldNumber} from './EconomySystem';

// ============================================================================
// SHARED SAFE TEXT & CANVAS HELPERS
// ============================================================================

function cleanMiniText(raw: string): string {
  return sanitizeStoryText(raw)
    .replace(/\u2026/g, ' ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export interface MiniGameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const safeW = Math.max(0, w);
  const safeH = Math.max(0, h);
  const r = Math.max(0, Math.min(radius, safeW * 0.5, safeH * 0.5));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + safeW - r, y);
  ctx.quadraticCurveTo(x + safeW, y, x + safeW, y + r);
  ctx.lineTo(x + safeW, y + safeH - r);
  ctx.quadraticCurveTo(x + safeW, y + safeH, x + safeW - r, y + safeH);
  ctx.lineTo(x + r, y + safeH);
  ctx.quadraticCurveTo(x, y + safeH, x, y + safeH - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
): string[] {
  const clean = cleanMiniText(text);
  if (!clean) return [];
  ctx.save();
  ctx.font = font;
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';
  for (let i = 0; i < words.length; i++) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  if (current) lines.push(current);
  ctx.restore();
  return lines;
}

function resolveProfileSpecs(profile: ProfileSave) {
  return resolveLoadoutSpecs({
    jersey: profile.equipped.jersey || 'jersey_classic_red_white',
    hat: profile.equipped.hat || 'hat_headband',
    ball: profile.equipped.ball || 'ball_classic_snowball',
    goalie: profile.equipped.goalie || 'alpine_keeper',
    stadium: profile.equipped.stadium || 'alpine_morning',
    ornament: profile.equipped.ornament || 'bell_and_bauble',
    flag: profile.equipped.flag || 'flag_holiday_cup_banner',
    mascot: profile.equipped.mascot || 'pip_penguin',
    explosion: profile.equippedExplosion || 'classic_snow_burst',
  });
}

// ============================================================================
// ROOM 03: VICTORY DANCE FLOOR (20s Beat-Synced Rhythm Party Mini-Game)
// ============================================================================

export type DanceFloorPhase = 'IDLE' | 'ACTIVE' | 'COMPLETE';
export type DanceBeatGrade = 'PERFECT' | 'GREAT' | 'EARLY' | 'LATE';
export type DanceMoveStyle =
  | 'SPIN_JUMP'
  | 'ARM_WAVE'
  | 'HEEL_CLICK'
  | 'MOONWALK_SLIDE'
  | 'TROPHY_PUMP';

const DANCE_MOVES: readonly DanceMoveStyle[] = [
  'SPIN_JUMP',
  'ARM_WAVE',
  'HEEL_CLICK',
  'MOONWALK_SLIDE',
  'TROPHY_PUMP',
];

const DANCE_MOVE_LABELS: Record<DanceMoveStyle, string> = {
  SPIN_JUMP: 'SPIN JUMP!',
  ARM_WAVE: 'TEAM WAVE!',
  HEEL_CLICK: 'HEEL CLICK!',
  MOONWALK_SLIDE: 'ICE SLIDE!',
  TROPHY_PUMP: 'FIST PUMP!',
};

export interface DanceParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  age: number;
  maxAge: number;
  star: boolean;
}

export interface DancePopup {
  text: string;
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface DanceFloorState {
  phase: DanceFloorPhase;
  timeRemaining: number;
  durationSec: number;
  score: number;
  streak: number;
  maxStreak: number;
  maxMultiplier: number;
  perfectCount: number;
  greatCount: number;
  currentMoveIndex: number;
  moveBurstTimer: number;
  tapCooldown: number;
  lastGrade: DanceBeatGrade | null;
  lastGradeTimer: number;
  ringFlashTimer: number;
  ringFlashColor: string;
  lastRewardGold: number;
  lastMoraleGain: number;
  lastActualMoraleSaved: number;
  lastIsNewBest: boolean;
  rewardSettled: boolean; // Hotfix 16A: Strict once-per-round payout guard
  particles: DanceParticle[];
  popups: DancePopup[];
}

export const DANCE_FLOOR_DURATION_SEC = 20;

export function createInitialDanceFloorState(): DanceFloorState {
  return {
    phase: 'IDLE',
    timeRemaining: DANCE_FLOOR_DURATION_SEC,
    durationSec: DANCE_FLOOR_DURATION_SEC,
    score: 0,
    streak: 0,
    maxStreak: 0,
    maxMultiplier: 1,
    perfectCount: 0,
    greatCount: 0,
    currentMoveIndex: 0,
    moveBurstTimer: 0,
    tapCooldown: 0,
    lastGrade: null,
    lastGradeTimer: 0,
    ringFlashTimer: 0,
    ringFlashColor: UNIFIED_UI.gold,
    lastRewardGold: 0,
    lastMoraleGain: 0,
    lastActualMoraleSaved: 0,
    lastIsNewBest: false,
    rewardSettled: false,
    particles: [],
    popups: [],
  };
}

export function getDanceMultiplier(streak: number): number {
  if (streak >= 9) return 4;
  if (streak >= 5) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export function computeDanceRewards(
  score: number,
  maxMultiplier: number,
  perfectCount: number,
): {goldReward: number; moraleGain: number} {
  // 100% Free Party Mode: +40 to +180 Gold & +6% to +18% Fan Morale by skill!
  const rawGold = Math.round(
    40 + score * 0.036 + maxMultiplier * 10 + perfectCount * 2,
  );
  const goldReward = clamp(rawGold, 40, 180);
  const rawMorale = Math.round(6 + score / 280 + maxMultiplier * 1.4);
  const moraleGain = clamp(rawMorale, 6, 18);
  return {goldReward, moraleGain};
}

export function startDanceFloorRound(state: DanceFloorState): void {
  state.phase = 'ACTIVE';
  state.durationSec = DANCE_FLOOR_DURATION_SEC;
  state.timeRemaining = DANCE_FLOOR_DURATION_SEC;
  state.score = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.maxMultiplier = 1;
  state.perfectCount = 0;
  state.greatCount = 0;
  state.currentMoveIndex = 0;
  state.moveBurstTimer = 0.45;
  state.tapCooldown = 0;
  state.lastGrade = null;
  state.lastGradeTimer = 0;
  state.ringFlashTimer = 0;
  state.ringFlashColor = UNIFIED_UI.gold;
  state.lastRewardGold = 0;
  state.lastMoraleGain = 0;
  state.lastActualMoraleSaved = 0;
  state.lastIsNewBest = false;
  state.rewardSettled = false;
  state.particles = [];
  state.popups = [];
}

export function triggerDanceBeatTap(
  state: DanceFloorState,
  beat: BeatPhaseInfo,
): {
  accepted: boolean;
  grade: DanceBeatGrade;
  points: number;
  streak: number;
  multiplier: number;
} {
  if (state.phase !== 'ACTIVE' || state.tapCooldown > 0) {
    return {
      accepted: false,
      grade: 'EARLY',
      points: 0,
      streak: state.streak,
      multiplier: getDanceMultiplier(state.streak),
    };
  }

  // Prevent spam tapping twice inside the same beat window
  state.tapCooldown = 0.2;

  const phase = clamp(beat.beatPhase, 0, 1);
  const distToBeat = Math.min(phase, 1 - phase);

  let grade: DanceBeatGrade;
  if (distToBeat <= 0.17) {
    grade = 'PERFECT';
  } else if (distToBeat <= 0.31) {
    grade = 'GREAT';
  } else {
    grade = phase > 0.5 ? 'EARLY' : 'LATE';
  }

  state.lastGrade = grade;
  state.lastGradeTimer = 0.65;

  if (grade === 'PERFECT' || grade === 'GREAT') {
    state.streak += 1;
    if (state.streak > state.maxStreak) state.maxStreak = state.streak;
    const mult = getDanceMultiplier(state.streak);
    if (mult > state.maxMultiplier) state.maxMultiplier = mult;

    const basePts = grade === 'PERFECT' ? 100 : 60;
    const points = basePts * mult;
    state.score += points;
    if (grade === 'PERFECT') state.perfectCount += 1;
    else state.greatCount += 1;

    // Cycle the entire trio (Striker + Wingman + Mascot) into the next lively dance move!
    state.currentMoveIndex = (state.currentMoveIndex + 1) % DANCE_MOVES.length;
    state.moveBurstTimer = 0.72;
    state.ringFlashTimer = 0.34;
    state.ringFlashColor = grade === 'PERFECT' ? UNIFIED_UI.gold : '#38bdf8';

    const burstColors =
      grade === 'PERFECT'
        ? ['#fbbf24', '#fef08a', '#10b981', '#ffffff']
        : ['#38bdf8', '#bae6fd', '#fbbf24', '#ffffff'];
    const burstCount = grade === 'PERFECT' ? 18 : 11;
    for (let i = 0; i < burstCount; i++) {
      const ang = (i / burstCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const spd = 72 + Math.random() * 130;
      state.particles.push({
        x: 270,
        y: 368,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        color: burstColors[i % burstColors.length],
        size: grade === 'PERFECT' ? 4.8 : 3.8,
        age: 0,
        maxAge: 0.45 + Math.random() * 0.24,
        star: grade === 'PERFECT' && i % 2 === 0,
      });
    }

    const moveStyle = DANCE_MOVES[state.currentMoveIndex];
    state.popups.push({
      text: cleanMiniText(
        grade === 'PERFECT'
          ? `PERFECT! +${points}`
          : `GREAT! +${points}`,
      ),
      x: 270,
      y: 342,
      color: grade === 'PERFECT' ? UNIFIED_UI.gold : '#38bdf8',
      age: 0,
      maxAge: 0.72,
    });
    state.popups.push({
      text: cleanMiniText(DANCE_MOVE_LABELS[moveStyle]),
      x: 270,
      y: 446,
      color: '#10b981',
      age: 0,
      maxAge: 0.68,
    });

    return {accepted: true, grade, points, streak: state.streak, multiplier: mult};
  }

  // Gentle streak reset on EARLY / LATE (zero Gold penalty!)
  state.streak = 0;
  state.ringFlashTimer = 0.24;
  state.ringFlashColor = '#f8fafc';
  state.popups.push({
    text: cleanMiniText(grade),
    x: 270,
    y: 350,
    color: '#f8fafc',
    age: 0,
    maxAge: 0.55,
  });
  return {accepted: true, grade, points: 0, streak: 0, multiplier: 1};
}

export function stepDanceFloor(
  state: DanceFloorState,
  dt: number,
  onDanceFinished: (result: {
    score: number;
    maxMultiplier: number;
    perfectCount: number;
    greatCount: number;
    goldReward: number;
    moraleGain: number;
  }) => void,
): void {
  const safeDt = Math.min(0.05, Math.max(0, dt));

  if (state.tapCooldown > 0) {
    state.tapCooldown = Math.max(0, state.tapCooldown - safeDt);
  }
  if (state.moveBurstTimer > 0) {
    state.moveBurstTimer = Math.max(0, state.moveBurstTimer - safeDt);
  }
  if (state.lastGradeTimer > 0) {
    state.lastGradeTimer = Math.max(0, state.lastGradeTimer - safeDt);
  }
  if (state.ringFlashTimer > 0) {
    state.ringFlashTimer = Math.max(0, state.ringFlashTimer - safeDt);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.age += safeDt;
    if (p.age >= p.maxAge) {
      state.particles.splice(i, 1);
      continue;
    }
    p.vy += 210 * safeDt;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.age += safeDt;
    if (pop.age >= pop.maxAge) {
      state.popups.splice(i, 1);
      continue;
    }
    pop.y -= 38 * safeDt;
  }

  if (state.phase !== 'ACTIVE') return;

  state.timeRemaining = Math.max(0, state.timeRemaining - safeDt);
  if (state.timeRemaining <= 0) {
    state.phase = 'COMPLETE';
    if (!state.rewardSettled) {
      state.rewardSettled = true;
      const {goldReward, moraleGain} = computeDanceRewards(
        state.score,
        state.maxMultiplier,
        state.perfectCount,
      );
      state.lastRewardGold = goldReward;
      state.lastMoraleGain = moraleGain;
      onDanceFinished({
        score: state.score,
        maxMultiplier: state.maxMultiplier,
        perfectCount: state.perfectCount,
        greatCount: state.greatCount,
        goldReward,
        moraleGain,
      });
    }
  }
}

function drawDancingStickAthlete(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  profile: ProfileSave,
  isWingman: boolean,
  moveStyle: DanceMoveStyle,
  beatPhase: number,
  burstAmount: number,
  time: number,
): void {
  const specs = resolveProfileSpecs(profile);
  const beatBounce = Math.abs(Math.sin(beatPhase * Math.PI));
  const sway = Math.sin(time * 5.2 + (isWingman ? 0.6 : 0));

  let offsetX = 0;
  let offsetY = -beatBounce * (7 + burstAmount * 14);
  let bodyRot = sway * 0.08;
  let scaleX = 1;
  let leftArmAngle = -0.35 + sway * 0.35;
  let rightArmAngle = 0.35 + sway * 0.35;
  let leftLegOut = 0;
  let rightLegOut = 0;

  if (moveStyle === 'SPIN_JUMP') {
    offsetY = -(beatBounce * 10 + burstAmount * 28);
    scaleX = Math.cos(burstAmount * Math.PI * 2);
    if (Math.abs(scaleX) < 0.25) scaleX = scaleX >= 0 ? 0.25 : -0.25;
    leftArmAngle = -1.2;
    rightArmAngle = 1.2;
  } else if (moveStyle === 'ARM_WAVE') {
    const wave = Math.sin(time * 12 + (isWingman ? 0.5 : 0));
    leftArmAngle = -1.15 + wave * 0.55;
    rightArmAngle = 1.15 + wave * 0.55;
    bodyRot = wave * 0.14;
  } else if (moveStyle === 'HEEL_CLICK') {
    const hop = Math.sin(beatPhase * Math.PI);
    offsetY = -(hop * 16 + burstAmount * 18);
    leftLegOut = 10 * (0.4 + hop * 0.6);
    rightLegOut = 10 * (0.4 + hop * 0.6);
    leftArmAngle = -1.0;
    rightArmAngle = 1.0;
  } else if (moveStyle === 'MOONWALK_SLIDE') {
    offsetX = Math.sin(time * 6.5) * 14;
    bodyRot = -0.18 * Math.cos(time * 6.5);
    leftArmAngle = -0.7;
    rightArmAngle = 0.2;
    leftLegOut = Math.sin(time * 11) * 7;
    rightLegOut = -Math.sin(time * 11) * 7;
  } else if (moveStyle === 'TROPHY_PUMP') {
    const pump = Math.abs(Math.sin(beatPhase * Math.PI));
    offsetY = -pump * (12 + burstAmount * 12);
    leftArmAngle = -1.45 - pump * 0.25;
    rightArmAngle = 1.45 + pump * 0.25;
  }

  ctx.save();
  // Ground shadow & colored dancer ring (Gold for Striker, Cyan for Wingman)
  ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
  ctx.beginPath();
  ctx.ellipse(cx + offsetX, cy + 28 * scale, 22 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isWingman ? '#38bdf8' : '#fbbf24';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(
    cx + offsetX,
    cy + 27 * scale,
    Math.max(6, (25 + beatBounce * 3) * scale),
    Math.max(3, (8.5 + beatBounce) * scale),
    0,
    0,
    Math.PI * 2,
  );
  ctx.stroke();

  ctx.translate(cx + offsetX, cy + offsetY);
  ctx.rotate(bodyRot);
  ctx.scale(scale * scaleX, scale);

  // Legs
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(-7, 6);
  ctx.lineTo(-10 - leftLegOut, 26);
  ctx.moveTo(7, 6);
  ctx.lineTo(10 + rightLegOut, 26);
  ctx.stroke();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Jersey torso
  ctx.fillStyle = specs.jersey.primary;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-11, -18);
  ctx.lineTo(11, -18);
  ctx.lineTo(9, 8);
  ctx.lineTo(-9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = specs.jersey.secondary;
  ctx.fillRect(-9, -9, 18, 5.5);

  // Articulated dancing arms
  const drawArm = (sx: number, angle: number) => {
    const ex = sx + Math.sin(angle) * 19;
    const ey = -13 - Math.cos(angle) * 17;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6.4;
    ctx.beginPath();
    ctx.moveTo(sx, -13);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  drawArm(-11, leftArmAngle);
  drawArm(11, rightArmAngle);

  // Scarf wrap + fluttering tail
  ctx.fillStyle = specs.jersey.scarf;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -18, 10, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -18);
  ctx.quadraticCurveTo(18, -18 - beatBounce * 5, 22, -10 - beatBounce * 5);
  ctx.lineTo(16, -7 - beatBounce * 4);
  ctx.quadraticCurveTo(13, -12, 6, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head + joyful dancing expression
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -31, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Happy ^ ^ eyes during move burst, bright dot eyes otherwise
  if (burstAmount > 0.15) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-4, -31, 2.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, -31, 2.4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4, -32, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -32, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(0, -29.2, 4.4, 0.12, Math.PI - 0.12);
  ctx.stroke();

  // Equipped Headgear (Striker wears full equipped hat; Wingman wears cool cyan headband!)
  if (isWingman) {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(-11, -38, 22, 4.5);
    ctx.strokeRect(-11, -38, 22, 4.5);
  } else {
    ctx.fillStyle = specs.hat.primary;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    if (specs.hat.style === 'HEADBAND') {
      ctx.fillRect(-11, -38, 22, 4.5);
      ctx.strokeRect(-11, -38, 22, 4.5);
    } else if (
      specs.hat.style === 'NEW_YEAR_CROWN_2027' ||
      specs.hat.style === 'AURORA_SPIRIT_CROWN' ||
      specs.hat.style === 'CRYSTAL_SNOWFLAKE_TIARA'
    ) {
      ctx.beginPath();
      ctx.moveTo(-9, -39);
      ctx.lineTo(-10, -49);
      ctx.lineTo(-4, -44);
      ctx.lineTo(0, -52);
      ctx.lineTo(4, -44);
      ctx.lineTo(10, -49);
      ctx.lineTo(9, -39);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, -37, 11, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = specs.hat.secondary;
      ctx.beginPath();
      ctx.arc(0, -49, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function renderDanceFloorStage(
  ctx: CanvasRenderingContext2D,
  stage: MiniGameRect,
  dance: DanceFloorState,
  profile: ProfileSave,
  trackInfo: ActiveTrackInfo,
  beat: BeatPhaseInfo,
  time: number,
): void {
  const {x, y, w, h} = stage;
  const beatPulse = Math.pow(Math.max(0, 1 - beat.beatPhase), 2.1);

  ctx.save();
  traceRoundRect(ctx, x, y, w, h, 14);
  ctx.save();
  ctx.clip();

  // 1. Cozy Winter Clubhouse Party Hall Backdrop
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.52, '#1e1b4b');
  bg.addColorStop(1, '#090d16');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Warm overhead swinging party spotlights synced to beat!
  const beamSpecs = [
    {ox: x + 90, sway: Math.sin(time * 2.1) * 55, color: 'rgba(251, 191, 36, 0.16)'},
    {ox: x + w * 0.5, sway: Math.sin(time * 1.7 + 1.4) * 42, color: 'rgba(56, 189, 248, 0.15)'},
    {ox: x + w - 90, sway: -Math.sin(time * 2.2) * 55, color: 'rgba(16, 185, 129, 0.15)'},
  ];
  for (let i = 0; i < beamSpecs.length; i++) {
    const bm = beamSpecs[i];
    ctx.save();
    ctx.fillStyle = bm.color;
    ctx.globalAlpha = 0.72 + beatPulse * 0.35;
    ctx.beginPath();
    ctx.moveTo(bm.ox - 10, y);
    ctx.lineTo(bm.ox + 10, y);
    ctx.lineTo(bm.ox + bm.sway + 68, y + h - 40);
    ctx.lineTo(bm.ox + bm.sway - 68, y + h - 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Festive Bunting Flags along Upper Hall Ceiling (y + 38..56)
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 40);
  ctx.quadraticCurveTo(x + w * 0.5, y + 60, x + w - 8, y + 40);
  ctx.stroke();
  const flagColors = ['#ef4444', '#fbbf24', '#10b981', '#38bdf8'];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const fx = x + 12 + t * (w - 24);
    const fy = y + 40 + 4 * t * (1 - t) * 18;
    ctx.fillStyle = flagColors[i % flagColors.length];
    ctx.beginPath();
    ctx.moveTo(fx - 9, fy);
    ctx.lineTo(fx + 9, fy);
    ctx.lineTo(fx, fy + 15);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. Glowing Checkered Rhythmic Party Dance Floor (y + 196..h)
  const floorTopY = y + 196;
  const floorH = h - 196;
  const rows = 5;
  const cols = 8;
  const tilePalette = ['#fbbf24', '#38bdf8', '#10b981'];

  ctx.fillStyle = '#090d16';
  ctx.fillRect(x, floorTopY, w, floorH);

  for (let r = 0; r < rows; r++) {
    const t0 = r / rows;
    const t1 = (r + 1) / rows;
    const ry0 = floorTopY + t0 * t0 * floorH * 0.35 + t0 * floorH * 0.65;
    const ry1 = floorTopY + t1 * t1 * floorH * 0.35 + t1 * floorH * 0.65;
    const spread0 = 0.72 + t0 * 0.42;
    const spread1 = 0.72 + t1 * 0.42;

    for (let c = 0; c < cols; c++) {
      const u0 = c / cols - 0.5;
      const u1 = (c + 1) / cols - 0.5;
      const x00 = x + w * 0.5 + u0 * w * spread0;
      const x10 = x + w * 0.5 + u1 * w * spread0;
      const x11 = x + w * 0.5 + u1 * w * spread1;
      const x01 = x + w * 0.5 + u0 * w * spread1;

      const litWave = (r + c + beat.beatIndex) % 3;
      const isLit = litWave === 0;
      const tileColor = tilePalette[(r + c) % tilePalette.length];

      ctx.beginPath();
      ctx.moveTo(x00, ry0);
      ctx.lineTo(x10, ry0);
      ctx.lineTo(x11, ry1);
      ctx.lineTo(x01, ry1);
      ctx.closePath();

      ctx.fillStyle = isLit ? tileColor : '#131d36';
      ctx.globalAlpha = isLit ? 0.36 + beatPulse * 0.46 : 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  // 3. Synchronized Trio on the Dance Floor: Wingman (Left), Striker (Center), Mascot (Right)!
  const activeMove = DANCE_MOVES[dance.currentMoveIndex] ?? 'SPIN_JUMP';
  const burstAmt = clamp(dance.moveBurstTimer / 0.72, 0, 1);

  drawDancingStickAthlete(
    ctx,
    x + 102,
    y + 258,
    1.04,
    profile,
    true,
    activeMove,
    beat.beatPhase,
    burstAmt,
    time,
  );
  drawDancingStickAthlete(
    ctx,
    x + w * 0.5,
    y + 270,
    1.16,
    profile,
    false,
    activeMove,
    beat.beatPhase,
    burstAmt,
    time,
  );

  // Equipped Sideline Mascot dancing right beside the Striker!
  const mascotCheer =
    dance.phase === 'ACTIVE' ? Math.max(0.25, burstAmt * 1.4) : beatPulse * 0.6;
  const mascotSlideX =
    activeMove === 'MOONWALK_SLIDE' ? Math.sin(time * 6.5) * 12 : 0;
  drawSidelineMascot(
    ctx,
    profile.equipped.mascot || 'pip_penguin',
    x + w - 92 + mascotSlideX,
    y + 292 - beatPulse * 8,
    1.18,
    time + beat.beatPhase * 0.25,
    mascotCheer,
  );

  // 4. Glowing Golden Beat Target Ring + Converging Concentric Pulse Rings (cx: 270, cy: 368)
  const ringCx = x + w * 0.5;
  const ringCy = y + 88;
  const targetR = 32;

  ctx.save();
  // Ambient beat halo
  const haloR = Math.max(12, targetR + 28 + beatPulse * 14);
  const halo = ctx.createRadialGradient(ringCx, ringCy, 6, ringCx, ringCy, haloR);
  halo.addColorStop(0, 'rgba(251, 191, 36, 0.32)');
  halo.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
  halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Converging concentric beat ring shrinking into `targetR` on every downbeat!
  const approachFrac = 1 - beat.beatPhase; // 1.0 -> 0.0 approaching next beat
  const outerPulseR = Math.max(targetR, targetR + approachFrac * 44);
  ctx.strokeStyle =
    approachFrac < 0.22 || approachFrac > 0.84 ? '#fef08a' : '#38bdf8';
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.28 + (1 - approachFrac) * 0.72;
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, outerPulseR, 0, Math.PI * 2);
  ctx.stroke();

  // Secondary leading ring for visual rhythm flow
  const nextPulseR = Math.max(targetR, targetR + ((approachFrac + 0.5) % 1) * 44);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.36)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, nextPulseR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Inner Beat Target Ring core
  const flashOn = dance.ringFlashTimer > 0;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = flashOn ? dance.ringFlashColor : UNIFIED_UI.gold;
  ctx.lineWidth = flashOn ? 5 : 3.5;
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, Math.max(10, targetR + beatPulse * 3), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const centerText =
    dance.lastGradeTimer > 0 && dance.lastGrade
      ? dance.lastGrade === 'PERFECT'
        ? 'PERFECT!'
        : dance.lastGrade === 'GREAT'
          ? 'GREAT!'
          : dance.lastGrade
      : dance.phase === 'ACTIVE'
        ? 'BEAT!'
        : 'READY';
  const centerColor =
    dance.lastGradeTimer > 0 && dance.lastGrade
      ? dance.lastGrade === 'PERFECT'
        ? UNIFIED_UI.gold
        : dance.lastGrade === 'GREAT'
          ? '#38bdf8'
          : '#f8fafc'
      : UNIFIED_UI.gold;

  drawFittedText(
    ctx,
    cleanMiniText(centerText),
    ringCx,
    ringCy,
    56,
    `800 14px ${UI_SANS_FONT}`,
    11,
    {
      fillColor: centerColor,
      align: 'center',
      baseline: 'middle',
    },
  );
  ctx.restore();

  // 5. Particles & Popups
  for (let i = 0; i < dance.particles.length; i++) {
    const p = dance.particles[i];
    const life = clamp(1 - p.age / p.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = life;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(1.2, p.size * life), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < dance.popups.length; i++) {
    const pop = dance.popups[i];
    const life = clamp(1 - pop.age / pop.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = life;
    drawCrispText(ctx, pop.text, pop.x, pop.y, {
      font: `800 18px ${UI_SANS_FONT}`,
      fillColor: pop.color,
      align: 'center',
      baseline: 'middle',
    });
    ctx.restore();
  }

  // 6. Stage Header Song Pill (`TRACK: VICTORY DANCE`) + BPM Pill
  const songLabel = cleanMiniText(
    `TRACK: ${trackInfo.track.title.toUpperCase()}`,
  );
  drawUnifiedPill(ctx, x + 138, y + 20, 256, 26, {
    variant: 'navy',
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 2,
    label: songLabel,
    textColor: UNIFIED_UI.gold,
    fontSize: 13.5,
    minFontSize: 12,
  });

  drawUnifiedPill(ctx, x + w - 58, y + 20, 96, 26, {
    variant: 'navy',
    borderColor: '#38bdf8',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanMiniText(`${trackInfo.bpm} BPM`),
    textColor: '#38bdf8',
    fontSize: 13.5,
    minFontSize: 12,
  });

  ctx.restore(); // end clip

  ctx.strokeStyle = UNIFIED_UI.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export interface DanceHitLayout {
  stage: MiniGameRect;
  startBtn: MiniGameRect;
  tapPadBtn: MiniGameRect;
  stopBtn: MiniGameRect;
  againBtn: MiniGameRect;
}

export function renderVictoryDanceRoom(
  ctx: CanvasRenderingContext2D,
  hit: DanceHitLayout,
  dance: DanceFloorState,
  profile: ProfileSave,
  trackInfo: ActiveTrackInfo,
  beat: BeatPhaseInfo,
  time: number,
  pressedId: string | null,
): void {
  renderDanceFloorStage(
    ctx,
    hit.stage,
    dance,
    profile,
    trackInfo,
    beat,
    time,
  );

  if (dance.phase === 'IDLE') {
    drawUnifiedCard(ctx, 42, 640, 456, 102, {
      variant: 'navy',
      radius: 14,
      borderColor: 'rgba(251, 191, 36, 0.75)',
      borderWidth: 2,
      shadowOffsetY: 2,
    });

    drawFittedText(
      ctx,
      cleanMiniText(
        `BEST DANCE SCORE: ${formatGoldNumber(profile.bestDanceScore)}`,
      ),
      270,
      660,
      424,
      `800 14.5px ${UI_SANS_FONT}`,
      13.5,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'center',
        baseline: 'middle',
      },
    );

    const lines = wrapTextLines(
      ctx,
      'Tap on the beat for 20 seconds to lead your team dance, climb up to 4X Gold, and boost Fan Morale!',
      424,
      `700 14px ${UI_SANS_FONT}`,
    );
    for (let i = 0; i < Math.min(2, lines.length); i++) {
      drawFittedText(
        ctx,
        lines[i],
        270,
        690 + i * 22,
        424,
        `700 14px ${UI_SANS_FONT}`,
        13,
        {
          fillColor: UNIFIED_UI.crispBodyWhite,
          align: 'center',
          baseline: 'middle',
        },
      );
    }

    const startBtn = hit.startBtn;
    const py = pressedId === 'dance_start' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      startBtn.x + startBtn.w * 0.5,
      startBtn.y + startBtn.h * 0.5 + py,
      startBtn.w,
      startBtn.h,
      {
        variant: 'emerald',
        borderColor: '#0f172a',
        borderWidth: 2,
        shadowOffsetY: pressedId === 'dance_start' ? 1 : 4,
        label: cleanMiniText('START PARTY (FREE)'),
        textColor: '#ffffff',
        fontSize: 19,
        minFontSize: 15,
      },
    );

    drawFittedText(
      ctx,
      cleanMiniText('DANCES TO YOUR ACTIVE MUSIC BOX TRACK'),
      270,
      834,
      432,
      `700 14px ${UI_SANS_FONT}`,
      13,
      {
        fillColor: 'rgba(248, 250, 252, 0.78)',
        align: 'center',
        baseline: 'middle',
      },
    );
    return;
  }

  if (dance.phase === 'ACTIVE') {
    const mult = getDanceMultiplier(dance.streak);
    const lowTime = dance.timeRemaining <= 5;
    const pills = [
      {
        x: 42,
        w: 144,
        label: cleanMiniText(`TIME ${dance.timeRemaining.toFixed(1)}S`),
        color: lowTime ? '#ef4444' : '#ffffff',
        border: lowTime ? '#ef4444' : UNIFIED_UI.gold,
      },
      {
        x: 198,
        w: 144,
        label: cleanMiniText(`SCORE ${dance.score}`),
        color: UNIFIED_UI.gold,
        border: UNIFIED_UI.gold,
      },
      {
        x: 354,
        w: 144,
        label: cleanMiniText(`MULT ${mult}X`),
        color: mult >= 3 ? '#10b981' : '#38bdf8',
        border: mult >= 3 ? '#10b981' : UNIFIED_UI.gold,
      },
    ];
    for (let i = 0; i < pills.length; i++) {
      const pl = pills[i];
      drawUnifiedPill(ctx, pl.x + pl.w * 0.5, 666, pl.w, 42, {
        variant: 'navy',
        borderColor: pl.border,
        borderWidth: 2,
        shadowOffsetY: 3,
        label: pl.label,
        textColor: pl.color,
        fontSize: 15,
        minFontSize: 13.5,
      });
    }

    // 20-Second Progress Bar (y: 698..714)
    const frac = clamp(dance.timeRemaining / dance.durationSec, 0, 1);
    ctx.save();
    ctx.fillStyle = '#0b1220';
    ctx.strokeStyle = UNIFIED_UI.gold;
    ctx.lineWidth = 2;
    traceRoundRect(ctx, 42, 698, 456, 16, 8);
    ctx.fill();
    ctx.stroke();
    const fillW = Math.max(0, Math.round(452 * frac));
    if (fillW > 2) {
      ctx.fillStyle = lowTime ? '#ef4444' : UNIFIED_UI.gold;
      traceRoundRect(ctx, 44, 700, fillW, 12, 6);
      ctx.fill();
    }
    ctx.restore();

    // Big >= 64px Tall Bottom `TAP ON BEAT` Pad (pulses Gold on beat!)
    const pad = hit.tapPadBtn;
    const isNearBeat = Math.min(beat.beatPhase, 1 - beat.beatPhase) <= 0.16;
    const py = pressedId === 'dance_tap' ? 3 : 0;
    drawUnifiedPill(
      ctx,
      pad.x + pad.w * 0.5,
      pad.y + pad.h * 0.5 + py,
      pad.w,
      pad.h,
      {
        variant: isNearBeat ? 'gold' : 'emerald',
        borderColor: '#0f172a',
        borderWidth: 2.4,
        shadowOffsetY: pressedId === 'dance_tap' ? 1 : 4,
        label: cleanMiniText('TAP ON BEAT'),
        textColor: isNearBeat ? '#0f172a' : '#ffffff',
        fontSize: 21,
        minFontSize: 16,
      },
    );

    const stopBtn = hit.stopBtn;
    const sy = pressedId === 'dance_stop' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      stopBtn.x + stopBtn.w * 0.5,
      stopBtn.y + stopBtn.h * 0.5 + sy,
      stopBtn.w,
      stopBtn.h,
      {
        variant: 'navy',
        borderColor: UNIFIED_UI.gold,
        borderWidth: 2,
        shadowOffsetY: pressedId === 'dance_stop' ? 1 : 3,
        label: cleanMiniText('STOP PARTY'),
        textColor: '#ffffff',
        fontSize: 15,
        minFontSize: 14,
      },
    );
    return;
  }

  // COMPLETE phase summary card (y: 640..784) + DANCE AGAIN CTA (y: 796..852)
  drawUnifiedCard(ctx, 42, 640, 456, 144, {
    variant: 'navy',
    radius: 16,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 3,
  });

  drawFittedText(
    ctx,
    cleanMiniText(
      dance.lastIsNewBest ? 'PARTY COMPLETE • NEW RECORD!' : 'PARTY COMPLETE!',
    ),
    270,
    664,
    430,
    `800 19px ${UI_SANS_FONT}`,
    15,
    {
      fillColor: UNIFIED_UI.gold,
      align: 'center',
      baseline: 'middle',
    },
  );

  drawFittedText(
    ctx,
    cleanMiniText(
      `SCORE: ${dance.score}  •  PERFECT: ${dance.perfectCount}  •  MAX: ${dance.maxMultiplier}X`,
    ),
    270,
    696,
    430,
    `700 14.5px ${UI_SANS_FONT}`,
    13.5,
    {
      fillColor: UNIFIED_UI.crispBodyWhite,
      align: 'center',
      baseline: 'middle',
    },
  );

  drawUnifiedPill(ctx, 154, 744, 200, 42, {
    variant: 'gold',
    borderColor: '#0f172a',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanMiniText(`+${dance.lastRewardGold} GOLD EARNED`),
    textColor: '#0f172a',
    fontSize: 15,
    minFontSize: 13.5,
  });

  drawUnifiedPill(ctx, 382, 744, 208, 42, {
    variant: 'navy',
    borderColor: '#38bdf8',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanMiniText(
      `MORALE +${dance.lastActualMoraleSaved}% (${profile.fanMorale}%)`,
    ),
    textColor: '#38bdf8',
    fontSize: 14.5,
    minFontSize: 13,
  });

  const againBtn = hit.againBtn;
  const ay = pressedId === 'dance_again' ? 2 : 0;
  drawUnifiedPill(
    ctx,
    againBtn.x + againBtn.w * 0.5,
    againBtn.y + againBtn.h * 0.5 + ay,
    againBtn.w,
    againBtn.h,
    {
      variant: 'emerald',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: pressedId === 'dance_again' ? 1 : 4,
      label: cleanMiniText('DANCE AGAIN'),
      textColor: '#ffffff',
      fontSize: 19,
      minFontSize: 15,
    },
  );
}

// ============================================================================
// ROOM 04: CHARITY SNOWBALL TOSS (25s Holiday Courtyard Sleigh Gift Toss)
// ============================================================================

export type CharityTossPhase = 'IDLE' | 'ACTIVE' | 'COMPLETE';

export interface CharitySleighTarget {
  id: 'near_red' | 'mid_emerald' | 'far_gold';
  label: string;
  points: number;
  x: number;
  y: number;
  vx: number;
  scale: number;
  halfWidth: number;
  primaryColor: string;
  trimColor: string;
  catchPopTimer: number;
}

export interface FlyingGiftParcel {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  arcPeakPx: number;
  progress: number;
  durationSec: number;
  boxColor: string;
  ribbonColor: string;
  spinSpeed: number;
  resolved: boolean;
}

export interface CharityConfetti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rot: number;
  vrot: number;
  age: number;
  maxAge: number;
}

export interface CharityPopup {
  text: string;
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface CharityTossState {
  phase: CharityTossPhase;
  timeRemaining: number;
  durationSec: number;
  score: number;
  giftsDelivered: number;
  tossCooldown: number;
  strikerTossTimer: number;
  strikerTossDir: number;
  nextGiftPaletteIdx: number;
  aiming: boolean;
  aimTargetX: number;
  aimTargetY: number;
  lastRewardGold: number;
  lastStarsEarned: number;
  lastIsNewBest: boolean;
  rewardSettled: boolean; // Hotfix 16A: Strict once-per-round payout guard
  sleighs: CharitySleighTarget[];
  gifts: FlyingGiftParcel[];
  confetti: CharityConfetti[];
  popups: CharityPopup[];
}

export const CHARITY_TOSS_DURATION_SEC = 25;

const GIFT_PALETTES: ReadonlyArray<{box: string; ribbon: string}> = [
  {box: '#ef4444', ribbon: '#fbbf24'},
  {box: '#10b981', ribbon: '#fef08a'},
  {box: '#fbbf24', ribbon: '#ef4444'},
  {box: '#38bdf8', ribbon: '#ffffff'},
];

function buildInitialSleighs(): CharitySleighTarget[] {
  return [
    {
      id: 'far_gold',
      label: '250',
      points: 250,
      x: 340,
      y: 356,
      vx: -146,
      scale: 0.78,
      halfWidth: 34,
      primaryColor: '#fbbf24',
      trimColor: '#ef4444',
      catchPopTimer: 0,
    },
    {
      id: 'mid_emerald',
      label: '150',
      points: 150,
      x: 190,
      y: 416,
      vx: 106,
      scale: 0.9,
      halfWidth: 38,
      primaryColor: '#10b981',
      trimColor: '#fbbf24',
      catchPopTimer: 0,
    },
    {
      id: 'near_red',
      label: '100',
      points: 100,
      x: 270,
      y: 482,
      vx: -76,
      scale: 1.02,
      halfWidth: 42,
      primaryColor: '#ef4444',
      trimColor: '#fef08a',
      catchPopTimer: 0,
    },
  ];
}

export function createInitialCharityTossState(): CharityTossState {
  return {
    phase: 'IDLE',
    timeRemaining: CHARITY_TOSS_DURATION_SEC,
    durationSec: CHARITY_TOSS_DURATION_SEC,
    score: 0,
    giftsDelivered: 0,
    tossCooldown: 0,
    strikerTossTimer: 0,
    strikerTossDir: 0,
    nextGiftPaletteIdx: 0,
    aiming: false,
    aimTargetX: 270,
    aimTargetY: 416,
    lastRewardGold: 0,
    lastStarsEarned: 0,
    lastIsNewBest: false,
    rewardSettled: false,
    sleighs: buildInitialSleighs(),
    gifts: [],
    confetti: [],
    popups: [],
  };
}

export function computeCharityRewards(
  giftsDelivered: number,
  score: number,
): {starsEarned: number; goldReward: number} {
  const starsEarned =
    giftsDelivered >= 11 ? 3 : giftsDelivered >= 7 ? 2 : giftsDelivered >= 3 ? 1 : 0;
  // 100% Free Holiday Courtyard: +50 to +200 Gold by skill!
  const rawGold = Math.round(50 + giftsDelivered * 10 + score * 0.025);
  const goldReward = clamp(rawGold, 50, 200);
  return {starsEarned, goldReward};
}

export function startCharityTossRound(state: CharityTossState): void {
  state.phase = 'ACTIVE';
  state.durationSec = CHARITY_TOSS_DURATION_SEC;
  state.timeRemaining = CHARITY_TOSS_DURATION_SEC;
  state.score = 0;
  state.giftsDelivered = 0;
  state.tossCooldown = 0;
  state.strikerTossTimer = 0;
  state.strikerTossDir = 0;
  state.nextGiftPaletteIdx = 0;
  state.aiming = false;
  state.lastRewardGold = 0;
  state.lastStarsEarned = 0;
  state.lastIsNewBest = false;
  state.rewardSettled = false;
  state.sleighs = buildInitialSleighs();
  state.gifts = [];
  state.confetti = [];
  state.popups = [];
}

export function launchCharityGift(
  state: CharityTossState,
  rawTargetX: number,
  rawTargetY: number,
): boolean {
  if (state.phase !== 'ACTIVE' || state.tossCooldown > 0) {
    return false;
  }
  const targetX = clamp(rawTargetX, 74, 466);
  const targetY = clamp(rawTargetY, 336, 514);
  const startX = 270;
  const startY = 574;
  const dist = Math.hypot(targetX - startX, targetY - startY);
  const durationSec = clamp(0.32 + dist / 690, 0.34, 0.58);
  const arcPeakPx = clamp(56 + dist * 0.24, 62, 118);

  const pal = GIFT_PALETTES[state.nextGiftPaletteIdx % GIFT_PALETTES.length];
  state.nextGiftPaletteIdx += 1;
  state.tossCooldown = 0.22;
  state.strikerTossTimer = 0.24;
  state.strikerTossDir = targetX >= startX ? 1 : -1;

  state.gifts.push({
    startX,
    startY,
    targetX,
    targetY,
    arcPeakPx,
    progress: 0,
    durationSec,
    boxColor: pal.box,
    ribbonColor: pal.ribbon,
    spinSpeed: (targetX >= startX ? 1 : -1) * 6.5,
    resolved: false,
  });
  return true;
}

export function launchCharityGiftAtTrack(
  state: CharityTossState,
  trackChoice: 1 | 2 | 3 | 'auto',
): boolean {
  if (state.phase !== 'ACTIVE') return false;
  let targetSleigh: CharitySleighTarget | undefined;
  if (trackChoice === 1) {
    targetSleigh = state.sleighs.find((s) => s.id === 'near_red');
  } else if (trackChoice === 2) {
    targetSleigh = state.sleighs.find((s) => s.id === 'mid_emerald');
  } else if (trackChoice === 3) {
    targetSleigh = state.sleighs.find((s) => s.id === 'far_gold');
  } else {
    // Spacebar: lead whichever sleigh is closest to the center line!
    targetSleigh = [...state.sleighs].sort(
      (a, b) => Math.abs(a.x - 270) - Math.abs(b.x - 270),
    )[0];
  }
  if (!targetSleigh) return false;
  // Lead the moving sleigh slightly based on flight time
  const leadSec = 0.42;
  const predictedX = clamp(targetSleigh.x + targetSleigh.vx * leadSec, 88, 452);
  return launchCharityGift(state, predictedX, targetSleigh.y - 6);
}

export function stepCharityToss(
  state: CharityTossState,
  dt: number,
  callbacks: {
    onGiftDelivered: (points: number) => void;
    onGiftMissed: () => void;
    onRoundFinished: (result: {
      giftsDelivered: number;
      score: number;
      starsEarned: number;
      goldReward: number;
    }) => void;
  },
): void {
  const safeDt = Math.min(0.05, Math.max(0, dt));

  if (state.tossCooldown > 0) {
    state.tossCooldown = Math.max(0, state.tossCooldown - safeDt);
  }
  if (state.strikerTossTimer > 0) {
    state.strikerTossTimer = Math.max(0, state.strikerTossTimer - safeDt);
  }

  // Always animate the 3 depth-staged holiday sleighs smoothly across the courtyard!
  for (let i = 0; i < state.sleighs.length; i++) {
    const sl = state.sleighs[i];
    if (sl.catchPopTimer > 0) {
      sl.catchPopTimer = Math.max(0, sl.catchPopTimer - safeDt);
    }
    const speedScale = state.phase === 'ACTIVE' ? 1 : 0.65;
    sl.x += sl.vx * speedScale * safeDt;
    const minX = 42 + sl.halfWidth + 14;
    const maxX = 498 - sl.halfWidth - 14;
    if (sl.x < minX) {
      sl.x = minX;
      sl.vx = Math.abs(sl.vx);
    } else if (sl.x > maxX) {
      sl.x = maxX;
      sl.vx = -Math.abs(sl.vx);
    }
  }

  // Advance flying wrapped holiday gifts along crisp 2D parabolic arcs
  for (let i = state.gifts.length - 1; i >= 0; i--) {
    const g = state.gifts[i];
    g.progress += safeDt / Math.max(0.15, g.durationSec);
    if (g.progress >= 1 && !g.resolved) {
      g.resolved = true;
      // Check if gift landed inside any moving sleigh basket!
      let hitSleigh: CharitySleighTarget | null = null;
      let bestDist = Infinity;
      for (let s = 0; s < state.sleighs.length; s++) {
        const sl = state.sleighs[s];
        const dx = Math.abs(g.targetX - sl.x);
        const dy = Math.abs(g.targetY - sl.y);
        if (dx <= sl.halfWidth + 20 && dy <= 34) {
          const d = Math.hypot(dx, dy);
          if (d < bestDist) {
            bestDist = d;
            hitSleigh = sl;
          }
        }
      }

      if (hitSleigh) {
        hitSleigh.catchPopTimer = 0.36;
        state.giftsDelivered += 1;
        state.score += hitSleigh.points;
        const confColors = ['#fbbf24', '#ef4444', '#10b981', '#38bdf8', '#ffffff'];
        for (let c = 0; c < 16; c++) {
          const ang = (c / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
          const spd = 64 + Math.random() * 124;
          state.confetti.push({
            x: hitSleigh.x,
            y: hitSleigh.y - 14,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 78,
            color: confColors[c % confColors.length],
            size: 4 + Math.random() * 3,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 12,
            age: 0,
            maxAge: 0.52 + Math.random() * 0.25,
          });
        }
        state.popups.push({
          text: cleanMiniText(`+${hitSleigh.points}`),
          x: hitSleigh.x,
          y: hitSleigh.y - 34,
          color: hitSleigh.points >= 250 ? UNIFIED_UI.gold : '#10b981',
          age: 0,
          maxAge: 0.78,
        });
        callbacks.onGiftDelivered(hitSleigh.points);
      } else {
        // Gentle snow puff on landing outside sleighs
        for (let c = 0; c < 8; c++) {
          const ang = (c / 8) * Math.PI * 2;
          const spd = 34 + Math.random() * 48;
          state.confetti.push({
            x: g.targetX,
            y: g.targetY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 26,
            color: '#e0f2fe',
            size: 3.5,
            rot: 0,
            vrot: 0,
            age: 0,
            maxAge: 0.34,
          });
        }
        callbacks.onGiftMissed();
      }
      state.gifts.splice(i, 1);
    }
  }

  for (let i = state.confetti.length - 1; i >= 0; i--) {
    const cf = state.confetti[i];
    cf.age += safeDt;
    if (cf.age >= cf.maxAge) {
      state.confetti.splice(i, 1);
      continue;
    }
    cf.vy += 260 * safeDt;
    cf.x += cf.vx * safeDt;
    cf.y += cf.vy * safeDt;
    cf.rot += cf.vrot * safeDt;
  }

  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.age += safeDt;
    if (pop.age >= pop.maxAge) {
      state.popups.splice(i, 1);
      continue;
    }
    pop.y -= 38 * safeDt;
  }

  if (state.phase !== 'ACTIVE') return;

  state.timeRemaining = Math.max(0, state.timeRemaining - safeDt);
  if (state.timeRemaining <= 0) {
    state.phase = 'COMPLETE';
    state.aiming = false;
    if (!state.rewardSettled) {
      state.rewardSettled = true;
      const {starsEarned, goldReward} = computeCharityRewards(
        state.giftsDelivered,
        state.score,
      );
      state.lastStarsEarned = starsEarned;
      state.lastRewardGold = goldReward;
      callbacks.onRoundFinished({
        giftsDelivered: state.giftsDelivered,
        score: state.score,
        starsEarned,
        goldReward,
      });
    }
  }
}

function drawWrappedGiftBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  boxColor: string,
  ribbonColor: string,
  rot = 0,
): void {
  const half = Math.max(4, size * 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.fillStyle = boxColor;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  traceRoundRect(ctx, -half, -half, half * 2, half * 2, 3);
  ctx.fill();
  ctx.stroke();

  // Crossed holiday ribbon bands
  ctx.fillStyle = ribbonColor;
  ctx.fillRect(-half * 0.24, -half + 1, half * 0.48, half * 2 - 2);
  ctx.fillRect(-half + 1, -half * 0.24, half * 2 - 2, half * 0.48);

  // Festive ribbon bow loops on top
  ctx.fillStyle = ribbonColor;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-half * 0.34, -half - 2, half * 0.34, half * 0.2, -0.35, 0, Math.PI * 2);
  ctx.ellipse(half * 0.34, -half - 2, half * 0.34, half * 0.2, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawHolidaySleighBasket(
  ctx: CanvasRenderingContext2D,
  sl: CharitySleighTarget,
): void {
  const pop =
    sl.catchPopTimer > 0
      ? Math.sin(clamp(sl.catchPopTimer / 0.36, 0, 1) * Math.PI)
      : 0;
  const facing = sl.vx >= 0 ? 1 : -1;

  ctx.save();
  ctx.translate(sl.x, sl.y - pop * 6);
  ctx.scale(sl.scale * (1 + pop * 0.14), sl.scale * (1 - pop * 0.08));

  // Soft snow shadow underneath runners
  ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 42, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.scale(facing, 1);

  // Curved golden sleigh runners
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, 12);
  ctx.lineTo(30, 12);
  ctx.quadraticCurveTo(44, 12, 42, 0);
  ctx.stroke();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Wooden sleigh struts
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-22, 11);
  ctx.lineTo(-18, 2);
  ctx.moveTo(18, 11);
  ctx.lineTo(15, 2);
  ctx.stroke();

  // Sleigh basket interior opening
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(0, -11, 31, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main cel-shaded wooden sleigh body
  ctx.fillStyle = sl.primaryColor;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-34, -14);
  ctx.quadraticCurveTo(-32, 6, -18, 6);
  ctx.lineTo(24, 6);
  ctx.quadraticCurveTo(36, 6, 36, -10);
  ctx.quadraticCurveTo(28, -14, 16, -9);
  ctx.lineTo(-22, -9);
  ctx.quadraticCurveTo(-28, -16, -34, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Festive trim stripe along side of sleigh
  ctx.strokeStyle = sl.trimColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-24, -1);
  ctx.lineTo(24, -1);
  ctx.stroke();

  ctx.restore();

  // Point Value Tag centered on sleigh side (unflipped so digits read cleanly!)
  drawUnifiedPill(ctx, 0, -1, 56, 20, {
    variant: 'navy',
    borderColor: sl.trimColor,
    borderWidth: 1.8,
    shadowOffsetY: 1,
    label: cleanMiniText(sl.label),
    textColor: '#ffffff',
    fontSize: 12.5,
    minFontSize: 11,
  });

  ctx.restore();
}

export function renderCharityCourtyardStage(
  ctx: CanvasRenderingContext2D,
  stage: MiniGameRect,
  charity: CharityTossState,
  profile: ProfileSave,
  time: number,
): void {
  const {x, y, w, h} = stage;

  ctx.save();
  traceRoundRect(ctx, x, y, w, h, 14);
  ctx.save();
  ctx.clip();

  // 1. Cozy Winter Courtyard Twilight Sky & Snow-Dusted Ground
  const skyH = 62;
  const sky = ctx.createLinearGradient(x, y, x, y + skyH);
  sky.addColorStop(0, '#0f172a');
  sky.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, skyH);

  // Snowy courtyard stone garden wall
  ctx.fillStyle = '#334155';
  ctx.fillRect(x, y + skyH - 16, w, 18);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x, y + skyH - 18, w, 6);

  // Soft snow-covered courtyard ground gradient
  const snowGrad = ctx.createLinearGradient(x, y + skyH, x, y + h);
  snowGrad.addColorStop(0, '#dbeafe');
  snowGrad.addColorStop(0.55, '#eff6ff');
  snowGrad.addColorStop(1, '#bfdbfe');
  ctx.fillStyle = snowGrad;
  ctx.fillRect(x, y + skyH, w, h - skyH);

  // Evergreen pine garland & warm glowing fairy lights strung across upper courtyard
  ctx.save();
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 36);
  ctx.quadraticCurveTo(x + w * 0.25, y + 54, x + w * 0.5, y + 40);
  ctx.quadraticCurveTo(x + w * 0.75, y + 54, x + w - 4, y + 36);
  ctx.stroke();

  const fairyColors = ['#fef08a', '#fbbf24', '#38bdf8', '#ef4444', '#10b981'];
  for (let i = 0; i < 12; i++) {
    const u = (i + 0.5) / 12;
    const lx = x + 10 + u * (w - 20);
    const segU = (u * 2) % 1;
    const sag = 4 * segU * (1 - segU) * 12;
    const ly = y + 38 + sag;
    const twinkle = 0.65 + 0.35 * Math.sin(time * 5 + i * 1.1);
    ctx.fillStyle = fairyColors[i % fairyColors.length];
    ctx.globalAlpha = twinkle;
    ctx.beginPath();
    ctx.arc(lx, ly + 2, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Three Depth-Staged Snow Tracks for the Moving Sleigh Baskets
  const trackYs = [364, 424, 492];
  for (let i = 0; i < trackYs.length; i++) {
    const ty = trackYs[i];
    ctx.fillStyle = 'rgba(148, 163, 184, 0.26)';
    ctx.fillRect(x + 16, ty - 4, w - 32, 9);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 16, ty - 4);
    ctx.lineTo(x + w - 16, ty - 4);
    ctx.stroke();
  }

  // Soft snow flurries across courtyard
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  for (let i = 0; i < 14; i++) {
    const sx = x + ((i * 71 + time * (16 + (i % 3) * 7)) % w);
    const sy = y + ((i * 49 + time * (22 + (i % 4) * 8)) % h);
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 + (i % 2) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Render the 3 Moving Holiday Sleigh Baskets (Far -> Mid -> Near depth order!)
  for (let i = 0; i < charity.sleighs.length; i++) {
    drawHolidaySleighBasket(ctx, charity.sleighs[i]);
  }

  // 4. Subtle Dotted Golden Parabolic Aim Arc Preview while Dragging to Aim!
  if (charity.phase === 'ACTIVE' && charity.aiming) {
    const sx = 270;
    const sy = 574;
    const tx = clamp(charity.aimTargetX, 74, 466);
    const ty = clamp(charity.aimTargetY, 336, 514);
    const dist = Math.hypot(tx - sx, ty - sy);
    const peak = clamp(56 + dist * 0.24, 62, 118);

    ctx.save();
    for (let s = 1; s <= 11; s++) {
      const t = s / 12;
      const px = sx + (tx - sx) * t;
      const py = sy + (ty - sy) * t - Math.sin(t * Math.PI) * peak;
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.2, 4.4 - t * 1.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Glowing landing reticle
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 18, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Flying Wrapped Holiday Gifts in Crisp 2D Parabolic Arcs
  for (let i = 0; i < charity.gifts.length; i++) {
    const g = charity.gifts[i];
    const t = clamp(g.progress, 0, 1);
    const gx = g.startX + (g.targetX - g.startX) * t;
    const groundY = g.startY + (g.targetY - g.startY) * t;
    const loft = Math.sin(t * Math.PI) * g.arcPeakPx;
    const gy = groundY - loft;

    // Ground shadow tracking directly beneath gift
    ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
    ctx.beginPath();
    ctx.ellipse(gx, groundY + 4, Math.max(5, 12 * (1 - t * 0.28)), 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const size = Math.max(13, 22 * (1 - t * 0.25) + (loft / 118) * 5);
    drawWrappedGiftBox(
      ctx,
      gx,
      gy,
      size,
      g.boxColor,
      g.ribbonColor,
      t * g.spinSpeed,
    );
  }

  // 6. Equipped Striker at Bottom Courtyard Spot Holding Next Wrapped Holiday Gift!
  const tossSwing =
    charity.strikerTossTimer > 0
      ? Math.sin((charity.strikerTossTimer / 0.24) * Math.PI)
      : 0;
  drawDancingStickAthlete(
    ctx,
    x + w * 0.5 - 24,
    y + h - 46,
    0.94,
    profile,
    false,
    tossSwing > 0.1 ? 'TROPHY_PUMP' : 'ARM_WAVE',
    0.1,
    tossSwing * 0.35,
    time * 0.45,
  );
  const nextPal =
    GIFT_PALETTES[charity.nextGiftPaletteIdx % GIFT_PALETTES.length];
  drawWrappedGiftBox(
    ctx,
    x + w * 0.5 + 10,
    y + h - 54 - tossSwing * 14,
    20,
    nextPal.box,
    nextPal.ribbon,
    Math.sin(time * 3.5) * 0.12,
  );

  // 7. Ribbon Confetti & Floating Score Popups
  for (let i = 0; i < charity.confetti.length; i++) {
    const cf = charity.confetti[i];
    const life = clamp(1 - cf.age / cf.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = life;
    ctx.translate(cf.x, cf.y);
    ctx.rotate(cf.rot);
    ctx.fillStyle = cf.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.fillRect(-cf.size, -cf.size * 0.5, cf.size * 2, cf.size);
    ctx.strokeRect(-cf.size, -cf.size * 0.5, cf.size * 2, cf.size);
    ctx.restore();
  }

  for (let i = 0; i < charity.popups.length; i++) {
    const pop = charity.popups[i];
    const life = clamp(1 - pop.age / pop.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = life;
    drawCrispText(ctx, pop.text, pop.x, pop.y, {
      font: `800 18px ${UI_SANS_FONT}`,
      fillColor: pop.color,
      align: 'center',
      baseline: 'middle',
    });
    ctx.restore();
  }

  // 8. Top Courtyard Header Pills (`CHARITY STARS: XX` + `GIFTS DELIVERED: X`)
  drawUnifiedPill(ctx, x + 104, y + 20, 188, 26, {
    variant: 'navy',
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanMiniText(`CHARITY STARS: ${profile.charityStars}`),
    textColor: UNIFIED_UI.gold,
    fontSize: 13.5,
    minFontSize: 12,
  });

  drawUnifiedPill(ctx, x + w - 96, y + 20, 174, 26, {
    variant: 'navy',
    borderColor: '#10b981',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanMiniText(`GIFTS DELIVERED: ${charity.giftsDelivered}`),
    textColor: '#10b981',
    fontSize: 13.5,
    minFontSize: 12,
  });

  ctx.restore(); // end clip

  ctx.strokeStyle = UNIFIED_UI.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export interface CharityHitLayout {
  courtyard: MiniGameRect;
  startBtn: MiniGameRect;
  stopBtn: MiniGameRect;
  againBtn: MiniGameRect;
}

export function renderCharityTossRoom(
  ctx: CanvasRenderingContext2D,
  hit: CharityHitLayout,
  charity: CharityTossState,
  profile: ProfileSave,
  time: number,
  pressedId: string | null,
): void {
  renderCharityCourtyardStage(ctx, hit.courtyard, charity, profile, time);

  if (charity.phase === 'IDLE') {
    drawUnifiedCard(ctx, 42, 640, 456, 102, {
      variant: 'navy',
      radius: 14,
      borderColor: 'rgba(251, 191, 36, 0.75)',
      borderWidth: 2,
      shadowOffsetY: 2,
    });

    drawFittedText(
      ctx,
      cleanMiniText(
        `BEST DELIVERY: ${profile.bestCharityScore} GIFTS  •  CHARITY STARS: ${profile.charityStars}`,
      ),
      270,
      660,
      424,
      `800 14.5px ${UI_SANS_FONT}`,
      13,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'center',
        baseline: 'middle',
      },
    );

    const lines = wrapTextLines(
      ctx,
      'Tap or drag in the courtyard to toss wrapped gifts into moving sleighs for Charity Stars and free Gold!',
      424,
      `700 14px ${UI_SANS_FONT}`,
    );
    for (let i = 0; i < Math.min(2, lines.length); i++) {
      drawFittedText(
        ctx,
        lines[i],
        270,
        690 + i * 22,
        424,
        `700 14px ${UI_SANS_FONT}`,
        13,
        {
          fillColor: UNIFIED_UI.crispBodyWhite,
          align: 'center',
          baseline: 'middle',
        },
      );
    }

    const startBtn = hit.startBtn;
    const py = pressedId === 'charity_start' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      startBtn.x + startBtn.w * 0.5,
      startBtn.y + startBtn.h * 0.5 + py,
      startBtn.w,
      startBtn.h,
      {
        variant: 'emerald',
        borderColor: '#0f172a',
        borderWidth: 2,
        shadowOffsetY: pressedId === 'charity_start' ? 1 : 4,
        label: cleanMiniText('START TOSS (FREE)'),
        textColor: '#ffffff',
        fontSize: 19,
        minFontSize: 15,
      },
    );

    drawFittedText(
      ctx,
      cleanMiniText('RED 100 PTS  •  EMERALD 150 PTS  •  GOLD 250 PTS'),
      270,
      834,
      432,
      `700 14px ${UI_SANS_FONT}`,
      13,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'center',
        baseline: 'middle',
      },
    );
    return;
  }

  if (charity.phase === 'ACTIVE') {
    const lowTime = charity.timeRemaining <= 5;
    const pills = [
      {
        x: 42,
        w: 144,
        label: cleanMiniText(`TIME ${charity.timeRemaining.toFixed(1)}S`),
        color: lowTime ? '#ef4444' : '#ffffff',
        border: lowTime ? '#ef4444' : UNIFIED_UI.gold,
      },
      {
        x: 198,
        w: 144,
        label: cleanMiniText(`GIFTS ${charity.giftsDelivered}`),
        color: '#10b981',
        border: '#10b981',
      },
      {
        x: 354,
        w: 144,
        label: cleanMiniText(`SCORE ${charity.score}`),
        color: UNIFIED_UI.gold,
        border: UNIFIED_UI.gold,
      },
    ];
    for (let i = 0; i < pills.length; i++) {
      const pl = pills[i];
      drawUnifiedPill(ctx, pl.x + pl.w * 0.5, 670, pl.w, 46, {
        variant: 'navy',
        borderColor: pl.border,
        borderWidth: 2,
        shadowOffsetY: 3,
        label: pl.label,
        textColor: pl.color,
        fontSize: 15,
        minFontSize: 13.5,
      });
    }

    // 25-Second Progress Bar (y: 710..726)
    const frac = clamp(charity.timeRemaining / charity.durationSec, 0, 1);
    ctx.save();
    ctx.fillStyle = '#0b1220';
    ctx.strokeStyle = UNIFIED_UI.gold;
    ctx.lineWidth = 2;
    traceRoundRect(ctx, 42, 710, 456, 16, 8);
    ctx.fill();
    ctx.stroke();
    const fillW = Math.max(0, Math.round(452 * frac));
    if (fillW > 2) {
      ctx.fillStyle = lowTime ? '#ef4444' : '#10b981';
      traceRoundRect(ctx, 44, 712, fillW, 12, 6);
      ctx.fill();
    }
    ctx.restore();

    drawFittedText(
      ctx,
      cleanMiniText('TAP OR DRAG ABOVE A SLEIGH, OR PRESS 1, 2, 3'),
      270,
      758,
      440,
      `700 14.5px ${UI_SANS_FONT}`,
      13.5,
      {
        fillColor: UNIFIED_UI.crispBodyWhite,
        align: 'center',
        baseline: 'middle',
      },
    );

    const stopBtn = hit.stopBtn;
    const sy = pressedId === 'charity_stop' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      stopBtn.x + stopBtn.w * 0.5,
      stopBtn.y + stopBtn.h * 0.5 + sy,
      stopBtn.w,
      stopBtn.h,
      {
        variant: 'navy',
        borderColor: UNIFIED_UI.gold,
        borderWidth: 2,
        shadowOffsetY: pressedId === 'charity_stop' ? 1 : 3,
        label: cleanMiniText('STOP TOSS'),
        textColor: '#ffffff',
        fontSize: 16,
        minFontSize: 14,
      },
    );
    return;
  }

  // COMPLETE phase summary card (y: 640..784) + TOSS AGAIN CTA (y: 796..852)
  drawUnifiedCard(ctx, 42, 640, 456, 144, {
    variant: 'navy',
    radius: 16,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 3,
  });

  drawFittedText(
    ctx,
    cleanMiniText(
      charity.lastIsNewBest ? 'TOSS COMPLETE • NEW RECORD!' : 'TOSS COMPLETE!',
    ),
    270,
    664,
    430,
    `800 19px ${UI_SANS_FONT}`,
    15,
    {
      fillColor: UNIFIED_UI.gold,
      align: 'center',
      baseline: 'middle',
    },
  );

  drawFittedText(
    ctx,
    cleanMiniText(
      `GIFTS DELIVERED: ${charity.giftsDelivered}  •  SCORE: ${charity.score}`,
    ),
    270,
    696,
    430,
    `700 14.5px ${UI_SANS_FONT}`,
    13.5,
    {
      fillColor: UNIFIED_UI.crispBodyWhite,
      align: 'center',
      baseline: 'middle',
    },
  );

  const starText =
    charity.lastStarsEarned > 0
      ? `+${charity.lastStarsEarned} CHARITY ${charity.lastStarsEarned === 1 ? 'STAR' : 'STARS'}!`
      : `CHARITY STARS: ${profile.charityStars}`;
  drawUnifiedPill(ctx, 154, 744, 204, 42, {
    variant: charity.lastStarsEarned > 0 ? 'emerald' : 'navy',
    borderColor: charity.lastStarsEarned > 0 ? '#0f172a' : UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanMiniText(starText),
    textColor: charity.lastStarsEarned > 0 ? '#ffffff' : UNIFIED_UI.gold,
    fontSize: 14.5,
    minFontSize: 13,
  });

  drawUnifiedPill(ctx, 382, 744, 204, 42, {
    variant: 'gold',
    borderColor: '#0f172a',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanMiniText(`+${charity.lastRewardGold} GOLD EARNED`),
    textColor: '#0f172a',
    fontSize: 15,
    minFontSize: 13.5,
  });

  const againBtn = hit.againBtn;
  const ay = pressedId === 'charity_again' ? 2 : 0;
  drawUnifiedPill(
    ctx,
    againBtn.x + againBtn.w * 0.5,
    againBtn.y + againBtn.h * 0.5 + ay,
    againBtn.w,
    againBtn.h,
    {
      variant: 'emerald',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: pressedId === 'charity_again' ? 1 : 4,
      label: cleanMiniText('TOSS AGAIN'),
      textColor: '#ffffff',
      fontSize: 19,
      minFontSize: 15,
    },
  );
}
