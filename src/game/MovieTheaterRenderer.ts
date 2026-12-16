// ============================================================================
// SESSION 15A: PROGRESSION-LOCKED `MOVIE THEATER` RENDERER (`STATE_MOVIE_THEATER`)
// Strict 9:16 (540x960) Portrait Browser View + Live 2D Animated Cinema Player
// - Respects top 76px YouTube native header safe zone (y: 0..76 clear)
// - Unified Deep Alpine Navy rgba(15, 23, 42, 0.96) + 2px Warm Gold #fbbf24
// - 14px+ Bold UI_SANS_FONT + drawFittedText() Zero-Truncation Guard
// - 4 Category Tabs: PROLOGUE, SEASONS, CUP FINALE, ENDINGS
// - Animated Marquee Poster w/ Authentic Parallax Stadiums & Padlock Overlay
// - Cinema Player w/ CinemaCameraDirector + Word-Synced Bouncing Karaoke +
//   >= 48px PAUSE / RESUME and SKIP transport buttons!
// ============================================================================
import {getCosmeticById, resolveLoadoutSpecs, STARTER_EQUIPPED} from '../../LockerRoomStore';
import {drawSidelineMascot, getMascotSpec} from '../../MascotAndSkillsData';
import type {ProfileSave} from '../../SaveVault';
import {renderStadiumScenery} from '../../StadiumSceneryRenderer';
import {
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_BANNER_FONT,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';
import {
  CinemaCameraDirector,
  cleanCinemaText,
  completeKaraokeImmediately,
  createKaraokeSubtitleState,
  KaraokeSubtitleState,
  renderBouncingKaraokeSubtitleBox,
  stepKaraokeSubtitleState,
} from './CinemaCameraDirector';
import {
  countUnlockedReelsAndEndings,
  getTheaterReelUnlockLaunch,
  getTheaterReelsByCategory,
  MovieTheaterReelSpec,
  THEATER_CATEGORIES,
  TheaterActorAction,
  TheaterCategoryId,
  TOTAL_GRAND_ENDINGS,
  TOTAL_STORY_REELS,
} from './MovieTheaterData';
import {createFallbackParallaxState} from './StadiumParallaxEngine';

export interface TheaterRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TheaterBrowserHitLayout {
  panel: TheaterRect;
  tabBtns: ReadonlyArray<{id: TheaterCategoryId; rect: TheaterRect}>;
  posterBox: TheaterRect;
  prevArrow: TheaterRect;
  nextArrow: TheaterRect;
  watchCta: TheaterRect;
  doneButton: TheaterRect;
}

export interface TheaterPlayerHitLayout {
  subtitleBox: TheaterRect;
  pauseButton: TheaterRect;
  skipButton: TheaterRect;
}

export interface TheaterPlayerSession {
  reel: MovieTheaterReelSpec;
  beatIndex: number;
  beatTimer: number;
  paused: boolean;
  finished: boolean;
  time: number;
  director: CinemaCameraDirector;
  karaoke: KaraokeSubtitleState;
  autoAdvanceDelay: number;
}

export interface TheaterRenderInput {
  mode: 'BROWSER' | 'PLAYING';
  category: TheaterCategoryId;
  reelIndex: number;
  profile: ProfileSave;
  time: number;
  pressedControl: string | null;
  lockedShakeTimer: number;
  dragOffsetX?: number;
  player: TheaterPlayerSession | null;
}

export function getTheaterBrowserHitLayout(): TheaterBrowserHitLayout {
  const tabW = 112;
  const tabGap = 6;
  const tabStartX = 36;
  const tabY = 148;
  const tabH = 38;
  const tabBtns = THEATER_CATEGORIES.map((cat, idx) => ({
    id: cat.id,
    rect: {
      x: tabStartX + idx * (tabW + tabGap),
      y: tabY,
      w: tabW,
      h: tabH,
    },
  }));

  return {
    panel: {x: 20, y: 138, w: 500, h: 734},
    tabBtns,
    posterBox: {x: 184, y: 230, w: 172, h: 306},
    prevArrow: {x: 64, y: 357, w: 52, h: 52},
    nextArrow: {x: 424, y: 357, w: 52, h: 52},
    watchCta: {x: 80, y: 744, w: 380, h: 52},
    doneButton: {x: 150, y: 884, w: 240, h: 54},
  };
}

export function getTheaterPlayerHitLayout(): TheaterPlayerHitLayout {
  return {
    subtitleBox: {x: 24, y: 676, w: 492, h: 162},
    pauseButton: {x: 34, y: 878, w: 224, h: 52},
    skipButton: {x: 282, y: 878, w: 224, h: 52},
  };
}

export function hitTestTheaterRect(
  lx: number,
  ly: number,
  rect: TheaterRect,
  pad = 0,
): boolean {
  return (
    lx >= rect.x - pad &&
    lx <= rect.x + rect.w + pad &&
    ly >= rect.y - pad &&
    ly <= rect.y + rect.h + pad
  );
}

// ============================================================================
// CINEMA PLAYER SESSION STATE MACHINE
// ============================================================================

export function createTheaterPlayerSession(
  reel: MovieTheaterReelSpec,
): TheaterPlayerSession {
  const director = new CinemaCameraDirector();
  const firstBeat = reel.beats[0];
  director.reset(true);
  director.setShot(
    {
      panX: firstBeat.camera.panX ?? 0,
      panY: firstBeat.camera.panY ?? 0,
      zoom: firstBeat.camera.zoom ?? 1.12,
      timeScale: firstBeat.camera.timeScale ?? 1.0,
      vignetteStrength: firstBeat.camera.vignetteStrength ?? 0.45,
      focalX: firstBeat.camera.focalX ?? 270,
      focalY: firstBeat.camera.focalY ?? 420,
      letterbox: true,
    },
    false,
  );
  if (firstBeat.triggerFireworks) {
    director.triggerImpactShake(0.24, 5.5);
  }
  return {
    reel,
    beatIndex: 0,
    beatTimer: 0,
    paused: false,
    finished: false,
    time: 0,
    director,
    karaoke: createKaraokeSubtitleState(
      firstBeat.subtitle,
      firstBeat.voiceType,
      firstBeat.durationSec,
    ),
    autoAdvanceDelay: 0,
  };
}

export function applyTheaterBeat(
  session: TheaterPlayerSession,
  nextBeatIdx: number,
  callbacks?: {onTriggerChime?: () => void},
): void {
  const beat = session.reel.beats[nextBeatIdx];
  if (!beat) {
    session.finished = true;
    return;
  }
  session.beatIndex = nextBeatIdx;
  session.beatTimer = 0;
  session.autoAdvanceDelay = 0;
  session.karaoke = createKaraokeSubtitleState(
    beat.subtitle,
    beat.voiceType,
    beat.durationSec,
  );
  session.director.setShot(
    {
      panX: beat.camera.panX ?? 0,
      panY: beat.camera.panY ?? 0,
      zoom: beat.camera.zoom ?? 1.14,
      timeScale: beat.camera.timeScale ?? 1.0,
      vignetteStrength: beat.camera.vignetteStrength ?? 0.48,
      focalX: beat.camera.focalX ?? 270,
      focalY: beat.camera.focalY ?? 420,
      letterbox: true,
    },
    false,
  );
  if (beat.triggerFireworks) {
    session.director.triggerImpactShake(0.26, 6.2);
  }
  if (beat.triggerChime) {
    callbacks?.onTriggerChime?.();
  }
}

export function advanceTheaterPlayerBeat(
  session: TheaterPlayerSession,
  callbacks?: {onTriggerChime?: () => void},
): boolean {
  if (session.finished) return true;
  if (!session.karaoke.completed) {
    completeKaraokeImmediately(session.karaoke);
    return false;
  }
  if (session.beatIndex + 1 < session.reel.beats.length) {
    applyTheaterBeat(session, session.beatIndex + 1, callbacks);
    return false;
  }
  session.finished = true;
  return true;
}

export function stepTheaterPlayerSession(
  session: TheaterPlayerSession,
  rawDt: number,
  callbacks?: {onTriggerChime?: () => void},
): void {
  if (session.paused || session.finished) return;
  const dt = Math.max(0, Math.min(0.05, rawDt));
  session.director.update(dt);
  const simDt = dt * session.director.getTimeScale();
  session.time += simDt;
  session.beatTimer += simDt;

  stepKaraokeSubtitleState(session.karaoke, simDt, true);

  if (session.karaoke.completed) {
    session.autoAdvanceDelay += simDt;
    if (session.autoAdvanceDelay >= 1.15) {
      if (session.beatIndex + 1 < session.reel.beats.length) {
        applyTheaterBeat(session, session.beatIndex + 1, callbacks);
      } else {
        session.finished = true;
      }
    }
  }
}

// ============================================================================
// SHARED PROCEDURAL DRAWING HELPERS (ZERO NEGATIVE RADII, SAFE SAVE/RESTORE)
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

function resolveStadiumVisualForId(stadiumId: string) {
  const item = getCosmeticById(stadiumId);
  if (item?.stadium) return item.stadium;
  return resolveLoadoutSpecs(STARTER_EQUIPPED).stadium;
}

function resolveGoalieColorsForId(goalieSkinId: string) {
  const item = getCosmeticById(goalieSkinId);
  if (item?.goalie) return item.goalie;
  return resolveLoadoutSpecs(STARTER_EQUIPPED).goalie;
}

function drawCinemaStickActor(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    scale: number;
    jerseyPrimary: string;
    jerseyAccent: string;
    scarfColor: string;
    hatPrimary?: string;
    action: TheaterActorAction;
    time: number;
    facingDir?: -1 | 1;
    isCoach?: boolean;
    isKeeper?: boolean;
  },
): void {
  const {
    x,
    y,
    scale,
    jerseyPrimary,
    jerseyAccent,
    scarfColor,
    action,
    time,
    facingDir = 1,
    isCoach = false,
    isKeeper = false,
  } = opts;
  const bounce =
    action === 'celebrate' || action === 'trophy_lift'
      ? Math.abs(Math.sin(time * 6.5)) * 14
      : action === 'high_five'
        ? Math.abs(Math.sin(time * 5.2)) * 9
        : Math.sin(time * 3.2) * 2;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    18 * scale,
    Math.max(4, 22 * scale),
    Math.max(2, 6.5 * scale),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  ctx.translate(0, -bounce * scale);
  ctx.scale(scale * facingDir, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  const kickRaise =
    action === 'curve_kick'
      ? Math.sin(time * 7.5) * 10
      : action === 'juggle'
        ? Math.max(0, Math.sin(time * 6.2)) * 10
        : 0;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-10, 18);
  ctx.moveTo(0, -4);
  ctx.lineTo(12 + kickRaise * 0.45, 18 - kickRaise);
  ctx.stroke();

  // Slim athletic torso (or Coach Frost navy coat!)
  if (isCoach) {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-10, -34);
    ctx.lineTo(10, -34);
    ctx.lineTo(15, 2);
    ctx.lineTo(-15, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-3, -32, 6, 16);
  } else {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -4);
    ctx.stroke();
    ctx.strokeStyle = jerseyPrimary;
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.lineTo(0, -4);
    ctx.stroke();
    ctx.strokeStyle = jerseyAccent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(4, -22);
    ctx.stroke();
  }

  // Arms
  const wave = Math.sin(time * 7.2) * 9;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (action === 'celebrate' || action === 'trophy_lift') {
    ctx.moveTo(0, -30);
    ctx.lineTo(-16, -46);
    ctx.moveTo(0, -30);
    ctx.lineTo(16, -46);
  } else if (action === 'wave' || action === 'high_five') {
    ctx.moveTo(0, -30);
    ctx.lineTo(-14, -18);
    ctx.moveTo(0, -30);
    ctx.lineTo(16, -44 + wave * 0.5);
  } else {
    ctx.moveTo(0, -30);
    ctx.lineTo(-15, -16);
    ctx.moveTo(0, -30);
    ctx.lineTo(16, -20);
  }
  ctx.stroke();

  // Keeper gloves
  if (isKeeper) {
    drawSafeCircle(ctx, -16, action === 'celebrate' ? -46 : -16, 6.5, '#fbbf24', '#0f172a', 2);
    drawSafeCircle(ctx, 16, action === 'celebrate' ? -46 : -20, 6.5, '#fbbf24', '#0f172a', 2);
  }

  // Flowing scarf ribbon
  const flutter = Math.sin(time * 8 + x * 0.05) * 4;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.quadraticCurveTo(-18, -32 + flutter, -26, -24 + flutter);
  ctx.stroke();
  ctx.strokeStyle = scarfColor;
  ctx.lineWidth = 3.8;
  ctx.stroke();

  // Expressive white head
  drawSafeCircle(ctx, 0, -46, 11.5, '#ffffff', '#0f172a', 2.6);
  drawSafeCircle(ctx, 4, -47, 1.8, '#0f172a');
  drawSafeCircle(ctx, 8, -47, 1.8, '#0f172a');

  // Hat / Fedora / Crown accent
  if (isCoach) {
    // Coach Frost navy & gold brimmed fedora
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -54, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-9, -65, 18, 11);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-9, -57, 18, 3);
  } else if (opts.hatPrimary) {
    ctx.fillStyle = opts.hatPrimary;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -52, 11, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Golden Trophy hoisted overhead on trophy_lift!
  if (action === 'trophy_lift') {
    ctx.save();
    ctx.translate(0, -68);
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-11, -12);
    ctx.lineTo(11, -12);
    ctx.quadraticCurveTo(10, 4, 0, 7);
    ctx.quadraticCurveTo(-10, 4, -11, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-3.5, 6, 7, 7);
    ctx.strokeRect(-3.5, 6, 7, 7);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-9, 12, 18, 5);
    ctx.strokeRect(-9, 12, 18, 5);
    ctx.restore();
  }

  ctx.restore();
}

