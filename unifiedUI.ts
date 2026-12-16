// ============================================================================
// GLOBAL UNIFIED UI/UX DESIGN SYSTEM (Hotfix 11A-1 Mobile-First Typography)
// ============================================================================
// - Surface:       Solid Opaque Deep Alpine Navy rgba(15, 23, 42, 0.96)
// - Borders:       Uniform 2px Warm Gold (#fbbf24) on all cards, rows, & pills
// - Primary CTAs:  Emerald Green (#10b981) pill with dark ink border (#0f172a)
// - Top Banners:   Crimson Red (#ef4444) rounded crest with dark ink border
// - Typography:    UI_BANNER_FONT (Impact) strictly reserved for 28px+ main
//                  banners; UI_SANS_FONT (system-ui sans-serif at 700/800
//                  weight) for ALL cards, HUDs, descriptions, Codex tips & CTAs
//                  with clean 1.5px #090d16 dark drop-shadow contrast (zero
//                  muddy over-stroking on small mobile screens!).
// ============================================================================
import type React from 'react';

/** Reserved STRICTLY for large 28px+ main banner headers (STICKMAN SNOWBALL STRIKERS, LOCKER ROOM, MUSIC BOX, GOAL!, etc.). */
export const UI_BANNER_FONT = "Impact, 'Arial Black', system-ui, sans-serif";

/** Used for ALL card titles, subtitles, HUD counters, descriptions, Codex chapters & tips, Career rows, Story cards, and buttons. */
export const UI_SANS_FONT =
  "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

export const UNIFIED_UI = {
  navySurface: 'rgba(15, 23, 42, 0.96)',
  navySolid: '#0f172a',
  navyInner: '#1e293b',
  gold: '#fbbf24',
  white: '#ffffff',
  crispBodyWhite: '#f8fafc',
  emerald: '#10b981',
  emeraldHover: '#34d399',
  emeraldDeep: '#059669',
  crimson: '#ef4444',
  crimsonDeep: '#b91c1c',
  slateDisabled: '#334155',
  inkBorder: '#0f172a',
  inkStroke: '#090d16',
  shadowColor: '#020617',
  borderWidth: 2,
  textStrokeWidth: 1.5,
  textShadowOffset: 1.5,
} as const;

// ============================================================================
// SHARED DOM / REACT UNIFIED DESIGN TOKENS & STYLE HELPERS
// ============================================================================

/**
 * Clean 1.5px #090d16 dark drop-shadow contrast for ALL small & medium sans-serif
 * UI typography (zero muddy over-stroking that blurs thin strokes on mobile!).
 */
export const UNIFIED_CRISP_TEXT_STYLE: React.CSSProperties = {
  fontFamily: UI_SANS_FONT,
  textShadow: '0 1.5px 0 #090d16, 1.5px 1.5px 0 #090d16',
};

/**
 * Bold Impact banner typography reserved strictly for 28px+ main banner headers.
 */
export const UNIFIED_BANNER_TEXT_STYLE: React.CSSProperties = {
  fontFamily: UI_BANNER_FONT,
  WebkitTextStroke: '1.5px #090d16',
  paintOrder: 'stroke fill',
  textShadow: '0 2px 0 #090d16',
};

export function crispTextStyle(
  extra?: React.CSSProperties,
): React.CSSProperties {
  return extra
    ? {...UNIFIED_CRISP_TEXT_STYLE, ...extra}
    : UNIFIED_CRISP_TEXT_STYLE;
}

export function bannerTextStyle(
  extra?: React.CSSProperties,
): React.CSSProperties {
  return extra
    ? {...UNIFIED_BANNER_TEXT_STYLE, ...extra}
    : UNIFIED_BANNER_TEXT_STYLE;
}

export const UNIFIED_CARD_CLASS =
  'bg-[rgba(15,23,42,0.96)] border-2 border-[#fbbf24]';

export const UNIFIED_CARD_STYLE: React.CSSProperties = {
  backgroundColor: UNIFIED_UI.navySurface,
  border: '2px solid #fbbf24',
};

export const UNIFIED_PILL_CLASS =
  'bg-[rgba(15,23,42,0.96)] border-2 border-[#fbbf24]';

export const UNIFIED_PILL_STYLE: React.CSSProperties = {
  backgroundColor: UNIFIED_UI.navySurface,
  border: '2px solid #fbbf24',
};

