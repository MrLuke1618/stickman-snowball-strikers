// ============================================================================
// SESSION 14C: CLUBHOUSE ROOM 05 (`TROPHY ROOM` & LIFETIME CAREER GALLERY)
// ============================================================================
// - Completes the 5-Room Clubhouse Hub (`ROOM 05 OF 05`) strictly inside the
//   540x960 Clubhouse Panel (`x: 20, y: 198, w: 500, h: 672`) below the 76px
//   YouTube safe zone.
// - Showcases all 22 canonical trophies across 4 curated illuminated shelves
//   with dedicated `<` / `>` shelf paging controls (`SHELF 01 OF 04`..`04`):
//     Shelf 01: ROAD TO 2027, 2027 HOLIDAY CUP, SEASON 01 to SEASON 04
//     Shelf 02: SEASON 05 to SEASON 10
//     Shelf 03: SEASON 11 to SEASON 16
//     Shelf 04: SEASON 17 to SEASON 20 CHAMPION
// - Paired with the Unified Lifetime Career Stats Card (`y: 608..854`) showing
//   TOTAL GOALS, BEST STREAK, TOTAL STARS (X OF 1200), FAN MORALE, CHARITY
//   STARS, and ITEMS UNLOCKED (X OF 110) in crisp `14px+` bold `UI_SANS_FONT`.
// - Strict B2 clear English, ZERO special characters (`-`, `—`, `–`, `*`),
//   ZERO `"..."` / `"…"` truncation via `cleanTrophyText()` + `drawFittedText()`.
// ============================================================================

