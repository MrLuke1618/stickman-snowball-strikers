// ============================================================================
// SESSION 13: BALANCED 5-TIER ECONOMY OVERHAUL & CAREER PAYOUT SCALING
// Centralized authoritative economy engine defining:
//   1. Balanced 5-Tier pricing across all 110 Locker Room cosmetics
//      (TIER 1 STARTER -> TIER 5 LEGEND + 4 free Season Milestone Exclusives)
//   2. Smooth 10-level Pro Striker Skills upgrade curve (100 to 1,200 Gold)
//   3. Progressive Career payouts across Realms I-IV (Seasons 1 to 20) with
//      First Clear Chests, Holiday Cup round scaling (120 to 400 Gold),
//      Endless Streak milestones (+15 Gold), and Daily Challenge (+250 Gold)
//   4. Itemized Deep Alpine Navy + Warm Gold `GOLD BREAKDOWN` summary card
//      and Locker Room tier badge Canvas renderers using `drawFittedText()`
//      at 14px+ bold `UI_SANS_FONT` with zero special characters or truncation.
// Pure non-staked virtual Gold progression only (zero real-money or wagers).
// ============================================================================

import {sanitizeStoryText} from '../../RealmOneStoryData';
import {
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';

// ============================================================================
// 1. FORMATTING HELPERS (ZERO SPECIAL CHARACTERS, CLEAN COMMA FORMATTING)
// ============================================================================

export function formatGoldNumber(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return safe.toLocaleString('en-US');
}

export function formatGoldPriceLabel(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  if (safe <= 0) return sanitizeStoryText('FREE');
  return sanitizeStoryText(`${formatGoldNumber(safe)} GOLD`);
}

export function formatGoldDeltaLabel(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return sanitizeStoryText(`+${formatGoldNumber(safe)} GOLD`);
}

// ============================================================================
// 2. BALANCED 5-TIER COSMETIC ECONOMY (110 OFFICIAL UNLOCKABLES)
// ============================================================================

export type EconomyTierId = 1 | 2 | 3 | 4 | 5;

export interface EconomyTierMeta {
  tier: EconomyTierId;
  label: string;
  shortLabel: string;
  accentColor: string;
  borderColor: string;
  priceRangeLabel: string;
}

export const ECONOMY_TIERS: Readonly<Record<EconomyTierId, EconomyTierMeta>> = {
  1: {
    tier: 1,
    label: sanitizeStoryText('TIER 1 STARTER'),
    shortLabel: sanitizeStoryText('TIER 1'),
    accentColor: '#38bdf8',
    borderColor: '#fbbf24',
    priceRangeLabel: sanitizeStoryText('100 TO 250 GOLD'),
  },
  2: {
    tier: 2,
    label: sanitizeStoryText('TIER 2 CLUB'),
    shortLabel: sanitizeStoryText('TIER 2'),
    accentColor: '#10b981',
    borderColor: '#fbbf24',
    priceRangeLabel: sanitizeStoryText('300 TO 550 GOLD'),
  },
  3: {
    tier: 3,
    label: sanitizeStoryText('TIER 3 PRO'),
    shortLabel: sanitizeStoryText('TIER 3'),
    accentColor: '#c084fc',
    borderColor: '#fbbf24',
    priceRangeLabel: sanitizeStoryText('650 TO 1,000 GOLD'),
  },
  4: {
    tier: 4,
    label: sanitizeStoryText('TIER 4 MASTER'),
    shortLabel: sanitizeStoryText('TIER 4'),
    accentColor: '#fb923c',
    borderColor: '#fbbf24',
    priceRangeLabel: sanitizeStoryText('1,200 TO 1,800 GOLD'),
  },
  5: {
    tier: 5,
    label: sanitizeStoryText('TIER 5 LEGEND'),
    shortLabel: sanitizeStoryText('TIER 5'),
    accentColor: '#fbbf24',
    borderColor: '#fbbf24',
    priceRangeLabel: sanitizeStoryText('2,200 TO 3,200 GOLD'),
  },
} as const;

export function getEconomyTierMeta(tier: EconomyTierId): EconomyTierMeta {
  return ECONOMY_TIERS[tier] ?? ECONOMY_TIERS[1];
}

// 15-item core categories (Jerseys, Headgear, Ball Skins, Goalie Skins, Stadiums, Ornaments):
// #1 FREE (Tier 1), #2..#4 Tier 1 Starter (100-250G), #5..#7 Tier 2 Club (300-550G),
// #8..#10 Tier 3 Pro (650-1,000G), #11..#13 Tier 4 Master (1,200-1,800G), #14..#15 Tier 5 Legend (2,400-3,200G)
export const FIFTEEN_ITEM_PRICE_CURVE: readonly number[] = [
  0, // #1 Starter FREE
  100, // #2 Tier 1 Starter
  175, // #3 Tier 1 Starter
  250, // #4 Tier 1 Starter
  300, // #5 Tier 2 Club
  425, // #6 Tier 2 Club
  550, // #7 Tier 2 Club
  650, // #8 Tier 3 Pro
  825, // #9 Tier 3 Pro
  1000, // #10 Tier 3 Pro
  1200, // #11 Tier 4 Master
  1500, // #12 Tier 4 Master
  1800, // #13 Tier 4 Master
  2400, // #14 Tier 5 Legend
  3200, // #15 Tier 5 Legend (0 if Milestone Exclusive)
] as const;

// 10-item categories (Sideline Mascots & Goal Explosions):
// #1 FREE (Tier 1), #2..#3 Tier 1 Starter (150-250G), #4..#5 Tier 2 Club (350-550G),
// #6..#7 Tier 3 Pro (750-1,000G), #8..#9 Tier 4 Master (1,350-1,800G), #10 Tier 5 Legend (2,800G or Season 20 Exclusive)
export const TEN_ITEM_PRICE_CURVE: readonly number[] = [
  0, // #1 Starter FREE
  150, // #2 Tier 1 Starter
  250, // #3 Tier 1 Starter
  350, // #4 Tier 2 Club
  550, // #5 Tier 2 Club
  750, // #6 Tier 3 Pro
  1000, // #7 Tier 3 Pro
  1350, // #8 Tier 4 Master
  1800, // #9 Tier 4 Master
  2800, // #10 Tier 5 Legend (0 if Milestone Exclusive)
] as const;

// 4-item internal celebration flags
export const FOUR_ITEM_FLAG_CURVE: readonly number[] = [
  0, 125, 350, 750,
] as const;

export function getTierForSlotIndex(
  slotIndex: number,
  categoryTotal: number,
  unlockOnlyByReward = false,
): EconomyTierId {
  if (unlockOnlyByReward) return 5;
  const idx = Math.max(0, Math.floor(slotIndex));
  if (categoryTotal >= 15) {
    if (idx <= 3) return 1;
    if (idx <= 6) return 2;
    if (idx <= 9) return 3;
    if (idx <= 12) return 4;
    return 5;
  }
  if (categoryTotal >= 10) {
    if (idx <= 2) return 1;
    if (idx <= 4) return 2;
    if (idx <= 6) return 3;
    if (idx <= 8) return 4;
    return 5;
  }
  if (idx <= 1) return 1;
  if (idx === 2) return 2;
  return 3;
}

export function getBalancedItemPrice(
  slotIndex: number,
  categoryTotal: number,
  unlockOnlyByReward = false,
): number {
  if (unlockOnlyByReward) return 0;
  const idx = Math.max(0, Math.floor(slotIndex));
  if (categoryTotal >= 15) {
    return (
      FIFTEEN_ITEM_PRICE_CURVE[
        Math.min(idx, FIFTEEN_ITEM_PRICE_CURVE.length - 1)
      ] ?? 0
    );
  }
  if (categoryTotal >= 10) {
    return (
      TEN_ITEM_PRICE_CURVE[Math.min(idx, TEN_ITEM_PRICE_CURVE.length - 1)] ?? 0
    );
  }
  return (
    FOUR_ITEM_FLAG_CURVE[Math.min(idx, FOUR_ITEM_FLAG_CURVE.length - 1)] ?? 0
  );
}

// ============================================================================
// 3. SMOOTH 10-LEVEL PRO STRIKER SKILLS UPGRADE CURVE (100 TO 1,200 GOLD)
// ============================================================================

// Upgrade steps from Level 1->2 up to Level 9->10 across all 12 Pro Striker Skills
export const PRO_SKILL_UPGRADE_CURVE: readonly number[] = [
  100, // Lvl 1 -> 2
  175, // Lvl 2 -> 3
  250, // Lvl 3 -> 4
  350, // Lvl 4 -> 5
  475, // Lvl 5 -> 6
  625, // Lvl 6 -> 7
  800, // Lvl 7 -> 8
  1000, // Lvl 8 -> 9
  1200, // Lvl 9 -> 10
] as const;

export function getProSkillUpgradeCostFromCurve(
  currentLevel: number,
): number | null {
  const lvl = Math.floor(currentLevel);
  if (lvl < 1 || lvl > PRO_SKILL_UPGRADE_CURVE.length) return null;
  return PRO_SKILL_UPGRADE_CURVE[lvl - 1] ?? null;
}

// ============================================================================
// 4. PROGRESSIVE CAREER PAYOUTS (SEASONS 1 TO 20) & CROSS-MODE GOLD REWARDS
// ============================================================================

// Realm I (S1-S5): 50..85 base + 150 First Clear Chest
// Realm II (S6-S10): 95..140 base + 225 First Clear Chest
// Realm III (S11-S15): 150..210 base + 325 First Clear Chest
// Realm IV (S16-S20): 225..300 base + 450 First Clear Chest
export const CAREER_SEASON_BASE_GOLD: readonly number[] = [
  // Realm I: Seasons 1 to 5
  50, 58, 67, 76, 85,
  // Realm II: Seasons 6 to 10
  95, 106, 118, 129, 140,
  // Realm III: Seasons 11 to 15
  150, 165, 180, 195, 210,
  // Realm IV: Seasons 16 to 20
  225, 244, 262, 281, 300,
] as const;

export const CAREER_REALM_FIRST_CLEAR_CHEST: Readonly<Record<1 | 2 | 3 | 4, number>> = {
  1: 150,
  2: 225,
  3: 325,
  4: 450,
} as const;

export function getCareerRealmForSeason(season: number): 1 | 2 | 3 | 4 {
  const s = Math.max(1, Math.min(20, Math.floor(season || 1)));
  if (s <= 5) return 1;
  if (s <= 10) return 2;
  if (s <= 15) return 3;
  return 4;
}

export function getCareerEpisodeBaseGold(season: number): number {
  const s = Math.max(1, Math.min(20, Math.floor(season || 1)));
  return CAREER_SEASON_BASE_GOLD[s - 1] ?? 50;
}

export function getCareerFirstClearChestGold(season: number): number {
  const realm = getCareerRealmForSeason(season);
  return CAREER_REALM_FIRST_CLEAR_CHEST[realm];
}

export function getSeasonBonusLabel(season: number): string {
  const s = Math.max(1, Math.min(20, Math.floor(season || 1)));
  return sanitizeStoryText(`SEASON ${String(s).padStart(2, '0')} BONUS`);
}

// 2027 Holiday Cup 5-Stage Clear Payouts (120 -> 400 Gold)
export const HOLIDAY_CUP_ROUND_REWARDS: readonly number[] = [
  120, // Stage 1: Group Stage
  180, // Stage 2: Round of 16
  240, // Stage 3: Quarterfinal
  310, // Stage 4: Semifinal
  400, // Stage 5: 2027 Holiday Cup Final
] as const;

export function getHolidayCupRoundReward(stage: number): number {
  const idx = Math.max(
    0,
    Math.min(HOLIDAY_CUP_ROUND_REWARDS.length - 1, Math.floor(stage || 1) - 1),
  );
  return HOLIDAY_CUP_ROUND_REWARDS[idx] ?? 120;
}

// Endless Streak Milestones (+15 Gold every 3 goals in streak)
export const ENDLESS_STREAK_MILESTONE_STEP = 3;
export const ENDLESS_STREAK_MILESTONE_GOLD = 15;

// Daily Challenge First Clear (+250 Gold once per calendar day YYYYMMDD)
export const DAILY_CHALLENGE_FIRST_CLEAR_GOLD = 250;

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function isValidDateKey(val: unknown): val is string {
  return typeof val === 'string' && /^\d{8}$/.test(val);
}

// ============================================================================
// 5. ITEMIZED MATCH SUMMARY GOLD BREAKDOWN SNAPSHOT & CANVAS 2D RENDERER
// ============================================================================

export interface GoldBreakdownSnapshot {
  baseReward: number;
  firstClearChest: number;
  styleBonus: number;
  mascotBoost: number;
  dailyChallengeBonus: number;
  milestoneExtra: number;
  milestoneLabel: string;
  totalGold: number;
  mascotBoostPct: number;
}

export function createEmptyGoldBreakdown(
  mascotBoostPct = 0,
): GoldBreakdownSnapshot {
  return {
    baseReward: 0,
    firstClearChest: 0,
    styleBonus: 0,
    mascotBoost: 0,
    dailyChallengeBonus: 0,
    milestoneExtra: 0,
    milestoneLabel: '',
    totalGold: 0,
    mascotBoostPct: Math.max(0, Math.round(mascotBoostPct)),
  };
}

export interface GoldBreakdownRowItem {
  label: string;
  amount: number;
  accentColor: string;
}

export function buildGoldBreakdownRows(
  breakdown: GoldBreakdownSnapshot,
): GoldBreakdownRowItem[] {
  const rows: GoldBreakdownRowItem[] = [
    {
      label: sanitizeStoryText('BASE REWARD'),
      amount: Math.max(0, Math.round(breakdown.baseReward)),
      accentColor: UNIFIED_UI.white,
    },
  ];

  if (breakdown.firstClearChest > 0) {
    rows.push({
      label: sanitizeStoryText('FIRST CLEAR CHEST'),
      amount: Math.round(breakdown.firstClearChest),
      accentColor: UNIFIED_UI.emerald,
    });
  }

  rows.push({
    label: sanitizeStoryText('STYLE BONUS'),
    amount: Math.max(0, Math.round(breakdown.styleBonus)),
    accentColor: '#38bdf8',
  });

  if (breakdown.dailyChallengeBonus > 0) {
    rows.push({
      label: sanitizeStoryText('DAILY CHALLENGE'),
      amount: Math.round(breakdown.dailyChallengeBonus),
      accentColor: UNIFIED_UI.gold,
    });
  }

  if (breakdown.milestoneExtra > 0) {
    rows.push({
      label: sanitizeStoryText(breakdown.milestoneLabel || 'STAGE BONUS'),
      amount: Math.round(breakdown.milestoneExtra),
      accentColor: UNIFIED_UI.gold,
    });
  }

  const mascotLabel =
    breakdown.mascotBoostPct > 0
      ? sanitizeStoryText(`MASCOT BOOST ${breakdown.mascotBoostPct}%`)
      : sanitizeStoryText('MASCOT BOOST');
  rows.push({
    label: mascotLabel,
    amount: Math.max(0, Math.round(breakdown.mascotBoost)),
    accentColor: UNIFIED_UI.gold,
  });

  return rows;
}

export function computeGoldBreakdownCardHeight(
  breakdown: GoldBreakdownSnapshot,
  compact = false,
): number {
  const rows = buildGoldBreakdownRows(breakdown);
  const headerH = compact ? 24 : 30;
  const rowH = compact ? 21 : 24;
  const footerH = compact ? 30 : 36;
  const padY = compact ? 14 : 18;
  return padY + headerH + rows.length * rowH + footerH;
}

/**
 * Renders the unified Deep Alpine Navy (`rgba(15, 23, 42, 0.96)`) + `2px` Warm Gold
 * (`#fbbf24`) itemized `GOLD BREAKDOWN` summary card using `drawFittedText()` at
 * `14px+` bold `UI_SANS_FONT` with clean `1.5px` dark drop-shadow and zero truncation.
 */
export function drawGoldBreakdownCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  breakdown: GoldBreakdownSnapshot,
  options: {compact?: boolean; title?: string} = {},
): void {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(w) ||
    !Number.isFinite(h) ||
    w <= 40 ||
    h <= 40
  ) {
    return;
  }

  const compact = Boolean(options.compact);
  const rows = buildGoldBreakdownRows(breakdown);

  ctx.save();
  drawUnifiedCard(ctx, x, y, w, h - 3, {
    variant: 'navy',
    radius: 16,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 3,
  });

  const padX = compact ? 14 : 16;
  const headerY = y + (compact ? 17 : 20);
  const titleText = sanitizeStoryText(options.title || 'GOLD BREAKDOWN');

  // Header strip
  drawFittedText(
    ctx,
    titleText,
    x + padX,
    headerY,
    w - padX * 2,
    `800 ${compact ? 14 : 15}px ${UI_SANS_FONT}`,
    14,
    {
      fillColor: UNIFIED_UI.gold,
      align: 'left',
      baseline: 'middle',
    },
  );

  // Subtle top header divider
  const topDivY = y + (compact ? 29 : 34);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(x + padX, topDivY);
  ctx.lineTo(x + w - padX, topDivY);
  ctx.stroke();

  // Itemized breakdown rows (14px+ bold UI_SANS_FONT via drawFittedText!)
  const rowH = compact ? 21 : 24;
  const rowStartY = topDivY + (compact ? 13 : 15);
  const labelMaxW = Math.max(80, (w - padX * 2) * 0.62);
  const valueMaxW = Math.max(60, (w - padX * 2) * 0.36);
  const rowFont = `700 ${compact ? 14 : 14.5}px ${UI_SANS_FONT}`;
  const valFont = `800 ${compact ? 14 : 14.5}px ${UI_SANS_FONT}`;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const ry = rowStartY + i * rowH;

    drawFittedText(ctx, row.label, x + padX, ry, labelMaxW, rowFont, 13.5, {
      fillColor:
        row.accentColor === UNIFIED_UI.emerald
          ? UNIFIED_UI.emerald
          : UNIFIED_UI.crispBodyWhite,
      align: 'left',
      baseline: 'middle',
    });

    const valStr = formatGoldDeltaLabel(row.amount);
    drawFittedText(
      ctx,
      valStr,
      x + w - padX,
      ry,
      valueMaxW,
      valFont,
      13.5,
      {
        fillColor: row.amount > 0 ? UNIFIED_UI.gold : '#94a3b8',
        align: 'right',
        baseline: 'middle',
      },
    );
  }

  // Crisp Warm Gold divider above TOTAL GOLD EARNED
  const botDivY = rowStartY + rows.length * rowH - (compact ? 6 : 7);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + padX, botDivY);
  ctx.lineTo(x + w - padX, botDivY);
  ctx.stroke();

  // Bold Warm Gold TOTAL GOLD EARNED footer row
  const totalY = botDivY + (compact ? 15 : 18);
  const totalLabel = sanitizeStoryText('TOTAL GOLD EARNED');
  const totalValue = formatGoldDeltaLabel(breakdown.totalGold);

  drawFittedText(
    ctx,
    totalLabel,
    x + padX,
    totalY,
    Math.max(96, (w - padX * 2) * 0.58),
    `800 ${compact ? 14.5 : 15.5}px ${UI_SANS_FONT}`,
    14,
    {
      fillColor: UNIFIED_UI.white,
      align: 'left',
      baseline: 'middle',
    },
  );

  drawFittedText(
    ctx,
    totalValue,
    x + w - padX,
    totalY,
    Math.max(76, (w - padX * 2) * 0.4),
    `800 ${compact ? 15.5 : 17}px ${UI_SANS_FONT}`,
    14,
    {
      fillColor: UNIFIED_UI.gold,
      align: 'right',
      baseline: 'middle',
    },
  );

  ctx.restore();
}