export const UNIFIED_CRIMSON_BANNER_CLASS =
  'bg-[#ef4444] border-2 border-[#0f172a] shadow-[0_4px_0_#090d16]';

export const UNIFIED_CRIMSON_BANNER_STYLE: React.CSSProperties = {
  backgroundColor: UNIFIED_UI.crimson,
  border: '2px solid #0f172a',
  boxShadow: '0 4px 0 #090d16',
};

export const UNIFIED_EMERALD_CTA_CLASS =
  'bg-[#10b981] hover:bg-[#34d399] text-[#ffffff] border-2 border-[#0f172a] shadow-[0_4px_0_#090d16,inset_0_2px_0_rgba(167,243,208,0.45),inset_0_-3px_0_#059669] active:shadow-[0_1px_0_#090d16,inset_0_2px_0_rgba(167,243,208,0.35),inset_0_-1px_0_#059669]';

// ============================================================================
// SHARED CANVAS 2D UNIFIED UI DRAWING HELPERS
// ============================================================================

export interface CrispTextOptions {
  font?: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  maxWidth?: number;
}

export interface FittedTextOptions {
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  /** Set false to draw crisp solid fill without dark stroke (e.g. dark ink on Warm Gold pill). */
  outline?: boolean;
}

const FONT_PX_REGEX = /(\d+(?:\.\d+)?)px/i;

/**
 * Replaces the pixel size token inside a Canvas CSS font string
 * (e.g. `"900 22px Impact, sans-serif"` -> `"900 17.5px Impact, sans-serif"`).
 */
function replaceFontPx(baseFont: string, px: number): string {
  const cleanPx = Math.round(px * 2) / 2;
  if (FONT_PX_REGEX.test(baseFont)) {
    return baseFont.replace(FONT_PX_REGEX, `${cleanPx}px`);
  }
  return `${cleanPx}px ${baseFont}`;
}