import {sanitizeStoryText} from '../../RealmOneStoryData';
import {computeCareerModeStars, ProfileSave} from '../../SaveVault';
import {
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';
import {formatGoldNumber} from './EconomySystem';
import {loadoutSyncManager} from './LoadoutSyncManager';

export function cleanTrophyText(raw: string): string {
  return sanitizeStoryText(raw)
    .replace(/\u2026/g, ' ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export type TrophyVisualStyle =
  | 'PROLOGUE_LANTERN'
  | 'GRAND_HOLIDAY_CUP'
  | 'REALM_1_ALPINE'
  | 'REALM_1_FINALE'
  | 'REALM_2_GINGERBREAD'
  | 'REALM_2_FINALE'
  | 'REALM_3_AURORA'
  | 'REALM_3_FINALE'
  | 'REALM_4_CITADEL'
  | 'ETERNAL_CITADEL_2027';

export interface TrophyDefinition {
  id: string;
  shelfIndex: number; // 0..3
  title: string;
  earnedFallbackBadge: string;
  style: TrophyVisualStyle;
  seasonNumber?: number;
  emblemTag: string;
}

export const TOTAL_TROPHIES = 22;
export const TOTAL_TROPHY_SHELVES = 4;

export const TROPHY_SHELF_TITLES: readonly string[] = [
  'SHELF 01 OF 04',
  'SHELF 02 OF 04',
  'SHELF 03 OF 04',
  'SHELF 04 OF 04',
];

export const TROPHY_CATALOG: readonly TrophyDefinition[] = [
  // Shelf 01 (6): Road to 2027, 2027 Holiday Cup, Seasons 01 to 04 (Alpine Snow Town)
  {
    id: 'road_to_2027',
    shelfIndex: 0,
    title: 'ROAD TO 2027',
    earnedFallbackBadge: 'PROLOGUE',
    style: 'PROLOGUE_LANTERN',
    emblemTag: '27',
  },
  {
    id: 'holiday_cup_2027',
    shelfIndex: 0,
    title: '2027 HOLIDAY CUP',
    earnedFallbackBadge: 'CHAMPION',
    style: 'GRAND_HOLIDAY_CUP',
    emblemTag: 'CUP',
  },
  {
    id: 'season_01',
    shelfIndex: 0,
    title: 'SEASON 01 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_1_ALPINE',
    seasonNumber: 1,
    emblemTag: 'S01',
  },
  {
    id: 'season_02',
    shelfIndex: 0,
    title: 'SEASON 02 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_1_ALPINE',
    seasonNumber: 2,
    emblemTag: 'S02',
  },
  {
    id: 'season_03',
    shelfIndex: 0,
    title: 'SEASON 03 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_1_ALPINE',
    seasonNumber: 3,
    emblemTag: 'S03',
  },
  {
    id: 'season_04',
    shelfIndex: 0,
    title: 'SEASON 04 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_1_ALPINE',
    seasonNumber: 4,
    emblemTag: 'S04',
  },

  // Shelf 02 (6): Season 05 Alpine Finale + Seasons 06 to 10 Gingerbread Kingdom
  {
    id: 'season_05',
    shelfIndex: 1,
    title: 'SEASON 05 TROPHY',
    earnedFallbackBadge: 'CHAMPION',
    style: 'REALM_1_FINALE',
    seasonNumber: 5,
    emblemTag: 'S05',
  },
  {
    id: 'season_06',
    shelfIndex: 1,
    title: 'SEASON 06 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_2_GINGERBREAD',
    seasonNumber: 6,
    emblemTag: 'S06',
  },
  {
    id: 'season_07',
    shelfIndex: 1,
    title: 'SEASON 07 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_2_GINGERBREAD',
    seasonNumber: 7,
    emblemTag: 'S07',
  },
  {
    id: 'season_08',
    shelfIndex: 1,
    title: 'SEASON 08 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_2_GINGERBREAD',
    seasonNumber: 8,
    emblemTag: 'S08',
  },
  {
    id: 'season_09',
    shelfIndex: 1,
    title: 'SEASON 09 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_2_GINGERBREAD',
    seasonNumber: 9,
    emblemTag: 'S09',
  },
  {
    id: 'season_10',
    shelfIndex: 1,
    title: 'SEASON 10 TROPHY',
    earnedFallbackBadge: 'CHAMPION',
    style: 'REALM_2_FINALE',
    seasonNumber: 10,
    emblemTag: 'S10',
  },

  // Shelf 03 (6): Seasons 11 to 15 Aurora Glacier Fjord + Season 16 Citadel
  {
    id: 'season_11',
    shelfIndex: 2,
    title: 'SEASON 11 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_3_AURORA',
    seasonNumber: 11,
    emblemTag: 'S11',
  },
  {
    id: 'season_12',
    shelfIndex: 2,
    title: 'SEASON 12 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_3_AURORA',
    seasonNumber: 12,
    emblemTag: 'S12',
  },
  {
    id: 'season_13',
    shelfIndex: 2,
    title: 'SEASON 13 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_3_AURORA',
    seasonNumber: 13,
    emblemTag: 'S13',
  },
  {
    id: 'season_14',
    shelfIndex: 2,
    title: 'SEASON 14 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_3_AURORA',
    seasonNumber: 14,
    emblemTag: 'S14',
  },
  {
    id: 'season_15',
    shelfIndex: 2,
    title: 'SEASON 15 TROPHY',
    earnedFallbackBadge: 'CHAMPION',
    style: 'REALM_3_FINALE',
    seasonNumber: 15,
    emblemTag: 'S15',
  },
  {
    id: 'season_16',
    shelfIndex: 2,
    title: 'SEASON 16 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_4_CITADEL',
    seasonNumber: 16,
    emblemTag: 'S16',
  },

  // Shelf 04 (4): Seasons 17 to 20 Timekeeper Citadel Royal Trophies
  {
    id: 'season_17',
    shelfIndex: 3,
    title: 'SEASON 17 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_4_CITADEL',
    seasonNumber: 17,
    emblemTag: 'S17',
  },
  {
    id: 'season_18',
    shelfIndex: 3,
    title: 'SEASON 18 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_4_CITADEL',
    seasonNumber: 18,
    emblemTag: 'S18',
  },
  {
    id: 'season_19',
    shelfIndex: 3,
    title: 'SEASON 19 TROPHY',
    earnedFallbackBadge: 'EARNED',
    style: 'REALM_4_CITADEL',
    seasonNumber: 19,
    emblemTag: 'S19',
  },
  {
    id: 'season_20',
    shelfIndex: 3,
    title: 'SEASON 20 CHAMPION',
    earnedFallbackBadge: 'CHAMPION',
    style: 'ETERNAL_CITADEL_2027',
    seasonNumber: 20,
    emblemTag: 'S20',
  },
];

export interface TrophyStatusInfo {
  trophy: TrophyDefinition;
  earned: boolean;
  dateLabel: string;
}

export function isTrophyEarned(
  trophy: TrophyDefinition,
  profile: ProfileSave,
): boolean {
  if (trophy.id === 'road_to_2027') {
    return Boolean(
      profile.storyCompleted || profile.trophyEarnedDates?.road_to_2027,
    );
  }
  if (trophy.id === 'holiday_cup_2027') {
    return Boolean(
      profile.holidayCupWon ||
        profile.cupTrophies > 0 ||
        profile.trophyEarnedDates?.holiday_cup_2027,
    );
  }
  if (typeof trophy.seasonNumber === 'number') {
    const pad = String(trophy.seasonNumber).padStart(2, '0');
    const finaleKey = `S${pad}E20`;
    const minNextIndex = trophy.seasonNumber * 20 + 1;
    return Boolean(
      (profile.careerStars?.[finaleKey] ?? 0) > 0 ||
        profile.claimedCareerBonuses?.includes(finaleKey) ||
        (minNextIndex <= 400 && profile.currentCareerEpisode >= minNextIndex) ||
        profile.trophyEarnedDates?.[trophy.id],
    );
  }
  return Boolean(profile.trophyEarnedDates?.[trophy.id]);
}

export function getTrophyStatusList(
  profile: ProfileSave,
): TrophyStatusInfo[] {
  return TROPHY_CATALOG.map((trophy) => {
    const earned = isTrophyEarned(trophy, profile);
    const savedDate = profile.trophyEarnedDates?.[trophy.id];
    const cleanDate =
      typeof savedDate === 'string' && savedDate.trim().length > 0
        ? cleanTrophyText(savedDate.toUpperCase())
        : '';
    const dateLabel = earned
      ? cleanDate && cleanDate !== 'EARNED'
        ? cleanDate
        : trophy.earnedFallbackBadge
      : 'LOCKED';
    return {trophy, earned, dateLabel};
  });
}

export function getEarnedTrophyCount(profile: ProfileSave): number {
  let count = 0;
  for (let i = 0; i < TROPHY_CATALOG.length; i++) {
    if (isTrophyEarned(TROPHY_CATALOG[i], profile)) {
      count += 1;
    }
  }
  return count;
}

export function getShelfTrophies(
  profile: ProfileSave,
  shelfIndex: number,
): TrophyStatusInfo[] {
  const safeShelf =
    ((shelfIndex % TOTAL_TROPHY_SHELVES) + TOTAL_TROPHY_SHELVES) %
    TOTAL_TROPHY_SHELVES;
  return getTrophyStatusList(profile).filter(
    (entry) => entry.trophy.shelfIndex === safeShelf,
  );
}

export interface LifetimeCareerStatItem {
  id: string;
  label: string;
  value: string;
  valueColor: string;
  borderColor: string;
}

export function buildLifetimeCareerStats(
  profile: ProfileSave,
): LifetimeCareerStatItem[] {
  const progress = loadoutSyncManager.getPlayerProgressSummary(profile);
  const totalGoals = Math.max(
    profile.totalGoalsScored ?? 0,
    profile.totalGoals ?? 0,
  );
  const bestStreak = Math.max(
    profile.bestEndlessStreak ?? 0,
    profile.bestStreak ?? 0,
  );
  const totalStars = computeCareerModeStars(profile);

  return [
    {
      id: 'total_goals',
      label: cleanTrophyText('TOTAL GOALS'),
      value: cleanTrophyText(formatGoldNumber(totalGoals)),
      valueColor: UNIFIED_UI.gold,
      borderColor: 'rgba(251, 191, 36, 0.72)',
    },
    {
      id: 'best_streak',
      label: cleanTrophyText('BEST STREAK'),
      value: cleanTrophyText(formatGoldNumber(bestStreak)),
      valueColor: '#38bdf8',
      borderColor: 'rgba(56, 189, 248, 0.72)',
    },
    {
      id: 'total_stars',
      label: cleanTrophyText('TOTAL STARS'),
      value: cleanTrophyText(`${formatGoldNumber(totalStars)} OF 1200`),
      valueColor: UNIFIED_UI.gold,
      borderColor: 'rgba(251, 191, 36, 0.72)',
    },
    {
      id: 'fan_morale',
      label: cleanTrophyText('FAN MORALE'),
      value: cleanTrophyText(`${profile.fanMorale}%`),
      valueColor: profile.fanMorale >= 75 ? '#10b981' : '#38bdf8',
      borderColor:
        profile.fanMorale >= 75
          ? 'rgba(16, 185, 129, 0.78)'
          : 'rgba(56, 189, 248, 0.72)',
    },
    {
      id: 'charity_stars',
      label: cleanTrophyText('CHARITY STARS'),
      value: cleanTrophyText(formatGoldNumber(profile.charityStars)),
      valueColor: '#10b981',
      borderColor: 'rgba(16, 185, 129, 0.78)',
    },
    {
      id: 'items_unlocked',
      label: cleanTrophyText('ITEMS UNLOCKED'),
      value: cleanTrophyText(
        `${progress.unlockedCount} OF ${progress.totalUnlockables}`,
      ),
      valueColor:
        progress.unlockedCount >= progress.totalUnlockables
          ? UNIFIED_UI.gold
          : '#ffffff',
      borderColor: 'rgba(251, 191, 36, 0.72)',
    },
  ];
}

// ============================================================================
// CEL-SHADED 2D TROPHY ARTWORK & MUSEUM SHELF RENDERER
// ============================================================================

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

function drawFourPointGlint(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
): void {
  const sr = Math.max(1.5, r);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -sr);
  ctx.lineTo(sr * 0.28, -sr * 0.28);
  ctx.lineTo(sr, 0);
  ctx.lineTo(sr * 0.28, sr * 0.28);
  ctx.lineTo(0, sr);
  ctx.lineTo(-sr * 0.28, sr * 0.28);
  ctx.lineTo(-sr, 0);
  ctx.lineTo(-sr * 0.28, -sr * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

interface TrophyColorScheme {
  primary: string;
  highlight: string;
  shade: string;
  accent: string;
  base: string;
  glow: string;
}

function getTrophyColors(style: TrophyVisualStyle): TrophyColorScheme {
  switch (style) {
    case 'PROLOGUE_LANTERN':
      return {
        primary: '#fbbf24',
        highlight: '#fef9c3',
        shade: '#b45309',
        accent: '#38bdf8',
        base: '#1e3a8a',
        glow: 'rgba(251, 191, 36, 0.36)',
      };
    case 'GRAND_HOLIDAY_CUP':
      return {
        primary: '#fbbf24',
        highlight: '#fef08a',
        shade: '#d97706',
        accent: '#ef4444',
        base: '#b91c1c',
        glow: 'rgba(251, 191, 36, 0.44)',
      };
    case 'REALM_1_ALPINE':
      return {
        primary: '#fbbf24',
        highlight: '#fef9c3',
        shade: '#d97706',
        accent: '#38bdf8',
        base: '#1e293b',
        glow: 'rgba(56, 189, 248, 0.3)',
      };
    case 'REALM_1_FINALE':
      return {
        primary: '#facc15',
        highlight: '#ffffff',
        shade: '#ca8a04',
        accent: '#0ea5e9',
        base: '#0f172a',
        glow: 'rgba(250, 204, 21, 0.4)',
      };
    case 'REALM_2_GINGERBREAD':
      return {
        primary: '#f59e0b',
        highlight: '#fef3c7',
        shade: '#92400e',
        accent: '#ef4444',
        base: '#78350f',
        glow: 'rgba(245, 158, 11, 0.34)',
      };
    case 'REALM_2_FINALE':
      return {
        primary: '#fbbf24',
        highlight: '#fef9c3',
        shade: '#b45309',
        accent: '#10b981',
        base: '#7f1d1d',
        glow: 'rgba(251, 191, 36, 0.4)',
      };
    case 'REALM_3_AURORA':
      return {
        primary: '#38bdf8',
        highlight: '#e0f2fe',
        shade: '#0284c7',
        accent: '#2dd4bf',
        base: '#1e1b4b',
        glow: 'rgba(56, 189, 248, 0.38)',
      };
    case 'REALM_3_FINALE':
      return {
        primary: '#2dd4bf',
        highlight: '#f0fdfa',
        shade: '#0f766e',
        accent: '#a855f7',
        base: '#312e81',
        glow: 'rgba(45, 212, 191, 0.42)',
      };
    case 'REALM_4_CITADEL':
      return {
        primary: '#fbbf24',
        highlight: '#fef9c3',
        shade: '#b45309',
        accent: '#a855f7',
        base: '#312e81',
        glow: 'rgba(168, 85, 247, 0.36)',
      };
    case 'ETERNAL_CITADEL_2027':
    default:
      return {
        primary: '#fbbf24',
        highlight: '#ffffff',
        shade: '#d97706',
        accent: '#10b981',
        base: '#1e1b4b',
        glow: 'rgba(251, 191, 36, 0.5)',
      };
  }
}

function drawTrophyVessel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  trophy: TrophyDefinition,
  earned: boolean,
  time: number,
  seedIdx: number,
): void {
  const col = getTrophyColors(trophy.style);

  ctx.save();
  ctx.translate(cx, baseY);

  if (!earned) {
    // Clean recessed dark-slate silhouette outline when LOCKED!
    const fill = '#162238';
    const stroke = '#475569';

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;

    // Subtle recessed shadow oval
    ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 22, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = fill;
    // Recessed handles
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-15, -37, 8, Math.PI * 0.52, Math.PI * 1.48);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(15, -37, 8, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();

    // Recessed trophy chalice silhouette
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (trophy.style === 'PROLOGUE_LANTERN') {
      ctx.moveTo(-12, -52);
      ctx.lineTo(12, -52);
      ctx.lineTo(15, -24);
      ctx.lineTo(-15, -24);
      ctx.closePath();
    } else if (
      trophy.style === 'REALM_3_AURORA' ||
      trophy.style === 'REALM_3_FINALE'
    ) {
      ctx.moveTo(0, -56);
      ctx.lineTo(16, -42);
      ctx.lineTo(12, -22);
      ctx.lineTo(-12, -22);
      ctx.lineTo(-16, -42);
      ctx.closePath();
    } else {
      ctx.moveTo(-16, -52);
      ctx.lineTo(16, -52);
      ctx.quadraticCurveTo(16, -24, 0, -21);
      ctx.quadraticCurveTo(-16, -24, -16, -52);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();

    // Recessed stem & plinth base
    ctx.fillRect(-4, -22, 8, 12);
    ctx.strokeRect(-4, -22, 8, 12);
    traceRoundRect(ctx, -16, -10, 32, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Crisp subtle padlock keyhole silhouette in center
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, -38, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, -36, 4, 6);

    ctx.restore();
    return;
  }

  // EARNED TROPHY: Soft museum halo behind gleaming cel-shaded vessel
  const pulse = 0.85 + 0.15 * Math.sin(time * 3.2 + seedIdx * 1.1);
  const haloR = Math.max(12, 34 * pulse);
  const halo = ctx.createRadialGradient(0, -34, 4, 0, -34, haloR);
  halo.addColorStop(0, col.glow);
  halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -34, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Contact shadow on shelf plank
  ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 1.5, 23, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (trophy.style === 'PROLOGUE_LANTERN') {
    // Unique Road to 2027 Midnight Lantern Cup!
    // Lantern arch ring at top
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -56, 6, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = col.primary;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Lantern roof cap
    ctx.fillStyle = col.base;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, -48);
    ctx.lineTo(0, -58);
    ctx.lineTo(16, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing lantern glass vessel
    ctx.fillStyle = col.highlight;
    ctx.beginPath();
    ctx.moveTo(-13, -48);
    ctx.lineTo(13, -48);
    ctx.lineTo(10, -21);
    ctx.lineTo(-10, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm inner starlight core
    ctx.fillStyle = col.primary;
    ctx.beginPath();
    ctx.arc(0, -35, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-2, -37, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Vertical brass lantern ribs
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -48);
    ctx.lineTo(-4, -21);
    ctx.moveTo(5, -48);
    ctx.lineTo(4, -21);
    ctx.stroke();

    // Base plinth
    ctx.fillStyle = col.primary;
    ctx.fillRect(-13, -21, 26, 6);
    ctx.strokeRect(-13, -21, 26, 6);
    ctx.fillStyle = col.base;
    traceRoundRect(ctx, -18, -15, 36, 15, 4);
    ctx.fill();
    ctx.stroke();
  } else if (
    trophy.style === 'REALM_3_AURORA' ||
    trophy.style === 'REALM_3_FINALE'
  ) {
    // Faceted Aurora Crystal Glacier Chalice!
    // Crystal side fins
    ctx.fillStyle = col.accent;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -46);
    ctx.lineTo(-23, -38);
    ctx.lineTo(-12, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(14, -46);
    ctx.lineTo(23, -38);
    ctx.lineTo(12, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faceted ice-crystal cup
    const traceCrystal = () => {
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.lineTo(16, -44);
      ctx.lineTo(12, -22);
      ctx.lineTo(0, -17);
      ctx.lineTo(-12, -22);
      ctx.lineTo(-16, -44);
      ctx.closePath();
    };
    ctx.save();
    traceCrystal();
    ctx.fillStyle = col.primary;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = col.highlight;
    ctx.fillRect(-18, -60, 14, 46);
    ctx.fillStyle = col.shade;
    ctx.fillRect(6, -60, 14, 46);
    ctx.restore();
    traceCrystal();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Center aurora diamond crest
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -47);
    ctx.lineTo(5.5, -36);
    ctx.lineTo(0, -26);
    ctx.lineTo(-5.5, -36);
    ctx.closePath();
    ctx.fill();

    // Pedestal stem & base
    ctx.fillStyle = col.primary;
    ctx.fillRect(-4.5, -18, 9, 8);
    ctx.strokeRect(-4.5, -18, 9, 8);
    ctx.fillStyle = col.base;
    traceRoundRect(ctx, -18, -11, 36, 11, 3.5);
    ctx.fill();
    ctx.stroke();
  } else {
    // Classic / Royal / Gingerbread / Citadel / Grand Holiday Cup Chalice Vessels!
    const isGrand =
      trophy.style === 'GRAND_HOLIDAY_CUP' ||
      trophy.style === 'ETERNAL_CITADEL_2027' ||
      trophy.style === 'REALM_1_FINALE' ||
      trophy.style === 'REALM_2_FINALE';

    // Curved gold trophy handles
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6.2;
    ctx.beginPath();
    ctx.arc(-16, -38, 8.5, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(16, -38, 8.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    ctx.strokeStyle = col.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-16, -38, 8.5, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(16, -38, 8.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    // Crown topper on Finale / Grand Cup / Eternal Citadel 2027 trophies!
    if (isGrand) {
      ctx.fillStyle =
        trophy.style === 'ETERNAL_CITADEL_2027' ? '#10b981' : '#fef08a';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -51);
      ctx.lineTo(-12, -60);
      ctx.lineTo(-5, -55);
      ctx.lineTo(0, -63);
      ctx.lineTo(5, -55);
      ctx.lineTo(12, -60);
      ctx.lineTo(10, -51);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Main gleaming cel-shaded chalice cup
    const traceCup = () => {
      ctx.beginPath();
      ctx.moveTo(-17, -52);
      ctx.lineTo(17, -52);
      ctx.quadraticCurveTo(17, -25, 0, -21);
      ctx.quadraticCurveTo(-17, -25, -17, -52);
      ctx.closePath();
    };

    ctx.save();
    traceCup();
    ctx.fillStyle = col.primary;
    ctx.fill();
    ctx.clip();

    // Two-tone cel highlight & right shadow
    ctx.fillStyle = col.shade;
    ctx.fillRect(6, -54, 14, 36);
    ctx.fillStyle = col.highlight;
    ctx.beginPath();
    ctx.moveTo(-12, -50);
    ctx.lineTo(-6, -50);
    ctx.lineTo(-8, -26);
    ctx.lineTo(-13, -29);
    ctx.closePath();
    ctx.fill();

    // Realm-specific trim band (Gingerbread frosting zigzag / Citadel gear ring / Holiday accent stripe)
    if (
      trophy.style === 'REALM_2_GINGERBREAD' ||
      trophy.style === 'REALM_2_FINALE'
    ) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-16, -42);
      ctx.lineTo(-10, -46);
      ctx.lineTo(-4, -42);
      ctx.lineTo(2, -46);
      ctx.lineTo(8, -42);
      ctx.lineTo(15, -46);
      ctx.stroke();
    } else if (
      trophy.style === 'REALM_4_CITADEL' ||
      trophy.style === 'ETERNAL_CITADEL_2027'
    ) {
      ctx.fillStyle = col.accent;
      ctx.fillRect(-18, -44, 36, 6);
    }

    ctx.restore();
    traceCup();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Center emblem star or crest medallion
    ctx.fillStyle = col.accent;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -35, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Stem & pedestal plinth
    ctx.fillStyle = col.shade;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.3;
    ctx.fillRect(-4.5, -21, 9, 10);
    ctx.strokeRect(-4.5, -21, 9, 10);

    ctx.fillStyle = col.base;
    traceRoundRect(ctx, -18, -11, 36, 11, 3.5);
    ctx.fill();
    ctx.stroke();
  }

  // Gold nameplate trim strip on trophy plinth
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-10, -7.5, 20, 4);

  // Subtle animated starlight glints sparkling off earned trophies!
  const glintA = 0.45 + 0.55 * Math.abs(Math.sin(time * 2.8 + seedIdx * 1.7));
  const glintB = 0.35 + 0.65 * Math.abs(Math.cos(time * 2.2 + seedIdx * 0.9));
  drawFourPointGlint(ctx, -13, -49, 5.5, '#ffffff', glintA);
  drawFourPointGlint(ctx, 14, -30, 4.2, '#fef08a', glintB);

  ctx.restore();
}

export interface TrophyRoomHitLayout {
  prevShelfBtn: {x: number; y: number; w: number; h: number};
  nextShelfBtn: {x: number; y: number; w: number; h: number};
}

export function renderTrophyRoomShelvesOnly(
  ctx: CanvasRenderingContext2D,
  box: {x: number; y: number; w: number; h: number},
  profile: ProfileSave,
  shelfIndex: number,
  time: number,
): void {
  const safeShelf =
    ((shelfIndex % TOTAL_TROPHY_SHELVES) + TOTAL_TROPHY_SHELVES) %
    TOTAL_TROPHY_SHELVES;
  const items = getShelfTrophies(profile, safeShelf);
  const {x, y, w, h} = box;

  ctx.save();
  // Illuminated wooden/navy museum display case backdrop
  traceRoundRect(ctx, x, y, w, h, 14);
  ctx.save();
  ctx.clip();

  const wallGrad = ctx.createLinearGradient(x, y, x, y + h);
  wallGrad.addColorStop(0, '#091124');
  wallGrad.addColorStop(0.5, '#13203d');
  wallGrad.addColorStop(1, '#090f1f');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(x, y, w, h);

  // Subtle vertical museum wall wainscoting panels
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.08)';
  ctx.lineWidth = 1.5;
  for (let px = x + 36; px < x + w; px += 48) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }

  const rowCount = 2;
  const colsPerRow = items.length <= 4 ? 2 : 3;
  const rowH = h / rowCount;

  for (let r = 0; r < rowCount; r++) {
    const rowTopY = y + r * rowH;
    const shelfLedgeY = rowTopY + rowH - 48;
    const rowItems = items.slice(r * colsPerRow, (r + 1) * colsPerRow);

    // 1. Soft overhead golden museum spotlight cones shining down onto each pedestal!
    const colPadX = colsPerRow === 2 ? 28 : 10;
    const colGap = colsPerRow === 2 ? 20 : 8;
    const cellW =
      (w - colPadX * 2 - colGap * (colsPerRow - 1)) / Math.max(1, colsPerRow);

    for (let c = 0; c < rowItems.length; c++) {
      const entry = rowItems[c];
      const cellX = x + colPadX + c * (cellW + colGap);
      const cellCx = cellX + cellW * 0.5;

      // Overhead spotlight lamp fixture dot
      ctx.fillStyle = entry.earned ? '#fef08a' : '#475569';
      ctx.beginPath();
      ctx.arc(cellCx, rowTopY + 4, 3, 0, Math.PI * 2);
      ctx.fill();

      // Soft spotlight cone gradient
      const coneGrad = ctx.createLinearGradient(
        cellCx,
        rowTopY + 4,
        cellCx,
        shelfLedgeY + 2,
      );
      if (entry.earned) {
        coneGrad.addColorStop(0, 'rgba(254, 240, 138, 0.3)');
        coneGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.13)');
        coneGrad.addColorStop(1, 'rgba(251, 191, 36, 0.02)');
      } else {
        coneGrad.addColorStop(0, 'rgba(148, 163, 184, 0.12)');
        coneGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      }
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(cellCx - 10, rowTopY + 4);
      ctx.lineTo(cellCx + 10, rowTopY + 4);
      ctx.lineTo(cellCx + cellW * 0.44, shelfLedgeY + 2);
      ctx.lineTo(cellCx - cellW * 0.44, shelfLedgeY + 2);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Illuminated Warm Wooden / Navy Display Shelf Ledge spanning across cabinet
    const ledgeGrad = ctx.createLinearGradient(
      x,
      shelfLedgeY - 3,
      x,
      shelfLedgeY + 11,
    );
    ledgeGrad.addColorStop(0, '#92400e');
    ledgeGrad.addColorStop(0.45, '#78350f');
    ledgeGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = ledgeGrad;
    ctx.fillRect(x + 4, shelfLedgeY - 2, w - 8, 11);

    // Warm Gold front bevel highlight along the shelf edge
    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.fillRect(x + 4, shelfLedgeY - 2, w - 8, 2);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
    ctx.fillRect(x + 4, shelfLedgeY + 9, w - 8, 3);

    // Dark recessed plaque backing strip below shelf ledge
    ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
    ctx.fillRect(x + 4, shelfLedgeY + 12, w - 8, 36);

    // 3. Draw each Trophy Vessel perched on the shelf + crisp 14px plaque title & date/LOCKED badge!
    for (let c = 0; c < rowItems.length; c++) {
      const entry = rowItems[c];
      const cellX = x + colPadX + c * (cellW + colGap);
      const cellCx = cellX + cellW * 0.5;
      const seedIdx = safeShelf * 6 + r * colsPerRow + c;

      drawTrophyVessel(
        ctx,
        cellCx,
        shelfLedgeY - 2,
        entry.trophy,
        entry.earned,
        time,
        seedIdx,
      );

      // Crisp 14px bold plaque title cleanly below shelf ledge (zero truncation via drawFittedText!)
      drawFittedText(
        ctx,
        cleanTrophyText(entry.trophy.title),
        cellCx,
        shelfLedgeY + 20,
        cellW - 4,
        `800 14px ${UI_SANS_FONT}`,
        12.5,
        {
          fillColor: entry.earned ? '#ffffff' : 'rgba(203, 213, 225, 0.72)',
          align: 'center',
          baseline: 'middle',
        },
      );

      // Earned Date / CHAMPION pill OR subtle LOCKED pill
      const badgeW = Math.min(cellW - 8, 130);
      const badgeH = 22;
      const badgeCy = shelfLedgeY + 38.5;
      if (entry.earned) {
        const isGrand =
          entry.trophy.style === 'GRAND_HOLIDAY_CUP' ||
          entry.trophy.style === 'ETERNAL_CITADEL_2027';
        drawUnifiedPill(ctx, cellCx, badgeCy, badgeW, badgeH, {
          variant: isGrand ? 'gold' : 'emerald',
          borderColor: '#0f172a',
          borderWidth: 1.6,
          shadowOffsetY: 1,
          label: cleanTrophyText(entry.dateLabel),
          textColor: isGrand ? '#0f172a' : '#ffffff',
          fontSize: 14,
          minFontSize: 12,
        });
      } else {
        drawUnifiedPill(ctx, cellCx, badgeCy, Math.min(badgeW, 92), badgeH, {
          variant: 'navy',
          borderColor: 'rgba(148, 163, 184, 0.45)',
          borderWidth: 1.4,
          shadowOffsetY: 1,
          label: cleanTrophyText('LOCKED'),
          textColor: '#94a3b8',
          fontSize: 14,
          minFontSize: 12,
        });
      }
    }
  }

  ctx.restore(); // end clip

  // Outer Warm Gold display cabinet border
  ctx.strokeStyle = UNIFIED_UI.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function renderTrophyRoom(
  ctx: CanvasRenderingContext2D,
  hit: TrophyRoomHitLayout,
  profile: ProfileSave,
  shelfIndex: number,
  time: number,
  pressedId: string | null,
): void {
  const safeShelf =
    ((shelfIndex % TOTAL_TROPHY_SHELVES) + TOTAL_TROPHY_SHELVES) %
    TOTAL_TROPHY_SHELVES;
  const earnedCount = getEarnedTrophyCount(profile);

  // ==========================================================================
  // A. SHELF PAGING HEADER BAR (`y: 280..324`) — Distinct from Room `<`/`>`!
  // ==========================================================================
  const drawShelfArrow = (
    rect: {x: number; y: number; w: number; h: number},
    dir: -1 | 1,
    pressed: boolean,
  ) => {
    const py = pressed ? 2 : 0;
    ctx.save();
    drawUnifiedCard(ctx, rect.x, rect.y + py, rect.w, rect.h, {
      variant: 'navy',
      radius: 12,
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: pressed ? 1 : 3,
    });
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5 + py;
    ctx.strokeStyle = UNIFIED_UI.gold;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (dir < 0) {
      ctx.moveTo(cx + 4.5, cy - 7);
      ctx.lineTo(cx - 4.5, cy);
      ctx.lineTo(cx + 4.5, cy + 7);
    } else {
      ctx.moveTo(cx - 4.5, cy - 7);
      ctx.lineTo(cx + 4.5, cy);
      ctx.lineTo(cx - 4.5, cy + 7);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawShelfArrow(hit.prevShelfBtn, -1, pressedId === 'trophy_prev');
  drawShelfArrow(hit.nextShelfBtn, 1, pressedId === 'trophy_next');

  // Center Shelf Header Pill (`SHELF 01 OF 04` + `TROPHIES: X OF 22`)
  drawUnifiedCard(ctx, 96, 280, 348, 44, {
    variant: 'navy',
    radius: 12,
    borderColor: 'rgba(251, 191, 36, 0.72)',
    borderWidth: 2,
    shadowOffsetY: 2,
  });

  drawFittedText(
    ctx,
    cleanTrophyText(TROPHY_SHELF_TITLES[safeShelf] ?? 'SHELF 01 OF 04'),
    270,
    293.5,
    324,
    `800 14.5px ${UI_SANS_FONT}`,
    13.5,
    {
      fillColor: '#ffffff',
      align: 'center',
      baseline: 'middle',
    },
  );

  drawFittedText(
    ctx,
    cleanTrophyText(`TROPHIES: ${earnedCount} OF ${TOTAL_TROPHIES}`),
    270,
    312.5,
    324,
    `800 14px ${UI_SANS_FONT}`,
    13,
    {
      fillColor: UNIFIED_UI.gold,
      align: 'center',
      baseline: 'middle',
    },
  );

  // Illuminated Display Cabinet (`x: 36, y: 330, w: 468, h: 268` -> `y: 330..598`)
  renderTrophyRoomShelvesOnly(
    ctx,
    {x: 36, y: 330, w: 468, h: 268},
    profile,
    safeShelf,
    time,
  );

  // ==========================================================================
  // B. UNIFIED LIFETIME CAREER STATS CARD (`x: 36, y: 608, w: 468, h: 246`)
  // ==========================================================================
  drawUnifiedCard(ctx, 36, 608, 468, 246, {
    variant: 'navy',
    radius: 16,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 4,
  });

  // Crisp 16px extra-bold Warm Gold CAREER STATS header
  drawCrispText(ctx, cleanTrophyText('CAREER STATS'), 270, 628, {
    font: `800 16px ${UI_SANS_FONT}`,
    fillColor: UNIFIED_UI.gold,
    align: 'center',
    baseline: 'middle',
  });

  // Clean 2-column x 3-row grid of 14px+ bold sans-serif lifetime stat pills
  const stats = buildLifetimeCareerStats(profile);
  const gridLeft = 48;
  const gridTop = 646;
  const colGap = 12;
  const rowGap = 8;
  const cellW = 216;
  const cellH = 60;

  for (let i = 0; i < stats.length; i++) {
    const st = stats[i];
    const colIdx = i % 2;
    const rowIdx = Math.floor(i / 2);
    const sx = gridLeft + colIdx * (cellW + colGap);
    const sy = gridTop + rowIdx * (cellH + rowGap);
    const scx = sx + cellW * 0.5;

    // Recessed Deep Navy stat pill with themed border
    ctx.save();
    traceRoundRect(ctx, sx, sy, cellW, cellH, 12);
    ctx.fillStyle = '#0b1220';
    ctx.fill();
    ctx.strokeStyle = st.borderColor;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Label (`14px` bold UI_SANS_FONT, crisp white)
    drawFittedText(
      ctx,
      st.label,
      scx,
      sy + 18.5,
      cellW - 16,
      `800 14px ${UI_SANS_FONT}`,
      14,
      {
        fillColor: UNIFIED_UI.crispBodyWhite,
        align: 'center',
        baseline: 'middle',
      },
    );

    // Value (`18px` extra-bold UI_SANS_FONT, Warm Gold / Emerald / Cyan)
    drawFittedText(
      ctx,
      st.value,
      scx,
      sy + 42,
      cellW - 16,
      `800 18px ${UI_SANS_FONT}`,
      14,
      {
        fillColor: st.valueColor,
        align: 'center',
        baseline: 'middle',
      },
    );
  }
}