function drawCinemaStageScene(
  ctx: CanvasRenderingContext2D,
  opts: {
    box: TheaterRect;
    reel: MovieTheaterReelSpec;
    profile: ProfileSave;
    time: number;
    strikerAction: TheaterActorAction;
    wingmanAction: TheaterActorAction;
    showKeeper: boolean;
    showCoach: boolean;
    showDragon: boolean;
    triggerFireworks: boolean;
    panHint?: number;
  },
): void {
  const {box, reel, profile, time} = opts;
  const stadiumSpec = resolveStadiumVisualForId(reel.stadiumId);
  const goalieSpec = resolveGoalieColorsForId(reel.goalieSkinId);
  const loadout = resolveLoadoutSpecs({
    ...STARTER_EQUIPPED,
    ...profile.equipped,
  });
  const mascotId = getMascotSpec(profile.equipped.mascot).id;

  ctx.save();
  ctx.translate(box.x, box.y);
  // Uniform aspect-preserving scale so circles, stick-athletes, mascots, and goals
  // NEVER squash in the wide 464x238 marquee poster or stretch in the 540x860 cinema player!
  const uniformScale = box.w / 540;
  const localW = 540;
  const localH = Math.max(220, box.h / Math.max(0.01, uniformScale));
  const isPoster = localH < 440;
  ctx.scale(uniformScale, uniformScale);

  // 1. Authentic 5-Plane Real-World Parallax Stadium Backdrop (`StadiumParallaxEngine`)
  const swayCam = Math.sin(time * 0.45) * 0.75 + (opts.panHint ?? 0) * 0.02;
  const pitchTopY = isPoster ? localH * 0.52 : localH * 0.46;
  renderStadiumScenery(ctx, {
    stadium: stadiumSpec,
    stadiumId: reel.stadiumId,
    viewW: localW,
    viewH: localH,
    pitchTopY,
    camX: swayCam,
    time,
    parallax: createFallbackParallaxState(swayCam),
    clockMinutesToMidnight: reel.id === 'P05' || reel.id === 'GRAND_04' ? 0 : undefined,
  });

  // 2. Snowy Winter Pitch Turf & Perspective Penalty Box
  const stripeCount = 6;
  const turfH = localH - pitchTopY;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? stadiumSpec.pitchLight : stadiumSpec.pitchDark;
    ctx.fillRect(
      0,
      pitchTopY + (turfH * i) / stripeCount,
      localW,
      turfH / stripeCount + 2,
    );
  }
  const goalLineY = pitchTopY + (isPoster ? 16 : 28);
  const boxBotY = pitchTopY + Math.min(turfH * 0.74, isPoster ? 92 : 210);
  ctx.strokeStyle = stadiumSpec.pitchLineColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, goalLineY);
  ctx.lineTo(localW, goalLineY);
  ctx.moveTo(118, goalLineY);
  ctx.lineTo(68, boxBotY);
  ctx.lineTo(472, boxBotY);
  ctx.lineTo(422, goalLineY);
  ctx.stroke();

  // 3. Cel-Shaded Holiday Goal Frame (proportioned cleanly to pitch horizon)
  const gw = isPoster ? 204 : 252;
  const gh = isPoster ? 72 : 108;
  const gx = (localW - gw) * 0.5;
  const gy = goalLineY - gh + 6;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let c = 1; c < 10; c++) {
    ctx.moveTo(gx + (gw * c) / 10, gy);
    ctx.lineTo(gx + (gw * c) / 10, gy + gh);
  }
  for (let r = 1; r < 5; r++) {
    ctx.moveTo(gx, gy + (gh * r) / 5);
    ctx.lineTo(gx + gw, gy + (gh * r) / 5);
  }
  ctx.stroke();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(gx, gy + gh);
  ctx.lineTo(gx, gy);
  ctx.lineTo(gx + gw, gy);
  ctx.lineTo(gx + gw, gy + gh);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.4;
  ctx.stroke();

  const actorY = isPoster ? localH - 42 : Math.min(localH - 245, pitchTopY + 190);
  const actorScale = isPoster ? 0.96 : 1.32;

  // 4. Optional Rival Boss Keeper in Goal
  if (opts.showKeeper) {
    drawCinemaStickActor(ctx, {
      x: 270 + Math.sin(time * 2.1) * 32,
      y: goalLineY - 2,
      scale: isPoster ? 0.72 : 1.0,
      jerseyPrimary: goalieSpec.torsoPrimary,
      jerseyAccent: goalieSpec.torsoTrim,
      scarfColor: goalieSpec.scarfPrimary,
      hatPrimary: goalieSpec.hatPrimary,
      action: opts.strikerAction === 'celebrate' ? 'wave' : 'juggle',
      time,
      isKeeper: true,
    });
  }

  // 5. Optional Coach Frost / League Scout beside touchline
  if (opts.showCoach) {
    drawCinemaStickActor(ctx, {
      x: 432,
      y: actorY - 18,
      scale: actorScale * 0.88,
      jerseyPrimary: '#0f172a',
      jerseyAccent: '#fbbf24',
      scarfColor: '#38bdf8',
      action: 'wave',
      time,
      facingDir: -1,
      isCoach: true,
    });
  }

  // 6. Equipped Sideline Mascot cheering on the left touchline!
  drawSidelineMascot(
    ctx,
    mascotId,
    86,
    actorY - 4,
    isPoster ? 0.85 : 1.15,
    time,
    1.4,
  );

  // 7. Player's Equipped Striker + Matching Wingman Teammate!
  drawCinemaStickActor(ctx, {
    x: 214,
    y: actorY,
    scale: actorScale,
    jerseyPrimary: loadout.jersey.primary,
    jerseyAccent: loadout.jersey.secondary,
    scarfColor: loadout.jersey.scarf,
    hatPrimary: loadout.hat.primary,
    action: opts.strikerAction,
    time,
    facingDir: 1,
  });

  drawCinemaStickActor(ctx, {
    x: 326,
    y: actorY - 6,
    scale: actorScale * 0.95,
    jerseyPrimary: loadout.jersey.primary,
    jerseyAccent: loadout.jersey.secondary,
    scarfColor: loadout.jersey.scarfAccent,
    action: opts.wingmanAction,
    time: time + 0.4,
    facingDir: -1,
  });

  // Animated Snowball curving / juggling near Striker
  const ballArc = Math.abs(Math.sin(time * 4.2));
  const bx =
    opts.strikerAction === 'curve_kick'
      ? 248 + ((time * 120) % 140) * 0.45
      : 256;
  const by =
    opts.strikerAction === 'curve_kick'
      ? actorY + 4 - ((time * 130) % (isPoster ? 115 : 195))
      : actorY + 6 - ballArc * (isPoster ? 32 : 52);
  drawSafeCircle(ctx, bx, by, isPoster ? 8.5 : 11, '#ffffff', '#0f172a', 2.4);
  drawSafeCircle(ctx, bx + 2, by + 1, isPoster ? 3.5 : 4.5, loadout.ball.accent);

  // 8. Golden Dragon soaring overhead on Season 20 / Eternal Timekeeper Grand Ending!
  if (opts.showDragon || reel.sceneEffect === 'golden_dragon_citadel') {
    const dx = 270 + Math.sin(time * 1.4) * 140;
    const dy = (isPoster ? 62 : 165) + Math.cos(time * 2.2) * 14;
    const flap = Math.sin(time * 9) * 10;
    ctx.save();
    ctx.translate(dx, dy);
    if (isPoster) ctx.scale(0.84, 0.84);
    // Emerald dragon wings
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-24, -22 + flap, -42, -6 + flap);
    ctx.quadraticCurveTo(-22, 8, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(24, -22 - flap, 42, -6 - flap);
    ctx.quadraticCurveTo(22, 8, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Golden body & head
    drawSafeCircle(ctx, 0, 4, 14, '#fbbf24', '#0f172a', 2.4);
    drawSafeCircle(ctx, 0, -10, 10, '#fbbf24', '#0f172a', 2.4);
    drawSafeCircle(ctx, -3, -11, 1.8, '#0f172a');
    drawSafeCircle(ctx, 3, -11, 1.8, '#0f172a');
    // Trailing golden starlight sparkles
    for (let s = 1; s <= 4; s++) {
      drawSafeCircle(
        ctx,
        -Math.cos(time * 1.4) * s * 16,
        10 + s * 4,
        Math.max(1.5, 4.5 - s * 0.7),
        '#fef08a',
      );
    }
    ctx.restore();
  }

  // 9. Celebratory Fireworks / Confetti / Snowflakes / Aurora Shimmer
  if (
    opts.triggerFireworks ||
    reel.sceneEffect === 'midnight_fireworks' ||
    reel.sceneEffect === 'trophy_confetti' ||
    reel.sceneEffect === 'toymaker_parade' ||
    reel.sceneEffect === 'golden_dragon_citadel'
  ) {
    const fwColors = ['#fbbf24', '#ef4444', '#38bdf8', '#10b981', '#fef08a'];
    for (let f = 0; f < 3; f++) {
      const cycle = (time * 0.75 + f * 0.34) % 1;
      const fx = 110 + f * 160;
      const fy = (isPoster ? 56 : 168) + (f % 2) * (isPoster ? 20 : 42);
      const rad = 10 + cycle * (isPoster ? 34 : 52);
      const alpha = Math.max(0, 1 - cycle);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fwColors[f % fwColors.length];
      ctx.lineWidth = 2.6;
      for (let ray = 0; ray < 10; ray++) {
        const ang = (ray / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(fx + Math.cos(ang) * rad * 0.45, fy + Math.sin(ang) * rad * 0.45);
        ctx.lineTo(fx + Math.cos(ang) * rad, fy + Math.sin(ang) * rad);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Floating holiday confetti pieces
    for (let c = 0; c < 18; c++) {
      const cx = (c * 37 + Math.sin(time * 2 + c) * 24 + localW) % localW;
      const cy = ((time * (48 + (c % 4) * 14) + c * 52) % Math.max(120, localH - 40)) + 20;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 4 + c);
      ctx.fillStyle = fwColors[c % fwColors.length];
      ctx.fillRect(-4, -2.5, 8, 5);
      ctx.restore();
    }
  } else {
    // Gentle falling winter snowflakes
    for (let s = 0; s < 22; s++) {
      const fx = (s * 43 + time * (16 + (s % 3) * 8)) % localW;
      const fy = (s * 61 + time * (32 + (s % 4) * 12)) % localH;
      drawSafeCircle(ctx, fx, fy, 1.8 + (s % 3) * 0.8, 'rgba(255, 255, 255, 0.82)');
    }
  }

  ctx.restore();
}

function drawWrappedSynopsis(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  cx: number,
  centerY: number,
  maxWidth: number,
): void {
  const clean = cleanCinemaText(rawText);
  const baseFont = `700 14.5px ${UI_SANS_FONT}`;
  ctx.save();
  ctx.font = baseFont;
  const words = clean.split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const cand = current ? `${current} ${w}` : w;
    if (ctx.measureText(cand).width <= maxWidth || !current) {
      current = cand;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  while (lines.length > 2) {
    const tail = lines.pop()!;
    lines[lines.length - 1] = `${lines[lines.length - 1]} ${tail}`;
  }
  const lineH = 22;
  const startY = centerY - ((lines.length - 1) * lineH) * 0.5;
  lines.forEach((line, idx) => {
    drawFittedText(
      ctx,
      line,
      cx,
      startY + idx * lineH,
      maxWidth,
      baseFont,
      13.5,
      {
        fillColor: UNIFIED_UI.crispBodyWhite,
        align: 'center',
        baseline: 'middle',
      },
    );
  });
  ctx.restore();
}

// ============================================================================
// BROWSER VIEW RENDERER (540x960 PORTRAIT — TOP 76PX SAFE ZONE CLEAR!)
// ============================================================================

export function renderMovieTheaterBrowser(
  ctx: CanvasRenderingContext2D,
  input: TheaterRenderInput,
): TheaterBrowserHitLayout {
  const layout = getTheaterBrowserHitLayout();
  const categoryReels = getTheaterReelsByCategory(input.category);
  const safeCount = Math.max(1, categoryReels.length);
  const safeIdx = ((input.reelIndex % safeCount) + safeCount) % safeCount;
  const reel = categoryReels[safeIdx];
  const unlockedSet = new Set(input.profile.unlockedReels ?? []);
  const watchedSet = new Set(input.profile.watchedReels ?? []);
  const isUnlocked = unlockedSet.has(reel.id);
  const isWatched = watchedSet.has(reel.id);
  const counts = countUnlockedReelsAndEndings(input.profile.unlockedReels ?? []);

  ctx.save();
  ctx.clearRect(0, 0, 540, 960);

  // Subtle dark alpine backdrop veil keeping top 76px YouTube safe zone completely clear
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 960);
  bgGrad.addColorStop(0, 'rgba(9, 13, 22, 0.65)');
  bgGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.82)');
  bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0.74)');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 540, 960);

  // 1. TOP CRIMSON HEADER CREST (`y: 84`, strictly below 76px safe zone!)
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
    cleanCinemaText('MOVIE THEATER'),
    270,
    109,
    350,
    `900 28px ${UI_BANNER_FONT}`,
    22,
    {fillColor: '#ffffff', align: 'center', baseline: 'middle'},
  );

  // 2. MAIN UNIFIED DEEP ALPINE NAVY + 2PX WARM GOLD PANEL (`x: 20, y: 142, w: 500, h: 726`)
  const dragX = Math.max(-24, Math.min(24, input.dragOffsetX ?? 0));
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

  // 3. 4 CATEGORY FILTER TABS (`PROLOGUE`, `SEASONS`, `CUP FINALE`, `ENDINGS`)
  for (const tab of layout.tabBtns) {
    const active = tab.id === input.category;
    const isEndingsTab = tab.id === 'endings';
    const dy = input.pressedControl === `tab_${tab.id}` ? 2 : 0;
    drawUnifiedCard(
      ctx,
      tab.rect.x,
      tab.rect.y + dy,
      tab.rect.w,
      tab.rect.h,
      {
        variant: active ? (isEndingsTab ? 'crimson' : 'emerald') : 'navy',
        radius: 12,
        borderColor: active
          ? isEndingsTab
            ? UNIFIED_UI.gold
            : '#0f172a'
          : 'rgba(251, 191, 36, 0.72)',
        borderWidth: 2,
        shadowOffsetY: dy > 0 ? 1 : 2.5,
      },
    );
    const labelText =
      THEATER_CATEGORIES.find((c) => c.id === tab.id)?.label ?? tab.id;
    drawFittedText(
      ctx,
      labelText,
      tab.rect.x + tab.rect.w * 0.5,
      tab.rect.y + dy + tab.rect.h * 0.5 + 0.5,
      tab.rect.w - 12,
      `800 14px ${UI_SANS_FONT}`,
      12.5,
      {
        fillColor: active ? '#ffffff' : UNIFIED_UI.gold,
        align: 'center',
        baseline: 'middle',
      },
    );
  }

  // 4. HOTFIX 16D-2: 3-STEP PROGRESSION PIPELINE TRACKER (`y: 192..220`)
  const activeStep =
    input.category === 'prologue'
      ? 1
      : input.category === 'cup_finale'
        ? 3
        : 2;
  const pipelineSteps = [
    {step: 1, label: cleanCinemaText('STEP 1: PROLOGUE (5)'), x: 112, w: 150},
    {step: 2, label: cleanCinemaText('STEP 2: SEASONS 1 TO 20 (20)'), x: 276, w: 162},
    {step: 3, label: cleanCinemaText('STEP 3: 2027 CUP FINALE (1)'), x: 434, w: 144},
  ];
  for (const ps of pipelineSteps) {
    const isStepActive = ps.step === activeStep;
    drawUnifiedPill(ctx, ps.x, 206, ps.w, 24, {
      variant: isStepActive ? 'gold' : 'navy',
      borderColor: isStepActive ? '#0f172a' : 'rgba(251, 191, 36, 0.55)',
      borderWidth: isStepActive ? 1.8 : 1.4,
      shadowOffsetY: 1.5,
      label: ps.label,
      textColor: isStepActive ? '#0f172a' : '#cbd5e1',
      fontSize: 11.5,
      minFontSize: 10.5,
      font: `800 11.5px ${UI_SANS_FONT}`,
    });
  }

  // 5. AUTHENTIC 9:16 PORTRAIT CINEMA POSTER STAGE (`x: 184, y: 230, w: 172, h: 306`)
  const pBox = layout.posterBox;
  ctx.save();
  ctx.translate(dragX * 0.45, 0);

  // Poster outer shadow & clip
  traceRoundRect(ctx, pBox.x, pBox.y + 4, pBox.w, pBox.h, 16);
  ctx.fillStyle = '#020617';
  ctx.fill();

  ctx.save();
  traceRoundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, 16);
  ctx.clip();

  // Render authentic real-world parallax stadium + animated cast inside 9:16 portrait frame!
  drawCinemaStageScene(ctx, {
    box: pBox,
    reel,
    profile: input.profile,
    time: input.time,
    strikerAction: reel.isGrandEnding ? 'trophy_lift' : 'celebrate',
    wingmanAction: 'wave',
    showKeeper: !reel.isGrandEnding,
    showCoach: reel.isGrandEnding || reel.id === 'P01' || reel.id === 'P05',
    showDragon: reel.id === 'GRAND_04' || reel.id === 'S20',
    triggerFireworks: reel.isGrandEnding || reel.id === 'CUP_2027' || reel.id === 'P05',
  });

  // Cinema filmstrip sprocket bars top & bottom of 9:16 poster
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(pBox.x, pBox.y, pBox.w, 16);
  ctx.fillRect(pBox.x, pBox.y + pBox.h - 16, pBox.w, 16);
  ctx.fillStyle = reel.isGrandEnding ? '#fbbf24' : 'rgba(248, 250, 252, 0.72)';
  for (let sx = pBox.x + 10; sx < pBox.x + pBox.w - 14; sx += 24) {
    ctx.fillRect(sx, pBox.y + 4, 12, 8);
    ctx.fillRect(sx, pBox.y + pBox.h - 12, 12, 8);
  }

  // Grand Ending Golden Wreath Marquee Header inside portrait poster
  if (reel.isGrandEnding) {
    drawUnifiedPill(ctx, pBox.x + pBox.w * 0.5, pBox.y + 34, 148, 24, {
      variant: 'gold',
      borderColor: '#0f172a',
      borderWidth: 1.8,
      shadowOffsetY: 2,
      label: cleanCinemaText('GRAND ENDING'),
      textColor: '#0f172a',
      fontSize: 13,
      minFontSize: 11.5,
      font: `800 13px ${UI_SANS_FONT}`,
    });
  }

  // Locked Padlock Overlay vs Unlocked Status Badge inside 9:16 poster
  if (!isUnlocked) {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.52)';
    ctx.fillRect(pBox.x, pBox.y, pBox.w, pBox.h);

    const cx = pBox.x + pBox.w * 0.5;
    const cy = pBox.y + pBox.h * 0.5 - 6;

    // Cel-shaded Golden Padlock Emblem
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 16, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 16, Math.PI, 0);
    ctx.stroke();

    drawUnifiedCard(ctx, cx - 24, cy - 10, 48, 38, {
      variant: 'navy',
      radius: 10,
      borderColor: '#fbbf24',
      borderWidth: 2.4,
      shadowOffsetY: 3,
    });
    drawSafeCircle(ctx, cx, cy + 6, 5, '#fbbf24', '#0f172a', 1.6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 2.2, cy + 9, 4.4, 10);
    ctx.restore();

    drawUnifiedPill(ctx, cx, pBox.y + pBox.h - 36, 136, 26, {
      variant: 'navy',
      borderColor: '#fbbf24',
      borderWidth: 1.8,
      shadowOffsetY: 2,
      label: cleanCinemaText('LOCKED REEL'),
      textColor: '#fbbf24',
      fontSize: 13,
      minFontSize: 11.5,
      font: `800 13px ${UI_SANS_FONT}`,
    });
  } else {
    drawUnifiedPill(
      ctx,
      pBox.x + pBox.w * 0.5,
      pBox.y + pBox.h - 36,
      132,
      26,
      {
        variant: isWatched ? 'navy' : 'emerald',
        borderColor: isWatched ? '#10b981' : '#0f172a',
        borderWidth: 2,
        shadowOffsetY: 2,
        label: cleanCinemaText(isWatched ? 'WATCHED' : 'UNLOCKED'),
        textColor: isWatched ? '#10b981' : '#ffffff',
        fontSize: 13.5,
        minFontSize: 12,
        font: `800 13.5px ${UI_SANS_FONT}`,
      },
    );
  }

  ctx.restore();

  // Poster outer border
  traceRoundRect(ctx, pBox.x, pBox.y, pBox.w, pBox.h, 16);
  ctx.strokeStyle = reel.isGrandEnding ? '#fbbf24' : '#0f172a';
  ctx.lineWidth = reel.isGrandEnding ? 3 : 2.6;
  ctx.stroke();
  ctx.restore();

  // 6. `<` / `>` PAGING ARROWS FLANKING 9:16 POSTER + INDEX & COUNTER STRIP
  const prevDy = input.pressedControl === 'prev' ? 2 : 0;
  drawUnifiedCard(
    ctx,
    layout.prevArrow.x,
    layout.prevArrow.y + prevDy,
    layout.prevArrow.w,
    layout.prevArrow.h,
    {
      variant: 'navy',
      radius: 14,
      borderColor: safeCount > 1 ? UNIFIED_UI.gold : '#475569',
      borderWidth: 2,
      shadowOffsetY: prevDy > 0 ? 1 : 3,
    },
  );
  ctx.save();
  ctx.strokeStyle = safeCount > 1 ? UNIFIED_UI.gold : '#64748b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(layout.prevArrow.x + 31, layout.prevArrow.y + prevDy + 16);
  ctx.lineTo(layout.prevArrow.x + 19, layout.prevArrow.y + prevDy + 26);
  ctx.lineTo(layout.prevArrow.x + 31, layout.prevArrow.y + prevDy + 36);
  ctx.stroke();
  ctx.restore();

  const nextDy = input.pressedControl === 'next' ? 2 : 0;
  drawUnifiedCard(
    ctx,
    layout.nextArrow.x,
    layout.nextArrow.y + nextDy,
    layout.nextArrow.w,
    layout.nextArrow.h,
    {
      variant: 'navy',
      radius: 14,
      borderColor: safeCount > 1 ? UNIFIED_UI.gold : '#475569',
      borderWidth: 2,
      shadowOffsetY: nextDy > 0 ? 1 : 3,
    },
  );
  ctx.save();
  ctx.strokeStyle = safeCount > 1 ? UNIFIED_UI.gold : '#64748b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(layout.nextArrow.x + 21, layout.nextArrow.y + nextDy + 16);
  ctx.lineTo(layout.nextArrow.x + 33, layout.nextArrow.y + nextDy + 26);
  ctx.lineTo(layout.nextArrow.x + 21, layout.nextArrow.y + nextDy + 36);
  ctx.stroke();
  ctx.restore();

  // Index Badge Pill + Unlocked Progress Pill (`y: 554`)
  const indexBadgeText = reel.isGrandEnding
    ? cleanCinemaText(
        `ENDING ${String(reel.catalogNumber).padStart(2, '0')} OF 04`,
      )
    : cleanCinemaText(
        `REEL ${String(reel.catalogNumber).padStart(2, '0')} OF 26`,
      );
  drawUnifiedPill(ctx, 160 + dragX * 0.25, 554, 186, 25, {
    variant: 'gold',
    borderColor: '#0f172a',
    borderWidth: 1.8,
    shadowOffsetY: 2,
    label: indexBadgeText,
    textColor: '#0f172a',
    fontSize: 13.5,
    minFontSize: 12.5,
    font: `800 13.5px ${UI_SANS_FONT}`,
  });
  drawUnifiedPill(ctx, 376 + dragX * 0.25, 554, 210, 25, {
    variant: 'navy',
    borderColor: UNIFIED_UI.gold,
    borderWidth: 1.6,
    shadowOffsetY: 1.5,
    label: cleanCinemaText(
      reel.isGrandEnding
        ? `ENDINGS: ${counts.unlockedGrandEndings} OF ${TOTAL_GRAND_ENDINGS}`
        : `REELS: ${counts.unlockedStoryReels} OF ${TOTAL_STORY_REELS}`,
    ),
    textColor: '#ffffff',
    fontSize: 13.5,
    minFontSize: 12,
    font: `800 13.5px ${UI_SANS_FONT}`,
  });

  // Crisp Extra-Bold White Reel Title (`y: 586`)
  drawFittedText(
    ctx,
    cleanCinemaText(reel.title),
    270 + dragX * 0.25,
    586,
    460,
    `800 19px ${UI_SANS_FONT}`,
    14.5,
    {fillColor: '#ffffff', align: 'center', baseline: 'middle'},
  );

  // Recessed Deep Alpine Navy Synopsis Card (`y: 608..684`, 2 crisp B2 lines!)
  drawUnifiedCard(ctx, 38, 608, 464, 76, {
    variant: 'navy',
    radius: 14,
    borderColor: 'rgba(251, 191, 36, 0.72)',
    borderWidth: 1.8,
    shadowOffsetY: 3,
  });
  drawWrappedSynopsis(ctx, reel.synopsis, 270, 646, 434);

  // Compact Category & Status Strip (`y: 706`)
  drawUnifiedPill(ctx, 270, 706, 430, 28, {
    variant: 'navy',
    borderColor: isUnlocked ? '#10b981' : 'rgba(251, 191, 36, 0.72)',
    borderWidth: 1.8,
    shadowOffsetY: 2,
    label: cleanCinemaText(
      isUnlocked
        ? `${reel.subtitleTag} READY TO PLAY`
        : `UNLOCK: ${reel.unlockRequirement}`,
    ),
    textColor: isUnlocked ? '#10b981' : UNIFIED_UI.gold,
    fontSize: 14,
    minFontSize: 12.5,
    font: `800 14px ${UI_SANS_FONT}`,
  });

  // 7. PRIMARY ACTION CTA (`y: 744`, height `52px >= 48px`):
  //    Unlocked -> Emerald `WATCH REEL`
  //    Locked   -> Gold/Emerald `PLAY CHAPTER X TO UNLOCK` / `PLAY SEASON X TO UNLOCK` / `PLAY HOLIDAY CUP`
  const unlockLaunch = getTheaterReelUnlockLaunch(reel);
  const watchDy = input.pressedControl === 'watch' ? 3 : 0;
  const shakeX =
    input.lockedShakeTimer > 0
      ? Math.sin(input.lockedShakeTimer * 44) * 7
      : 0;
  const watchCx = layout.watchCta.x + layout.watchCta.w * 0.5 + shakeX;
  const watchCy = layout.watchCta.y + layout.watchCta.h * 0.5 + watchDy;

  drawUnifiedPill(ctx, watchCx, watchCy, layout.watchCta.w, layout.watchCta.h, {
    variant: isUnlocked ? 'emerald' : 'gold',
    borderColor: '#0f172a',
    borderWidth: 2.2,
    shadowOffsetY: watchDy > 0 ? 1 : 4,
    label: cleanCinemaText(isUnlocked ? 'WATCH REEL' : unlockLaunch.ctaLabel),
    textColor: isUnlocked ? '#ffffff' : '#0f172a',
    fontSize: 18,
    minFontSize: 14,
    font: `800 18px ${UI_SANS_FONT}`,
  });

  // Subtle navigation footer inside panel (`y: 822`)
  drawFittedText(
    ctx,
    cleanCinemaText('SWIPE OR TAP ARROWS TO BROWSE STORY REELS'),
    270,
    822,
    456,
    `700 14px ${UI_SANS_FONT}`,
    12.5,
    {fillColor: '#cbd5e1', align: 'center', baseline: 'middle'},
  );

  // 8. BOTTOM UNIFIED EMERALD `DONE` CTA BUTTON (`x: 150, y: 884, w: 240, h: 54`)
  const doneDy = input.pressedControl === 'done' ? 3 : 0;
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
      label: cleanCinemaText('DONE'),
      textColor: '#ffffff',
      fontSize: 20,
      minFontSize: 16,
      font: `800 20px ${UI_SANS_FONT}`,
    },
  );

  void drawCrispText;
  ctx.restore();
  return layout;
}