/**
 * Renders a crisp Warm Gold border Tier Badge pill (`TIER 1 STARTER` .. `TIER 5 LEGEND`)
 * using `drawUnifiedPill()` + `drawFittedText()` at `14px` bold `UI_SANS_FONT`.
 */
export function drawEconomyTierBadgePill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  tier: EconomyTierId,
): void {
  const meta = getEconomyTierMeta(tier);
  drawUnifiedPill(ctx, cx, cy, w, h, {
    variant: 'navy',
    borderColor: meta.borderColor,
    borderWidth: 2,
    shadowOffsetY: 2,
    label: meta.label,
    textColor: meta.accentColor,
    fontSize: 14,
    minFontSize: 13,
    font: `800 14px ${UI_SANS_FONT}`,
    paddingX: 10,
  });
}

/**
 * Renders a crisp Warm Gold border Price Label pill (`FREE`, `1,200 GOLD`, `CLEAR SEASON 20`)
 * using `drawUnifiedPill()` + `drawFittedText()` at `14px` bold `UI_SANS_FONT`.
 */
export function drawEconomyPricePill(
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
    borderWidth: 2,
    shadowOffsetY: 2,
    label: sanitizeStoryText(label),
    textColor,
    fontSize: 14,
    minFontSize: 13,
    font: `800 14px ${UI_SANS_FONT}`,
    paddingX: 10,
  });
}