function parseFontPx(baseFont: string): number {
  const m = FONT_PX_REGEX.exec(baseFont);
  if (m) {
    const parsed = Number.parseFloat(m[1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return 16;
}

/**
 * Renders razor-sharp UI typography on Canvas 2D:
 * - For small & medium sans-serif UI text (< 28px): paints a crisp 1.5px
 *   #090d16 dark drop-shadow directly underneath the fill (zero muddy thick
 *   over-stroking that blurs thin strokes on small phone screens!).
 * - For large 28px+ banner headers: pairs a clean 1.5px dark ink outline with
 *   a crisp 1.5px dark drop-shadow for unmistakable arcade punch.
 */
export function drawCrispText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  options: CrispTextOptions = {},
): void {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  ctx.save();
  if (options.font) ctx.font = options.font;
  if (options.align) ctx.textAlign = options.align;
  if (options.baseline) ctx.textBaseline = options.baseline;

  const fontPx = parseFontPx(ctx.font);
  const darkInk = options.strokeColor ?? UNIFIED_UI.inkStroke;
  const fillCol = options.fillColor ?? UNIFIED_UI.white;
  const shadowOff = UNIFIED_UI.textShadowOffset;

  // Clean 1.5px dark drop-shadow pass (zero shadowBlur overhead for locked 60 FPS mobile!)
  ctx.fillStyle = darkInk;
  if (options.maxWidth !== undefined) {
    ctx.fillText(text, x, y + shadowOff, options.maxWidth);
    ctx.fillText(text, x + shadowOff, y + shadowOff, options.maxWidth);
  } else {
    ctx.fillText(text, x, y + shadowOff);
    ctx.fillText(text, x + shadowOff, y + shadowOff);
  }

  // Only apply comic stroke outline on large 28px+ banners so small/medium sans-serif stays razor-sharp
  if (fontPx >= 28) {
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.lineWidth = options.strokeWidth ?? UNIFIED_UI.textStrokeWidth;
    ctx.strokeStyle = darkInk;
    if (options.maxWidth !== undefined) {
      ctx.strokeText(text, x, y, options.maxWidth);
    } else {
      ctx.strokeText(text, x, y);
    }
  }

  ctx.fillStyle = fillCol;
  if (options.maxWidth !== undefined) {
    ctx.fillText(text, x, y, options.maxWidth);
  } else {
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

/**
 * Global Zero-Truncation Fitted Text Guard (Hotfix 9A + Hotfix 11A-1 Mobile Floor):
 * Measures `text` at `baseFont` and smoothly scales the font pixel size down
 * (down to `minSize`, default `13px`, targeting `>= 14px` for body/HUD/cards)
 * until `ctx.measureText(text).width <= maxWidth`, rendering full, unclipped
 * words with ZERO `"..."` / `"…"` ellipsis truncation and crisp 1.5px `#090d16`
 * dark drop-shadow contrast.
 */
export function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseFont: string,
  minSize = 13,
  options: FittedTextOptions = {},
): void {
  if (
    !text ||
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(maxWidth) ||
    maxWidth <= 0
  ) {
    return;
  }

  const safeMin = Math.max(10, Number.isFinite(minSize) ? minSize : 13);
  const baseSize = parseFontPx(baseFont);
  let fittedSize = baseSize;
  let fittedFont = baseFont;

  ctx.save();
  ctx.font = baseFont;
  const initialWidth = ctx.measureText(text).width;

  if (initialWidth > maxWidth && baseSize > safeMin) {
    const ratioSize = Math.floor(baseSize * (maxWidth / initialWidth) * 2) / 2;
    fittedSize = Math.max(safeMin, Math.min(baseSize, ratioSize));
    fittedFont = replaceFontPx(baseFont, fittedSize);
    ctx.font = fittedFont;

    while (fittedSize > safeMin && ctx.measureText(text).width > maxWidth) {
      fittedSize = Math.max(safeMin, fittedSize - 0.5);
      fittedFont = replaceFontPx(baseFont, fittedSize);
      ctx.font = fittedFont;
    }
  }

  const finalWidth = ctx.measureText(text).width;
  const fallbackMaxW = finalWidth > maxWidth ? maxWidth : undefined;

  if (options.outline === false) {
    ctx.font = fittedFont;
    if (options.align) ctx.textAlign = options.align;
    if (options.baseline) ctx.textBaseline = options.baseline;
    ctx.fillStyle = options.fillColor ?? UNIFIED_UI.inkBorder;
    if (fallbackMaxW !== undefined) {
      ctx.fillText(text, x, y, fallbackMaxW);
    } else {
      ctx.fillText(text, x, y);
    }
  } else {
    drawCrispText(ctx, text, x, y, {
      font: fittedFont,
      fillColor: options.fillColor ?? UNIFIED_UI.white,
      strokeColor: options.strokeColor ?? UNIFIED_UI.inkStroke,
      strokeWidth: options.strokeWidth ?? UNIFIED_UI.textStrokeWidth,
      align: options.align,
      baseline: options.baseline,
      maxWidth: fallbackMaxW,
    });
  }
  ctx.restore();
}

export interface UnifiedCardOptions {
  radius?: number;
  variant?: 'navy' | 'crimson' | 'emerald';
  borderColor?: string;
  borderWidth?: number;
  shadowOffsetY?: number;
  glossHighlight?: boolean;
}

function traceRoundedRect(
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

/**
 * Draws a unified solid opaque Deep Alpine Navy card (`rgba(15, 23, 42, 0.96)`)
 * with a uniform 2px Warm Gold (`#fbbf24`) border (or Crimson crest / Emerald
 * CTA variant with dark ink border) and crisp drop shadow.
 */
export function drawUnifiedCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: UnifiedCardOptions = {},
): void {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(w) ||
    !Number.isFinite(h)
  ) {
    return;
  }

  const variant = options.variant ?? 'navy';
  const radius = options.radius ?? 16;
  const shadowOffsetY = options.shadowOffsetY ?? 4;
  const fill =
    variant === 'crimson'
      ? UNIFIED_UI.crimson
      : variant === 'emerald'
        ? UNIFIED_UI.emerald
        : UNIFIED_UI.navySurface;
  const border =
    options.borderColor ??
    (variant === 'navy' ? UNIFIED_UI.gold : UNIFIED_UI.inkBorder);
  const borderWidth = options.borderWidth ?? UNIFIED_UI.borderWidth;

  ctx.save();
  if (shadowOffsetY > 0) {
    traceRoundedRect(ctx, x, y + shadowOffsetY, w, h, radius);
    ctx.fillStyle = UNIFIED_UI.shadowColor;
    ctx.fill();
  }

  traceRoundedRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();

  if (options.glossHighlight || variant === 'crimson') {
    const glossInset = Math.min(16, w * 0.12);
    const glossW = Math.max(0, w - glossInset * 2);
    if (glossW > 4) {
      traceRoundedRect(ctx, x + glossInset, y + 5, glossW, 4, 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fill();
    }
  }

  traceRoundedRect(ctx, x, y, w, h, radius);
  ctx.strokeStyle = border;
  ctx.lineWidth = borderWidth;
  ctx.stroke();
  ctx.restore();
}

export interface UnifiedPillOptions {
  variant?: 'navy' | 'emerald' | 'crimson' | 'gold';
  borderColor?: string;
  borderWidth?: number;
  shadowOffsetY?: number;
  label?: string;
  textColor?: string;
  fontSize?: number;
  font?: string;
  minFontSize?: number;
  paddingX?: number;
}

function tracePillCentered(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  offsetY = 0,
): void {
  const safeW = Math.max(h, w);
  const safeH = Math.max(0, h);
  const r = Math.max(0, safeH * 0.5);
  const x0 = cx - safeW * 0.5;
  const y0 = cy - safeH * 0.5 + offsetY;
  ctx.beginPath();
  ctx.moveTo(x0 + r, y0);
  ctx.lineTo(x0 + safeW - r, y0);
  ctx.arc(x0 + safeW - r, cy + offsetY, r, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.lineTo(x0 + r, y0 + safeH);
  ctx.arc(x0 + r, cy + offsetY, r, Math.PI * 0.5, Math.PI * 1.5);
  ctx.closePath();
}

/**
 * Draws a unified stadium pill centered at `(cx, cy)` using the global
 * Deep Alpine Navy (`rgba(15, 23, 42, 0.96)`) + 2px Warm Gold (`#fbbf24`)
 * style (or Emerald CTA / Crimson Banner / Gold variant), routing any text
 * label automatically through `drawFittedText()` for guaranteed zero truncation.
 */
export function drawUnifiedPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  options: UnifiedPillOptions = {},
): void {
  if (
    !Number.isFinite(cx) ||
    !Number.isFinite(cy) ||
    !Number.isFinite(w) ||
    !Number.isFinite(h)
  ) {
    return;
  }

  const variant = options.variant ?? 'navy';
  const shadowOffsetY = options.shadowOffsetY ?? 3;
  const fill =
    variant === 'emerald'
      ? UNIFIED_UI.emerald
      : variant === 'crimson'
        ? UNIFIED_UI.crimson
        : variant === 'gold'
          ? UNIFIED_UI.gold
          : UNIFIED_UI.navySurface;
  const border =
    options.borderColor ??
    (variant === 'navy' ? UNIFIED_UI.gold : UNIFIED_UI.inkBorder);
  const borderWidth = options.borderWidth ?? UNIFIED_UI.borderWidth;

  ctx.save();
  if (shadowOffsetY > 0) {
    tracePillCentered(ctx, cx, cy, w, h, shadowOffsetY);
    ctx.fillStyle = UNIFIED_UI.shadowColor;
    ctx.fill();
  }

  tracePillCentered(ctx, cx, cy, w, h, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = borderWidth;
  ctx.stroke();

  if (options.label) {
    const fontSize = options.fontSize ?? 16;
    const font = options.font ?? `800 ${fontSize}px ${UI_SANS_FONT}`;
    const textColor =
      options.textColor ??
      (variant === 'gold' ? UNIFIED_UI.inkBorder : UNIFIED_UI.white);
    const padX =
      options.paddingX ?? Math.max(10, Math.min(18, Math.round(h * 0.34)));
    const safeW = Math.max(h, w);
    const maxLabelW = Math.max(12, safeW - padX * 2);
    const minSize = options.minFontSize ?? Math.min(13, fontSize);
    const isSolidDarkGold =
      variant === 'gold' && textColor === UNIFIED_UI.inkBorder;

    drawFittedText(ctx, options.label, cx, cy + 0.5, maxLabelW, font, minSize, {
      fillColor: textColor,
      align: 'center',
      baseline: 'middle',
      outline: !isSolidDarkGold,
    });
  }
  ctx.restore();
}