// ============================================================================
// ACTIVE 2D CINEMA PLAYER RENDERER (CAMERA DIRECTOR + BOUNCING KARAOKE + TRANSPORT)
// ============================================================================

export function renderMovieTheaterPlayer(
  ctx: CanvasRenderingContext2D,
  session: TheaterPlayerSession,
  profile: ProfileSave,
  pressedControl: string | null,
): TheaterPlayerHitLayout {
  const layout = getTheaterPlayerHitLayout();
  const beat =
    session.reel.beats[session.beatIndex] ?? session.reel.beats[0];
  const camState = session.director.getState();

  ctx.save();
  ctx.clearRect(0, 0, 540, 960);

  // 1. Live 2D Animated Cinema Stage Transformed by `CinemaCameraDirector`
  ctx.save();
  session.director.applyCameraTransform(ctx, 540, 960);
  drawCinemaStageScene(ctx, {
    box: {x: 0, y: 40, w: 540, h: 860},
    reel: session.reel,
    profile,
    time: session.time,
    strikerAction: beat.strikerAction,
    wingmanAction: beat.wingmanAction,
    showKeeper: beat.showKeeper,
    showCoach: beat.showCoach,
    showDragon: Boolean(beat.showDragon),
    triggerFireworks: Boolean(beat.triggerFireworks),
    panHint: camState.panX,
  });
  ctx.restore();

  // 2. Rack-Focus Vignette & Animated Cinema Letterbox Bars (respects top 76px safe zone!)
  session.director.drawRackFocusVignette(ctx, 540, 960);
  session.director.drawLetterboxBars(ctx, 540, 960, 68);

  // 3. Top Cinema Title Crest anchored cleanly below 76px YouTube safe zone (`y: 84`)
  drawUnifiedPill(ctx, 270, 102, 460, 36, {
    variant: session.reel.isGrandEnding ? 'gold' : 'navy',
    borderColor: session.reel.isGrandEnding ? '#0f172a' : UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 3,
    label: cleanCinemaText(session.reel.title),
    textColor: session.reel.isGrandEnding ? '#0f172a' : UNIFIED_UI.gold,
    fontSize: 16,
    minFontSize: 13.5,
    font: `800 16px ${UI_SANS_FONT}`,
  });

  if (session.paused) {
    drawUnifiedPill(ctx, 270, 146, 150, 28, {
      variant: 'crimson',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: 2,
      label: cleanCinemaText('PAUSED'),
      textColor: '#ffffff',
      fontSize: 14,
      minFontSize: 13,
      font: `800 14px ${UI_SANS_FONT}`,
    });
  }

  // 4. Word-Synced Bouncing Karaoke Subtitles Caption Box (`y: 676..838`)
  renderBouncingKaraokeSubtitleBox(ctx, {
    x: layout.subtitleBox.x,
    y: layout.subtitleBox.y,
    w: layout.subtitleBox.w,
    h: layout.subtitleBox.h,
    speakerLabel: beat.speakerLabel,
    speakerAccent: beat.speakerAccent,
    beatIndex: session.beatIndex,
    totalBeats: session.reel.beats.length,
    karaoke: session.karaoke,
    time: session.time,
    promptLabel: session.paused
      ? 'PAUSED'
      : session.karaoke.completed
        ? session.beatIndex + 1 < session.reel.beats.length
          ? 'TAP FOR NEXT SCENE'
          : 'TAP TO FINISH'
        : 'TAP TO REVEAL',
  });

  // 5. Clean Bottom Cinema Transport Bar (`y: 878..930`, `52px >= 48px`, ZERO overlap!)
  const pauseDy = pressedControl === 'pause' ? 2.5 : 0;
  drawUnifiedPill(
    ctx,
    layout.pauseButton.x + layout.pauseButton.w * 0.5,
    layout.pauseButton.y + layout.pauseButton.h * 0.5 + pauseDy,
    layout.pauseButton.w,
    layout.pauseButton.h,
    {
      variant: session.paused ? 'emerald' : 'navy',
      borderColor: session.paused ? '#0f172a' : UNIFIED_UI.gold,
      borderWidth: 2.2,
      shadowOffsetY: pauseDy > 0 ? 1 : 3.5,
      label: cleanCinemaText(session.paused ? 'RESUME' : 'PAUSE'),
      textColor: '#ffffff',
      fontSize: 18,
      minFontSize: 15,
      font: `800 18px ${UI_SANS_FONT}`,
    },
  );

  const skipDy = pressedControl === 'skip' ? 2.5 : 0;
  drawUnifiedPill(
    ctx,
    layout.skipButton.x + layout.skipButton.w * 0.5,
    layout.skipButton.y + layout.skipButton.h * 0.5 + skipDy,
    layout.skipButton.w,
    layout.skipButton.h,
    {
      variant: 'navy',
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2.2,
      shadowOffsetY: skipDy > 0 ? 1 : 3.5,
      label: cleanCinemaText('SKIP'),
      textColor: UNIFIED_UI.gold,
      fontSize: 18,
      minFontSize: 15,
      font: `800 18px ${UI_SANS_FONT}`,
    },
  );

  ctx.restore();
  return layout;
}
