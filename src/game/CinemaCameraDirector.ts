// ============================================================================
// SESSION 15A: DYNAMIC 2D CINEMA CAMERA DIRECTOR & BOUNCING KARAOKE SUBTITLES
// Zero External Audio / Zero TTS — Pure 2D Canvas Camera Primitives +
// Word-Synced Bouncing Warm Gold Captions Paired with Procedural Voice Chirps!
// ============================================================================
import {sanitizeStoryText} from '../../RealmOneStoryData';
import {CinemaVoiceType, soundEngine} from '../../SoundEngine';
import {
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';

export type {CinemaVoiceType};

/**
 * Strips any hyphens, em-dashes, en-dashes, asterisks, or ellipsis while
 * routing through canonical `sanitizeStoryText()`.
 */
export function cleanCinemaText(raw: string): string {
  return sanitizeStoryText(raw)
    .replace(/[•·…]/g, ' ')
    .replace(/\.\.\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const CINEMA_MIN_TIME_SCALE = 0.45; // Hotfix 16A: Strict minimum timeScale >= 0.45
export const CINEMA_MAX_SLOW_MO_SEC = 0.45; // Hotfix 16A: Strict slow-motion timer <= 0.45s

export interface CinemaCameraShot {
  panX?: number; // logical horizontal offset (-64..64)
  panY?: number; // logical vertical offset (-48..48)
  zoom?: number; // 1.0..1.32 smooth zoom punch-in
  timeScale?: number; // 0.45..1.0 slow-motion multiplier
  vignetteStrength?: number; // 0..1 rack-focus edge softening
  focalX?: number; // 0..540 focal spotlight X
  focalY?: number; // 0..960 focal spotlight Y
  letterbox?: boolean; // animated top/bottom cinema letterbox bars
}

export interface CinemaCameraState {
  panX: number;
  panY: number;
  zoom: number;
  timeScale: number;
  vignetteStrength: number;
  focalX: number;
  focalY: number;
  letterboxBlend: number;
  shakeX: number;
  shakeY: number;
}

function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Reusable 2D Cinema Camera Director powering smooth pan, zoom punch-in,
 * slow-motion time scaling, rack-focus spotlight vignettes, damped impact
 * camera shake, and YouTube-safe-zone-respecting letterbox bars across
 * Story Cutscenes, Movie Theater Reels, and Wonder-Goal Highlight Replays.
 */
export class CinemaCameraDirector {
  private panX = 0;
  private panY = 0;
  private targetPanX = 0;
  private targetPanY = 0;

  private zoom = 1.0;
  private targetZoom = 1.0;

  private timeScale = 1.0;
  private targetTimeScale = 1.0;
  private slowMoTimer = 0;

  private vignetteStrength = 0;
  private targetVignetteStrength = 0;

  private focalX = 270;
  private focalY = 420;
  private targetFocalX = 270;
  private targetFocalY = 420;

  private letterboxBlend = 0;
  private targetLetterbox = 0;

  private shakeTimer = 0;
  private shakeDuration = 0.25;
  private shakeIntensity = 0;
  private shakeX = 0;
  private shakeY = 0;

  private elapsed = 0;

  reset(snap = true): void {
    this.targetPanX = 0;
    this.targetPanY = 0;
    this.targetZoom = 1.0;
    this.targetTimeScale = 1.0;
    this.slowMoTimer = 0;
    this.targetVignetteStrength = 0;
    this.targetFocalX = 270;
    this.targetFocalY = 420;
    this.targetLetterbox = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    if (snap) {
      this.panX = 0;
      this.panY = 0;
      this.zoom = 1.0;
      this.timeScale = 1.0;
      this.vignetteStrength = 0;
      this.focalX = 270;
      this.focalY = 420;
      this.letterboxBlend = 0;
    }
  }

  setShot(shot: CinemaCameraShot, immediate = false): void {
    if (shot.panX !== undefined && Number.isFinite(shot.panX)) {
      this.targetPanX = clampVal(shot.panX, -72, 72);
    }
    if (shot.panY !== undefined && Number.isFinite(shot.panY)) {
      this.targetPanY = clampVal(shot.panY, -56, 56);
    }
    if (shot.zoom !== undefined && Number.isFinite(shot.zoom)) {
      this.targetZoom = clampVal(shot.zoom, 0.92, 1.32);
    }
    if (shot.timeScale !== undefined && Number.isFinite(shot.timeScale)) {
      this.targetTimeScale = clampVal(
        shot.timeScale,
        CINEMA_MIN_TIME_SCALE,
        1.0,
      );
      this.slowMoTimer =
        this.targetTimeScale < 0.999 ? CINEMA_MAX_SLOW_MO_SEC : 0;
    }
    if (
      shot.vignetteStrength !== undefined &&
      Number.isFinite(shot.vignetteStrength)
    ) {
      this.targetVignetteStrength = clampVal(shot.vignetteStrength, 0, 1);
    }
    if (shot.focalX !== undefined && Number.isFinite(shot.focalX)) {
      this.targetFocalX = clampVal(shot.focalX, 60, 480);
    }
    if (shot.focalY !== undefined && Number.isFinite(shot.focalY)) {
      this.targetFocalY = clampVal(shot.focalY, 120, 760);
    }
    if (shot.letterbox !== undefined) {
      this.targetLetterbox = shot.letterbox ? 1 : 0;
    }

    if (immediate) {
      this.panX = this.targetPanX;
      this.panY = this.targetPanY;
      this.zoom = this.targetZoom;
      this.timeScale = this.targetTimeScale;
      this.vignetteStrength = this.targetVignetteStrength;
      this.focalX = this.targetFocalX;
      this.focalY = this.targetFocalY;
      this.letterboxBlend = this.targetLetterbox;
    }
  }

  /**
   * Hotfix 16A: Immediately snaps timeScale back to 1.0 and clears any slow-mo
   * timer on saves, rebounds, post hits, hazard blocks, or round end.
   */
  forceNormalTime(): void {
    this.timeScale = 1.0;
    this.targetTimeScale = 1.0;
    this.slowMoTimer = 0;
  }

  triggerImpactShake(duration = 0.28, intensity = 7.5): void {
    this.shakeDuration = Math.max(0.08, duration);
    this.shakeTimer = this.shakeDuration;
    this.shakeIntensity = Math.max(0, Math.min(18, intensity));
  }

  update(rawDt: number): void {
    const dt = Math.max(0, Math.min(0.05, rawDt));
    this.elapsed += dt;

    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
      if (this.slowMoTimer <= 0) {
        this.targetTimeScale = 1.0;
      }
    } else if (this.targetTimeScale < 0.999) {
      this.targetTimeScale = 1.0;
    }

    const motionEase = 1 - Math.exp(-4.8 * dt);
    const barEase = 1 - Math.exp(-7.2 * dt);

    this.panX += (this.targetPanX - this.panX) * motionEase;
    this.panY += (this.targetPanY - this.panY) * motionEase;
    this.zoom += (this.targetZoom - this.zoom) * motionEase;
    this.timeScale = clampVal(
      this.timeScale + (this.targetTimeScale - this.timeScale) * motionEase,
      CINEMA_MIN_TIME_SCALE,
      1.0,
    );
    this.vignetteStrength +=
      (this.targetVignetteStrength - this.vignetteStrength) * motionEase;
    this.focalX += (this.targetFocalX - this.focalX) * motionEase;
    this.focalY += (this.targetFocalY - this.focalY) * motionEase;
    this.letterboxBlend += (this.targetLetterbox - this.letterboxBlend) * barEase;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const decay = clampVal(this.shakeTimer / this.shakeDuration, 0, 1);
      const dampedMag = this.shakeIntensity * decay * decay;
      this.shakeX = Math.sin(this.elapsed * 58) * dampedMag;
      this.shakeY = Math.cos(this.elapsed * 49 + 0.9) * dampedMag * 0.78;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  getState(): CinemaCameraState {
    return {
      panX: this.panX,
      panY: this.panY,
      zoom: this.zoom,
      timeScale: this.timeScale,
      vignetteStrength: this.vignetteStrength,
      focalX: this.focalX,
      focalY: this.focalY,
      letterboxBlend: this.letterboxBlend,
      shakeX: this.shakeX,
      shakeY: this.shakeY,
    };
  }

  getTimeScale(): number {
    return this.timeScale;
  }

  /**
   * Applies the 2D cinema camera transform (pan, zoom punch-in, damped shake)
   * centered smoothly on the viewport. Caller MUST pair with `ctx.save()` / `ctx.restore()`.
   */
  applyCameraTransform(
    ctx: CanvasRenderingContext2D,
    viewW = 540,
    viewH = 960,
  ): void {
    const cx = viewW * 0.5;
    const cy = viewH * 0.44;
    ctx.translate(cx + this.shakeX, cy + this.shakeY);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-cx + this.panX, -cy + this.panY);
  }

  /**
   * Draws a soft rack-focus vignette spotlighting the active focal subject
   * without obscuring central characters or text.
   */
  drawRackFocusVignette(
    ctx: CanvasRenderingContext2D,
    viewW = 540,
    viewH = 960,
  ): void {
    const strength = clampVal(this.vignetteStrength, 0, 1);
    if (strength <= 0.01) return;

    const fx = Number.isFinite(this.focalX) ? this.focalX : viewW * 0.5;
    const fy = Number.isFinite(this.focalY) ? this.focalY : viewH * 0.44;
    const innerR = Math.max(90, Math.min(viewW, viewH) * 0.28);
    const outerR = Math.max(innerR + 40, Math.hypot(viewW, viewH) * 0.62);

    ctx.save();
    const grad = ctx.createRadialGradient(fx, fy, innerR, fx, fy, outerR);
    grad.addColorStop(0, 'rgba(9, 13, 22, 0)');
    grad.addColorStop(0.65, `rgba(9, 13, 22, ${(0.18 * strength).toFixed(3)})`);
    grad.addColorStop(1, `rgba(9, 13, 22, ${(0.52 * strength).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.restore();
  }

  /**
   * Draws animated Deep Alpine Navy cinema letterbox bars with Warm Gold trim.
   * Top bar stays capped at `68px` so the `76px` YouTube native header safe
   * zone never collides with any interactive UI or top banners.
   */
  drawLetterboxBars(
    ctx: CanvasRenderingContext2D,
    viewW = 540,
    viewH = 960,
    maxBarH = 68,
  ): void {
    const blend = clampVal(this.letterboxBlend, 0, 1);
    if (blend <= 0.01) return;
    const eased = 1 - Math.pow(1 - blend, 3);
    const barH = Math.max(0, Math.min(68, maxBarH) * eased);
    if (barH < 0.5) return;

    ctx.save();
    ctx.fillStyle = UNIFIED_UI.navySurface;
    ctx.fillRect(0, 0, viewW, barH);
    ctx.fillRect(0, viewH - barH, viewW, barH);

    ctx.fillStyle = UNIFIED_UI.gold;
    ctx.fillRect(0, barH - 2, viewW, 2);
    ctx.fillRect(0, viewH - barH, viewW, 2);
    ctx.restore();
  }
}

// ============================================================================
// WORD-SYNCED BOUNCING KARAOKE SUBTITLES + PROCEDURAL VOICE CHIRP TRACKER
// ============================================================================

export interface KaraokeSubtitleState {
  words: string[];
  voiceType: CinemaVoiceType;
  elapsedSec: number;
  durationSec: number;
  activeWordIndex: number; // -1 before start, 0..words.length-1 while speaking, words.length when complete
  activeWordProgress: number; // 0..1 inside the currently spoken word (drives smooth sine bounce!)
  lastChirpedWordIndex: number;
  completed: boolean;
}

export function createKaraokeSubtitleState(
  rawText: string,
  voiceType: CinemaVoiceType,
  explicitDurationSec?: number,
): KaraokeSubtitleState {
  const cleaned = cleanCinemaText(rawText);
  const words = cleaned.split(' ').filter(Boolean);
  const computedDur =
    explicitDurationSec !== undefined &&
    Number.isFinite(explicitDurationSec) &&
    explicitDurationSec > 0.4
      ? explicitDurationSec
      : Math.max(1.8, Math.min(5.2, words.length * 0.25 + 0.35));

  return {
    words,
    voiceType,
    elapsedSec: 0,
    durationSec: computedDur,
    activeWordIndex: words.length > 0 ? 0 : -1,
    activeWordProgress: 0,
    lastChirpedWordIndex: -1,
    completed: words.length === 0,
  };
}

/**
 * Advances word-synced karaoke subtitle timing cleanly and fires ONE subtle
 * expressive procedural voice chirp per active word via `soundEngine.playVoiceChirp()`.
 */
export function stepKaraokeSubtitleState(
  state: KaraokeSubtitleState,
  dt: number,
  playAudio = true,
): void {
  if (state.words.length === 0) {
    state.completed = true;
    return;
  }

  const safeDt = Math.max(0, Math.min(0.08, dt));
  state.elapsedSec += safeDt;

  const totalWords = state.words.length;
  const speakDuration = Math.max(0.5, state.durationSec);
  const wordSlotSec = speakDuration / totalWords;

  if (state.elapsedSec >= speakDuration) {
    state.activeWordIndex = totalWords;
    state.activeWordProgress = 1;
    state.completed = true;
    return;
  }

  const floatIdx = state.elapsedSec / wordSlotSec;
  const idx = Math.max(0, Math.min(totalWords - 1, Math.floor(floatIdx)));
  state.activeWordIndex = idx;
  state.activeWordProgress = clampVal(floatIdx - idx, 0, 1);
  state.completed = false;

  if (idx > state.lastChirpedWordIndex) {
    state.lastChirpedWordIndex = idx;
    if (playAudio) {
      soundEngine.playVoiceChirp(state.voiceType, idx);
    }
  }
}

export function completeKaraokeImmediately(state: KaraokeSubtitleState): void {
  state.elapsedSec = state.durationSec;
  state.activeWordIndex = state.words.length;
  state.activeWordProgress = 1;
  state.lastChirpedWordIndex = state.words.length - 1;
  state.completed = true;
}

export interface KaraokeBoxRenderOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  speakerLabel: string;
  speakerAccent: string;
  beatIndex: number;
  totalBeats: number;
  karaoke: KaraokeSubtitleState;
  time: number;
  promptLabel?: string;
}

interface WrappedKaraokeWord {
  text: string;
  globalIdx: number;
  width: number;
}

/**
 * Renders a high-contrast Deep Alpine Navy (`rgba(15, 23, 42, 0.96)`) + `2px`
 * Warm Gold (`#fbbf24`) bouncing karaoke subtitle box (`15px–16px` bold
 * `UI_SANS_FONT`, cleanly word-wrapped to `2–3` lines):
 * - Active word glows in gleaming Warm Gold (`#fbbf24`) with a smooth sine-eased
 *   upward bounce (`-5px` peak),
 * - Already-spoken words shine in crisp white (`#f8fafc`),
 * - Upcoming words stay calm soft slate-white (`#cbd5e1`).
 */
export function renderBouncingKaraokeSubtitleBox(
  ctx: CanvasRenderingContext2D,
  opts: KaraokeBoxRenderOptions,
): void {
  const {x, y, w, h, speakerAccent, beatIndex, totalBeats, karaoke, time} = opts;
  const cleanSpeaker = cleanCinemaText(opts.speakerLabel);

  ctx.save();

  // 1. Unified Deep Alpine Navy + 2px Warm Gold Caption Card
  drawUnifiedCard(ctx, x, y, w, h, {
    variant: 'navy',
    radius: 18,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 5,
  });

  // 2. Speaker Badge Pill perched cleanly on top-left lip
  const speakerFont = `800 15px ${UI_SANS_FONT}`;
  ctx.font = speakerFont;
  const spkW = Math.max(
    132,
    Math.min(w - 110, ctx.measureText(cleanSpeaker).width + 44),
  );
  const spkH = 30;
  const spkCx = x + 16 + spkW * 0.5;
  const spkCy = y;

  drawUnifiedPill(ctx, spkCx, spkCy, spkW, spkH, {
    variant: 'navy',
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 2.5,
  });

  ctx.fillStyle = speakerAccent;
  ctx.strokeStyle = UNIFIED_UI.inkStroke;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x + 30, spkCy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawFittedText(
    ctx,
    cleanSpeaker,
    x + 42,
    spkCy + 0.5,
    Math.max(60, spkW - 34),
    speakerFont,
    14,
    {
      fillColor: UNIFIED_UI.gold,
      align: 'left',
      baseline: 'middle',
    },
  );

  // 3. Beat Counter Pill on top-right lip (`1 OF 3`)
  const progLabel = cleanCinemaText(
    `${Math.min(totalBeats, beatIndex + 1)} OF ${Math.max(1, totalBeats)}`,
  );
  drawUnifiedPill(ctx, x + w - 48, y, 74, 28, {
    variant: 'navy',
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 2,
    label: progLabel,
    textColor: UNIFIED_UI.white,
    fontSize: 14,
    minFontSize: 12.5,
    font: `800 14px ${UI_SANS_FONT}`,
  });

  // 4. Word-Wrapped Bouncing Karaoke Words (15px-16px bold UI_SANS_FONT, 2-3 crisp lines)
  const padX = 20;
  const maxLineW = Math.max(120, w - padX * 2);

  const buildLines = (fontPx: number): {
    lines: WrappedKaraokeWord[][];
    spaceW: number;
  } => {
    ctx.font = `700 ${fontPx}px ${UI_SANS_FONT}`;
    const spaceW = ctx.measureText(' ').width;
    const out: WrappedKaraokeWord[][] = [];
    let current: WrappedKaraokeWord[] = [];
    let currentW = 0;

    for (let i = 0; i < karaoke.words.length; i++) {
      const word = karaoke.words[i];
      const wordW = ctx.measureText(word).width;
      const nextW = current.length === 0 ? wordW : currentW + spaceW + wordW;
      if (nextW <= maxLineW || current.length === 0) {
        current.push({text: word, globalIdx: i, width: wordW});
        currentW = nextW;
      } else {
        out.push(current);
        current = [{text: word, globalIdx: i, width: wordW}];
        currentW = wordW;
      }
    }
    if (current.length > 0) out.push(current);
    return {lines: out, spaceW};
  };

  let fontPx = 16;
  let wrapped = buildLines(fontPx);
  while (wrapped.lines.length > 3 && fontPx > 14) {
    fontPx -= 0.5;
    wrapped = buildLines(fontPx);
  }

  const lineCount = Math.max(1, wrapped.lines.length);
  const lineH = Math.round(fontPx * 1.52);
  const contentTopY = y + 26;
  const contentBotY = opts.promptLabel ? y + h - 30 : y + h - 14;
  const availH = Math.max(lineH, contentBotY - contentTopY);
  const blockH = (lineCount - 1) * lineH;
  const startY = contentTopY + (availH - blockH) * 0.5;

  const spokenFont = `700 ${fontPx}px ${UI_SANS_FONT}`;
  const activeFont = `800 ${fontPx}px ${UI_SANS_FONT}`;

  for (let lIdx = 0; lIdx < wrapped.lines.length; lIdx++) {
    const row = wrapped.lines[lIdx];
    const rowNaturalW =
      row.reduce((sum, item) => sum + item.width, 0) +
      Math.max(0, row.length - 1) * wrapped.spaceW;
    const rowScaleX =
      rowNaturalW > maxLineW && rowNaturalW > 0 ? maxLineW / rowNaturalW : 1;
    const rowY = startY + lIdx * lineH;

    let cursorX = x + padX;
    for (let wIdx = 0; wIdx < row.length; wIdx++) {
      const item = row[wIdx];
      const isSpoken = item.globalIdx < karaoke.activeWordIndex;
      const isActive =
        !karaoke.completed && item.globalIdx === karaoke.activeWordIndex;

      // Smooth sine-eased upward karaoke bounce (-5.5px peak) on the active word!
      const bounceOffsetY = isActive
        ? -Math.sin(karaoke.activeWordProgress * Math.PI) * 5.5
        : 0;
      const wordColor = isActive
        ? UNIFIED_UI.gold
        : isSpoken
          ? UNIFIED_UI.crispBodyWhite
          : '#cbd5e1';

      if (isActive) {
        // Subtle warm golden glow pill highlight right behind the bouncing active word
        const drawW = item.width * rowScaleX;
        ctx.save();
        ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
        const rx = cursorX - 3;
        const ry = rowY + bounceOffsetY - fontPx * 0.62;
        const rw = drawW + 6;
        const rh = fontPx * 1.24;
        const rad = 6;
        ctx.beginPath();
        ctx.moveTo(rx + rad, ry);
        ctx.lineTo(rx + rw - rad, ry);
        ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rad);
        ctx.lineTo(rx + rw, ry + rh - rad);
        ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rad, ry + rh);
        ctx.lineTo(rx + rad, ry + rh);
        ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rad);
        ctx.lineTo(rx, ry + rad);
        ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      drawCrispText(ctx, item.text, cursorX, rowY + bounceOffsetY, {
        font: isActive ? activeFont : spokenFont,
        fillColor: wordColor,
        align: 'left',
        baseline: 'middle',
        maxWidth: rowScaleX < 1 ? item.width * rowScaleX : undefined,
      });

      cursorX += (item.width + wrapped.spaceW) * rowScaleX;
    }
  }

  // 5. Optional Lower-Right Interactive Prompt Caption (`TAP TO CONTINUE`)
  if (opts.promptLabel) {
    const promptAlpha = karaoke.completed
      ? 0.72 + 0.28 * Math.sin(time * 6.5)
      : 0.56;
    ctx.save();
    ctx.globalAlpha = promptAlpha;
    drawFittedText(
      ctx,
      cleanCinemaText(opts.promptLabel),
      x + w - 18,
      y + h - 16,
      w - 36,
      `800 14px ${UI_SANS_FONT}`,
      13,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'right',
        baseline: 'middle',
      },
    );
    ctx.restore();
  }

  ctx.restore();
}
