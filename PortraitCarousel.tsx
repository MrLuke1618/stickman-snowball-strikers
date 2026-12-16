// ============================================================================
// === 9:16 PORTRAIT UI CONTRACT (DO NOT BREAK IN FUTURE UPDATES) ===
// ============================================================================
// 1. ZERO DENSE GRIDS & ZERO TEXT WALLS:
//    Never render multi-column button grids, cramped icon matrices, or text-heavy
//    instruction modals. Every screen presents ONE focused decision/item at a
//    time inside a clean 9:16 vertical hierarchy.
// 2. BOTTOM-THIRD THUMB-ZONE ERGONOMICS (MOUSE + TOUCH UNIFIED):
//    Keep the top 60% of the 540x960 stage unobstructed (y: 0..560) for live
//    animated stadium previews, ball flight, trophy scenes, and striker
//    customization showcases. Place all interactive controls (â—€ / â–¶ arrows,
//    focused carousel card, pagination dots, and primary CTA pill) inside the
//    lower 40% thumb zone (y: 560..910) with generous hitboxes (>= 52x52px
//    arrows, width: 82% primary CTA pills).
// 3. UNIFIED POINTER EVENT HANDLING (pointerdown / pointermove / pointerup):
//    Every carousel supports both instant mouse/touch taps on â—€ / â–¶ arrows and
//    horizontal pointer drag-swiping directly on any card, plus ArrowLeft /
//    ArrowRight / Enter keyboard shortcuts on desktop.
// 4. STRICT PLAYABLES COMPLIANCE:
//    NEVER include "Quit", "Exit", or "Close Game" buttons anywhere in the UI.
//    All future Phase 3-6 modes, tournament previews, wind toggles, and locker
//    room categories MUST plug into registerTitleSlide(...) or
//    openLockerRoomCarousel(...) below.
// ============================================================================

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  EPISODES_PER_SEASON,
  formatCareerEpisodeId,
  generateCareerEpisode,
  getSeasonProgressStars,
  globalIndexToSeasonEpisode,
  MAX_CAREER_STARS,
  TOTAL_CAREER_SEASONS,
} from './CareerSeasonGenerator';
import {THEME} from './constants';
import type {HighlightSummaryItem, LockerRoomCustomization} from './gameEngine';
import {
  CosmeticItem,
  EquippedLoadout,
  getItemEconomyTier,
  getItemsByCategory,
  LOCKER_ROOM_TABS,
  LockerTabId,
} from './LockerRoomStore';
import {
  getHighestUnlockedCareerSeason,
  getProSkillLevel,
  getSkillStatReadout,
  getSkillUpgradeCost,
  isProSkillUnlocked,
  MAX_SKILL_LEVEL,
  PRO_STRIKER_SKILLS,
  ProSkillId,
  ProStrikerSkillSpec,
  SidelineMascotSpec,
} from './MascotAndSkillsData';
import {sanitizeStoryText} from './RealmOneStoryData';
import {
  computeCareerModeStars,
  formatPlaytimeReadable,
  ProfileSave,
  ProfileSlotIndex,
  SaveVaultData,
} from './SaveVault';
import {
  ActiveTrackInfo,
  AudioMixSettings,
  soundEngine,
} from './SoundEngine';
import {SoundtrackId, SOUNDTRACK_TRACKS} from './SoundtrackCatalog';
import {platformBridge} from './YTPlayablesBridge';
import {cleanCinemaText} from './src/game/CinemaCameraDirector';
import {
  countUnlockedReelsAndEndings,
  getTheaterReelUnlockLaunch,
  getTheaterReelsByCategory,
  MovieTheaterReelSpec,
  THEATER_CATEGORIES,
  TheaterCategoryId,
  TOTAL_GRAND_ENDINGS,
  TOTAL_STORY_REELS,
} from './src/game/MovieTheaterData';
import {
  advanceTheaterPlayerBeat,
  createTheaterPlayerSession,
  getTheaterBrowserHitLayout,
  getTheaterPlayerHitLayout,
  hitTestTheaterRect,
  renderMovieTheaterBrowser,
  renderMovieTheaterPlayer,
  stepTheaterPlayerSession,
  TheaterPlayerSession,
} from './src/game/MovieTheaterRenderer';
import {
  advanceInterviewAfterReaction,
  buildLifetimeCareerStats,
  cleanClubhouseText,
  CLUBHOUSE_ROOMS,
  ConeDrillDifficulty,
  createInitialCharityTossState,
  createInitialConeDrillState,
  createInitialDanceFloorState,
  createInitialInterviewState,
  getClubhouseHitLayout,
  getConeStreakMultiplier,
  getDanceMultiplier,
  getEarnedTrophyCount,
  hitTestClubhouseDot,
  hitTestClubhouseRect,
  hitTestDrillCone,
  launchCharityGift,
  launchCharityGiftAtTrack,
  renderCharityCourtyardStage,
  renderClubhouseHub,
  renderConeDrillPitch,
  renderDanceFloorStage,
  renderMediaPressBackdrop,
  renderTrophyRoomShelvesOnly,
  startCharityTossRound,
  startConeDrill,
  startDanceFloorRound,
  stepCharityToss,
  stepConeDrill,
  stepDanceFloor,
  stepMediaInterview,
  submitInterviewChoice,
  TOTAL_TROPHIES,
  TOTAL_TROPHY_SHELVES,
  triggerConeTap,
  triggerDanceBeatTap,
  TROPHY_SHELF_TITLES,
} from './src/game/ClubhouseSystem';
import {
  cleanCodexText,
  CODEX_CHAPTERS,
  getCodexHitLayout,
  hitTestCodexDot,
  hitTestCodexRect,
  renderCodexEncyclopedia,
  renderCodexMiniPitchDiagram,
} from './src/game/CodexEncyclopedia';
import {
  computeGoldBreakdownCardHeight,
  drawEconomyPricePill,
  drawEconomyTierBadgePill,
  drawGoldBreakdownCard,
  EconomyTierId,
  formatGoldNumber,
  formatGoldPriceLabel,
  GoldBreakdownSnapshot,
} from './src/game/EconomySystem';
import {
  DominantFoot,
  formatDominantFootLabel,
} from './src/game/FootballPhysics2D';
import type {PlayerProgressSummary} from './src/game/LoadoutSyncManager';
import {
  bannerTextStyle,
  crispTextStyle,
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_BANNER_FONT,
  UI_SANS_FONT,
  UNIFIED_BANNER_TEXT_STYLE,
  UNIFIED_CARD_CLASS,
  UNIFIED_CARD_STYLE,
  UNIFIED_CRIMSON_BANNER_CLASS,
  UNIFIED_CRIMSON_BANNER_STYLE,
  UNIFIED_CRISP_TEXT_STYLE,
  UNIFIED_EMERALD_CTA_CLASS,
  UNIFIED_PILL_CLASS,
  UNIFIED_PILL_STYLE,
  UNIFIED_UI,
} from './unifiedUI';

export {
  bannerTextStyle,
  crispTextStyle,
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_BANNER_FONT,
  UI_SANS_FONT,
  UNIFIED_BANNER_TEXT_STYLE,
  UNIFIED_CARD_CLASS,
  UNIFIED_CARD_STYLE,
  UNIFIED_CRIMSON_BANNER_CLASS,
  UNIFIED_CRIMSON_BANNER_STYLE,
  UNIFIED_CRISP_TEXT_STYLE,
  UNIFIED_EMERALD_CTA_CLASS,
  UNIFIED_PILL_CLASS,
  UNIFIED_PILL_STYLE,
  UNIFIED_UI,
};

export interface PortraitCarouselSlide {
  id: string;
  title: string;
  subtitle: string;
  accent?: 'crimson' | 'gold' | 'cyan' | 'emerald' | 'violet';
  renderVisual: () => React.ReactNode;
  actionLabel: string;
  actionTone?: 'emerald' | 'amber' | 'crimson' | 'cyan' | 'slate';
  onAction?: () => void;
}

export interface LockerRoomCarouselOptions {
  initialKitId?: string;
  category?:
    | 'ALL'
    | 'BALL'
    | 'JERSEY'
    | 'HAT_SCARF'
    | 'GOALIE'
    | 'STADIUM'
    | 'ORNAMENT'
    | 'MASCOT'
    | 'EXPLOSION'
    | 'SKILLS'
    | 'FLAG';
}

export interface LockerRoomKitPreset {
  id: string;
  name: string;
  tag: string;
  accent: PortraitCarouselSlide['accent'];
  swatches: [string, string, string];
  customization: LockerRoomCustomization;
}

export const LOCKER_ROOM_KITS: LockerRoomKitPreset[] = [
  {
    id: 'alpine_classic',
    name: 'ALPINE CLASSIC',
    tag: 'HOLIDAY RED & GOLD',
    accent: 'crimson',
    swatches: ['#dc2626', '#facc15', '#0f766e'],
    customization: {
      beanieColor: '#dc2626',
      scarfTint: '#facc15',
      jerseyColor: '#dc2626',
      ballTrailColor: '#e0f2fe',
      keeperKitPrimary: '#0f766e',
      keeperKitAccent: '#facc15',
    },
  },
  {
    id: 'frostbite_cyan',
    name: 'GLACIER STRIKER',
    tag: 'ICE CYAN TRAIL',
    accent: 'cyan',
    swatches: ['#06b6d4', '#67e8f9', '#1d4ed8'],
    customization: {
      beanieColor: '#0284c7',
      scarfTint: '#67e8f9',
      jerseyColor: '#06b6d4',
      ballTrailColor: '#22d3ee',
      keeperKitPrimary: '#1e3a8a',
      keeperKitAccent: '#38bdf8',
    },
  },
  {
    id: 'golden_yeti',
    name: 'CUP CHAMPION GOLD',
    tag: 'STARLIGHT TRAIL',
    accent: 'gold',
    swatches: ['#facc15', '#f59e0b', '#b91c1c'],
    customization: {
      beanieColor: '#f59e0b',
      scarfTint: '#fef08a',
      jerseyColor: '#facc15',
      ballTrailColor: '#fde047',
      keeperKitPrimary: '#991b1b',
      keeperKitAccent: '#facc15',
    },
  },
  {
    id: 'aurora_violet',
    name: 'AURORA STRIKER',
    tag: 'NORTHERN LIGHTS',
    accent: 'violet',
    swatches: ['#a855f7', '#e879f9', '#059669'],
    customization: {
      beanieColor: '#9333ea',
      scarfTint: '#e879f9',
      jerseyColor: '#a855f7',
      ballTrailColor: '#e879f9',
      keeperKitPrimary: '#065f46',
      keeperKitAccent: '#e879f9',
    },
  },
];

// ============================================================================
// === PHASE 3â€“6 CAROUSEL HOOKS ===
// ============================================================================
// Phase 3 (Tournament Stage preview + Optional Wind Mode card) and Phase 5
// (Ball, Jersey, Hat/Scarf, and National Flag live striker preview carousel)
// register directly into the 9:16 Portrait Carousel system via these helpers.

interface RegisteredSlideEntry {
  slide: PortraitCarouselSlide;
  insertIndex?: number;
}

let dynamicTitleSlides: RegisteredSlideEntry[] = [];
const titleSlideListeners = new Set<() => void>();
let lockerRoomOpenerBridge:
  | ((options?: LockerRoomCarouselOptions) => void)
  | null = null;

function notifyTitleSlideListeners() {
  titleSlideListeners.forEach((fn) => fn());
}

/**
 * Registers an extra slide onto the Title Screen 9:16 PortraitCarousel.
 * Designed for Phase 3 (Tournament Stage Preview / Wind Mode card) and future
 * expansions without ever adding dense grid menus.
 * Returns an unsubscribe function to remove the slide.
 */
export function registerTitleSlide(
  slide: PortraitCarouselSlide,
  insertIndex?: number,
): () => void {
  const existingIdx = dynamicTitleSlides.findIndex(
    (entry) => entry.slide.id === slide.id,
  );
  if (existingIdx >= 0) {
    dynamicTitleSlides = dynamicTitleSlides.map((entry, idx) =>
      idx === existingIdx ? {slide, insertIndex} : entry,
    );
  } else {
    dynamicTitleSlides = [...dynamicTitleSlides, {slide, insertIndex}];
  }
  notifyTitleSlideListeners();
  return () => {
    dynamicTitleSlides = dynamicTitleSlides.filter(
      (entry) => entry.slide.id !== slide.id,
    );
    notifyTitleSlideListeners();
  };
}

export function mergeTitleSlides(
  baseSlides: PortraitCarouselSlide[],
): PortraitCarouselSlide[] {
  const merged = [...baseSlides];
  for (const entry of dynamicTitleSlides) {
    const dupIdx = merged.findIndex((s) => s.id === entry.slide.id);
    if (dupIdx >= 0) {
      merged[dupIdx] = entry.slide;
      continue;
    }
    if (
      typeof entry.insertIndex === 'number' &&
      entry.insertIndex >= 0 &&
      entry.insertIndex <= merged.length
    ) {
      merged.splice(entry.insertIndex, 0, entry.slide);
    } else {
      merged.push(entry.slide);
    }
  }
  return merged;
}

export function useRegisteredTitleSlides(
  baseSlides: PortraitCarouselSlide[],
): PortraitCarouselSlide[] {
  const [, setVersion] = useState(0);
  useEffect(() => {
    const listener = () => setVersion((v) => v + 1);
    titleSlideListeners.add(listener);
    return () => {
      titleSlideListeners.delete(listener);
    };
  }, []);
  return mergeTitleSlides(baseSlides);
}

/**
 * Registers the App-level handler that activates the Locker Room live preview
 * carousel. Called internally by App.tsx on mount.
 */
export function registerLockerRoomOpener(
  opener: (options?: LockerRoomCarouselOptions) => void,
): () => void {
  lockerRoomOpenerBridge = opener;
  return () => {
    if (lockerRoomOpenerBridge === opener) {
      lockerRoomOpenerBridge = null;
    }
  };
}

/**
 * Opens the live 9:16 Locker Room preview carousel (Phase 5 hook).
 * Displays the Stick-Athlete Striker live in the upper 60% stage with the
 * customization carousel and back-to-title CTA in the lower 40% thumb zone.
 */
export function openLockerRoomCarousel(
  options?: LockerRoomCarouselOptions,
): void {
  lockerRoomOpenerBridge?.(options);
}

// ============================================================================
// EXACT 540x960 LOGICAL COORDINATE MAPPING HELPER
// ============================================================================

export function clientToLogical(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
): {x: number; y: number} {
  return {
    x: (clientX - rect.left) * (540 / Math.max(1, rect.width)),
    y: (clientY - rect.top) * (960 / Math.max(1, rect.height)),
  };
}

// ============================================================================
// PORTRAIT STAGE OVERLAY SHELL (9:16 Vertical Split + Top 76px Safe Zone)
// ============================================================================

export interface PortraitStageOverlayProps {
  zIndex?: number;
  dimClassName?: string;
  ariaLabel: string;
  topSlot?: React.ReactNode;
  bottomSlot: React.ReactNode;
}

export const PortraitStageOverlay: React.FC<PortraitStageOverlayProps> = ({
  zIndex = 40,
  dimClassName = 'bg-transparent',
  ariaLabel,
  topSlot,
  bottomSlot,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      data-overlay-container=""
      data-playground-modal="true"
      className={`fixed inset-0 flex items-center justify-center pointer-events-auto ${dimClassName}`}
      style={{zIndex}}>
      {/* Aligned strictly to the 9:16 Portrait Stage (widens gracefully ONLY on short <450px landscape) */}
      <div
        className="relative flex flex-col justify-between w-full h-full max-h-[calc(100dvh-16px)] overflow-y-auto overflow-x-hidden px-2.5 pb-4 [@media(max-height:450px)]:pt-1.5 [@media(max-height:450px)]:pb-2 [@media(max-height:450px)]:!w-[min(94vw,420px)]"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
        }}>
        {/* Top 76px Safe Zone Spacer (76 / 960 = 7.9167% of 9:16 stage height) */}
        <div
          className="w-full shrink-0 pointer-events-none [@media(max-height:450px)]:hidden"
          style={{height: '7.9167%'}}
        />

        {/* UPPER STAGE ZONE â€” Kept open for live animated stadium, ball flight & striker */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-start pt-1.5 [@media(max-height:450px)]:pt-0 pointer-events-none">
          {topSlot}
        </div>

        {/* LOWER THUMB ZONE â€” Unified carousel arrows, focused card & primary CTA pill */}
        <div className="w-full shrink-0 flex flex-col items-center justify-end gap-2.5 [@media(max-height:450px)]:gap-1.5 pb-1 pointer-events-auto">
          {bottomSlot}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SHARED CAROUSEL PALETTES (Global Unified Main Menu UI/UX Design System)
// ============================================================================
// Surface:         Solid Opaque Deep Alpine Navy rgba(15, 23, 42, 0.96)
// Borders:         Uniform 2px Warm Gold (#fbbf24) across ALL cards, pills & arrows
// Primary CTAs:    Emerald Green (#10b981) pill with dark ink border (#0f172a)
// Top Banners:     Crimson Red (#ef4444) rounded crest with dark ink border (#0f172a)
// Text Legibility: 1.5px #090d16 dark ink stroke directly underneath white/gold text

export const CAROUSEL_CARD_SURFACE_CLASS = UNIFIED_CARD_CLASS;

export const CAROUSEL_CARD_SURFACE_STYLE: React.CSSProperties =
  UNIFIED_CARD_STYLE;

export const PRIMARY_EMERALD_CTA_CLASS = UNIFIED_EMERALD_CTA_CLASS;

const getCtaBoxShadow = (
  tone: 'emerald' | 'crimson' | 'amber' | 'cyan' | 'slate',
  pressed: boolean,
): string => {
  const drop = pressed ? '0 1px 0 #090d16' : '0 4px 0 #090d16';
  if (tone === 'emerald') {
    return pressed
      ? `${drop}, inset 0 2px 0 rgba(167, 243, 208, 0.35), inset 0 -1px 0 #059669`
      : `${drop}, inset 0 2px 0 rgba(167, 243, 208, 0.45), inset 0 -3px 0 #059669`;
  }
  if (tone === 'amber') {
    return pressed
      ? `${drop}, inset 0 2px 0 rgba(254, 243, 199, 0.45), inset 0 -1px 0 #d97706`
      : `${drop}, inset 0 2px 0 rgba(254, 243, 199, 0.55), inset 0 -3px 0 #d97706`;
  }
  if (tone === 'slate' || tone === 'cyan') {
    return `${drop}, inset 0 2px 0 rgba(255, 255, 255, 0.12), inset 0 -2px 0 #020617`;
  }
  return pressed
    ? `${drop}, inset 0 2px 0 rgba(254, 202, 202, 0.35), inset 0 -1px 0 #b91c1c`
    : `${drop}, inset 0 2px 0 rgba(254, 202, 202, 0.45), inset 0 -3px 0 #b91c1c`;
};

const getCtaPalette = (
  tone: 'emerald' | 'crimson' | 'amber' | 'cyan',
): string => {
  if (tone === 'crimson') {
    return 'bg-[#ef4444] hover:bg-[#f87171] text-[#ffffff] border-[#0f172a]';
  }
  if (tone === 'amber') {
    return 'bg-[#fbbf24] hover:bg-[#fcd34d] text-[#0f172a] border-[#0f172a]';
  }
  if (tone === 'cyan') {
    return 'bg-[rgba(15,23,42,0.96)] hover:bg-[#1e293b] text-[#ffffff] border-[#fbbf24]';
  }
  return 'bg-[#10b981] hover:bg-[#34d399] text-[#ffffff] border-[#0f172a]';
};

// ============================================================================
// COALESCED VIEWPORT RESIZE OBSERVER (ZERO RESIZEOBSERVER FEEDBACK LOOPS)
// ============================================================================
// Observes ONLY the stable outer viewport root (`document.documentElement`),
// coalescing all ResizeObserver / resize / orientationchange events into a
// single `requestAnimationFrame` callback (canceling any pending RAF on
// subsequent notifications and on cleanup).

const viewportResizeListeners = new Set<() => void>();
let sharedViewportRo: ResizeObserver | null = null;
let sharedViewportRafId = 0;

function scheduleSharedViewportNotify(): void {
  if (sharedViewportRafId) {
    cancelAnimationFrame(sharedViewportRafId);
  }
  sharedViewportRafId = requestAnimationFrame(() => {
    sharedViewportRafId = 0;
    viewportResizeListeners.forEach((fn) => fn());
  });
}

function subscribeViewportResize(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  viewportResizeListeners.add(listener);

  if (viewportResizeListeners.size === 1) {
    window.addEventListener('resize', scheduleSharedViewportNotify);
    window.addEventListener('orientationchange', scheduleSharedViewportNotify);
    if (
      typeof ResizeObserver !== 'undefined' &&
      typeof document !== 'undefined' &&
      document.documentElement
    ) {
      sharedViewportRo = new ResizeObserver(scheduleSharedViewportNotify);
      sharedViewportRo.observe(document.documentElement);
    }
  }

  return () => {
    viewportResizeListeners.delete(listener);
    if (viewportResizeListeners.size === 0) {
      if (sharedViewportRafId) {
        cancelAnimationFrame(sharedViewportRafId);
        sharedViewportRafId = 0;
      }
      window.removeEventListener('resize', scheduleSharedViewportNotify);
      window.removeEventListener(
        'orientationchange',
        scheduleSharedViewportNotify,
      );
      sharedViewportRo?.disconnect();
      sharedViewportRo = null;
    }
  };
}

function useStageMetrics(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  stageBoxRef: React.RefObject<HTMLDivElement>,
): {stageSize: {w: number; h: number}; isShortLandscape: boolean} {
  const [stageSize, setStageSize] = useState(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      return {w: rect.width, h: rect.height};
    }
    return {w: 540, h: 960};
  });
  const [isShortLandscape, setIsShortLandscape] = useState(
    () => typeof window !== 'undefined' && window.innerHeight <= 450,
  );

  useLayoutEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;
    let lastShort: boolean | null = null;

    const applyMetrics = () => {
      if (cancelled) return;
      const nextShort = window.innerHeight <= 450;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetEl = canvasRef.current ?? stageBoxRef.current;
      const rect = targetEl?.getBoundingClientRect();
      const nextW = rect && rect.width > 0 ? rect.width : lastW;
      const nextH = rect && rect.height > 0 ? rect.height : lastH;

      const sizeUnchanged =
        nextW <= 0 ||
        nextH <= 0 ||
        (Math.abs(nextW - lastW) < 0.5 && Math.abs(nextH - lastH) < 0.5);
      const shortUnchanged = lastShort === nextShort;

      if (sizeUnchanged && shortUnchanged && dpr === lastDpr) {
        return;
      }

      lastDpr = dpr;
      if (!shortUnchanged) {
        lastShort = nextShort;
        setIsShortLandscape(nextShort);
      }
      if (!sizeUnchanged) {
        lastW = nextW;
        lastH = nextH;
        setStageSize((prev) =>
          Math.abs(prev.w - nextW) < 0.5 && Math.abs(prev.h - nextH) < 0.5
            ? prev
            : {w: nextW, h: nextH},
        );
      }
    };

    const scheduleSync = () => {
      if (cancelled) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        applyMetrics();
      });
    };

    applyMetrics();
    const unsubscribe = subscribeViewportResize(scheduleSync);

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      unsubscribe();
    };
  }, [canvasRef, stageBoxRef]);

  return {stageSize, isShortLandscape};
}

/**
 * Hotfix 9A + 11A-1 Global Zero-Truncation Fitted Text Component (DOM mirror of `drawFittedText`):
 * Measures the rendered width inside its parent container and scales the actual
 * font pixel size down proportionally (down to `minFontSize`, default `13px`) so
 * full, unclipped words ALWAYS fit cleanly inside cards, pills, headers, and CTAs
 * with ZERO `"..."` / `"â€¦"` ellipsis truncation and mobile-first readability!
 */
export const FittedSingleLineText: React.FC<{
  text: string;
  className?: string;
  wrapClassName?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'center' | 'right';
  minFontSize?: number;
  minScale?: number;
}> = ({
  text,
  className = '',
  wrapClassName = '',
  style,
  align = 'left',
  minFontSize = 13,
  minScale = 0.78,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let retriedZero = false;
    let lastW = -1;
    let lastDpr = 0;

    const measure = (force = false) => {
      if (cancelled) return;
      const wrap = wrapRef.current;
      const span = textRef.current;
      if (!wrap || !span) return;

      const avail = wrap.clientWidth;
      if (avail <= 0) {
        if (!retriedZero) {
          retriedZero = true;
          scheduleMeasure(true);
        }
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!force && Math.abs(avail - lastW) < 0.5 && dpr === lastDpr) {
        return;
      }
      lastW = avail;
      lastDpr = dpr;

      // Reset inline overrides to read authentic base CSS font size & natural width
      if (span.style.fontSize !== '') span.style.fontSize = '';
      if (span.style.transform !== '') span.style.transform = '';

      const computedPx = Number.parseFloat(
        window.getComputedStyle(span).fontSize || '16',
      );
      const basePx =
        Number.isFinite(computedPx) && computedPx > 0 ? computedPx : 16;
      const safeMin = Math.max(8, Math.min(basePx, minFontSize));
      const natural = span.scrollWidth;

      if (natural <= avail + 0.5) return;

      let fittedPx = Math.max(
        safeMin,
        Math.min(basePx, Math.floor(basePx * (avail / natural) * 2) / 2),
      );
      span.style.fontSize = `${fittedPx}px`;

      let guard = 0;
      while (
        fittedPx > safeMin &&
        span.scrollWidth > avail + 0.5 &&
        guard < 24
      ) {
        fittedPx = Math.max(safeMin, fittedPx - 0.5);
        span.style.fontSize = `${fittedPx}px`;
        guard += 1;
      }

      const finalW = span.scrollWidth;
      if (finalW > avail + 0.5) {
        const s = Math.max(minScale, avail / finalW);
        span.style.transform = `scaleX(${s})`;
      }
    };

    const scheduleMeasure = (force = false) => {
      if (cancelled) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        measure(force);
      });
    };

    measure(true);
    const fonts = (
      document as Document & {fonts?: {ready?: Promise<unknown>}}
    ).fonts;
    fonts?.ready?.then(() => {
      if (!cancelled) scheduleMeasure(true);
    });

    const unsubscribe = subscribeViewportResize(() => scheduleMeasure(false));

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      unsubscribe();
    };
  }, [text, className, minFontSize, minScale]);

  const justifyClass =
    align === 'center'
      ? 'justify-center'
      : align === 'right'
        ? 'justify-end'
        : 'justify-start';
  const originValue =
    align === 'center'
      ? 'center center'
      : align === 'right'
        ? 'right center'
        : 'left center';

  return (
    <div
      ref={wrapRef}
      className={`w-full min-w-0 overflow-hidden flex items-center ${justifyClass} ${wrapClassName}`}>
      <span
        ref={textRef}
        className={`inline-block whitespace-nowrap ${className}`}
        style={{
          ...style,
          transformOrigin: originValue,
        }}>
        {text}
      </span>
    </div>
  );
};

const AutoFitSingleLineText = FittedSingleLineText;

/**
 * Hotfix 7D + 9A Unified 3-Element Carousel Card Layout (Exact LOCKER ROOM Standard):
 * 1. Left: 64x64 rounded icon box (12px radius, crisp themed vector icon).
 * 2. Right Top: Full, unclipped bold white title (auto-fitting cleanly, zero "...").
 * 3. Right Bottom: ONE single concise Warm Gold (#fbbf24) subtitle pill (zero special chars).
 * Strictly bans floating top-right badges or cramped inline controls.
 */
const UnifiedCarouselCardContent: React.FC<{
  slide: PortraitCarouselSlide;
  compact?: boolean;
}> = ({slide, compact = false}) => {
  const cleanTitle = sanitizeStoryText(slide.title);
  const cleanSubtitle = sanitizeStoryText(slide.subtitle);

  return (
    <>
      <div
        className={`${
          compact
            ? 'w-12 h-12'
            : 'w-[64px] h-[64px] [@media(max-height:450px)]:w-12 [@media(max-height:450px)]:h-12'
        } shrink-0 rounded-[12px] bg-[#1e293b] border-2 border-[#fbbf24]/55 flex items-center justify-center overflow-hidden`}>
        <div
          className={`${
            compact
              ? 'scale-[0.68]'
              : 'scale-[0.8] [@media(max-height:450px)]:scale-[0.68]'
          } flex items-center justify-center`}>
          {slide.renderVisual()}
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-start justify-center text-left">
        <FittedSingleLineText
          text={cleanTitle}
          align="left"
          minFontSize={14}
          className={`${
            compact ? 'text-[18px]' : 'text-[20px]'
          } leading-tight font-extrabold tracking-[0.02em] text-[#ffffff] uppercase`}
          style={crispTextStyle({fontFamily: UI_SANS_FONT})}
        />
        {cleanSubtitle && (
          <div
            className={`${
              compact ? 'mt-1 px-2 py-0.5' : 'mt-1.5 px-2.5 py-0.5'
            } inline-flex items-center rounded-full bg-[#1e293b] border border-[#fbbf24]/75 max-w-full overflow-hidden`}>
            <FittedSingleLineText
              text={cleanSubtitle}
              align="left"
              minFontSize={12}
              className={`${
                compact ? 'text-[12px]' : 'text-[13px]'
              } leading-tight font-bold tracking-[0.04em] uppercase text-[#fbbf24]`}
              style={UNIFIED_CRISP_TEXT_STYLE}
            />
          </div>
        )}
      </div>
    </>
  );
};

// ============================================================================
// TITLE SCREEN OVERLAY (Exact 540x960 Hierarchy + 1:1 Logical Pointer Mapping)
// ============================================================================
// Logical 540x960 layout contract:
//  - Top safe zone:     y: 0..76     (100% clear â€” zero watermarks, zero badges)
//  - Gold Cup Pill:     y: 80..112   (16px bold #0f172a on #fbbf24 pill)
//  - Title Banner:      x: 35..505, y: 118..180 (470x62px crimson #ef4444 single-line banner)
//  - Live Stadium:      y: 192..600  (100% unobstructed wide 0.78x stadium overview)
//  - Best Score Pill:   x: 270, y: 632 (enlarged 185x38px Deep Navy + 2px Gold pill, y: 613..651)
//  - Mode Carousel Row: y: 662..762  (440px bar x:50..490: 52x64 arrows @ y:680..744 + 300x100 card @ y:662..762)
//  - Pagination Dots:   y: 778       (centered slim dots row y: 772..784)
//  - Primary CTA Pill:  x: 130..410, y: 800..864 (sleek 280x64 pill with exact 1:1 hitbox)

export interface TitleScreenOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  slides: PortraitCarouselSlide[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number, direction?: number) => void;
  bestScore: number;
  cupTrophies?: number;
  primaryCtaLabel: string;
  primaryCtaTone?: 'emerald' | 'crimson' | 'amber' | 'cyan';
  primaryCtaTestId?: string;
  primaryCtaRef?: React.RefObject<HTMLButtonElement>;
  onPrimaryCta: () => void;
  keyboardActive?: boolean;
}

export const TitleScreenOverlay: React.FC<TitleScreenOverlayProps> = ({
  canvasRef,
  slides,
  activeIndex,
  onChangeIndex,
  bestScore,
  cupTrophies = 0,
  primaryCtaLabel,
  primaryCtaTone = 'emerald' as const,
  primaryCtaTestId = 'start-button',
  primaryCtaRef,
  onPrimaryCta,
  keyboardActive = true,
}: TitleScreenOverlayProps) => {
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const safeCount = Math.max(1, slides.length);
  const clampedIndex = ((activeIndex % safeCount) + safeCount) % safeCount;
  const currentSlide = slides[clampedIndex];

  // Track exact rendered stage dimensions to scale the 540x960 logical layout 1:1
  const {stageSize, isShortLandscape} = useStageMetrics(canvasRef, stageBoxRef);

  // Press & drag state (unified pointerdown / pointermove / pointerup in 540x960 logical coords)
  const [pressedControl, setPressedControl] = useState<
    'prev' | 'next' | 'cta' | null
  >(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  // Dynamically guarantee single-line fit for "STICKMAN SNOWBALL STRIKERS" inside the 470x62px banner
  const titleTextRef = useRef<HTMLHeadingElement>(null);
  const [titleScaleX, setTitleScaleX] = useState(1);

  useLayoutEffect(() => {
    const measureTitleFit = () => {
      const el = titleTextRef.current;
      if (!el) return;
      const maxInnerW = 444;
      const naturalW = el.scrollWidth;
      if (naturalW > maxInnerW && naturalW > 0) {
        setTitleScaleX(Math.max(0.76, maxInnerW / naturalW));
      } else {
        setTitleScaleX(1);
      }
    };
    measureTitleFit();
    const fonts = (document as Document & {fonts?: {ready?: Promise<unknown>}})
      .fonts;
    let cancelled = false;
    fonts?.ready?.then(() => {
      if (!cancelled) measureTitleFit();
    });
    return () => {
      cancelled = true;
    };
  }, [isShortLandscape]);

  const activePointerIdRef = useRef<number | null>(null);
  const pressKindRef = useRef<'prev' | 'next' | 'cta' | 'drag' | null>(null);
  const dragStartLogicalXRef = useRef(0);
  const lastCtaFireMsRef = useRef(0);
  const lastStepFireMsRef = useRef(0);

  const firePrimaryCtaOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastCtaFireMsRef.current < 220) return;
    lastCtaFireMsRef.current = now;
    onPrimaryCta();
  }, [onPrimaryCta]);

  const stepSlideOnce = useCallback(
    (delta: number) => {
      if (safeCount <= 1) return;
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 90) return;
      lastStepFireMsRef.current = now;
      soundEngine.playCarouselTap();
      const next = (clampedIndex + delta + safeCount) % safeCount;
      onChangeIndex(next, delta);
    },
    [clampedIndex, onChangeIndex, safeCount],
  );

  // Desktop keyboard shortcuts: ArrowLeft / ArrowRight cycle slides, Enter / Space trigger CTA
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepSlideOnce(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepSlideOnce(1);
      } else if (
        e.key === 'Enter' ||
        e.code === 'Enter' ||
        e.key === ' ' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
        firePrimaryCtaOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardActive, firePrimaryCtaOnce, stepSlideOnce]);

  const mapPointerToLogical = useCallback(
    (clientX: number, clientY: number) => {
      const el = canvasRef.current ?? stageBoxRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return clientToLogical(clientX, clientY, rect);
    },
    [canvasRef],
  );

  // Exact 280x64 logical hitbox for centered CTA pill (x: 130..410, y: 800..864)
  const isInsideCta = (lx: number, ly: number, pad = 0) =>
    lx >= 130 - pad && lx <= 410 + pad && ly >= 800 - pad && ly <= 864 + pad;
  // Exact 52x64 arrow hitboxes vertically centered inside y: 662..762 (y: 680..744) flanking the 300x100 card
  const isInsidePrevArrow = (lx: number, ly: number, pad = 10) =>
    lx >= 50 - pad && lx <= 102 + pad && ly >= 680 - pad && ly <= 744 + pad;
  const isInsideNextArrow = (lx: number, ly: number, pad = 10) =>
    lx >= 438 - pad && lx <= 490 + pad && ly >= 680 - pad && ly <= 744 + pad;
  // Strictly restrict carousel drag capture to y: 662..762 (between arrows) â€” NEVER overlaps BEST pill or CTA!
  const isInsideCarouselDragZone = (lx: number, ly: number) =>
    lx >= 112 && lx <= 428 && ly >= 662 && ly <= 762;

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = mapPointerToLogical(e.clientX, e.clientY);
    if (!pt) return;

    // 1. Primary CTA button (exact 280x64 at x: 130..410, y: 800..864) â€” highest priority, never captured by carousel!
    if (isInsideCta(pt.x, pt.y, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'cta';
      setPressedControl('cta');
      return;
    }

    // 2. Left & Right Carousel Arrow buttons (< / >) aligned inside y: 662..762 with comfortable touch padding
    if (isInsidePrevArrow(pt.x, pt.y, 10)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'prev';
      setPressedControl('prev');
      return;
    }
    if (isInsideNextArrow(pt.x, pt.y, 10)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'next';
      setPressedControl('next');
      return;
    }

    // 3. Pagination dots
    if ((e.target as HTMLElement | null)?.closest('[role="tab"]')) {
      return;
    }

    // 4. Carousel swipe drag handler â€” ONLY captures pointer events starting inside y: 662..762!
    if (isInsideCarouselDragZone(pt.x, pt.y)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'drag';
      dragStartLogicalXRef.current = pt.x;
      setDragOffsetX(0);
      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture issues
        }
      }
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = mapPointerToLogical(e.clientX, e.clientY);
    if (!pt) return;

    if (pressKindRef.current === 'drag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      setDragOffsetX(Math.max(-56, Math.min(56, dx * 0.65)));
    } else if (pressKindRef.current === 'cta') {
      setPressedControl(isInsideCta(pt.x, pt.y, 12) ? 'cta' : null);
    } else if (pressKindRef.current === 'prev') {
      setPressedControl(isInsidePrevArrow(pt.x, pt.y, 16) ? 'prev' : null);
    } else if (pressKindRef.current === 'next') {
      setPressedControl(isInsideNextArrow(pt.x, pt.y, 16) ? 'next' : null);
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const kind = pressKindRef.current;
    const pt = mapPointerToLogical(e.clientX, e.clientY);

    activePointerIdRef.current = null;
    pressKindRef.current = null;
    setPressedControl(null);
    setDragOffsetX(0);

    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (!pt || e.type === 'pointercancel') return;

    if (kind === 'cta' && isInsideCta(pt.x, pt.y, 12)) {
      firePrimaryCtaOnce();
    } else if (kind === 'prev' && isInsidePrevArrow(pt.x, pt.y, 16)) {
      stepSlideOnce(-1);
    } else if (kind === 'next' && isInsideNextArrow(pt.x, pt.y, 16)) {
      stepSlideOnce(1);
    } else if (kind === 'drag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      if (Math.abs(dx) >= 34 && safeCount > 1) {
        stepSlideOnce(dx < 0 ? 1 : -1);
      } else if (Math.abs(dx) < 12) {
        firePrimaryCtaOnce();
      }
    }
  };

  if (!currentSlide) return null;

  const ctaPalette = getCtaPalette(primaryCtaTone);
  const cleanCtaLabel = sanitizeStoryText(primaryCtaLabel);

  // Short-landscape mobile fallback (800x360 / 844x390) â€” compact, scrollable, >= 48px controls
  if (isShortLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Stickman Snowball Strikers Title Menu"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-40 flex items-center justify-center p-2 pointer-events-auto">
        <div className="w-[min(94vw,430px)] max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center gap-2 p-2.5 select-none">
          <div
            className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-4 py-1.5 text-center`}>
            <div className="absolute inset-x-3 top-1 h-0.5 rounded-full bg-white/25 pointer-events-none" />
            <h1
              className="text-[20px] leading-none font-extrabold tracking-wide text-[#ffffff] whitespace-nowrap uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              STICKMAN SNOWBALL STRIKERS
            </h1>
          </div>

          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous option"
              onClick={() => stepSlideOnce(-1)}
              className={`shrink-0 w-12 h-14 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 shadow-[0_3px_0_#090d16] flex items-center justify-center touch-none`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15.5 4.5L7.5 12L15.5 19.5"
                  stroke="#fbbf24"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              onClick={firePrimaryCtaOnce}
              className={`flex-1 min-w-0 h-[78px] ${CAROUSEL_CARD_SURFACE_CLASS} rounded-2xl px-3 py-1.5 shadow-[0_3px_0_#090d16] flex items-center gap-2.5 cursor-pointer`}
              style={CAROUSEL_CARD_SURFACE_STYLE}>
              <UnifiedCarouselCardContent slide={currentSlide} compact />
            </div>

            <button
              type="button"
              aria-label="Next option"
              onClick={() => stepSlideOnce(1)}
              className={`shrink-0 w-12 h-14 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 shadow-[0_3px_0_#090d16] flex items-center justify-center touch-none`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M8.5 4.5L16.5 12L8.5 19.5"
                  stroke="#fbbf24"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <button
            ref={primaryCtaRef}
            type="button"
            autoFocus
            data-testid={primaryCtaTestId}
            onClick={firePrimaryCtaOnce}
            className={`w-[86%] min-h-[48px] rounded-full border-2 active:translate-y-0.5 px-5 py-2 flex items-center justify-center ${ctaPalette}`}
            style={{
              boxShadow: getCtaBoxShadow(primaryCtaTone, false),
            }}>
            <AutoFitSingleLineText
              text={cleanCtaLabel}
              align="center"
              minFontSize={15}
              className="text-[19px] leading-none font-extrabold tracking-[0.04em] uppercase"
              style={{
                fontFamily: UI_SANS_FONT,
                ...(primaryCtaTone !== 'amber' ? UNIFIED_CRISP_TEXT_STYLE : {}),
              }}
            />
          </button>
        </div>
      </div>
    );
  }

  const scaleX = stageSize.w / 540;
  const scaleY = stageSize.h / 960;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Stickman Snowball Strikers Title Menu"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none select-none">
      {/* Exact 1:1 9:16 Stage Wrapper Aligned Directly Over the 540x960 Canvas */}
      <div
        ref={stageBoxRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        onLostPointerCapture={handleStagePointerUp}
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
        }}>
        {/* Exact 540x960 Logical Coordinate Surface (1:1 pixel fidelity on every viewport & DPR) */}
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: '540px',
            height: '960px',
            transform: `scale(${scaleX}, ${scaleY})`,
          }}>
          {/* TOP 76px SAFE ZONE (y: 0..76): 100% Clear â€” Zero headers, badges, or text */}

          {/* LARGER GOLD "2027 HOLIDAY CUP" PILL (16px bold #0f172a on #fbbf24, centered at x: 270, y: 80) */}
          <div
            className="absolute inset-x-0 flex items-center justify-center pointer-events-none"
            style={{top: '80px', height: '32px'}}>
            <div
              className="inline-flex items-center gap-2 bg-[#fbbf24] text-[#0f172a] border-2 border-[#0f172a] rounded-full px-5 py-1 text-[16px] leading-none font-extrabold tracking-[0.06em] uppercase shadow-[0_3px_0_#0f172a]"
              style={{fontFamily: UI_SANS_FONT}}>
              <span aria-hidden="true">&#9733;</span>
              <span>2027 HOLIDAY CUP</span>
              <span aria-hidden="true">&#9733;</span>
            </div>
          </div>

          {/* SLEEK SINGLE-LINE CRIMSON TITLE BANNER (470x62px centered at x: 270 -> left: 35px, top: 118px; 28px+ Impact banner) */}
          <div
            className={`absolute pointer-events-none ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-3 flex items-center justify-center overflow-hidden`}
            style={{
              left: '35px',
              top: '118px',
              width: '470px',
              height: '62px',
            }}>
            <div className="absolute inset-x-4 top-1.5 h-1 rounded-full bg-white/25 pointer-events-none" />
            <h1
              ref={titleTextRef}
              className="whitespace-nowrap font-normal uppercase text-[#ffffff] text-[29px] leading-none tracking-[0.03em] origin-center"
              style={bannerTextStyle({
                transform:
                  titleScaleX < 1 ? `scaleX(${titleScaleX})` : undefined,
              })}>
              STICKMAN SNOWBALL STRIKERS
            </h1>
          </div>

          {/* WIDE-OPEN LIVE WINTER STADIUM WINDOW (y: 192..600): 100% Unobstructed */}

          {/* ENLARGED BEST SCORE PILL (185x38px centered at x: 270, y: 632 -> y: 613..651) DIRECTLY ABOVE CAROUSEL */}
          <div
            className="absolute inset-x-0 flex items-center justify-center gap-2 pointer-events-none"
            style={{top: '613px', height: '38px'}}>
            <div
              className={`inline-flex items-center justify-center gap-2 ${UNIFIED_PILL_CLASS} rounded-full px-4 text-[15px] leading-none font-extrabold tracking-[0.05em] shadow-[0_3px_0_#090d16]`}
              style={{
                ...UNIFIED_PILL_STYLE,
                fontFamily: UI_SANS_FONT,
                minWidth: '185px',
                height: '38px',
              }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true">
                <path
                  d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4ZM7 6H4C4 9 5.5 11 7.5 11M17 6H20C20 9 18.5 11 16.5 11M12 15V19M8.5 19H15.5"
                  stroke="#fbbf24"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                className="text-[#ffffff] font-bold"
                style={UNIFIED_CRISP_TEXT_STYLE}>
                BEST
              </span>
              <span
                className="text-[#fbbf24] font-extrabold"
                style={UNIFIED_CRISP_TEXT_STYLE}>
                {bestScore}
              </span>
            </div>
            {cupTrophies > 0 && (
              <div
                className={`inline-flex items-center justify-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-4 text-[16px] leading-none font-bold tracking-[0.06em] shadow-[0_3px_0_#090d16]`}
                style={{
                  ...UNIFIED_PILL_STYLE,
                  height: '38px',
                }}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true">
                  <path
                    d="M6 4H18V10C18 13.3 15.3 16 12 16C8.7 16 6 13.3 6 10V4Z"
                    fill="#fbbf24"
                    stroke="#fbbf24"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M12 16V20M8 20H16"
                    stroke="#fbbf24"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  className="text-[#ffffff] font-bold"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  CUPS
                </span>
                <span
                  className="text-[#fbbf24] font-extrabold"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  &times;{cupTrophies}
                </span>
              </div>
            )}
          </div>

          {/* PROPORTIONAL MODE CAROUSEL ROW (x: 50..490, total width: 440px, y: 662..762) */}
          {/* Left Arrow Button (<): 52x64px vertically centered inside y: 662..762 at x: 50, y: 680 */}
          <button
            type="button"
            aria-label="Previous mode"
            disabled={safeCount <= 1}
            onClick={(e) => {
              e.currentTarget.blur();
              stepSlideOnce(-1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] disabled:opacity-35 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '50px',
              top: '680px',
              width: '52px',
              height: '64px',
              transform:
                pressedControl === 'prev'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'prev'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true">
              <path
                d="M15.5 4.5L7.5 12L15.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Center Focused Mode Card: 300x100px at x: 120, y: 662..762 (Strict 3-Element Layout, Zero Truncation) */}
          <div
            className={`absolute ${CAROUSEL_CARD_SURFACE_CLASS} rounded-2xl px-3 py-2 gap-3 shadow-[0_4px_0_#090d16] flex items-center cursor-grab active:cursor-grabbing transition-transform duration-100 touch-none overflow-hidden`}
            style={{
              ...CAROUSEL_CARD_SURFACE_STYLE,
              left: '120px',
              top: '662px',
              width: '300px',
              height: '100px',
              transform:
                dragOffsetX !== 0 ? `translateX(${dragOffsetX}px)` : undefined,
            }}>
            <UnifiedCarouselCardContent slide={currentSlide} />
          </div>

          {/* Right Arrow Button (>): 52x64px vertically centered inside y: 662..762 at x: 438, y: 680 */}
          <button
            type="button"
            aria-label="Next mode"
            disabled={safeCount <= 1}
            onClick={(e) => {
              e.currentTarget.blur();
              stepSlideOnce(1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] disabled:opacity-35 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '438px',
              top: '680px',
              width: '52px',
              height: '64px',
              transform:
                pressedControl === 'next'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'next'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true">
              <path
                d="M8.5 4.5L16.5 12L8.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Slim Pagination Dots (â— â—‹ â—‹ â—‹) Centered at y: 778 (y: 772..784) */}
          {safeCount > 1 && (
            <div
              className="absolute inset-x-0 flex items-center justify-center gap-2.5"
              style={{top: '772px', height: '12px'}}
              role="tablist"
              aria-label="Game modes">
              {slides.map((s, idx) => {
                const active = idx === clampedIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={s.title}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.currentTarget.blur();
                      if (!active) {
                        soundEngine.playCarouselTap();
                        onChangeIndex(idx, idx > clampedIndex ? 1 : -1);
                      }
                    }}
                    className={`h-[10px] rounded-full border-2 transition-all cursor-pointer ${
                      active
                        ? 'w-[28px] bg-[#fbbf24] border-[#0f172a]'
                        : 'w-[10px] bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/75 hover:bg-[#1e293b]'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* TRIMMED PRIMARY CTA PILL (280x64px centered at x:270 -> x:130..410, y:800..864) */}
          <button
            ref={primaryCtaRef}
            type="button"
            autoFocus
            data-testid={primaryCtaTestId}
            onClick={(e) => {
              e.stopPropagation();
              firePrimaryCtaOnce();
            }}
            className={`absolute rounded-full border-2 px-5 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${ctaPalette}`}
            style={{
              left: '130px',
              top: '800px',
              width: '280px',
              height: '64px',
              transform:
                pressedControl === 'cta'
                  ? 'translateY(3px) scale(0.975)'
                  : 'translateY(0px)',
              boxShadow: getCtaBoxShadow(
                primaryCtaTone,
                pressedControl === 'cta',
              ),
            }}>
            <AutoFitSingleLineText
              text={cleanCtaLabel}
              align="center"
              minFontSize={16}
              className="text-[20px] leading-none font-extrabold tracking-[0.04em] uppercase"
              style={{
                fontFamily: UI_SANS_FONT,
                ...(primaryCtaTone !== 'amber' ? UNIFIED_CRISP_TEXT_STYLE : {}),
              }}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// REUSABLE PORTRAIT CAROUSEL COMPONENT (Locker Room, Pause, Summary, Victory)
// ============================================================================

export interface PortraitCarouselProps {
  slides: PortraitCarouselSlide[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  primaryCtaLabel: string;
  primaryCtaTone?: 'emerald' | 'crimson' | 'amber' | 'cyan';
  primaryCtaTestId?: string;
  primaryCtaRef?: React.RefObject<HTMLButtonElement>;
  onPrimaryCta: () => void;
  keyboardActive?: boolean;
}

export const PortraitCarousel: React.FC<PortraitCarouselProps> = ({
  slides,
  activeIndex,
  onChangeIndex,
  primaryCtaLabel,
  primaryCtaTone = 'emerald' as const,
  primaryCtaTestId,
  primaryCtaRef,
  onPrimaryCta,
  keyboardActive = true,
}: PortraitCarouselProps) => {
  const safeCount = Math.max(1, slides.length);
  const clampedIndex = ((activeIndex % safeCount) + safeCount) % safeCount;
  const currentSlide = slides[clampedIndex];

  // Unified pointer swipe state directly on the carousel card
  const dragPointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const lastCtaFireMsRef = useRef(0);
  const lastStepFireMsRef = useRef(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [pressedBtn, setPressedBtn] = useState<'prev' | 'next' | 'cta' | null>(
    null,
  );

  const firePrimaryCtaOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastCtaFireMsRef.current < 220) return;
    lastCtaFireMsRef.current = now;
    if (currentSlide?.onAction) {
      currentSlide.onAction();
    } else {
      onPrimaryCta();
    }
  }, [currentSlide, onPrimaryCta]);

  const stepSlide = useCallback(
    (delta: number) => {
      if (safeCount <= 1) return;
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 90) return;
      lastStepFireMsRef.current = now;
      soundEngine.playCarouselTap();
      const next = (clampedIndex + delta + safeCount) % safeCount;
      onChangeIndex(next);
    },
    [clampedIndex, onChangeIndex, safeCount],
  );

  // Desktop keyboard shortcuts: ArrowLeft / ArrowRight cycle carousel, Enter / Space trigger CTA
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepSlide(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepSlide(1);
      } else if (
        e.key === 'Enter' ||
        e.code === 'Enter' ||
        e.key === ' ' ||
        e.code === 'Space'
      ) {
        const active = document.activeElement;
        if (
          active instanceof HTMLButtonElement &&
          active.dataset.slideAction === 'true'
        ) {
          return;
        }
        e.preventDefault();
        firePrimaryCtaOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardActive, firePrimaryCtaOnce, stepSlide]);

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow inner action buttons to receive clean taps without hijacking pointer capture
    if ((e.target as HTMLElement | null)?.closest('button')) return;
    dragPointerIdRef.current = e.pointerId;
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    setDragOffsetX(0);
    if (e.currentTarget.isConnected) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failures on synthetic pointers
      }
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - dragStartXRef.current;
    const dy = e.clientY - dragStartYRef.current;
    if (Math.abs(dx) > Math.abs(dy) * 0.8) {
      setDragOffsetX(Math.max(-64, Math.min(64, dx * 0.65)));
    }
  };

  const finishCardSwipe = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragPointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - dragStartXRef.current;
    dragPointerIdRef.current = null;
    setDragOffsetX(0);
    if (e.type === 'pointercancel') return;
    if (Math.abs(dx) >= 34 && safeCount > 1) {
      stepSlide(dx < 0 ? 1 : -1);
    } else if (Math.abs(dx) < 12) {
      firePrimaryCtaOnce();
    }
  };

  if (!currentSlide) return null;

  const ctaPalette = getCtaPalette(primaryCtaTone);
  const resolvedCtaLabel = sanitizeStoryText(
    currentSlide.actionLabel || primaryCtaLabel,
  );

  return (
    <div className="w-full flex flex-col items-center gap-2.5 [@media(max-height:450px)]:gap-1.5 select-none">
      {/* Carousel Row: â—€ Arrow (>= 52x52px) + Strict 3-Element Focused Card + â–¶ Arrow (>= 52x52px) */}
      <div className="w-full max-w-[440px] flex items-center justify-between gap-2.5">
        <button
          type="button"
          aria-label="Previous option"
          disabled={safeCount <= 1}
          onPointerDown={() => setPressedBtn('prev')}
          onPointerUp={(e) => {
            setPressedBtn(null);
            e.currentTarget.blur();
            stepSlide(-1);
          }}
          onPointerCancel={() => setPressedBtn(null)}
          onClick={(e) => {
            e.currentTarget.blur();
            stepSlide(-1);
          }}
          className={`shrink-0 w-[52px] h-[64px] min-w-[52px] min-h-[52px] [@media(max-height:450px)]:h-[52px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] disabled:opacity-35 shadow-[0_4px_0_#090d16] flex items-center justify-center transition-transform touch-none cursor-pointer ${
            pressedBtn === 'prev' ? 'translate-y-0.5' : ''
          }`}
          style={UNIFIED_PILL_STYLE}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true">
            <path
              d="M15.5 4.5L7.5 12L15.5 19.5"
              stroke="#fbbf24"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Focused Swipeable Carousel Card (Exact LOCKER ROOM 3-Element Standard, Zero Truncation) */}
        <div
          onPointerDown={handleCardPointerDown}
          onPointerMove={handleCardPointerMove}
          onPointerUp={finishCardSwipe}
          onPointerCancel={finishCardSwipe}
          onLostPointerCapture={finishCardSwipe}
          className={`flex-1 min-w-0 h-[100px] [@media(max-height:450px)]:h-[78px] ${CAROUSEL_CARD_SURFACE_CLASS} rounded-2xl px-3 py-2 [@media(max-height:450px)]:py-1.5 gap-3 shadow-[0_4px_0_#090d16] flex items-center cursor-grab active:cursor-grabbing touch-none transition-transform duration-100 overflow-hidden`}
          style={{
            ...CAROUSEL_CARD_SURFACE_STYLE,
            transform:
              dragOffsetX !== 0 ? `translateX(${dragOffsetX}px)` : undefined,
          }}>
          <UnifiedCarouselCardContent slide={currentSlide} />
        </div>

        <button
          type="button"
          aria-label="Next option"
          disabled={safeCount <= 1}
          onPointerDown={() => setPressedBtn('next')}
          onPointerUp={(e) => {
            setPressedBtn(null);
            e.currentTarget.blur();
            stepSlide(1);
          }}
          onPointerCancel={() => setPressedBtn(null)}
          onClick={(e) => {
            e.currentTarget.blur();
            stepSlide(1);
          }}
          className={`shrink-0 w-[52px] h-[64px] min-w-[52px] min-h-[52px] [@media(max-height:450px)]:h-[52px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] disabled:opacity-35 shadow-[0_4px_0_#090d16] flex items-center justify-center transition-transform touch-none cursor-pointer ${
            pressedBtn === 'next' ? 'translate-y-0.5' : ''
          }`}
          style={UNIFIED_PILL_STYLE}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true">
            <path
              d="M8.5 4.5L16.5 12L8.5 19.5"
              stroke="#fbbf24"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* Pagination Dots (â— â—‹ â—‹) */}
      {safeCount > 1 && (
        <div
          className="flex items-center justify-center gap-2 py-0.5"
          role="tablist"
          aria-label="Carousel pages">
          {slides.map((s, idx) => {
            const active = idx === clampedIndex;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={s.title}
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (!active) {
                    soundEngine.playCarouselTap();
                    onChangeIndex(idx);
                  }
                }}
                className={`h-2.5 rounded-full border-2 transition-all cursor-pointer ${
                  active
                    ? 'w-7 bg-[#fbbf24] border-[#0f172a]'
                    : 'w-2.5 bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/75 hover:bg-[#1e293b]'
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Unified Primary Thumb-Zone Emerald CTA Pill (280x64px standard, auto-fitted unclipped text) */}
      <button
        ref={primaryCtaRef}
        type="button"
        autoFocus
        data-testid={primaryCtaTestId}
        onPointerDown={(e) => {
          e.stopPropagation();
          setPressedBtn('cta');
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          setPressedBtn(null);
          firePrimaryCtaOnce();
        }}
        onPointerCancel={() => setPressedBtn(null)}
        onClick={(e) => {
          e.stopPropagation();
          firePrimaryCtaOnce();
        }}
        className={`w-[280px] max-w-[86%] h-[64px] min-h-[54px] [@media(max-height:450px)]:h-[48px] [@media(max-height:450px)]:min-h-[48px] rounded-full border-2 px-5 flex items-center justify-center transition-transform touch-none cursor-pointer ${ctaPalette} ${
          pressedBtn === 'cta' ? 'translate-y-0.5' : ''
        }`}
        style={{
          boxShadow: getCtaBoxShadow(primaryCtaTone, pressedBtn === 'cta'),
        }}>
        <AutoFitSingleLineText
          text={resolvedCtaLabel}
          align="center"
          minFontSize={16}
          className="text-[20px] [@media(max-height:450px)]:text-[18px] leading-none font-extrabold tracking-[0.04em] uppercase"
          style={{
            fontFamily: UI_SANS_FONT,
            ...(primaryCtaTone !== 'amber' ? UNIFIED_CRISP_TEXT_STYLE : {}),
          }}
        />
      </button>
    </div>
  );
};

export const ResumeMatchPlayIcon: React.FC = () => (
  <svg width="64" height="58" viewBox="0 0 64 58" fill="none" aria-hidden="true">
    {/* Cel-Shaded Deep Navy & Gold Winter Crest Circle */}
    <circle
      cx="32"
      cy="29"
      r="24"
      fill="#0f172a"
      stroke="#fbbf24"
      strokeWidth="3.2"
    />
    <circle
      cx="32"
      cy="29"
      r="19"
      fill="#1e293b"
      stroke="#0f172a"
      strokeWidth="2"
    />
    {/* Crisp Emerald Forward Play Triangle */}
    <path
      d="M25 18.5L45 29L25 39.5V18.5Z"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Subtle Crisp Highlight & Snow Sparkle */}
    <path
      d="M28 22.5L39 28.2L28 28.2V22.5Z"
      fill="#6ee7b7"
      opacity="0.7"
    />
    <circle cx="17" cy="17" r="2.2" fill="#fbbf24" />
    <circle cx="48" cy="40" r="2" fill="#fef08a" />
  </svg>
);

// ============================================================================
// CEL-SHADED ANIMATED SLIDE VISUALS (Zero Text Walls â€” Pure Visual Feedback)
// ============================================================================

export const CareerSeasonsIcon: React.FC = () => (
  <svg width="68" height="58" viewBox="0 0 68 58" fill="none" aria-hidden="true">
    {/* Golden League Shield Crest */}
    <path
      d="M34 5L54 12V28C54 40 45.5 48.5 34 53C22.5 48.5 14 40 14 28V12L34 5Z"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M34 10L49 15.5V27.5C49 36.8 42.5 43.6 34 47.4C25.5 43.6 19 36.8 19 27.5V15.5L34 10Z"
      fill="#0f172a"
    />
    {/* 4-Realm Horizon Peaks & Emerald Pitch Strip */}
    <path
      d="M20 32L27 21L33 28L40 19L48 32H20Z"
      fill="#38bdf8"
      stroke="#0f172a"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M27 21L24 26L30 26Z M40 19L37 24L43 24Z" fill="#ffffff" />
    <path
      d="M21 32H47C45.5 39 40.5 43.5 34 46.2C27.5 43.5 22.5 39 21 32Z"
      fill="#10b981"
    />
    {/* 3 Golden Career Stars */}
    <circle cx="26" cy="17" r="2.2" fill="#fbbf24" />
    <circle cx="34" cy="14.5" r="2.8" fill="#fef08a" />
    <circle cx="42" cy="17" r="2.2" fill="#fbbf24" />
    {/* Crisp "20" Season Badge */}
    <rect
      x="23"
      y="33"
      width="22"
      height="11"
      rx="5.5"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <text
      x="34"
      y="41"
      textAnchor="middle"
      fill="#ffffff"
      fontSize="9"
      fontWeight="900"
      fontFamily={THEME.condensedFont}>
      20S
    </text>
  </svg>
);

export const RoadTo2027Icon: React.FC = () => (
  <svg width="68" height="58" viewBox="0 0 68 58" fill="none" aria-hidden="true">
    {/* Radiant Starlight Midnight Glow */}
    <circle cx="34" cy="26" r="22" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2.4" />
    {/* Mini 2027 Countdown Clocktower Spire */}
    <path
      d="M24 22L34 7L44 22H24Z"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <rect
      x="24"
      y="21"
      width="20"
      height="25"
      rx="2"
      fill="#0f172a"
      stroke="#fbbf24"
      strokeWidth="2.2"
    />
    {/* Illuminated Golden Midnight Clock Face */}
    <circle cx="34" cy="31" r="7.5" fill="#fef9c3" stroke="#fbbf24" strokeWidth="2" />
    <path
      d="M34 31V25.5M34 31L37.5 29"
      stroke="#0f172a"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Golden Road Ribbon Sweeping Forward */}
    <path
      d="M12 52C20 44 26 42 34 42C42 42 48 44 56 52H12Z"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M27 52L32 43H36L41 52H27Z"
      fill="#fbbf24"
    />
    {/* Sparkle Stars Flanking Spire */}
    <circle cx="15" cy="17" r="2.2" fill="#fbbf24" />
    <circle cx="53" cy="15" r="2.4" fill="#fef08a" />
    <circle cx="55" cy="28" r="1.8" fill="#38bdf8" />
  </svg>
);

export const HolidayCupTrophyIcon: React.FC = () => (
  <svg width="64" height="58" viewBox="0 0 64 58" fill="none" aria-hidden="true">
    <path
      d="M17 12H9C9 23 14 29 21 29M47 12H55C55 23 50 29 43 29"
      stroke="#0f172a"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M17 12H9C9 23 14 29 21 29M47 12H55C55 23 50 29 43 29"
      stroke="#facc15"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M18 8H46V23C46 31.5 39.7 38 32 38C24.3 38 18 31.5 18 23V8Z"
      fill="#facc15"
      stroke="#0f172a"
      strokeWidth="3"
    />
    <path d="M23 11H28V29C25 27 23 24 23 20V11Z" fill="#fef08a" />
    <path
      d="M32 14L34.3 18.8L39.6 19.5L35.8 23.2L36.7 28.4L32 25.9L27.3 28.4L28.2 23.2L24.4 19.5L29.7 18.8L32 14Z"
      fill="#dc2626"
      stroke="#0f172a"
      strokeWidth="1.8"
    />
    <rect
      x="28"
      y="38"
      width="8"
      height="9"
      fill="#f59e0b"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
    <rect
      x="20"
      y="46"
      width="24"
      height="8"
      rx="3"
      fill="#dc2626"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
  </svg>
);

export const EndlessFlameIcon: React.FC = () => (
  <svg
    width="58"
    height="58"
    viewBox="0 0 58 58"
    fill="none"
    className="animate-pulse"
    aria-hidden="true">
    <path
      d="M31 6C31 6 45 17 45 32C45 42.5 37.8 51 29 51C20.2 51 13 42.5 13 32C13 24 18 18.5 21 15C21 20 23.5 23 26 23C25 16 27.5 10 31 6Z"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M30 20C30 20 39 27 39 36C39 42.5 34.5 47 29 47C23.5 47 19 42.5 19 36C19 31 22 27.5 24 25.5C24.2 28.5 26 30 27.5 30C27 26 28.5 22.5 30 20Z"
      fill="#facc15"
      stroke="#0f172a"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <circle cx="29" cy="39" r="4.5" fill="#fffbeb" />
  </svg>
);

export const ProfileVaultBadgeIcon: React.FC = () => (
  <svg width="68" height="58" viewBox="0 0 68 58" fill="none" aria-hidden="true">
    {/* Rear Left & Right Profile Cards (3-Slot Vault Motif) */}
    <rect
      x="6"
      y="14"
      width="20"
      height="32"
      rx="5"
      fill="#1e293b"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
    <rect
      x="42"
      y="14"
      width="20"
      height="32"
      rx="5"
      fill="#1e293b"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
    {/* Front Active Golden Shield Crest */}
    <path
      d="M34 6L52 13V28C52 39.5 44.5 47.5 34 52C23.5 47.5 16 39.5 16 28V13L34 6Z"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M34 11L47 16V27.5C47 36.2 41.5 42.6 34 46.2C26.5 42.6 21 36.2 21 27.5V16L34 11Z"
      fill="#0f172a"
    />
    {/* Striker Silhouette Head & Shoulders */}
    <circle cx="34" cy="23.5" r="5.4" fill="#f8fafc" stroke="#fbbf24" strokeWidth="1.8" />
    <path
      d="M25.5 38.5C26.5 32.8 30 30.2 34 30.2C38 30.2 41.5 32.8 42.5 38.5"
      fill="#10b981"
      stroke="#fbbf24"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Tiny Gold Star Accent */}
    <circle cx="34" cy="14" r="2.2" fill="#fbbf24" />
  </svg>
);

export const LockerRoomKitIcon: React.FC = () => (
  <svg width="68" height="58" viewBox="0 0 68 58" fill="none" aria-hidden="true">
    {/* Cel-shaded Holiday Jersey */}
    <path
      d="M17 12L25 8H39L47 12L53 23L45 27L42 22V50H22V22L19 27L11 23L17 12Z"
      fill="#dc2626"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <rect x="22" y="25" width="20" height="8" fill="#facc15" />
    <path
      d="M27 8C28.5 12 35.5 12 37 8"
      stroke="#0f172a"
      strokeWidth="2.5"
      fill="#fffbeb"
    />
    {/* Snowball beside jersey */}
    <circle
      cx="53"
      cy="41"
      r="11"
      fill="#f8fafc"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
    <path
      d="M48 37L53 34L58 37L56 43H50L48 37Z"
      fill="#38bdf8"
      stroke="#0f172a"
      strokeWidth="1.8"
    />
  </svg>
);

export const SpinningSnowballRefreshIcon: React.FC = () => (
  <div className="relative flex items-center justify-center w-14 h-14">
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      className="animate-spin"
      style={{animationDuration: '3.6s'}}
      aria-hidden="true">
      <path
        d="M46 28A18 18 0 1 1 39 13.7"
        stroke="#0f172a"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M46 28A18 18 0 1 1 39 13.7"
        stroke="#38bdf8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M35 8L43 13.5L36 19.5Z"
        fill="#facc15"
        stroke="#0f172a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
    <div className="absolute w-7 h-7 rounded-full bg-white border-[2.5px] border-slate-950 flex items-center justify-center">
      <div className="w-2.5 h-2.5 rounded-full bg-sky-300" />
    </div>
  </div>
);

export const SoundtrackMusicBoxIcon: React.FC<{muted?: boolean}> = ({
  muted = false,
}) => (
  <svg width="68" height="54" viewBox="0 0 68 54" fill="none" aria-hidden="true">
    {/* Cel-Shaded Holiday Music Box Jukebox Arch */}
    <path
      d="M12 46V24C12 12 21 5 34 5C47 5 56 12 56 24V46H12Z"
      fill="#0f172a"
      stroke="#fbbf24"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M17 44V25C17 15.5 24 10 34 10C44 10 51 15.5 51 25V44H17Z"
      fill="#1e293b"
      stroke="#0f172a"
      strokeWidth="2"
    />
    {/* Spinning Golden Record / Crest Disc inside Music Box */}
    <circle
      cx="34"
      cy="25"
      r="11.5"
      fill={muted ? '#475569' : '#fbbf24'}
      stroke="#0f172a"
      strokeWidth="2.4"
    />
    <circle
      cx="34"
      cy="25"
      r="5.2"
      fill={muted ? '#94a3b8' : '#ef4444'}
      stroke="#0f172a"
      strokeWidth="1.8"
    />
    <circle cx="34" cy="25" r="1.8" fill="#ffffff" />
    {/* Musical Eighth-Note Pair Floating Above */}
    <path
      d="M46 19V8L57 6V16"
      stroke={muted ? '#94a3b8' : '#10b981'}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="43.5"
      cy="19"
      r="3.2"
      fill={muted ? '#94a3b8' : '#10b981'}
      stroke="#0f172a"
      strokeWidth="1.6"
    />
    <circle
      cx="54.5"
      cy="16.5"
      r="3.2"
      fill={muted ? '#94a3b8' : '#10b981'}
      stroke="#0f172a"
      strokeWidth="1.6"
    />
    {/* Crisp Speaker Grille Base */}
    <rect
      x="16"
      y="39"
      width="36"
      height="9"
      rx="3"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="2.4"
    />
    <line x1="22" y1="43.5" x2="46" y2="43.5" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const AudioEqualizerBellIcon: React.FC<{muted: boolean}> = ({muted}) => (
  <div className="flex items-end justify-center gap-1.5 h-12">
    {/* Sleigh Bell */}
    <svg width="34" height="36" viewBox="0 0 34 36" fill="none" aria-hidden="true">
      <circle
        cx="17"
        cy="19"
        r="12"
        fill={muted ? '#94a3b8' : '#facc15'}
        stroke="#0f172a"
        strokeWidth="2.8"
      />
      <path
        d="M8 21H26"
        stroke="#0f172a"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="17" cy="21" r="2.6" fill="#0f172a" />
      <path
        d="M13 7C13 4.8 21 4.8 21 7"
        stroke="#0f172a"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {muted && (
        <path
          d="M5 6L29 31"
          stroke="#dc2626"
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
    </svg>
    {/* Equalizer Bars */}
    <div className="flex items-end gap-1 h-10 pb-1">
      {[0.45, 0.9, 0.65, 1.0].map((h, i) => (
        <span
          key={i}
          className={`w-2.5 rounded-t-md border-2 border-slate-950 transition-all ${
            muted ? 'bg-slate-400' : 'bg-emerald-400 animate-bounce'
          }`}
          style={{
            height: muted ? '10px' : `${Math.round(h * 34)}px`,
            animationDelay: `${i * 0.12}s`,
            animationDuration: '0.85s',
          }}
        />
      ))}
    </div>
  </div>
);

export const HighlightsReelIcon: React.FC = () => (
  <svg width="76" height="58" viewBox="0 0 76 58" fill="none" aria-hidden="true">
    {/* Cel-shaded Cinema Film Reel on Left */}
    <circle
      cx="24"
      cy="30"
      r="19"
      fill="#1e293b"
      stroke="#0f172a"
      strokeWidth="3"
    />
    <circle
      cx="24"
      cy="30"
      r="15.5"
      fill="#334155"
      stroke="#fbbf24"
      strokeWidth="2"
    />
    {/* Film reel sprocket holes */}
    <circle cx="24" cy="20" r="3.4" fill="#0f172a" />
    <circle cx="24" cy="40" r="3.4" fill="#0f172a" />
    <circle cx="14.5" cy="25" r="3.4" fill="#0f172a" />
    <circle cx="33.5" cy="25" r="3.4" fill="#0f172a" />
    <circle cx="14.5" cy="35" r="3.4" fill="#0f172a" />
    <circle cx="33.5" cy="35" r="3.4" fill="#0f172a" />
    <circle
      cx="24"
      cy="30"
      r="4.5"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="2"
    />
    {/* Gleaming Play Badge Triangle & Golden Trophy Accent on Right */}
    <path
      d="M44 13H68V26C68 33 62.6 38.5 56 38.5C49.4 38.5 44 33 44 26V13Z"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
    <path d="M48 16H52.5V29C50 27.5 48 25 48 21.5V16Z" fill="#fef08a" />
    {/* Play Triangle stamped inside trophy */}
    <path
      d="M53.5 19.5L61.5 24.5L53.5 29.5V19.5Z"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <rect
      x="52.5"
      y="38.5"
      width="7"
      height="7"
      fill="#f59e0b"
      stroke="#0f172a"
      strokeWidth="2.4"
    />
    <rect
      x="45"
      y="45.5"
      width="22"
      height="7.5"
      rx="2.5"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="2.6"
    />
  </svg>
);

export const FinishRunFlagTrophyIcon: React.FC = () => (
  <svg width="74" height="58" viewBox="0 0 74 58" fill="none" aria-hidden="true">
    {/* Checkered Holiday Finish Flag behind Golden Trophy */}
    <path
      d="M14 9V51"
      stroke="#0f172a"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M14 9V51"
      stroke="#f8fafc"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <circle cx="14" cy="8" r="3.8" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
    <path
      d="M16 11H44L39 20L44 29H16V11Z"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    {/* Crisp checkered finish squares */}
    <rect x="17" y="12" width="7" height="5.5" fill="#0f172a" />
    <rect x="31" y="12" width="7" height="5.5" fill="#0f172a" />
    <rect x="24" y="17.5" width="7" height="5.5" fill="#0f172a" />
    <rect x="17" y="23" width="7" height="5" fill="#0f172a" />
    <rect x="31" y="23" width="7" height="5" fill="#0f172a" />
    {/* Emerald Finish Medal / Mini Trophy on Right */}
    <path
      d="M42 20H37C37 28 40 32 45 32M62 20H67C67 28 64 32 59 32"
      stroke="#0f172a"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M42 20H37C37 28 40 32 45 32M62 20H67C67 28 64 32 59 32"
      stroke="#fbbf24"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M42 17H62V28C62 34 57.6 38.5 52 38.5C46.4 38.5 42 34 42 28V17Z"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
    <path d="M46 19.5H50V31C47.8 29.5 46 27 46 24V19.5Z" fill="#fef08a" />
    <rect
      x="49"
      y="38.5"
      width="6"
      height="6.5"
      fill="#f59e0b"
      stroke="#0f172a"
      strokeWidth="2.4"
    />
    <rect
      x="42"
      y="45"
      width="20"
      height="7"
      rx="2.5"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="2.6"
    />
  </svg>
);

export const MainMenuStadiumIcon: React.FC = () => (
  <svg width="74" height="58" viewBox="0 0 74 58" fill="none" aria-hidden="true">
    {/* Stadium Festive Pennant Flags */}
    <path d="M18 17V6L28 10L18 14" fill="#dc2626" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M56 17V6L46 10L56 14" fill="#facc15" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
    {/* Stadium Roof & Home Arch */}
    <path
      d="M8 28L37 11L66 28H60V50H14V28H8Z"
      fill="#fffbeb"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Cel-Shaded Holiday Red Roof Trim */}
    <path
      d="M8 28L37 11L66 28H57L37 16.5L17 28H8Z"
      fill="#dc2626"
      stroke="#0f172a"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    {/* Pitch Arch Gate */}
    <path
      d="M27 50V36C27 30.5 31.5 27 37 27C42.5 27 47 30.5 47 36V50H27Z"
      fill="#15803d"
      stroke="#0f172a"
      strokeWidth="2.8"
    />
    {/* Mini Goal Frame inside Arch */}
    <path
      d="M32 50V38H42V50"
      stroke="#ffffff"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Gold Star Crest */}
    <circle cx="37" cy="21" r="3" fill="#facc15" stroke="#0f172a" strokeWidth="1.6" />
  </svg>
);

export const NorthWindIcon: React.FC<{enabled: boolean}> = ({enabled}) => (
  <svg width="72" height="58" viewBox="0 0 72 58" fill="none" aria-hidden="true">
    {/* Upper Swirling Alpine Gust */}
    <path
      d="M8 20H46C51.5 20 55 16.5 55 12C55 8 51.5 5 47.5 5C44 5 41.5 7.5 41.5 10.5"
      stroke="#0f172a"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    <path
      d="M8 20H46C51.5 20 55 16.5 55 12C55 8 51.5 5 47.5 5C44 5 41.5 7.5 41.5 10.5"
      stroke={enabled ? '#38bdf8' : '#94a3b8'}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    {/* Middle Strong Crosswind Ribbon */}
    <path
      d="M4 31H56C61.5 31 65 27.5 65 23C65 19.2 62 16.5 58.2 16.5"
      stroke="#0f172a"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    <path
      d="M4 31H56C61.5 31 65 27.5 65 23C65 19.2 62 16.5 58.2 16.5"
      stroke={enabled ? '#e0f2fe' : '#cbd5e1'}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    {/* Lower Curling Gust */}
    <path
      d="M14 42H48C53 42 56.5 45 56.5 49C56.5 52.5 53.5 55 50 55C46.8 55 44.5 52.8 44.5 50"
      stroke="#0f172a"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M14 42H48C53 42 56.5 45 56.5 49C56.5 52.5 53.5 55 50 55C46.8 55 44.5 52.8 44.5 50"
      stroke={enabled ? '#10b981' : '#94a3b8'}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Drifting Snow Flurry Crystals */}
    <circle
      cx="20"
      cy="11"
      r="3.2"
      fill={enabled ? '#fbbf24' : '#cbd5e1'}
      stroke="#0f172a"
      strokeWidth="1.6"
    />
    <circle
      cx="62"
      cy="40"
      r="2.8"
      fill={enabled ? '#ffffff' : '#94a3b8'}
      stroke="#0f172a"
      strokeWidth="1.4"
    />
  </svg>
);

export const ClubhouseLodgeIcon: React.FC = () => (
  <svg width="68" height="58" viewBox="0 0 68 58" fill="none" aria-hidden="true">
    {/* Cel-Shaded Alpine Team Lodge Chimney & Cozy Chimney Puff */}
    <rect
      x="44"
      y="9"
      width="8"
      height="16"
      rx="1.5"
      fill="#7c2d12"
      stroke="#0f172a"
      strokeWidth="2.4"
    />
    <circle cx="49" cy="5.5" r="2.8" fill="#e0f2fe" />
    {/* Timber Clubhouse Lodge Body */}
    <path
      d="M12 27L34 11L56 27V51H12V27Z"
      fill="#92400e"
      stroke="#0f172a"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Crisp Snow-Capped Crimson Lodge Roof */}
    <path
      d="M6 29L34 8L62 29H54L34 14L14 29H6Z"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path
      d="M8 27L34 7.5L60 27"
      stroke="#f8fafc"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Warm Glowing Clubhouse Windows */}
    <rect
      x="17"
      y="33"
      width="10"
      height="10"
      rx="2"
      fill="#fef08a"
      stroke="#0f172a"
      strokeWidth="2.2"
    />
    <rect
      x="41"
      y="33"
      width="10"
      height="10"
      rx="2"
      fill="#fef08a"
      stroke="#0f172a"
      strokeWidth="2.2"
    />
    {/* Emerald Arched Lodge Entry Door */}
    <path
      d="M29 51V37C29 34 31.2 32 34 32C36.8 32 39 34 39 37V51H29Z"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="2.4"
    />
    {/* Golden Team Crest Star Under Gable */}
    <path
      d="M34 17.5L35.7 21L39.5 21.5L36.8 24.1L37.5 27.8L34 26L30.5 27.8L31.2 24.1L28.5 21.5L32.3 21L34 17.5Z"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

export const MovieTheaterMarqueeIcon: React.FC = () => (
  <svg width="68" height="58" viewBox="0 0 68 58" fill="none" aria-hidden="true">
    {/* Cel-Shaded Golden Cinema Clapperboard & Film Reel Emblem */}
    <rect
      x="11"
      y="20"
      width="44"
      height="31"
      rx="5"
      fill="#0f172a"
      stroke="#fbbf24"
      strokeWidth="2.8"
    />
    {/* Angled Top Clapperboard Slate Bar */}
    <path
      d="M11 21L53 13L55 21L13 29L11 21Z"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    {/* Crisp Diagonal Golden Clapper Stripes */}
    <path
      d="M19 19.5L25 18.4L23 27L17 28.2L19 19.5Z M32 17L38 15.9L36 24.5L30 25.6L32 17Z M45 14.5L51 13.4L49 22L43 23.1L45 14.5Z"
      fill="#fbbf24"
    />
    {/* Golden Play Triangle Inside Cinema Frame */}
    <path
      d="M27 30L43 38L27 46V30Z"
      fill="#10b981"
      stroke="#fbbf24"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Mini Spinning Film Reel Accent in Top-Right Corner */}
    <circle cx="54" cy="43" r="10.5" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.4" />
    <circle cx="54" cy="37.5" r="2" fill="#0f172a" />
    <circle cx="54" cy="48.5" r="2" fill="#0f172a" />
    <circle cx="48.5" cy="43" r="2" fill="#0f172a" />
    <circle cx="59.5" cy="43" r="2" fill="#0f172a" />
    <circle cx="54" cy="43" r="2.6" fill="#fbbf24" />
  </svg>
);

export const HowToPlayCodexIcon: React.FC = () => (
  <svg width="68" height="58" viewBox="0 0 68 58" fill="none" aria-hidden="true">
    {/* Cel-Shaded Open Storybook Codex Cover with Gold Trim */}
    <path
      d="M7 14C15 11 25 11 34 16C43 11 53 11 61 14V47C53 44 43 44 34 49C25 44 15 44 7 47V14Z"
      fill="#0f172a"
      stroke="#fbbf24"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Crisp Open Ivory Storybook Pages */}
    <path
      d="M11 16C18 13.5 26 14 33 18.5V44.5C26 40.5 18 40.5 11 43V16Z"
      fill="#f8fafc"
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M57 16C50 13.5 42 14 35 18.5V44.5C42 40.5 50 40.5 57 43V16Z"
      fill="#e0f2fe"
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Left Page Mini Curved Play Diagram */}
    <path
      d="M15 36C17 26 23 23 29 22"
      stroke="#10b981"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeDasharray="3.5 3.5"
    />
    <circle cx="15.5" cy="36" r="2.8" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />
    <circle cx="29" cy="22" r="2.6" fill="#ef4444" stroke="#0f172a" strokeWidth="1.4" />
    {/* Right Page Gold Star Crest & Clean Guide Bars */}
    <path
      d="M46 20L47.6 23.6L51.5 24.1L48.6 26.8L49.4 30.6L46 28.7L42.6 30.6L43.4 26.8L40.5 24.1L44.4 23.6L46 20Z"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <line x1="39" y1="35" x2="53" y2="35" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
    <line x1="41" y1="39.5" x2="51" y2="39.5" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
    {/* Festive Gold Bookmark Ribbon at Center Spine */}
    <path
      d="M31.5 44H36.5V54L34 51.5L31.5 54V44Z"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const KickFootIcon: React.FC<{foot: DominantFoot}> = ({foot}) => {
  const isLeft = foot === 'left';
  const isAuto = foot === 'auto';
  return (
    <svg width="72" height="58" viewBox="0 0 72 58" fill="none" aria-hidden="true">
      {/* Golden Curl Arcs Showing Inside / Outside Boot Whip */}
      {isAuto ? (
        <>
          <path
            d="M12 16C20 7 32 7 38 15"
            stroke="#0f172a"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M12 16C20 7 32 7 38 15"
            stroke="#fbbf24"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M60 16C52 7 40 7 34 15"
            stroke="#0f172a"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M60 16C52 7 40 7 34 15"
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d={isLeft ? 'M54 15C44 6 24 8 15 21' : 'M18 15C28 6 48 8 57 21'}
            stroke="#0f172a"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <path
            d={isLeft ? 'M54 15C44 6 24 8 15 21' : 'M18 15C28 6 48 8 57 21'}
            stroke="#fbbf24"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={isLeft ? 'M14 14L14 23L23 22' : 'M58 14L58 23L49 22'}
            stroke="#fbbf24"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* Cel-Shaded Football Boot Silhouette (mirrored cleanly for LEFT vs RIGHT!) */}
      <g transform={isLeft ? 'translate(72, 0) scale(-1, 1)' : undefined}>
        <path
          d="M14 22H29L33 31L54 34C58 35 60 39 59 44H13C11.5 44 10.5 42.5 11 40.5L14 22Z"
          fill="#ef4444"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Crisp White & Gold Boot Stripes */}
        <path
          d="M27 31L22 42M33 32L29 42M39 33L36 42"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Soleplate & Cleat Studs */}
        <rect
          x="12"
          y="43"
          width="46"
          height="5"
          rx="2.5"
          fill="#0f172a"
        />
        <rect x="16" y="47" width="4.5" height="4.5" rx="1.2" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="27" y="47" width="4.5" height="4.5" rx="1.2" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="40" y="47" width="4.5" height="4.5" rx="1.2" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
        <rect x="50" y="47" width="4.5" height="4.5" rx="1.2" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
      </g>
    </svg>
  );
};

export const WingmanAssistIcon: React.FC<{enabled: boolean}> = ({enabled}) => (
  <svg width="72" height="58" viewBox="0 0 72 58" fill="none" aria-hidden="true">
    {/* Synergy Pass Arc Linking Striker (Gold) to Wingman (Cyan) */}
    <path
      d="M17 38C24 14 48 12 55 24"
      stroke="#0f172a"
      strokeWidth="6.5"
      strokeLinecap="round"
    />
    <path
      d="M17 38C24 14 48 12 55 24"
      stroke={enabled ? '#38bdf8' : '#94a3b8'}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M20 42C32 48 48 44 56 32"
      stroke="#0f172a"
      strokeWidth="5.5"
      strokeLinecap="round"
    />
    <path
      d="M20 42C32 48 48 44 56 32"
      stroke={enabled ? '#fbbf24' : '#cbd5e1'}
      strokeWidth="2.8"
      strokeLinecap="round"
    />

    {/* Striker Gold Foot Ring & Emblem (Left) */}
    <ellipse
      cx="18"
      cy="44"
      rx="11"
      ry="4.5"
      fill="#0f172a"
      stroke={enabled ? '#fbbf24' : '#94a3b8'}
      strokeWidth="2.6"
    />
    <circle
      cx="18"
      cy="28"
      r="7.5"
      fill={enabled ? '#fbbf24' : '#cbd5e1'}
      stroke="#0f172a"
      strokeWidth="2.6"
    />
    <circle cx="18" cy="28" r="3" fill="#ffffff" />

    {/* AI Wingman Pulsing Cyan Ring & Emblem (Right) */}
    <ellipse
      cx="54"
      cy="39"
      rx="11.5"
      ry="4.8"
      fill="#0f172a"
      stroke={enabled ? '#38bdf8' : '#94a3b8'}
      strokeWidth="2.6"
    />
    <circle
      cx="54"
      cy="22"
      r="8"
      fill={enabled ? '#38bdf8' : '#94a3b8'}
      stroke="#0f172a"
      strokeWidth="2.6"
    />
    <circle cx="54" cy="22" r="3.2" fill="#e0f2fe" />

    {/* Center Synergy Twin-Fireball Spark Star */}
    <path
      d="M36 9L38.4 14.8L44.5 16L39.6 19.8L41 25.6L36 22.4L31 25.6L32.4 19.8L27.5 16L33.6 14.8L36 9Z"
      fill={enabled ? '#fbbf24' : '#cbd5e1'}
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShotAssistGuideIcon: React.FC<{enabled: boolean}> = ({enabled}) => (
  <svg width="116" height="54" viewBox="0 0 116 54" fill="none" aria-hidden="true">
    {/* Mini goal frame */}
    <path
      d="M28 16V6H88V16"
      stroke="#0f172a"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M28 16V6H88V16"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Dotted curved trajectory ribbon */}
    <path
      d="M58 46C34 38 30 22 76 11"
      stroke={enabled ? '#0f172a' : '#94a3b8'}
      strokeWidth="6"
      strokeLinecap="round"
      strokeDasharray="6 6"
    />
    <path
      d="M58 46C34 38 30 22 76 11"
      stroke={enabled ? '#facc15' : '#cbd5e1'}
      strokeWidth="3"
      strokeLinecap="round"
      strokeDasharray="6 6"
    />
    {/* Target bullseye */}
    <circle
      cx="78"
      cy="11"
      r="6"
      fill={enabled ? '#dc2626' : '#94a3b8'}
      stroke="#0f172a"
      strokeWidth="2"
    />
    {/* Snowball */}
    <circle
      cx="58"
      cy="46"
      r="6"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="2.2"
    />
  </svg>
);

/**
 * Live miniature animated S-Curve pointer demo (Slide 4 in Pause Carousel).
 * Purely visual â€” ZERO text paragraphs!
 */
export const SwipeCurveVisualDemo: React.FC = () => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 0.62) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Cubic S-curve from bottom penalty spot (86, 62) bending left then right into top bin (118, 14)
  const drawT = Math.min(1, phase / 0.72);
  const evalSCurve = (u: number) => {
    const x0 = 86;
    const y0 = 60;
    const x1 = 36;
    const y1 = 44;
    const x2 = 144;
    const y2 = 28;
    const x3 = 120;
    const y3 = 14;
    const omt = 1 - u;
    return {
      x:
        omt * omt * omt * x0 +
        3 * omt * omt * u * x1 +
        3 * omt * u * u * x2 +
        u * u * u * x3,
      y:
        omt * omt * omt * y0 +
        3 * omt * omt * u * y1 +
        3 * omt * u * u * y2 +
        u * u * u * y3,
    };
  };

  const ptr = evalSCurve(drawT);
  const keeperX = 86 - Math.sin(Math.min(1, phase * 1.4) * Math.PI) * 20;
  const flashTopBin = phase > 0.68;

  const trailPts: string[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * drawT;
    const p = evalSCurve(u);
    trailPts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  }

  return (
    <svg
      width="172"
      height="70"
      viewBox="0 0 172 70"
      fill="none"
      className="rounded-xl border-2 border-slate-950 bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-600"
      aria-hidden="true">
      {/* Mini Pitch */}
      <rect x="0" y="24" width="172" height="46" fill="#15803d" />
      <rect x="0" y="34" width="172" height="10" fill="#166534" />
      <rect x="0" y="54" width="172" height="10" fill="#166534" />
      {/* Mini Goal Frame */}
      <rect
        x="42"
        y="7"
        width="88"
        height="21"
        fill="rgba(15,23,42,0.22)"
        stroke="#0f172a"
        strokeWidth="3.5"
      />
      <path
        d="M42 28V7H130V28"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Top-Bin Target */}
      <circle
        cx="120"
        cy="14"
        r={flashTopBin ? 7 : 5}
        fill={flashTopBin ? '#facc15' : '#dc2626'}
        stroke="#0f172a"
        strokeWidth="1.8"
      />
      {/* Mini Diving Keeper */}
      <g transform={`translate(${keeperX.toFixed(1)}, 20)`}>
        <circle
          cx="0"
          cy="-4"
          r="4"
          fill="#fef3c7"
          stroke="#0f172a"
          strokeWidth="1.5"
        />
        <rect
          x="-5"
          y="0"
          width="10"
          height="9"
          rx="2"
          fill="#0f766e"
          stroke="#0f172a"
          strokeWidth="1.5"
        />
        <circle cx="-7" cy="2" r="2.5" fill="#ef4444" stroke="#0f172a" strokeWidth="1.2" />
        <circle cx="7" cy="2" r="2.5" fill="#ef4444" stroke="#0f172a" strokeWidth="1.2" />
      </g>
      {/* Full S-curve dotted guide */}
      <path
        d="M86 60 C36 44 144 28 120 14"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="2.5"
        strokeDasharray="4 4"
      />
      {/* Active glowing drawn S-curve ribbon */}
      {trailPts.length >= 2 && (
        <>
          <polyline
            points={trailPts.join(' ')}
            stroke="#0f172a"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={trailPts.join(' ')}
            stroke="#e879f9"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {/* Penalty Spot Snowball */}
      <circle
        cx="86"
        cy="60"
        r="5"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2"
      />
      {/* Glowing Pointer Ring */}
      <circle
        cx={ptr.x}
        cy={ptr.y}
        r="8.5"
        fill="rgba(250,204,21,0.35)"
        stroke="#facc15"
        strokeWidth="2.2"
      />
      <circle
        cx={ptr.x}
        cy={ptr.y}
        r="3.8"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="1.8"
      />
    </svg>
  );
};

// ============================================================================
// PHASE 5A: LIVE-PREVIEW 9:16 TWO-TIER CAROUSEL LOCKER ROOM (STATE_LOCKER_ROOM)
// ============================================================================
// Strict 540x960 Portrait Layout Contract:
//  - Top 76px Safe Zone:   y: 0..76     (100% clear)
//  - GOLD Pill (+ Trophy): y: 92        (Deep Alpine Navy #0f172a, 2px #fbbf24 border)
//  - Live Pitch Preview:   y: 170..470  (centered 1.30x striker from headgear to cleats juggling active ball; zero flagpole)
//  - Row 1 Category Bar:   y: 555       (3 tabs: JERSEYS, HEADGEAR, BALL SKINS; isolated drag zone y: 545..615)
//  - Row 2 Item Showcase:  y: 635..795  (isolated drag zone y: 635..795 + pagination dots @ y: 778)
//  - Primary Action Pill:  280x62px @ x: 130..410, y: 830..892 (EQUIPPED / EQUIP / UNLOCK)
//  - Sleek BACK Pill:      180x44px @ x: 180..360, y: 904..948 (cleanly inside 960px bottom edge)

const LockerGoldCoinIcon: React.FC<{size?: number}> = ({size = 14}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 18 18"
    fill="none"
    className="shrink-0"
    aria-hidden="true">
    <circle
      cx="9"
      cy="9"
      r="7.4"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <circle cx="9" cy="9" r="3.8" fill="#fef08a" />
  </svg>
);

const CategoryMiniIcon: React.FC<{category: LockerTabId}> = ({
  category,
}) => {
  if (category === 'jersey') {
    return (
      <svg width="24" height="22" viewBox="0 0 28 26" fill="none" aria-hidden="true">
        <path
          d="M6 4L10 2H18L22 4L26 10L21 12L19 9V24H9V9L7 12L2 10L6 4Z"
          fill="#ef4444"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="9.5" y="11" width="9" height="4" fill="#fbbf24" />
      </svg>
    );
  }
  if (category === 'hat') {
    return (
      <svg width="24" height="22" viewBox="0 0 28 24" fill="none" aria-hidden="true">
        <path
          d="M4 17C5 9 11 4 19 6L24 12L20 17H4Z"
          fill="#fbbf24"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect
          x="3"
          y="16"
          width="19"
          height="5"
          rx="2.5"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="1.4"
        />
        <circle cx="24" cy="11" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
      </svg>
    );
  }
  if (category === 'ball') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />
        <path
          d="M12 6L16 9.5L14.5 14.5H9.5L8 9.5L12 6Z"
          fill="#38bdf8"
          stroke="#0f172a"
          strokeWidth="1.4"
        />
      </svg>
    );
  }
  if (category === 'goalie') {
    return (
      <svg width="24" height="22" viewBox="0 0 26 24" fill="none" aria-hidden="true">
        {/* Crisp Goalkeeper Glove Icon */}
        <path
          d="M8 10V5.2C8 4.1 8.9 3.2 10 3.2C11.1 3.2 12 4.1 12 5.2V9.2V4.5C12 3.4 12.9 2.5 14 2.5C15.1 2.5 16 3.4 16 4.5V9.2V5.5C16 4.4 16.9 3.5 18 3.5C19.1 3.5 20 4.4 20 5.5V13.2C20 17.2 17 20.5 13 20.5H11C7.6 20.5 5 18 4.2 14.8L3.4 12.2C3 11 3.7 9.8 4.9 9.5C6.1 9.2 7.3 9.9 7.8 11L8 10Z"
          fill="#10b981"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="8.5" y="16.5" width="9" height="3.2" rx="1.4" fill="#fbbf24" />
      </svg>
    );
  }
  if (category === 'stadium') {
    return (
      <svg width="24" height="22" viewBox="0 0 26 24" fill="none" aria-hidden="true">
        {/* Illuminated Alpine Stadium Arch & Floodlights */}
        <path d="M5 13V4M21 13V4" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="5" cy="4" r="2.2" fill="#fbbf24" />
        <circle cx="21" cy="4" r="2.2" fill="#fbbf24" />
        <path
          d="M3 16L8.5 9.5L13 13.5L17.5 8.5L23 16V20H3V16Z"
          fill="#38bdf8"
          stroke="#ffffff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <rect x="3" y="16.5" width="20" height="4.5" rx="1.2" fill="#10b981" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    );
  }
  if (category === 'ornament') {
    return (
      <svg width="24" height="22" viewBox="0 0 26 24" fill="none" aria-hidden="true">
        {/* Hanging Holiday Ornament Target Icon */}
        <path d="M13 2V5.5" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
        <rect x="10" y="4.8" width="6" height="3" rx="1" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="13" cy="14.5" r="7.2" fill="#ef4444" stroke="#ffffff" strokeWidth="1.8" />
        <path d="M6.2 14.5H19.8" stroke="#fbbf24" strokeWidth="2.4" />
        <circle cx="10.2" cy="11.2" r="1.4" fill="#ffffff" />
      </svg>
    );
  }
  if (category === 'mascot') {
    return (
      <svg width="24" height="22" viewBox="0 0 26 24" fill="none" aria-hidden="true">
        {/* Cheerful Sideline Mascot Buddy Icon */}
        <circle cx="8" cy="6.5" r="3" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="18" cy="6.5" r="3" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="13" cy="13" r="7.5" fill="#fbbf24" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="10.5" cy="12" r="1.3" fill="#0f172a" />
        <circle cx="15.5" cy="12" r="1.3" fill="#0f172a" />
        <path d="M10.5 15.5Q13 17.5 15.5 15.5" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (category === 'explosion') {
    return (
      <svg width="24" height="22" viewBox="0 0 26 24" fill="none" aria-hidden="true">
        {/* Cel-Shaded Goal Explosion Starburst Icon */}
        <polygon
          points="13,1.8 15.6,8 22.2,5.5 18.2,11.4 23.6,15.6 16.6,15.6 15.4,22.2 11.8,16.4 5.4,19.4 8.6,13.4 2.8,10.2 9.4,8.8"
          fill="#fbbf24"
          stroke="#ffffff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="13" cy="12" r="3" fill="#ef4444" stroke="#0f172a" strokeWidth="1.2" />
      </svg>
    );
  }
  if (category === 'skills') {
    return (
      <svg width="24" height="22" viewBox="0 0 26 24" fill="none" aria-hidden="true">
        {/* Gleaming Pro Striker Skill Lightning Bolt Emblem */}
        <path
          d="M14.5 2L5 13.5H12.5L11 22L21 10.5H13.5L14.5 2Z"
          fill="#fbbf24"
          stroke="#ffffff"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="24" height="22" viewBox="0 0 26 24" fill="none" aria-hidden="true">
      <path d="M5 3V22" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M6 4H22L18 9.5L22 15H6V4Z"
        fill="#fbbf24"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const CosmeticItemPreviewIcon: React.FC<{item: CosmeticItem}> = ({
  item,
}) => {
  if (item.category === 'jersey' && item.jersey) {
    const j = item.jersey;
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        {/* Cel-shaded Jersey silhouette */}
        <path
          d="M14 14L23 8H41L50 14L58 26L48 31L44 25V55H20V25L16 31L6 26L14 14Z"
          fill={j.primary}
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Left cel-shaded highlight band */}
        <path d="M21 10H29V53H21V10Z" fill={j.highlight} opacity="0.55" />
        {j.pattern === 'CLASSIC_STRIPE' && (
          <>
            <rect x="21" y="27" width="22" height="10" fill={j.secondary} />
            <rect x="21" y="24" width="22" height="3" fill={j.trim} />
          </>
        )}
        {j.pattern === 'ALPINE_CHEVRON' && (
          <>
            <path
              d="M21 22L32 34L43 22V33L32 45L21 33V22Z"
              fill={j.secondary}
              stroke={j.trim}
              strokeWidth="1.4"
            />
          </>
        )}
        {j.pattern === 'ELF_TRIM' && (
          <>
            <rect x="21" y="34" width="22" height="7" fill={j.secondary} />
            <rect x="28" y="33" width="8" height="9" rx="1.5" fill={j.trim} stroke="#0f172a" strokeWidth="1.6" />
            <path
              d="M21 15L26 21L32 15L38 21L43 15V10H21V15Z"
              fill={j.secondary}
            />
          </>
        )}
        {j.pattern === 'CHAMP_2027' && (
          <>
            <path d="M21 12H30L43 53H34L21 12Z" fill={j.secondary} />
            <path d="M29 12H33L44 47V53H41L29 12Z" fill={j.trim} />
            <circle cx="32" cy="31" r="6.5" fill="#0f172a" stroke="#fef08a" strokeWidth="2" />
            <text
              x="32"
              y="34.5"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="8"
              fontWeight="800"
              fontFamily={THEME.condensedFont}>
              27
            </text>
          </>
        )}
        {j.pattern === 'GLACIER_STRIPES' && (
          <>
            <rect x="29" y="12" width="6" height="41" fill={j.trim} opacity="0.8" />
            <rect x="21" y="25" width="22" height="5" fill={j.secondary} />
            <rect x="21" y="34" width="22" height="4" fill={j.secondary} />
            <rect x="21" y="48" width="22" height="4" fill={j.trim} />
          </>
        )}
        {j.pattern === 'OBSIDIAN_NEON' && (
          <>
            <rect x="21" y="13" width="3" height="40" fill={j.secondary} />
            <rect x="40" y="13" width="3" height="40" fill={j.secondary} />
            <path d="M21 28L32 36L43 28V33L32 41L21 33V28Z" fill={j.secondary} />
            <rect x="21" y="49" width="22" height="3.5" fill={j.trim} />
          </>
        )}
        {j.pattern === 'PEPPERMINT_DIAGONAL' && (
          <>
            <path d="M21 16L31 10H38L21 23V16Z" fill={j.secondary} />
            <path d="M21 28L43 13V20L21 35V28Z" fill={j.secondary} />
            <path d="M21 40L43 25V32L21 47V40Z" fill={j.secondary} />
            <path d="M25 53L43 40V47L35 53H25Z" fill={j.secondary} />
          </>
        )}
        {j.pattern === 'AURORA_WAVE' && (
          <>
            <path
              d="M21 26Q29 20 35 28T43 24V35Q35 39 29 31T21 37Z"
              fill={j.secondary}
            />
            <path
              d="M21 34Q29 28 35 36T43 32V39Q35 43 29 36T21 41Z"
              fill={j.trim}
              opacity="0.85"
            />
            <rect x="21" y="49" width="22" height="3.5" fill={j.secondary} />
          </>
        )}
        {j.pattern === 'NORDIC_KNIT' && (
          <>
            <rect x="21" y="25" width="22" height="12" fill={j.secondary} />
            <path
              d="M21 31L25 27L29 31L33 27L37 31L41 27L43 29V33L41 35L37 31L33 35L29 31L25 35L21 31Z"
              fill={j.primary}
            />
            <rect x="21" y="47" width="22" height="4" fill={j.secondary} />
          </>
        )}
        {j.pattern === 'FIREBALL_EMBER' && (
          <>
            <path
              d="M21 53V38L26 44L32 32L38 44L43 38V53H21Z"
              fill={j.secondary}
            />
            <path
              d="M23 53V44L28 48L32 39L36 48L41 44V53H23Z"
              fill={j.trim}
            />
            <path d="M25 22L32 28L39 22L32 18L25 22Z" fill={j.trim} />
          </>
        )}
        {j.pattern === 'FROSTBITE_GLACIER' && (
          <>
            <path d="M21 20L32 31L43 20V29L32 40L21 29V20Z" fill={j.secondary} />
            <rect x="21" y="45" width="22" height="4.5" fill={j.trim} />
          </>
        )}
        {j.pattern === 'GINGERBREAD_FROSTING' && (
          <>
            <path
              d="M21 28L25 23L29 28L33 23L37 28L41 23L43 26"
              stroke={j.secondary}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="39" r="3.4" fill={j.trim} stroke="#0f172a" strokeWidth="1.4" />
            <rect x="21" y="49" width="22" height="3.5" fill={j.secondary} />
          </>
        )}
        {j.pattern === 'NORTHERN_STARLIGHT' && (
          <>
            <path d="M21 12H28L43 53H36L21 12Z" fill={j.secondary} />
            <circle cx="37" cy="24" r="2.2" fill="#ffffff" />
            <circle cx="26" cy="40" r="2" fill={j.trim} />
          </>
        )}
        {j.pattern === 'VOLCANIC_WINTER' && (
          <>
            <rect x="21" y="23" width="22" height="5" fill={j.secondary} />
            <rect x="21" y="32" width="22" height="4.5" fill={j.trim} />
            <rect x="21" y="41" width="22" height="4" fill={j.secondary} />
          </>
        )}
        {j.pattern === 'TOYMAKER_ROYAL' && (
          <>
            <rect x="26" y="10" width="12" height="43" fill={j.secondary} />
            <line x1="26" y1="10" x2="26" y2="53" stroke={j.trim} strokeWidth="2.2" />
            <line x1="38" y1="10" x2="38" y2="53" stroke={j.trim} strokeWidth="2.2" />
            <circle cx="32" cy="31" r="5" fill={j.trim} stroke="#0f172a" strokeWidth="1.6" />
          </>
        )}
        {/* Scarf wrap at collar */}
        <path
          d="M23 9C27 15 37 15 41 9L43 15C38 19 26 19 21 15L23 9Z"
          fill={j.scarf}
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M37 15L46 21L43 26L35 19Z"
          fill={j.scarfAccent}
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (item.category === 'hat' && item.hat) {
    const h = item.hat;
    if (h.style === 'HEADBAND') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Fluttering athletic headband tails */}
          <path
            d="M46 31Q56 26 60 33Q53 38 46 36Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M45 35Q55 37 58 45Q50 46 44 40Z"
            fill={h.secondary}
            stroke="#0f172a"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Clean winter athletic headband */}
          <rect
            x="10"
            y="25"
            width="38"
            height="14"
            rx="7"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
          />
          <rect x="13" y="30" width="32" height="4" rx="2" fill={h.secondary} />
          <circle cx="29" cy="32" r="5" fill={h.accent} stroke="#0f172a" strokeWidth="2.2" />
        </svg>
      );
    }
    if (h.style === 'FESTIVE_SANTA') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M12 42C12 24 24 14 38 16C46 17 52 24 53 33L44 42H12Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="9"
            y="38"
            width="40"
            height="12"
            rx="6"
            fill={h.secondary}
            stroke="#0f172a"
            strokeWidth="3"
          />
          <circle
            cx="53"
            cy="33"
            r="6.5"
            fill={h.accent}
            stroke="#0f172a"
            strokeWidth="2.8"
          />
        </svg>
      );
    }
    if (h.style === 'REINDEER_ANTLERS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M20 40C14 30 12 22 14 11M16 24L24 16M15 18L8 16M44 40C50 30 52 22 50 11M48 24L40 16M49 18L56 16"
            stroke="#0f172a"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M20 40C14 30 12 22 14 11M16 24L24 16M15 18L8 16M44 40C50 30 52 22 50 11M48 24L40 16M49 18L56 16"
            stroke={h.primary}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {/* Festive ornament bells dangling from antlers */}
          <circle cx="9" cy="23" r="4.5" fill={h.secondary} stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="55" cy="23" r="4.5" fill={h.accent} stroke="#0f172a" strokeWidth="2.2" />
          <ellipse
            cx="32"
            cy="44"
            rx="22"
            ry="7.5"
            fill="#dc2626"
            stroke="#0f172a"
            strokeWidth="3"
          />
          <circle cx="32" cy="43" r="5" fill={h.secondary} stroke="#0f172a" strokeWidth="2.2" />
        </svg>
      );
    }
    if (h.style === 'NEW_YEAR_CROWN_2027') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M11 47L8 20L21 31L32 12L43 31L56 20L53 47H11Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="13"
            y="37"
            width="38"
            height="10"
            fill="#0f172a"
            stroke="#0f172a"
            strokeWidth="2"
          />
          <text
            x="32"
            y="45"
            textAnchor="middle"
            fill="#fef08a"
            fontSize="10"
            fontWeight="800"
            fontFamily={THEME.condensedFont}>
            2027
          </text>
          <circle cx="32" cy="12" r="3.8" fill="#fef9c3" stroke="#0f172a" strokeWidth="2" />
          <circle cx="8" cy="20" r="3.4" fill="#fef9c3" stroke="#0f172a" strokeWidth="2" />
          <circle cx="56" cy="20" r="3.4" fill="#fef9c3" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    }
    if (h.style === 'POM_POM_BEANIE') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Bouncy wool pom-pom */}
          <circle cx="32" cy="13" r="7" fill={h.accent} stroke="#0f172a" strokeWidth="2.8" />
          {/* Striped knit winter dome */}
          <path
            d="M12 41C12 24 20 17 32 17C44 17 52 24 52 41H12Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M14.5 31H49.5V37H14.5V31Z" fill={h.secondary} />
          <path d="M17.5 24H46.5V28H17.5V24Z" fill={h.accent} />
          <path
            d="M12 41C12 24 20 17 32 17C44 17 52 24 52 41H12Z"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Ribbed folded cream cuff */}
          <rect
            x="9"
            y="38"
            width="46"
            height="13"
            rx="6"
            fill={h.accent}
            stroke="#0f172a"
            strokeWidth="3"
          />
          <path
            d="M18 39V50M25 39V50M32 39V50M39 39V50M46 39V50"
            stroke="#94a3b8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    if (h.style === 'SNOWMAN_TOP_HAT') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Stove-pipe glossy black crown */}
          <path
            d="M17 13H47L45 45H19L17 13Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="21" y="16" width="5" height="25" rx="2" fill="#3f3f46" />
          {/* Crimson ribbon band */}
          <rect
            x="18.5"
            y="35"
            width="27"
            height="9"
            fill={h.secondary}
            stroke="#0f172a"
            strokeWidth="2.4"
          />
          {/* Classic curved top hat brim */}
          <ellipse
            cx="32"
            cy="46"
            rx="24"
            ry="6.5"
            fill="#09090b"
            stroke="#0f172a"
            strokeWidth="3"
          />
          {/* Festive holly sprig & berries */}
          <ellipse
            cx="40"
            cy="37"
            rx="6"
            ry="3"
            transform="rotate(-24 40 37)"
            fill={h.accent}
            stroke="#0f172a"
            strokeWidth="1.8"
          />
          <ellipse
            cx="45"
            cy="41"
            rx="5.5"
            ry="2.8"
            transform="rotate(22 45 41)"
            fill={h.accent}
            stroke="#0f172a"
            strokeWidth="1.8"
          />
          <circle cx="40" cy="40" r="2.6" fill="#ef4444" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="44" cy="38" r="2.4" fill="#ef4444" stroke="#0f172a" strokeWidth="1.4" />
        </svg>
      );
    }
    if (h.style === 'VIKING_HELMET') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Curved ivory horns */}
          <path
            d="M17 34C7 31 4 21 10 11C12 19 14 23 20 25Z"
            fill={h.accent}
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M47 34C57 31 60 21 54 11C52 19 50 23 44 25Z"
            fill={h.accent}
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Steel-grey domed helmet */}
          <path
            d="M15 41C15 24 22 17 32 17C42 17 49 24 49 41H15Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
          />
          <path d="M21 20C25 18 29 18 30 39H18C18 28 19 23 21 20Z" fill="#94a3b8" opacity="0.6" />
          {/* Gold brow rim & nose-guard */}
          <rect
            x="13"
            y="37"
            width="38"
            height="8"
            rx="3.5"
            fill={h.secondary}
            stroke="#0f172a"
            strokeWidth="2.6"
          />
          <rect
            x="29"
            y="37"
            width="6"
            height="16"
            rx="2.5"
            fill={h.secondary}
            stroke="#0f172a"
            strokeWidth="2.4"
          />
        </svg>
      );
    }
    if (h.style === 'SKI_GOGGLES_VISOR') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Sporty alpine visor cap */}
          <path
            d="M13 31C14 17 22 12 33 12C43 12 50 18 51 31H13Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
          />
          <path
            d="M11 29H55C57 32 54 35 48 35H16C11 35 9 32 11 29Z"
            fill="#1e293b"
            stroke="#0f172a"
            strokeWidth="2.6"
          />
          {/* Reflective cyan/orange ski goggles */}
          <defs>
            <linearGradient id="skiLensGrad" x1="12" y1="33" x2="52" y2="51" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={h.secondary} />
              <stop offset="52%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor={h.accent} />
            </linearGradient>
          </defs>
          <path
            d="M11 37C11 33.5 14 31 18 31H46C50 31 53 33.5 53 37V44C53 48.5 49 51 44.5 51H38C35.5 51 34 47.5 32 47.5C30 47.5 28.5 51 26 51H19.5C15 51 11 48.5 11 44V37Z"
            fill="url(#skiLensGrad)"
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Glossy diagonal comic reflection slashes */}
          <path d="M18 34L25 34L19 48H14L18 34Z" fill="#ffffff" opacity="0.72" />
          <path d="M29 34L33 34L27 46H24L29 34Z" fill="#ffffff" opacity="0.45" />
        </svg>
      );
    }
    if (h.style === 'ELF_POINTED_CAP') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Emerald pointed elf hat curving back */}
          <path
            d="M11 42C12 24 22 14 37 14C46 14 52 19 55 28C47 26 43 32 46 42H11Z"
            fill={h.primary}
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M15 39C16 26 23 18 33 17C27 22 24 30 24 39H15Z"
            fill="#10b981"
            opacity="0.75"
          />
          {/* Gold scalloped holiday cuff */}
          <path
            d="M9 39H49L46 50L39 44L32 51L25 44L18 51L12 45L9 39Z"
            fill={h.secondary}
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Dangling golden jingle bell at curved tip */}
          <path d="M55 28V35" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="55" cy="39" r="5" fill={h.secondary} stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="55" cy="40" r="1.4" fill="#0f172a" />
        </svg>
      );
    }
    if (h.style === 'POLAR_EXPLORER_USHANKA') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M12 31C8 40 10 51 16 53L21 44L17 31Z" fill={h.primary} stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M52 31C56 40 54 51 48 53L43 44L47 31Z" fill={h.primary} stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M14 34C15 18 22 13 32 13C42 13 49 18 50 34H14Z" fill={h.primary} stroke="#0f172a" strokeWidth="3" />
          <rect x="13" y="21" width="38" height="17" rx="7" fill={h.secondary} stroke="#0f172a" strokeWidth="2.8" />
          <circle cx="32" cy="29.5" r="4.5" fill={h.accent} stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    }
    if (h.style === 'GINGERBREAD_CHEF_HAT') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="20" cy="24" r="11" fill={h.primary} stroke="#0f172a" strokeWidth="2.8" />
          <circle cx="44" cy="24" r="11" fill={h.primary} stroke="#0f172a" strokeWidth="2.8" />
          <circle cx="32" cy="19" r="13" fill={h.primary} stroke="#0f172a" strokeWidth="2.8" />
          <ellipse cx="32" cy="26" rx="20" ry="10" fill={h.primary} />
          <rect x="16" y="32" width="32" height="19" rx="3" fill={h.secondary} stroke="#0f172a" strokeWidth="2.8" />
          <rect x="16" y="42" width="32" height="7" fill={h.accent} stroke="#0f172a" strokeWidth="2.2" />
        </svg>
      );
    }
    if (h.style === 'CRYSTAL_SNOWFLAKE_TIARA') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M11 45L16 25L24 34L32 12L40 34L48 25L53 45Q32 39 11 45Z" fill={h.primary} stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="32,20 37,30 32,39 27,30" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
          <path d="M11 45Q32 40 53 45" stroke={h.secondary} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    }
    if (h.style === 'CYBER_WINTER_VISOR_HELM') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M11 36C11 19 20 12 32 12C44 12 53 19 53 36L50 48H14L11 36Z" fill={h.primary} stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
          <rect x="29" y="13" width="6" height="17" fill={h.secondary} />
          <rect x="12" y="28" width="40" height="13" rx="6.5" fill="#0f172a" stroke="#0f172a" strokeWidth="2.6" />
          <rect x="15" y="31" width="34" height="7" rx="3.5" fill={h.secondary} />
          <rect x="19" y="32.5" width="12" height="3" rx="1.5" fill="#ecfeff" />
        </svg>
      );
    }
    if (h.style === 'AURORA_SPIRIT_CROWN') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="auroraCrownThumb" x1="10" y1="14" x2="54" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={h.primary} />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor={h.secondary} />
            </linearGradient>
          </defs>
          <path d="M11 47L9 22L22 33L32 11L42 33L55 22L53 47Q32 40 11 47Z" fill="url(#auroraCrownThumb)" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="32,20 37,31 32,41 27,31" fill={h.accent} stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    }
    // GOLDEN_HALO_LAUREL
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        {/* Radiant floating golden halo */}
        <ellipse
          cx="32"
          cy="18"
          rx="18"
          ry="6"
          stroke="#0f172a"
          strokeWidth="7.5"
        />
        <ellipse
          cx="32"
          cy="18"
          rx="18"
          ry="6"
          stroke={h.primary}
          strokeWidth="3.8"
        />
        <ellipse
          cx="32"
          cy="17"
          rx="14"
          ry="3.6"
          stroke={h.secondary}
          strokeWidth="1.4"
        />
        {/* Crisp golden laurel leaves hugging left & right */}
        <path
          d="M16 50C11 43 11 33 17 26"
          stroke="#0f172a"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M48 50C53 43 53 33 47 26"
          stroke="#0f172a"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        {[
          {cx: 13, cy: 45, rot: -42},
          {cx: 11, cy: 37, rot: -22},
          {cx: 14, cy: 29, rot: 12},
          {cx: 51, cy: 45, rot: 42},
          {cx: 53, cy: 37, rot: 22},
          {cx: 50, cy: 29, rot: -12},
        ].map((leaf, i) => (
          <ellipse
            key={i}
            cx={leaf.cx}
            cy={leaf.cy}
            rx="6"
            ry="3.2"
            transform={`rotate(${leaf.rot} ${leaf.cx} ${leaf.cy})`}
            fill={i % 2 === 0 ? h.primary : h.secondary}
            stroke="#0f172a"
            strokeWidth="2.2"
          />
        ))}
        {/* Center champion crest star */}
        <path
          d="M32 42L34 46.5H39L35 49.5L36.5 54L32 51.2L27.5 54L29 49.5L25 46.5H30L32 42Z"
          fill={h.secondary}
          stroke="#0f172a"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (item.category === 'ball' && item.ball) {
    const b = item.ball;
    if (b.style === 'CLASSIC_SNOWBALL') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#f8fafc" stroke="#0f172a" strokeWidth="3.2" />
          <path d="M13 36C21 48 43 48 51 36A22 22 0 0 1 13 36Z" fill="#dbeafe" />
          <path d="M23 25L32 19L41 25L38 37H26L23 25Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 19V11M23 25L13 22M41 25L51 22M26 37L19 48M38 37L45 48" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="23" cy="19" rx="5" ry="2.8" transform="rotate(-32 23 19)" fill="#ffffff" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'CANDY_CANE_SWIRL') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#ffffff" stroke="#0f172a" strokeWidth="3.2" />
          <path d="M32 32Q42 18 52 24A22 22 0 0 0 38 11Q32 22 32 32Z" fill="#ef4444" />
          <path d="M32 32Q46 42 40 52A22 22 0 0 0 53 38Q42 32 32 32Z" fill="#ef4444" />
          <path d="M32 32Q22 46 12 40A22 22 0 0 0 26 53Q32 42 32 32Z" fill="#ef4444" />
          <path d="M32 32Q18 22 24 12A22 22 0 0 0 11 26Q22 32 32 32Z" fill="#ef4444" />
          <circle cx="32" cy="32" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <ellipse cx="23" cy="20" rx="5.5" ry="2.8" transform="rotate(-32 23 20)" fill="#ffffff" opacity="0.82" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'ICE_CRYSTAL_ORB') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#0284c7" stroke="#0f172a" strokeWidth="3.2" />
          <polygon points="32,11 49,22 49,42 32,53 15,42 15,22" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="32,11 49,22 32,32 15,22" fill="#7dd3fc" opacity="0.72" />
          <polygon points="32,19 42,27 38,40 26,40 22,27" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="24" cy="20" rx="4.5" ry="2.4" transform="rotate(-30 24 20)" fill="#ffffff" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'HOLIDAY_ORNAMENT') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Metallic Gold Ornament Cap & Hanging Loop */}
          <circle cx="32" cy="8" r="3.4" stroke="#0f172a" strokeWidth="2.4" fill="none" />
          <rect x="25" y="9.5" width="14" height="6.5" rx="2" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.4" />
          {/* Glossy Crimson Bauble Sphere */}
          <defs>
            <clipPath id="ornamentBallClip">
              <circle cx="32" cy="35" r="20.5" />
            </clipPath>
          </defs>
          <circle cx="32" cy="35" r="20.5" fill="#dc2626" />
          <g clipPath="url(#ornamentBallClip)">
            <circle cx="38" cy="40" r="20" fill="#991b1b" />
            <circle cx="29" cy="32" r="17.5" fill="#ef4444" />
            {/* Swirling Metallic Gold Holiday Ribbon Band */}
            <path d="M8 31Q22 23 32 33T56 31V40Q42 47 32 39T8 40Z" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
            <path d="M32 29L33.8 33.4L38.2 35L33.8 36.6L32 41L30.2 36.6L25.8 35L30.2 33.4Z" fill="#fef9c3" stroke="#0f172a" strokeWidth="1.3" />
            <ellipse cx="23" cy="24" rx="5.5" ry="3" transform="rotate(-34 23 24)" fill="#ffffff" opacity="0.88" />
          </g>
          <circle cx="32" cy="35" r="20.5" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'GINGERBREAD_COOKIE') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <clipPath id="gingerBallClip">
              <circle cx="32" cy="32" r="22" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="22" fill="#b45309" />
          <g clipPath="url(#gingerBallClip)">
            <circle cx="38" cy="38" r="21" fill="#92400e" />
            <circle cx="29" cy="29" r="18.5" fill="#d97706" />
            {/* Wavy White Frosting Zigzag Band */}
            <path
              d="M8 32L14 26L20 35L26 26L32 35L38 26L44 35L50 26L56 32"
              stroke="#0f172a"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8 32L14 26L20 35L26 26L32 35L38 26L44 35L50 26L56 32"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Festive Gumdrop Dot Accents */}
            <circle cx="22" cy="19" r="3.6" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="40" cy="19" r="3.6" fill="#10b981" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="23" cy="45" r="3.6" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="41" cy="44" r="3.6" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />
            <ellipse cx="21" cy="17.8" rx="1.4" ry="0.9" fill="#ffffff" />
            <ellipse cx="39" cy="17.8" rx="1.4" ry="0.9" fill="#ffffff" />
          </g>
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'AURORA_PRISM') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="ballAuroraGrad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
            <clipPath id="auroraBallClip">
              <circle cx="32" cy="32" r="22" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="22" fill="url(#ballAuroraGrad)" />
          <g clipPath="url(#auroraBallClip)">
            {/* Shimmering Northern-Lights Wave Band */}
            <path d="M8 29Q22 18 34 29T58 24V36Q44 45 32 34T8 39Z" fill="#34d399" opacity="0.82" />
            <path d="M8 35Q22 25 34 35T58 31V42Q44 50 32 40T8 44Z" fill="#c084fc" opacity="0.62" />
            <path d="M8 31Q22 22 34 32T58 27" stroke="#f0fdfa" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="22" cy="19" r="2" fill="#ffffff" />
            <circle cx="43" cy="21" r="1.6" fill="#fef08a" />
            <ellipse cx="22" cy="21" rx="5.5" ry="2.8" transform="rotate(-32 22 21)" fill="#ffffff" opacity="0.72" />
          </g>
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'MIDNIGHT_COMET') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="ballCometGrad" cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#312e81" />
              <stop offset="65%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#090d16" />
            </radialGradient>
            <clipPath id="cometBallClip">
              <circle cx="32" cy="32" r="22" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="22" fill="url(#ballCometGrad)" />
          <g clipPath="url(#cometBallClip)">
            {/* Glowing Silver-Blue Crescent Comet Sheen */}
            <path
              d="M15 24C18 14 31 11 43 16C32 16 24 22 23 34C22 41 26 47 32 50C19 49 11 36 15 24Z"
              fill="#93c5fd"
              opacity="0.88"
            />
            <path
              d="M17 24C20 16 30 13 39 16C29 17 22 23 21 33C20 39 23 44 27 47C18 44 14 34 17 24Z"
              fill="#e0f2fe"
            />
            {/* Crisp 4-Point Comet Star Sparkles */}
            <path d="M40 24L41.8 28.2L46 30L41.8 31.8L40 36L38.2 31.8L34 30L38.2 28.2Z" fill="#ffffff" />
            <path d="M31 37L32 39.5L34.5 40.5L32 41.5L31 44L30 41.5L27.5 40.5L30 39.5Z" fill="#bae6fd" />
            <circle cx="45" cy="40" r="1.8" fill="#e0f2fe" />
          </g>
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'GOLDEN_2027') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="ballGoldGrad" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="48%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
            <clipPath id="goldBallClip">
              <circle cx="32" cy="32" r="22" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="22" fill="url(#ballGoldGrad)" />
          <g clipPath="url(#goldBallClip)">
            <polygon points="32,12 46,22 42,42 22,42 18,22" fill="#fde047" opacity="0.55" stroke="#fef9c3" strokeWidth="1.4" />
            <rect x="10" y="25" width="44" height="14" fill="#dc2626" />
            <line x1="10" y1="25" x2="54" y2="25" stroke="#fef9c3" strokeWidth="1.6" />
            <line x1="10" y1="39" x2="54" y2="39" stroke="#fef9c3" strokeWidth="1.6" />
            <circle cx="32" cy="32" r="9.5" fill="#0f172a" stroke="#fef08a" strokeWidth="2.2" />
            <text
              x="32"
              y="36"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="11"
              fontWeight="800"
              fontFamily={THEME.condensedFont}>
              27
            </text>
          </g>
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'MAGMA_CORE') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <clipPath id="magmaBallClip">
              <circle cx="32" cy="32" r="22" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="22" fill="#18181b" />
          <g clipPath="url(#magmaBallClip)">
            <circle cx="27" cy="27" r="18" fill="#27272a" />
            {/* Glowing Molten Lava Fissures */}
            <path
              d="M14 23L25 28L33 20L46 15M25 28L29 38L18 49M29 38L42 35L52 44M33 20L40 30L53 27"
              stroke="#ea580c"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 23L25 28L33 20L46 15M25 28L29 38L18 49M29 38L42 35L52 44M33 20L40 30L53 27"
              stroke="#f97316"
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M25 28L33 20M25 28L29 38L42 35"
              stroke="#fef08a"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="29" cy="33" r="3.6" fill="#fde047" />
          </g>
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'FROST_RUNE_SPHERE') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#0369a1" stroke="#0f172a" strokeWidth="3.2" />
          <circle cx="32" cy="32" r="14" stroke="#e0f2fe" strokeWidth="2.2" />
          <path d="M32 14V50M21 22L43 42M43 22L21 42" stroke="#e0f2fe" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="32,24 38,32 32,40 26,32" fill="#ffffff" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'CLOCKWORK_GEAR_BALL') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#b45309" stroke="#0f172a" strokeWidth="3.2" />
          <rect x="11" y="25" width="42" height="14" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
          <circle cx="32" cy="32" r="10" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.4" strokeDasharray="4 2" />
          <circle cx="32" cy="32" r="4.5" fill="#0f172a" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'STARLIGHT_NEBULA_ORB') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#2e1065" stroke="#0f172a" strokeWidth="3.2" />
          <path d="M13 41Q32 23 51 22" stroke="#f472b6" strokeWidth="6" strokeLinecap="round" opacity="0.78" />
          <path d="M15 38Q32 26 49 25" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="24" cy="22" r="2.6" fill="#fef9c3" />
          <circle cx="42" cy="39" r="3" fill="#ffffff" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'ROYAL_EMERALD_JEWEL') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#059669" stroke="#0f172a" strokeWidth="3.2" />
          <polygon points="32,11 50,22 50,42 32,53 14,42 14,22" fill="#10b981" stroke="#fbbf24" strokeWidth="2" />
          <polygon points="32,20 42,27 42,37 32,44 22,37 22,27" fill="#a7f3d0" stroke="#fbbf24" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    if (b.style === 'TIMEKEEPER_CHRONO_BALL') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#fbbf24" stroke="#0f172a" strokeWidth="3.2" />
          <circle cx="32" cy="32" r="15.5" fill="#0f172a" stroke="#22d3ee" strokeWidth="3" />
          <path d="M32 32V21M32 32L41 27" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="32" r="2.8" fill="#ffffff" />
          <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
        </svg>
      );
    }
    // DIAMOND_TROPHY: Multi-faceted prismatic diamond sphere with brilliant white/pastel facets
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <clipPath id="diamondBallClip">
            <circle cx="32" cy="32" r="22" />
          </clipPath>
        </defs>
        <circle cx="32" cy="32" r="22" fill="#f8fafc" />
        <g clipPath="url(#diamondBallClip)">
          <polygon points="32,10 49,21 32,26 15,21" fill="#ffffff" />
          <polygon points="15,21 32,26 22,42 10,34" fill="#bae6fd" />
          <polygon points="49,21 54,34 42,42 32,26" fill="#fbcfe8" />
          <polygon points="22,42 32,26 42,42 32,54" fill="#ddd6fe" />
          <polygon points="10,34 22,42 32,54 15,48" fill="#fef08a" />
          <polygon points="54,34 49,48 32,54 42,42" fill="#a7f3d0" />
          {/* Crisp Prism Facet Edges */}
          <path
            d="M32 10L49 21L54 34L42 42L32 54L22 42L10 34L15 21Z M15 21L32 26L49 21 M32 26L22 42 M32 26L42 42"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Brilliant Inner Diamond Table & Sparkle */}
          <polygon points="32,18 41,28 32,39 23,28" fill="#ffffff" fillOpacity="0.72" stroke="#0f172a" strokeWidth="1.6" />
          <path d="M25 18L26.5 21.5L30 23L26.5 24.5L25 28L23.5 24.5L20 23L23.5 21.5Z" fill="#ffffff" />
        </g>
        <circle cx="32" cy="32" r="22" stroke="#0f172a" strokeWidth="3.2" />
      </svg>
    );
  }

  if (item.category === 'goalie' && item.goalie) {
    const g = item.goalie;
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        {/* Cel-Shaded Goalkeeper Torso / Kit Silhouette */}
        <path
          d="M19 36C21 32 43 32 45 36L48 56H16L19 36Z"
          fill={g.torsoPrimary}
          stroke="#0f172a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Left cel-highlight band */}
        <path d="M20 35H30V54.5H17.5L20 35Z" fill={g.torsoHighlight} opacity="0.55" />

        {/* Kit-specific chest pattern */}
        {g.style === 'ALPINE_KEEPER' && (
          <>
            <rect x="18" y="42" width="28" height="6" fill={g.torsoTrim} />
            <rect x="18" y="44" width="28" height="2.2" fill={g.torsoAccent} />
          </>
        )}
        {g.style === 'SANTA_CLAUS_KEEPER' && (
          <>
            <rect x="29.5" y="34" width="5" height="21" fill="#ffffff" />
            <rect x="17" y="47" width="30" height="4.5" fill="#0f172a" />
            <rect x="28" y="46.2" width="8" height="6" rx="1" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="16" y="52.5" width="32" height="3.5" rx="1.5" fill="#ffffff" />
          </>
        )}
        {g.style === 'GINGERBREAD_GOALIE' && (
          <>
            <path
              d="M18 45L22 41L26 45L30 41L34 45L38 41L42 45L46 41"
              stroke="#ffffff"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="39" r="2.3" fill="#ef4444" stroke="#0f172a" strokeWidth="1.2" />
            <circle cx="32" cy="50" r="2.3" fill="#10b981" stroke="#0f172a" strokeWidth="1.2" />
          </>
        )}
        {g.style === 'FROST_YETI_KEEPER' && (
          <>
            <path
              d="M19 37L24 41L28 36L32 42L36 36L40 41L45 37"
              stroke="#38bdf8"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M22 47L32 52L42 47" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {g.style === 'POLAR_EXPLORER' && (
          <>
            <path d="M19 34H45V41H19V34Z" fill="#1e3a8a" />
            <rect x="18" y="45" width="28" height="3" fill="#e2e8f0" />
            <line x1="32" y1="34" x2="32" y2="55" stroke="#0f172a" strokeWidth="2" />
          </>
        )}
        {g.style === 'NUTCRACKER_GUARD' && (
          <>
            <line x1="23" y1="39" x2="41" y2="39" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="22" y1="44.5" x2="42" y2="44.5" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="17" y="49" width="30" height="4" fill="#0f172a" />
            <rect x="28.5" y="48.5" width="7" height="5" fill="#fbbf24" />
          </>
        )}
        {g.style === 'MIDNIGHT_NINJA_KEEPER' && (
          <>
            <path d="M21 35L43 54" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M43 35L21 54" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
          </>
        )}
        {g.style === 'CYBER_SNOW_ROBOT' && (
          <>
            <circle cx="32" cy="44" r="5" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.2" />
            <circle cx="32" cy="44" r="2.2" fill="#a5f3fc" />
            <line x1="19" y1="44" x2="26" y2="44" stroke="#22d3ee" strokeWidth="2" />
            <line x1="38" y1="44" x2="45" y2="44" stroke="#22d3ee" strokeWidth="2" />
          </>
        )}
        {g.style === 'ROYAL_AURORA_MAGE' && (
          <>
            <path d="M22 35L32 54L42 35" stroke="#34d399" strokeWidth="2.6" strokeLinejoin="round" />
            <path
              d="M32 40L33.5 43.2L37 43.8L34.4 46L35.2 49.4L32 47.6L28.8 49.4L29.6 46L27 43.8L30.5 43.2Z"
              fill="#fbbf24"
            />
          </>
        )}
        {g.style === 'GOLDEN_CHAMPION_2027' && (
          <>
            <path d="M19 37L32 45L45 37V42L32 50L19 42V37Z" fill="#ffffff" />
            <circle cx="32" cy="44" r="5" fill="#0f172a" stroke="#fef08a" strokeWidth="1.6" />
            <text
              x="32"
              y="47"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="7"
              fontWeight="800"
              fontFamily={THEME.condensedFont}>
              27
            </text>
          </>
        )}
        {g.style === 'ALPINE_SKI_PATROL' && (
          <>
            <rect x="29" y="36" width="6" height="16" fill="#ffffff" />
            <rect x="23" y="41" width="18" height="5.5" fill="#ffffff" />
          </>
        )}
        {g.style === 'TOYMAKER_APPRENTICE' && (
          <>
            <rect x="22" y="34" width="4.5" height="21" fill="#b45309" />
            <rect x="37.5" y="34" width="4.5" height="21" fill="#b45309" />
            <circle cx="32" cy="44" r="4.2" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.4" />
          </>
        )}
        {g.style === 'CRYSTAL_FJORD_WARDEN' && (
          <path d="M20 36L32 49L44 36L40 34L32 43L24 34Z" fill="#e0f2fe" />
        )}
        {g.style === 'SHADOW_BLIZZARD_KEEPER' && (
          <path d="M32 36V53M25 44H39" stroke="#c084fc" strokeWidth="2.6" strokeLinecap="round" />
        )}
        {g.style === 'CLOCKWORK_TIMEKEEPER' && (
          <>
            <rect x="17" y="49" width="30" height="3.5" fill="#fbbf24" />
            <circle cx="32" cy="42" r="4.8" fill="#22d3ee" stroke="#fbbf24" strokeWidth="1.8" />
          </>
        )}

        {/* Re-stroke torso outline cleanly */}
        <path
          d="M19 36C21 32 43 32 45 36L48 56H16L19 36Z"
          stroke="#0f172a"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Oversized Cel-Shaded Goalkeeper Gloves flanking torso */}
        <g>
          <circle cx="11.5" cy="42" r="7.2" fill={g.glovePrimary} stroke="#0f172a" strokeWidth="2.6" />
          <circle cx="11.5" cy="42" r="3.8" fill={g.glovePalm} />
          <circle cx="52.5" cy="42" r="7.2" fill={g.glovePrimary} stroke="#0f172a" strokeWidth="2.6" />
          <circle cx="52.5" cy="42" r="3.8" fill={g.glovePalm} />
        </g>

        {/* Goalkeeper Head */}
        <circle cx="32" cy="24" r="10.5" fill={g.headFill} stroke="#0f172a" strokeWidth="2.6" />

        {/* Skin-specific Headgear & Face Details anchored cleanly to (32, 24) */}
        {g.style === 'ALPINE_KEEPER' && (
          <>
            <circle cx="28.5" cy="24.5" r="1.6" fill="#0f172a" />
            <circle cx="35.5" cy="24.5" r="1.6" fill="#0f172a" />
            <path d="M21 21C22 12 26 9 32 9C38 9 42 12 43 21H21Z" fill={g.hatPrimary} stroke="#0f172a" strokeWidth="2.4" />
            <rect x="22" y="15" width="20" height="3.2" fill={g.hatAccent} />
            <rect x="20" y="18.5" width="24" height="5" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="32" cy="7.5" r="3.8" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
          </>
        )}
        {g.style === 'SANTA_CLAUS_KEEPER' && (
          <>
            <path d="M23 28C26 35 38 35 41 28C38 31 26 31 23 28Z" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="28.5" cy="24" r="1.6" fill="#0f172a" />
            <circle cx="35.5" cy="24" r="1.6" fill="#0f172a" />
            <path d="M21 20C22 10 31 7 41 11L47 18L40 21H21Z" fill="#dc2626" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="19.5" y="18" width="24" height="5" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="47.5" cy="18" r="3.6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          </>
        )}
        {g.style === 'GINGERBREAD_GOALIE' && (
          <>
            <circle cx="28.5" cy="25" r="1.7" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
            <circle cx="35.5" cy="25" r="1.7" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
            <path d="M22 19L26 16L30 19L34 16L38 19L42 16" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="26" cy="14" r="2.6" fill="#ef4444" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="32" cy="12.5" r="2.8" fill="#10b981" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="38" cy="14" r="2.6" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
          </>
        )}
        {g.style === 'FROST_YETI_KEEPER' && (
          <>
            <path d="M22 18C16 16 14 10 18 6C19 11 21 13 24 14Z" fill="#7dd3fc" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M42 18C48 16 50 10 46 6C45 11 43 13 40 14Z" fill="#7dd3fc" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M22 19L26 13L30 16L32 10L34 16L38 13L42 19Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="28.5" cy="24.5" r="1.7" fill="#0284c7" />
            <circle cx="35.5" cy="24.5" r="1.7" fill="#0284c7" />
          </>
        )}
        {g.style === 'POLAR_EXPLORER' && (
          <>
            <circle cx="32" cy="23.5" r="12.5" stroke="#1e3a8a" strokeWidth="4" fill="none" />
            <circle cx="32" cy="23.5" r="11" stroke="#fef3c7" strokeWidth="2.2" strokeDasharray="3 2" fill="none" />
            <rect x="21.5" y="18" width="21" height="8" rx="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.4" />
            <path d="M25 19.5L29 19.5L26 24.5H23L25 19.5Z" fill="#ffffff" opacity="0.8" />
          </>
        )}
        {g.style === 'NUTCRACKER_GUARD' && (
          <>
            <circle cx="28.5" cy="25" r="1.6" fill="#0f172a" />
            <circle cx="35.5" cy="25" r="1.6" fill="#0f172a" />
            <path d="M26 29Q29 27.5 32 29Q35 27.5 38 29" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            {/* Tall Nutcracker Shako Hat + Plume */}
            <path d="M32 3L35 9H29L32 3Z" fill="#ef4444" stroke="#0f172a" strokeWidth="1.6" />
            <path d="M22 7H42L40 20H24L22 7Z" fill="#18181b" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="23" y="15.5" width="18" height="3.5" fill="#fbbf24" />
            <circle cx="32" cy="12" r="2.6" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.4" />
          </>
        )}
        {g.style === 'MIDNIGHT_NINJA_KEEPER' && (
          <>
            <circle cx="32" cy="24" r="10.8" fill="#18181b" stroke="#0f172a" strokeWidth="2.6" />
            <rect x="23.5" y="21.5" width="17" height="5.5" rx="2.5" fill="#fef3c7" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="28.5" cy="24.2" r="1.5" fill="#0f172a" />
            <circle cx="35.5" cy="24.2" r="1.5" fill="#0f172a" />
            {/* Flowing Crimson Ninja Headband */}
            <rect x="21" y="16" width="22" height="5" rx="2.2" fill="#ef4444" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="28" y="16.8" width="8" height="3.4" rx="1" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.3" />
            <path d="M42 18L52 15L50 20L42 20Z" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round" />
          </>
        )}
        {g.style === 'CYBER_SNOW_ROBOT' && (
          <>
            <circle cx="32" cy="24" r="10.8" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2.6" />
            <rect x="22" y="19.5" width="20" height="7" rx="3.5" fill="#0f172a" stroke="#0f172a" strokeWidth="2" />
            <rect x="24" y="21.2" width="16" height="3.6" rx="1.8" fill="#22d3ee" />
            <path d="M26 21.6H31L29 24.4H25L26 21.6Z" fill="#ecfeff" opacity="0.85" />
            <line x1="32" y1="13" x2="32" y2="7.5" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="32" cy="6.5" r="2.6" fill="#22d3ee" stroke="#0f172a" strokeWidth="1.6" />
          </>
        )}
        {g.style === 'ROYAL_AURORA_MAGE' && (
          <>
            <circle cx="28.5" cy="25" r="1.6" fill="#0f172a" />
            <circle cx="35.5" cy="25" r="1.6" fill="#0f172a" />
            {/* Pointed Celestial Mage Hat */}
            <path d="M21 19L33 4L42 19H21Z" fill="#5b21b6" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
            <ellipse cx="32" cy="19.5" rx="15" ry="3.8" fill="#4c1d95" stroke="#0f172a" strokeWidth="2.4" />
            <rect x="24.5" y="15.5" width="15" height="3.2" fill="#34d399" />
            <path d="M32 9L33.2 12L36 12.4L33.8 14L34.4 16.5L32 15.2L29.6 16.5L30.2 14L28 12.4L30.8 12Z" fill="#fbbf24" />
          </>
        )}
        {g.style === 'GOLDEN_CHAMPION_2027' && (
          <>
            <circle cx="28.5" cy="25" r="1.6" fill="#0f172a" />
            <circle cx="35.5" cy="25" r="1.6" fill="#0f172a" />
            {/* Radiant 2027 Golden Champion Crown */}
            <path
              d="M21 19L19 8L26.5 13.5L32 5.5L37.5 13.5L45 8L43 19H21Z"
              fill="#fbbf24"
              stroke="#0f172a"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <rect x="22" y="15.5" width="20" height="3.8" fill="#0f172a" />
            <circle cx="32" cy="12" r="2" fill="#ef4444" stroke="#0f172a" strokeWidth="1.2" />
          </>
        )}
        {g.style === 'ALPINE_SKI_PATROL' && (
          <>
            <path d="M21 21A11 11 0 0 1 43 21Z" fill="#dc2626" stroke="#0f172a" strokeWidth="2.4" />
            <rect x="30.5" y="11.5" width="3" height="6" fill="#ffffff" />
            <rect x="29" y="13" width="6" height="3" fill="#ffffff" />
            <rect x="23" y="19" width="18" height="5" rx="2.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.8" />
          </>
        )}
        {g.style === 'TOYMAKER_APPRENTICE' && (
          <>
            <path d="M21 20A11 11 0 0 1 43 20Z" fill="#78350f" stroke="#0f172a" strokeWidth="2.4" />
            <circle cx="27.5" cy="19.5" r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="36.5" cy="19.5" r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="27.5" cy="19.5" r="2" fill="#38bdf8" />
            <circle cx="36.5" cy="19.5" r="2" fill="#38bdf8" />
          </>
        )}
        {g.style === 'CRYSTAL_FJORD_WARDEN' && (
          <>
            <circle cx="28.5" cy="25" r="1.6" fill="#0284c7" />
            <circle cx="35.5" cy="25" r="1.6" fill="#0284c7" />
            <path d="M21 19L17 7L26 14L32 5L38 14L47 7L43 19Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          </>
        )}
        {g.style === 'SHADOW_BLIZZARD_KEEPER' && (
          <>
            <circle cx="32" cy="24" r="11.5" fill="#1e1b4b" stroke="#a855f7" strokeWidth="2.2" />
            <ellipse cx="28" cy="24" rx="2.4" ry="1.3" fill="#38bdf8" />
            <ellipse cx="36" cy="24" rx="2.4" ry="1.3" fill="#38bdf8" />
          </>
        )}
        {g.style === 'CLOCKWORK_TIMEKEEPER' && (
          <>
            <circle cx="32" cy="11" r="6.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" strokeDasharray="3 1.5" />
            <circle cx="32" cy="11" r="2.6" fill="#0f172a" />
            <rect x="22" y="16" width="20" height="4" rx="2" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
            <circle cx="32" cy="18" r="1.6" fill="#22d3ee" />
            <circle cx="28.5" cy="25" r="1.6" fill="#0f172a" />
            <circle cx="35.5" cy="25" r="1.6" fill="#0f172a" />
          </>
        )}
      </svg>
    );
  }

  if (item.category === 'stadium' && item.stadium) {
    const st = item.stadium;
    const gradId = `stadiumThumb_${item.id}`;
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="6" x2="0" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={st.skyTop} />
            <stop offset="55%" stopColor={st.skyMid} />
            <stop offset="100%" stopColor={st.skyBottom} />
          </linearGradient>
          <clipPath id={`${gradId}_clip`}>
            <rect x="5" y="5" width="54" height="54" rx="11" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${gradId}_clip)`}>
          {/* Sky */}
          <rect x="5" y="5" width="54" height="40" fill={`url(#${gradId})`} />

          {/* 1. ALPINE MORNING â€” Smooth Curved Misty Ridges, Hillside Clubhouse, Spruce Woods & Bunting */}
          {st.style === 'ALPINE_MORNING' && (
            <>
              <circle cx="14" cy="13" r="5" fill="#fffbeb" opacity="0.9" />
              {/* Smooth organic curved mountain ridges (zero sharp triangles!) */}
              <path d="M3 42Q13 21 24 28Q36 14 48 26Q56 20 61 42Z" fill="#9ec5e8" />
              <path d="M3 42Q13 21 22 33Q34 15 41 31L36 42Z" fill="#ffffff" opacity="0.9" />
              {/* Off-center hillside alpine chalet clubhouse on left + dense spruce woods on right */}
              <rect x="8" y="31" width="13" height="10" fill="#9c6844" />
              <path d="M6 32L14.5 25L23 32Z" fill="#ffffff" />
              <rect x="12" y="34" width="4" height="4" fill="#fef08a" />
              <path d="M44 42Q49 30 54 42Z M51 42Q55 29 59 42Z" fill="#26635c" />
              <path d="M46 37Q49 32 52 37Z M53 36Q55 31 57 36Z" fill="#ffffff" />
              {/* Wooden bleachers & red/gold/teal bunting */}
              <rect x="22" y="35" width="21" height="9" fill="#9fb3c8" />
              <line x1="22" y1="37.5" x2="43" y2="37.5" stroke="#ffffff" strokeWidth="1.2" />
              <path d="M7 28Q20 33 32 28Q44 33 57 28" stroke="#64748b" strokeWidth="0.9" fill="none" />
              <path d="M13 30L16 34L19 30Z" fill="#dc2626" />
              <path d="M23 30L26 34L29 30Z" fill="#f59e0b" />
              <path d="M36 30L39 34L42 30Z" fill="#0d9488" />
              <path d="M46 30L49 34L52 30Z" fill="#dc2626" />
            </>
          )}

          {/* 2. FROSTY CRISP DAWN â€” Terraced Swiss Chalets, Curved Dawn Ridges & Arched Snowy Footbridge */}
          {st.style === 'FROSTY_CRISP_DAWN' && (
            <>
              <circle cx="35" cy="24" r="10.5" fill="#fef9c3" opacity="0.86" />
              <path d="M3 42Q17 19 31 29Q46 18 61 42Z" fill="#b77694" />
              <path d="M17 42Q31 25 46 19Q54 27 56 42Z" fill="#fff3ec" opacity="0.82" />
              {/* Asymmetric terraced Swiss chalets on left */}
              <rect x="7" y="27" width="15" height="15" fill="#a86b45" />
              <path d="M5 28L14.5 19L24 28Z" fill="#fff5f2" />
              <rect x="11" y="31" width="3.5" height="4" fill="#fef08a" />
              <rect x="16" y="31" width="3.5" height="4" fill="#fef08a" />
              <rect x="22" y="33" width="11" height="9" fill="#b87d56" />
              <path d="M20 34L27.5 28L35 34Z" fill="#fff5f2" />
              {/* Arched snowy wooden footbridge over alpine stream on right */}
              <path d="M35 44Q46 37 59 44Z" fill="#7ab8d8" />
              <path d="M36 40Q47 32 58 40" stroke="#7b4d31" strokeWidth="2.8" fill="none" strokeLinecap="round" />
              <path d="M36 38.5Q47 30.5 58 38.5" stroke="#fff5f2" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <circle cx="37" cy="36" r="1.6" fill="#fef08a" />
              <circle cx="57" cy="36" r="1.6" fill="#fef08a" />
            </>
          )}

          {/* 3. COZY SUNSET PEAKS â€” Grand Stone-and-Timber Mountain Pass Lodge (Left), Pines & String Lanterns */}
          {st.style === 'COZY_SUNSET_PEAKS' && (
            <>
              <circle cx="39" cy="24" r="11" fill="#fef08a" opacity="0.86" />
              <path d="M3 42Q18 19 32 30Q47 17 61 42Z" fill="#883f54" />
              <path d="M22 42Q35 27 47 18Q54 28 57 42Z" fill="#fed7aa" opacity="0.78" />
              {/* Asymmetric grand stone-and-timber mountain pass lodge on left ridge */}
              <circle cx="14" cy="17" r="2.2" fill="#ffedd5" opacity="0.72" />
              <circle cx="17" cy="12" r="2.8" fill="#ffedd5" opacity="0.5" />
              <rect x="7" y="28" width="23" height="15" fill="#9e623d" />
              <rect x="7" y="36" width="23" height="7" fill="#6c5a63" />
              <path d="M5 29L18.5 19L32 29Z" fill="#ffedd5" />
              <rect x="11" y="31" width="4.5" height="5.5" rx="2" fill="#fef08a" />
              <rect x="20" y="31" width="4.5" height="5.5" rx="2" fill="#fef08a" />
              {/* Right slope pine trees + warm string lanterns */}
              <path d="M44 42Q49 30 54 42Z M51 42Q55 31 59 42Z" fill="#3f4554" />
              <path d="M7 27Q32 33 57 27" stroke="#78350f" strokeWidth="0.9" fill="none" />
              <circle cx="18" cy="30" r="1.9" fill="#fef08a" />
              <circle cx="33" cy="31.5" r="1.9" fill="#fbbf24" />
              <circle cx="48" cy="30" r="1.9" fill="#fef08a" />
            </>
          )}

          {/* 4. TWILIGHT NORTHERN AURORA â€” Aurora Curtains, Curved Fjord Cliffs & Staggered Nordic Boathouses */}
          {st.style === 'TWILIGHT_NORTHERN_AURORA' && (
            <>
              <circle cx="15" cy="11" r="1.1" fill="#ffffff" />
              <circle cx="48" cy="10" r="1.2" fill="#fef08a" />
              <path d="M4 16Q18 8 34 15T60 12V20Q46 25 31 19T4 23Z" fill="#34d399" opacity="0.74" />
              <path d="M4 21Q20 13 36 21T60 18V25Q46 29 32 24T4 27Z" fill="#c084fc" opacity="0.58" />
              <path d="M3 37Q16 19 30 32Q46 19 61 37Z" fill="#1d3460" />
              <rect x="5" y="36" width="54" height="8" fill="#113a4a" />
              {/* Staggered crimson & ochre Scandinavian boathouses along quay */}
              <rect x="7" y="29" width="12" height="10" fill="#9e2a2b" />
              <path d="M6 30L13 24L20 30Z" fill="#d1fae5" />
              <rect x="11" y="32" width="3.5" height="3.5" fill="#fef08a" />
              <rect x="19" y="31" width="11" height="8" fill="#c57b27" />
              <path d="M18 32L24.5 27L31 32Z" fill="#d1fae5" />
              <rect x="23" y="33.5" width="3" height="3" fill="#fef08a" />
              <rect x="44" y="28" width="13" height="11" fill="#b86d23" />
              <path d="M43 29L50.5 22.5L58 29Z" fill="#d1fae5" />
              <rect x="48.5" y="32" width="4" height="4" fill="#fef08a" />
            </>
          )}

          {/* 5. STARLIT MIDNIGHT SNOW â€” Asymmetric Clocktower, Gothic Cathedral Spires, Market Stall & Streetlamps */}
          {st.style === 'STARLIT_MIDNIGHT_SNOW' && (
            <>
              <circle cx="14" cy="11" r="1.1" fill="#ffffff" />
              <circle cx="26" cy="10" r="1" fill="#fef08a" />
              <circle cx="49" cy="13" r="4.8" fill="#f8fafc" />
              <circle cx="51.2" cy="11.8" r="4" fill={st.skyTop} />
              {/* Left historic illuminated stone clocktower */}
              <rect x="9" y="21" width="11" height="23" fill="#25365c" />
              <path d="M8 21L14.5 12L21 21Z" fill="#19294d" />
              <circle cx="14.5" cy="26.5" r="3.4" fill="#fef9c3" stroke="#fbbf24" strokeWidth="1" />
              {/* Right-center twin Gothic cathedral spires & rose window */}
              <rect x="33" y="25" width="18" height="19" fill="#18274d" />
              <path d="M32 25L36 12L40 25Z M44 25L48 12L52 25Z" fill="#223666" />
              <circle cx="42" cy="31" r="3.5" fill="#fef08a" />
              {/* Striped Christmas market stall + glowing streetlamp halo */}
              <rect x="19" y="36" width="14" height="8" fill="#7c4a2d" />
              <rect x="18" y="34" width="16" height="3.5" fill="#dc2626" />
              <rect x="21" y="34" width="3" height="3.5" fill="#fef3c7" />
              <rect x="27" y="34" width="3" height="3.5" fill="#fef3c7" />
              <circle cx="54" cy="32" r="3.8" fill="#fef08a" opacity="0.78" />
            </>
          )}

          {/* 6. CANDY CANE WONDERLAND â€” Striped Peppermint Carousel Pavilion, Bakery Cottage & Fairy Lights */}
          {st.style === 'CANDY_CANE_WONDERLAND' && (
            <>
              <path d="M4 44Q18 28 34 36Q48 26 60 44Z" fill="#fce7f0" />
              {/* Left striped peppermint carousel pavilion */}
              <rect x="9" y="29" width="18" height="14" fill="#fbbf24" />
              <rect x="8" y="39" width="20" height="5" fill="#9f1d2c" />
              <path d="M6 29L18 16L30 29Z" fill="#dc2626" />
              <path d="M12 29L18 16L24 29Z" fill="#fff7ed" />
              <circle cx="18" cy="15.5" r="1.8" fill="#fbbf24" />
              <circle cx="10" cy="30" r="1.3" fill="#fef9c3" />
              <circle cx="18" cy="30" r="1.3" fill="#fef9c3" />
              <circle cx="26" cy="30" r="1.3" fill="#fef9c3" />
              {/* Right staggered artisan bakery cottage with frosted roof */}
              <rect x="37" y="29" width="19" height="15" fill="#d99357" />
              <path d="M35 30L46.5 20L58 30Q52 33 46.5 30Q41 33 35 30Z" fill="#ffffff" />
              <rect x="41" y="35" width="5" height="6" fill="#fef08a" />
              <rect x="48" y="35" width="5" height="6" fill="#fde047" />
              {/* Warm fairy light string */}
              <path d="M6 25Q32 31 58 25" stroke="#7c4a2d" strokeWidth="0.9" fill="none" />
              <circle cx="16" cy="27.5" r="1.6" fill="#fef08a" />
              <circle cx="32" cy="29" r="1.7" fill="#fbbf24" />
              <circle cx="48" cy="27.5" r="1.6" fill="#fef08a" />
            </>
          )}

          {/* 7. GLACIER ICE CAVERN â€” Smooth Vaulted Blue Ice Grotto, Arctic Research Cabin & Timber Decks */}
          {st.style === 'GLACIER_ICE_CAVERN' && (
            <>
              <circle cx="32" cy="20" r="15" fill="#bae6fd" opacity="0.45" />
              {/* Smooth curved vaulted blue ice arch (ZERO jagged triangles!) */}
              <path d="M5 5H59V44H52C52 24 44 16 32 16C20 16 12 24 12 44H5Z" fill="#0e5a7a" opacity="0.9" />
              <path d="M12 44C12 24 20 16 32 16C44 16 52 24 52 44" stroke="#bae6fd" strokeWidth="1.6" fill="none" />
              {/* Warm Arctic research outpost cabin on left */}
              <rect x="9" y="31" width="16" height="12" fill="#9c623d" />
              <path d="M7 31L17 24L27 31Z" fill="#e0f2fe" />
              <rect x="12" y="34" width="4" height="4.5" fill="#fef08a" />
              <rect x="18" y="34" width="4" height="4.5" fill="#fde047" />
              {/* Terraced wooden expedition viewing deck & warm amber lanterns on right */}
              <rect x="35" y="36" width="21" height="8" fill="#7c4c2f" />
              <rect x="35" y="34.5" width="21" height="2" fill="#e0f2fe" />
              <circle cx="38" cy="31" r="2.2" fill="#fef08a" />
              <circle cx="51" cy="31" r="2.2" fill="#fbbf24" />
            </>
          )}

          {/* 8. 2027 GOLD FLOODLIGHT NIGHT â€” Two-Tier Grandstands, Lattice Towers, Golden Cones & Roof Banners */}
          {st.style === 'GOLD_FLOODLIGHT_NIGHT_2027' && (
            <>
              <path d="M11 12L17 12L29 44L14 44Z" fill="#fef08a" opacity="0.34" />
              <path d="M53 12L47 12L35 44L50 44Z" fill="#fef08a" opacity="0.34" />
              <line x1="14" y1="14" x2="14" y2="30" stroke="#64748b" strokeWidth="1.8" />
              <line x1="50" y1="14" x2="50" y2="30" stroke="#64748b" strokeWidth="1.8" />
              <rect x="8.5" y="9" width="11" height="5.5" rx="1" fill="#1e293b" stroke="#fbbf24" strokeWidth="0.9" />
              <rect x="44.5" y="9" width="11" height="5.5" rx="1" fill="#1e293b" stroke="#fbbf24" strokeWidth="0.9" />
              <circle cx="14" cy="11.8" r="2" fill="#fffbeb" />
              <circle cx="50" cy="11.8" r="2" fill="#fffbeb" />
              {/* Curved cantilevered stadium roof & two-tier grandstand */}
              <path d="M5 27Q32 21 59 27V30Q32 24 5 30Z" fill="#121d3a" stroke="#fbbf24" strokeWidth="0.9" />
              <rect x="5" y="29" width="54" height="15" fill="#172554" />
              <line x1="5" y1="36" x2="59" y2="36" stroke="#fbbf24" strokeWidth="1.6" />
              <circle cx="14" cy="32.5" r="1.4" fill="#ef4444" />
              <circle cx="23" cy="32.5" r="1.4" fill="#fbbf24" />
              <circle cx="32" cy="32.5" r="1.4" fill="#ffffff" />
              <circle cx="41" cy="32.5" r="1.4" fill="#38bdf8" />
              <circle cx="50" cy="32.5" r="1.4" fill="#ef4444" />
            </>
          )}

          {/* 9. CYBER WINTER NEON ARENA â€” Metropolitan City Skyline, Curved Glass Tiers & Cyan/Gold Lights */}
          {st.style === 'CYBER_WINTER_NEON_ARENA' && (
            <>
              <rect x="7" y="15" width="10" height="29" fill="#152950" />
              <line x1="7" y1="15" x2="7" y2="44" stroke="#38bdf8" strokeWidth="1.2" />
              <rect x="19" y="20" width="8" height="24" fill="#112244" />
              <rect x="37" y="19" width="8" height="25" fill="#112244" />
              <rect x="47" y="14" width="10" height="30" fill="#152950" />
              <line x1="57" y1="14" x2="57" y2="44" stroke="#fbbf24" strokeWidth="1.2" />
              {/* Sleek curved glass-and-steel rooftop tiers with cyan & gold architectural light strips */}
              <path d="M5 34Q32 26 59 34V44H5Z" fill="#162647" />
              <path d="M5 35Q32 28 59 35" stroke="#38bdf8" strokeWidth="1.5" fill="none" />
              <path d="M5 40Q32 34 59 40" stroke="#fbbf24" strokeWidth="1.3" fill="none" />
              <rect x="22" y="20" width="20" height="11" rx="2" fill="#091124" stroke="#38bdf8" strokeWidth="1" />
              <text x="32" y="28" textAnchor="middle" fill="#e0f2fe" fontSize="8" fontWeight="900" fontFamily={THEME.condensedFont}>
                2027
              </text>
            </>
          )}

          {/* 10. GRAND CHAMPIONSHIP GALA â€” Palace Stone Colonnades, 2027 Clocktower, Golden Bunting & Fireworks */}
          {st.style === 'GRAND_CHAMPIONSHIP_GALA' && (
            <>
              <g stroke="#fbbf24" strokeWidth="1.3" strokeLinecap="round" opacity="0.88">
                <line x1="15" y1="10" x2="15" y2="18" />
                <line x1="11" y1="14" x2="19" y2="14" />
                <line x1="12" y1="11" x2="18" y2="17" />
                <line x1="18" y1="11" x2="12" y2="17" />
              </g>
              <g stroke="#f472b6" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
                <line x1="49" y1="9" x2="49" y2="17" />
                <line x1="45" y1="13" x2="53" y2="13" />
              </g>
              {/* Palace stone colonnades with warm arched ballroom windows */}
              <rect x="5" y="29" width="18" height="15" fill="#303b60" />
              <rect x="41" y="29" width="18" height="15" fill="#303b60" />
              <rect x="8" y="33" width="5" height="10" rx="2.5" fill="#fef08a" />
              <rect x="15" y="33" width="5" height="10" rx="2.5" fill="#fbbf24" />
              <rect x="44" y="33" width="5" height="10" rx="2.5" fill="#fbbf24" />
              <rect x="51" y="33" width="5" height="10" rx="2.5" fill="#fef08a" />
              {/* Centered 2027 Countdown Clocktower */}
              <rect x="23" y="17" width="18" height="27" fill="#202c4f" />
              <path d="M21 18L32 8L43 18Z" fill="#312e81" />
              <circle cx="32" cy="29" r="5.6" fill="#fef9c3" stroke="#fbbf24" strokeWidth="1.4" />
              <path d="M32 29V25.5M32 29L34.5 27.5" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
              {/* Sagging golden ceremonial bunting */}
              <path d="M6 39Q32 45 58 39" stroke="#fbbf24" strokeWidth="1.1" fill="none" />
              <path d="M16 41L19 44L22 41Z M42 41L45 44L48 41Z" fill="#fbbf24" />
            </>
          )}

          {/* 11. STARLIGHT FJORD HARBOR â€” Smooth Curved Fjord Cliffs, Village Homes, Snowy Docks & Glowing Boat */}
          {st.style === 'SNOWMAN_VILLAGE_SQUARE' && (
            <>
              <circle cx="15" cy="13" r="4" fill="#f8fafc" opacity="0.9" />
              <circle cx="46" cy="11" r="1.1" fill="#fef08a" />
              <path d="M3 36Q15 18 28 29Q43 17 61 36Z" fill="#243c5e" />
              <path d="M3 36Q15 18 22 31L18 36Z M36 36Q44 19 52 36Z" fill="#cbd5e1" opacity="0.65" />
              <rect x="5" y="34" width="54" height="10" fill="#133356" />
              {/* Hillside Scandinavian village homes above snowy timber dock */}
              <rect x="7" y="27" width="9" height="8" fill="#c47c29" />
              <path d="M6 28L11.5 23L17 28Z" fill="#e2e8f0" />
              <rect x="10" y="30" width="3" height="3" fill="#fef08a" />
              <rect x="46" y="26" width="11" height="9" fill="#9c2b2c" />
              <path d="M45 27L51.5 22L58 27Z" fill="#e2e8f0" />
              <rect x="50" y="29.5" width="3.5" height="3.5" fill="#fef08a" />
              {/* Wooden harbor dock & moored fishing boat with glowing cabin */}
              <rect x="6" y="37" width="17" height="3" fill="#5e3d2a" />
              <rect x="6" y="36" width="17" height="1.2" fill="#e2e8f0" />
              <line x1="35" y1="21" x2="35" y2="37" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx="35" cy="21" r="1.2" fill="#fef9c3" />
              <rect x="30" y="31" width="10" height="6" rx="1" fill="#e2e8f0" />
              <rect x="32" y="32.5" width="6" height="3" fill="#fef08a" />
              <path d="M25 37H45L42 41H28Z" fill="#852024" />
              {/* Warm harbor string lights */}
              <path d="M7 25Q32 30 57 25" stroke="#94a3b8" strokeWidth="0.8" fill="none" />
              <circle cx="19" cy="27.5" r="1.7" fill="#fef08a" />
              <circle cx="32" cy="28.5" r="1.7" fill="#fbbf24" />
              <circle cx="45" cy="27.5" r="1.7" fill="#fef08a" />
            </>
          )}

          {/* 12. TOYMAKER CLOCKWORK PLAZA â€” Asymmetric Timber Workshops, Clock Gable, Evergreen Garland & Brass Lamps */}
          {st.style === 'TOYMAKER_CLOCKWORK_FACTORY' && (
            <>
              <path d="M3 42Q19 25 35 33Q49 24 61 42Z" fill="#563c5e" />
              {/* Asymmetric timber-framed workshops with warm arched display windows */}
              <rect x="6" y="23" width="15" height="21" fill="#e8c99e" />
              <path d="M4 24L13.5 14L23 24Z" fill="#1e3a5f" />
              <rect x="10" y="32" width="7" height="9" rx="3.5" fill="#fef08a" />
              {/* Modest square guild clock gable */}
              <rect x="23" y="21" width="19" height="23" fill="#8f3d2d" />
              <path d="M21 22L32.5 12L44 22Z" fill="#0f5c56" />
              <circle cx="32.5" cy="29" r="5" fill="#fef9c3" stroke="#d97706" strokeWidth="1.5" />
              <path d="M32.5 29V26M32.5 29L35 30" stroke="#451a03" strokeWidth="1.2" strokeLinecap="round" />
              {/* Right taller crimson-roofed workshop */}
              <rect x="44" y="22" width="15" height="22" fill="#f5e1c0" />
              <path d="M42 23L51.5 13L61 23Z" fill="#7f1d1d" />
              <rect x="48" y="32" width="7" height="9" rx="3.5" fill="#fef08a" />
              {/* Evergreen garland & brass streetlamp halos */}
              <path d="M7 35Q32 41 57 35" stroke="#15803d" strokeWidth="2.2" fill="none" />
              <circle cx="14" cy="37" r="3" fill="#fef08a" opacity="0.78" />
              <circle cx="50" cy="37" r="3" fill="#fef08a" opacity="0.78" />
            </>
          )}

          {/* 13. CRYSTAL PALACE GARDENS â€” Glass-Domed Winter Conservatory, Snow Hedge Mazes & Amber Park Lanterns */}
          {st.style === 'FROZEN_HARBOR_LIGHTHOUSE' && (
            <>
              <path d="M3 42Q17 25 32 33Q47 24 61 42Z" fill="#90b3d1" />
              {/* Elegant glass-domed botanical winter greenhouse glowing softly */}
              <circle cx="32" cy="29" r="13" fill="#fef08a" opacity="0.4" />
              <rect x="11" y="30" width="11" height="12" rx="2" fill="#fef3c7" opacity="0.82" stroke="#f8fafc" strokeWidth="1" />
              <rect x="42" y="29" width="12" height="13" rx="2" fill="#fef3c7" opacity="0.82" stroke="#f8fafc" strokeWidth="1" />
              <path d="M21 42V29A11 11 0 0 1 43 29V42Z" fill="#e0f2fe" opacity="0.9" stroke="#f8fafc" strokeWidth="1.2" />
              <rect x="28" y="32" width="8" height="10" rx="4" fill="#fef08a" />
              {/* Layered snow-covered hedge mazes & amber wrought-iron lanterns */}
              <rect x="6" y="37" width="14" height="7" rx="2" fill="#1f5a59" />
              <rect x="6" y="36" width="14" height="2" rx="1" fill="#ffffff" />
              <rect x="44" y="37" width="14" height="7" rx="2" fill="#1f5a59" />
              <rect x="44" y="36" width="14" height="2" rx="1" fill="#ffffff" />
              <circle cx="18" cy="33" r="2.2" fill="#fef08a" />
              <circle cx="46" cy="33" r="2.2" fill="#fef08a" />
            </>
          )}

          {/* 14. AURORA SUMMIT OBSERVATORY â€” Swirling Aurora, Smooth Peaks Over Mist & Asymmetric Copper Domes */}
          {st.style === 'STARLIGHT_OBSERVATORY_PEAK' && (
            <>
              <path d="M4 16Q20 8 36 15T60 12V20Q44 24 28 18T4 21Z" fill="#34d399" opacity="0.76" />
              <path d="M4 21Q20 14 38 21T60 18V25Q44 28 28 23T4 26Z" fill="#a855f7" opacity="0.56" />
              {/* Smooth curved high-altitude mountain peaks + valley cloud mist */}
              <path d="M3 42Q17 20 31 32Q46 19 61 42Z" fill="#1c355c" />
              <ellipse cx="32" cy="34" rx="24" ry="4" fill="#cbd5e1" opacity="0.34" />
              {/* Asymmetric primary copper-domed wooden observatory (left) & smaller dome + weather mast (right) */}
              <rect x="11" y="29" width="18" height="14" fill="#8d6447" />
              <path d="M11 29A9 9 0 0 1 29 29Z" fill="#0f9488" />
              <path d="M20 29Q24 24 22 21" stroke="#fef08a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              <rect x="14" y="33" width="3.5" height="4.5" fill="#fef08a" />
              <rect x="39" y="32" width="14" height="11" fill="#7d563c" />
              <path d="M39 32A7 7 0 0 1 53 32Z" fill="#0f9488" />
              <line x1="35" y1="22" x2="35" y2="41" stroke="#94a3b8" strokeWidth="1.2" />
              <circle cx="35" cy="22" r="1.8" fill="#fef08a" />
            </>
          )}

          {/* 15. ETERNAL 2027 CITADEL â€” Hilltop Amphitheater Arches, Cloud Mist, 2027 Clocktower & Golden Banners */}
          {st.style === 'ETERNAL_2027_CITADEL' && (
            <>
              <path d="M4 15Q20 8 36 14T60 11V18Q44 21 28 16T4 19Z" fill="#34d399" opacity="0.44" />
              <g stroke="#fef08a" strokeWidth="1.3" strokeLinecap="round">
                <line x1="13" y1="10" x2="13" y2="16" />
                <line x1="10" y1="13" x2="16" y2="13" />
                <line x1="51" y1="10" x2="51" y2="16" />
                <line x1="48" y1="13" x2="54" y2="13" />
              </g>
              {/* Smooth distant snowy valley & floating golden cloud mist */}
              <path d="M3 36Q18 22 32 30Q46 21 61 36Z" fill="#312e81" />
              <ellipse cx="15" cy="31" rx="10" ry="4" fill="#fef3c7" opacity="0.32" />
              <ellipse cx="49" cy="31" rx="10" ry="4" fill="#fef3c7" opacity="0.32" />
              {/* Tiered stone amphitheater wings & centered 2027 Golden Clocktower Crest */}
              <rect x="5" y="29" width="18" height="15" fill="#2a355c" />
              <rect x="41" y="29" width="18" height="15" fill="#2a355c" />
              <rect x="8" y="33" width="5" height="10" rx="2.5" fill="#fbbf24" />
              <rect x="15" y="33" width="5" height="10" rx="2.5" fill="#fef08a" />
              <rect x="44" y="33" width="5" height="10" rx="2.5" fill="#fef08a" />
              <rect x="51" y="33" width="5" height="10" rx="2.5" fill="#fbbf24" />
              <rect x="23" y="17" width="18" height="27" fill="#1f294d" />
              <path d="M21 18L32 7L43 18Z" fill="#b45309" />
              <circle cx="32" cy="30" r="5.8" fill="#fef9c3" stroke="#fbbf24" strokeWidth="1.5" />
              <path d="M32 30V26M32 30L35 29" stroke="#1e293b" strokeWidth="1.2" strokeLinecap="round" />
              {/* Golden ceremonial banners across perimeter */}
              <path d="M6 40Q32 45 58 40" stroke="#fbbf24" strokeWidth="1.1" fill="none" />
              <path d="M14 41.5L17 44L20 41.5Z M44 41.5L47 44L50 41.5Z" fill="#fbbf24" />
            </>
          )}

          {/* Winter Pitch Turf & Perspective Penalty Box */}
          <rect x="5" y="44" width="54" height="15" fill={st.pitchDark} />
          <rect x="5" y="48" width="54" height="5" fill={st.pitchLight} />
          <line
            x1="5"
            y1="44"
            x2="59"
            y2="44"
            stroke={st.pitchLineColor}
            strokeWidth="1.8"
          />
          <path
            d="M16 59L23 44H41L48 59"
            stroke={st.pitchLineColor}
            strokeWidth="1.5"
            fill="none"
          />
        </g>
        <rect
          x="5"
          y="5"
          width="54"
          height="54"
          rx="11"
          stroke="#0f172a"
          strokeWidth="3"
        />
      </svg>
    );
  }

  if (item.category === 'ornament' && item.ornament) {
    const o = item.ornament;
    if (o.style === 'BELL_AND_BAUBLE') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <line x1="21" y1="6" x2="21" y2="17" stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="44" y1="6" x2="44" y2="17" stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round" />
          {/* Left Glossy Crimson Bauble */}
          <rect x="16" y="16" width="10" height="5" rx="1.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
          <circle cx="21" cy="36" r="14.5" fill="#dc2626" stroke="#0f172a" strokeWidth="2.8" />
          <rect x="7" y="33.5" width="28" height="5" fill="#fbbf24" />
          <circle cx="16.5" cy="29.5" r="3.2" fill="#ffffff" opacity="0.88" />
          <circle cx="21" cy="36" r="14.5" stroke="#0f172a" strokeWidth="2.8" />
          {/* Right Gleaming 2027 Golden Bell */}
          <circle cx="44" cy="49" r="3.8" fill="#d97706" stroke="#0f172a" strokeWidth="2.2" />
          <path
            d="M44 18C51 18 51 31 56 44Q44 48 32 44C37 31 37 18 44 18Z"
            fill="#fbbf24"
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="18" r="3" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />
          <text
            x="44"
            y="39"
            textAnchor="middle"
            fill="#0f172a"
            fontSize="8.5"
            fontWeight="800"
            fontFamily={THEME.condensedFont}>
            27
          </text>
        </svg>
      );
    }
    if (o.style === 'TWIN_GOLDEN_BELLS_2027') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {[20, 44].map((cx) => (
            <g key={cx}>
              <line x1={cx} y1="6" x2={cx} y2="17" stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx={cx} cy="49" r="3.8" fill="#d97706" stroke="#0f172a" strokeWidth="2.2" />
              <path
                d={`M${cx} 17C${cx + 7} 17 ${cx + 7} 31 ${cx + 12} 44Q${cx} 48 ${cx - 12} 44C${cx - 7} 31 ${cx - 7} 17 ${cx} 17Z`}
                fill="#fbbf24"
                stroke="#0f172a"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <ellipse cx={cx - 4.5} cy="16.5" rx="4.5" ry="2.6" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />
              <ellipse cx={cx + 4.5} cy="16.5" rx="4.5" ry="2.6" fill="#ef4444" stroke="#0f172a" strokeWidth="1.8" />
              <text
                x={cx}
                y="39"
                textAnchor="middle"
                fill="#0f172a"
                fontSize="8.5"
                fontWeight="800"
                fontFamily={THEME.condensedFont}>
                27
              </text>
            </g>
          ))}
        </svg>
      );
    }
    if (o.style === 'CANDY_CANE_WREATHS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="35" r="20" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
          <circle cx="32" cy="35" r="15" stroke="#ef4444" strokeWidth="9" strokeDasharray="8 8" />
          <circle cx="32" cy="35" r="20" stroke="#0f172a" strokeWidth="3" />
          <circle cx="32" cy="35" r="9.5" fill="#1e293b" stroke="#0f172a" strokeWidth="2.8" />
          {/* Emerald Holiday Bow */}
          <ellipse cx="24" cy="14" rx="7.5" ry="4.5" transform="rotate(-20 24 14)" fill="#10b981" stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="40" cy="14" rx="7.5" ry="4.5" transform="rotate(20 40 14)" fill="#10b981" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="32" cy="15" r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.2" />
        </svg>
      );
    }
    if (o.style === 'CRYSTAL_SNOWFLAKES') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <polygon
            points="32,7 38,22 54,19 43,32 54,45 38,42 32,57 26,42 10,45 21,32 10,19 26,22"
            fill="#38bdf8"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon
            points="32,12 36,24 48,22 40,32 48,42 36,40 32,52 28,40 16,42 24,32 16,22 28,24"
            fill="#bae6fd"
          />
          <polygon
            points="32,23 39,27 39,37 32,41 25,37 25,27"
            fill="#ffffff"
            stroke="#0284c7"
            strokeWidth="2"
          />
        </svg>
      );
    }
    if (o.style === 'GINGERBREAD_STARS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <polygon
            points="32,8 39,23 56,25 43,37 46,54 32,45 18,54 21,37 8,25 25,23"
            fill="#b45309"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon
            points="32,15 37,26 49,27.5 40,36 42,47.5 32,41.5 22,47.5 24,36 15,27.5 27,26"
            fill="#d97706"
            stroke="#ffffff"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="19" r="3" fill="#ef4444" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="44" cy="29" r="3" fill="#10b981" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="20" cy="29" r="3" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="32" cy="33" r="3.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
        </svg>
      );
    }
    if (o.style === 'GOLDEN_PINECONES') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M32 14C46 19 49 42 32 56C15 42 18 19 32 14Z"
            fill="#b45309"
            stroke="#0f172a"
            strokeWidth="3"
          />
          {[24, 33, 42].map((cy, row) => (
            <g key={cy}>
              <ellipse cx={25 + (row === 2 ? 3 : 0)} cy={cy} rx="7" ry="4.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
              <ellipse cx={39 - (row === 2 ? 3 : 0)} cy={cy} rx="7" ry="4.5" fill="#f59e0b" stroke="#0f172a" strokeWidth="2" />
              <ellipse cx="32" cy={cy + 3} rx="6.5" ry="4" fill="#fde047" stroke="#0f172a" strokeWidth="1.8" />
            </g>
          ))}
          <ellipse cx="24" cy="14" rx="7" ry="4" transform="rotate(-20 24 14)" fill="#dc2626" stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="40" cy="14" rx="7" ry="4" transform="rotate(20 40 14)" fill="#dc2626" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="32" cy="14.5" r="3.6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    }
    if (o.style === 'MINI_GIFT_BOXES') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="13" y="25" width="38" height="31" rx="3" fill="#dc2626" stroke="#0f172a" strokeWidth="3" />
          <rect x="28" y="25" width="8" height="31" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="13" y="37" width="38" height="7" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
          <rect x="10" y="17" width="44" height="10" rx="3" fill="#ef4444" stroke="#0f172a" strokeWidth="3" />
          <rect x="28" y="17" width="8" height="10" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="24" cy="13" rx="7" ry="4" transform="rotate(-22 24 13)" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.4" />
          <ellipse cx="40" cy="13" rx="7" ry="4" transform="rotate(22 40 13)" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="32" cy="15" r="3.4" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    }
    if (o.style === 'AURORA_LANTERNS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="auroraLanternGrad" x1="32" y1="12" x2="32" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <line x1="32" y1="5" x2="32" y2="12" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="32" cy="32" rx="17" ry="19" fill="url(#auroraLanternGrad)" stroke="#0f172a" strokeWidth="3" />
          <ellipse cx="32" cy="32" rx="9" ry="19" stroke="#0f172a" strokeWidth="1.8" opacity="0.55" />
          <circle cx="32" cy="31" r="7" fill="#f0fdfa" opacity="0.62" />
          <rect x="22" y="10" width="20" height="5.5" rx="2" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.4" />
          <rect x="22" y="48.5" width="20" height="5.5" rx="2" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.4" />
          <line x1="32" y1="54" x2="32" y2="61" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }
    if (o.style === 'CROWN_JEWELS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          {/* Left Faceted Ruby in Gold Setting */}
          <polygon points="20,14 31,24 31,40 20,50 9,40 9,24" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="20,17 28.5,25 28.5,39 20,47 11.5,39 11.5,25" fill="#e11d48" stroke="#0f172a" strokeWidth="2" />
          <polygon points="20,23 25,27 25,37 20,41 15,37 15,27" fill="#fda4af" opacity="0.65" />
          {/* Right Faceted Sapphire in Gold Setting */}
          <polygon points="44,14 55,24 55,40 44,50 33,40 33,24" fill="#fbbf24" stroke="#0f172a" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="44,17 52.5,25 52.5,39 44,47 35.5,39 35.5,25" fill="#2563eb" stroke="#0f172a" strokeWidth="2" />
          <polygon points="44,23 49,27 49,37 44,41 39,37 39,27" fill="#bae6fd" opacity="0.68" />
        </svg>
      );
    }
    if (o.style === 'FROSTED_SNOW_GLOBES') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="29" r="19" fill="#e0f2fe" stroke="#0f172a" strokeWidth="3" />
          <path d="M32 16L41 37H23L32 16Z" fill="#15803d" stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="22" cy="23" r="2.2" fill="#ffffff" />
          <circle cx="42" cy="26" r="2.2" fill="#ffffff" />
          <path d="M19 45H45L48 54H16L19 45Z" fill="#92400e" stroke="#0f172a" strokeWidth="2.8" strokeLinejoin="round" />
        </svg>
      );
    }
    if (o.style === 'GOLDEN_SLEIGH_BELLS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="36" r="19" fill="#fbbf24" stroke="#0f172a" strokeWidth="3" />
          <path d="M18 40Q32 45 46 40" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="42" r="3.4" fill="#0f172a" />
          <ellipse cx="24" cy="16" rx="8" ry="4" transform="rotate(-22 24 16)" fill="#15803d" stroke="#0f172a" strokeWidth="2.2" />
          <ellipse cx="40" cy="16" rx="8" ry="4" transform="rotate(22 40 16)" fill="#15803d" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="32" cy="17" r="4" fill="#ef4444" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    }
    if (o.style === 'TOYMAKER_POCKET_WATCHES') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="11" r="5" fill="#d97706" stroke="#0f172a" strokeWidth="2.4" />
          <circle cx="32" cy="35" r="20" fill="#fbbf24" stroke="#0f172a" strokeWidth="3" />
          <circle cx="32" cy="35" r="15" fill="#fef9c3" stroke="#0f172a" strokeWidth="2.2" />
          <path d="M32 35V24M32 35L41 31" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="32" cy="35" r="2.6" fill="#dc2626" />
        </svg>
      );
    }
    if (o.style === 'AURORA_PRISM_CRYSTALS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="auroraCrystalOrnThumb" x1="20" y1="8" x2="44" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <polygon points="32,7 47,24 44,44 32,57 20,44 17,24" fill="url(#auroraCrystalOrnThumb)" stroke="#0f172a" strokeWidth="3" strokeLinejoin="round" />
          <path d="M32 10V54M19 24H45" stroke="#f0fdfa" strokeWidth="2" opacity="0.85" />
        </svg>
      );
    }
    if (o.style === 'STARLIGHT_2027_MEDALLIONS') {
      return (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#fbbf24" stroke="#0f172a" strokeWidth="3" />
          <circle cx="32" cy="32" r="16" fill="#10b981" stroke="#0f172a" strokeWidth="2.4" />
          <text
            x="32"
            y="36"
            textAnchor="middle"
            fill="#fef9c3"
            fontSize="11.5"
            fontWeight="900"
            fontFamily={THEME.condensedFont}>
            2027
          </text>
        </svg>
      );
    }
    // CHAMPIONSHIP_TROPHIES_2027
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M17 15H9C9 26 14 32 21 32M47 15H55C55 26 50 32 43 32"
          stroke="#0f172a"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M17 15H9C9 26 14 32 21 32M47 15H55C55 26 50 32 43 32"
          stroke="#fbbf24"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M18 11H46V26C46 34.5 39.7 41 32 41C24.3 41 18 34.5 18 26V11Z"
          fill="#fbbf24"
          stroke="#0f172a"
          strokeWidth="3"
        />
        <path d="M22.5 14H28V32C25 30 22.5 27 22.5 23V14Z" fill="#fef9c3" />
        <text
          x="32"
          y="29"
          textAnchor="middle"
          fill="#0f172a"
          fontSize="11"
          fontWeight="800"
          fontFamily={THEME.condensedFont}>
          2027
        </text>
        <rect x="28" y="41" width="8" height="8" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.8" />
        <rect x="19" y="49" width="26" height="8" rx="3" fill="#dc2626" stroke="#0f172a" strokeWidth="2.8" />
      </svg>
    );
  }

  if (item.category === 'mascot' && item.mascot) {
    return <MascotSwatchIcon mascot={item.mascot} />;
  }

  if (item.category === 'explosion' && item.explosion) {
    const exp = item.explosion;
    return (
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="#0f172a"
          stroke={exp.ringColor}
          strokeWidth="2.8"
        />
        {exp.id === 'classic_snow_burst' && (
          <>
            <circle cx="32" cy="32" r="19" stroke="#bae6fd" strokeWidth="3" strokeDasharray="6 4" />
            <path
              d="M32 13V51M15.5 22.5L48.5 41.5M48.5 22.5L15.5 41.5"
              stroke="#ffffff"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="32" cy="32" r="6" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
            <circle cx="19" cy="18" r="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
            <circle cx="46" cy="46" r="4" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1.6" />
          </>
        )}
        {exp.id === 'golden_confetti_shower' && (
          <>
            <circle cx="32" cy="32" r="18" stroke="#fef08a" strokeWidth="3.2" />
            <rect x="16" y="18" width="11" height="6" rx="1.5" transform="rotate(-24 16 18)" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="38" y="17" width="11" height="6" rx="1.5" transform="rotate(28 38 17)" fill="#10b981" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="17" y="42" width="11" height="6" rx="1.5" transform="rotate(22 17 42)" fill="#ef4444" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="37" y="40" width="11" height="6" rx="1.5" transform="rotate(-26 37 40)" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.6" />
            <path d="M32 21L35 29L43 32L35 35L32 43L29 35L21 32L29 29Z" fill="#fef08a" stroke="#0f172a" strokeWidth="1.8" />
          </>
        )}
        {exp.id === 'candy_cane_spiral' && (
          <>
            <path d="M32 32C32 22 44 18 48 27C52 37 41 49 28 47C15 45 12 29 20 19" stroke="#ef4444" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M32 32C32 42 20 46 16 37C12 27 23 15 36 17C47 19 50 32 44 43" stroke="#ffffff" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="32" cy="32" r="7.5" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <path d="M32 24.5A7.5 7.5 0 0 1 39.5 32H32V24.5Z M32 39.5A7.5 7.5 0 0 1 24.5 32H32V39.5Z" fill="#ef4444" />
          </>
        )}
        {exp.id === 'northern_lights_wave' && (
          <>
            <path d="M10 34Q21 15 32 28T54 22" stroke="#2dd4bf" strokeWidth="6" strokeLinecap="round" />
            <path d="M10 42Q22 24 33 36T54 32" stroke="#a855f7" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M12 37Q22 20 33 32T52 27" stroke="#f0fdfa" strokeWidth="2" strokeLinecap="round" />
            <circle cx="21" cy="18" r="3" fill="#34d399" stroke="#0f172a" strokeWidth="1.4" />
            <circle cx="44" cy="45" r="3" fill="#e879f9" stroke="#0f172a" strokeWidth="1.4" />
          </>
        )}
        {exp.id === 'gingerbread_cookie_pop' && (
          <>
            <polygon
              points="32,12 37.5,24 51,25.5 41,35 43.5,48.5 32,42 20.5,48.5 23,35 13,25.5 26.5,24"
              fill="#b45309"
              stroke="#0f172a"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <polygon
              points="32,18 36,26.5 45,27.5 38.5,34 40,43 32,38.5 24,43 25.5,34 19,27.5 28,26.5"
              fill="#d97706"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="31" r="3" fill="#ef4444" stroke="#0f172a" strokeWidth="1.4" />
            <circle cx="17" cy="17" r="2.8" fill="#10b981" stroke="#0f172a" strokeWidth="1.4" />
            <circle cx="47" cy="47" r="2.8" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.4" />
          </>
        )}
        {exp.id === 'crystal_ice_shatter' && (
          <>
            <polygon points="32,10 38,24 52,20 42,32 52,44 38,40 32,54 26,40 12,44 22,32 12,20 26,24" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="32,18 40,32 32,46 24,32" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <polygon points="32,23 36,32 32,41 28,32" fill="#ffffff" />
          </>
        )}
        {exp.id === 'holiday_gift_fountain' && (
          <>
            <rect x="20" y="25" width="24" height="22" rx="3" fill="#dc2626" stroke="#0f172a" strokeWidth="2.4" />
            <rect x="29" y="25" width="6" height="22" fill="#fbbf24" />
            <rect x="20" y="33" width="24" height="6" fill="#fbbf24" />
            <ellipse cx="26" cy="21" rx="6" ry="3.5" transform="rotate(-22 26 21)" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
            <ellipse cx="38" cy="21" rx="6" ry="3.5" transform="rotate(22 38 21)" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
            <rect x="11" y="16" width="9" height="8" rx="1.5" transform="rotate(-18 11 16)" fill="#10b981" stroke="#0f172a" strokeWidth="1.6" />
            <rect x="44" y="15" width="9" height="8" rx="1.5" transform="rotate(18 44 15)" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.6" />
          </>
        )}
        {exp.id === 'solar_flame_nova' && (
          <>
            <circle cx="32" cy="32" r="20" stroke="#ef4444" strokeWidth="4.2" />
            <circle cx="32" cy="32" r="14" stroke="#fbbf24" strokeWidth="3.2" />
            <path
              d="M32 13C38 22 44 27 44 36C44 43 38.6 48 32 48C25.4 48 20 43 20 36C20 27 26 22 32 13Z"
              fill="#f97316"
              stroke="#0f172a"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M32 23C36 29 38.5 32 38.5 37C38.5 41 35.6 44 32 44C28.4 44 25.5 41 25.5 37C25.5 32 28 29 32 23Z"
              fill="#fef08a"
            />
          </>
        )}
        {exp.id === 'cyber_neon_ring' && (
          <>
            <polygon points="32,11 50,21.5 50,42.5 32,53 14,42.5 14,21.5" stroke="#22d3ee" strokeWidth="3.6" fill="none" />
            <circle cx="32" cy="32" r="13.5" stroke="#e879f9" strokeWidth="3.4" strokeDasharray="7 4" />
            <rect x="28" y="28" width="8" height="8" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <rect x="15" y="15" width="5" height="5" fill="#22d3ee" />
            <rect x="44" y="44" width="5" height="5" fill="#e879f9" />
          </>
        )}
        {exp.id === 'grand_fireworks_2027' && (
          <>
            <g stroke="#fbbf24" strokeWidth="2.8" strokeLinecap="round">
              <line x1="32" y1="10" x2="32" y2="21" />
              <line x1="32" y1="43" x2="32" y2="54" />
              <line x1="10" y1="32" x2="21" y2="32" />
              <line x1="43" y1="32" x2="54" y2="32" />
            </g>
            <g stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round">
              <line x1="17" y1="17" x2="24" y2="24" />
              <line x1="40" y1="40" x2="47" y2="47" />
              <line x1="47" y1="17" x2="40" y2="24" />
              <line x1="24" y1="40" x2="17" y2="47" />
            </g>
            <circle cx="15" cy="24" r="2.6" fill="#22d3ee" />
            <circle cx="49" cy="24" r="2.6" fill="#a855f7" />
            <rect x="17" y="25" width="30" height="14" rx="7" fill="#0f172a" stroke="#fbbf24" strokeWidth="2" />
            <text
              x="32"
              y="35.5"
              textAnchor="middle"
              fill="#fbbf24"
              fontSize="11.5"
              fontWeight="900"
              fontFamily={THEME.condensedFont}>
              2027
            </text>
          </>
        )}
      </svg>
    );
  }

  // Nation / Team Flags
  const f = item.flag!;
  return (
    <svg width="66" height="58" viewBox="0 0 66 58" fill="none" aria-hidden="true">
      <path d="M10 8V53" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M10 8V53" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="10" cy="7" r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
      {f.style === 'CHAMPION_STAR_2027' ? (
        <>
          <path
            d="M12 11L58 24L12 39V11Z"
            fill={f.primary}
            stroke="#0f172a"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M12 11L36 18L12 24V11Z" fill={f.secondary} />
          <path d="M12 26L34 32L12 39V26Z" fill={f.accent} />
          <path
            d="M29 18L31 22.8H36L32 25.8L33.5 30.8L29 27.8L24.5 30.8L26 25.8L22 22.8H27L29 18Z"
            fill="#fbbf24"
            stroke="#0f172a"
            strokeWidth="1.4"
          />
        </>
      ) : (
        <>
          <rect
            x="12"
            y="11"
            width="45"
            height="29"
            rx="3"
            fill={f.primary}
            stroke="#0f172a"
            strokeWidth="2.8"
          />
          {f.style === 'HOLIDAY_CUP_BANNER' && (
            <>
              <path d="M26 11H57V40H19L26 11Z" fill={f.secondary} />
              <rect x="12" y="34" width="45" height="6" fill={f.accent} />
              <path
                d="M35 17L37 22H42L38 25.5L39.5 31L35 27.8L30.5 31L32 25.5L28 22H33L35 17Z"
                fill={f.accent}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
            </>
          )}
          {f.style === 'ALPINE_CREST' && (
            <>
              <rect x="12" y="31" width="45" height="9" fill={f.accent} />
              <path
                d="M16 33L28 16L36 27L44 18L54 33H16Z"
                fill={f.secondary}
                stroke="#0f172a"
                strokeWidth="1.8"
              />
            </>
          )}
          {f.style === 'NORTHERN_LIGHTS' && (
            <>
              <path d="M12 22Q28 14 42 22T57 20V29Q42 33 28 26T12 31Z" fill={f.accent} />
              <path d="M12 26Q28 19 42 26T57 24V31Q42 35 28 29T12 33Z" fill={f.secondary} />
              <circle cx="22" cy="16" r="1.8" fill="#ffffff" />
              <circle cx="46" cy="16" r="1.6" fill="#fef08a" />
            </>
          )}
          <rect
            x="12"
            y="11"
            width="45"
            height="29"
            rx="3"
            stroke="#0f172a"
            strokeWidth="2.8"
          />
        </>
      )}
    </svg>
  );
};

const MascotSwatchIcon: React.FC<{mascot: SidelineMascotSpec}> = ({mascot}) => {
  const id = mascot.id;
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="27"
        fill="#0f172a"
        stroke={mascot.secondaryColor}
        strokeWidth="2.8"
      />
      {id === 'pip_penguin' && (
        <>
          <ellipse cx="32" cy="40" rx="13" ry="14" fill="#0f172a" stroke="#f8fafc" strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="8" ry="10" fill="#f8fafc" />
          <rect x="21" y="29" width="22" height="5" rx="2.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="32" cy="22" r="9.5" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.6" />
          <circle cx="29" cy="21" r="1.8" fill="#ffffff" />
          <circle cx="35" cy="21" r="1.8" fill="#ffffff" />
          <polygon points="28,24 36,24 32,29" fill="#f97316" stroke="#0f172a" strokeWidth="1.2" />
          <path d="M24 15A8 8 0 0 1 40 15Z" fill="#ef4444" stroke="#0f172a" strokeWidth="1.5" />
        </>
      )}
      {id === 'barnaby_bear' && (
        <>
          <circle cx="22" cy="17" r="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
          <circle cx="42" cy="17" r="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="14" ry="13" fill="#dc2626" stroke="#0f172a" strokeWidth="2.2" />
          <rect x="20" y="40" width="24" height="4" fill="#fbbf24" />
          <circle cx="32" cy="24" r="11" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.2" />
          <circle cx="28" cy="22" r="1.8" fill="#0f172a" />
          <circle cx="36" cy="22" r="1.8" fill="#0f172a" />
          <ellipse cx="32" cy="27" rx="4.5" ry="3.2" fill="#0f172a" />
        </>
      )}
      {id === 'jingles_elf' && (
        <>
          <polygon points="20,52 24,30 40,30 44,52" fill="#10b981" stroke="#0f172a" strokeWidth="2" />
          <rect x="23" y="40" width="18" height="4" fill="#0f172a" />
          <rect x="29" y="39" width="6" height="6" fill="#fbbf24" />
          <circle cx="32" cy="24" r="9.5" fill="#fef3c7" stroke="#0f172a" strokeWidth="2" />
          <path d="M22 19L33 6L44 19Z" fill="#059669" stroke="#0f172a" strokeWidth="2" />
          <circle cx="33" cy="8" r="3" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.4" />
          <circle cx="29" cy="23.5" r="1.6" fill="#0f172a" />
          <circle cx="35" cy="23.5" r="1.6" fill="#0f172a" />
        </>
      )}
      {id === 'blitzen_reindeer' && (
        <>
          <path d="M25 18L19 8M39 18L45 8" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="32" cy="42" rx="12" ry="12" fill="#b45309" stroke="#0f172a" strokeWidth="2" />
          <circle cx="32" cy="25" r="10" fill="#b45309" stroke="#0f172a" strokeWidth="2" />
          <circle cx="28" cy="23" r="1.7" fill="#0f172a" />
          <circle cx="36" cy="23" r="1.7" fill="#0f172a" />
          <circle cx="32" cy="28.5" r="4" fill="#ef4444" stroke="#0f172a" strokeWidth="1.6" />
        </>
      )}
      {id === 'nutcracker_drummer' && (
        <>
          <rect x="21" y="32" width="22" height="19" rx="3" fill="#dc2626" stroke="#0f172a" strokeWidth="2" />
          <rect x="23" y="42" width="18" height="9" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="1.6" />
          <circle cx="32" cy="25" r="9" fill="#fef3c7" stroke="#0f172a" strokeWidth="2" />
          <rect x="24" y="8" width="16" height="12" fill="#18181b" stroke="#fbbf24" strokeWidth="1.6" />
          <circle cx="29" cy="24" r="1.6" fill="#0f172a" />
          <circle cx="35" cy="24" r="1.6" fill="#0f172a" />
        </>
      )}
      {id === 'frosty_yeti_cub' && (
        <>
          <path d="M22 18L17 10L26 14Z M42 18L47 10L38 14Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.6" />
          <ellipse cx="32" cy="41" rx="14" ry="13" fill="#e0f2fe" stroke="#0f172a" strokeWidth="2" />
          <circle cx="32" cy="24" r="11" fill="#bae6fd" stroke="#0f172a" strokeWidth="2" />
          <circle cx="28" cy="23" r="1.8" fill="#0f172a" />
          <circle cx="36" cy="23" r="1.8" fill="#0f172a" />
          <polygon points="28,28 31,32 33,28" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
        </>
      )}
      {id === 'aurora_fox' && (
        <>
          <path d="M40 44Q55 34 52 22Q44 24 38 38Z" fill="#2dd4bf" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="21,22 19,9 30,17" fill="#f97316" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="43,22 45,9 34,17" fill="#f97316" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="32" cy="42" rx="11" ry="12" fill="#f97316" stroke="#0f172a" strokeWidth="2" />
          <ellipse cx="32" cy="25" rx="11" ry="9" fill="#f97316" stroke="#0f172a" strokeWidth="2" />
          <circle cx="28" cy="24" r="1.7" fill="#0f172a" />
          <circle cx="36" cy="24" r="1.7" fill="#0f172a" />
          <circle cx="32" cy="29" r="2.2" fill="#0f172a" />
        </>
      )}
      {id === 'clockwork_soldier' && (
        <>
          <rect x="21" y="32" width="22" height="20" rx="3" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="32" cy="42" r="6" fill="#fef9c3" stroke="#fbbf24" strokeWidth="1.6" />
          <path d="M32 42V38M32 42L35 42" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="32" cy="23" r="9.5" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
          <path d="M22 20A10 10 0 0 1 42 20Z" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="29" cy="23.5" r="1.6" fill="#0284c7" />
          <circle cx="35" cy="23.5" r="1.6" fill="#0284c7" />
        </>
      )}
      {id === 'starlight_phoenix' && (
        <>
          <ellipse cx="18" cy="36" rx="9" ry="5" transform="rotate(-24 18 36)" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="46" cy="36" rx="9" ry="5" transform="rotate(24 46 36)" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="26,18 32,7 38,18" fill="#fde047" stroke="#0f172a" strokeWidth="1.6" />
          <ellipse cx="32" cy="40" rx="10" ry="12" fill="#f97316" stroke="#0f172a" strokeWidth="2" />
          <circle cx="32" cy="24" r="9" fill="#f97316" stroke="#0f172a" strokeWidth="2" />
          <circle cx="29" cy="23" r="1.6" fill="#0f172a" />
          <circle cx="35" cy="23" r="1.6" fill="#0f172a" />
          <polygon points="29,26 35,26 32,30" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.2" />
        </>
      )}
      {id === 'mascot_2027_golden_dragon' && (
        <>
          <ellipse cx="18" cy="35" rx="8" ry="4.5" transform="rotate(-24 18 35)" fill="#10b981" stroke="#0f172a" strokeWidth="1.8" />
          <ellipse cx="46" cy="35" rx="8" ry="4.5" transform="rotate(24 46 35)" fill="#10b981" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M25 18L20 9L29 15Z M39 18L44 9L35 15Z" fill="#fef9c3" stroke="#0f172a" strokeWidth="1.6" />
          <ellipse cx="32" cy="41" rx="11" ry="12" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
          <rect x="22" y="30" width="20" height="5" rx="2.5" fill="#ef4444" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="32" cy="23" r="9.5" fill="#fbbf24" stroke="#0f172a" strokeWidth="2" />
          <circle cx="29" cy="22" r="1.6" fill="#0f172a" />
          <circle cx="35" cy="22" r="1.6" fill="#0f172a" />
        </>
      )}
    </svg>
  );
};

const ProSkillEmblemIcon: React.FC<{
  skill: ProStrikerSkillSpec;
  locked?: boolean;
  size?: number;
}> = ({skill, locked = false, size = 60}) => {
  const accent = locked ? '#64748b' : skill.accentColor;
  const secondary = locked ? '#94a3b8' : skill.secondaryColor;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true">
      {/* Hexagonal Pro Skill Crest */}
      <polygon
        points="32,5 55,18 55,46 32,59 9,46 9,18"
        fill="#0f172a"
        stroke={accent}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <polygon
        points="32,11 49,21 49,43 32,53 15,43 15,21"
        fill="#1e293b"
        stroke={secondary}
        strokeWidth="1.5"
        strokeOpacity="0.6"
      />
      {skill.id === 'outside_foot_curve' && (
        <path
          d="M18 44C20 26 32 18 46 20M40 15L47 20L41 26"
          stroke={accent}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {skill.id === 'dipping_knuckle' && (
        <path
          d="M16 26C28 18 38 22 44 43M38 38L44 44L49 37"
          stroke={accent}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {skill.id === 'soft_loft_chip' && (
        <path
          d="M17 44Q32 10 47 36M42 36H48V30"
          stroke={accent}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {skill.id === 'steady_wind_control' && (
        <>
          <path d="M16 26H42C46 26 48 22 45 19" stroke={accent} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M16 36H46" stroke={secondary} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M22 44H40" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
      {skill.id === 'rocket_shot_power' && (
        <path
          d="M35 13L21 34H32L29 51L44 29H33L35 13Z"
          fill={accent}
          stroke={secondary}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {skill.id === 'bicycle_volley_timing' && (
        <>
          <circle cx="32" cy="32" r="14" stroke={accent} strokeWidth="3.4" strokeDasharray="6 4" />
          <circle cx="32" cy="32" r="6" fill={secondary} />
        </>
      )}
      {skill.id === 'power_header_leap' && (
        <>
          <path d="M32 16L44 30H36V46H28V30H20L32 16Z" fill={accent} stroke={secondary} strokeWidth="1.8" strokeLinejoin="round" />
        </>
      )}
      {skill.id === 'ice_grip_cleats' && (
        <>
          <path d="M18 36H46L42 26L34 28L28 22L18 36Z" fill={accent} stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M22 38V44M30 38V44M38 38V44M44 38V44" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {skill.id === 'quick_pass_vision' && (
        <>
          <circle cx="22" cy="40" r="5" fill={accent} />
          <circle cx="42" cy="24" r="5" fill={secondary} />
          <path d="M26 37L38 27" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="3 3" />
        </>
      )}
      {skill.id === 'calm_final_shot' && (
        <>
          <circle cx="32" cy="32" r="14" stroke={accent} strokeWidth="3.2" />
          <path d="M32 23V32L39 36" stroke={secondary} strokeWidth="3.4" strokeLinecap="round" />
        </>
      )}
      {skill.id === 'captain_morale_boost' && (
        <path
          d="M32 15L45 20V32C45 40 39 46 32 49C25 46 19 40 19 32V20L32 15Z"
          fill={accent}
          stroke={secondary}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}
      {skill.id === 'champion_instinct_2027' && (
        <path
          d="M32 14L36.2 24.4L47.5 25.3L38.8 32.7L41.5 43.8L32 37.8L22.5 43.8L25.2 32.7L16.5 25.3L27.8 24.4L32 14Z"
          fill={accent}
          stroke={secondary}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

/**
 * Session 8 + Hotfix 11A-1: Spacious Unified Deep Alpine Navy + 2px Warm Gold
 * Player Progress Strip rendered via `drawUnifiedCard()` + `drawFittedText()`
 * at crisp `14.5px` extra-bold `UI_SANS_FONT` (`14px+` mobile floor) so all 4
 * live readouts (`GOLD: XXX`, `SEASON XX OF 20`, `PROLOGUE: COMPLETE / IN PROGRESS`,
 * and `UNLOCKED: X OF 110`) breathe comfortably inside `x: 20..520, y: 136..202`.
 */
const LockerPlayerProgressStrip: React.FC<{
  summary: PlayerProgressSummary;
}> = ({summary}) => {
  const stripCanvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const drawStrip = () => {
      const canvas = stripCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = 500;
      const h = 66;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(w * dpr);
      const targetH = Math.floor(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Unified Deep Alpine Navy card (rgba(15, 23, 42, 0.96)) + 2px Warm Gold border
      drawUnifiedCard(ctx, 1, 1, w - 2, h - 5, {
        variant: 'navy',
        radius: 14,
        borderColor: UNIFIED_UI.gold,
        borderWidth: 2,
        shadowOffsetY: 3,
      });

      // Subtle inner grid dividers separating the 2x2 live progress cells
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 9);
      ctx.lineTo(w * 0.5, h - 11);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14, (h - 3) * 0.5);
      ctx.lineTo(w - 14, (h - 3) * 0.5);
      ctx.stroke();
      ctx.restore();

      const row1Y = 18.5;
      const row2Y = 44.5;
      const cellMaxW = 224;
      const baseFont = `800 14.5px ${UI_SANS_FONT}`;

      // Top-Left Cell: Small Gold Coin Emblem + `GOLD: XXX` (Warm Gold)
      const coinCx = 21;
      const coinCy = row1Y;
      ctx.save();
      ctx.fillStyle = UNIFIED_UI.gold;
      ctx.strokeStyle = UNIFIED_UI.inkBorder;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(coinCx, coinCy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(coinCx, coinCy, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawFittedText(
        ctx,
        sanitizeStoryText(summary.goldLabel),
        34,
        row1Y + 0.5,
        cellMaxW - 14,
        baseFont,
        14,
        {
          fillColor: UNIFIED_UI.gold,
          align: 'left',
          baseline: 'middle',
        },
      );

      // Top-Right Cell: `SEASON XX OF 20` (Crisp White)
      drawFittedText(
        ctx,
        sanitizeStoryText(summary.seasonLabel),
        w * 0.5 + 14,
        row1Y + 0.5,
        cellMaxW,
        baseFont,
        14,
        {
          fillColor: UNIFIED_UI.white,
          align: 'left',
          baseline: 'middle',
        },
      );

      // Bottom-Left Cell: `PROLOGUE: COMPLETE` (Emerald) OR `PROLOGUE: IN PROGRESS` (Warm Gold)
      drawFittedText(
        ctx,
        sanitizeStoryText(summary.prologueLabel),
        14,
        row2Y + 0.5,
        cellMaxW + 4,
        baseFont,
        13.5,
        {
          fillColor: summary.prologueCompleted
            ? UNIFIED_UI.emerald
            : UNIFIED_UI.gold,
          align: 'left',
          baseline: 'middle',
        },
      );

      // Bottom-Right Cell: `UNLOCKED: X OF 110` (Crisp White, Warm Gold at 110 OF 110)
      drawFittedText(
        ctx,
        sanitizeStoryText(summary.unlockedLabel),
        w * 0.5 + 14,
        row2Y + 0.5,
        cellMaxW,
        baseFont,
        14,
        {
          fillColor:
            summary.unlockedCount >= summary.totalUnlockables
              ? UNIFIED_UI.gold
              : UNIFIED_UI.white,
          align: 'left',
          baseline: 'middle',
        },
      );
    };

    drawStrip();
    const fonts = (document as Document & {fonts?: {ready?: Promise<unknown>}})
      .fonts;
    let cancelled = false;
    fonts?.ready?.then(() => {
      if (!cancelled) drawStrip();
    });
    return () => {
      cancelled = true;
    };
  }, [summary]);

  return (
    <canvas
      ref={stripCanvasRef}
      width={500}
      height={66}
      aria-label={sanitizeStoryText(
        `${summary.goldLabel}, ${summary.seasonLabel}, ${summary.prologueLabel}, ${summary.unlockedLabel}`,
      )}
      className="block w-[500px] h-[66px] pointer-events-none"
    />
  );
};

/**
 * Session 13: Crisp DPR-scaled Canvas Tier Badge (`TIER 1 STARTER` .. `TIER 5 LEGEND`)
 * rendered via `drawEconomyTierBadgePill()` -> `drawFittedText()` at `14px` bold `UI_SANS_FONT`.
 */
const LockerTierBadgeCanvas: React.FC<{
  tier: EconomyTierId;
  width?: number;
  height?: number;
}> = ({tier, width = 148, height = 26}) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const drawBadge = () => {
      const canvas = ref.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.floor(width * dpr);
      const th = Math.floor(height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawEconomyTierBadgePill(
        ctx,
        width * 0.5,
        height * 0.5 - 1,
        width - 4,
        height - 4,
        tier,
      );
    };
    drawBadge();
    const fonts = (document as Document & {fonts?: {ready?: Promise<unknown>}})
      .fonts;
    let cancelled = false;
    fonts?.ready?.then(() => {
      if (!cancelled) drawBadge();
    });
    return () => {
      cancelled = true;
    };
  }, [tier, width, height]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{width: `${width}px`, height: `${height}px`}}
      className="block shrink-0 pointer-events-none"
    />
  );
};

/**
 * Session 13: Crisp DPR-scaled Canvas Price Pill (`FREE`, `1,200 GOLD`, `CLEAR SEASON 20`)
 * rendered via `drawEconomyPricePill()` -> `drawFittedText()` at `14px` bold `UI_SANS_FONT`.
 */
const LockerPriceBadgeCanvas: React.FC<{
  label: string;
  textColor?: string;
  borderColor?: string;
  width?: number;
  height?: number;
}> = ({
  label,
  textColor = UNIFIED_UI.gold,
  borderColor = UNIFIED_UI.gold,
  width = 148,
  height = 28,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const drawPrice = () => {
      const canvas = ref.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.floor(width * dpr);
      const th = Math.floor(height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawEconomyPricePill(
        ctx,
        width * 0.5,
        height * 0.5 - 1,
        width - 4,
        height - 4,
        label,
        textColor,
        borderColor,
      );
    };
    drawPrice();
    const fonts = (document as Document & {fonts?: {ready?: Promise<unknown>}})
      .fonts;
    let cancelled = false;
    fonts?.ready?.then(() => {
      if (!cancelled) drawPrice();
    });
    return () => {
      cancelled = true;
    };
  }, [label, textColor, borderColor, width, height]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{width: `${width}px`, height: `${height}px`}}
      className="block shrink-0 pointer-events-none"
    />
  );
};

/**
 * Session 13: Unified Deep Alpine Navy + 2px Warm Gold itemized `GOLD BREAKDOWN`
 * Match Summary Card rendered directly via `drawGoldBreakdownCard()` (`drawFittedText()`
 * at `14px+` bold `UI_SANS_FONT`, zero truncation, zero special characters).
 */
export const GoldBreakdownCard: React.FC<{
  breakdown: GoldBreakdownSnapshot;
  compact?: boolean;
  title?: string;
  className?: string;
}> = ({breakdown, compact = false, title, className = ''}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logicalW = 356;
  const logicalH = computeGoldBreakdownCardHeight(breakdown, compact);

  useLayoutEffect(() => {
    const drawCard = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.floor(logicalW * dpr);
      const th = Math.floor(logicalH * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalW, logicalH);
      drawGoldBreakdownCard(ctx, 1, 1, logicalW - 2, logicalH - 2, breakdown, {
        compact,
        title,
      });
    };
    drawCard();
    const fonts = (document as Document & {fonts?: {ready?: Promise<unknown>}})
      .fonts;
    let cancelled = false;
    fonts?.ready?.then(() => {
      if (!cancelled) drawCard();
    });
    return () => {
      cancelled = true;
    };
  }, [breakdown, compact, title, logicalH]);

  return (
    <canvas
      ref={canvasRef}
      width={logicalW}
      height={logicalH}
      aria-label={sanitizeStoryText(
        `GOLD BREAKDOWN TOTAL GOLD EARNED +${formatGoldNumber(breakdown.totalGold)} GOLD`,
      )}
      style={{aspectRatio: `${logicalW} / ${logicalH}`}}
      className={`block w-full max-w-[356px] h-auto pointer-events-none ${className}`}
    />
  );
};

export interface LockerRoomOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  goldCoins: number;
  cupTrophies: number;
  unlockedItems: string[];
  equipped: EquippedLoadout;
  skillLevels: Record<string, number>;
  currentCareerEpisode: number;
  progressSummary: PlayerProgressSummary;
  dominantFoot: DominantFoot;
  categoryIndex: number;
  itemIndex: number;
  onChangeCategory: (nextCatIndex: number) => void;
  onChangeItem: (nextItemIndex: number) => void;
  onChangeDominantFoot: (foot: DominantFoot) => void;
  onPrimaryAction: (
    item: CosmeticItem,
  ) => 'UNLOCKED' | 'EQUIPPED' | 'INSUFFICIENT_GOLD' | 'LOCKED_REWARD' | 'NOOP';
  onUpgradeSkill: (
    skillId: ProSkillId,
  ) => 'UPGRADED' | 'MAXED' | 'LOCKED' | 'INSUFFICIENT_GOLD';
  onPlayCareer: () => void;
  onPlayEndless: () => void;
  onBack: () => void;
  backBtnRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

export const LockerRoomOverlay: React.FC<LockerRoomOverlayProps> = ({
  canvasRef,
  goldCoins,
  cupTrophies,
  unlockedItems,
  equipped,
  skillLevels,
  currentCareerEpisode,
  progressSummary,
  dominantFoot,
  categoryIndex,
  itemIndex,
  onChangeCategory,
  onChangeItem,
  onChangeDominantFoot,
  onPrimaryAction,
  onUpgradeSkill,
  onPlayCareer,
  onPlayEndless,
  onBack,
  backBtnRef,
  keyboardActive = true,
}) => {
  const stageBoxRef = useRef<HTMLDivElement>(null);

  const catCount = LOCKER_ROOM_TABS.length;
  const safeCatIdx = ((categoryIndex % catCount) + catCount) % catCount;
  const currentCategory = LOCKER_ROOM_TABS[safeCatIdx];
  const currentTabId = currentCategory.id;
  const isSkillsTab = currentTabId === 'skills';

  const categoryItems =
    currentTabId === 'skills' ? [] : getItemsByCategory(currentTabId);
  const itemCount = Math.max(
    1,
    isSkillsTab ? PRO_STRIKER_SKILLS.length : categoryItems.length,
  );
  const safeItemIdx = ((itemIndex % itemCount) + itemCount) % itemCount;
  const currentItem: CosmeticItem | null = isSkillsTab
    ? null
    : (categoryItems[safeItemIdx] ?? null);
  const currentSkill: ProStrikerSkillSpec | null = isSkillsTab
    ? (PRO_STRIKER_SKILLS[safeItemIdx] ?? PRO_STRIKER_SKILLS[0])
    : null;

  const highestUnlockedSeason =
    getHighestUnlockedCareerSeason(currentCareerEpisode);
  const skillUnlocked = currentSkill
    ? isProSkillUnlocked(currentSkill.id, highestUnlockedSeason)
    : false;
  const skillLevel = currentSkill
    ? getProSkillLevel(currentSkill.id, skillLevels, highestUnlockedSeason)
    : 0;
  const skillUpgradeCost =
    currentSkill && skillUnlocked ? getSkillUpgradeCost(skillLevel) : null;
  const skillStatReadout = currentSkill
    ? getSkillStatReadout(currentSkill.id, skillLevel)
    : '';

  const isOwned = currentItem
    ? (currentItem.price === 0 && !currentItem.unlockOnlyByReward) ||
      unlockedItems.includes(currentItem.id)
    : false;
  const isRewardLocked = Boolean(
    currentItem && currentItem.unlockOnlyByReward && !isOwned,
  );
  const isEquipped = currentItem
    ? equipped[currentItem.category] === currentItem.id
    : false;
  const canAfford = isSkillsTab
    ? Boolean(
        skillUnlocked &&
          skillUpgradeCost !== null &&
          goldCoins >= skillUpgradeCost,
      )
    : Boolean(currentItem && !isRewardLocked && goldCoins >= currentItem.price);

  // Stage 1:1 coordinate scaling
  const {stageSize, isShortLandscape} = useStageMetrics(canvasRef, stageBoxRef);

  // Tactile press, drag, shake & status toast feedback
  type PressKind =
    | 'catPrev'
    | 'catNext'
    | 'itemPrev'
    | 'itemNext'
    | 'footLeft'
    | 'footRight'
    | 'footAuto'
    | 'action'
    | 'back'
    | 'playCareer'
    | 'playEndless'
    | 'catDrag'
    | 'itemDrag'
    | null;

  const [pressedControl, setPressedControl] = useState<PressKind>(null);
  const [catDragOffsetX, setCatDragOffsetX] = useState(0);
  const [itemDragOffsetX, setItemDragOffsetX] = useState(0);
  const [shakeCount, setShakeCount] = useState(0);
  const [toast, setToast] = useState<{
    text: string;
    tone: 'gold' | 'emerald' | 'crimson';
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activePointerIdRef = useRef<number | null>(null);
  const pressKindRef = useRef<PressKind>(null);
  const dragStartLogicalXRef = useRef(0);
  const lastActionFireMsRef = useRef(0);
  const lastStepFireMsRef = useRef(0);

  const showToast = useCallback(
    (text: string, tone: 'gold' | 'emerald' | 'crimson') => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToast({text, tone});
      toastTimerRef.current = setTimeout(() => {
        toastTimerRef.current = null;
        setToast(null);
      }, 1450);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const stepCategoryOnce = useCallback(
    (delta: number) => {
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 90) return;
      lastStepFireMsRef.current = now;
      soundEngine.playCarouselTap();
      onChangeCategory((safeCatIdx + delta + catCount) % catCount);
    },
    [catCount, onChangeCategory, safeCatIdx],
  );

  const stepItemOnce = useCallback(
    (delta: number) => {
      if (itemCount <= 1) return;
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 90) return;
      lastStepFireMsRef.current = now;
      soundEngine.playCarouselTap();
      onChangeItem((safeItemIdx + delta + itemCount) % itemCount);
    },
    [itemCount, onChangeItem, safeItemIdx],
  );

  const triggerPrimaryActionOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 200) return;
    lastActionFireMsRef.current = now;

    if (isSkillsTab && currentSkill) {
      const res = onUpgradeSkill(currentSkill.id);
      if (res === 'UPGRADED') {
        showToast(sanitizeStoryText(`SKILL UPGRADED TO LEVEL ${skillLevel + 1}!`), 'emerald');
      } else if (res === 'MAXED') {
        showToast(sanitizeStoryText('MAX LEVEL 10 REACHED!'), 'gold');
      } else if (res === 'LOCKED') {
        setShakeCount((c) => c + 1);
        showToast(
          sanitizeStoryText(`REACH SEASON ${currentSkill.unlockSeason} TO UNLOCK`),
          'gold',
        );
      } else if (res === 'INSUFFICIENT_GOLD') {
        setShakeCount((c) => c + 1);
        showToast('NEED MORE GOLD', 'crimson');
      }
      return;
    }

    if (!currentItem) return;
    const res = onPrimaryAction(currentItem);
    if (res === 'UNLOCKED') {
      showToast('UNLOCKED & EQUIPPED!', 'gold');
    } else if (res === 'EQUIPPED') {
      showToast('EQUIPPED!', 'emerald');
    } else if (res === 'INSUFFICIENT_GOLD') {
      setShakeCount((c) => c + 1);
      showToast('NEED MORE GOLD', 'crimson');
    } else if (res === 'LOCKED_REWARD') {
      setShakeCount((c) => c + 1);
      showToast(
        sanitizeStoryText(
          `${currentItem.unlockRequirementLabel ?? 'CLEAR SEASON 20'} TO UNLOCK`,
        ),
        'gold',
      );
    }
  }, [
    currentItem,
    currentSkill,
    isSkillsTab,
    onPrimaryAction,
    onUpgradeSkill,
    showToast,
    skillLevel,
  ]);

  const triggerBackOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 200) return;
    lastActionFireMsRef.current = now;
    onBack();
  }, [onBack]);

  const triggerPlayCareerOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 220) return;
    lastActionFireMsRef.current = now;
    onPlayCareer();
  }, [onPlayCareer]);

  const triggerPlayEndlessOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 220) return;
    lastActionFireMsRef.current = now;
    onPlayEndless();
  }, [onPlayEndless]);

  const selectDominantFootOnce = useCallback(
    (foot: DominantFoot) => {
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 90) return;
      lastStepFireMsRef.current = now;
      if (foot === dominantFoot) return;
      onChangeDominantFoot(foot);
      showToast(
        sanitizeStoryText(`KICK FOOT: ${formatDominantFootLabel(foot)}`),
        'gold',
      );
    },
    [dominantFoot, onChangeDominantFoot, showToast],
  );

  // Desktop keyboard navigation: Left/Right = items, Up/Down = categories, Enter/Space = equip/unlock
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepItemOnce(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepItemOnce(1);
      } else if (e.key === 'ArrowUp' || e.code === 'ArrowUp') {
        e.preventDefault();
        stepCategoryOnce(-1);
      } else if (e.key === 'ArrowDown' || e.code === 'ArrowDown') {
        e.preventDefault();
        stepCategoryOnce(1);
      } else if (
        e.key === 'Enter' ||
        e.code === 'Enter' ||
        e.key === ' ' ||
        e.code === 'Space'
      ) {
        const active = document.activeElement;
        if (active === backBtnRef?.current) {
          e.preventDefault();
          triggerBackOnce();
          return;
        }
        e.preventDefault();
        triggerPrimaryActionOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    backBtnRef,
    keyboardActive,
    stepCategoryOnce,
    stepItemOnce,
    triggerBackOnce,
    triggerPrimaryActionOnce,
  ]);

  const mapPointerToLogical = useCallback(
    (clientX: number, clientY: number) => {
      const el = canvasRef.current ?? stageBoxRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return clientToLogical(clientX, clientY, rect);
    },
    [canvasRef],
  );

  // Strict isolated 1:1 logical hitboxes & drag-capture zones (zero overlap!)
  const inActionPill = (lx: number, ly: number, pad = 0) =>
    lx >= 130 - pad && lx <= 410 + pad && ly >= 802 - pad && ly <= 864 + pad;
  const inBackPill = (lx: number, ly: number, pad = 0) =>
    lx >= 20 - pad && lx <= 150 + pad && ly >= 882 - pad && ly <= 934 + pad;
  const inPlayCareerPill = (lx: number, ly: number, pad = 0) =>
    lx >= 160 - pad && lx <= 335 + pad && ly >= 882 - pad && ly <= 934 + pad;
  const inPlayEndlessPill = (lx: number, ly: number, pad = 0) =>
    lx >= 345 - pad && lx <= 520 + pad && ly >= 882 - pad && ly <= 934 + pad;
  const inCatPrev = (lx: number, ly: number, pad = 8) =>
    lx >= 50 - pad && lx <= 102 + pad && ly >= 544 - pad && ly <= 598 + pad;
  const inCatNext = (lx: number, ly: number, pad = 8) =>
    lx >= 438 - pad && lx <= 490 + pad && ly >= 544 - pad && ly <= 598 + pad;
  const inFootLeft = (lx: number, ly: number, pad = 4) =>
    lx >= 190 - pad && lx <= 282 + pad && ly >= 488 - pad && ly <= 534 + pad;
  const inFootRight = (lx: number, ly: number, pad = 4) =>
    lx >= 290 - pad && lx <= 382 + pad && ly >= 488 - pad && ly <= 534 + pad;
  const inFootAuto = (lx: number, ly: number, pad = 4) =>
    lx >= 390 - pad && lx <= 482 + pad && ly >= 488 - pad && ly <= 534 + pad;
  const inCatDragZone = (lx: number, ly: number) =>
    lx >= 108 && lx <= 432 && ly >= 538 && ly <= 604;
  const inItemPrev = (lx: number, ly: number, pad = 8) =>
    lx >= 50 - pad && lx <= 102 + pad && ly >= 650 - pad && ly <= 722 + pad;
  const inItemNext = (lx: number, ly: number, pad = 8) =>
    lx >= 438 - pad && lx <= 490 + pad && ly >= 650 - pad && ly <= 722 + pad;
  const inItemDragZone = (lx: number, ly: number) =>
    lx >= 108 && lx <= 432 && ly >= 602 && ly <= 766;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = mapPointerToLogical(e.clientX, e.clientY);
    if (!pt) return;

    // 1. Primary Action Pill (y: 812..872) â€” isolated, never captured by carousels
    if (inActionPill(pt.x, pt.y, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'action';
      setPressedControl('action');
      return;
    }

    // 2. Bottom Quick-Launch Row (y: 890..938): BACK, PLAY CAREER, PLAY ENDLESS â€” isolated 1:1 hitboxes
    if (inBackPill(pt.x, pt.y, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'back';
      setPressedControl('back');
      return;
    }
    if (inPlayCareerPill(pt.x, pt.y, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'playCareer';
      setPressedControl('playCareer');
      return;
    }
    if (inPlayEndlessPill(pt.x, pt.y, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'playEndless';
      setPressedControl('playEndless');
      return;
    }

    // 2B. Session 12 Dominant Foot Selector Pills (y: 488..534 â€” 46px generous touch height, isolated from drag zones!)
    if (inFootLeft(pt.x, pt.y, 4)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'footLeft';
      setPressedControl('footLeft');
      return;
    }
    if (inFootRight(pt.x, pt.y, 4)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'footRight';
      setPressedControl('footRight');
      return;
    }
    if (inFootAuto(pt.x, pt.y, 4)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'footAuto';
      setPressedControl('footAuto');
      return;
    }

    // 3. Row 1 Category Arrows
    if (inCatPrev(pt.x, pt.y, 8)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'catPrev';
      setPressedControl('catPrev');
      return;
    }
    if (inCatNext(pt.x, pt.y, 8)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'catNext';
      setPressedControl('catNext');
      return;
    }

    // 4. Row 2 Item Arrows
    if (inItemPrev(pt.x, pt.y, 8)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'itemPrev';
      setPressedControl('itemPrev');
      return;
    }
    if (inItemNext(pt.x, pt.y, 8)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'itemNext';
      setPressedControl('itemNext');
      return;
    }

    // 5. Pagination dot direct clicks
    if ((e.target as HTMLElement | null)?.closest('[role="tab"]')) {
      return;
    }

    // 6. Isolated Row 1 Category Drag Zone (y: 545..615)
    if (inCatDragZone(pt.x, pt.y)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'catDrag';
      dragStartLogicalXRef.current = pt.x;
      setCatDragOffsetX(0);
      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture issues
        }
      }
      return;
    }

    // 7. Isolated Row 2 Item Showcase Drag Zone (y: 635..795)
    if (inItemDragZone(pt.x, pt.y)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'itemDrag';
      dragStartLogicalXRef.current = pt.x;
      setItemDragOffsetX(0);
      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture issues
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = mapPointerToLogical(e.clientX, e.clientY);
    if (!pt) return;

    const kind = pressKindRef.current;
    if (kind === 'catDrag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      setCatDragOffsetX(Math.max(-46, Math.min(46, dx * 0.65)));
    } else if (kind === 'itemDrag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      setItemDragOffsetX(Math.max(-56, Math.min(56, dx * 0.65)));
    } else if (kind === 'action') {
      setPressedControl(inActionPill(pt.x, pt.y, 12) ? 'action' : null);
    } else if (kind === 'back') {
      setPressedControl(inBackPill(pt.x, pt.y, 10) ? 'back' : null);
    } else if (kind === 'playCareer') {
      setPressedControl(inPlayCareerPill(pt.x, pt.y, 10) ? 'playCareer' : null);
    } else if (kind === 'playEndless') {
      setPressedControl(inPlayEndlessPill(pt.x, pt.y, 10) ? 'playEndless' : null);
    } else if (kind === 'footLeft') {
      setPressedControl(inFootLeft(pt.x, pt.y, 10) ? 'footLeft' : null);
    } else if (kind === 'footRight') {
      setPressedControl(inFootRight(pt.x, pt.y, 10) ? 'footRight' : null);
    } else if (kind === 'footAuto') {
      setPressedControl(inFootAuto(pt.x, pt.y, 10) ? 'footAuto' : null);
    } else if (kind === 'catPrev') {
      setPressedControl(inCatPrev(pt.x, pt.y, 14) ? 'catPrev' : null);
    } else if (kind === 'catNext') {
      setPressedControl(inCatNext(pt.x, pt.y, 14) ? 'catNext' : null);
    } else if (kind === 'itemPrev') {
      setPressedControl(inItemPrev(pt.x, pt.y, 14) ? 'itemPrev' : null);
    } else if (kind === 'itemNext') {
      setPressedControl(inItemNext(pt.x, pt.y, 14) ? 'itemNext' : null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const kind = pressKindRef.current;
    const pt = mapPointerToLogical(e.clientX, e.clientY);

    activePointerIdRef.current = null;
    pressKindRef.current = null;
    setPressedControl(null);
    setCatDragOffsetX(0);
    setItemDragOffsetX(0);

    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (!pt || e.type === 'pointercancel') return;

    if (kind === 'action' && inActionPill(pt.x, pt.y, 12)) {
      triggerPrimaryActionOnce();
    } else if (kind === 'back' && inBackPill(pt.x, pt.y, 10)) {
      triggerBackOnce();
    } else if (kind === 'playCareer' && inPlayCareerPill(pt.x, pt.y, 10)) {
      triggerPlayCareerOnce();
    } else if (kind === 'playEndless' && inPlayEndlessPill(pt.x, pt.y, 10)) {
      triggerPlayEndlessOnce();
    } else if (kind === 'footLeft' && inFootLeft(pt.x, pt.y, 10)) {
      selectDominantFootOnce('left');
    } else if (kind === 'footRight' && inFootRight(pt.x, pt.y, 10)) {
      selectDominantFootOnce('right');
    } else if (kind === 'footAuto' && inFootAuto(pt.x, pt.y, 10)) {
      selectDominantFootOnce('auto');
    } else if (kind === 'catPrev' && inCatPrev(pt.x, pt.y, 14)) {
      stepCategoryOnce(-1);
    } else if (kind === 'catNext' && inCatNext(pt.x, pt.y, 14)) {
      stepCategoryOnce(1);
    } else if (kind === 'itemPrev' && inItemPrev(pt.x, pt.y, 14)) {
      stepItemOnce(-1);
    } else if (kind === 'itemNext' && inItemNext(pt.x, pt.y, 14)) {
      stepItemOnce(1);
    } else if (kind === 'catDrag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      if (Math.abs(dx) >= 28) {
        stepCategoryOnce(dx < 0 ? 1 : -1);
      }
    } else if (kind === 'itemDrag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      if (Math.abs(dx) >= 32 && itemCount > 1) {
        stepItemOnce(dx < 0 ? 1 : -1);
      }
    }
  };

  const statusSubtitle = isSkillsTab && currentSkill
    ? skillUnlocked
      ? sanitizeStoryText(`LEVEL ${skillLevel} OF ${MAX_SKILL_LEVEL}`)
      : sanitizeStoryText(`REACH SEASON ${currentSkill.unlockSeason} TO UNLOCK`)
    : isEquipped
      ? `${currentCategory.shortLabel} â€¢ EQUIPPED`
      : isOwned
        ? `${currentCategory.shortLabel} â€¢ OWNED`
        : isRewardLocked
          ? `${currentCategory.shortLabel} â€¢ SAGA REWARD`
          : `${currentCategory.shortLabel} â€¢ PREVIEWING`;

  const currentItemTier: EconomyTierId = currentItem
    ? getItemEconomyTier(currentItem)
    : 1;

  const priceBadgeText = isSkillsTab && currentSkill
    ? !skillUnlocked
      ? sanitizeStoryText(`SEASON ${currentSkill.unlockSeason}`)
      : skillUpgradeCost === null
        ? sanitizeStoryText('MAX LEVEL 10')
        : formatGoldPriceLabel(skillUpgradeCost)
    : isRewardLocked
      ? sanitizeStoryText(currentItem?.unlockRequirementLabel ?? 'CLEAR SEASON 20')
      : formatGoldPriceLabel(currentItem?.price ?? 0);

  const actionButtonLabel = isSkillsTab && currentSkill
    ? !skillUnlocked
      ? sanitizeStoryText(`LOCKED â€¢ SEASON ${currentSkill.unlockSeason}`)
      : skillUpgradeCost === null
        ? sanitizeStoryText('MAXED LVL 10 âœ“')
        : sanitizeStoryText(
            `UPGRADE LVL ${skillLevel + 1} (${formatGoldPriceLabel(skillUpgradeCost)})`,
          )
    : isEquipped
      ? 'EQUIPPED'
      : isOwned
        ? 'EQUIP'
        : isRewardLocked
          ? sanitizeStoryText(currentItem?.unlockRequirementLabel ?? 'CLEAR SEASON 20')
          : sanitizeStoryText(`UNLOCK (${formatGoldPriceLabel(currentItem?.price ?? 0)})`);

  const actionButtonTone: 'slate' | 'emerald' | 'amber' = isSkillsTab
    ? !skillUnlocked
      ? 'slate'
      : skillUpgradeCost === null
        ? 'amber'
        : canAfford
          ? 'emerald'
          : 'amber'
    : isEquipped || isRewardLocked
      ? 'slate'
      : isOwned
        ? 'emerald'
        : 'amber';

  const actionButtonClass = isSkillsTab
    ? !skillUnlocked
      ? 'bg-[#334155] text-[#f8fafc] border-[#0f172a] cursor-pointer'
      : skillUpgradeCost === null
        ? 'bg-[#fbbf24] text-[#0f172a] border-[#0f172a] cursor-default'
        : canAfford
          ? 'bg-[#10b981] hover:bg-[#34d399] text-[#ffffff] border-[#0f172a] cursor-pointer'
          : 'bg-[#fbbf24] text-[#0f172a] border-[#0f172a] opacity-75 cursor-pointer'
    : isRewardLocked
      ? 'bg-[rgba(15,23,42,0.96)] text-[#fbbf24] border-[#fbbf24] cursor-pointer'
      : isEquipped
        ? 'bg-[#334155] text-[#f8fafc] border-[#0f172a] cursor-default'
        : isOwned
          ? 'bg-[#10b981] hover:bg-[#34d399] text-[#ffffff] border-[#0f172a] cursor-pointer'
          : canAfford
            ? 'bg-[#fbbf24] hover:bg-[#fcd34d] text-[#0f172a] border-[#0f172a] cursor-pointer'
            : 'bg-[#fbbf24] text-[#0f172a] border-[#0f172a] opacity-75 cursor-pointer';

  // Short-landscape mobile fallback (800x360 / 844x390) â€” compact, scrollable, >= 48px touch targets
  if (isShortLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Locker Room Customization Carousel"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[42] flex items-center justify-center p-2 pointer-events-auto bg-[#0f172a]/55">
        <div className="w-[min(94vw,440px)] max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center gap-1.5 p-2 select-none">
          {/* Compact 2x2 Player Progress Strip (Zero Truncation, Zero Special Characters) */}
          <div
            className={`w-full ${UNIFIED_CARD_CLASS} rounded-xl px-2.5 py-2 grid grid-cols-2 gap-x-2.5 gap-y-1`}
            style={UNIFIED_CARD_STYLE}>
            <div className="flex items-center gap-1.5 min-w-0">
              <LockerGoldCoinIcon size={13} />
              <div className="flex-1 min-w-0">
                <FittedSingleLineText
                  text={progressSummary.goldLabel}
                  align="left"
                  minFontSize={12}
                  className="text-[14px] font-extrabold text-[#fbbf24] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </div>
            </div>
            <FittedSingleLineText
              text={progressSummary.seasonLabel}
              align="left"
              minFontSize={12}
              className="text-[14px] font-extrabold text-[#ffffff] uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}
            />
            <FittedSingleLineText
              text={progressSummary.prologueLabel}
              align="left"
              minFontSize={12}
              className={`text-[14px] font-extrabold uppercase ${
                progressSummary.prologueCompleted
                  ? 'text-[#10b981]'
                  : 'text-[#fbbf24]'
              }`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}
            />
            <FittedSingleLineText
              text={progressSummary.unlockedLabel}
              align="left"
              minFontSize={12}
              className="text-[14px] font-extrabold text-[#ffffff] uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}
            />
          </div>

          {/* Session 12: Compact Dominant Foot Selector Strip (LEFT / RIGHT / AUTO) */}
          <div
            className={`w-full ${UNIFIED_CARD_CLASS} rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-2`}
            style={UNIFIED_CARD_STYLE}>
            <span
              className="shrink-0 text-[14px] font-extrabold text-[#fbbf24] uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              KICK FOOT:
            </span>
            <div className="flex-1 grid grid-cols-3 gap-1.5">
              {(['left', 'right', 'auto'] as const).map((footOpt) => {
                const isSelected = dominantFoot === footOpt;
                return (
                  <button
                    key={footOpt}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectDominantFootOnce(footOpt)}
                    className={`min-h-[40px] rounded-full border-2 text-[14px] font-extrabold uppercase cursor-pointer flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#fbbf24] text-[#0f172a] border-[#0f172a]'
                        : 'bg-[#1e293b] text-[#ffffff] border-[#fbbf24]/70 hover:bg-[#334155]'
                    }`}
                    style={{
                      fontFamily: UI_SANS_FONT,
                      ...(!isSelected ? UNIFIED_CRISP_TEXT_STYLE : {}),
                    }}>
                    {formatDominantFootLabel(footOpt)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 1: Category Switcher */}
          <div className="w-full flex items-center justify-between gap-1.5">
            <button
              type="button"
              aria-label="Previous category"
              onClick={() => stepCategoryOnce(-1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div
              className={`flex-1 min-w-0 h-12 ${CAROUSEL_CARD_SURFACE_CLASS} rounded-xl px-3 flex items-center justify-center gap-2`}
              style={CAROUSEL_CARD_SURFACE_STYLE}>
              <CategoryMiniIcon category={currentCategory.id} />
              <div className="flex-1 min-w-0">
                <FittedSingleLineText
                  text={sanitizeStoryText(currentCategory.label)}
                  align="center"
                  minFontSize={14}
                  className="text-[18px] font-extrabold tracking-wide text-[#ffffff] uppercase bg-transparent"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </div>
            </div>
            <button
              type="button"
              aria-label="Next category"
              onClick={() => stepCategoryOnce(1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Row 2: Item Showcase */}
          <div className="w-full flex items-center justify-between gap-1.5">
            <button
              type="button"
              aria-label="Previous item"
              onClick={() => stepItemOnce(-1)}
              className={`shrink-0 w-12 h-16 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div
              className={`flex-1 min-w-0 ${CAROUSEL_CARD_SURFACE_CLASS} rounded-2xl px-3 py-2 flex items-center gap-2.5`}
              style={CAROUSEL_CARD_SURFACE_STYLE}>
              <div
                className="w-12 h-12 shrink-0 rounded-xl bg-[#1e293b] border-2 border-[#fbbf24]/50 flex items-center justify-center scale-90 overflow-hidden"
                style={{backgroundColor: '#1e293b'}}>
                {isSkillsTab && currentSkill ? (
                  <ProSkillEmblemIcon
                    skill={currentSkill}
                    locked={!skillUnlocked}
                    size={48}
                  />
                ) : currentItem ? (
                  <CosmeticItemPreviewIcon item={currentItem} />
                ) : null}
              </div>
              <div className="flex-1 min-w-0 text-left bg-transparent">
                <div className="flex items-center justify-between gap-1.5 bg-transparent">
                  <div className="flex-1 min-w-0">
                    <FittedSingleLineText
                      text={sanitizeStoryText(
                        (isSkillsTab && currentSkill
                          ? currentSkill.name
                          : currentItem?.name) ?? '',
                      )}
                      align="left"
                      minFontSize={14}
                      className="text-[17px] leading-tight font-extrabold text-[#ffffff] uppercase bg-transparent"
                      style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                    />
                  </div>
                  <span
                    className="shrink-0 px-2 py-0.5 rounded-full bg-[#1e293b] border border-[#fbbf24]/70 text-[12px] font-extrabold text-[#fbbf24] tabular-nums"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {safeItemIdx + 1}/{itemCount}
                  </span>
                </div>
                {!isSkillsTab && currentItem && (
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <LockerTierBadgeCanvas tier={currentItemTier} width={144} height={24} />
                  </div>
                )}
                {(isSkillsTab && currentSkill) ||
                currentItem?.mascot ||
                currentItem?.description ? (
                  <div
                    className="text-[14px] leading-[1.2] font-bold text-[#f8fafc] mt-1"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {sanitizeStoryText(
                      isSkillsTab && currentSkill
                        ? currentSkill.description
                        : currentItem?.mascot
                          ? currentItem.mascot.perkDescription
                          : (currentItem?.description ?? ''),
                    )}
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-1.5 mt-1 bg-transparent">
                  <div className="flex-1 min-w-0">
                    <FittedSingleLineText
                      text={sanitizeStoryText(
                        isSkillsTab ? skillStatReadout : statusSubtitle,
                      )}
                      align="left"
                      minFontSize={12}
                      className="text-[13px] font-bold text-[#fbbf24] uppercase bg-transparent"
                      style={UNIFIED_CRISP_TEXT_STYLE}
                    />
                  </div>
                  <LockerPriceBadgeCanvas
                    label={priceBadgeText}
                    textColor={
                      !isSkillsTab &&
                      (currentItem?.price ?? 0) === 0 &&
                      !isRewardLocked
                        ? UNIFIED_UI.emerald
                        : UNIFIED_UI.gold
                    }
                    width={132}
                    height={26}
                  />
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Next item"
              onClick={() => stepItemOnce(1)}
              className={`shrink-0 w-12 h-16 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="w-full grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={triggerPrimaryActionOnce}
              className={`col-span-2 min-h-[48px] rounded-full border-2 px-3 flex items-center justify-center ${actionButtonClass}`}
              style={{
                boxShadow: getCtaBoxShadow(actionButtonTone, false),
              }}>
              <FittedSingleLineText
                text={actionButtonLabel}
                align="center"
                minFontSize={14}
                className="text-[17px] leading-none font-extrabold tracking-wide uppercase"
                style={{
                  fontFamily: UI_SANS_FONT,
                  ...(actionButtonTone !== 'amber'
                    ? UNIFIED_CRISP_TEXT_STYLE
                    : {}),
                }}
              />
            </button>
            <button
              type="button"
              onClick={triggerPlayCareerOnce}
              className={`min-h-[48px] rounded-full px-2.5 flex items-center justify-center cursor-pointer ${PRIMARY_EMERALD_CTA_CLASS}`}>
              <FittedSingleLineText
                text={sanitizeStoryText('PLAY CAREER')}
                align="center"
                minFontSize={14}
                className="text-[16px] leading-none font-extrabold tracking-wide uppercase text-[#ffffff]"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </button>
            <button
              type="button"
              onClick={triggerPlayEndlessOnce}
              className={`min-h-[48px] rounded-full px-2.5 flex items-center justify-center cursor-pointer ${PRIMARY_EMERALD_CTA_CLASS}`}>
              <FittedSingleLineText
                text={sanitizeStoryText('PLAY ENDLESS')}
                align="center"
                minFontSize={14}
                className="text-[16px] leading-none font-extrabold tracking-wide uppercase text-[#ffffff]"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </button>
            <button
              ref={backBtnRef}
              type="button"
              onClick={triggerBackOnce}
              className={`col-span-2 min-h-[44px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#ffffff] shadow-[0_3px_0_#090d16] px-3 text-[16px] font-extrabold tracking-wide uppercase flex items-center justify-center`}
              style={crispTextStyle({
                ...UNIFIED_PILL_STYLE,
                fontFamily: UI_SANS_FONT,
              })}>
              BACK
            </button>
          </div>
        </div>
      </div>
    );
  }

  const scaleX = stageSize.w / 540;
  const scaleY = stageSize.h / 960;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Locker Room Customization Carousel"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[42] flex items-center justify-center pointer-events-none select-none">
      <style>{`
        @keyframes lockerPillShake {
          0%, 100% { transform: translateX(0px); }
          20% { transform: translateX(-7px); }
          40% { transform: translateX(7px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
      <div
        ref={stageBoxRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
        }}>
        {/* Exact 540x960 Logical Coordinate Surface */}
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: '540px',
            height: '960px',
            transform: `scale(${scaleX}, ${scaleY})`,
          }}>
          {/* TOP 76px SAFE ZONE (y: 0..76): 100% Clear */}

          {/* UNIFIED CRIMSON LOCKER ROOM HEADER CREST (y: 82..130, strictly below 76px safe zone; 28px+ Impact banner) */}
          <div
            className={`absolute pointer-events-none ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-4 flex items-center justify-center gap-2.5 overflow-hidden`}
            style={{
              left: '90px',
              top: '82px',
              width: '360px',
              height: '48px',
            }}>
            <div className="absolute inset-x-5 top-1 h-1 rounded-full bg-white/25 pointer-events-none" />
            <h2
              className="text-[28px] leading-none font-normal tracking-[0.05em] text-[#ffffff] uppercase"
              style={bannerTextStyle()}>
              LOCKER ROOM
            </h2>
            {cupTrophies > 0 && (
              <span
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[rgba(15,23,42,0.92)] border border-[#fbbf24] px-2.5 py-0.5 text-[13px] leading-none font-extrabold text-[#fbbf24] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                CUPS &times;{cupTrophies}
              </span>
            )}
          </div>

          {/* SESSION 8 + HOTFIX 11A-1: EXPANDED UNIFIED PLAYER PROGRESS STRIP (x: 20, y: 136, w: 500, h: 66 â€” 14.5px bold UI_SANS_FONT) */}
          <div
            className="absolute pointer-events-none"
            style={{
              left: '20px',
              top: '136px',
              width: '500px',
              height: '66px',
            }}>
            <LockerPlayerProgressStrip summary={progressSummary} />
          </div>

          {/* LIVE PITCH PREVIEW WINDOW (y: 206..538): 100% Open for Striker / Goalie / Stadium / Ornament / Mascot / Explosion / Pro Skills */}
          {isSkillsTab && currentSkill && (
            <div
              className={`absolute ${UNIFIED_CARD_CLASS} rounded-2xl px-3.5 py-2 shadow-[0_4px_0_#020617] flex items-center gap-3 pointer-events-none`}
              style={{
                ...UNIFIED_CARD_STYLE,
                left: '44px',
                top: '210px',
                width: '452px',
                height: '104px',
              }}>
              <div className="w-[66px] h-[66px] shrink-0 rounded-xl bg-[#1e293b] border-2 border-[#fbbf24]/70 flex items-center justify-center">
                <ProSkillEmblemIcon
                  skill={currentSkill}
                  locked={!skillUnlocked}
                  size={54}
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-1.5 text-left">
                <div className="w-full flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <FittedSingleLineText
                      text={currentSkill.name}
                      align="left"
                      minFontSize={14}
                      className="text-[18px] leading-none font-extrabold tracking-[0.02em] text-[#ffffff] uppercase"
                      style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                    />
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full border text-[12px] leading-none font-extrabold uppercase tabular-nums ${
                      !skillUnlocked
                        ? 'bg-[#334155] border-slate-400 text-[#f8fafc]'
                        : skillLevel >= MAX_SKILL_LEVEL
                          ? 'bg-[#fbbf24] border-[#0f172a] text-[#0f172a]'
                          : 'bg-[#1e293b] border-[#fbbf24] text-[#fbbf24]'
                    }`}
                    style={{fontFamily: UI_SANS_FONT}}>
                    {skillUnlocked
                      ? `LEVEL ${skillLevel} / ${MAX_SKILL_LEVEL}`
                      : `SEASON ${currentSkill.unlockSeason}`}
                  </span>
                </div>

                {/* Live 10-Segment Golden Pro Skill Level Meter */}
                <div className="w-full grid grid-cols-10 gap-1">
                  {Array.from({length: MAX_SKILL_LEVEL}).map((_, idx) => {
                    const filled = skillUnlocked && idx < skillLevel;
                    return (
                      <div
                        key={idx}
                        className={`h-[12px] rounded-[4px] border border-[#090d16] transition-colors ${
                          filled
                            ? skillLevel >= MAX_SKILL_LEVEL
                              ? 'bg-[#10b981]'
                              : 'bg-[#fbbf24]'
                            : 'bg-[#1e293b]'
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Active Stat Readout (Zero Special Characters, Zero Truncation) */}
                <FittedSingleLineText
                  text={skillStatReadout}
                  align="left"
                  minFontSize={13}
                  className="text-[14px] leading-none font-extrabold tracking-[0.03em] text-[#fbbf24] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}
                />
              </div>
            </div>
          )}

          {/* Transient Feedback Toast cleanly above the Dominant Foot Bar (y: 446) */}
          {toast && (
            <div
              className="absolute inset-x-0 flex items-center justify-center pointer-events-none"
              style={{top: '446px', height: '34px'}}>
              <div
                className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-4 py-1 shadow-[0_3px_0_#020617] text-[14px] font-extrabold tracking-[0.04em] uppercase ${
                  toast.tone === 'gold'
                    ? 'text-[#fbbf24]'
                    : toast.tone === 'emerald'
                      ? 'text-[#10b981]'
                      : 'text-[#ef4444]'
                }`}
                style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                <span>{toast.text}</span>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* SESSION 12 â€” DOMINANT FOOT SELECTOR BAR (x: 50..490, y: 488..534) */}
          {/* Crisp 46px height, 14px+ bold sans-serif: KICK FOOT: LEFT RIGHT AUTO */}
          {/* ================================================================ */}
          <div
            className={`absolute ${UNIFIED_CARD_CLASS} rounded-2xl px-3 shadow-[0_3px_0_#090d16] flex items-center justify-between gap-2`}
            style={{
              ...UNIFIED_CARD_STYLE,
              left: '50px',
              top: '488px',
              width: '440px',
              height: '46px',
            }}>
            <div className="w-[122px] shrink-0 flex items-center justify-start">
              <FittedSingleLineText
                text={sanitizeStoryText('KICK FOOT:')}
                align="left"
                minFontSize={14}
                className="text-[15px] leading-none font-extrabold tracking-[0.03em] text-[#fbbf24] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </div>

            <div className="flex-1 grid grid-cols-3 gap-2">
              {(
                [
                  {id: 'left', pressKey: 'footLeft', label: 'LEFT'},
                  {id: 'right', pressKey: 'footRight', label: 'RIGHT'},
                  {id: 'auto', pressKey: 'footAuto', label: 'AUTO'},
                ] as const
              ).map((opt) => {
                const isSelected = dominantFoot === opt.id;
                const isPressed = pressedControl === opt.pressKey;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.currentTarget.blur();
                      selectDominantFootOnce(opt.id);
                    }}
                    className={`h-[36px] rounded-full border-2 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${
                      isSelected
                        ? 'bg-[#fbbf24] text-[#0f172a] border-[#0f172a]'
                        : 'bg-[#1e293b] hover:bg-[#334155] text-[#ffffff] border-[#fbbf24]/75'
                    }`}
                    style={{
                      transform: isPressed
                        ? 'translateY(1.5px) scale(0.96)'
                        : 'translateY(0px)',
                      boxShadow: isSelected
                        ? '0 2px 0 #090d16'
                        : '0 2px 0 #020617',
                    }}>
                    <FittedSingleLineText
                      text={opt.label}
                      align="center"
                      minFontSize={14}
                      className="text-[14.5px] leading-none font-extrabold tracking-[0.04em] uppercase"
                      style={{
                        fontFamily: UI_SANS_FONT,
                        ...(!isSelected ? UNIFIED_CRISP_TEXT_STYLE : {}),
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================================================================ */}
          {/* ROW 1 â€” CATEGORY SWITCHER (y: 544, isolated drag zone y: 538..604) */}
          {/* ================================================================ */}
          <button
            type="button"
            aria-label="Previous category"
            onClick={(e) => {
              e.currentTarget.blur();
              stepCategoryOnce(-1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '50px',
              top: '544px',
              width: '52px',
              height: '54px',
              transform:
                pressedControl === 'catPrev'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'catPrev'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15.5 4.5L7.5 12L15.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            className={`absolute ${CAROUSEL_CARD_SURFACE_CLASS} rounded-2xl px-4 shadow-[0_4px_0_#090d16] flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing transition-transform duration-100 touch-none overflow-hidden`}
            style={{
              ...CAROUSEL_CARD_SURFACE_STYLE,
              left: '108px',
              top: '544px',
              width: '324px',
              height: '54px',
              transform:
                catDragOffsetX !== 0
                  ? `translateX(${catDragOffsetX}px)`
                  : undefined,
            }}>
            <div className="flex-1 flex items-center gap-2.5 min-w-0 bg-transparent">
              <CategoryMiniIcon category={currentCategory.id} />
              <div className="flex-1 min-w-0">
                <FittedSingleLineText
                  text={sanitizeStoryText(currentCategory.label)}
                  align="left"
                  minFontSize={15}
                  className="text-[20px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase bg-transparent"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </div>
            </div>
            <span
              className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#1e293b] border border-[#fbbf24]/70 text-[13px] font-extrabold text-[#fbbf24] tracking-wider tabular-nums"
              style={UNIFIED_CRISP_TEXT_STYLE}>
              {safeCatIdx + 1}/{catCount}
            </span>
          </div>

          <button
            type="button"
            aria-label="Next category"
            onClick={(e) => {
              e.currentTarget.blur();
              stepCategoryOnce(1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '438px',
              top: '544px',
              width: '52px',
              height: '54px',
              transform:
                pressedControl === 'catNext'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'catNext'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M8.5 4.5L16.5 12L8.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* ================================================================ */}
          {/* ROW 2 â€” SINGLE-ITEM SHOWCASE CARD (y: 610..762, isolated drag)   */}
          {/* ================================================================ */}
          <button
            type="button"
            aria-label="Previous item"
            onClick={(e) => {
              e.currentTarget.blur();
              stepItemOnce(-1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '50px',
              top: '650px',
              width: '52px',
              height: '72px',
              transform:
                pressedControl === 'itemPrev'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'itemPrev'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15.5 4.5L7.5 12L15.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            className={`absolute ${CAROUSEL_CARD_SURFACE_CLASS} rounded-2xl px-3 py-2 shadow-[0_4px_0_#090d16] flex items-center gap-2.5 cursor-grab active:cursor-grabbing transition-transform duration-100 touch-none overflow-hidden`}
            style={{
              ...CAROUSEL_CARD_SURFACE_STYLE,
              left: '108px',
              top: '604px',
              width: '324px',
              height: '160px',
              transform:
                itemDragOffsetX !== 0
                  ? `translateX(${itemDragOffsetX}px)`
                  : undefined,
            }}>
            {/* Crisp Cel-Shaded Item / Mascot / Skill Swatch Preview */}
            <div
              className="w-[66px] h-[66px] shrink-0 rounded-xl bg-[#1e293b] border-2 border-[#fbbf24]/50 flex items-center justify-center overflow-hidden"
              style={{backgroundColor: '#1e293b'}}>
              <div className="scale-[0.9] flex items-center justify-center">
                {isSkillsTab && currentSkill ? (
                  <ProSkillEmblemIcon
                    skill={currentSkill}
                    locked={!skillUnlocked}
                    size={58}
                  />
                ) : currentItem ? (
                  <CosmeticItemPreviewIcon item={currentItem} />
                ) : null}
              </div>
            </div>

            {/* Crisp White Item Name (18px), Session 13 Tier Badge (drawFittedText), 14px Bio & Comma-Formatted Price */}
            <div
              className="flex-1 min-w-0 flex flex-col items-start justify-center gap-1 text-left bg-transparent"
              style={{backgroundColor: 'transparent'}}>
              <FittedSingleLineText
                text={sanitizeStoryText(
                  (isSkillsTab && currentSkill
                    ? currentSkill.name
                    : currentItem?.name) ?? '',
                )}
                align="left"
                minFontSize={14}
                className="text-[18px] leading-[1.08] font-extrabold tracking-[0.02em] text-[#ffffff] uppercase bg-transparent"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />

              {/* Session 13: Clean Gold-Bordered Tier Badge (`TIER 1 STARTER`..`TIER 5 LEGEND`) + Item Index */}
              <div className="w-full flex items-center justify-between gap-1.5 bg-transparent">
                {isSkillsTab && currentSkill ? (
                  <LockerPriceBadgeCanvas
                    label={
                      skillUnlocked
                        ? `LEVEL ${skillLevel} OF ${MAX_SKILL_LEVEL}`
                        : `SEASON ${currentSkill.unlockSeason}`
                    }
                    textColor={
                      skillUnlocked ? UNIFIED_UI.emerald : UNIFIED_UI.gold
                    }
                    width={150}
                    height={25}
                  />
                ) : (
                  <LockerTierBadgeCanvas
                    tier={currentItemTier}
                    width={154}
                    height={25}
                  />
                )}
                <span
                  className="shrink-0 px-2 py-0.5 rounded-full bg-[#1e293b] border border-[#fbbf24]/70 text-[12px] leading-none font-extrabold text-[#fbbf24] tracking-wider tabular-nums whitespace-nowrap"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {safeItemIdx + 1} / {itemCount}
                </span>
              </div>

              {isSkillsTab && currentSkill ? (
                <div
                  className="text-[14px] leading-[1.18] font-bold text-[#f8fafc] bg-transparent"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {sanitizeStoryText(currentSkill.description)}
                </div>
              ) : currentItem?.mascot ? (
                <div
                  className="text-[14px] leading-[1.18] font-bold text-[#f8fafc] bg-transparent"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {sanitizeStoryText(currentItem.mascot.perkDescription)}
                </div>
              ) : currentItem?.description ? (
                <div
                  className="text-[14px] leading-[1.18] font-bold text-[#f8fafc] bg-transparent"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {sanitizeStoryText(currentItem.description)}
                </div>
              ) : (
                <FittedSingleLineText
                  text={sanitizeStoryText(statusSubtitle)}
                  align="left"
                  minFontSize={13}
                  className={`text-[14px] leading-none font-bold tracking-[0.04em] uppercase bg-transparent ${
                    isEquipped ? 'text-[#10b981]' : 'text-[#fbbf24]'
                  }`}
                  style={UNIFIED_CRISP_TEXT_STYLE}
                />
              )}

              {/* Session 13: Crisp 14px drawFittedText Price Label Pill (`1,200 GOLD` / `FREE` / `CLEAR SEASON XX`) */}
              <div className="mt-0.5 w-full flex items-center justify-between gap-1.5 bg-transparent">
                <LockerPriceBadgeCanvas
                  label={priceBadgeText}
                  textColor={
                    isSkillsTab
                      ? !skillUnlocked
                        ? UNIFIED_UI.crispBodyWhite
                        : skillUpgradeCost === null
                          ? UNIFIED_UI.emerald
                          : UNIFIED_UI.gold
                      : (currentItem?.price ?? 0) === 0 && !isRewardLocked
                        ? UNIFIED_UI.emerald
                        : UNIFIED_UI.gold
                  }
                  width={158}
                  height={28}
                />
                {!isSkillsTab && isEquipped && (
                  <span
                    className="shrink-0 px-2 py-0.5 rounded-full bg-[#10b981] border border-[#0f172a] text-[12px] leading-none font-extrabold text-[#ffffff] uppercase"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    EQUIPPED
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Next item"
            onClick={(e) => {
              e.currentTarget.blur();
              stepItemOnce(1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '438px',
              top: '650px',
              width: '52px',
              height: '72px',
              transform:
                pressedControl === 'itemNext'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'itemNext'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M8.5 4.5L16.5 12L8.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Slim Pagination Dots Centered at y: 772 (cleanly fits 15 items with zero horizontal overflow) */}
          <div
            className={`absolute flex items-center justify-center overflow-hidden ${
              itemCount > 12 ? 'gap-1' : itemCount > 10 ? 'gap-1' : itemCount > 6 ? 'gap-1.5' : 'gap-2.5'
            }`}
            style={{left: '96px', width: '348px', top: '772px', height: '14px'}}
            role="tablist"
            aria-label={`${currentCategory.label} items`}>
            {isSkillsTab
              ? PRO_STRIKER_SKILLS.map((sk, idx) => {
                  const active = idx === safeItemIdx;
                  const unlocked = isProSkillUnlocked(sk.id, highestUnlockedSeason);
                  const lvl = getProSkillLevel(
                    sk.id,
                    skillLevels,
                    highestUnlockedSeason,
                  );
                  const isMax = unlocked && lvl >= MAX_SKILL_LEVEL;
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={sk.name}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.currentTarget.blur();
                        if (!active) {
                          soundEngine.playCarouselTap();
                          onChangeItem(idx);
                        }
                      }}
                      className={`h-[8px] shrink-0 rounded-full border-2 transition-all cursor-pointer ${
                        active
                          ? isMax
                            ? 'w-[20px] bg-[#10b981] border-[#0f172a]'
                            : 'w-[20px] bg-[#fbbf24] border-[#0f172a]'
                          : isMax
                            ? 'w-[8px] bg-[#10b981] border-[#0f172a]'
                            : unlocked
                              ? 'w-[8px] bg-[#fbbf24]/55 border-[#0f172a]'
                              : 'w-[8px] bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/45 hover:bg-[#1e293b]'
                      }`}
                    />
                  );
                })
              : categoryItems.map((it, idx) => {
                  const active = idx === safeItemIdx;
                  const itEquipped = equipped[it.category] === it.id;
                  const ultraCompact = itemCount > 12;
                  const compactDots = itemCount > 6;
                  return (
                    <button
                      key={it.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={it.name}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.currentTarget.blur();
                        if (!active) {
                          soundEngine.playCarouselTap();
                          onChangeItem(idx);
                        }
                      }}
                      className={`${
                        ultraCompact
                          ? 'h-[8px] border-[1.5px]'
                          : compactDots
                            ? 'h-[9px] border-2'
                            : 'h-[10px] border-2'
                      } shrink-0 rounded-full transition-all cursor-pointer ${
                        active
                          ? itEquipped
                            ? ultraCompact
                              ? 'w-[18px] bg-[#10b981] border-[#0f172a]'
                              : compactDots
                                ? 'w-[22px] bg-[#10b981] border-[#0f172a]'
                                : 'w-[28px] bg-[#10b981] border-[#0f172a]'
                            : ultraCompact
                              ? 'w-[18px] bg-[#fbbf24] border-[#0f172a]'
                              : compactDots
                                ? 'w-[22px] bg-[#fbbf24] border-[#0f172a]'
                                : 'w-[28px] bg-[#fbbf24] border-[#0f172a]'
                          : itEquipped
                            ? ultraCompact
                              ? 'w-[8px] bg-[#10b981]/85 border-[#0f172a]'
                              : compactDots
                                ? 'w-[9px] bg-[#10b981]/85 border-[#0f172a]'
                                : 'w-[10px] bg-[#10b981]/80 border-[#0f172a]'
                            : ultraCompact
                              ? 'w-[8px] bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/75 hover:bg-[#1e293b]'
                              : compactDots
                                ? 'w-[9px] bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/75 hover:bg-[#1e293b]'
                                : 'w-[10px] bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/75 hover:bg-[#1e293b]'
                      }`}
                    />
                  );
                })}
          </div>

          {/* ================================================================ */}
          {/* PRIMARY ACTION PILL (280x62px @ x: 130..410, y: 802..864)        */}
          {/* ================================================================ */}
          <div
            key={`action-shake-${shakeCount}`}
            className="absolute"
            style={{
              left: '130px',
              top: '802px',
              width: '280px',
              height: '62px',
              animation:
                shakeCount > 0 ? 'lockerPillShake 0.34s ease-in-out' : undefined,
            }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerPrimaryActionOnce();
              }}
              className={`w-full h-full rounded-full border-2 flex items-center justify-center gap-1.5 px-4 ${
                isSkillsTab ? 'text-[17px]' : 'text-[19px]'
              } leading-none font-extrabold tracking-[0.03em] uppercase transition-transform duration-75 touch-none ${actionButtonClass}`}
              style={{
                fontFamily: UI_SANS_FONT,
                transform:
                  pressedControl === 'action' &&
                  !(isSkillsTab ? skillUpgradeCost === null : isEquipped)
                    ? 'translateY(3px) scale(0.975)'
                    : 'translateY(0px)',
                boxShadow: getCtaBoxShadow(
                  actionButtonTone,
                  pressedControl === 'action' &&
                    !(isSkillsTab ? skillUpgradeCost === null : isEquipped),
                ),
                ...(actionButtonTone !== 'amber'
                  ? UNIFIED_CRISP_TEXT_STYLE
                  : {}),
              }}>
              {((!isSkillsTab && !isOwned && !isRewardLocked) ||
                (isSkillsTab && skillUnlocked && skillUpgradeCost !== null)) && (
                <LockerGoldCoinIcon size={16} />
              )}
              <div className="min-w-0 flex-1 flex items-center justify-center">
                <FittedSingleLineText
                  text={actionButtonLabel}
                  align="center"
                  minFontSize={14}
                  className={`${
                    isSkillsTab ? 'text-[17px]' : 'text-[19px]'
                  } leading-none font-extrabold tracking-[0.03em] uppercase`}
                  style={{
                    fontFamily: UI_SANS_FONT,
                    ...(actionButtonTone !== 'amber'
                      ? UNIFIED_CRISP_TEXT_STYLE
                      : {}),
                  }}
                />
              </div>
            </button>
          </div>

          {/* ================================================================ */}
          {/* SESSION 8 BOTTOM QUICK-LAUNCH BAR (y: 882..934, 52px tall pills) */}
          {/* [ BACK ] (Navy+Gold) | [ PLAY CAREER ] (Emerald) | [ PLAY ENDLESS ] (Emerald) */}
          {/* ================================================================ */}
          <button
            ref={backBtnRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerBackOnce();
            }}
            className={`absolute rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#ffffff] flex items-center justify-center gap-1 px-3 transition-transform duration-75 cursor-pointer touch-none`}
            style={crispTextStyle({
              ...UNIFIED_PILL_STYLE,
              left: '20px',
              top: '882px',
              width: '130px',
              height: '52px',
              fontFamily: UI_SANS_FONT,
              transform:
                pressedControl === 'back'
                  ? 'translateY(2px) scale(0.97)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'back'
                  ? '0 1px 0 #090d16'
                  : '0 3px 0 #090d16',
            })}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
              <path
                d="M15.5 5L8.5 12L15.5 19"
                stroke="#fbbf24"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="min-w-0 flex-1">
              <FittedSingleLineText
                text={sanitizeStoryText('BACK')}
                align="center"
                minFontSize={14}
                className="text-[17px] leading-none font-extrabold tracking-[0.04em] text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerPlayCareerOnce();
            }}
            className={`absolute rounded-full border-2 px-3 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${PRIMARY_EMERALD_CTA_CLASS}`}
            style={{
              left: '160px',
              top: '882px',
              width: '175px',
              height: '52px',
              transform:
                pressedControl === 'playCareer'
                  ? 'translateY(2px) scale(0.97)'
                  : 'translateY(0px)',
              boxShadow: getCtaBoxShadow(
                'emerald',
                pressedControl === 'playCareer',
              ),
            }}>
            <FittedSingleLineText
              text={sanitizeStoryText('PLAY CAREER')}
              align="center"
              minFontSize={14}
              className="text-[16px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerPlayEndlessOnce();
            }}
            className={`absolute rounded-full border-2 px-3 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none ${PRIMARY_EMERALD_CTA_CLASS}`}
            style={{
              left: '345px',
              top: '882px',
              width: '175px',
              height: '52px',
              transform:
                pressedControl === 'playEndless'
                  ? 'translateY(2px) scale(0.97)'
                  : 'translateY(0px)',
              boxShadow: getCtaBoxShadow(
                'emerald',
                pressedControl === 'playEndless',
              ),
            }}>
            <FittedSingleLineText
              text={sanitizeStoryText('PLAY ENDLESS')}
              align="center"
              minFontSize={14}
              className="text-[16px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MICRO-PROMPT E4: 9:16 BROADCAST HIGHLIGHT REEL PLAYER (STATE_HIGHLIGHTS)
// ============================================================================
// Strict 540x960 Portrait Layout Contract:
//  - Top 76px Safe Zone:   y: 0..76     (100% clear)
//  - Top Broadcast Bug:    y: 84..156   (`GOAL #1 â€¢ +650 PTS â€¢ 146 KM/H` + shot-type tag)
//  - Open Pitch Playback:  y: 160..726  (unobstructed 1.22x looping slow-mo wonder-goal)
//  - Row 1 Switcher Bar:   y: 736..792  (< / > arrows + swipeable `HIGHLIGHT 1/3` card)
//  - Pagination Dots:      y: 800       (slim dots row)
//  - Speed Toggle Pill:    y: 820..864  (`SLOW-MO: 0.5x` / `SPEED: 1.0x`, Deep Navy + Gold)
//  - Primary CTA Pill:     y: 878..936  (Emerald 280x58px `BACK TO SUMMARY`)

export interface HighlightReelOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  highlights: HighlightSummaryItem[];
  activeIndex: number;
  isSlowMo: boolean;
  onChangeIndex: (nextIndex: number) => void;
  onToggleSlowMo: () => void;
  onBackToSummary: () => void;
  backBtnRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

export const HighlightReelOverlay: React.FC<HighlightReelOverlayProps> = ({
  canvasRef,
  highlights,
  activeIndex,
  isSlowMo,
  onChangeIndex,
  onToggleSlowMo,
  onBackToSummary,
  backBtnRef,
  keyboardActive = true,
}) => {
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const safeCount = Math.max(1, highlights.length);
  const safeIdx = ((activeIndex % safeCount) + safeCount) % safeCount;
  const current = highlights[safeIdx];

  const {stageSize, isShortLandscape} = useStageMetrics(canvasRef, stageBoxRef);

  type PressKind = 'prev' | 'next' | 'speed' | 'back' | 'drag' | null;
  const [pressedControl, setPressedControl] = useState<PressKind>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  const activePointerIdRef = useRef<number | null>(null);
  const pressKindRef = useRef<PressKind>(null);
  const dragStartLogicalXRef = useRef(0);
  const lastStepFireMsRef = useRef(0);
  const lastActionFireMsRef = useRef(0);

  const stepHighlightOnce = useCallback(
    (delta: number) => {
      if (safeCount <= 1) return;
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 90) return;
      lastStepFireMsRef.current = now;
      soundEngine.playCarouselTap();
      onChangeIndex((safeIdx + delta + safeCount) % safeCount);
    },
    [onChangeIndex, safeCount, safeIdx],
  );

  const toggleSpeedOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 160) return;
    lastActionFireMsRef.current = now;
    soundEngine.playCarouselTap();
    onToggleSlowMo();
  }, [onToggleSlowMo]);

  const backOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 200) return;
    lastActionFireMsRef.current = now;
    soundEngine.playPrimaryCtaChime();
    onBackToSummary();
  }, [onBackToSummary]);

  // Desktop keyboard navigation
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepHighlightOnce(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepHighlightOnce(1);
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        toggleSpeedOnce();
      } else if (e.key === 'Enter' || e.code === 'Enter') {
        e.preventDefault();
        backOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [backOnce, keyboardActive, stepHighlightOnce, toggleSpeedOnce]);

  const mapPointerToLogical = useCallback(
    (clientX: number, clientY: number) => {
      const el = canvasRef.current ?? stageBoxRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return clientToLogical(clientX, clientY, rect);
    },
    [canvasRef],
  );

  // Strict isolated 1:1 logical hitboxes (zero overlap!)
  const inPrev = (lx: number, ly: number, pad = 8) =>
    lx >= 50 - pad && lx <= 102 + pad && ly >= 736 - pad && ly <= 792 + pad;
  const inNext = (lx: number, ly: number, pad = 8) =>
    lx >= 438 - pad && lx <= 490 + pad && ly >= 736 - pad && ly <= 792 + pad;
  const inDragCard = (lx: number, ly: number) =>
    lx >= 112 && lx <= 428 && ly >= 730 && ly <= 796;
  const inSpeedPill = (lx: number, ly: number, pad = 6) =>
    lx >= 160 - pad && lx <= 380 + pad && ly >= 820 - pad && ly <= 864 + pad;
  const inBackCta = (lx: number, ly: number, pad = 0) =>
    lx >= 130 - pad && lx <= 410 + pad && ly >= 878 - pad && ly <= 936 + pad;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = mapPointerToLogical(e.clientX, e.clientY);
    if (!pt) return;

    if (inBackCta(pt.x, pt.y, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'back';
      setPressedControl('back');
      return;
    }
    if (inSpeedPill(pt.x, pt.y, 6)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'speed';
      setPressedControl('speed');
      return;
    }
    if (inPrev(pt.x, pt.y, 8)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'prev';
      setPressedControl('prev');
      return;
    }
    if (inNext(pt.x, pt.y, 8)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'next';
      setPressedControl('next');
      return;
    }
    if ((e.target as HTMLElement | null)?.closest('[role="tab"]')) {
      return;
    }
    if (inDragCard(pt.x, pt.y)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'drag';
      dragStartLogicalXRef.current = pt.x;
      setDragOffsetX(0);
      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture errors
        }
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = mapPointerToLogical(e.clientX, e.clientY);
    if (!pt) return;
    const kind = pressKindRef.current;
    if (kind === 'drag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      setDragOffsetX(Math.max(-52, Math.min(52, dx * 0.65)));
    } else if (kind === 'back') {
      setPressedControl(inBackCta(pt.x, pt.y, 12) ? 'back' : null);
    } else if (kind === 'speed') {
      setPressedControl(inSpeedPill(pt.x, pt.y, 12) ? 'speed' : null);
    } else if (kind === 'prev') {
      setPressedControl(inPrev(pt.x, pt.y, 14) ? 'prev' : null);
    } else if (kind === 'next') {
      setPressedControl(inNext(pt.x, pt.y, 14) ? 'next' : null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShortLandscape) return;
    if (activePointerIdRef.current !== e.pointerId) return;
    const kind = pressKindRef.current;
    const pt = mapPointerToLogical(e.clientX, e.clientY);

    activePointerIdRef.current = null;
    pressKindRef.current = null;
    setPressedControl(null);
    setDragOffsetX(0);

    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (!pt || e.type === 'pointercancel') return;

    if (kind === 'back' && inBackCta(pt.x, pt.y, 12)) {
      backOnce();
    } else if (kind === 'speed' && inSpeedPill(pt.x, pt.y, 12)) {
      toggleSpeedOnce();
    } else if (kind === 'prev' && inPrev(pt.x, pt.y, 14)) {
      stepHighlightOnce(-1);
    } else if (kind === 'next' && inNext(pt.x, pt.y, 14)) {
      stepHighlightOnce(1);
    } else if (kind === 'drag') {
      const dx = pt.x - dragStartLogicalXRef.current;
      if (Math.abs(dx) >= 30 && safeCount > 1) {
        stepHighlightOnce(dx < 0 ? 1 : -1);
      }
    }
  };

  if (!current) return null;

  const speedLabel = isSlowMo ? 'SLOW MO: 0.5x' : 'SPEED: 1.0x';

  // Short-landscape mobile fallback (800x360 / 844x390)
  if (isShortLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Highlight Reel Player"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[55] flex flex-col justify-between items-center p-2 pointer-events-none select-none">
        {/* Top Broadcast Bug */}
        <div
          className={`inline-flex items-center gap-2 ${UNIFIED_PILL_CLASS} rounded-full px-4 py-1 shadow-[0_3px_0_#020617] pointer-events-none`}
          style={UNIFIED_PILL_STYLE}>
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] animate-pulse shrink-0" />
          <span
            className="text-[14px] font-extrabold tracking-wide text-[#ffffff] uppercase whitespace-nowrap"
            style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
            GOAL #{safeIdx + 1} &bull;{' '}
            <span className="text-[#fbbf24]">+{current.points} PTS</span> &bull;{' '}
            {current.speedKmh} KM/H &bull;{' '}
            <span className="text-[#fbbf24]">
              {sanitizeStoryText(current.shotTypeBadge)}
            </span>
          </span>
        </div>

        {/* Compact Bottom Controls */}
        <div className="w-[min(94vw,430px)] max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center gap-1.5 pointer-events-auto">
          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous highlight"
              disabled={safeCount <= 1}
              onClick={() => stepHighlightOnce(-1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} disabled:opacity-35 flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15.5 4.5L7.5 12L15.5 19.5"
                  stroke="#fbbf24"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div
              className={`flex-1 min-w-0 h-12 ${CAROUSEL_CARD_SURFACE_CLASS} rounded-xl px-3 flex items-center justify-center`}
              style={CAROUSEL_CARD_SURFACE_STYLE}>
              <span
                className="text-[18px] font-extrabold tracking-wide text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                HIGHLIGHT {safeIdx + 1}/{safeCount}
              </span>
            </div>
            <button
              type="button"
              aria-label="Next highlight"
              disabled={safeCount <= 1}
              onClick={() => stepHighlightOnce(1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} disabled:opacity-35 flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M8.5 4.5L16.5 12L8.5 19.5"
                  stroke="#fbbf24"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <div className="w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleSpeedOnce}
              className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} text-[#fbbf24] text-[16px] font-extrabold tracking-wide uppercase flex items-center justify-center`}
              style={crispTextStyle({
                ...UNIFIED_PILL_STYLE,
                fontFamily: UI_SANS_FONT,
              })}>
              {speedLabel}
            </button>
            <button
              ref={backBtnRef}
              type="button"
              onClick={backOnce}
              className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold tracking-wide uppercase flex items-center justify-center`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              BACK TO SUMMARY
            </button>
          </div>
        </div>
      </div>
    );
  }

  const scaleX = stageSize.w / 540;
  const scaleY = stageSize.h / 960;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Highlight Reel Player"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[55] flex items-center justify-center pointer-events-none select-none">
      <div
        ref={stageBoxRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
        }}>
        {/* Exact 540x960 Logical Coordinate Surface */}
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: '540px',
            height: '960px',
            transform: `scale(${scaleX}, ${scaleY})`,
          }}>
          {/* TOP 76px YOUTUBE SAFE ZONE (y: 0..76): 100% Clear */}

          {/* TOP BROADCAST SCORE BUG (y: 84, strictly below 76px safe zone) */}
          <div
            className="absolute inset-x-0 flex flex-col items-center gap-1.5 pointer-events-none"
            style={{top: '84px'}}>
            <div
              className={`inline-flex items-center justify-center gap-2 ${UNIFIED_PILL_CLASS} rounded-full px-5 h-[40px] shadow-[0_3px_0_#020617] whitespace-nowrap`}
              style={UNIFIED_PILL_STYLE}>
              <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] animate-pulse shrink-0 border border-[#090d16]" />
              <span
                className="text-[15px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                GOAL #{safeIdx + 1}
              </span>
              <span
                className="text-[15px] leading-none font-extrabold text-[#fbbf24]"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                &bull; +{current.points} PTS &bull;
              </span>
              <span
                className="text-[15px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                {current.speedKmh} KM/H
              </span>
            </div>

            {/* Crisp Shot-Type Tag Pill */}
            <div
              className={`inline-flex items-center justify-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-4 h-[30px] shadow-[0_2px_0_#020617] whitespace-nowrap`}
              style={UNIFIED_PILL_STYLE}>
              <span
                className="text-[14px] leading-none font-extrabold tracking-[0.04em] text-[#fbbf24] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                {sanitizeStoryText(current.shotTypeBadge)}
              </span>
              {current.curveMeters >= 0.4 && (
                <>
                  <span
                    className="text-[14px] text-[#ffffff]"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    &bull;
                  </span>
                  <span
                    className="text-[14px] leading-none font-extrabold tracking-[0.04em] text-[#ffffff] uppercase"
                    style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                    {current.curveMeters.toFixed(1)}M CURVE
                  </span>
                </>
              )}
            </div>
          </div>

          {/* LOWER THUMB ZONE CONTROLS (y: 736..936, 1:1 Pointer Hitboxes) */}

          {/* Row 1: Carousel Switcher (< | HIGHLIGHT 1/3 | >) at y: 736..792 */}
          <button
            type="button"
            aria-label="Previous highlight"
            disabled={safeCount <= 1}
            onClick={(e) => {
              e.currentTarget.blur();
              stepHighlightOnce(-1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] disabled:opacity-35 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '50px',
              top: '736px',
              width: '52px',
              height: '56px',
              transform:
                pressedControl === 'prev'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'prev'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15.5 4.5L7.5 12L15.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div
            className={`absolute ${CAROUSEL_CARD_SURFACE_CLASS} rounded-2xl px-4 shadow-[0_4px_0_#090d16] flex items-center justify-center gap-2.5 cursor-grab active:cursor-grabbing transition-transform duration-100 touch-none overflow-hidden`}
            style={{
              ...CAROUSEL_CARD_SURFACE_STYLE,
              left: '120px',
              top: '736px',
              width: '300px',
              height: '56px',
              transform:
                dragOffsetX !== 0 ? `translateX(${dragOffsetX}px)` : undefined,
            }}>
            <span
              className="text-[19px] leading-none font-extrabold tracking-[0.04em] text-[#ffffff] uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              HIGHLIGHT
            </span>
            <span
              className="text-[19px] leading-none font-extrabold tracking-[0.04em] text-[#fbbf24] tabular-nums"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {safeIdx + 1}/{safeCount}
            </span>
          </div>

          <button
            type="button"
            aria-label="Next highlight"
            disabled={safeCount <= 1}
            onClick={(e) => {
              e.currentTarget.blur();
              stepHighlightOnce(1);
            }}
            className={`absolute rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] disabled:opacity-35 flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '438px',
              top: '736px',
              width: '52px',
              height: '56px',
              transform:
                pressedControl === 'next'
                  ? 'translateY(2px) scale(0.96)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'next'
                  ? '0 1px 0 #090d16'
                  : '0 4px 0 #090d16',
            }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M8.5 4.5L16.5 12L8.5 19.5"
                stroke="#fbbf24"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Slim Pagination Dots at y: 800 */}
          {safeCount > 1 && (
            <div
              className="absolute inset-x-0 flex items-center justify-center gap-2.5"
              style={{top: '800px', height: '12px'}}
              role="tablist"
              aria-label="Recorded highlights">
              {highlights.map((h, idx) => {
                const active = idx === safeIdx;
                return (
                  <button
                    key={h.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Highlight ${idx + 1}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.currentTarget.blur();
                      if (!active) {
                        soundEngine.playCarouselTap();
                        onChangeIndex(idx);
                      }
                    }}
                    className={`h-[10px] rounded-full border-2 transition-all cursor-pointer ${
                      active
                        ? 'w-[28px] bg-[#fbbf24] border-[#0f172a]'
                        : 'w-[10px] bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/75 hover:bg-[#1e293b]'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Row 2: Speed Toggle Pill (`SLOW MO: 0.5x` / `SPEED: 1.0x`) at y: 820..864 */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              toggleSpeedOnce();
            }}
            className={`absolute rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center gap-2 text-[16px] leading-none font-extrabold tracking-[0.04em] uppercase transition-transform duration-75 cursor-pointer touch-none`}
            style={{
              ...UNIFIED_PILL_STYLE,
              left: '160px',
              top: '820px',
              width: '220px',
              height: '44px',
              fontFamily: UI_SANS_FONT,
              transform:
                pressedControl === 'speed'
                  ? 'translateY(2px) scale(0.97)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'speed'
                  ? '0 1px 0 #090d16'
                  : '0 3px 0 #090d16',
            }}>
            <span className="text-[#ffffff]" style={UNIFIED_CRISP_TEXT_STYLE}>
              {isSlowMo ? 'SLOW MO:' : 'SPEED:'}
            </span>
            <span className="text-[#fbbf24]" style={UNIFIED_CRISP_TEXT_STYLE}>
              {isSlowMo ? '0.5x' : '1.0x'}
            </span>
          </button>

          {/* Row 3: Emerald Primary CTA Pill (`BACK TO SUMMARY`) at x: 130..410, y: 878..936 (280x58px) */}
          <button
            ref={backBtnRef}
            type="button"
            autoFocus
            onClick={(e) => {
              e.stopPropagation();
              backOnce();
            }}
            className="absolute rounded-full border-2 bg-[#10b981] hover:bg-[#34d399] text-[#ffffff] border-[#0f172a] flex items-center justify-center gap-2 text-[19px] leading-none font-extrabold tracking-[0.04em] uppercase transition-transform duration-75 cursor-pointer touch-none"
            style={{
              left: '130px',
              top: '878px',
              width: '280px',
              height: '58px',
              fontFamily: UI_SANS_FONT,
              transform:
                pressedControl === 'back'
                  ? 'translateY(3px) scale(0.975)'
                  : 'translateY(0px)',
              boxShadow: getCtaBoxShadow('emerald', pressedControl === 'back'),
              ...UNIFIED_CRISP_TEXT_STYLE,
            }}>
            <span>BACK TO SUMMARY</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HOTFIX 16B: UNIFIED 9:16 `PROFILE VAULT` SINGLE-SLOT CAROUSEL & SAFE RESET
// ============================================================================
// Strict 540x960 Portrait Layout Contract (Zero Vertical Overflow):
//  - Top 76px Safe Zone:    y: 0..76     (100% clear)
//  - Crimson Header Crest:  y: 82..136   (`PROFILE VAULT`, 30px UI_BANNER_FONT)
//  - Slot Carousel Card:    y: 146..598  (492x452px Deep Navy + 2px Gold card:
//                                         52x52 `<`/`>` arrows + `SLOT X OF 3` + `ACTIVE SLOT`,
//                                         Name + 48px `RENAME`, 6 spacious 14px+ Stat Boxes,
//                                         `SWITCH TO SLOT`/`ACTIVE SLOT` + `RESET PROGRESS`
//                                         or inline two-tap `RESET THIS SLOT TO FRESH START?`)
//  - 3 Clickable Pill Dots: y: 608..636  (Warm Gold viewed pill + 2 inactive dots)
//  - Save Code Transfer:    y: 648..824  (`CROSS DEVICE SAVE CODE`, 54px `COPY SAVE CODE` & `IMPORT SAVE CODE`)
//  - Status Toast Slot:     y: 832..866  (clean transient feedback pill, 0px layout shift)
//  - Bottom Emerald DONE:   y: 876..932  (240x56px primary CTA)

export interface ProfileVaultOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  vault: SaveVaultData;
  onSwitchSlot: (slotIndex: ProfileSlotIndex) => void;
  onRenameSlot: (slotIndex: ProfileSlotIndex, newName: string) => void;
  onResetSlot: (slotIndex: ProfileSlotIndex) => void;
  onExportCode: (slotIndex?: ProfileSlotIndex) => string;
  onImportCode: (
    code: string,
    slotIndex?: ProfileSlotIndex,
  ) => {ok: true; profile: ProfileSave} | {ok: false; error: string};
  onBack: () => void;
  backBtnRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

export const ProfileVaultOverlay: React.FC<ProfileVaultOverlayProps> = ({
  canvasRef,
  vault,
  onSwitchSlot,
  onRenameSlot,
  onResetSlot,
  onExportCode,
  onImportCode,
  onBack,
  backBtnRef,
  keyboardActive = true,
}) => {
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const {stageSize, isShortLandscape} = useStageMetrics(canvasRef, stageBoxRef);

  // Hotfix 16B: Single-slot carousel index (initializes to active slot when opening Profile Vault)
  const [profileCarouselIndex, setProfileCarouselIndex] =
    useState<ProfileSlotIndex>(vault.activeSlot);
  const [pendingResetSlotIndex, setPendingResetSlotIndex] =
    useState<ProfileSlotIndex | null>(null);

  // Horizontal swipe drag feedback inside the Slot Carousel Card
  const swipePointerIdRef = useRef<number | null>(null);
  const swipeStartXRef = useRef(0);
  const swipeStartYRef = useRef(0);
  const lastStepMsRef = useRef(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);

  // Modal & status feedback state
  const [statusBadge, setStatusBadge] = useState<{
    text: string;
    tone: 'emerald' | 'gold' | 'crimson';
  } | null>(null);
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importInput, setImportInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const [copyFallbackCode, setCopyFallbackCode] = useState<string | null>(null);
  const copyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const importTextareaRef = useRef<HTMLTextAreaElement>(null);

  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  const renameInputRef = useRef<HTMLInputElement>(null);

  const showStatus = useCallback(
    (text: string, tone: 'emerald' | 'gold' | 'crimson') => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
      setStatusBadge({text: sanitizeStoryText(text), tone});
      statusTimerRef.current = setTimeout(() => {
        statusTimerRef.current = null;
        setStatusBadge(null);
      }, 2500);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    };
  }, []);

  // Focus text input/textarea when sub-modal opens
  useEffect(() => {
    if (isImportModalOpen) {
      setTimeout(() => importTextareaRef.current?.focus(), 20);
    }
  }, [isImportModalOpen]);

  useEffect(() => {
    if (copyFallbackCode) {
      setTimeout(() => {
        copyTextareaRef.current?.focus();
        copyTextareaRef.current?.select();
      }, 20);
    }
  }, [copyFallbackCode]);

  useEffect(() => {
    if (isRenameModalOpen) {
      setTimeout(() => {
        renameInputRef.current?.focus();
        renameInputRef.current?.select();
      }, 20);
    }
  }, [isRenameModalOpen]);

  const selectCarouselSlot = useCallback(
    (nextSlot: ProfileSlotIndex, pitchStep = 1) => {
      const now = performance.now();
      if (now - lastStepMsRef.current < 80) return;
      lastStepMsRef.current = now;
      soundEngine.playMarimbaClick(pitchStep);
      setPendingResetSlotIndex(null);
      setProfileCarouselIndex(nextSlot);
    },
    [],
  );

  const stepCarouselSlot = useCallback(
    (delta: -1 | 1) => {
      const next = (((profileCarouselIndex + delta) % 3) + 3) % 3;
      selectCarouselSlot(next as ProfileSlotIndex, delta > 0 ? 2 : 0);
    },
    [profileCarouselIndex, selectCarouselSlot],
  );

  // Keyboard navigation: ArrowLeft / ArrowRight cycle slots, Escape closes sub-modal or pending reset first
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Escape') {
        if (isImportModalOpen) {
          e.preventDefault();
          e.stopPropagation();
          setIsImportModalOpen(false);
          setImportError(null);
          return;
        }
        if (copyFallbackCode !== null) {
          e.preventDefault();
          e.stopPropagation();
          setCopyFallbackCode(null);
          return;
        }
        if (isRenameModalOpen) {
          e.preventDefault();
          e.stopPropagation();
          setIsRenameModalOpen(false);
          return;
        }
        if (pendingResetSlotIndex !== null) {
          e.preventDefault();
          e.stopPropagation();
          soundEngine.playMarimbaClick(0);
          setPendingResetSlotIndex(null);
          return;
        }
        return;
      }

      if (
        isImportModalOpen ||
        copyFallbackCode !== null ||
        isRenameModalOpen ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.repeat
      ) {
        return;
      }

      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepCarouselSlot(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepCarouselSlot(1);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    copyFallbackCode,
    isImportModalOpen,
    isRenameModalOpen,
    keyboardActive,
    pendingResetSlotIndex,
    stepCarouselSlot,
  ]);

  const viewedProfile = vault.profiles[profileCarouselIndex];
  const viewedIsActive = vault.activeSlot === profileCarouselIndex;
  const isConfirmingReset = pendingResetSlotIndex === profileCarouselIndex;
  const cleanViewedName = sanitizeStoryText(
    viewedProfile.strikerName || `STRIKER ${profileCarouselIndex + 1}`,
  );
  const careerStarsEarned = computeCareerModeStars(viewedProfile);
  const playtimeText = sanitizeStoryText(
    formatPlaytimeReadable(viewedProfile.totalPlaytimeSec),
  );
  const goldText = sanitizeStoryText(formatGoldNumber(viewedProfile.goldCoins));
  const starsText = sanitizeStoryText(
    `${formatGoldNumber(careerStarsEarned)} OF ${MAX_CAREER_STARS}`,
  );
  const goalsText = sanitizeStoryText(
    formatGoldNumber(viewedProfile.totalGoalsScored),
  );
  const bestStreakText = sanitizeStoryText(
    formatGoldNumber(
      Math.max(viewedProfile.bestEndlessStreak, viewedProfile.bestStreak),
    ),
  );
  const bestScoreText = sanitizeStoryText(
    formatGoldNumber(viewedProfile.bestScore),
  );

  // Horizontal swipe gesture inside the Slot Carousel Card
  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button, input, textarea')) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipePointerIdRef.current = e.pointerId;
    swipeStartXRef.current = e.clientX;
    swipeStartYRef.current = e.clientY;
    setDragOffsetX(0);
    if (e.currentTarget.isConnected) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer capture issues
      }
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - swipeStartXRef.current;
    const dy = e.clientY - swipeStartYRef.current;
    if (Math.abs(dx) > Math.abs(dy) * 0.75) {
      setDragOffsetX(Math.max(-44, Math.min(44, dx * 0.55)));
    }
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipePointerIdRef.current !== e.pointerId) return;
    const dx = e.clientX - swipeStartXRef.current;
    swipePointerIdRef.current = null;
    setDragOffsetX(0);
    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }
    if (e.type === 'pointercancel') return;
    if (Math.abs(dx) >= 34) {
      stepCarouselSlot(dx < 0 ? 1 : -1);
    }
  };

  const handleSwitchToViewedSlot = () => {
    if (viewedIsActive) return;
    setPendingResetSlotIndex(null);
    onSwitchSlot(profileCarouselIndex);
    showStatus(`SWITCHED TO SLOT ${profileCarouselIndex + 1}`, 'emerald');
  };

  const handleRequestReset = () => {
    soundEngine.playMarimbaClick(0);
    setPendingResetSlotIndex(profileCarouselIndex);
  };

  const handleCancelReset = () => {
    soundEngine.playMarimbaClick(1);
    setPendingResetSlotIndex(null);
  };

  const handleConfirmReset = () => {
    setPendingResetSlotIndex(null);
    onResetSlot(profileCarouselIndex);
    soundEngine.playEquipChime();
    showStatus('SLOT RESET TO FRESH START', 'gold');
  };

  const handleCopyCode = async () => {
    setPendingResetSlotIndex(null);
    const code = onExportCode(profileCarouselIndex);
    let copied = false;
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const tmp = document.createElement('textarea');
        tmp.value = code;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        copied = document.execCommand('copy');
        document.body.removeChild(tmp);
      } catch {
        copied = false;
      }
    }

    soundEngine.playCoinChime();
    if (copied) {
      showStatus('COPIED SAVE CODE', 'emerald');
    } else {
      setCopyFallbackCode(code);
      showStatus('SAVE CODE READY', 'gold');
    }
  };

  const handleApplyImport = () => {
    const result = onImportCode(importInput, profileCarouselIndex);
    if (!result.ok) {
      soundEngine.playInsufficientGoldBuzz();
      setImportError(sanitizeStoryText(result.error));
      return;
    }
    soundEngine.playVictorySummaryChime();
    setImportError(null);
    setImportInput('');
    setIsImportModalOpen(false);
    showStatus('IMPORTED SAVE CODE', 'emerald');
  };

  const handleOpenRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playMarimbaClick(2);
    setPendingResetSlotIndex(null);
    setRenameInput(cleanViewedName);
    setIsRenameModalOpen(true);
  };

  const handleConfirmRename = () => {
    soundEngine.playEquipChime();
    onRenameSlot(profileCarouselIndex, renameInput);
    setIsRenameModalOpen(false);
    showStatus('NAME SAVED', 'emerald');
  };

  const handleDoneExit = () => {
    setPendingResetSlotIndex(null);
    onBack();
  };

  const slotStatItems = [
    {label: 'PLAYTIME', value: playtimeText, gold: false, coin: false},
    {label: 'GOLD', value: goldText, gold: true, coin: true},
    {label: 'STARS', value: starsText, gold: true, coin: false},
    {label: 'GOALS', value: goalsText, gold: false, coin: false},
    {label: 'BEST STREAK', value: bestStreakText, gold: false, coin: false},
    {label: 'BEST SCORE', value: bestScoreText, gold: true, coin: false},
  ];

  // Sub-Modal Renderer (Import Save Code / Copy Fallback / Rename Striker) inside the 9:16 frame
  const renderSubModal = () => {
    if (isImportModalOpen) {
      return (
        <div
          className="absolute inset-0 z-30 bg-[#090d16]/85 flex items-center justify-center p-4 pointer-events-auto"
          onClick={() => {
            setIsImportModalOpen(false);
            setImportError(null);
          }}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[440px] max-h-[calc(100dvh-24px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 shadow-[0_6px_0_#020617] flex flex-col items-center gap-3`}
            style={UNIFIED_CARD_STYLE}>
            <div
              className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-1.5`}>
              <div className="absolute inset-x-3 top-0.5 h-0.5 rounded-full bg-white/25 pointer-events-none" />
              <h3
                className="text-[19px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                IMPORT SAVE CODE
              </h3>
            </div>

            <p
              className="text-[14px] font-bold tracking-wide text-[#fbbf24] uppercase text-center"
              style={UNIFIED_CRISP_TEXT_STYLE}>
              {sanitizeStoryText(
                `PASTE SSS1 CODE TO LOAD INTO SLOT ${profileCarouselIndex + 1} (${cleanViewedName})`,
              )}
            </p>

            <textarea
              ref={importTextareaRef}
              value={importInput}
              onChange={(e) => {
                setImportInput(e.target.value);
                if (importError) setImportError(null);
              }}
              placeholder="PASTE YOUR SSS1 SAVE CODE HERE"
              rows={4}
              spellCheck={false}
              className="w-full rounded-xl bg-[#020617] border-2 border-[#fbbf24]/80 focus:border-[#10b981] focus:outline-none px-3 py-2 text-[14px] font-mono text-[#ffffff] placeholder:text-slate-400 resize-none touch-auto select-text"
            />

            {importError && (
              <div
                className="w-full rounded-xl bg-[#ef4444] border-2 border-[#0f172a] px-3 py-1.5 text-center text-[14px] font-extrabold tracking-wide text-[#ffffff] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}>
                {sanitizeStoryText(importError)}
              </div>
            )}

            <div className="w-full grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleApplyImport}
                className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold tracking-wide uppercase cursor-pointer`}
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                APPLY CODE
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMarimbaClick(0);
                  setIsImportModalOpen(false);
                  setImportError(null);
                }}
                className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#ffffff] text-[16px] font-extrabold tracking-wide uppercase shadow-[0_3px_0_#090d16] cursor-pointer`}
                style={crispTextStyle({
                  ...UNIFIED_PILL_STYLE,
                  fontFamily: UI_SANS_FONT,
                })}>
                CANCEL
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (copyFallbackCode !== null) {
      return (
        <div
          className="absolute inset-0 z-30 bg-[#090d16]/85 flex items-center justify-center p-4 pointer-events-auto"
          onClick={() => setCopyFallbackCode(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[440px] max-h-[calc(100dvh-24px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 shadow-[0_6px_0_#020617] flex flex-col items-center gap-3`}
            style={UNIFIED_CARD_STYLE}>
            <div
              className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-1.5`}>
              <div className="absolute inset-x-3 top-0.5 h-0.5 rounded-full bg-white/25 pointer-events-none" />
              <h3
                className="text-[19px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                YOUR SAVE CODE
              </h3>
            </div>

            <p
              className="text-[14px] font-bold tracking-wide text-[#fbbf24] uppercase text-center"
              style={UNIFIED_CRISP_TEXT_STYLE}>
              COPY AND SAVE THIS CODE TO TRANSFER PROGRESS
            </p>

            <textarea
              ref={copyTextareaRef}
              readOnly
              value={copyFallbackCode}
              rows={4}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-xl bg-[#020617] border-2 border-[#fbbf24] px-3 py-2 text-[14px] font-mono text-[#fbbf24] resize-none touch-auto select-text"
            />

            <div className="w-full grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  copyTextareaRef.current?.select();
                  showStatus('SELECTED CODE', 'gold');
                }}
                className="min-h-[48px] rounded-full bg-[#fbbf24] hover:bg-[#fcd34d] text-[#0f172a] border-2 border-[#0f172a] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase cursor-pointer"
                style={{fontFamily: UI_SANS_FONT}}>
                SELECT ALL
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMarimbaClick(1);
                  setCopyFallbackCode(null);
                }}
                className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold tracking-wide uppercase cursor-pointer`}
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                DONE
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (isRenameModalOpen) {
      return (
        <div
          className="absolute inset-0 z-30 bg-[#090d16]/85 flex items-center justify-center p-4 pointer-events-auto"
          onClick={() => setIsRenameModalOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[400px] max-h-[calc(100dvh-24px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 shadow-[0_6px_0_#020617] flex flex-col items-center gap-3`}
            style={UNIFIED_CARD_STYLE}>
            <div
              className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-1.5`}>
              <div className="absolute inset-x-3 top-0.5 h-0.5 rounded-full bg-white/25 pointer-events-none" />
              <h3
                className="text-[19px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                RENAME STRIKER
              </h3>
            </div>

            <input
              ref={renameInputRef}
              type="text"
              maxLength={14}
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleConfirmRename();
                }
              }}
              placeholder={`STRIKER ${profileCarouselIndex + 1}`}
              className="w-full rounded-xl bg-[#020617] border-2 border-[#fbbf24] focus:border-[#10b981] focus:outline-none px-4 py-2.5 text-center text-[19px] font-extrabold tracking-wide text-[#ffffff] uppercase touch-auto select-text"
              style={{fontFamily: UI_SANS_FONT}}
            />

            <div className="w-full grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleConfirmRename}
                className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold tracking-wide uppercase cursor-pointer`}
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                SAVE NAME
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMarimbaClick(0);
                  setIsRenameModalOpen(false);
                }}
                className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#ffffff] text-[16px] font-extrabold tracking-wide uppercase shadow-[0_3px_0_#090d16] cursor-pointer`}
                style={crispTextStyle({
                  ...UNIFIED_PILL_STYLE,
                  fontFamily: UI_SANS_FONT,
                })}>
                CANCEL
              </button>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  // Shared Single-Slot Carousel Card Body (used cleanly in both Portrait 9:16 & Short-Landscape modes)
  const renderCarouselSlotCard = (compact: boolean) => (
    <div
      onPointerDown={handleCardPointerDown}
      onPointerMove={handleCardPointerMove}
      onPointerUp={handleCardPointerUp}
      onPointerCancel={handleCardPointerUp}
      onLostPointerCapture={handleCardPointerUp}
      className={`w-full rounded-2xl ${UNIFIED_CARD_CLASS} ${
        compact ? 'p-3 gap-2' : 'p-3.5 h-[452px] justify-between'
      } flex flex-col shadow-[0_5px_0_#090d16] transition-transform duration-100 touch-none overflow-hidden`}
      style={{
        ...UNIFIED_CARD_STYLE,
        transform:
          dragOffsetX !== 0 ? `translateX(${dragOffsetX}px)` : undefined,
      }}>
      {/* 1. Carousel Header Row: `<` Arrow (52x52) | `SLOT X OF 3` + `ACTIVE SLOT` | `>` Arrow (52x52) */}
      <div className="w-full flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Previous profile slot"
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.blur();
            stepCarouselSlot(-1);
          }}
          className={`shrink-0 ${
            compact
              ? 'w-12 h-12 min-w-[48px] min-h-[48px]'
              : 'w-[52px] h-[52px] min-w-[52px] min-h-[52px]'
          } rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 shadow-[0_3px_0_#090d16] flex items-center justify-center cursor-pointer touch-none`}
          style={UNIFIED_PILL_STYLE}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true">
            <path
              d="M15.5 4.5L7.5 12L15.5 19.5"
              stroke="#fbbf24"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className="flex-1 min-w-0 flex flex-wrap items-center justify-center gap-2">
          <div className="h-[36px] px-4 rounded-full bg-[#fbbf24] border-2 border-[#0f172a] shadow-[0_2px_0_#090d16] inline-flex items-center justify-center max-w-full">
            <FittedSingleLineText
              text={sanitizeStoryText(`SLOT ${profileCarouselIndex + 1} OF 3`)}
              align="center"
              minFontSize={14}
              className="text-[15px] leading-none font-extrabold tracking-[0.04em] text-[#0f172a] uppercase"
              style={{fontFamily: UI_SANS_FONT}}
            />
          </div>

          {viewedIsActive && (
            <div className="h-[36px] px-3.5 rounded-full bg-[#10b981] border-2 border-[#0f172a] shadow-[0_2px_0_#090d16] inline-flex items-center justify-center max-w-full">
              <FittedSingleLineText
                text={sanitizeStoryText('ACTIVE SLOT')}
                align="center"
                minFontSize={14}
                className="text-[14px] leading-none font-extrabold tracking-[0.04em] text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Next profile slot"
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.blur();
            stepCarouselSlot(1);
          }}
          className={`shrink-0 ${
            compact
              ? 'w-12 h-12 min-w-[48px] min-h-[48px]'
              : 'w-[52px] h-[52px] min-w-[52px] min-h-[52px]'
          } rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 shadow-[0_3px_0_#090d16] flex items-center justify-center cursor-pointer touch-none`}
          style={UNIFIED_PILL_STYLE}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true">
            <path
              d="M8.5 4.5L16.5 12L8.5 19.5"
              stroke="#fbbf24"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* 2. Profile Name + 48px Touch-Friendly RENAME Row */}
      <div className="w-full flex items-center justify-between gap-2.5">
        <div className="flex-1 min-w-0 h-[48px] rounded-xl bg-[#0b1220] border border-[#fbbf24]/55 px-3.5 flex items-center">
          <FittedSingleLineText
            text={cleanViewedName}
            align="left"
            minFontSize={15}
            className="text-[20px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
            style={crispTextStyle({fontFamily: UI_SANS_FONT})}
          />
        </div>

        <button
          type="button"
          onClick={handleOpenRename}
          aria-label={`Rename slot ${profileCarouselIndex + 1}`}
          className={`shrink-0 h-[48px] min-h-[48px] min-w-[118px] px-3.5 rounded-xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 shadow-[0_3px_0_#090d16] flex items-center justify-center gap-1.5 cursor-pointer touch-none`}
          style={UNIFIED_PILL_STYLE}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0"
            aria-hidden="true">
            <path
              d="M4 20H8L18.5 9.5C19.3 8.7 19.3 7.3 18.5 6.5L17.5 5.5C16.7 4.7 15.3 4.7 14.5 5.5L4 16V20Z"
              stroke="#fbbf24"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="text-[14px] leading-none font-extrabold tracking-[0.04em] text-[#fbbf24] uppercase"
            style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
            RENAME
          </span>
        </button>
      </div>

      {/* 3. Spacious 14px+ 2-Column x 3-Row Stat Boxes (Zero Crowding, Zero Truncation) */}
      <div className="w-full grid grid-cols-2 gap-2.5">
        {slotStatItems.map((st) => (
          <div
            key={st.label}
            className={`rounded-xl bg-[#0b1220] border border-[#fbbf24]/55 px-3 ${
              compact ? 'py-1.5 min-h-[50px]' : 'h-[56px] py-1.5'
            } flex flex-col items-center justify-center text-center`}>
            <FittedSingleLineText
              text={sanitizeStoryText(st.label)}
              align="center"
              minFontSize={14}
              className="text-[14px] leading-none font-bold tracking-[0.03em] text-[#cbd5e1] uppercase"
              style={UNIFIED_CRISP_TEXT_STYLE}
            />
            <div className="w-full mt-1 flex items-center justify-center gap-1.5">
              {st.coin && <LockerGoldCoinIcon size={14} />}
              <div className={st.coin ? 'min-w-0' : 'w-full min-w-0'}>
                <FittedSingleLineText
                  text={st.value}
                  align="center"
                  minFontSize={14}
                  className={`text-[17px] leading-none font-extrabold tabular-nums uppercase ${
                    st.gold ? 'text-[#fbbf24]' : 'text-[#ffffff]'
                  }`}
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Lower Action Region: Normal Action Row OR Two-Tap Safe Inline Reset Confirmation */}
      <div className="w-full min-h-[112px] flex items-center">
        {isConfirmingReset ? (
          <div
            role="alertdialog"
            aria-label="Confirm reset slot progress"
            className="w-full rounded-xl bg-[#0b1220] border-2 border-[#ef4444] px-3 py-2 flex flex-col justify-between gap-2 shadow-[0_3px_0_#020617]">
            <div className="w-full flex flex-col items-center text-center gap-0.5">
              <FittedSingleLineText
                text={sanitizeStoryText('RESET THIS SLOT TO FRESH START?')}
                align="center"
                minFontSize={14}
                className="text-[15px] leading-tight font-extrabold tracking-[0.02em] text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
              <FittedSingleLineText
                text={sanitizeStoryText(
                  'Starts fresh at 100 Gold and Season 1 Episode 1.',
                )}
                align="center"
                minFontSize={13.5}
                className="text-[14px] leading-tight font-bold text-[#fbbf24]"
                style={UNIFIED_CRISP_TEXT_STYLE}
              />
            </div>

            <div className="w-full grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleConfirmReset();
                }}
                className="h-[48px] min-h-[48px] rounded-full bg-[#ef4444] hover:bg-[#f87171] active:translate-y-0.5 border-2 border-[#0f172a] px-3 flex items-center justify-center transition-transform cursor-pointer touch-none"
                style={{
                  boxShadow: getCtaBoxShadow('crimson', false),
                }}>
                <FittedSingleLineText
                  text={sanitizeStoryText('CONFIRM RESET')}
                  align="center"
                  minFontSize={14}
                  className="text-[15px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCancelReset();
                }}
                className={`h-[48px] min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 px-3 flex items-center justify-center transition-transform cursor-pointer touch-none`}
                style={{
                  ...UNIFIED_PILL_STYLE,
                  boxShadow: '0 3px 0 #090d16',
                }}>
                <FittedSingleLineText
                  text={sanitizeStoryText('CANCEL')}
                  align="center"
                  minFontSize={14}
                  className="text-[15px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full grid grid-cols-2 gap-3">
            {viewedIsActive ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="h-[54px] min-h-[48px] rounded-full bg-[#1e293b] border-2 border-[#10b981] px-3 flex items-center justify-center cursor-default opacity-90">
                <FittedSingleLineText
                  text={sanitizeStoryText('ACTIVE SLOT')}
                  align="center"
                  minFontSize={14}
                  className="text-[16px] leading-none font-extrabold tracking-[0.03em] text-[#10b981] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSwitchToViewedSlot();
                }}
                className={`h-[54px] min-h-[48px] rounded-full active:translate-y-0.5 px-3 flex items-center justify-center transition-transform cursor-pointer touch-none ${PRIMARY_EMERALD_CTA_CLASS}`}>
                <FittedSingleLineText
                  text={sanitizeStoryText('SWITCH TO SLOT')}
                  align="center"
                  minFontSize={14}
                  className="text-[16px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRequestReset();
              }}
              className="h-[54px] min-h-[48px] rounded-full bg-[#ef4444] hover:bg-[#f87171] active:translate-y-0.5 border-2 border-[#0f172a] px-3 flex items-center justify-center transition-transform cursor-pointer touch-none"
              style={{
                boxShadow: getCtaBoxShadow('crimson', false),
              }}>
              <FittedSingleLineText
                text={sanitizeStoryText('RESET PROGRESS')}
                align="center"
                minFontSize={14}
                className="text-[16px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // 3 Clickable Pill-Dot Indicators directly underneath the Slot Carousel Card
  const renderSlotDots = () => (
    <div
      className="flex items-center justify-center gap-3"
      role="tablist"
      aria-label="Select save slot">
      {([0, 1, 2] as const).map((slotIdx) => {
        const isViewed = slotIdx === profileCarouselIndex;
        const isActive = slotIdx === vault.activeSlot;
        return (
          <button
            key={slotIdx}
            type="button"
            role="tab"
            aria-selected={isViewed}
            aria-label={`Slot ${slotIdx + 1} of 3${isActive ? ' Active Slot' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              if (!isViewed) {
                selectCarouselSlot(slotIdx, slotIdx);
              }
            }}
            className="min-w-[44px] min-h-[28px] flex items-center justify-center cursor-pointer touch-none">
            <span
              className={`h-[12px] rounded-full border-2 transition-all block ${
                isViewed
                  ? 'w-[38px] bg-[#fbbf24] border-[#0f172a] shadow-[0_2px_0_#090d16]'
                  : isActive
                    ? 'w-[16px] bg-[#10b981] border-[#fbbf24]'
                    : 'w-[14px] bg-[rgba(15,23,42,0.96)] border-[#fbbf24]/85 hover:bg-[#1e293b]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );

  // Short-landscape mobile fallback (800x360 / 844x390) â€” compact scrollable layout, >= 48px touch targets
  if (isShortLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Profile Vault"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[44] flex items-center justify-center p-2 bg-[#090d16]/78 pointer-events-auto">
        <div className="relative w-[min(95vw,490px)] max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center gap-2 p-2.5">
          <div
            className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-1.5`}>
            <h2
              className="text-[20px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              PROFILE VAULT
            </h2>
          </div>

          {renderCarouselSlotCard(true)}
          {renderSlotDots()}

          <div
            className={`w-full ${UNIFIED_CARD_CLASS} rounded-2xl p-3 flex flex-col gap-2`}
            style={UNIFIED_CARD_STYLE}>
            <div className="w-full flex items-center justify-between gap-2">
              <FittedSingleLineText
                text={sanitizeStoryText('CROSS DEVICE SAVE CODE')}
                align="left"
                minFontSize={14}
                className="text-[15px] font-extrabold tracking-wide text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
              <span
                className="shrink-0 text-[14px] font-extrabold text-[#fbbf24] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}>
                SLOT {profileCarouselIndex + 1}
              </span>
            </div>

            <div className="w-full grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyCode}
                className="min-h-[48px] rounded-full bg-[#fbbf24] hover:bg-[#fcd34d] text-[#0f172a] border-2 border-[#0f172a] shadow-[0_3px_0_#090d16] px-2 flex items-center justify-center cursor-pointer">
                <FittedSingleLineText
                  text={sanitizeStoryText('COPY SAVE CODE')}
                  align="center"
                  minFontSize={14}
                  className="text-[15px] font-extrabold tracking-wide uppercase"
                  style={{fontFamily: UI_SANS_FONT}}
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMarimbaClick(2);
                  setPendingResetSlotIndex(null);
                  setImportError(null);
                  setIsImportModalOpen(true);
                }}
                className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} px-2 flex items-center justify-center cursor-pointer`}>
                <FittedSingleLineText
                  text={sanitizeStoryText('IMPORT SAVE CODE')}
                  align="center"
                  minFontSize={14}
                  className="text-[15px] font-extrabold tracking-wide text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
            </div>
          </div>

          {statusBadge && (
            <div
              className={`w-full rounded-full border-2 border-[#0f172a] px-4 py-1.5 text-center shadow-[0_2px_0_#090d16] ${
                statusBadge.tone === 'emerald'
                  ? 'bg-[#10b981] text-[#ffffff]'
                  : statusBadge.tone === 'crimson'
                    ? 'bg-[#ef4444] text-[#ffffff]'
                    : 'bg-[#fbbf24] text-[#0f172a]'
              }`}>
              <FittedSingleLineText
                text={statusBadge.text}
                align="center"
                minFontSize={14}
                className="text-[14px] leading-none font-extrabold tracking-wide uppercase"
                style={
                  statusBadge.tone !== 'gold'
                    ? crispTextStyle({fontFamily: UI_SANS_FONT})
                    : {fontFamily: UI_SANS_FONT}
                }
              />
            </div>
          )}

          <button
            ref={backBtnRef}
            type="button"
            onClick={handleDoneExit}
            className={`w-[220px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[18px] font-extrabold tracking-wide uppercase flex items-center justify-center cursor-pointer`}
            style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
            DONE
          </button>

          {renderSubModal()}
        </div>
      </div>
    );
  }

  const scaleX = stageSize.w / 540;
  const scaleY = stageSize.h / 960;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Profile Vault"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[44] flex items-center justify-center pointer-events-none select-none">
      <div
        ref={stageBoxRef}
        className="relative overflow-hidden pointer-events-auto"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
        }}>
        {/* Exact 540x960 Logical Coordinate Surface */}
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: '540px',
            height: '960px',
            transform: `scale(${scaleX}, ${scaleY})`,
          }}>
          {/* Subtle upper-to-lower backdrop vignette */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(9,13,22,0.56) 0%, rgba(15,23,42,0.76) 55%, rgba(9,13,22,0.68) 100%)',
            }}
          />

          {/* TOP 76px YOUTUBE SAFE ZONE (y: 0..76): 100% Clear */}

          {/* UNIFIED CRIMSON TOP HEADER CREST (y: 82..136; 30px Impact banner) */}
          <div
            className={`absolute pointer-events-none ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl flex items-center justify-center overflow-hidden`}
            style={{
              left: '80px',
              top: '82px',
              width: '380px',
              height: '54px',
            }}>
            <div className="absolute inset-x-5 top-1.5 h-1 rounded-full bg-white/25 pointer-events-none" />
            <h2
              className="text-[30px] leading-none font-normal tracking-[0.05em] text-[#ffffff] uppercase"
              style={bannerTextStyle()}>
              PROFILE VAULT
            </h2>
          </div>

          {/* SPACIOUS SINGLE-SLOT 9:16 CAROUSEL CARD (x: 24..516, y: 146..598, h: 452px) */}
          <div
            className="absolute"
            style={{
              left: '24px',
              top: '146px',
              width: '492px',
              height: '452px',
            }}>
            {renderCarouselSlotCard(false)}
          </div>

          {/* 3 CLICKABLE PILL-DOT INDICATORS DIRECTLY BELOW SLOT CARD (y: 608..636) */}
          <div
            className="absolute inset-x-0 flex items-center justify-center"
            style={{top: '608px', height: '28px'}}>
            {renderSlotDots()}
          </div>

          {/* CROSS DEVICE SAVE CODE TRANSFER PANEL (x: 24..516, y: 648..824, h: 176px) */}
          <div
            className={`absolute ${UNIFIED_CARD_CLASS} rounded-2xl px-4 py-3 shadow-[0_5px_0_#090d16] flex flex-col justify-between`}
            style={{
              ...UNIFIED_CARD_STYLE,
              left: '24px',
              top: '648px',
              width: '492px',
              height: '176px',
            }}>
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex-1 min-w-0 flex flex-col">
                <FittedSingleLineText
                  text={sanitizeStoryText('CROSS DEVICE SAVE CODE')}
                  align="left"
                  minFontSize={15}
                  className="text-[18px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
                <div className="mt-1">
                  <FittedSingleLineText
                    text={sanitizeStoryText(
                      `SLOT ${profileCarouselIndex + 1} â€¢ ${cleanViewedName}`,
                    )}
                    align="left"
                    minFontSize={14}
                    className="text-[14px] leading-none font-bold tracking-[0.03em] text-[#fbbf24] uppercase"
                    style={UNIFIED_CRISP_TEXT_STYLE}
                  />
                </div>
              </div>

              <span
                className="shrink-0 px-3 py-1.5 rounded-full bg-[#1e293b] border border-[#fbbf24]/75 text-[14px] leading-none font-extrabold tracking-wide text-[#fbbf24] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}>
                SSS1 FORMAT
              </span>
            </div>

            <div className="w-full grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCopyCode}
                className="h-[54px] min-h-[48px] rounded-full bg-[#fbbf24] hover:bg-[#fcd34d] active:translate-y-0.5 text-[#0f172a] border-2 border-[#0f172a] px-3 flex items-center justify-center transition-transform cursor-pointer touch-none"
                style={{
                  fontFamily: UI_SANS_FONT,
                  boxShadow: getCtaBoxShadow('amber', false),
                }}>
                <FittedSingleLineText
                  text={sanitizeStoryText('COPY SAVE CODE')}
                  align="center"
                  minFontSize={14}
                  className="text-[16px] leading-none font-extrabold tracking-[0.03em] uppercase"
                  style={{fontFamily: UI_SANS_FONT}}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playMarimbaClick(2);
                  setPendingResetSlotIndex(null);
                  setImportError(null);
                  setIsImportModalOpen(true);
                }}
                className={`h-[54px] min-h-[48px] rounded-full active:translate-y-0.5 px-3 flex items-center justify-center transition-transform cursor-pointer touch-none ${PRIMARY_EMERALD_CTA_CLASS}`}>
                <FittedSingleLineText
                  text={sanitizeStoryText('IMPORT SAVE CODE')}
                  align="center"
                  minFontSize={14}
                  className="text-[16px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
            </div>

            <FittedSingleLineText
              text={sanitizeStoryText(
                'AUTO SAVED TO PRIMARY AND BACKUP VAULT',
              )}
              align="center"
              minFontSize={14}
              className="text-[14px] leading-none font-bold tracking-[0.03em] text-[#cbd5e1] uppercase"
              style={UNIFIED_CRISP_TEXT_STYLE}
            />
          </div>

          {/* DEDICATED TRANSIENT STATUS TOAST SLOT (y: 832..866, 0px layout shift!) */}
          {statusBadge && (
            <div
              className="absolute inset-x-0 flex items-center justify-center px-6 pointer-events-none"
              style={{top: '832px', height: '34px'}}
              aria-live="polite">
              <div
                className={`inline-flex items-center justify-center max-w-[460px] h-[34px] px-5 rounded-full border-2 border-[#0f172a] shadow-[0_3px_0_#090d16] ${
                  statusBadge.tone === 'emerald'
                    ? 'bg-[#10b981] text-[#ffffff]'
                    : statusBadge.tone === 'crimson'
                      ? 'bg-[#ef4444] text-[#ffffff]'
                      : 'bg-[#fbbf24] text-[#0f172a]'
                }`}>
                <FittedSingleLineText
                  text={statusBadge.text}
                  align="center"
                  minFontSize={14}
                  className="text-[15px] leading-none font-extrabold tracking-[0.03em] uppercase"
                  style={
                    statusBadge.tone !== 'gold'
                      ? crispTextStyle({fontFamily: UI_SANS_FONT})
                      : {fontFamily: UI_SANS_FONT}
                  }
                />
              </div>
            </div>
          )}

          {/* BOTTOM EMERALD DONE CTA (240x56px @ x: 150..390, y: 876..932) */}
          <button
            ref={backBtnRef}
            type="button"
            autoFocus
            onClick={handleDoneExit}
            className={`absolute rounded-full active:translate-y-0.5 flex items-center justify-center text-[20px] leading-none font-extrabold tracking-[0.04em] uppercase transition-transform duration-75 cursor-pointer touch-none ${PRIMARY_EMERALD_CTA_CLASS}`}
            style={crispTextStyle({
              left: '150px',
              top: '876px',
              width: '240px',
              height: '56px',
              fontFamily: UI_SANS_FONT,
            })}>
            DONE
          </button>

          {/* Accessible In-Frame Sub-Modals (Import / Copy Fallback / Rename) */}
          {renderSubModal()}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SESSION 4A: COMPACT 9:16 SEASON & EPISODE SELECTOR (`STATE_CAREER_SELECT`)
// ============================================================================
// Strict 540x960 Portrait Layout Contract:
//  - Top 76px Safe Zone:   y: 0..76     (100% clear)
//  - Crimson Header Crest: y: 86..136   (`CAREER SEASONS`, dark ink border + crisp text)
//  - Total Stars Badge:    y: 144..182  (`â˜… X / 1,200` Deep Alpine Navy + 2px Gold border)
//  - Selector Card:        y: 196..775  (Realm Badge, Season 1-20 < >, Episode 1-20 < >,
//                                        â˜… â˜… â˜… status, Stadium & Rival Keeper, 3 Objectives)
//  - Emerald CTA Pill:     y: 794..854  (280x60px `KICK OFF EPISODE` or muted Slate `LOCKED â€¢ CLEAR PREV`)
//  - Quick-Jump Hint:      y: 858..882  (clickable `NEXT UNLOCKED: SxxEyy â†’` when viewing locked episode)
//  - Sleek BACK Pill:      y: 888..932  (180x44px Deep Navy + 2px Gold border)

export interface CareerSelectOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  profile: ProfileSave;
  selectedSeason: number;
  selectedEpisode: number;
  onSelectSeasonEpisode: (season: number, episode: number) => void;
  onKickOffEpisode: (season: number, episode: number) => void;
  onBack: () => void;
  primaryCtaRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

const CareerStarSvg: React.FC<{earned: boolean; size?: number}> = ({
  earned,
  size = 28,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0">
    <path
      d="M12 2.4L14.95 8.38L21.55 9.34L16.77 14L17.9 20.56L12 17.46L6.1 20.56L7.23 14L2.45 9.34L9.05 8.38L12 2.4Z"
      fill={earned ? '#fbbf24' : '#1e293b'}
      stroke={earned ? '#0f172a' : '#475569'}
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {earned && (
      <path
        d="M12 5.4L13.7 9.1L17.6 9.65L14.75 12.4L15.42 16.3L12 14.5"
        fill="#fef08a"
        opacity="0.55"
      />
    )}
  </svg>
);

export const CareerSelectOverlay: React.FC<CareerSelectOverlayProps> = ({
  canvasRef,
  profile,
  selectedSeason,
  selectedEpisode,
  onSelectSeasonEpisode,
  onKickOffEpisode,
  onBack,
  primaryCtaRef,
  keyboardActive = true,
}) => {
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const {stageSize, isShortLandscape} = useStageMetrics(canvasRef, stageBoxRef);

  type PressKind =
    | 'seasonPrev'
    | 'seasonNext'
    | 'epPrev'
    | 'epNext'
    | 'cta'
    | 'jump'
    | 'back'
    | null;
  const [pressedControl, setPressedControl] = useState<PressKind>(null);
  const [lockedShakeCount, setLockedShakeCount] = useState(0);

  const lastStepFireMsRef = useRef(0);
  const lastActionFireMsRef = useRef(0);

  const ep = generateCareerEpisode(selectedSeason, selectedEpisode);
  const highestUnlocked = Math.max(
    1,
    Math.min(400, profile.currentCareerEpisode || 1),
  );
  const highestSe = globalIndexToSeasonEpisode(highestUnlocked);
  const highestId = formatCareerEpisodeId(highestSe.season, highestSe.episode);
  const isLocked = ep.globalIndex > highestUnlocked;
  const earnedStars = Math.min(3, Math.max(0, profile.careerStars[ep.id] ?? 0));
  const totalCareerStars = computeCareerModeStars(profile);
  const seasonEarnedStars = getSeasonProgressStars(
    profile.careerStars,
    ep.season,
  );

  // Switch Season: jump smoothly to that season's highest unlocked episode (or Episode 1 if locked/unstarted)
  const stepSeasonOnce = useCallback(
    (delta: number) => {
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 90) return;
      lastStepFireMsRef.current = now;
      soundEngine.playCarouselTap();
      const nextSeason =
        ((ep.season - 1 + delta + TOTAL_CAREER_SEASONS) %
          TOTAL_CAREER_SEASONS) +
        1;
      let targetEp = 1;
      if (nextSeason < highestSe.season) {
        targetEp = EPISODES_PER_SEASON;
      } else if (nextSeason === highestSe.season) {
        targetEp = highestSe.episode;
      } else {
        targetEp = 1;
      }
      onSelectSeasonEpisode(nextSeason, targetEp);
    },
    [ep.season, highestSe.episode, highestSe.season, onSelectSeasonEpisode],
  );

  const stepEpisodeOnce = useCallback(
    (delta: number) => {
      const now = performance.now();
      if (now - lastStepFireMsRef.current < 80) return;
      lastStepFireMsRef.current = now;
      soundEngine.playCarouselTap();
      let nextEp = ep.episode + delta;
      let nextSeason = ep.season;
      if (nextEp > EPISODES_PER_SEASON) {
        nextEp = 1;
        nextSeason = (ep.season % TOTAL_CAREER_SEASONS) + 1;
      } else if (nextEp < 1) {
        nextEp = EPISODES_PER_SEASON;
        nextSeason =
          ep.season <= 1 ? TOTAL_CAREER_SEASONS : ep.season - 1;
      }
      onSelectSeasonEpisode(nextSeason, nextEp);
    },
    [ep.episode, ep.season, onSelectSeasonEpisode],
  );

  const jumpToHighestUnlockedOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 160) return;
    lastActionFireMsRef.current = now;
    soundEngine.playCarouselTap();
    onSelectSeasonEpisode(highestSe.season, highestSe.episode);
  }, [highestSe.episode, highestSe.season, onSelectSeasonEpisode]);

  const fireKickOffOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 200) return;
    lastActionFireMsRef.current = now;
    if (isLocked) {
      soundEngine.playInsufficientGoldBuzz();
      setLockedShakeCount((c) => c + 1);
      return;
    }
    soundEngine.playPrimaryCtaChime();
    onKickOffEpisode(ep.season, ep.episode);
  }, [ep.episode, ep.season, isLocked, onKickOffEpisode]);

  const fireBackOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionFireMsRef.current < 200) return;
    lastActionFireMsRef.current = now;
    onBack();
  }, [onBack]);

  // Keyboard navigation: Left/Right = Episode, Up/Down = Season, Enter/Space = Kick Off
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepEpisodeOnce(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepEpisodeOnce(1);
      } else if (e.key === 'ArrowUp' || e.code === 'ArrowUp') {
        e.preventDefault();
        stepSeasonOnce(-1);
      } else if (e.key === 'ArrowDown' || e.code === 'ArrowDown') {
        e.preventDefault();
        stepSeasonOnce(1);
      } else if (
        e.key === 'Enter' ||
        e.code === 'Enter' ||
        e.key === ' ' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
        fireKickOffOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fireKickOffOnce, keyboardActive, stepEpisodeOnce, stepSeasonOnce]);

  // Direct per-button press feedback helpers (100% exact 1:1 DOM hitboxes inside the scaled 540x960 stage!)
  const bindPress = (kind: PressKind) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      setPressedControl(kind);
    },
    onPointerUp: () => setPressedControl(null),
    onPointerCancel: () => setPressedControl(null),
    onPointerLeave: () => setPressedControl(null),
  });

  // Short-landscape mobile fallback (800x360 / 844x390) â€” compact scrollable layout, >= 48px touch targets
  if (isShortLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Career Seasons Selector"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[43] flex items-center justify-center p-2 bg-[#090d16]/55 pointer-events-auto select-none">
        <div
          className={`w-[min(95vw,480px)] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-2.5 flex flex-col items-center gap-1.5 shadow-[0_6px_0_#020617]`}
          style={UNIFIED_CARD_STYLE}>
          <div className="w-full flex items-center justify-between gap-2">
            <div
              className={`${UNIFIED_CRIMSON_BANNER_CLASS} rounded-xl px-3 py-1 text-[18px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              CAREER SEASONS
            </div>
            <div
              className={`${UNIFIED_PILL_CLASS} rounded-full px-3 py-1 text-[14px] font-extrabold text-[#fbbf24] uppercase tabular-nums`}
              style={crispTextStyle({
                ...UNIFIED_PILL_STYLE,
                fontFamily: UI_SANS_FONT,
              })}>
              &#9733; {totalCareerStars} / {MAX_CAREER_STARS.toLocaleString()}
            </div>
          </div>

          {/* Compact Season Row */}
          <div className="w-full flex items-center justify-between gap-1.5">
            <button
              type="button"
              aria-label="Previous season"
              onClick={() => stepSeasonOnce(-1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1 min-w-0 rounded-xl bg-[#1e293b] border border-[#fbbf24]/70 px-2.5 py-1 text-center">
              <FittedSingleLineText
                text={sanitizeStoryText(
                  `SEASON ${ep.season} / ${TOTAL_CAREER_SEASONS} â€¢ ${
                    ep.storyMeta ? ep.storyMeta.seasonPlotTitle : ep.realmBadge
                  }`,
                )}
                align="center"
                minFontSize={13}
                className="text-[16px] leading-tight font-extrabold text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </div>
            <button
              type="button"
              aria-label="Next season"
              onClick={() => stepSeasonOnce(1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Compact Episode Row */}
          <div className="w-full flex items-center justify-between gap-1.5">
            <button
              type="button"
              aria-label="Previous episode"
              onClick={() => stepEpisodeOnce(-1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1 min-w-0 rounded-xl bg-[#1e293b] border border-[#fbbf24]/70 px-2.5 py-1 text-center">
              <FittedSingleLineText
                text={sanitizeStoryText(`${ep.id} â€¢ ${ep.episodeTitle}`)}
                align="center"
                minFontSize={13}
                className="text-[16px] leading-tight font-extrabold text-[#fbbf24] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
              <FittedSingleLineText
                text={sanitizeStoryText(
                  `${ep.stadiumDisplayName} â€¢ ${ep.bossLabel}`,
                )}
                align="center"
                minFontSize={12}
                className="text-[13px] font-bold text-[#f8fafc] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}
              />
            </div>
            <button
              type="button"
              aria-label="Next episode"
              onClick={() => stepEpisodeOnce(1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="w-full grid grid-cols-2 gap-2 pt-0.5">
            <button
              ref={primaryCtaRef}
              type="button"
              onClick={isLocked ? jumpToHighestUnlockedOnce : fireKickOffOnce}
              className={`min-h-[48px] rounded-full border-2 text-[16px] font-extrabold tracking-wide uppercase flex items-center justify-center cursor-pointer ${
                isLocked
                  ? 'bg-[#334155] text-[#f8fafc] border-[#0f172a]'
                  : PRIMARY_EMERALD_CTA_CLASS
              }`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {isLocked ? `JUMP TO ${highestId}` : 'KICK OFF EPISODE'}
            </button>
            <button
              type="button"
              onClick={fireBackOnce}
              className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#ffffff] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase flex items-center justify-center cursor-pointer`}
              style={crispTextStyle({
                ...UNIFIED_PILL_STYLE,
                fontFamily: UI_SANS_FONT,
              })}>
              BACK
            </button>
          </div>
        </div>
      </div>
    );
  }

  const scaleX = stageSize.w / 540;
  const scaleY = stageSize.h / 960;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Career Seasons Selector"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[43] flex items-center justify-center pointer-events-none select-none">
      <style>{`
        @keyframes careerCtaShake {
          0%, 100% { transform: translateX(0px); }
          20% { transform: translateX(-7px); }
          40% { transform: translateX(7px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
      <div
        ref={stageBoxRef}
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
        }}>
        {/* Exact 540x960 Logical Coordinate Surface */}
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: '540px',
            height: '960px',
            transform: `scale(${scaleX}, ${scaleY})`,
          }}>
          {/* Light gradient scrim letting the live Session 2 Architectural Stadium shine cleanly behind y: 76..265! */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(9,13,22,0.12) 0%, rgba(9,13,22,0.22) 24%, rgba(9,13,22,0.52) 100%)',
            }}
          />

          {/* TOP 76px YOUTUBE SAFE ZONE (y: 0..76): 100% Clear */}

          {/* UNIFIED CRIMSON HEADER CREST AT y: 86 (`CAREER SEASONS`; 28px+ Impact banner) */}
          <div
            className={`absolute pointer-events-none ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl flex items-center justify-center overflow-hidden`}
            style={{
              left: '80px',
              top: '86px',
              width: '380px',
              height: '50px',
            }}>
            <div className="absolute inset-x-5 top-1 h-1 rounded-full bg-white/25 pointer-events-none" />
            <h2
              className="text-[28px] leading-none font-normal tracking-[0.05em] text-[#ffffff] uppercase"
              style={bannerTextStyle()}>
              CAREER SEASONS
            </h2>
          </div>

          {/* COMPACT TOTAL CAREER STARS BADGE DIRECTLY UNDERNEATH (y: 144..182) */}
          <div
            className="absolute inset-x-0 flex items-center justify-center gap-2 pointer-events-none"
            style={{top: '144px', height: '38px'}}>
            <div
              className={`inline-flex items-center justify-center gap-2 ${UNIFIED_PILL_CLASS} rounded-full px-5 h-[36px] shadow-[0_3px_0_#020617]`}
              style={UNIFIED_PILL_STYLE}>
              <CareerStarSvg earned size={17} />
              <span
                className="text-[16px] leading-none font-extrabold tracking-[0.03em] text-[#fbbf24] tabular-nums"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                {totalCareerStars.toLocaleString()} /{' '}
                {MAX_CAREER_STARS.toLocaleString()}
              </span>
            </div>
            <div
              className={`inline-flex items-center justify-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3.5 h-[36px] shadow-[0_3px_0_#020617]`}
              style={UNIFIED_PILL_STYLE}>
              <span
                className="text-[14px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}>
                NEXT:
              </span>
              <span
                className="text-[15px] leading-none font-extrabold tracking-[0.03em] text-[#10b981] tabular-nums"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                {highestId}
              </span>
            </div>
          </div>

          {/* ================================================================ */}
          {/* UNIFIED DEEP ALPINE NAVY + 2px WARM GOLD SELECTOR CARD (y: 196..775) */}
          {/* ================================================================ */}
          <div
            className={`absolute ${UNIFIED_CARD_CLASS} rounded-2xl px-4 py-3 shadow-[0_6px_0_#020617] flex flex-col justify-between`}
            style={{
              ...UNIFIED_CARD_STYLE,
              left: '24px',
              top: '196px',
              width: '492px',
              height: '579px',
            }}>
            {/* 1. REALM BADGE PILL */}
            <div className="w-full flex items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-2 rounded-full bg-[#1e293b] border-2 border-[#fbbf24] px-3.5 py-1 shadow-[0_2px_0_#020617]"
                style={{borderColor: ep.realmAccent}}>
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#090d16]"
                  style={{backgroundColor: ep.realmAccent}}
                />
                <span
                  className="text-[14px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                  {ep.realmBadge}
                </span>
              </div>

              <div className="inline-flex items-center gap-1 rounded-full bg-[#1e293b] border border-[#fbbf24]/70 px-3 py-1">
                <span
                  className="text-[13px] leading-none font-extrabold tracking-wide text-[#fbbf24] tabular-nums uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  S{String(ep.season).padStart(2, '0')} &bull; &#9733;{' '}
                  {seasonEarnedStars}/60
                </span>
              </div>
            </div>

            {/* 2. SEASON SELECTOR ROW (`<` | SEASON 1 / 20 | `>`) */}
            <div className="w-full flex items-center justify-between gap-2.5">
              <button
                type="button"
                aria-label="Previous season"
                {...bindPress('seasonPrev')}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  stepSeasonOnce(-1);
                }}
                className={`shrink-0 w-[52px] h-[54px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
                style={{
                  ...UNIFIED_PILL_STYLE,
                  transform:
                    pressedControl === 'seasonPrev'
                      ? 'translateY(2px) scale(0.96)'
                      : 'translateY(0px)',
                  boxShadow:
                    pressedControl === 'seasonPrev'
                      ? '0 1px 0 #090d16'
                      : '0 3px 0 #090d16',
                }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <div className="flex-1 min-w-0 h-[56px] rounded-2xl bg-[#1e293b] border-2 border-[#fbbf24]/80 px-3 flex flex-col items-center justify-center text-center shadow-[inset_0_2px_0_rgba(255,255,255,0.06)]">
                <div
                  className="text-[19px] leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                  SEASON{' '}
                  <span className="text-[#fbbf24]">{ep.season}</span> /{' '}
                  {TOTAL_CAREER_SEASONS}
                </div>
                <FittedSingleLineText
                  text={sanitizeStoryText(
                    ep.storyMeta ? ep.storyMeta.seasonPlotTitle : ep.realmName,
                  )}
                  align="center"
                  minFontSize={12}
                  wrapClassName="mt-1"
                  className="text-[13.5px] leading-tight font-bold tracking-[0.03em] text-[#fbbf24] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}
                />
              </div>

              <button
                type="button"
                aria-label="Next season"
                {...bindPress('seasonNext')}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  stepSeasonOnce(1);
                }}
                className={`shrink-0 w-[52px] h-[54px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
                style={{
                  ...UNIFIED_PILL_STYLE,
                  transform:
                    pressedControl === 'seasonNext'
                      ? 'translateY(2px) scale(0.96)'
                      : 'translateY(0px)',
                  boxShadow:
                    pressedControl === 'seasonNext'
                      ? '0 1px 0 #090d16'
                      : '0 3px 0 #090d16',
                }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* 3. EPISODE SELECTOR ROW (`<` | S01E01 â€¢ EPISODE 1/20 + Title + Status | `>`) */}
            <div className="w-full flex items-center justify-between gap-2.5">
              <button
                type="button"
                aria-label="Previous episode"
                {...bindPress('epPrev')}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  stepEpisodeOnce(-1);
                }}
                className={`shrink-0 w-[52px] h-[68px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
                style={{
                  ...UNIFIED_PILL_STYLE,
                  transform:
                    pressedControl === 'epPrev'
                      ? 'translateY(2px) scale(0.96)'
                      : 'translateY(0px)',
                  boxShadow:
                    pressedControl === 'epPrev'
                      ? '0 1px 0 #090d16'
                      : '0 3px 0 #090d16',
                }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <div className="flex-1 min-w-0 h-[68px] rounded-2xl bg-[#1e293b] border-2 border-[#fbbf24] px-3 py-1.5 flex flex-col items-center justify-center text-center shadow-[0_3px_0_#090d16]">
                <div className="w-full flex items-center justify-center gap-1.5 overflow-hidden">
                  <div className="min-w-0 flex-1">
                    <FittedSingleLineText
                      text={sanitizeStoryText(
                        ep.storyMeta
                          ? `${ep.id} â€¢ ${ep.storyMeta.actTag}`
                          : `${ep.id} â€¢ EPISODE ${ep.episode}/${EPISODES_PER_SEASON}`,
                      )}
                      align="center"
                      minFontSize={12.5}
                      className="text-[14.5px] leading-none font-extrabold tracking-[0.03em] text-[#fbbf24] tabular-nums uppercase"
                      style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                    />
                  </div>
                  {isLocked ? (
                    <span
                      className="shrink-0 px-2 py-0.5 rounded-full bg-[#ef4444] border border-[#0f172a] text-[12px] leading-none font-extrabold text-[#ffffff] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      LOCKED
                    </span>
                  ) : ep.isSeasonFinale ? (
                    <span
                      className="shrink-0 px-2 py-0.5 rounded-full bg-[#fbbf24] border border-[#0f172a] text-[12px] leading-none font-extrabold text-[#0f172a] uppercase"
                      style={{fontFamily: UI_SANS_FONT}}>
                      FINALE
                    </span>
                  ) : ep.isMidBoss ? (
                    <span
                      className="shrink-0 px-2 py-0.5 rounded-full bg-[#ef4444] border border-[#0f172a] text-[12px] leading-none font-extrabold text-[#ffffff] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      BOSS
                    </span>
                  ) : null}
                </div>
                <FittedSingleLineText
                  text={sanitizeStoryText(ep.episodeTitle)}
                  align="center"
                  minFontSize={14}
                  wrapClassName="mt-1"
                  className="text-[18px] leading-tight font-extrabold tracking-[0.02em] text-[#ffffff] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </div>

              <button
                type="button"
                aria-label="Next episode"
                {...bindPress('epNext')}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  stepEpisodeOnce(1);
                }}
                className={`shrink-0 w-[52px] h-[68px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] flex items-center justify-center transition-transform duration-75 cursor-pointer touch-none`}
                style={{
                  ...UNIFIED_PILL_STYLE,
                  transform:
                    pressedControl === 'epNext'
                      ? 'translateY(2px) scale(0.96)'
                      : 'translateY(0px)',
                  boxShadow:
                    pressedControl === 'epNext'
                      ? '0 1px 0 #090d16'
                      : '0 3px 0 #090d16',
                }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* 4. EPISODE â˜… â˜… â˜… STATUS ROW */}
            <div className="w-full rounded-xl bg-[#0b1220] border border-[#fbbf24]/55 px-3.5 py-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((idx) => (
                  <CareerStarSvg
                    key={idx}
                    earned={!isLocked && idx <= earnedStars}
                    size={26}
                  />
                ))}
              </div>
              <div className="flex-1 min-w-0 flex items-center justify-end gap-2">
                <FittedSingleLineText
                  text={sanitizeStoryText(
                    isLocked
                      ? `CLEAR ${highestId} FIRST`
                      : earnedStars === 3
                        ? `MASTERED â˜… â€¢ +${formatGoldNumber(ep.clearGoldReward)} GOLD`
                        : earnedStars > 0
                          ? `${earnedStars}/3 STARS â€¢ +${formatGoldNumber(ep.clearGoldReward)} GOLD`
                          : `+${formatGoldNumber(ep.clearGoldReward)} + ${formatGoldNumber(ep.firstClearChestGold)} CHEST`,
                  )}
                  align="right"
                  minFontSize={13}
                  className={`text-[14px] leading-none font-extrabold tracking-[0.02em] uppercase ${
                    isLocked
                      ? 'text-[#f8fafc]/80'
                      : earnedStars === 3
                        ? 'text-[#fbbf24]'
                        : earnedStars > 0
                          ? 'text-[#10b981]'
                          : 'text-[#fbbf24]'
                  }`}
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </div>
            </div>

            {/* 5. STADIUM PREVIEW NAME & RIVAL KEEPER PILL */}
            <div className="w-full rounded-xl bg-[#1e293b] border-2 border-[#fbbf24]/75 px-3.5 py-2 flex flex-col gap-1.5 shadow-[0_2px_0_#020617]">
              <div className="w-full flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <FittedSingleLineText
                    text={sanitizeStoryText(`STADIUM: ${ep.stadiumDisplayName}`)}
                    align="left"
                    minFontSize={13}
                    className="text-[14px] leading-none font-extrabold tracking-[0.02em] text-[#38bdf8] uppercase"
                    style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1 shrink-0 max-w-[235px]">
                  {ep.storyMeta?.toyDrive2xGold && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#fbbf24] text-[12px] leading-none font-extrabold text-[#fbbf24] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      2X GOLD
                    </span>
                  )}
                  {ep.storyMeta?.ferryTimerSec && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#fbbf24] text-[12px] leading-none font-extrabold text-[#fbbf24] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      FERRY {ep.storyMeta.ferryTimerSec}S
                    </span>
                  )}
                  {ep.storyMeta?.noAimPreview && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#fbbf24] text-[12px] leading-none font-extrabold text-[#fbbf24] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      NO AIM
                    </span>
                  )}
                  {ep.storyMeta?.blackoutGlow && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#38bdf8] text-[12px] leading-none font-extrabold text-[#38bdf8] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      BLACKOUT
                    </span>
                  )}
                  {ep.storyMeta?.wingmanStranded && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#fbbf24] text-[12px] leading-none font-extrabold text-[#fbbf24] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      SOLO
                    </span>
                  )}
                  {ep.storyMeta?.clockGearMode && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#fbbf24] text-[12px] leading-none font-extrabold text-[#fbbf24] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      CLOCK
                    </span>
                  )}
                  {ep.storyMeta?.objectiveType === 'comeback_zero_miss' && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#ef4444] text-[12px] leading-none font-extrabold text-[#ef4444] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      0 TO 2
                    </span>
                  )}
                  {ep.storyMeta?.sagaFinaleRewards && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#ef4444] border border-[#fbbf24] text-[12px] leading-none font-extrabold text-[#fef08a] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      FINALE
                    </span>
                  )}
                  {ep.storyMeta?.startingLivesOverride &&
                    ep.storyMeta.startingLivesOverride < 3 && (
                      <span
                        className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#ef4444] text-[12px] leading-none font-extrabold text-[#ef4444] uppercase"
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        SUDDEN DEATH
                      </span>
                    )}
                  {ep.forceWind && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#38bdf8] text-[12px] leading-none font-extrabold text-[#38bdf8] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      {ep.storyMeta?.swirlingWind ? 'SWIRL' : `WIND ${ep.windStrength}`}
                    </span>
                  )}
                  {ep.wingmanEnabled && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#10b981] text-[12px] leading-none font-extrabold text-[#10b981] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      1 2 PASS
                    </span>
                  )}
                  {ep.movingRingEnabled && (
                    <span
                      className="px-2 py-0.5 rounded-full bg-[#0f172a] border border-[#fbbf24] text-[12px] leading-none font-extrabold text-[#fbbf24] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      2X RING
                    </span>
                  )}
                </div>
              </div>
              <FittedSingleLineText
                text={sanitizeStoryText(ep.bossLabel)}
                align="left"
                minFontSize={13.5}
                className="text-[15px] leading-none font-extrabold tracking-[0.02em] text-[#fbbf24] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </div>

            {/* 6. 3 STAR OBJECTIVES LIST (14px bold #f8fafc on opaque #0f172a) */}
            <div className="w-full flex flex-col gap-1.5">
              <div className="w-full flex items-center justify-between">
                <span
                  className="text-[14px] leading-none font-extrabold tracking-[0.04em] text-[#fbbf24] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                  3 STAR OBJECTIVES
                </span>
                <span
                  className="text-[12.5px] leading-none font-bold tracking-wide text-[#f8fafc]/85 uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  3 STAR CRATE: +100 GOLD
                </span>
              </div>
              {ep.starObjectives.map((objText, idx) => (
                <div
                  key={`${ep.id}-obj-${idx}`}
                  className="w-full rounded-xl bg-[#0f172a] border border-[#fbbf24]/55 px-3 py-1.5 flex items-center gap-2.5">
                  <CareerStarSvg
                    earned={!isLocked && idx < earnedStars}
                    size={16}
                  />
                  {idx === 0 ? (
                    <span
                      className="flex-1 min-w-0 text-[14px] leading-[1.2] font-bold tracking-[0.01em] text-[#f8fafc] uppercase text-left"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      {sanitizeStoryText(objText)}
                    </span>
                  ) : (
                    <div className="flex-1 min-w-0">
                      <FittedSingleLineText
                        text={sanitizeStoryText(objText)}
                        align="left"
                        minFontSize={13}
                        className="text-[14px] leading-tight font-bold tracking-[0.01em] text-[#f8fafc] uppercase"
                        style={UNIFIED_CRISP_TEXT_STYLE}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ================================================================ */}
          {/* PRIMARY EMERALD GREEN CTA BUTTON (280x60px @ x: 130..410, y: 794) */}
          {/* ================================================================ */}
          <div
            key={`career-cta-shake-${lockedShakeCount}`}
            className="absolute"
            style={{
              left: '130px',
              top: '794px',
              width: '280px',
              height: '60px',
              animation:
                lockedShakeCount > 0
                  ? 'careerCtaShake 0.34s ease-in-out'
                  : undefined,
            }}>
            <button
              ref={primaryCtaRef}
              type="button"
              autoFocus
              {...bindPress('cta')}
              onClick={(e) => {
                e.stopPropagation();
                fireKickOffOnce();
              }}
              className={`w-full h-full rounded-full border-2 px-4 flex items-center justify-center gap-2 transition-transform duration-75 cursor-pointer touch-none ${
                isLocked
                  ? 'bg-[#334155] hover:bg-[#475569] text-[#f8fafc] border-[#0f172a]'
                  : 'bg-[#10b981] hover:bg-[#34d399] text-[#ffffff] border-[#0f172a]'
              }`}
              style={{
                fontFamily: UI_SANS_FONT,
                transform:
                  pressedControl === 'cta'
                    ? 'translateY(3px) scale(0.975)'
                    : 'translateY(0px)',
                boxShadow: getCtaBoxShadow(
                  isLocked ? 'slate' : 'emerald',
                  pressedControl === 'cta',
                ),
                ...UNIFIED_CRISP_TEXT_STYLE,
              }}>
              <FittedSingleLineText
                text={isLocked ? 'LOCKED â€¢ CLEAR PREV' : 'KICK OFF EPISODE'}
                align="center"
                minFontSize={15}
                className="text-[19px] leading-none font-extrabold tracking-[0.04em] uppercase"
                style={{
                  fontFamily: UI_SANS_FONT,
                  ...UNIFIED_CRISP_TEXT_STYLE,
                }}
              />
            </button>
          </div>

          {/* QUICK-JUMP HINT WHEN VIEWING A LOCKED EPISODE (y: 858..884) */}
          {isLocked && (
            <button
              type="button"
              {...bindPress('jump')}
              onClick={(e) => {
                e.stopPropagation();
                jumpToHighestUnlockedOnce();
              }}
              className="absolute rounded-full bg-[rgba(15,23,42,0.96)] hover:bg-[#1e293b] border border-[#fbbf24] flex items-center justify-center gap-1.5 text-[13px] leading-none font-extrabold tracking-[0.04em] text-[#fbbf24] uppercase cursor-pointer touch-none"
              style={{
                left: '140px',
                top: '858px',
                width: '260px',
                height: '25px',
                fontFamily: UI_SANS_FONT,
                transform:
                  pressedControl === 'jump' ? 'translateY(1px)' : undefined,
                ...UNIFIED_CRISP_TEXT_STYLE,
              }}>
              <span>JUMP TO UNLOCKED: {highestId} &rarr;</span>
            </button>
          )}

          {/* SLEEK BACK PILL (180x44px @ x: 180..360, y: 888..932) */}
          <button
            type="button"
            {...bindPress('back')}
            onClick={(e) => {
              e.stopPropagation();
              fireBackOnce();
            }}
            className={`absolute rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#ffffff] flex items-center justify-center gap-1.5 text-[18px] leading-none font-extrabold tracking-[0.04em] uppercase transition-transform duration-75 cursor-pointer touch-none`}
            style={crispTextStyle({
              ...UNIFIED_PILL_STYLE,
              left: '180px',
              top: '888px',
              width: '180px',
              height: '44px',
              fontFamily: UI_SANS_FONT,
              transform:
                pressedControl === 'back'
                  ? 'translateY(2px) scale(0.97)'
                  : 'translateY(0px)',
              boxShadow:
                pressedControl === 'back'
                  ? '0 1px 0 #090d16'
                  : '0 3px 0 #090d16',
            })}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true">
              <path
                d="M15.5 5L8.5 12L15.5 19"
                stroke="#fbbf24"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>BACK</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SESSION 7B: INTERACTIVE `MUSIC BOX` JUKEBOX OVERLAY (`STATE_MUSIC_BOX`)
// ============================================================================
// Strict 540x960 Portrait Layout Contract:
//  - Top 76px Safe Zone:         y: 0..76     (100% clear)
//  - Crimson Header Crest:       y: 86..144   (`MUSIC BOX`)
//  - Unified Deep Navy Panel:    x: 24, y: 164, w: 492, h: 696 (`y: 164..860`)
//     1. Equalizer & Now Playing:  y: 186..254 (8-bar golden beat-synced equalizer + TRACK XX OF 10)
//     2. 10-Track < / > Selector:  y: 266..404 (52x52 arrows, song title, B2 desc, 10 golden dots)
//     3. MUSIC & SFX Toggles:      y: 424..482 (height 54px >= 48px, Emerald ON / Slate+Gold OFF)
//     4. MUSIC VOLUME Slider:      y: 512..592 (track x: 56..484, 48px touch zone, r:16px handle)
//     5. SFX VOLUME Slider:        y: 618..698 (track x: 56..484, 48px touch zone, r:16px handle)
//     6. Auto Tracks & Test Chime: y: 726..774 (compact 48px utility pills + saved status caption)
//  - Unified Bottom DONE Button: y: 882..936  (220x54px Emerald CTA returning to Title / Pause)

export interface MusicBoxOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  activeTrackInfo: ActiveTrackInfo;
  audioMix: AudioMixSettings;
  onSelectTrackIndex: (index: number) => void;
  onStepTrack: (delta: 1 | -1) => void;
  onToggleAutoTracks: () => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onChangeMusicVolume: (vol: number, commit: boolean) => void;
  onChangeSfxVolume: (vol: number, commit: boolean) => void;
  onTestSfxChime: () => void;
  onPreviewStadiumRoar: () => void;
  onPreviewFrostChime: () => void;
  onDone: () => void;
  doneBtnRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

/**
 * Session 15B: Crisp DPR-scaled Canvas Status Badge rendered via
 * `drawUnifiedPill()` -> `drawFittedText()` at `14px` bold `UI_SANS_FONT`
 * showing `SOUND FOLEY: STUDIO` with zero truncation or special characters.
 */
const SoundFoleyStudioBadge: React.FC<{
  active: boolean;
  width?: number;
  height?: number;
}> = ({active, width = 224, height = 30}) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const drawBadge = () => {
      const canvas = ref.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.floor(width * dpr);
      const th = Math.floor(height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawUnifiedPill(ctx, width * 0.5, height * 0.5 - 1, width - 4, height - 4, {
        variant: 'navy',
        borderColor: active ? UNIFIED_UI.emerald : '#64748b',
        borderWidth: 2,
        shadowOffsetY: 2,
        label: sanitizeStoryText(
          active ? 'SOUND FOLEY: STUDIO' : 'SOUND FOLEY: MUTED',
        ),
        textColor: active ? UNIFIED_UI.gold : '#cbd5e1',
        fontSize: 14,
        minFontSize: 14,
        font: `800 14px ${UI_SANS_FONT}`,
      });
    };
    drawBadge();
    const fonts = (document as Document & {fonts?: {ready?: Promise<unknown>}})
      .fonts;
    let cancelled = false;
    fonts?.ready?.then(() => {
      if (!cancelled) drawBadge();
    });
    return () => {
      cancelled = true;
    };
  }, [active, width, height]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      aria-label={sanitizeStoryText(
        active ? 'SOUND FOLEY: STUDIO' : 'SOUND FOLEY: MUTED',
      )}
      style={{width: `${width}px`, height: `${height}px`}}
      className="block shrink-0 pointer-events-none"
    />
  );
};

const VolumeDragSlider: React.FC<{
  label: string;
  value: number; // 0..1
  enabled: boolean;
  compact?: boolean;
  onChange: (val: number, commit: boolean) => void;
}> = ({label, value, enabled, compact = false, onChange}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const lastValRef = useRef(value);
  lastValRef.current = value;

  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const readoutText = sanitizeStoryText(`${label} ${pct}%`);

  const computeFraction = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return lastValRef.current;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return lastValRef.current;
    const raw = (clientX - rect.left) / rect.width;
    const clamped = Math.max(0, Math.min(1, raw));
    return Math.round(clamped * 100) / 100;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointerIdRef.current = e.pointerId;
    if (e.currentTarget.isConnected) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic pointer capture issues
      }
    }
    const next = computeFraction(e.clientX);
    lastValRef.current = next;
    onChange(next, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    const next = computeFraction(e.clientX);
    if (Math.abs(next - lastValRef.current) >= 0.005) {
      lastValRef.current = next;
      onChange(next, false);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    pointerIdRef.current = null;
    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }
    const finalVal =
      e.type === 'pointercancel' ? lastValRef.current : computeFraction(e.clientX);
    lastValRef.current = finalVal;
    onChange(finalVal, true);
  };

  return (
    <div className="w-full flex flex-col gap-1 select-none">
      <div className="w-full flex items-center justify-between px-0.5">
        <span
          className={`${
            compact ? 'text-[14px]' : 'text-[15px]'
          } leading-none font-extrabold tracking-[0.03em] text-[#ffffff] uppercase`}
          style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
          {readoutText}
        </span>
        <span
          className={`text-[13px] leading-none font-extrabold tracking-[0.04em] uppercase ${
            enabled ? 'text-[#fbbf24]' : 'text-slate-400'
          }`}
          style={UNIFIED_CRISP_TEXT_STYLE}>
          {enabled ? sanitizeStoryText('ACTIVE') : sanitizeStoryText('MUTED')}
        </span>
      </div>

      {/* Wide 48px Vertical Touch Hit Zone (exact 1:1 pointer drag & tap-to-jump) */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            e.stopPropagation();
            const next = Math.max(0, Math.round((value - 0.05) * 100) / 100);
            onChange(next, true);
          } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            e.stopPropagation();
            const next = Math.min(1, Math.round((value + 0.05) * 100) / 100);
            onChange(next, true);
          }
        }}
        className="relative w-full h-[48px] min-h-[48px] flex items-center cursor-pointer touch-none select-none"
        style={{WebkitTouchCallout: 'none'}}>
        {/* Dark Navy Recessed Groove */}
        <div className="relative w-full h-[14px] rounded-full bg-[#0b1220] border-2 border-[#090d16] shadow-[inset_0_2px_4px_rgba(0,0,0,0.75)] overflow-hidden">
          {/* Gleaming Warm Gold Active Fill Bar */}
          <div
            className="h-full rounded-full transition-[background-color] duration-100"
            style={{
              width: `${pct}%`,
              background: enabled
                ? 'linear-gradient(180deg, #fef08a 0%, #fbbf24 52%, #f59e0b 100%)'
                : 'linear-gradient(180deg, #64748b 0%, #475569 100%)',
            }}
          />
        </div>

        {/* Large Cel-Shaded Circular Gold + White Draggable Thumb Handle (r: 16px -> 32x32px) */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[32px] h-[32px] rounded-full border-[3px] border-[#0f172a] shadow-[0_3px_0_#090d16] flex items-center justify-center pointer-events-none"
          style={{
            left: `${pct}%`,
            background: enabled
              ? 'radial-gradient(circle at 35% 30%, #ffffff 0%, #fef08a 38%, #fbbf24 100%)'
              : 'radial-gradient(circle at 35% 30%, #e2e8f0 0%, #94a3b8 55%, #64748b 100%)',
          }}>
          <div className="w-[10px] h-[10px] rounded-full bg-[#ffffff] border-2 border-[#0f172a]" />
        </div>
      </div>
    </div>
  );
};

export const MusicBoxOverlay: React.FC<MusicBoxOverlayProps> = ({
  canvasRef,
  activeTrackInfo,
  audioMix,
  onSelectTrackIndex,
  onStepTrack,
  onToggleAutoTracks,
  onToggleMusic,
  onToggleSfx,
  onChangeMusicVolume,
  onChangeSfxVolume,
  onTestSfxChime,
  onPreviewStadiumRoar,
  onPreviewFrostChime,
  onDone,
  doneBtnRef,
  keyboardActive = true,
}) => {
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const eqBarRefs = useRef<Array<HTMLDivElement | null>>([]);
  const {stageSize, isShortLandscape} = useStageMetrics(canvasRef, stageBoxRef);

  const musicActiveVisual =
    audioMix.musicEnabled && audioMix.musicVolume > 0.005 && !audioMix.hostMuted;
  const sfxFoleyActive =
    audioMix.sfxEnabled && audioMix.sfxVolume > 0.005 && !audioMix.hostMuted;

  // 60 FPS live 8-bar golden beat-synced equalizer (zero React re-renders!)
  const musicActiveRef = useRef(musicActiveVisual);
  musicActiveRef.current = musicActiveVisual;
  const musicVolRef = useRef(audioMix.musicVolume);
  musicVolRef.current = audioMix.musicVolume;

  useEffect(() => {
    let raf = 0;
    const barWeights = [0.68, 0.94, 0.78, 1.0, 0.88, 0.96, 0.74, 0.62];
    const barPhaseOffsets = [0.0, 0.14, 0.31, 0.48, 0.62, 0.77, 0.89, 0.23];

    const animateEqualizer = () => {
      const active = musicActiveRef.current;
      const volScale = 0.25 + 0.75 * Math.max(0, Math.min(1, musicVolRef.current));
      const beat = soundEngine.getCurrentBeatPhase();
      const beatPulse = Math.pow(Math.max(0, 1 - beat.beatPhase), 1.85);
      const barWave = Math.sin(beat.barPhase * Math.PI * 2);

      for (let i = 0; i < 8; i++) {
        const el = eqBarRefs.current[i];
        if (!el) continue;
        if (!active) {
          el.style.height = '7px';
          continue;
        }
        const wave =
          0.45 +
          0.55 *
            Math.abs(
              Math.sin(
                (beat.beatPhase + barPhaseOffsets[i]) * Math.PI * 2 +
                  barWave * 0.7,
              ),
            );
        const level =
          (0.22 + beatPulse * 0.44 + wave * 0.34) * barWeights[i] * volScale;
        const px = Math.max(8, Math.min(44, Math.round(8 + level * 36)));
        el.style.height = `${px}px`;
      }
      raf = requestAnimationFrame(animateEqualizer);
    };

    raf = requestAnimationFrame(animateEqualizer);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Desktop keyboard navigation inside Music Box (Left/Right step tracks)
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const activeEl = document.activeElement as HTMLElement | null;
      if (activeEl?.getAttribute('role') === 'slider') return;
      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        onStepTrack(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        onStepTrack(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [keyboardActive, onStepTrack]);

  const trackNumPadded = String(activeTrackInfo.trackNumber).padStart(2, '0');
  const totalPadded = String(activeTrackInfo.totalTracks).padStart(2, '0');
  const trackCounterPill = sanitizeStoryText(
    `TRACK ${trackNumPadded} OF ${totalPadded}`,
  );
  const trackMoodReadout = sanitizeStoryText(
    `${activeTrackInfo.bpm} BPM â€¢ ${activeTrackInfo.moodLabel.toUpperCase()}`,
  );
  const activeTrackIdx = Math.max(
    0,
    Math.min(SOUNDTRACK_TRACKS.length - 1, activeTrackInfo.trackNumber - 1),
  );
  const musicToggleLabel = sanitizeStoryText(
    audioMix.musicEnabled ? 'MUSIC: ON' : 'MUSIC: OFF',
  );
  const sfxToggleLabel = sanitizeStoryText(
    audioMix.sfxEnabled ? 'SFX: ON' : 'SFX: OFF',
  );
  const autoTracksLabel = sanitizeStoryText(
    activeTrackInfo.isAuto ? 'AUTO TRACKS: ON' : 'AUTO TRACKS: OFF',
  );
  const footerStatusText = sanitizeStoryText(
    audioMix.hostMuted
      ? 'HOST AUDIO MUTED BY PLATFORM'
      : 'ALL AUDIO SETTINGS SAVED AUTOMATICALLY',
  );

  // Short-landscape mobile fallback (800x360 / 844x390)
  if (isShortLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Music Box Audio Controls"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[48] flex items-center justify-center p-2 bg-[#090d16]/72 pointer-events-auto select-none">
        <div
          className={`w-[min(95vw,470px)] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-3 flex flex-col items-center gap-2 shadow-[0_6px_0_#020617]`}
          style={UNIFIED_CARD_STYLE}>
          <div className="w-full flex items-center justify-between gap-2">
            <div
              className={`${UNIFIED_CRIMSON_BANNER_CLASS} rounded-xl px-4 py-1 text-[18px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              MUSIC BOX
            </div>
            <div
              className={`${UNIFIED_PILL_CLASS} rounded-full px-3 py-1 text-[13px] font-extrabold text-[#fbbf24] uppercase`}
              style={crispTextStyle({
                ...UNIFIED_PILL_STYLE,
                fontFamily: UI_SANS_FONT,
              })}>
              {trackCounterPill}
            </div>
          </div>

          {/* Compact Track Selector */}
          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous track"
              onClick={() => onStepTrack(-1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center cursor-pointer`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1 min-w-0 rounded-xl bg-[#1e293b] border border-[#fbbf24]/75 px-3 py-1.5 text-center">
              <FittedSingleLineText
                text={sanitizeStoryText(activeTrackInfo.track.title.toUpperCase())}
                align="center"
                minFontSize={14}
                className="text-[18px] leading-tight font-extrabold text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
              <FittedSingleLineText
                text={trackMoodReadout}
                align="center"
                minFontSize={12}
                className="text-[13px] font-bold text-[#fbbf24] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}
              />
            </div>
            <button
              type="button"
              aria-label="Next track"
              onClick={() => onStepTrack(1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center cursor-pointer`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Independent MUSIC & SFX Toggles */}
          <div className="w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleMusic}
              className={`min-h-[48px] rounded-full border-2 text-[16px] font-extrabold tracking-wide uppercase cursor-pointer ${
                audioMix.musicEnabled
                  ? PRIMARY_EMERALD_CTA_CLASS
                  : 'bg-[#334155] hover:bg-[#475569] text-[#ffffff] border-[#fbbf24] shadow-[0_3px_0_#090d16]'
              }`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {musicToggleLabel}
            </button>
            <button
              type="button"
              onClick={onToggleSfx}
              className={`min-h-[48px] rounded-full border-2 text-[16px] font-extrabold tracking-wide uppercase cursor-pointer ${
                audioMix.sfxEnabled
                  ? PRIMARY_EMERALD_CTA_CLASS
                  : 'bg-[#334155] hover:bg-[#475569] text-[#ffffff] border-[#fbbf24] shadow-[0_3px_0_#090d16]'
              }`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {sfxToggleLabel}
            </button>
          </div>

          {/* Sliders */}
          <div className="w-full px-1">
            <VolumeDragSlider
              label="MUSIC VOLUME"
              value={audioMix.musicVolume}
              enabled={audioMix.musicEnabled && !audioMix.hostMuted}
              compact
              onChange={onChangeMusicVolume}
            />
          </div>
          <div className="w-full px-1">
            <VolumeDragSlider
              label="SFX VOLUME"
              value={audioMix.sfxVolume}
              enabled={audioMix.sfxEnabled && !audioMix.hostMuted}
              compact
              onChange={onChangeSfxVolume}
            />
          </div>

          {/* Session 15B: Studio Foley Status Badge & Quick Preview Buttons */}
          <div className="w-full rounded-xl bg-[#0b1220] border-2 border-[#fbbf24]/70 px-2.5 py-2 flex flex-col items-center gap-1.5">
            <div className="w-full flex items-center justify-between gap-2">
              <SoundFoleyStudioBadge active={sfxFoleyActive} width={212} height={28} />
              <span
                className="text-[14px] font-extrabold text-[#f8fafc] uppercase whitespace-nowrap"
                style={UNIFIED_CRISP_TEXT_STYLE}>
                {sanitizeStoryText('3 TIER AUDIO')}
              </span>
            </div>
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onPreviewStadiumRoar}
                className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#fbbf24] px-2 flex items-center justify-center cursor-pointer`}
                style={UNIFIED_PILL_STYLE}>
                <FittedSingleLineText
                  text={sanitizeStoryText('STADIUM ROAR')}
                  align="center"
                  minFontSize={14}
                  className="text-[15px] leading-none font-extrabold tracking-wide uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
              <button
                type="button"
                onClick={onPreviewFrostChime}
                className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#7dd3fc] px-2 flex items-center justify-center cursor-pointer`}
                style={{...UNIFIED_PILL_STYLE, borderColor: '#38bdf8'}}>
                <FittedSingleLineText
                  text={sanitizeStoryText('FROST CHIME')}
                  align="center"
                  minFontSize={14}
                  className="text-[15px] leading-none font-extrabold tracking-wide uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
            </div>
          </div>

          {/* Auto Tracks & Done Row */}
          <div className="w-full grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleAutoTracks}
              className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#fbbf24] text-[15px] font-extrabold tracking-wide uppercase cursor-pointer`}
              style={crispTextStyle({
                ...UNIFIED_PILL_STYLE,
                fontFamily: UI_SANS_FONT,
              })}>
              {autoTracksLabel}
            </button>
            <button
              ref={doneBtnRef}
              type="button"
              onClick={onDone}
              className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[18px] font-extrabold tracking-wide uppercase cursor-pointer`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              DONE
            </button>
          </div>
        </div>
      </div>
    );
  }

  const scaleX = stageSize.w / 540;
  const scaleY = stageSize.h / 960;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Music Box Audio Controls"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[48] flex items-center justify-center pointer-events-none select-none">
      <div
        ref={stageBoxRef}
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
        }}>
        {/* Exact 540x960 Logical Coordinate Surface */}
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: '540px',
            height: '960px',
            transform: `scale(${scaleX}, ${scaleY})`,
          }}>
          {/* Subtle winter backdrop veil */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(9,13,22,0.52) 0%, rgba(15,23,42,0.72) 55%, rgba(9,13,22,0.65) 100%)',
            }}
          />

          {/* TOP 76px YOUTUBE SAFE ZONE (y: 0..76): 100% Clear */}

          {/* TOP CRIMSON HEADER CREST AT y: 86 (`MUSIC BOX`; 28px+ Impact banner) */}
          <div
            className={`absolute pointer-events-none ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl flex items-center justify-center overflow-hidden`}
            style={{
              left: '80px',
              top: '86px',
              width: '380px',
              height: '58px',
            }}>
            <div className="absolute inset-x-5 top-1.5 h-1 rounded-full bg-white/25 pointer-events-none" />
            <h2
              className="text-[30px] leading-none font-normal tracking-[0.05em] text-[#ffffff] uppercase"
              style={bannerTextStyle()}>
              MUSIC BOX
            </h2>
          </div>

          {/* MAIN UNIFIED SOLID DEEP ALPINE NAVY + 2px WARM GOLD PANEL (x: 24, y: 164, w: 492, h: 696) */}
          <div
            className={`absolute ${UNIFIED_CARD_CLASS} rounded-2xl shadow-[0_6px_0_#020617] overflow-hidden`}
            style={{
              ...UNIFIED_CARD_STYLE,
              left: '24px',
              top: '164px',
              width: '492px',
              height: '696px',
            }}>
            {/* 1. NOW PLAYING & LIVE 8-BAR GOLDEN BEAT EQUALIZER (local top: 16px, h: 64px) */}
            <div
              className="absolute rounded-2xl bg-[#0b1220] border-2 border-[#fbbf24]/65 px-4 py-1.5 flex items-center justify-between gap-3"
              style={{
                left: '18px',
                top: '16px',
                width: '456px',
                height: '64px',
              }}>
              {/* Live 8-Bar Golden Equalizer */}
              <div
                className="flex items-end gap-[5px] h-[44px] shrink-0"
                aria-hidden="true">
                {Array.from({length: 8}).map((_, idx) => (
                  <div
                    key={idx}
                    ref={(el) => {
                      eqBarRefs.current[idx] = el;
                    }}
                    className={`w-[10px] rounded-t-md border-[1.5px] border-[#090d16] transition-[background-color] duration-150 ${
                      musicActiveVisual ? '' : 'bg-[#475569]'
                    }`}
                    style={{
                      height: musicActiveVisual ? '20px' : '7px',
                      background: musicActiveVisual
                        ? 'linear-gradient(180deg, #fef08a 0%, #fbbf24 55%, #f59e0b 100%)'
                        : '#475569',
                    }}
                  />
                ))}
              </div>

              {/* Crisp Track Counter Pill + BPM / Mood Readout */}
              <div className="flex-1 min-w-0 flex flex-col items-end justify-center text-right gap-1">
                <div
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1e293b] border-2 border-[#fbbf24] px-3 py-0.5 text-[14px] leading-none font-extrabold tracking-[0.04em] text-[#fbbf24] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                  <span>{trackCounterPill}</span>
                </div>
                <FittedSingleLineText
                  text={trackMoodReadout}
                  align="right"
                  minFontSize={14}
                  className="text-[14px] leading-none font-bold tracking-[0.04em] text-[#f8fafc] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}
                />
              </div>
            </div>

            {/* 2. 10-TRACK < / > SELECTOR CARD (local top: 88px, h: 138px) */}
            <div
              className="absolute rounded-2xl bg-[#0f172a] border-2 border-[#fbbf24]/80 px-3 py-2 shadow-[0_3px_0_#090d16] flex flex-col justify-between"
              style={{
                left: '18px',
                top: '88px',
                width: '456px',
                height: '138px',
              }}>
              <div className="w-full flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  aria-label="Previous track"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    onStepTrack(-1);
                  }}
                  className={`shrink-0 w-[52px] h-[52px] min-w-[52px] min-h-[52px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#334155] active:translate-y-0.5 shadow-[0_3px_0_#090d16] flex items-center justify-center cursor-pointer touch-none`}
                  style={UNIFIED_PILL_STYLE}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center px-1.5">
                  <FittedSingleLineText
                    text={sanitizeStoryText(activeTrackInfo.track.title.toUpperCase())}
                    align="center"
                    minFontSize={14}
                    className="text-[20px] leading-tight font-extrabold tracking-[0.02em] text-[#ffffff] uppercase"
                    style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                  />
                  <p
                    className="text-[14px] leading-[1.2] font-bold text-[#f8fafc] mt-1"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {sanitizeStoryText(activeTrackInfo.description)}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Next track"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    onStepTrack(1);
                  }}
                  className={`shrink-0 w-[52px] h-[52px] min-w-[52px] min-h-[52px] rounded-2xl ${UNIFIED_PILL_CLASS} hover:bg-[#334155] active:translate-y-0.5 shadow-[0_3px_0_#090d16] flex items-center justify-center cursor-pointer touch-none`}
                  style={UNIFIED_PILL_STYLE}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              {/* 10 Slim Golden Pagination Dots */}
              <div
                className="w-full flex items-center justify-center gap-2 pt-0.5"
                role="tablist"
                aria-label="Select soundtrack track">
                {SOUNDTRACK_TRACKS.map((track, idx) => {
                  const active = idx === activeTrackIdx;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={sanitizeStoryText(
                        `Track ${String(idx + 1).padStart(2, '0')}: ${track.title}`,
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.currentTarget.blur();
                        onSelectTrackIndex(idx);
                      }}
                      className={`h-[10px] rounded-full border-2 transition-all cursor-pointer touch-none ${
                        active
                          ? 'w-[28px] bg-[#fbbf24] border-[#0f172a]'
                          : 'w-[10px] bg-[#0f172a] border-[#fbbf24]/70 hover:bg-[#334155]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* 3. INDEPENDENT MUSIC & SFX TOGGLE BUTTONS (local top: 236px, h: 50px >= 48px) */}
            <div
              className="absolute grid grid-cols-2 gap-3"
              style={{
                left: '18px',
                top: '236px',
                width: '456px',
                height: '50px',
              }}>
              <button
                type="button"
                aria-pressed={audioMix.musicEnabled}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onToggleMusic();
                }}
                className={`h-[50px] min-h-[48px] rounded-full border-2 active:translate-y-0.5 flex items-center justify-center gap-2 text-[18px] leading-none font-extrabold tracking-[0.04em] uppercase transition-transform cursor-pointer touch-none ${
                  audioMix.musicEnabled
                    ? PRIMARY_EMERALD_CTA_CLASS
                    : 'bg-[#334155] hover:bg-[#475569] text-[#ffffff] border-[#fbbf24] shadow-[0_3px_0_#090d16]'
                }`}
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                <span>{musicToggleLabel}</span>
              </button>

              <button
                type="button"
                aria-pressed={audioMix.sfxEnabled}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onToggleSfx();
                }}
                className={`h-[50px] min-h-[48px] rounded-full border-2 active:translate-y-0.5 flex items-center justify-center gap-2 text-[18px] leading-none font-extrabold tracking-[0.04em] uppercase transition-transform cursor-pointer touch-none ${
                  audioMix.sfxEnabled
                    ? PRIMARY_EMERALD_CTA_CLASS
                    : 'bg-[#334155] hover:bg-[#475569] text-[#ffffff] border-[#fbbf24] shadow-[0_3px_0_#090d16]'
                }`}
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                <span>{sfxToggleLabel}</span>
              </button>
            </div>

            {/* 4. INTERACTIVE DRAG/TAP MUSIC VOLUME SLIDER (local top: 296px, h: 72px) */}
            <div
              className="absolute"
              style={{
                left: '32px',
                top: '296px',
                width: '428px',
                height: '72px',
              }}>
              <VolumeDragSlider
                label="MUSIC VOLUME"
                value={audioMix.musicVolume}
                enabled={audioMix.musicEnabled && !audioMix.hostMuted}
                onChange={onChangeMusicVolume}
              />
            </div>

            {/* 5. INTERACTIVE DRAG/TAP SFX VOLUME SLIDER (local top: 376px, h: 72px) */}
            <div
              className="absolute"
              style={{
                left: '32px',
                top: '376px',
                width: '428px',
                height: '72px',
              }}>
              <VolumeDragSlider
                label="SFX VOLUME"
                value={audioMix.sfxVolume}
                enabled={audioMix.sfxEnabled && !audioMix.hostMuted}
                onChange={onChangeSfxVolume}
              />
            </div>

            {/* 6. QUICK AUTO TRACKS & SFX PREVIEW PILLS (local top: 460px, h: 48px) */}
            <div
              className="absolute grid grid-cols-2 gap-3"
              style={{
                left: '18px',
                top: '460px',
                width: '456px',
                height: '48px',
              }}>
              <button
                type="button"
                aria-pressed={activeTrackInfo.isAuto}
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onToggleAutoTracks();
                }}
                className={`h-[48px] min-h-[48px] rounded-full border-2 active:translate-y-0.5 px-3 flex items-center justify-center cursor-pointer touch-none ${
                  activeTrackInfo.isAuto
                    ? 'bg-[#1e293b] hover:bg-[#334155] text-[#10b981] border-[#10b981] shadow-[0_3px_0_#090d16]'
                    : `${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] text-[#fbbf24] shadow-[0_3px_0_#090d16]`
                }`}>
                <FittedSingleLineText
                  text={autoTracksLabel}
                  align="center"
                  minFontSize={14}
                  className="text-[16px] leading-none font-extrabold tracking-[0.03em] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.currentTarget.blur();
                  onTestSfxChime();
                }}
                className={`h-[48px] min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#ffffff] shadow-[0_3px_0_#090d16] px-3 flex items-center justify-center cursor-pointer touch-none`}
                style={UNIFIED_PILL_STYLE}>
                <FittedSingleLineText
                  text={sanitizeStoryText('PLAY PREVIEW')}
                  align="center"
                  minFontSize={14}
                  className="text-[16px] leading-none font-extrabold tracking-[0.03em] uppercase"
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                />
              </button>
            </div>

            {/* 7. SESSION 15B: SOUND FOLEY STUDIO STATUS & QUICK FOLEY AUDITION (local top: 518px, h: 118px) */}
            <div
              className="absolute rounded-2xl bg-[#0b1220] border-2 border-[#fbbf24]/70 px-3 py-2 flex flex-col justify-between"
              style={{
                left: '18px',
                top: '518px',
                width: '456px',
                height: '118px',
              }}>
              <div className="w-full flex items-center justify-between gap-2">
                <SoundFoleyStudioBadge active={sfxFoleyActive} width={228} height={30} />
                <div className="flex-1 min-w-0">
                  <FittedSingleLineText
                    text={sanitizeStoryText('3 TIER LIVE AUDIO')}
                    align="right"
                    minFontSize={14}
                    className="text-[14px] leading-none font-extrabold tracking-[0.03em] text-[#f8fafc] uppercase"
                    style={UNIFIED_CRISP_TEXT_STYLE}
                  />
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    onPreviewStadiumRoar();
                  }}
                  className={`h-[48px] min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#fbbf24] shadow-[0_3px_0_#090d16] px-3 flex items-center justify-center cursor-pointer touch-none`}
                  style={UNIFIED_PILL_STYLE}>
                  <FittedSingleLineText
                    text={sanitizeStoryText('STADIUM ROAR')}
                    align="center"
                    minFontSize={14}
                    className="text-[15px] leading-none font-extrabold tracking-[0.03em] uppercase"
                    style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                  />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.currentTarget.blur();
                    onPreviewFrostChime();
                  }}
                  className={`h-[48px] min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#7dd3fc] shadow-[0_3px_0_#090d16] px-3 flex items-center justify-center cursor-pointer touch-none`}
                  style={{...UNIFIED_PILL_STYLE, borderColor: '#38bdf8'}}>
                  <FittedSingleLineText
                    text={sanitizeStoryText('FROST CHIME')}
                    align="center"
                    minFontSize={14}
                    className="text-[15px] leading-none font-extrabold tracking-[0.03em] uppercase"
                    style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                  />
                </button>
              </div>
            </div>

            {/* Clean Footer Persistence Caption (local top: 646px, h: 36px) */}
            <div
              className="absolute inset-x-4 flex items-center justify-center text-center pointer-events-none"
              style={{top: '646px', height: '36px'}}>
              <FittedSingleLineText
                text={footerStatusText}
                align="center"
                minFontSize={14}
                className={`text-[14px] leading-tight font-bold tracking-[0.03em] uppercase ${
                  audioMix.hostMuted ? 'text-[#ef4444]' : 'text-[#f8fafc]/90'
                }`}
                style={UNIFIED_CRISP_TEXT_STYLE}
              />
            </div>
          </div>

          {/* UNIFIED BOTTOM DONE BUTTON (220x54px centered @ x: 160..380, y: 882..936) */}
          <button
            ref={doneBtnRef}
            type="button"
            autoFocus
            onClick={(e) => {
              e.stopPropagation();
              onDone();
            }}
            className={`absolute rounded-full active:translate-y-0.5 flex items-center justify-center text-[20px] leading-none font-extrabold tracking-[0.04em] uppercase transition-transform duration-75 cursor-pointer touch-none ${PRIMARY_EMERALD_CTA_CLASS}`}
            style={crispTextStyle({
              left: '160px',
              top: '882px',
              width: '220px',
              height: '54px',
              fontFamily: UI_SANS_FONT,
            })}>
            DONE
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SESSION 11: INTERACTIVE 9:16 ILLUSTRATED `HOW TO PLAY CODEX` (`STATE_CODEX`)
// ============================================================================
// Renders directly via `renderCodexEncyclopedia()` (`drawUnifiedCard`,
// `drawUnifiedPill`, `drawFittedText`) with 60 FPS animated 2D mini-pitch
// diagrams across all 9 chapters, exact 1:1 `540x960` pointer hitboxes,
// horizontal swipe navigation, clickable chapter dots, keyboard arrows/Escape,
// and a compact short-landscape fallback (`max-height: 450px`).

export interface CodexOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  chapterIndex: number;
  onChangeChapter: (nextIndex: number) => void;
  onDone: () => void;
  doneBtnRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

export const CodexOverlay: React.FC<CodexOverlayProps> = ({
  canvasRef,
  chapterIndex,
  onChangeChapter,
  onDone,
  doneBtnRef,
  keyboardActive = true,
}) => {
  const codexCanvasRef = useRef<HTMLCanvasElement>(null);
  const compactDiagramCanvasRef = useRef<HTMLCanvasElement>(null);
  const totalChapters = CODEX_CHAPTERS.length;
  const safeIdx = ((chapterIndex % totalChapters) + totalChapters) % totalChapters;
  const currentChapter = CODEX_CHAPTERS[safeIdx];

  const [isShortLandscape, setIsShortLandscape] = useState(
    () => typeof window !== 'undefined' && window.innerHeight <= 450,
  );

  useLayoutEffect(() => {
    const syncOrientation = () => {
      setIsShortLandscape(window.innerHeight <= 450);
    };
    syncOrientation();
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
    };
  }, [canvasRef]);

  // Ref-cached live state for smooth 60 FPS animated Codex diagrams (zero React re-render per frame!)
  const chapterIdxRef = useRef(safeIdx);
  chapterIdxRef.current = safeIdx;
  const pressedControlRef = useRef<'prev' | 'next' | 'done' | null>(null);
  const dragOffsetXRef = useRef(0);
  const codexTimeRef = useRef(0);

  const activePointerIdRef = useRef<number | null>(null);
  const pressKindRef = useRef<'prev' | 'next' | 'done' | 'dot' | 'swipe' | null>(
    null,
  );
  const pressedDotIdxRef = useRef(-1);
  const dragStartLogicalXRef = useRef(0);
  const lastStepMsRef = useRef(0);
  const lastDoneMsRef = useRef(0);

  const stepChapterOnce = useCallback(
    (delta: number) => {
      const now = performance.now();
      if (now - lastStepMsRef.current < 90) return;
      lastStepMsRef.current = now;
      soundEngine.playCarouselTap();
      const next = (chapterIdxRef.current + delta + totalChapters) % totalChapters;
      onChangeChapter(next);
    },
    [onChangeChapter, totalChapters],
  );

  const jumpToChapterOnce = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= totalChapters || idx === chapterIdxRef.current) return;
      soundEngine.playCarouselTap();
      onChangeChapter(idx);
    },
    [onChangeChapter, totalChapters],
  );

  const fireDoneOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastDoneMsRef.current < 200) return;
    lastDoneMsRef.current = now;
    onDone();
  }, [onDone]);

  // Desktop keyboard navigation: ArrowLeft / ArrowRight step chapters, Enter / Space closes
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepChapterOnce(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepChapterOnce(1);
      } else if (
        e.key === 'Enter' ||
        e.code === 'Enter' ||
        e.key === ' ' ||
        e.code === 'Space'
      ) {
        const activeEl = document.activeElement;
        if (
          activeEl instanceof HTMLButtonElement &&
          activeEl !== doneBtnRef?.current
        ) {
          return;
        }
        e.preventDefault();
        fireDoneOnce();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fireDoneOnce, keyboardActive, stepChapterOnce]);

  // 60 FPS animation loop driving the 9 illustrated mini-pitch diagrams
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      codexTimeRef.current += dt;

      if (!isShortLandscape) {
        const canvas = codexCanvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const tw = Math.floor(540 * dpr);
            const th = Math.floor(960 * dpr);
            if (canvas.width !== tw || canvas.height !== th) {
              canvas.width = tw;
              canvas.height = th;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            renderCodexEncyclopedia(ctx, {
              chapterIndex: chapterIdxRef.current,
              codexTime: codexTimeRef.current,
              pressedControl: pressedControlRef.current,
              dragOffsetX: dragOffsetXRef.current,
            });
          }
        }
      } else {
        const canvas = compactDiagramCanvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const tw = Math.floor(456 * dpr);
            const th = Math.floor(256 * dpr);
            if (canvas.width !== tw || canvas.height !== th) {
              canvas.width = tw;
              canvas.height = th;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, 456, 256);
            const ch = CODEX_CHAPTERS[chapterIdxRef.current] ?? CODEX_CHAPTERS[0];
            renderCodexMiniPitchDiagram(
              ctx,
              ch.diagramId,
              {x: 2, y: 2, w: 452, h: 250},
              codexTimeRef.current,
            );
          }
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [isShortLandscape]);

  const mapPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const el = codexCanvasRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return clientToLogical(e.clientX, e.clientY, rect);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = mapPointer(e);
    if (!pt) return;

    const layout = getCodexHitLayout(totalChapters);

    if (hitTestCodexRect(pt.x, pt.y, layout.doneButton, 6)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'done';
      pressedControlRef.current = 'done';
      return;
    }
    if (hitTestCodexRect(pt.x, pt.y, layout.prevArrow, 10)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'prev';
      pressedControlRef.current = 'prev';
      return;
    }
    if (hitTestCodexRect(pt.x, pt.y, layout.nextArrow, 10)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'next';
      pressedControlRef.current = 'next';
      return;
    }

    const dotIdx = hitTestCodexDot(pt.x, pt.y, layout);
    if (dotIdx >= 0) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'dot';
      pressedDotIdxRef.current = dotIdx;
      return;
    }

    if (hitTestCodexRect(pt.x, pt.y, layout.panel, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'swipe';
      dragStartLogicalXRef.current = pt.x;
      dragOffsetXRef.current = 0;
      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture failures
        }
      }
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = mapPointer(e);
    if (!pt) return;
    const layout = getCodexHitLayout(totalChapters);

    if (pressKindRef.current === 'swipe') {
      const dx = pt.x - dragStartLogicalXRef.current;
      dragOffsetXRef.current = Math.max(-24, Math.min(24, dx * 0.35));
    } else if (pressKindRef.current === 'done') {
      pressedControlRef.current = hitTestCodexRect(
        pt.x,
        pt.y,
        layout.doneButton,
        14,
      )
        ? 'done'
        : null;
    } else if (pressKindRef.current === 'prev') {
      pressedControlRef.current = hitTestCodexRect(
        pt.x,
        pt.y,
        layout.prevArrow,
        16,
      )
        ? 'prev'
        : null;
    } else if (pressKindRef.current === 'next') {
      pressedControlRef.current = hitTestCodexRect(
        pt.x,
        pt.y,
        layout.nextArrow,
        16,
      )
        ? 'next'
        : null;
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const kind = pressKindRef.current;
    const dotIdx = pressedDotIdxRef.current;
    const pt = mapPointer(e);

    activePointerIdRef.current = null;
    pressKindRef.current = null;
    pressedDotIdxRef.current = -1;
    pressedControlRef.current = null;
    dragOffsetXRef.current = 0;

    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (!pt || e.type === 'pointercancel') return;

    const layout = getCodexHitLayout(totalChapters);
    if (kind === 'done' && hitTestCodexRect(pt.x, pt.y, layout.doneButton, 14)) {
      fireDoneOnce();
    } else if (
      kind === 'prev' &&
      hitTestCodexRect(pt.x, pt.y, layout.prevArrow, 16)
    ) {
      stepChapterOnce(-1);
    } else if (
      kind === 'next' &&
      hitTestCodexRect(pt.x, pt.y, layout.nextArrow, 16)
    ) {
      stepChapterOnce(1);
    } else if (kind === 'dot' && dotIdx >= 0) {
      jumpToChapterOnce(dotIdx);
    } else if (kind === 'swipe') {
      const dx = pt.x - dragStartLogicalXRef.current;
      if (Math.abs(dx) >= 34) {
        stepChapterOnce(dx < 0 ? 1 : -1);
      }
    }
  };

  const chapterIndexLabel = cleanCodexText(
    `CHAPTER ${String(safeIdx + 1).padStart(2, '0')} OF ${String(totalChapters).padStart(2, '0')}`,
  );

  // Short-landscape mobile fallback (`800x360` / `844x390`) â€” zero clipping, scrollable, >= 48px touch buttons
  if (isShortLandscape) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="How To Play Codex"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[49] flex items-center justify-center p-2 bg-[#090d16]/75 pointer-events-auto select-none">
        <div
          className={`w-[min(96vw,520px)] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-3 flex flex-col items-center gap-2 shadow-[0_6px_0_#020617]`}
          style={UNIFIED_CARD_STYLE}>
          <div className="w-full flex items-center justify-between gap-2">
            <div
              className={`${UNIFIED_CRIMSON_BANNER_CLASS} rounded-xl px-3.5 py-1 text-[18px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {cleanCodexText('HOW TO PLAY CODEX')}
            </div>
            <div
              className="rounded-full bg-[#fbbf24] border-2 border-[#0f172a] px-3 py-0.5 text-[13px] font-extrabold text-[#0f172a] uppercase"
              style={{fontFamily: UI_SANS_FONT}}>
              {chapterIndexLabel}
            </div>
          </div>

          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous chapter"
              onClick={() => stepChapterOnce(-1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center cursor-pointer`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1 min-w-0 text-center">
              <FittedSingleLineText
                text={cleanCodexText(currentChapter.title)}
                align="center"
                minFontSize={14}
                className="text-[18px] leading-tight font-extrabold text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </div>
            <button
              type="button"
              aria-label="Next chapter"
              onClick={() => stepChapterOnce(1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center cursor-pointer`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <canvas
            ref={compactDiagramCanvasRef}
            width={456}
            height={256}
            className="w-full max-w-[340px] h-auto aspect-[456/256] rounded-xl"
          />

          <div className="w-full flex flex-col gap-1.5">
            {currentChapter.tips.map((tip, idx) => (
              <div
                key={idx}
                className="w-full rounded-xl bg-[#0f172a] border border-[#fbbf24]/70 px-3 py-1.5 flex items-center gap-2 text-left">
                <span
                  className="shrink-0 w-6 h-6 rounded-full bg-[#fbbf24] border-2 border-[#0f172a] text-[#0f172a] text-[13px] font-extrabold flex items-center justify-center"
                  style={{fontFamily: UI_SANS_FONT}}>
                  {idx + 1}
                </span>
                <span
                  className="text-[14px] leading-snug font-bold text-[#f8fafc]"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {cleanCodexText(tip)}
                </span>
              </div>
            ))}
          </div>

          <button
            ref={doneBtnRef}
            type="button"
            autoFocus
            onClick={fireDoneOnce}
            className={`w-[220px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[18px] font-extrabold tracking-wide uppercase cursor-pointer`}
            style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
            {cleanCodexText('DONE')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="How To Play Codex"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[49] flex items-center justify-center pointer-events-none select-none">
      <div
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
          WebkitTouchCallout: 'none',
        }}>
        <canvas
          ref={codexCanvasRef}
          width={540}
          height={960}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          onLostPointerCapture={handleCanvasPointerUp}
          onContextMenu={(e) => e.preventDefault()}
          className="block w-full h-full touch-none cursor-pointer"
        />
        {/* Keyboard-focusable accessible DONE anchor aligned over the bottom DONE button */}
        <button
          ref={doneBtnRef}
          type="button"
          autoFocus
          aria-label="Done"
          onClick={fireDoneOnce}
          className="sr-only">
          DONE
        </button>
      </div>
    </div>
  );
};


// ============================================================================
// SESSION 14A + 14B: 9:16 `CLUBHOUSE` HUB OVERLAY (`STATE_CLUBHOUSE`)
// Rooms 01-04: SKILL CONE DRILL, MEDIA INTERVIEW, VICTORY DANCE FLOOR,
//              CHARITY SNOWBALL TOSS
// ============================================================================

export interface ClubhouseOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  profile: ProfileSave;
  roomIndex: number;
  onChangeRoom: (nextIndex: number) => void;
  onConeDrillFinished: (result: {
    score: number;
    conesHit: number;
    maxStreak: number;
    goldReward: number;
    difficulty: ConeDrillDifficulty;
  }) => {isNewBest: boolean};
  onInterviewComplete: (result: {
    moraleGain: number;
    goldEarned: number;
  }) => {actualMoraleGain: number};
  onDanceFloorFinished: (result: {
    score: number;
    maxMultiplier: number;
    perfectCount: number;
    greatCount: number;
    goldReward: number;
    moraleGain: number;
  }) => {isNewBest: boolean; actualMoraleGain: number};
  onCharityTossFinished: (result: {
    giftsDelivered: number;
    score: number;
    starsEarned: number;
    goldReward: number;
  }) => {isNewBest: boolean};
  onDone: () => void;
  doneBtnRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

export const ClubhouseOverlay: React.FC<ClubhouseOverlayProps> = ({
  canvasRef,
  profile,
  roomIndex,
  onChangeRoom,
  onConeDrillFinished,
  onInterviewComplete,
  onDanceFloorFinished,
  onCharityTossFinished,
  onDone,
  doneBtnRef,
  keyboardActive = true,
}) => {
  const hubCanvasRef = useRef<HTMLCanvasElement>(null);
  const compactCanvasRef = useRef<HTMLCanvasElement>(null);
  const totalRooms = CLUBHOUSE_ROOMS.length;
  const safeIdx = ((roomIndex % totalRooms) + totalRooms) % totalRooms;
  const currentRoom = CLUBHOUSE_ROOMS[safeIdx];

  const [isShortLandscape, setIsShortLandscape] = useState(
    () => typeof window !== 'undefined' && window.innerHeight <= 450,
  );
  // Used strictly to keep short-landscape DOM controls in sync when drill/interview phases change
  const [, setCompactRenderTick] = useState(0);

  useLayoutEffect(() => {
    const syncOrientation = () => {
      setIsShortLandscape(window.innerHeight <= 450);
    };
    syncOrientation();
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
    };
  }, [canvasRef]);

  // Ref-cached live Clubhouse simulation state (locked 60 FPS, zero React re-renders per frame!)
  const profileRef = useRef(profile);
  profileRef.current = profile;
  const roomIdxRef = useRef(safeIdx);
  roomIdxRef.current = safeIdx;
  const drillRef = useRef(createInitialConeDrillState());
  const interviewRef = useRef(
    createInitialInterviewState(profile.interviewsCompleted),
  );
  const danceRef = useRef(createInitialDanceFloorState());
  const charityRef = useRef(createInitialCharityTossState());
  const trophyShelfRef = useRef(0);
  const hubTimeRef = useRef(0);
  const pressedControlRef = useRef<string | null>(null);
  const dragOffsetXRef = useRef(0);

  const activePointerIdRef = useRef<number | null>(null);
  const pressKindRef = useRef<string | null>(null);
  const pressedDotIdxRef = useRef(-1);
  const dragStartLogicalXRef = useRef(0);
  const lastStepMsRef = useRef(0);
  const lastActionMsRef = useRef(0);

  const onConeDrillFinishedRef = useRef(onConeDrillFinished);
  onConeDrillFinishedRef.current = onConeDrillFinished;
  const onInterviewCompleteRef = useRef(onInterviewComplete);
  onInterviewCompleteRef.current = onInterviewComplete;
  const onDanceFloorFinishedRef = useRef(onDanceFloorFinished);
  onDanceFloorFinishedRef.current = onDanceFloorFinished;
  const onCharityTossFinishedRef = useRef(onCharityTossFinished);
  onCharityTossFinishedRef.current = onCharityTossFinished;

  const isAnyMiniGameActive = () =>
    drillRef.current.phase === 'ACTIVE' ||
    danceRef.current.phase === 'ACTIVE' ||
    charityRef.current.phase === 'ACTIVE';

  const handleDrillCompleteCallback = useCallback(
    (res: {
      score: number;
      conesHit: number;
      maxStreak: number;
      goldReward: number;
      difficulty: ConeDrillDifficulty;
    }) => {
      const saved = onConeDrillFinishedRef.current(res);
      drillRef.current.lastIsNewBest = saved.isNewBest;
      setCompactRenderTick((v) => v + 1);
    },
    [],
  );

  const handleInterviewCompleteCallback = useCallback(
    (res: {moraleGain: number; goldEarned: number}) => {
      const saved = onInterviewCompleteRef.current(res);
      interviewRef.current.actualMoraleSaved = saved.actualMoraleGain;
      setCompactRenderTick((v) => v + 1);
    },
    [],
  );

  const handleDanceCompleteCallback = useCallback(
    (res: {
      score: number;
      maxMultiplier: number;
      perfectCount: number;
      greatCount: number;
      goldReward: number;
      moraleGain: number;
    }) => {
      const saved = onDanceFloorFinishedRef.current(res);
      danceRef.current.lastIsNewBest = saved.isNewBest;
      danceRef.current.lastActualMoraleSaved = saved.actualMoraleGain;
      setCompactRenderTick((v) => v + 1);
    },
    [],
  );

  const handleCharityCompleteCallback = useCallback(
    (res: {
      giftsDelivered: number;
      score: number;
      starsEarned: number;
      goldReward: number;
    }) => {
      const saved = onCharityTossFinishedRef.current(res);
      charityRef.current.lastIsNewBest = saved.isNewBest;
      setCompactRenderTick((v) => v + 1);
    },
    [],
  );

  const stepRoomOnce = useCallback(
    (delta: number) => {
      if (isAnyMiniGameActive()) return;
      const now = performance.now();
      if (now - lastStepMsRef.current < 90) return;
      lastStepMsRef.current = now;
      soundEngine.playCarouselTap();
      const next = (roomIdxRef.current + delta + totalRooms) % totalRooms;
      onChangeRoom(next);
    },
    [onChangeRoom, totalRooms],
  );

  const jumpToRoomOnce = useCallback(
    (idx: number) => {
      if (isAnyMiniGameActive()) return;
      if (idx < 0 || idx >= totalRooms || idx === roomIdxRef.current) return;
      soundEngine.playCarouselTap();
      onChangeRoom(idx);
    },
    [onChangeRoom, totalRooms],
  );

  const fireDoneOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionMsRef.current < 200) return;
    lastActionMsRef.current = now;
    onDone();
  }, [onDone]);

  const beginDrillWithDifficulty = useCallback(
    (difficulty: ConeDrillDifficulty) => {
      const launch = () => {
        soundEngine.playPrimaryCtaChime();
        startConeDrill(drillRef.current, difficulty);
        setCompactRenderTick((v) => v + 1);
      };
      if (platformBridge.isAdMobMobile() && difficulty === 'pro_speed') {
        platformBridge.showRewardedAd('clubhouse_high_stakes', (res) => {
          if (res.granted) launch();
        });
        return;
      }
      launch();
    },
    [],
  );

  const handleTapConeIndex = useCallback((coneIdx: number) => {
    const res = triggerConeTap(drillRef.current, coneIdx);
    if (res.hit) {
      soundEngine.playConeDrillHit(res.streak);
    } else {
      soundEngine.playCarouselTap();
    }
  }, []);

  const handlePickInterviewChoice = useCallback((choiceIdx: number) => {
    const res = submitInterviewChoice(interviewRef.current, choiceIdx);
    if (!res.accepted) return;
    if (res.tone === 'BOLD_PREDICTION') {
      soundEngine.playCameraFlashCheer(true);
    } else {
      soundEngine.playCameraFlashCheer(false);
    }
    setCompactRenderTick((v) => v + 1);
  }, []);

  const handleAdvanceReaction = useCallback(() => {
    soundEngine.playCarouselTap();
    advanceInterviewAfterReaction(
      interviewRef.current,
      handleInterviewCompleteCallback,
    );
    setCompactRenderTick((v) => v + 1);
  }, [handleInterviewCompleteCallback]);

  const handleStartFreshInterview = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    interviewRef.current = createInitialInterviewState(
      profileRef.current.interviewsCompleted,
    );
    setCompactRenderTick((v) => v + 1);
  }, []);

  const handleStartDanceParty = useCallback(() => {
    const launch = () => {
      soundEngine.unlock();
      soundEngine.playPrimaryCtaChime();
      startDanceFloorRound(danceRef.current);
      setCompactRenderTick((v) => v + 1);
    };
    if (platformBridge.isAdMobMobile()) {
      platformBridge.showRewardedAd('clubhouse_high_stakes', (res) => {
        if (res.granted) launch();
      });
      return;
    }
    launch();
  }, []);

  const handleDanceBeatTap = useCallback(() => {
    if (danceRef.current.phase !== 'ACTIVE') return;
    const beat = soundEngine.getCurrentBeatPhase();
    const res = triggerDanceBeatTap(danceRef.current, beat);
    if (!res.accepted) return;
    if (res.grade === 'PERFECT') {
      soundEngine.playDanceBeatHit('PERFECT', res.streak);
    } else if (res.grade === 'GREAT') {
      soundEngine.playDanceBeatHit('GREAT', res.streak);
    } else {
      soundEngine.playDanceBeatHit('MISS', 0);
    }
  }, []);

  const handleStartCharityToss = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playPrimaryCtaChime();
    startCharityTossRound(charityRef.current);
    setCompactRenderTick((v) => v + 1);
  }, []);

  const handleCharityTossAtPoint = useCallback((tx: number, ty: number) => {
    if (launchCharityGift(charityRef.current, tx, ty)) {
      soundEngine.playCharityGiftToss();
    }
  }, []);

  const handleCharityTossAtTrack = useCallback(
    (track: 1 | 2 | 3 | 'auto') => {
      if (launchCharityGiftAtTrack(charityRef.current, track)) {
        soundEngine.playCharityGiftToss();
      }
    },
    [],
  );

  const stepTrophyShelfOnce = useCallback((delta: -1 | 1) => {
    const now = performance.now();
    if (now - lastStepMsRef.current < 90) return;
    lastStepMsRef.current = now;
    soundEngine.playCarouselTap();
    trophyShelfRef.current =
      (trophyShelfRef.current + delta + TOTAL_TROPHY_SHELVES) %
      TOTAL_TROPHY_SHELVES;
    setCompactRenderTick((v) => v + 1);
  }, []);

  // Desktop keyboard controls across all 5 Clubhouse Rooms
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const activeRoom = CLUBHOUSE_ROOMS[roomIdxRef.current];

      if (
        activeRoom?.id === 'skill_cone_drill' &&
        drillRef.current.phase === 'ACTIVE'
      ) {
        if (e.key >= '1' && e.key <= '5') {
          e.preventDefault();
          handleTapConeIndex(Number(e.key) - 1);
          return;
        }
      }

      if (activeRoom?.id === 'media_interview') {
        if (
          interviewRef.current.phase === 'QUESTION' &&
          e.key >= '1' &&
          e.key <= '3'
        ) {
          e.preventDefault();
          handlePickInterviewChoice(Number(e.key) - 1);
          return;
        }
        if (
          interviewRef.current.phase === 'REACTION' &&
          (e.key === 'Enter' ||
            e.code === 'Enter' ||
            e.key === ' ' ||
            e.code === 'Space')
        ) {
          e.preventDefault();
          handleAdvanceReaction();
          return;
        }
      }

      if (activeRoom?.id === 'victory_dance_floor') {
        if (
          danceRef.current.phase === 'ACTIVE' &&
          (e.key === ' ' ||
            e.code === 'Space' ||
            e.key === 'Enter' ||
            e.code === 'Enter')
        ) {
          e.preventDefault();
          handleDanceBeatTap();
          return;
        }
      }

      if (
        activeRoom?.id === 'charity_snowball_toss' &&
        charityRef.current.phase === 'ACTIVE'
      ) {
        if (e.key === '1') {
          e.preventDefault();
          handleCharityTossAtTrack(1);
          return;
        }
        if (e.key === '2') {
          e.preventDefault();
          handleCharityTossAtTrack(2);
          return;
        }
        if (e.key === '3') {
          e.preventDefault();
          handleCharityTossAtTrack(3);
          return;
        }
      } else if (charity.phase === 'ACTIVE') {
        if (hitTestClubhouseRect(pt.x, pt.y, layout.charityStopBtn, 6)) {
          activePointerIdRef.current = e.pointerId;
          pressKindRef.current = 'charity_stop';
          pressedControlRef.current = 'charity_stop';
          return;
        }
      } else if (charity.phase === 'COMPLETE') {
        if (hitTestClubhouseRect(pt.x, pt.y, layout.charityAgainBtn, 6)) {
          activePointerIdRef.current = e.pointerId;
          pressKindRef.current = 'charity_again';
          pressedControlRef.current = 'charity_again';
          return;
        }
      }
    } else if (activeRoom.id === 'trophy_room') {
      if (hitTestClubhouseRect(pt.x, pt.y, layout.trophyPrevShelfBtn, 8)) {
        activePointerIdRef.current = e.pointerId;
        pressKindRef.current = 'trophy_prev';
        pressedControlRef.current = 'trophy_prev';
        return;
      }
      if (hitTestClubhouseRect(pt.x, pt.y, layout.trophyNextShelfBtn, 8)) {
        activePointerIdRef.current = e.pointerId;
        pressKindRef.current = 'trophy_next';
        pressedControlRef.current = 'trophy_next';
        return;
      }
    }

    // 5. Horizontal swipe inside room panel to switch rooms (only when NOT mid-round!)
    if (
      !isAnyMiniGameActive() &&
      hitTestClubhouseRect(pt.x, pt.y, layout.panel, 0)
    ) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'swipe';
      dragStartLogicalXRef.current = pt.x;
      dragOffsetXRef.current = 0;
      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture failures
        }
      }
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = mapPointer(e);
    if (!pt) return;
    const kind = pressKindRef.current;

    if (kind === 'swipe') {
      const dx = pt.x - dragStartLogicalXRef.current;
      dragOffsetXRef.current = Math.max(-28, Math.min(28, dx * 0.35));
    } else if (kind === 'charity_aim') {
      charityRef.current.aimTargetX = pt.x;
      charityRef.current.aimTargetY = pt.y;
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const kind = pressKindRef.current;
    const dotIdx = pressedDotIdxRef.current;
    const pt = mapPointer(e);

    activePointerIdRef.current = null;
    pressKindRef.current = null;
    pressedDotIdxRef.current = -1;
    pressedControlRef.current = null;
    dragOffsetXRef.current = 0;

    if (kind === 'charity_aim') {
      charityRef.current.aiming = false;
    }

    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (!pt || e.type === 'pointercancel') return;

    const layout = getClubhouseHitLayout();
    if (kind === 'charity_aim') {
      handleCharityTossAtPoint(pt.x, pt.y);
      return;
    }
    if (kind === 'done' && hitTestClubhouseRect(pt.x, pt.y, layout.doneButton, 14)) {
      fireDoneOnce();
    } else if (kind === 'prev' && hitTestClubhouseRect(pt.x, pt.y, layout.prevArrow, 16)) {
      stepRoomOnce(-1);
    } else if (kind === 'next' && hitTestClubhouseRect(pt.x, pt.y, layout.nextArrow, 16)) {
      stepRoomOnce(1);
    } else if (kind === 'dot' && dotIdx >= 0) {
      jumpToRoomOnce(dotIdx);
    } else if (kind === 'drill_std' && hitTestClubhouseRect(pt.x, pt.y, layout.drillStandardBtn, 12)) {
      beginDrillWithDifficulty('standard');
    } else if (kind === 'drill_pro' && hitTestClubhouseRect(pt.x, pt.y, layout.drillProSpeedBtn, 12)) {
      beginDrillWithDifficulty('pro_speed');
    } else if (kind === 'drill_stop' && hitTestClubhouseRect(pt.x, pt.y, layout.drillStopBtn, 12)) {
      soundEngine.playCarouselTap();
      drillRef.current = createInitialConeDrillState();
      setCompactRenderTick((v) => v + 1);
    } else if (kind === 'drill_again' && hitTestClubhouseRect(pt.x, pt.y, layout.drillPlayAgainBtn, 12)) {
      beginDrillWithDifficulty(drillRef.current.difficulty);
    } else if (kind === 'drill_switch' && hitTestClubhouseRect(pt.x, pt.y, layout.drillSwitchModeBtn, 12)) {
      const nextDiff: ConeDrillDifficulty =
        drillRef.current.difficulty === 'standard' ? 'pro_speed' : 'standard';
      beginDrillWithDifficulty(nextDiff);
    } else if (kind === 'choice_0' && hitTestClubhouseRect(pt.x, pt.y, layout.interviewChoiceBtns[0], 10)) {
      handlePickInterviewChoice(0);
    } else if (kind === 'choice_1' && hitTestClubhouseRect(pt.x, pt.y, layout.interviewChoiceBtns[1], 10)) {
      handlePickInterviewChoice(1);
    } else if (kind === 'choice_2' && hitTestClubhouseRect(pt.x, pt.y, layout.interviewChoiceBtns[2], 10)) {
      handlePickInterviewChoice(2);
    } else if (kind === 'interview_next' && hitTestClubhouseRect(pt.x, pt.y, layout.interviewNextBtn, 14)) {
      handleAdvanceReaction();
    } else if (kind === 'interview_new' && hitTestClubhouseRect(pt.x, pt.y, layout.interviewNewBtn, 14)) {
      handleStartFreshInterview();
    } else if (kind === 'dance_start' && hitTestClubhouseRect(pt.x, pt.y, layout.danceStartBtn, 12)) {
      handleStartDanceParty();
    } else if (kind === 'dance_stop' && hitTestClubhouseRect(pt.x, pt.y, layout.danceStopBtn, 12)) {
      soundEngine.playCarouselTap();
      danceRef.current = createInitialDanceFloorState();
      setCompactRenderTick((v) => v + 1);
    } else if (kind === 'dance_again' && hitTestClubhouseRect(pt.x, pt.y, layout.danceAgainBtn, 12)) {
      handleStartDanceParty();
    } else if (kind === 'charity_start' && hitTestClubhouseRect(pt.x, pt.y, layout.charityStartBtn, 12)) {
      handleStartCharityToss();
    } else if (kind === 'charity_stop' && hitTestClubhouseRect(pt.x, pt.y, layout.charityStopBtn, 12)) {
      soundEngine.playCarouselTap();
      charityRef.current = createInitialCharityTossState();
      setCompactRenderTick((v) => v + 1);
    } else if (kind === 'charity_again' && hitTestClubhouseRect(pt.x, pt.y, layout.charityAgainBtn, 12)) {
      handleStartCharityToss();
    } else if (kind === 'trophy_prev' && hitTestClubhouseRect(pt.x, pt.y, layout.trophyPrevShelfBtn, 14)) {
      stepTrophyShelfOnce(-1);
    } else if (kind === 'trophy_next' && hitTestClubhouseRect(pt.x, pt.y, layout.trophyNextShelfBtn, 14)) {
      stepTrophyShelfOnce(1);
    } else if (kind === 'swipe') {
      const dx = pt.x - dragStartLogicalXRef.current;
      if (Math.abs(dx) >= 34) {
        stepRoomOnce(dx < 0 ? 1 : -1);
      }
    }
  };

  // Short-landscape mobile fallback (800x360 / 844x390) â€” scrollable, zero clipping, >= 48px touch controls
  if (isShortLandscape) {
    const drill = drillRef.current;
    const interview = interviewRef.current;
    const dance = danceRef.current;
    const charity = charityRef.current;
    const q = interview.questions[interview.questionIndex] ?? interview.questions[0];
    const anyActive = isAnyMiniGameActive();

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Clubhouse Hub"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[48] flex items-center justify-center p-2 bg-[#090d16]/75 pointer-events-auto select-none">
        <div
          className={`w-[min(96vw,540px)] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-3 flex flex-col items-center gap-2 shadow-[0_6px_0_#020617]`}
          style={UNIFIED_CARD_STYLE}>
          {/* Top Header + Status Pills */}
          <div className="w-full flex flex-wrap items-center justify-between gap-1.5">
            <div
              className={`${UNIFIED_CRIMSON_BANNER_CLASS} rounded-xl px-3.5 py-1 text-[18px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase`}
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {cleanClubhouseText('CLUBHOUSE')}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-extrabold uppercase">
              <span className="rounded-full bg-[#0f172a] border border-[#fbbf24] px-2.5 py-0.5 text-[#fbbf24]">
                {cleanClubhouseText(`GOLD: ${formatGoldNumber(profile.goldCoins)}`)}
              </span>
              <span className="rounded-full bg-[#0f172a] border border-[#38bdf8] px-2.5 py-0.5 text-[#38bdf8]">
                {cleanClubhouseText(`MORALE: ${profile.fanMorale}%`)}
              </span>
              {currentRoom.id === 'trophy_room' ? (
                <span className="rounded-full bg-[#0f172a] border border-[#fbbf24] px-2.5 py-0.5 text-[#fbbf24]">
                  {cleanClubhouseText(
                    `TROPHIES: ${getEarnedTrophyCount(profile)} OF ${TOTAL_TROPHIES}`,
                  )}
                </span>
              ) : currentRoom.id === 'charity_snowball_toss' ? (
                <span className="rounded-full bg-[#0f172a] border border-[#fbbf24] px-2.5 py-0.5 text-[#fbbf24]">
                  {cleanClubhouseText(`CHARITY STARS: ${profile.charityStars}`)}
                </span>
              ) : (
                <span
                  className={`rounded-full bg-[#0f172a] border px-2.5 py-0.5 ${
                    profile.nextMatchSkillBoost
                      ? 'border-[#10b981] text-[#10b981]'
                      : 'border-slate-500 text-slate-300'
                  }`}>
                  {cleanClubhouseText(
                    profile.nextMatchSkillBoost
                      ? 'PRO BOOST: +15%'
                      : 'PRO BOOST: READY',
                  )}
                </span>
              )}
            </div>
          </div>

          {/* Room Switcher */}
          <div className="w-full flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous room"
              disabled={anyActive}
              onClick={() => stepRoomOnce(-1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} disabled:opacity-40 flex items-center justify-center cursor-pointer`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="flex-1 min-w-0 text-center">
              <FittedSingleLineText
                text={cleanClubhouseText(
                  `ROOM 0${safeIdx + 1} OF 0${totalRooms} â€¢ ${currentRoom.title}`,
                )}
                align="center"
                minFontSize={14}
                className="text-[17px] font-extrabold text-[#ffffff] uppercase"
                style={crispTextStyle({fontFamily: UI_SANS_FONT})}
              />
            </div>
            <button
              type="button"
              aria-label="Next room"
              disabled={anyActive}
              onClick={() => stepRoomOnce(1)}
              className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} disabled:opacity-40 flex items-center justify-center cursor-pointer`}
              style={UNIFIED_PILL_STYLE}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {currentRoom.id === 'skill_cone_drill' ? (
            <div className="w-full flex flex-col items-center gap-2">
              <canvas
                ref={compactCanvasRef}
                width={456}
                height={350}
                onPointerDown={(e) => {
                  if (drill.phase !== 'ACTIVE') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const lx = 42 + ((e.clientX - rect.left) / Math.max(1, rect.width)) * 456;
                  const ly = 280 + ((e.clientY - rect.top) / Math.max(1, rect.height)) * 350;
                  const idx = hitTestDrillCone(lx, ly, drill.cones, 52);
                  if (idx >= 0) handleTapConeIndex(idx);
                }}
                className="w-full max-w-[320px] h-auto aspect-[456/350] rounded-xl touch-none cursor-pointer"
              />
              {drill.phase === 'IDLE' ? (
                <div className="w-full grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => beginDrillWithDifficulty('standard')}
                    className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[14px] font-extrabold uppercase cursor-pointer px-2`}>
                    {cleanClubhouseText('STANDARD DRILL (FREE)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => beginDrillWithDifficulty('pro_speed')}
                    className="min-h-[48px] rounded-full bg-[#fbbf24] text-[#0f172a] border-2 border-[#0f172a] text-[14px] font-extrabold uppercase cursor-pointer px-2">
                    {cleanClubhouseText('PRO SPEED DRILL (FREE)')}
                  </button>
                </div>
              ) : drill.phase === 'ACTIVE' ? (
                <div className="w-full flex items-center justify-between gap-2 text-[14px] font-extrabold text-[#fbbf24]">
                  <span>{cleanClubhouseText(`TIME ${drill.timeRemaining.toFixed(1)}S`)}</span>
                  <span>{cleanClubhouseText(`SCORE ${drill.score}`)}</span>
                  <span>
                    {cleanClubhouseText(
                      `STREAK ${drill.streak} (${getConeStreakMultiplier(drill.streak)}X)`,
                    )}
                  </span>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-1.5">
                  <div className="text-[14px] font-extrabold text-[#fbbf24]">
                    {cleanClubhouseText(
                      `DRILL COMPLETE! +${drill.lastRewardGold} GOLD & PRO BOOST +15% ACTIVE!`,
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => beginDrillWithDifficulty(drill.difficulty)}
                    className={`w-[220px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}>
                    {cleanClubhouseText('PLAY AGAIN')}
                  </button>
                </div>
              )}
            </div>
          ) : currentRoom.id === 'media_interview' ? (
            <div className="w-full flex flex-col items-center gap-2">
              {interview.phase === 'COMPLETE' ? (
                <div className="w-full flex flex-col items-center gap-2 text-center">
                  <div className="text-[16px] font-extrabold text-[#fbbf24]">
                    {cleanClubhouseText(
                      `INTERVIEW COMPLETE! +${interview.totalGoldEarned} GOLD â€¢ FAN MORALE ${profile.fanMorale}%`,
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleStartFreshInterview}
                    className={`w-[240px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}>
                    {cleanClubhouseText('NEW INTERVIEW')}
                  </button>
                </div>
              ) : interview.phase === 'REACTION' ? (
                <div className="w-full flex flex-col items-center gap-2 text-center">
                  <div className="text-[14px] font-bold text-[#f8fafc]">
                    {interview.reactionText}
                  </div>
                  <div className="text-[14px] font-extrabold text-[#fbbf24]">
                    {interview.reactionRewardText}
                  </div>
                  <button
                    type="button"
                    onClick={handleAdvanceReaction}
                    className={`w-[220px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}>
                    {cleanClubhouseText('NEXT QUESTION')}
                  </button>
                </div>
              ) : (
                <div className="w-full flex flex-col gap-1.5">
                  <div className="text-[14px] font-bold text-[#f8fafc] text-left">
                    {cleanClubhouseText(
                      `Q${interview.questionIndex + 1}/3: ${q.questionText}`,
                    )}
                  </div>
                  {q.choices.map((ch, idx) => (
                    <button
                      key={ch.tone}
                      type="button"
                      onClick={() => handlePickInterviewChoice(idx)}
                      className={`w-full min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} px-3 py-1.5 text-left flex flex-col justify-center cursor-pointer`}
                      style={UNIFIED_PILL_STYLE}>
                      <span className="text-[12px] font-extrabold text-[#fbbf24] uppercase">
                        {cleanClubhouseText(ch.tagLabel)}
                      </span>
                      <span className="text-[13.5px] font-bold text-[#f8fafc]">
                        {cleanClubhouseText(ch.replyText)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : currentRoom.id === 'victory_dance_floor' ? (
            <div className="w-full flex flex-col items-center gap-2">
              <canvas
                ref={compactCanvasRef}
                width={456}
                height={350}
                onPointerDown={() => {
                  if (dance.phase === 'ACTIVE') handleDanceBeatTap();
                }}
                className="w-full max-w-[320px] h-auto aspect-[456/350] rounded-xl touch-none cursor-pointer"
              />
              {dance.phase === 'IDLE' ? (
                <button
                  type="button"
                  onClick={handleStartDanceParty}
                  className={`w-[240px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}>
                  {cleanClubhouseText('START PARTY (FREE)')}
                </button>
              ) : dance.phase === 'ACTIVE' ? (
                <div className="w-full flex flex-col items-center gap-1.5">
                  <div className="w-full flex items-center justify-between gap-2 text-[14px] font-extrabold text-[#fbbf24]">
                    <span>{cleanClubhouseText(`TIME ${dance.timeRemaining.toFixed(1)}S`)}</span>
                    <span>{cleanClubhouseText(`SCORE ${dance.score}`)}</span>
                    <span>{cleanClubhouseText(`MULT ${getDanceMultiplier(dance.streak)}X`)}</span>
                  </div>
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      handleDanceBeatTap();
                    }}
                    className={`w-full min-h-[56px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[18px] font-extrabold uppercase cursor-pointer touch-none`}>
                    {cleanClubhouseText('TAP ON BEAT')}
                  </button>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-1.5">
                  <div className="text-[14px] font-extrabold text-[#fbbf24]">
                    {cleanClubhouseText(
                      `PARTY COMPLETE! +${dance.lastRewardGold} GOLD â€¢ MORALE +${dance.lastActualMoraleSaved}%`,
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleStartDanceParty}
                    className={`w-[220px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}>
                    {cleanClubhouseText('DANCE AGAIN')}
                  </button>
                </div>
              )}
            </div>
          ) : currentRoom.id === 'charity_snowball_toss' ? (
            <div className="w-full flex flex-col items-center gap-2">
              <canvas
                ref={compactCanvasRef}
                width={456}
                height={350}
                onPointerDown={(e) => {
                  if (charity.phase !== 'ACTIVE') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const lx = 42 + ((e.clientX - rect.left) / Math.max(1, rect.width)) * 456;
                  const ly = 280 + ((e.clientY - rect.top) / Math.max(1, rect.height)) * 350;
                  handleCharityTossAtPoint(lx, ly);
                }}
                className="w-full max-w-[320px] h-auto aspect-[456/350] rounded-xl touch-none cursor-pointer"
              />
              {charity.phase === 'IDLE' ? (
                <button
                  type="button"
                  onClick={handleStartCharityToss}
                  className={`w-[240px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}>
                  {cleanClubhouseText('START TOSS (FREE)')}
                </button>
              ) : charity.phase === 'ACTIVE' ? (
                <div className="w-full flex items-center justify-between gap-2 text-[14px] font-extrabold text-[#fbbf24]">
                  <span>{cleanClubhouseText(`TIME ${charity.timeRemaining.toFixed(1)}S`)}</span>
                  <span>{cleanClubhouseText(`GIFTS ${charity.giftsDelivered}`)}</span>
                  <span>{cleanClubhouseText(`SCORE ${charity.score}`)}</span>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-1.5">
                  <div className="text-[14px] font-extrabold text-[#fbbf24]">
                    {cleanClubhouseText(
                      `TOSS COMPLETE! +${charity.lastStarsEarned} CHARITY STARS â€¢ +${charity.lastRewardGold} GOLD`,
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleStartCharityToss}
                    className={`w-[220px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}>
                    {cleanClubhouseText('TOSS AGAIN')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-full flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Previous trophy shelf"
                  onClick={() => stepTrophyShelfOnce(-1)}
                  className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center cursor-pointer`}
                  style={UNIFIED_PILL_STYLE}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div className="flex-1 min-w-0 text-center">
                  <FittedSingleLineText
                    text={cleanClubhouseText(
                      `${TROPHY_SHELF_TITLES[trophyShelfRef.current] ?? 'SHELF 01 OF 04'} â€¢ TROPHIES: ${getEarnedTrophyCount(profile)} OF ${TOTAL_TROPHIES}`,
                    )}
                    align="center"
                    minFontSize={13}
                    className="text-[14px] font-extrabold text-[#fbbf24] uppercase"
                    style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                  />
                </div>
                <button
                  type="button"
                  aria-label="Next trophy shelf"
                  onClick={() => stepTrophyShelfOnce(1)}
                  className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} flex items-center justify-center cursor-pointer`}
                  style={UNIFIED_PILL_STYLE}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <canvas
                ref={compactCanvasRef}
                width={468}
                height={268}
                className="w-full max-w-[380px] h-auto aspect-[468/268] rounded-xl"
              />
              <div className="w-full grid grid-cols-2 gap-1.5">
                {buildLifetimeCareerStats(profile).map((st) => (
                  <div
                    key={st.id}
                    className="rounded-xl bg-[#0b1220] border border-[#fbbf24]/70 px-2.5 py-1.5 text-center">
                    <div
                      className="text-[14px] font-extrabold text-[#f8fafc] uppercase"
                      style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                      {st.label}
                    </div>
                    <div
                      className="text-[16px] font-extrabold uppercase"
                      style={{...crispTextStyle({fontFamily: UI_SANS_FONT}), color: st.valueColor}}>
                      {st.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            ref={doneBtnRef}
            type="button"
            autoFocus
            onClick={fireDoneOnce}
            className={`w-[220px] min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[18px] font-extrabold tracking-wide uppercase cursor-pointer`}
            style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
            {cleanClubhouseText('DONE')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Clubhouse Hub"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[48] flex items-center justify-center pointer-events-none select-none">
      <div
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
          WebkitTouchCallout: 'none',
        }}>
        <canvas
          ref={hubCanvasRef}
          width={540}
          height={960}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          onLostPointerCapture={handleCanvasPointerUp}
          onContextMenu={(e) => e.preventDefault()}
          className="block w-full h-full touch-none cursor-pointer"
        />
        <button
          ref={doneBtnRef}
          type="button"
          autoFocus
          aria-label="Done"
          onClick={fireDoneOnce}
          className="sr-only">
          DONE
        </button>
      </div>
    </div>
  );
};


// ============================================================================
// SESSION 15A: PROGRESSION-LOCKED 9:16 `MOVIE THEATER` OVERLAY (`STATE_MOVIE_THEATER`)
// 26 Story Reels (5 Prologue + 20 Season Finales + 1 Holiday Cup Finale)
// + 4 Special Golden Grand Endings â€¢ CinemaCameraDirector + Bouncing Karaoke
// ============================================================================

export interface MovieTheaterOverlayProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  profile: ProfileSave;
  category: TheaterCategoryId;
  reelIndex: number;
  onChangeCategory: (nextCat: TheaterCategoryId) => void;
  onChangeReelIndex: (nextIndex: number) => void;
  onMarkReelWatched: (reelId: string) => void;
  onLaunchUnlockStage?: (reel: MovieTheaterReelSpec) => void;
  onPlayingChange: (playing: boolean, trackId: SoundtrackId | null) => void;
  onDone: () => void;
  doneBtnRef?: React.RefObject<HTMLButtonElement>;
  keyboardActive?: boolean;
}

export const MovieTheaterOverlay: React.FC<MovieTheaterOverlayProps> = ({
  canvasRef,
  profile,
  category,
  reelIndex,
  onChangeCategory,
  onChangeReelIndex,
  onMarkReelWatched,
  onLaunchUnlockStage,
  onPlayingChange,
  onDone,
  doneBtnRef,
  keyboardActive = true,
}) => {
  const theaterCanvasRef = useRef<HTMLCanvasElement>(null);
  const compactPlayerCanvasRef = useRef<HTMLCanvasElement>(null);

  const [mode, setMode] = useState<'BROWSER' | 'PLAYING'>('BROWSER');
  const modeRef = useRef<'BROWSER' | 'PLAYING'>('BROWSER');
  modeRef.current = mode;

  const [, setCompactTick] = useState(0);
  const [isShortLandscape, setIsShortLandscape] = useState(
    () => typeof window !== 'undefined' && window.innerHeight <= 450,
  );

  useLayoutEffect(() => {
    const syncOrientation = () => {
      setIsShortLandscape(window.innerHeight <= 450);
    };
    syncOrientation();
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
    };
  }, [canvasRef]);

  const categoryReels = getTheaterReelsByCategory(category);
  const safeCount = Math.max(1, categoryReels.length);
  const safeIdx = ((reelIndex % safeCount) + safeCount) % safeCount;
  const activeReel = categoryReels[safeIdx] ?? categoryReels[0];

  const profileRef = useRef(profile);
  profileRef.current = profile;
  const categoryRef = useRef(category);
  categoryRef.current = category;
  const reelIdxRef = useRef(safeIdx);
  reelIdxRef.current = safeIdx;

  const playerSessionRef = useRef<TheaterPlayerSession | null>(null);
  const theaterTimeRef = useRef(0);
  const pressedControlRef = useRef<string | null>(null);
  const lockedShakeTimerRef = useRef(0);
  const dragOffsetXRef = useRef(0);

  const activePointerIdRef = useRef<number | null>(null);
  const pressKindRef = useRef<string | null>(null);
  const dragStartLogicalXRef = useRef(0);
  const lastStepMsRef = useRef(0);
  const lastActionMsRef = useRef(0);

  const onPlayingChangeRef = useRef(onPlayingChange);
  onPlayingChangeRef.current = onPlayingChange;

  const exitReelPlayback = useCallback(() => {
    playerSessionRef.current = null;
    modeRef.current = 'BROWSER';
    setMode('BROWSER');
    onPlayingChangeRef.current(false, null);
    setCompactTick((v) => v + 1);
  }, []);

  useEffect(() => {
    return () => {
      onPlayingChangeRef.current(false, null);
    };
  }, []);

  const stepReelOnce = useCallback(
    (delta: number) => {
      const list = getTheaterReelsByCategory(categoryRef.current);
      if (list.length <= 1) return;
      const now = performance.now();
      if (now - lastStepMsRef.current < 90) return;
      lastStepMsRef.current = now;
      soundEngine.playCarouselTap();
      const next = (reelIdxRef.current + delta + list.length) % list.length;
      onChangeReelIndex(next);
    },
    [onChangeReelIndex],
  );

  const selectCategoryOnce = useCallback(
    (nextCat: TheaterCategoryId) => {
      if (nextCat === categoryRef.current) return;
      soundEngine.playCarouselTap();
      onChangeCategory(nextCat);
      onChangeReelIndex(0);
    },
    [onChangeCategory, onChangeReelIndex],
  );

  const startWatchingActiveReel = useCallback(() => {
    const now = performance.now();
    if (now - lastActionMsRef.current < 200) return;
    lastActionMsRef.current = now;

    const list = getTheaterReelsByCategory(categoryRef.current);
    const reel = list[reelIdxRef.current] ?? list[0];
    if (!reel) return;

    const unlocked = (profileRef.current.unlockedReels ?? []).includes(reel.id);
    if (!unlocked) {
      if (onLaunchUnlockStage) {
        soundEngine.unlock();
        soundEngine.playPrimaryCtaChime();
        onLaunchUnlockStage(reel);
        return;
      }
      lockedShakeTimerRef.current = 0.42;
      soundEngine.playInsufficientGoldBuzz();
      return;
    }

    soundEngine.unlock();
    soundEngine.playPrimaryCtaChime();
    onMarkReelWatched(reel.id);
    playerSessionRef.current = createTheaterPlayerSession(reel);
    if (reel.beats[0]?.triggerChime) {
      soundEngine.playMidnightClockChimes();
    }
    modeRef.current = 'PLAYING';
    setMode('PLAYING');
    onPlayingChangeRef.current(true, reel.trackId);
    setCompactTick((v) => v + 1);
  }, [onLaunchUnlockStage, onMarkReelWatched]);

  const togglePausePlayback = useCallback(() => {
    const session = playerSessionRef.current;
    if (!session) return;
    soundEngine.playCarouselTap();
    session.paused = !session.paused;
    setCompactTick((v) => v + 1);
  }, []);

  const advancePlaybackBeat = useCallback(() => {
    const session = playerSessionRef.current;
    if (!session || session.paused) return;
    soundEngine.playCarouselTap();
    const done = advanceTheaterPlayerBeat(session, {
      onTriggerChime: () => soundEngine.playMidnightClockChimes(),
    });
    if (done) {
      exitReelPlayback();
    } else {
      setCompactTick((v) => v + 1);
    }
  }, [exitReelPlayback]);

  const fireDoneOnce = useCallback(() => {
    const now = performance.now();
    if (now - lastActionMsRef.current < 200) return;
    lastActionMsRef.current = now;
    onDone();
  }, [onDone]);

  // Keyboard shortcuts (Escape skips reel cleanly back to browser first!)
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

      if (modeRef.current === 'PLAYING') {
        if (e.key === 'Escape' || e.code === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          soundEngine.playPrimaryCtaChime();
          exitReelPlayback();
          return;
        }
        if (e.key === ' ' || e.code === 'Space') {
          e.preventDefault();
          togglePausePlayback();
          return;
        }
        if (e.key === 'Enter' || e.code === 'Enter') {
          e.preventDefault();
          advancePlaybackBeat();
          return;
        }
        return;
      }

      if (e.key === 'ArrowLeft' || e.code === 'ArrowLeft') {
        e.preventDefault();
        stepReelOnce(-1);
      } else if (e.key === 'ArrowRight' || e.code === 'ArrowRight') {
        e.preventDefault();
        stepReelOnce(1);
      } else if (e.key === 'ArrowUp' || e.code === 'ArrowUp') {
        e.preventDefault();
        const idx = THEATER_CATEGORIES.findIndex(
          (c) => c.id === categoryRef.current,
        );
        const nextCat =
          THEATER_CATEGORIES[
            (idx - 1 + THEATER_CATEGORIES.length) % THEATER_CATEGORIES.length
          ].id;
        selectCategoryOnce(nextCat);
      } else if (e.key === 'ArrowDown' || e.code === 'ArrowDown') {
        e.preventDefault();
        const idx = THEATER_CATEGORIES.findIndex(
          (c) => c.id === categoryRef.current,
        );
        const nextCat =
          THEATER_CATEGORIES[(idx + 1) % THEATER_CATEGORIES.length].id;
        selectCategoryOnce(nextCat);
      } else if (e.key === 'Enter' || e.code === 'Enter') {
        const activeEl = document.activeElement;
        if (
          activeEl instanceof HTMLButtonElement &&
          activeEl !== doneBtnRef?.current
        ) {
          return;
        }
        e.preventDefault();
        startWatchingActiveReel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [
    advancePlaybackBeat,
    doneBtnRef,
    exitReelPlayback,
    keyboardActive,
    selectCategoryOnce,
    startWatchingActiveReel,
    stepReelOnce,
    togglePausePlayback,
  ]);

  // 60 FPS animation loop driving Browser Marquee & Live 2D Cinema Player
  useEffect(() => {
    let raf = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      theaterTimeRef.current += dt;
      if (lockedShakeTimerRef.current > 0) {
        lockedShakeTimerRef.current = Math.max(
          0,
          lockedShakeTimerRef.current - dt,
        );
      }

      const session = playerSessionRef.current;
      if (modeRef.current === 'PLAYING' && session) {
        stepTheaterPlayerSession(session, dt, {
          onTriggerChime: () => soundEngine.playMidnightClockChimes(),
        });
        if (session.finished) {
          exitReelPlayback();
        }
      }

      if (!isShortLandscape) {
        const canvas = theaterCanvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const tw = Math.floor(540 * dpr);
            const th = Math.floor(960 * dpr);
            if (canvas.width !== tw || canvas.height !== th) {
              canvas.width = tw;
              canvas.height = th;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (modeRef.current === 'PLAYING' && playerSessionRef.current) {
              renderMovieTheaterPlayer(
                ctx,
                playerSessionRef.current,
                profileRef.current,
                pressedControlRef.current,
              );
            } else {
              renderMovieTheaterBrowser(ctx, {
                mode: 'BROWSER',
                category: categoryRef.current,
                reelIndex: reelIdxRef.current,
                profile: profileRef.current,
                time: theaterTimeRef.current,
                pressedControl: pressedControlRef.current,
                lockedShakeTimer: lockedShakeTimerRef.current,
                dragOffsetX: dragOffsetXRef.current,
                player: null,
              });
            }
          }
        }
      } else if (modeRef.current === 'PLAYING' && playerSessionRef.current) {
        const canvas = compactPlayerCanvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const tw = Math.floor(540 * dpr);
            const th = Math.floor(960 * dpr);
            if (canvas.width !== tw || canvas.height !== th) {
              canvas.width = tw;
              canvas.height = th;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            renderMovieTheaterPlayer(
              ctx,
              playerSessionRef.current,
              profileRef.current,
              pressedControlRef.current,
            );
          }
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [exitReelPlayback, isShortLandscape]);

  const mapPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const el = theaterCanvasRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return clientToLogical(e.clientX, e.clientY, rect);
  };

  const handleCanvasPointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const pt = mapPointer(e);
    if (!pt) return;

    if (modeRef.current === 'PLAYING') {
      const pLayout = getTheaterPlayerHitLayout();
      if (hitTestTheaterRect(pt.x, pt.y, pLayout.pauseButton, 6)) {
        activePointerIdRef.current = e.pointerId;
        pressKindRef.current = 'pause';
        pressedControlRef.current = 'pause';
        return;
      }
      if (hitTestTheaterRect(pt.x, pt.y, pLayout.skipButton, 6)) {
        activePointerIdRef.current = e.pointerId;
        pressKindRef.current = 'skip';
        pressedControlRef.current = 'skip';
        return;
      }
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'advance';
      return;
    }

    const bLayout = getTheaterBrowserHitLayout();
    for (const tab of bLayout.tabBtns) {
      if (hitTestTheaterRect(pt.x, pt.y, tab.rect, 4)) {
        activePointerIdRef.current = e.pointerId;
        pressKindRef.current = `tab_${tab.id}`;
        pressedControlRef.current = `tab_${tab.id}`;
        return;
      }
    }
    if (hitTestTheaterRect(pt.x, pt.y, bLayout.watchCta, 6)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'watch';
      pressedControlRef.current = 'watch';
      return;
    }
    if (hitTestTheaterRect(pt.x, pt.y, bLayout.doneButton, 6)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'done';
      pressedControlRef.current = 'done';
      return;
    }
    if (hitTestTheaterRect(pt.x, pt.y, bLayout.prevArrow, 10)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'prev';
      pressedControlRef.current = 'prev';
      return;
    }
    if (hitTestTheaterRect(pt.x, pt.y, bLayout.nextArrow, 10)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'next';
      pressedControlRef.current = 'next';
      return;
    }
    if (hitTestTheaterRect(pt.x, pt.y, bLayout.panel, 0)) {
      activePointerIdRef.current = e.pointerId;
      pressKindRef.current = 'swipe';
      dragStartLogicalXRef.current = pt.x;
      dragOffsetXRef.current = 0;
      if (e.currentTarget.isConnected) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture failures
        }
      }
    }
  };

  const handleCanvasPointerMove = (
    e: React.PointerEvent<HTMLCanvasElement>,
  ) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = mapPointer(e);
    if (!pt) return;
    if (pressKindRef.current === 'swipe') {
      const dx = pt.x - dragStartLogicalXRef.current;
      dragOffsetXRef.current = Math.max(-24, Math.min(24, dx * 0.35));
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const kind = pressKindRef.current;
    const pt = mapPointer(e);

    activePointerIdRef.current = null;
    pressKindRef.current = null;
    pressedControlRef.current = null;
    dragOffsetXRef.current = 0;

    if (
      typeof e.currentTarget.releasePointerCapture === 'function' &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    if (!pt || e.type === 'pointercancel') return;

    if (modeRef.current === 'PLAYING') {
      const pLayout = getTheaterPlayerHitLayout();
      if (kind === 'pause' && hitTestTheaterRect(pt.x, pt.y, pLayout.pauseButton, 14)) {
        togglePausePlayback();
      } else if (kind === 'skip' && hitTestTheaterRect(pt.x, pt.y, pLayout.skipButton, 14)) {
        soundEngine.playPrimaryCtaChime();
        exitReelPlayback();
      } else if (kind === 'advance') {
        advancePlaybackBeat();
      }
      return;
    }

    const bLayout = getTheaterBrowserHitLayout();
    if (kind && kind.startsWith('tab_')) {
      const tabId = kind.slice(4) as TheaterCategoryId;
      const found = bLayout.tabBtns.find((t) => t.id === tabId);
      if (found && hitTestTheaterRect(pt.x, pt.y, found.rect, 10)) {
        selectCategoryOnce(tabId);
      }
    } else if (kind === 'watch' && hitTestTheaterRect(pt.x, pt.y, bLayout.watchCta, 14)) {
      startWatchingActiveReel();
    } else if (kind === 'done' && hitTestTheaterRect(pt.x, pt.y, bLayout.doneButton, 14)) {
      fireDoneOnce();
    } else if (kind === 'prev' && hitTestTheaterRect(pt.x, pt.y, bLayout.prevArrow, 16)) {
      stepReelOnce(-1);
    } else if (kind === 'next' && hitTestTheaterRect(pt.x, pt.y, bLayout.nextArrow, 16)) {
      stepReelOnce(1);
    } else if (kind === 'swipe') {
      const dx = pt.x - dragStartLogicalXRef.current;
      if (Math.abs(dx) >= 34) {
        stepReelOnce(dx < 0 ? 1 : -1);
      }
    }
  };

  // Short-landscape mobile fallback (<= 450px height): zero clipping, scrollable, >= 48px buttons
  if (isShortLandscape) {
    const counts = countUnlockedReelsAndEndings(profile.unlockedReels ?? []);
    const isUnlocked = (profile.unlockedReels ?? []).includes(activeReel.id);
    const session = playerSessionRef.current;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Movie Theater"
        data-overlay-container=""
        data-playground-modal="true"
        className="fixed inset-0 z-[48] flex items-center justify-center p-2 bg-[#090d16]/78 pointer-events-auto select-none">
        <div
          className={`w-[min(96vw,540px)] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-3 flex flex-col items-center gap-2 shadow-[0_6px_0_#020617]`}
          style={UNIFIED_CARD_STYLE}>
          {mode === 'PLAYING' && session ? (
            <>
              <canvas
                ref={compactPlayerCanvasRef}
                width={540}
                height={960}
                onClick={advancePlaybackBeat}
                className="max-h-[240px] w-auto aspect-[9/16] rounded-xl cursor-pointer"
              />
              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={togglePausePlayback}
                  className={`min-h-[48px] rounded-full ${
                    session.paused ? PRIMARY_EMERALD_CTA_CLASS : UNIFIED_PILL_CLASS
                  } text-[16px] font-extrabold text-[#ffffff] uppercase cursor-pointer`}
                  style={
                    session.paused
                      ? crispTextStyle({fontFamily: UI_SANS_FONT})
                      : crispTextStyle({...UNIFIED_PILL_STYLE, fontFamily: UI_SANS_FONT})
                  }>
                  {cleanCinemaText(session.paused ? 'RESUME' : 'PAUSE')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPrimaryCtaChime();
                    exitReelPlayback();
                  }}
                  className={`min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} text-[16px] font-extrabold text-[#fbbf24] uppercase cursor-pointer`}
                  style={crispTextStyle({
                    ...UNIFIED_PILL_STYLE,
                    fontFamily: UI_SANS_FONT,
                  })}>
                  {cleanCinemaText('SKIP')}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="w-full flex flex-wrap items-center justify-between gap-1.5">
                <div
                  className={`${UNIFIED_CRIMSON_BANNER_CLASS} rounded-xl px-3.5 py-1 text-[18px] leading-none font-extrabold text-[#ffffff] uppercase`}
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                  {cleanCinemaText('MOVIE THEATER')}
                </div>
                <div className="flex items-center gap-1.5 text-[13px] font-extrabold uppercase">
                  <span className="rounded-full bg-[#0f172a] border border-[#fbbf24] px-2.5 py-0.5 text-[#fbbf24]">
                    {cleanCinemaText(`REELS: ${counts.unlockedStoryReels} OF ${TOTAL_STORY_REELS}`)}
                  </span>
                  <span className="rounded-full bg-[#0f172a] border border-[#fbbf24] px-2.5 py-0.5 text-[#ffffff]">
                    {cleanCinemaText(`ENDINGS: ${counts.unlockedGrandEndings} OF ${TOTAL_GRAND_ENDINGS}`)}
                  </span>
                </div>
              </div>

              <div className="w-full grid grid-cols-4 gap-1.5">
                {THEATER_CATEGORIES.map((tab) => {
                  const active = tab.id === category;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => selectCategoryOnce(tab.id)}
                      className={`min-h-[40px] rounded-xl border-2 px-1 text-[13px] font-extrabold uppercase cursor-pointer ${
                        active
                          ? tab.id === 'endings'
                            ? 'bg-[#ef4444] text-[#ffffff] border-[#fbbf24]'
                            : 'bg-[#10b981] text-[#ffffff] border-[#0f172a]'
                          : 'bg-[#0f172a] text-[#fbbf24] border-[#fbbf24]/70'
                      }`}
                      style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="w-full flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Previous reel"
                  disabled={safeCount <= 1}
                  onClick={() => stepReelOnce(-1)}
                  className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} disabled:opacity-40 flex items-center justify-center cursor-pointer`}
                  style={UNIFIED_PILL_STYLE}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M15.5 4.5L7.5 12L15.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <div className="flex-1 min-w-0 text-center">
                  <FittedSingleLineText
                    text={activeReel.title}
                    align="center"
                    minFontSize={14}
                    className="text-[17px] font-extrabold text-[#ffffff] uppercase"
                    style={crispTextStyle({fontFamily: UI_SANS_FONT})}
                  />
                  <div className="text-[13.5px] font-bold text-[#cbd5e1] mt-0.5">
                    {isUnlocked ? activeReel.synopsis : activeReel.unlockRequirement}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Next reel"
                  disabled={safeCount <= 1}
                  onClick={() => stepReelOnce(1)}
                  className={`shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-xl ${UNIFIED_PILL_CLASS} disabled:opacity-40 flex items-center justify-center cursor-pointer`}
                  style={UNIFIED_PILL_STYLE}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M8.5 4.5L16.5 12L8.5 19.5" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <div className="w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={startWatchingActiveReel}
                  className={`min-h-[48px] rounded-full text-[16px] font-extrabold uppercase cursor-pointer ${
                    isUnlocked
                      ? PRIMARY_EMERALD_CTA_CLASS
                      : `${UNIFIED_PILL_CLASS} text-[#fbbf24]`
                  }`}
                  style={
                    isUnlocked
                      ? crispTextStyle({fontFamily: UI_SANS_FONT})
                      : crispTextStyle({...UNIFIED_PILL_STYLE, fontFamily: UI_SANS_FONT})
                  }>
                  {cleanCinemaText(
                    isUnlocked
                      ? 'WATCH REEL'
                      : getTheaterReelUnlockLaunch(activeReel).ctaLabel,
                  )}
                </button>
                <button
                  ref={doneBtnRef}
                  type="button"
                  autoFocus
                  onClick={fireDoneOnce}
                  className={`min-h-[48px] rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[16px] font-extrabold uppercase cursor-pointer`}
                  style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
                  {cleanCinemaText('DONE')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Movie Theater"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[48] flex items-center justify-center pointer-events-none select-none">
      <div
        className="relative overflow-hidden pointer-events-auto touch-none"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          touchAction: 'none',
          WebkitTouchCallout: 'none',
        }}>
        <canvas
          ref={theaterCanvasRef}
          width={540}
          height={960}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          onLostPointerCapture={handleCanvasPointerUp}
          onContextMenu={(e) => e.preventDefault()}
          className="block w-full h-full touch-none cursor-pointer"
        />
        <button
          ref={doneBtnRef}
          type="button"
          autoFocus
          aria-label="Done"
          onClick={fireDoneOnce}
          className="sr-only">
          DONE
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// HOTFIX 16D-1: CONSOLIDATED `MATCH SETUP` ICON & MODAL OVERLAY
// Merges NORTH WIND, WINGMAN ASSIST, and KICK FOOT into one clean setup screen.
// ============================================================================

export const MatchSetupIcon: React.FC = () => (
  <svg width="72" height="58" viewBox="0 0 72 58" fill="none" aria-hidden="true">
    {/* Wind Swirl */}
    <path
      d="M8 19H38C42.5 19 45.5 16 45.5 12C45.5 8.5 42.5 6 39 6C36 6 33.8 8 33.8 10.6"
      stroke="#0f172a"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M8 19H38C42.5 19 45.5 16 45.5 12C45.5 8.5 42.5 6 39 6C36 6 33.8 8 33.8 10.6"
      stroke="#38bdf8"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M6 29H34"
      stroke="#0f172a"
      strokeWidth="6"
      strokeLinecap="round"
    />
    <path
      d="M6 29H34"
      stroke="#e0f2fe"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Tactical Setup Gear / Compass */}
    <circle
      cx="49"
      cy="34"
      r="16"
      fill="#0f172a"
      stroke="#fbbf24"
      strokeWidth="2.8"
    />
    <circle
      cx="49"
      cy="34"
      r="9"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <circle cx="49" cy="34" r="3.4" fill="#ffffff" />
    {/* Boot / Wingman Accent Spark */}
    <path
      d="M14 43H28L31 49H11L14 43Z"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
  </svg>
);

export interface MatchSetupOverlayProps {
  northWindOn: boolean;
  wingmanAssistOn: boolean;
  dominantFoot: DominantFoot;
  onToggleNorthWind: () => void;
  onToggleWingmanAssist: () => void;
  onCycleDominantFoot: () => void;
  onDone: () => void;
  doneBtnRef?: React.RefObject<HTMLButtonElement | null>;
  keyboardActive?: boolean;
}

export const MatchSetupOverlay: React.FC<MatchSetupOverlayProps> = ({
  northWindOn,
  wingmanAssistOn,
  dominantFoot,
  onToggleNorthWind,
  onToggleWingmanAssist,
  onCycleDominantFoot,
  onDone,
  doneBtnRef,
  keyboardActive = true,
}) => {
  useEffect(() => {
    if (!keyboardActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === 'Escape' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onDone();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [keyboardActive, onDone]);

  const footLabel = formatDominantFootLabel(dominantFoot);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Match Setup"
      data-overlay-container=""
      data-playground-modal="true"
      className="fixed inset-0 z-[48] flex items-center justify-center px-3 pt-[76px] pb-3 [@media(max-height:450px)]:pt-2 bg-[#090d16]/76 pointer-events-auto select-none">
      <div
        className={`w-[min(94vw,440px)] ${UNIFIED_CARD_CLASS} rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-3.5 shadow-[0_8px_0_#020617]`}
        style={UNIFIED_CARD_STYLE}>
        {/* Crimson Crest Banner */}
        <div
          className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-6 py-2`}>
          <div className="absolute inset-x-4 top-1 h-1 rounded-full bg-white/25 pointer-events-none" />
          <h2
            className="text-[24px] leading-none font-extrabold tracking-wider text-[#ffffff] uppercase"
            style={bannerTextStyle()}>
            MATCH SETUP
          </h2>
        </div>

        {/* Gold Subtitle Pill */}
        <div
          className="rounded-full bg-[#0f172a] border-2 border-[#fbbf24] px-4 py-1 text-[14px] leading-none font-extrabold text-[#fbbf24] uppercase tracking-[0.04em]"
          style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
          RULES &amp; WIND
        </div>

        {/* Three >= 48px Touch Toggle Rows */}
        <div className="w-full flex flex-col gap-3 mt-1">
          <button
            type="button"
            onClick={onToggleNorthWind}
            className={`w-full min-h-[54px] rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-transform active:translate-y-0.5 ${
              northWindOn
                ? 'bg-[#0f172a] border-[#10b981]'
                : 'bg-[#0f172a] border-[#fbbf24]'
            }`}
            style={{
              boxShadow: '0 4px 0 #020617',
              fontFamily: UI_SANS_FONT,
            }}>
            <span
              className="text-[16px] font-extrabold text-[#ffffff] uppercase tracking-[0.02em]"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {`NORTH WIND: ${northWindOn ? 'ON' : 'OFF'}`}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[14px] leading-none font-extrabold uppercase border border-[#0f172a] ${
                northWindOn
                  ? 'bg-[#10b981] text-[#ffffff]'
                  : 'bg-[#1e293b] text-[#fbbf24]'
              }`}>
              {northWindOn ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleWingmanAssist}
            className={`w-full min-h-[54px] rounded-2xl border-2 px-4 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-transform active:translate-y-0.5 ${
              wingmanAssistOn
                ? 'bg-[#0f172a] border-[#10b981]'
                : 'bg-[#0f172a] border-[#fbbf24]'
            }`}
            style={{
              boxShadow: '0 4px 0 #020617',
              fontFamily: UI_SANS_FONT,
            }}>
            <span
              className="text-[16px] font-extrabold text-[#ffffff] uppercase tracking-[0.02em]"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {`WINGMAN ASSIST: ${wingmanAssistOn ? 'ON' : 'OFF'}`}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[14px] leading-none font-extrabold uppercase border border-[#0f172a] ${
                wingmanAssistOn
                  ? 'bg-[#10b981] text-[#ffffff]'
                  : 'bg-[#1e293b] text-[#fbbf24]'
              }`}>
              {wingmanAssistOn ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onCycleDominantFoot}
            className="w-full min-h-[54px] rounded-2xl border-2 border-[#fbbf24] bg-[#0f172a] px-4 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-transform active:translate-y-0.5"
            style={{
              boxShadow: '0 4px 0 #020617',
              fontFamily: UI_SANS_FONT,
            }}>
            <span
              className="text-[16px] font-extrabold text-[#ffffff] uppercase tracking-[0.02em]"
              style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
              {`KICK FOOT: ${footLabel}`}
            </span>
            <span className="rounded-full px-3 py-1 text-[14px] leading-none font-extrabold uppercase bg-[#fbbf24] text-[#0f172a] border border-[#0f172a]">
              {footLabel}
            </span>
          </button>
        </div>

        {/* Emerald DONE CTA */}
        <button
          ref={doneBtnRef}
          type="button"
          autoFocus
          onClick={onDone}
          className={`w-full min-h-[52px] mt-1 rounded-full ${PRIMARY_EMERALD_CTA_CLASS} text-[19px] leading-none font-extrabold uppercase tracking-[0.04em] cursor-pointer`}
          style={crispTextStyle({fontFamily: UI_SANS_FONT})}>
          DONE
        </button>
      </div>
    </div>
  );
};
