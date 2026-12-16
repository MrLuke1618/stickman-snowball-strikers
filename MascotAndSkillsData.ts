// ============================================================================
// SESSION 5: 10 ANIMATED SIDELINE MASCOTS & 12 PRO STRIKER SKILLS
// Strict B2 Clear English & Zero Special Characters (-, —, –, *) enforced
// via sanitizeStoryText() on every player-facing string.
// ============================================================================

import {THEME} from './constants';
import {sanitizeStoryText} from './RealmOneStoryData';
import {
  getBalancedItemPrice,
  PRO_SKILL_UPGRADE_CURVE,
} from './src/game/EconomySystem';

// ============================================================================
// 1. 10 ANIMATED SIDELINE MASCOTS
// ============================================================================

export type MascotId =
  | 'pip_penguin'
  | 'barnaby_bear'
  | 'jingles_elf'
  | 'blitzen_reindeer'
  | 'nutcracker_drummer'
  | 'frosty_yeti_cub'
  | 'aurora_fox'
  | 'clockwork_soldier'
  | 'starlight_phoenix'
  | 'mascot_2027_golden_dragon';

export interface SidelineMascotSpec {
  id: MascotId;
  name: string;
  perkDescription: string;
  perkShortBadge: string;
  price: number; // 0 = FREE unless unlockOnlyByReward
  unlockOnlyByReward?: boolean;
  unlockRequirementLabel?: string;
  tierAccent: 'cyan' | 'emerald' | 'gold' | 'crimson' | 'violet';
  primaryColor: string;
  secondaryColor: string;
  sparkColors: readonly [string, string, string];
}

export const DEFAULT_MASCOT_ID: MascotId = 'pip_penguin';

const RAW_SIDELINE_MASCOTS: readonly SidelineMascotSpec[] = [
  {
    id: 'pip_penguin',
    name: 'PIP THE PENGUIN',
    perkDescription: 'Cuts wind drift by 15 percent across every match.',
    perkShortBadge: 'WIND DRIFT CUT 15 PERCENT',
    price: 0,
    tierAccent: 'cyan',
    primaryColor: '#0f172a',
    secondaryColor: '#38bdf8',
    sparkColors: ['#38bdf8', '#e0f2fe', '#ffffff'],
  },
  {
    id: 'barnaby_bear',
    name: 'BARNABY SNOW BEAR',
    perkDescription: 'Widens corner ornament hit range by 12 percent.',
    perkShortBadge: 'CORNER TARGET RANGE UP 12 PERCENT',
    price: 250,
    tierAccent: 'crimson',
    primaryColor: '#f8fafc',
    secondaryColor: '#ef4444',
    sparkColors: ['#ffffff', '#ef4444', '#fbbf24'],
  },
  {
    id: 'jingles_elf',
    name: 'JINGLES THE ELF',
    perkDescription: 'Increases all match Gold rewards by 15 percent.',
    perkShortBadge: 'GOLD REWARDS UP 15 PERCENT',
    price: 450,
    tierAccent: 'emerald',
    primaryColor: '#10b981',
    secondaryColor: '#fbbf24',
    sparkColors: ['#fbbf24', '#10b981', '#fef08a'],
  },
  {
    id: 'blitzen_reindeer',
    name: 'BLITZEN MINI REINDEER',
    perkDescription: 'Ignites Fireball Fever in 2 goals instead of 3.',
    perkShortBadge: 'FIREBALL FEVER IN 2 GOALS',
    price: 650,
    tierAccent: 'gold',
    primaryColor: '#b45309',
    secondaryColor: '#f97316',
    sparkColors: ['#f97316', '#fbbf24', '#ef4444'],
  },
  {
    id: 'nutcracker_drummer',
    name: 'NUTCRACKER DRUMMER',
    perkDescription: 'Slows moving pitch hazards by 15 percent.',
    perkShortBadge: 'HAZARDS SLOWED 15 PERCENT',
    price: 900,
    tierAccent: 'crimson',
    primaryColor: '#dc2626',
    secondaryColor: '#fbbf24',
    sparkColors: ['#ef4444', '#fbbf24', '#ffffff'],
  },
  {
    id: 'frosty_yeti_cub',
    name: 'FROSTY YETI CUB',
    perkDescription: 'Chills the keeper briefly on 90 percent shots.',
    perkShortBadge: 'FREEZES KEEPER ON 90 PERCENT SHOTS',
    price: 1200,
    tierAccent: 'cyan',
    primaryColor: '#bae6fd',
    secondaryColor: '#0284c7',
    sparkColors: ['#38bdf8', '#e0f2fe', '#7dd3fc'],
  },
  {
    id: 'aurora_fox',
    name: 'AURORA FOX',
    perkDescription: 'Extends your curve aim line further downfield.',
    perkShortBadge: 'EXTENDED AIM CURVE PREVIEW',
    price: 1600,
    tierAccent: 'violet',
    primaryColor: '#f97316',
    secondaryColor: '#2dd4bf',
    sparkColors: ['#2dd4bf', '#a855f7', '#fef08a'],
  },
  {
    id: 'clockwork_soldier',
    name: 'CLOCKWORK SOLDIER',
    perkDescription: 'Grants 1 free Rewind every 5 Career episodes.',
    perkShortBadge: 'FREE REWIND EVERY 5 EPISODES',
    price: 2000,
    tierAccent: 'gold',
    primaryColor: '#1e3a8a',
    secondaryColor: '#fbbf24',
    sparkColors: ['#fbbf24', '#38bdf8', '#fef08a'],
  },
  {
    id: 'starlight_phoenix',
    name: 'STARLIGHT PHOENIX',
    perkDescription: 'Aerial volleys ignite Fireball Fever right away.',
    perkShortBadge: 'AERIAL VOLLEYS IGNITE FIREBALL',
    price: 2500,
    tierAccent: 'gold',
    primaryColor: '#f97316',
    secondaryColor: '#fde047',
    sparkColors: ['#fde047', '#f97316', '#ef4444'],
  },
  {
    id: 'mascot_2027_golden_dragon',
    name: '2027 GOLDEN DRAGON',
    perkDescription: 'Boosts Gold by 25 percent with sky fireworks.',
    perkShortBadge: 'GOLD UP 25 PERCENT AND FIREWORKS',
    price: 0,
    unlockOnlyByReward: true,
    unlockRequirementLabel: 'CLEAR SEASON 20',
    tierAccent: 'gold',
    primaryColor: '#fbbf24',
    secondaryColor: '#10b981',
    sparkColors: ['#fbbf24', '#fef08a', '#ef4444'],
  },
];

export const SIDELINE_MASCOTS: readonly SidelineMascotSpec[] =
  RAW_SIDELINE_MASCOTS.map((m, idx) => ({
    ...m,
    price: getBalancedItemPrice(
      idx,
      RAW_SIDELINE_MASCOTS.length,
      Boolean(m.unlockOnlyByReward),
    ),
    name: sanitizeStoryText(m.name),
    perkDescription: sanitizeStoryText(m.perkDescription),
    perkShortBadge: sanitizeStoryText(m.perkShortBadge),
    unlockRequirementLabel: m.unlockRequirementLabel
      ? sanitizeStoryText(m.unlockRequirementLabel)
      : undefined,
  }));

const MASCOT_BY_ID = new Map<string, SidelineMascotSpec>(
  SIDELINE_MASCOTS.map((m) => [m.id, m]),
);

export function getMascotSpec(id: string | undefined): SidelineMascotSpec {
  if (id && MASCOT_BY_ID.has(id)) {
    return MASCOT_BY_ID.get(id)!;
  }
  return MASCOT_BY_ID.get(DEFAULT_MASCOT_ID)!;
}

export function isValidMascotId(id: string | undefined): id is MascotId {
  return Boolean(id && MASCOT_BY_ID.has(id));
}

// ============================================================================
// 2. 12 PRO STRIKER SKILLS (LEVELS 1 TO 10, PROGRESSIVE SEASON UNLOCKS)
// ============================================================================

export type ProSkillId =
  | 'outside_foot_curve'
  | 'dipping_knuckle'
  | 'soft_loft_chip'
  | 'steady_wind_control'
  | 'rocket_shot_power'
  | 'bicycle_volley_timing'
  | 'power_header_leap'
  | 'ice_grip_cleats'
  | 'quick_pass_vision'
  | 'calm_final_shot'
  | 'captain_morale_boost'
  | 'champion_instinct_2027';

export interface ProStrikerSkillSpec {
  id: ProSkillId;
  name: string;
  description: string;
  unlockSeason: number;
  accentColor: string;
  secondaryColor: string;
}

export const MAX_SKILL_LEVEL = 10;

// Session 13: Smooth 10-level Pro Striker Skills upgrade curve (100 to 1,200 Gold)
export const SKILL_UPGRADE_COSTS: readonly number[] = PRO_SKILL_UPGRADE_CURVE;

const RAW_PRO_STRIKER_SKILLS: readonly ProStrikerSkillSpec[] = [
  {
    id: 'outside_foot_curve',
    name: 'OUTSIDE FOOT CURVE',
    description: 'Adds stronger banana curl to curved kicks.',
    unlockSeason: 1,
    accentColor: '#38bdf8',
    secondaryColor: '#fbbf24',
  },
  {
    id: 'dipping_knuckle',
    name: 'DIPPING KNUCKLE SHOT',
    description: 'Adds sharp late dip under the crossbar.',
    unlockSeason: 1,
    accentColor: '#f97316',
    secondaryColor: '#fef08a',
  },
  {
    id: 'soft_loft_chip',
    name: 'SOFT LOFT CHIP',
    description: 'Lifts chips cleanly over rushing keepers.',
    unlockSeason: 2,
    accentColor: '#2dd4bf',
    secondaryColor: '#ffffff',
  },
  {
    id: 'steady_wind_control',
    name: 'STEADY WIND CONTROL',
    description: 'Cuts crosswind drift on snowy free kicks.',
    unlockSeason: 4,
    accentColor: '#60a5fa',
    secondaryColor: '#e0f2fe',
  },
  {
    id: 'rocket_shot_power',
    name: 'ROCKET SHOT POWER',
    description: 'Boosts top ball speed for rocket strikes.',
    unlockSeason: 5,
    accentColor: '#ef4444',
    secondaryColor: '#fbbf24',
  },
  {
    id: 'bicycle_volley_timing',
    name: 'BICYCLE VOLLEY TIMING',
    description: 'Widens the bullet time volley sweet spot.',
    unlockSeason: 7,
    accentColor: '#a855f7',
    secondaryColor: '#38bdf8',
  },
  {
    id: 'power_header_leap',
    name: 'POWER HEADER LEAP',
    description: 'Powers up diving headers and scissor volleys.',
    unlockSeason: 9,
    accentColor: '#10b981',
    secondaryColor: '#fbbf24',
  },
  {
    id: 'ice_grip_cleats',
    name: 'ICE GRIP CLEATS',
    description: 'Keeps shots steady in icy storm matches.',
    unlockSeason: 11,
    accentColor: '#7dd3fc',
    secondaryColor: '#38bdf8',
  },
  {
    id: 'quick_pass_vision',
    name: 'QUICK PASS VISION',
    description: 'Widens teammate pass rings for easy combos.',
    unlockSeason: 13,
    accentColor: '#34d399',
    secondaryColor: '#fef08a',
  },
  {
    id: 'calm_final_shot',
    name: 'CALM FINAL SHOT',
    description: 'Adds calm slow motion on your final star.',
    unlockSeason: 15,
    accentColor: '#fbbf24',
    secondaryColor: '#fef9c3',
  },
  {
    id: 'captain_morale_boost',
    name: 'CAPTAIN MORALE BOOST',
    description: 'Arms a Star Shield after top corner goals.',
    unlockSeason: 17,
    accentColor: '#ef4444',
    secondaryColor: '#fde047',
  },
  {
    id: 'champion_instinct_2027',
    name: '2027 CHAMPION INSTINCT',
    description: 'Awards extra points and Gold on every goal.',
    unlockSeason: 19,
    accentColor: '#fbbf24',
    secondaryColor: '#10b981',
  },
];

export const PRO_STRIKER_SKILLS: readonly ProStrikerSkillSpec[] =
  RAW_PRO_STRIKER_SKILLS.map((s) => ({
    ...s,
    name: sanitizeStoryText(s.name),
    description: sanitizeStoryText(s.description),
  }));

const SKILL_BY_ID = new Map<ProSkillId, ProStrikerSkillSpec>(
  PRO_STRIKER_SKILLS.map((s) => [s.id, s]),
);

export function getProSkillSpec(id: ProSkillId): ProStrikerSkillSpec {
  return SKILL_BY_ID.get(id) ?? PRO_STRIKER_SKILLS[0];
}

export function getHighestUnlockedCareerSeason(
  currentCareerEpisode: number,
): number {
  const safeEp =
    typeof currentCareerEpisode === 'number' &&
    Number.isFinite(currentCareerEpisode)
      ? Math.max(1, Math.min(400, Math.floor(currentCareerEpisode)))
      : 1;
  return Math.max(1, Math.min(20, Math.ceil(safeEp / 20)));
}

export function isProSkillUnlocked(
  skillId: ProSkillId,
  highestUnlockedSeason: number,
): boolean {
  const spec = getProSkillSpec(skillId);
  return highestUnlockedSeason >= spec.unlockSeason;
}

export function getProSkillLevel(
  skillId: ProSkillId,
  skillLevels: Readonly<Record<string, number>> | undefined,
  highestUnlockedSeason: number,
): number {
  if (!isProSkillUnlocked(skillId, highestUnlockedSeason)) {
    return 0;
  }
  const raw = skillLevels?.[skillId];
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 1) {
    return Math.max(1, Math.min(MAX_SKILL_LEVEL, Math.floor(raw)));
  }
  return 1;
}

export function getSkillUpgradeCost(currentLevel: number): number | null {
  if (currentLevel < 1 || currentLevel >= MAX_SKILL_LEVEL) return null;
  return SKILL_UPGRADE_COSTS[currentLevel - 1] ?? null;
}

export function getSkillStatReadout(
  skillId: ProSkillId,
  effectiveLevel: number,
): string {
  const lvl = Math.max(0, Math.min(MAX_SKILL_LEVEL, Math.floor(effectiveLevel)));
  if (lvl <= 0) {
    const spec = getProSkillSpec(skillId);
    return sanitizeStoryText(`UNLOCKS AT SEASON ${spec.unlockSeason}`);
  }
  switch (skillId) {
    case 'outside_foot_curve':
      return sanitizeStoryText(`CURVE BEND: +${Math.round(lvl * 2.5)} PERCENT`);
    case 'dipping_knuckle':
      return sanitizeStoryText(`TOP DIP CONTROL: +${lvl * 4} PERCENT`);
    case 'soft_loft_chip':
      return sanitizeStoryText(`CHIP CLEARANCE: +${lvl * 4} PERCENT`);
    case 'steady_wind_control':
      return sanitizeStoryText(`WIND REDUCTION: ${lvl * 3} PERCENT`);
    case 'rocket_shot_power': {
      const bonus = lvl * 2.5;
      const bonusStr = Number.isInteger(bonus) ? String(bonus) : bonus.toFixed(1);
      return sanitizeStoryText(`TOP SPEED: +${bonusStr} KM/H`);
    }
    case 'bicycle_volley_timing':
      return sanitizeStoryText(`VOLLEY WINDOW: +${Math.round(lvl * 3.5)} PERCENT`);
    case 'power_header_leap':
      return sanitizeStoryText(`AERIAL POWER: +${lvl * 15} PTS`);
    case 'ice_grip_cleats':
      return sanitizeStoryText(`STORM STABILITY: +${lvl * 6} PERCENT`);
    case 'quick_pass_vision': {
      const px = lvl * 2.5;
      const pxStr = Number.isInteger(px) ? String(px) : px.toFixed(1);
      return sanitizeStoryText(`PASS RING: +${pxStr} PX`);
    }
    case 'calm_final_shot':
      return sanitizeStoryText(`FINAL STAR FOCUS: ${Math.round(lvl * 2.5)} PERCENT`);
    case 'captain_morale_boost': {
      const charges = lvl >= 8 ? 2 : 1;
      return sanitizeStoryText(
        `STAR SHIELD: ${charges} ${charges === 1 ? 'SAVE' : 'SAVES'} PER MATCH`,
      );
    }
    case 'champion_instinct_2027':
      return sanitizeStoryText(`GOAL POINTS AND GOLD: +${lvl * 3} PERCENT`);
    default:
      return sanitizeStoryText(`LEVEL ${lvl} ACTIVE`);
  }
}

// ============================================================================
// 3. UNIFIED CEL-SHADED 2.5D PROCEDURAL SIDELINE MASCOT RENDERER
// Crisp 2.5px #0f172a ink outlines, lively idle bounce, excited jump + cheer
// animation when cheerTimer > 0, usable on left touchline (x: 68, y: 630) AND
// enlarged in the Locker Room showcase!
// ============================================================================

export type MascotAnimState = 'idle' | 'anticipation' | 'celebrate';

export function drawSidelineMascot(
  ctx: CanvasRenderingContext2D,
  mascotId: string | undefined,
  x: number,
  y: number,
  scale: number,
  time: number,
  cheerTimer: number,
  animState?: MascotAnimState,
): void {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(scale) ||
    scale <= 0.05
  ) {
    return;
  }

  const spec = getMascotSpec(mascotId);
  const id = spec.id;
  const resolvedState: MascotAnimState =
    animState ?? (cheerTimer > 0.01 ? 'celebrate' : 'idle');
  const isCheering = resolvedState === 'celebrate' || cheerTimer > 0.01;
  const isAnticipating = resolvedState === 'anticipation' && !isCheering;
  const s = Math.max(12, 34 * scale);
  const inkW = Math.max(1.8, Math.min(2.6, 2.3 * Math.sqrt(scale)));

  // Hotfix 16D-3A: Unique reactive 3-state motion per mascot
  let dx = 0;
  let totalJump = Math.abs(Math.sin(time * 3.6)) * s * 0.1;
  let wobbleRot = Math.sin(time * 2.6) * 0.045;
  let flipScaleX = 1;

  if (isCheering) {
    totalJump = Math.abs(Math.sin(time * 12.2)) * s * 0.56;
    wobbleRot = Math.sin(time * 14.5) * 0.16;
  } else if (isAnticipating) {
    totalJump = Math.abs(Math.sin(time * 9.8)) * s * 0.28;
    wobbleRot = Math.sin(time * 12) * 0.09;
  }

  switch (id) {
    case 'pip_penguin':
      if (!isCheering && !isAnticipating) {
        dx = Math.sin(time * 2.4) * s * 0.24;
        wobbleRot = Math.sin(time * 2.4) * 0.22;
      } else if (isCheering) {
        flipScaleX = Math.cos(time * 9.5);
      }
      break;
    case 'blitzen_reindeer':
      if (!isCheering && !isAnticipating) {
        totalJump = Math.abs(Math.sin(time * 5.8)) * s * 0.14;
        wobbleRot = Math.sin(time * 5.8) * 0.08;
      } else if (isCheering) {
        totalJump = Math.abs(Math.sin(time * 11)) * s * 0.64;
      }
      break;
    case 'barnaby_bear':
      if (isCheering) {
        totalJump = Math.abs(Math.sin(time * 10.5)) * s * 0.48;
      }
      break;
    case 'jingles_elf':
      if (isCheering) {
        totalJump = Math.abs(Math.sin(time * 13)) * s * 0.62;
        wobbleRot = Math.sin(time * 8) * 0.24;
      }
      break;
    case 'frosty_yeti_cub':
      if (!isCheering && !isAnticipating) {
        dx = Math.sin(time * 2.8) * s * 0.14;
        wobbleRot = Math.sin(time * 2.8) * 0.16;
      }
      break;
    case 'starlight_phoenix':
      if (!isCheering && !isAnticipating) {
        totalJump = s * 0.18 + Math.sin(time * 4.2) * s * 0.12;
      } else if (isCheering) {
        dx = Math.sin(time * 6.5) * s * 0.28;
        totalJump = s * 0.35 + Math.cos(time * 6.5) * s * 0.22;
      }
      break;
    case 'aurora_fox':
      if (!isCheering && !isAnticipating) {
        totalJump = Math.max(0, Math.sin(time * 3.4)) * s * 0.16;
      } else if (isCheering) {
        flipScaleX = Math.cos(time * 8.5);
      }
      break;
    case 'nutcracker_drummer':
      if (!isCheering && !isAnticipating) {
        totalJump = Math.abs(Math.sin(time * 6.4)) * s * 0.1;
        wobbleRot = Math.sin(time * 6.4) * 0.06;
      }
      break;
    case 'clockwork_soldier':
      if (isCheering) {
        wobbleRot = (time * 6.5) % (Math.PI * 2);
      }
      break;
    case 'mascot_2027_golden_dragon':
    default:
      if (!isCheering && !isAnticipating) {
        totalJump = s * 0.14 + Math.sin(time * 4.6) * s * 0.08;
      } else if (isCheering) {
        flipScaleX = Math.cos(time * 10);
        wobbleRot = Math.sin(time * 11) * 0.28;
      }
      break;
  }

  ctx.save();

  // Elliptical ground shadow anchored cleanly at (x + dx, y)
  const shScale = Math.max(0.45, Math.min(1, 1 - totalJump / Math.max(1, s * 1.4)));
  ctx.fillStyle = `rgba(15, 23, 42, ${0.32 * shScale})`;
  ctx.beginPath();
  ctx.ellipse(
    x + dx,
    y + s * 0.06,
    Math.max(4, s * 0.58 * shScale),
    Math.max(2, s * 0.18 * shScale),
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  // Translate to mascot body center
  ctx.translate(x + dx, y - s * 0.44 - totalJump);
  ctx.rotate(wobbleRot);
  if (Math.abs(flipScaleX - 1) > 0.01) {
    ctx.scale(Math.abs(flipScaleX) < 0.2 ? (flipScaleX >= 0 ? 0.2 : -0.2) : flipScaleX, 1);
  }

  // Joyful aura glow ring when cheering a goal!
  if (isCheering) {
    const auraR = Math.max(6, s * 1.15);
    const aura = ctx.createRadialGradient(0, 0, Math.max(1, s * 0.14), 0, 0, auraR);
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
    aura.addColorStop(0.55, 'rgba(251, 191, 36, 0.22)');
    aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  const flap =
    Math.sin(time * (isCheering ? 18 : isAnticipating ? 12 : 6.2)) *
    (isCheering ? 0.55 : isAnticipating ? 0.36 : 0.2);

  switch (id) {
    case 'pip_penguin':
      drawPipPenguin(ctx, s, inkW, flap, isCheering);
      if (!isCheering) {
        // Idle signature trick: juggle 2 mini snowballs overhead
        for (let b = 0; b < 2; b++) {
          const ph = time * 4.5 + b * Math.PI;
          const bx = Math.cos(ph) * s * 0.42;
          const by = -s * 0.72 - Math.abs(Math.sin(ph)) * s * 0.28;
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = THEME.ink;
          ctx.lineWidth = Math.max(1.2, inkW * 0.7);
          ctx.beginPath();
          ctx.arc(bx, by, s * 0.11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      break;
    case 'barnaby_bear':
      drawBarnabyBear(ctx, s, inkW, flap, isCheering);
      break;
    case 'jingles_elf':
      drawJinglesElf(ctx, s, inkW, flap, isCheering, time);
      break;
    case 'blitzen_reindeer':
      drawBlitzenReindeer(ctx, s, inkW, flap, isCheering, time);
      break;
    case 'nutcracker_drummer':
      drawNutcrackerDrummer(ctx, s, inkW, flap, isCheering, time);
      break;
    case 'frosty_yeti_cub':
      drawFrostyYetiCub(ctx, s, inkW, flap, isCheering);
      break;
    case 'aurora_fox':
      drawAuroraFox(ctx, s, inkW, flap, isCheering, time);
      break;
    case 'clockwork_soldier':
      drawClockworkSoldier(ctx, s, inkW, flap, isCheering, time);
      break;
    case 'starlight_phoenix':
      drawStarlightPhoenix(ctx, s, inkW, flap, isCheering, time);
      break;
    case 'mascot_2027_golden_dragon':
    default:
      drawGoldenDragon(ctx, s, inkW, flap, isCheering, time);
      break;
  }

  ctx.restore();
}

function drawEyes(
  ctx: CanvasRenderingContext2D,
  lx: number,
  rx: number,
  y: number,
  r: number,
  isCheering: boolean,
  eyeColor: string = THEME.ink,
) {
  const rad = Math.max(1.4, r);
  if (isCheering) {
    // Happy curved cheering eyes (^ ^)
    ctx.strokeStyle = eyeColor;
    ctx.lineWidth = Math.max(1.8, rad * 0.9);
    ctx.lineCap = 'round';
    for (const ex of [lx, rx]) {
      ctx.beginPath();
      ctx.arc(ex, y + rad * 0.4, Math.max(1.5, rad * 1.15), Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    return;
  }
  ctx.fillStyle = eyeColor;
  ctx.beginPath();
  ctx.arc(lx, y, rad, 0, Math.PI * 2);
  ctx.arc(rx, y, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(lx - rad * 0.3, y - rad * 0.3, Math.max(0.7, rad * 0.36), 0, Math.PI * 2);
  ctx.arc(rx - rad * 0.3, y - rad * 0.3, Math.max(0.7, rad * 0.36), 0, Math.PI * 2);
  ctx.fill();
}

function drawPipPenguin(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
) {
  // Cute orange penguin feet
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.beginPath();
  ctx.ellipse(-s * 0.16, s * 0.43, Math.max(2, s * 0.15), Math.max(1.5, s * 0.08), -0.1, 0, Math.PI * 2);
  ctx.ellipse(s * 0.16, s * 0.43, Math.max(2, s * 0.15), Math.max(1.5, s * 0.08), 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flapping navy flippers
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * s * 0.32, -s * 0.02);
    ctx.rotate(side * (isCheering ? -0.95 + flap : 0.35 + flap));
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.ellipse(side * s * 0.12, s * 0.06, Math.max(2, s * 0.19), Math.max(1.5, s * 0.095), side * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Plump cel-shaded penguin body & crisp snow-white belly
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.02, Math.max(4, s * 0.37), Math.max(4, s * 0.44), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.08, Math.max(3, s * 0.25), Math.max(3, s * 0.32), 0, 0, Math.PI * 2);
  ctx.fill();

  // Ice-cyan winter scarf
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.16, Math.max(3, s * 0.33), Math.max(2, s * 0.1), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(s * 0.1, -s * 0.16, s * 0.12, s * 0.24);
  ctx.strokeRect(s * 0.1, -s * 0.16, s * 0.12, s * 0.24);

  // Head & expressive eyes + bright orange beak
  const headY = -s * 0.36;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.29), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(-s * 0.09, headY + s * 0.04, Math.max(2, s * 0.13), 0, Math.PI * 2);
  ctx.arc(s * 0.09, headY + s * 0.04, Math.max(2, s * 0.13), 0, Math.PI * 2);
  ctx.fill();

  drawEyes(ctx, -s * 0.1, s * 0.1, headY - s * 0.01, s * 0.055, isCheering);

  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.8;
  ctx.beginPath();
  ctx.moveTo(-s * 0.09, headY + s * 0.06);
  ctx.lineTo(s * 0.09, headY + s * 0.06);
  ctx.lineTo(0, headY + s * 0.19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny red pom-pom winter beanie
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(0, headY - s * 0.18, Math.max(3, s * 0.22), Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, headY - s * 0.42, Math.max(2, s * 0.09), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBarnabyBear(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
) {
  // Stubby polar bear paws
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.beginPath();
  ctx.ellipse(-s * 0.18, s * 0.42, Math.max(2, s * 0.14), Math.max(1.5, s * 0.09), 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.18, s * 0.42, Math.max(2, s * 0.14), Math.max(1.5, s * 0.09), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheerful waving bear arms
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * s * 0.34, -s * 0.02);
    ctx.rotate(side * (isCheering ? -1.05 + flap : 0.25 + flap));
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.ellipse(side * s * 0.11, s * 0.04, Math.max(2, s * 0.18), Math.max(1.5, s * 0.11), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Round snowy bear torso with cozy red holiday sweater vest
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.04, Math.max(4, s * 0.4), Math.max(4, s * 0.42), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.09, Math.max(3, s * 0.32), Math.max(3, s * 0.25), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-s * 0.26, s * 0.05, s * 0.52, s * 0.08);

  // Bear ears + fluffy white head + snout
  const headY = -s * 0.36;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(-s * 0.22, headY - s * 0.22, Math.max(2, s * 0.12), 0, Math.PI * 2);
  ctx.arc(s * 0.22, headY - s * 0.22, Math.max(2, s * 0.12), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.31), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout + dark button nose
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.ellipse(0, headY + s * 0.09, Math.max(2, s * 0.14), Math.max(2, s * 0.1), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = THEME.ink;
  ctx.beginPath();
  ctx.ellipse(0, headY + s * 0.05, Math.max(1.5, s * 0.07), Math.max(1.2, s * 0.05), 0, 0, Math.PI * 2);
  ctx.fill();

  drawEyes(ctx, -s * 0.12, s * 0.12, headY - s * 0.04, s * 0.052, isCheering);
}

function drawJinglesElf(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
  time: number,
) {
  // Curled elf boots
  ctx.fillStyle = '#065f46';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.beginPath();
  ctx.ellipse(-s * 0.16, s * 0.43, Math.max(2, s * 0.14), Math.max(1.5, s * 0.08), 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.16, s * 0.43, Math.max(2, s * 0.14), Math.max(1.5, s * 0.08), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arms
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * s * 0.28, -s * 0.04);
    ctx.rotate(side * (isCheering ? -1.1 + flap : 0.3 + flap));
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.ellipse(side * s * 0.12, s * 0.04, Math.max(2, s * 0.17), Math.max(1.5, s * 0.085), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Emerald tunic + gold belt buckle
  ctx.fillStyle = '#10b981';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, s * 0.36);
  ctx.lineTo(-s * 0.24, -s * 0.18);
  ctx.lineTo(s * 0.24, -s * 0.18);
  ctx.lineTo(s * 0.34, s * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-s * 0.3, s * 0.08, s * 0.6, s * 0.1);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-s * 0.09, s * 0.06, s * 0.18, s * 0.14);
  ctx.strokeRect(-s * 0.09, s * 0.06, s * 0.18, s * 0.14);

  // Pointed elf ears + cheerful face
  const headY = -s * 0.36;
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(-s * 0.24, headY - s * 0.02);
  ctx.lineTo(-s * 0.44, headY - s * 0.12);
  ctx.lineTo(-s * 0.24, headY + s * 0.09);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.24, headY - s * 0.02);
  ctx.lineTo(s * 0.44, headY - s * 0.12);
  ctx.lineTo(s * 0.24, headY + s * 0.09);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.27), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawEyes(ctx, -s * 0.1, s * 0.1, headY - s * 0.02, s * 0.05, isCheering);
  // Rosy cheeks
  ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
  ctx.beginPath();
  ctx.arc(-s * 0.15, headY + s * 0.07, Math.max(1.5, s * 0.05), 0, Math.PI * 2);
  ctx.arc(s * 0.15, headY + s * 0.07, Math.max(1.5, s * 0.05), 0, Math.PI * 2);
  ctx.fill();

  // Tall pointed emerald & crimson elf cap with jingling golden bell!
  const bellSwing = Math.sin(time * 7) * s * 0.06;
  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.moveTo(-s * 0.28, headY - s * 0.15);
  ctx.quadraticCurveTo(0, headY - s * 0.72, s * 0.36 + bellSwing, headY - s * 0.44);
  ctx.lineTo(s * 0.26, headY - s * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-s * 0.3, headY - s * 0.22, s * 0.6, s * 0.1);
  ctx.strokeRect(-s * 0.3, headY - s * 0.22, s * 0.6, s * 0.1);

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(s * 0.38 + bellSwing, headY - s * 0.42, Math.max(2, s * 0.1), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawBlitzenReindeer(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
  time: number,
) {
  // Hooves
  ctx.fillStyle = '#18181b';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.beginPath();
  ctx.ellipse(-s * 0.16, s * 0.43, Math.max(2, s * 0.12), Math.max(1.5, s * 0.08), 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.16, s * 0.43, Math.max(2, s * 0.12), Math.max(1.5, s * 0.08), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm chestnut body + cream belly
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.05, Math.max(4, s * 0.34), Math.max(4, s * 0.38), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.09, Math.max(3, s * 0.2), Math.max(3, s * 0.25), 0, 0, Math.PI * 2);
  ctx.fill();

  // Gold bell collar
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.16, Math.max(3, s * 0.3), Math.max(2, s * 0.08), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, -s * 0.08, Math.max(2, s * 0.09), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Branching golden-brown antlers
  const headY = -s * 0.36;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = Math.max(4, s * 0.15);
    ctx.beginPath();
    ctx.moveTo(side * s * 0.14, headY - s * 0.2);
    ctx.lineTo(side * s * 0.32, headY - s * 0.56);
    ctx.moveTo(side * s * 0.24, headY - s * 0.4);
    ctx.lineTo(side * s * 0.14, headY - s * 0.54);
    ctx.stroke();

    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = Math.max(2, s * 0.075);
    ctx.stroke();
  }

  // Head + glowing fiery nose!
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawEyes(ctx, -s * 0.11, s * 0.11, headY - s * 0.05, s * 0.052, isCheering);

  const glowPulse = 0.8 + 0.2 * Math.sin(time * 10 + flap);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(0, headY + s * 0.09, Math.max(2.5, s * 0.11 * glowPulse), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-s * 0.03, headY + s * 0.06, Math.max(1, s * 0.035), 0, Math.PI * 2);
  ctx.fill();
}

function drawNutcrackerDrummer(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
  time: number,
) {
  // Polished boots
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.fillRect(-s * 0.22, s * 0.3, s * 0.16, s * 0.16);
  ctx.strokeRect(-s * 0.22, s * 0.3, s * 0.16, s * 0.16);
  ctx.fillRect(s * 0.06, s * 0.3, s * 0.16, s * 0.16);
  ctx.strokeRect(s * 0.06, s * 0.3, s * 0.16, s * 0.16);

  // Crimson guard jacket with gold frogging
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.fillRect(-s * 0.3, -s * 0.2, s * 0.6, s * 0.52);
  ctx.strokeRect(-s * 0.3, -s * 0.2, s * 0.6, s * 0.52);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, -s * 0.08);
  ctx.lineTo(s * 0.22, -s * 0.08);
  ctx.moveTo(-s * 0.22, s * 0.04);
  ctx.lineTo(s * 0.22, s * 0.04);
  ctx.stroke();

  // Miniature festive marching drum & animated drumsticks!
  const drumBeat = Math.sin(time * (isCheering ? 22 : 11));
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.fillRect(-s * 0.24, s * 0.1, s * 0.48, s * 0.22);
  ctx.strokeRect(-s * 0.24, s * 0.1, s * 0.48, s * 0.22);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(-s * 0.26, s * 0.07, s * 0.52, s * 0.07);
  ctx.strokeRect(-s * 0.26, s * 0.07, s * 0.52, s * 0.07);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = Math.max(2, s * 0.06);
  ctx.beginPath();
  ctx.moveTo(-s * 0.36, -s * 0.04 + drumBeat * s * 0.06);
  ctx.lineTo(-s * 0.08, s * 0.1 + drumBeat * s * 0.04);
  ctx.moveTo(s * 0.36, -s * 0.04 - drumBeat * s * 0.06);
  ctx.lineTo(s * 0.08, s * 0.1 - drumBeat * s * 0.04);
  ctx.stroke();

  // Head + mustache + tall black shako hat with gold crest
  const headY = -s * 0.36;
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.25), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawEyes(ctx, -s * 0.09, s * 0.09, headY - s * 0.03, s * 0.048, isCheering);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = Math.max(1.8, s * 0.055);
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, headY + s * 0.09);
  ctx.quadraticCurveTo(0, headY + s * 0.03, s * 0.14, headY + s * 0.09);
  ctx.stroke();

  // Tall shako hat
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-s * 0.22, headY - s * 0.58, s * 0.44, s * 0.38);
  ctx.strokeRect(-s * 0.22, headY - s * 0.58, s * 0.44, s * 0.38);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-s * 0.22, headY - s * 0.28, s * 0.44, s * 0.08);
  ctx.beginPath();
  ctx.arc(0, headY - s * 0.42, Math.max(2, s * 0.08), 0, Math.PI * 2);
  ctx.fill();
  void flap;
}

function drawFrostyYetiCub(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
) {
  // Fluffy icy cub arms
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * s * 0.36, -s * 0.04);
    ctx.rotate(side * (isCheering ? -1.1 + flap : 0.28 + flap));
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.ellipse(side * s * 0.12, s * 0.04, Math.max(2, s * 0.19), Math.max(1.5, s * 0.12), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Shaggy glacier-blue & snow-white yeti body
  ctx.fillStyle = '#f0f9ff';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.05, Math.max(4, s * 0.42), Math.max(4, s * 0.41), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.1, Math.max(3, s * 0.26), Math.max(3, s * 0.27), 0, 0, Math.PI * 2);
  ctx.fill();

  // Little curved ice horns + fluffy yeti cub head
  const headY = -s * 0.34;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.18, headY - s * 0.18);
    ctx.quadraticCurveTo(side * s * 0.38, headY - s * 0.32, side * s * 0.28, headY - s * 0.52);
    ctx.quadraticCurveTo(side * s * 0.2, headY - s * 0.34, side * s * 0.08, headY - s * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.31), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#7dd3fc';
  ctx.beginPath();
  ctx.ellipse(0, headY + s * 0.02, Math.max(3, s * 0.23), Math.max(2, s * 0.17), 0, 0, Math.PI * 2);
  ctx.fill();

  drawEyes(ctx, -s * 0.11, s * 0.11, headY - s * 0.02, s * 0.054, isCheering, '#0f172a');
  // Happy icy grin with tiny fang
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.7;
  ctx.beginPath();
  ctx.moveTo(-s * 0.09, headY + s * 0.1);
  ctx.lineTo(-s * 0.05, headY + s * 0.17);
  ctx.lineTo(-s * 0.01, headY + s * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawAuroraFox(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
  time: number,
) {
  // Shimmering oversized aurora-tipped fluffy fox tail!
  const tailWag = Math.sin(time * (isCheering ? 14 : 5)) * 0.26;
  ctx.save();
  ctx.translate(s * 0.24, s * 0.16);
  ctx.rotate(tailWag);
  const grad = ctx.createLinearGradient(0, 0, s * 0.65, -s * 0.35);
  grad.addColorStop(0, '#f97316');
  grad.addColorStop(0.55, '#2dd4bf');
  grad.addColorStop(1, '#a855f7');
  ctx.fillStyle = grad;
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(s * 0.55, s * 0.08, s * 0.64, -s * 0.3);
  ctx.quadraticCurveTo(s * 0.34, -s * 0.42, 0, -s * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Sleek orange & white fox body
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.08, Math.max(4, s * 0.32), Math.max(4, s * 0.36), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.12, Math.max(3, s * 0.18), Math.max(3, s * 0.24), 0, 0, Math.PI * 2);
  ctx.fill();

  // Tall pointed fox ears + expressive face
  const headY = -s * 0.34;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.08, headY - s * 0.18);
    ctx.lineTo(side * s * 0.3, headY - s * 0.54);
    ctx.lineTo(side * s * 0.28, headY - s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.moveTo(side * s * 0.14, headY - s * 0.22);
    ctx.lineTo(side * s * 0.25, headY - s * 0.42);
    ctx.lineTo(side * s * 0.24, headY - s * 0.16);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.ellipse(0, headY, Math.max(4, s * 0.31), Math.max(4, s * 0.25), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream cheek tufts
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.ellipse(0, headY + s * 0.1, Math.max(3, s * 0.26), Math.max(2, s * 0.12), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = THEME.ink;
  ctx.beginPath();
  ctx.arc(0, headY + s * 0.09, Math.max(1.6, s * 0.06), 0, Math.PI * 2);
  ctx.fill();

  drawEyes(ctx, -s * 0.12, s * 0.12, headY - s * 0.03, s * 0.052, isCheering);
  void flap;
}

function drawClockworkSoldier(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
  time: number,
) {
  // Spinning golden wind-up key behind back!
  ctx.save();
  ctx.translate(s * 0.34, -s * 0.02);
  const keyScaleY = 0.45 + 0.55 * Math.abs(Math.cos(time * (isCheering ? 9 : 3.5)));
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-s * 0.08, -s * 0.04, s * 0.18, s * 0.08);
  ctx.strokeRect(-s * 0.08, -s * 0.04, s * 0.18, s * 0.08);
  ctx.beginPath();
  ctx.ellipse(s * 0.16, -s * 0.08 * keyScaleY, Math.max(2, s * 0.1), Math.max(1.5, s * 0.08 * keyScaleY), 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.16, s * 0.08 * keyScaleY, Math.max(2, s * 0.1), Math.max(1.5, s * 0.08 * keyScaleY), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Legs
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.85;
  ctx.fillRect(-s * 0.2, s * 0.28, s * 0.15, s * 0.18);
  ctx.strokeRect(-s * 0.2, s * 0.28, s * 0.15, s * 0.18);
  ctx.fillRect(s * 0.05, s * 0.28, s * 0.15, s * 0.18);
  ctx.strokeRect(s * 0.05, s * 0.28, s * 0.15, s * 0.18);

  // Navy & brass clockwork torso with glowing clock dial chest!
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.fillRect(-s * 0.3, -s * 0.22, s * 0.6, s * 0.52);
  ctx.strokeRect(-s * 0.3, -s * 0.22, s * 0.6, s * 0.52);

  // Glowing golden clock dial on chest
  ctx.fillStyle = '#fef9c3';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = Math.max(1.6, inkW * 0.85);
  ctx.beginPath();
  ctx.arc(0, s * 0.04, Math.max(3, s * 0.17), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const handAng = time * (isCheering ? 6 : 1.5);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.04);
  ctx.lineTo(Math.cos(handAng) * s * 0.11, s * 0.04 + Math.sin(handAng) * s * 0.11);
  ctx.stroke();

  // Brass visor helmet & face
  const headY = -s * 0.38;
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.26), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawEyes(ctx, -s * 0.09, s * 0.09, headY, s * 0.05, isCheering, '#0284c7');

  // Brass dome cap & crest
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, headY - s * 0.12, Math.max(4, s * 0.26), Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  void flap;
}

function drawStarlightPhoenix(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
  time: number,
) {
  // Radiant fiery feather tail plumes
  const shimmer = Math.sin(time * 9) * s * 0.06;
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.9;
  ctx.beginPath();
  ctx.moveTo(-s * 0.16, s * 0.22);
  ctx.lineTo(-s * 0.28 + shimmer, s * 0.56);
  ctx.lineTo(0, s * 0.42);
  ctx.lineTo(s * 0.28 - shimmer, s * 0.56);
  ctx.lineTo(s * 0.16, s * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing fiery golden-orange wings
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * s * 0.24, -s * 0.08);
    ctx.rotate(side * (isCheering ? -0.65 + flap : 0.2 + flap));
    const wGrad = ctx.createLinearGradient(0, 0, side * s * 0.45, -s * 0.2);
    wGrad.addColorStop(0, '#f97316');
    wGrad.addColorStop(0.55, '#fbbf24');
    wGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = wGrad;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.ellipse(side * s * 0.24, -s * 0.04, Math.max(3, s * 0.3), Math.max(2, s * 0.15), side * -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Fiery phoenix body + radiant gold chest
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.02, Math.max(4, s * 0.31), Math.max(4, s * 0.36), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.05, Math.max(3, s * 0.18), Math.max(3, s * 0.24), 0, 0, Math.PI * 2);
  ctx.fill();

  // Crown crest plumes + head + golden beak
  const headY = -s * 0.36;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, headY - s * 0.18);
  ctx.lineTo(-s * 0.22, headY - s * 0.5);
  ctx.lineTo(-s * 0.02, headY - s * 0.28);
  ctx.lineTo(0, headY - s * 0.56);
  ctx.lineTo(s * 0.08, headY - s * 0.28);
  ctx.lineTo(s * 0.24, headY - s * 0.48);
  ctx.lineTo(s * 0.14, headY - s * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.26), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawEyes(ctx, -s * 0.1, s * 0.1, headY - s * 0.02, s * 0.05, isCheering);

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, headY + s * 0.05);
  ctx.lineTo(s * 0.08, headY + s * 0.05);
  ctx.lineTo(0, headY + s * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawGoldenDragon(
  ctx: CanvasRenderingContext2D,
  s: number,
  inkW: number,
  flap: number,
  isCheering: boolean,
  time: number,
) {
  // Wagging golden dragon tail with crimson flame tuft
  const tailWag = Math.sin(time * (isCheering ? 14 : 5)) * 0.24;
  ctx.save();
  ctx.rotate(tailWag);
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = Math.max(4, s * 0.22);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.2, s * 0.14);
  ctx.quadraticCurveTo(s * 0.66, s * 0.2, s * 0.74, -s * 0.12);
  ctx.stroke();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = Math.max(2, s * 0.13);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW * 0.8;
  ctx.beginPath();
  ctx.arc(s * 0.76, -s * 0.16, Math.max(2.2, s * 0.12), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Flapping emerald wings
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * s * 0.22, -s * 0.08);
    ctx.rotate(side * (0.35 + flap));
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.ellipse(side * s * 0.22, -s * 0.06, Math.max(3, s * 0.26), Math.max(2, s * 0.14), side * -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Golden torso & warm pale-gold belly
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = THEME.ink;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.ellipse(0, s * 0.06, Math.max(4, s * 0.34), Math.max(4, s * 0.38), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.1, Math.max(3, s * 0.2), Math.max(3, s * 0.26), 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden feet
  ctx.fillStyle = '#f59e0b';
  ctx.lineWidth = inkW * 0.85;
  ctx.beginPath();
  ctx.ellipse(-s * 0.16, s * 0.43, Math.max(2, s * 0.13), Math.max(1.5, s * 0.08), 0, 0, Math.PI * 2);
  ctx.ellipse(s * 0.16, s * 0.43, Math.max(2, s * 0.13), Math.max(1.5, s * 0.08), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crimson scarf
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.2, Math.max(3, s * 0.32), Math.max(2, s * 0.095), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horns & Golden Dragon head
  const headY = -s * 0.44;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, headY - s * 0.18);
  ctx.lineTo(-s * 0.24, headY - s * 0.44);
  ctx.lineTo(-s * 0.02, headY - s * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.14, headY - s * 0.18);
  ctx.lineTo(s * 0.24, headY - s * 0.44);
  ctx.lineTo(s * 0.02, headY - s * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, headY, Math.max(4, s * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawEyes(ctx, -s * 0.1, s * 0.1, headY - s * 0.03, s * 0.052, isCheering);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(0, headY + s * 0.08, Math.max(1.5, s * 0.055), 0, Math.PI * 2);
  ctx.fill();
}
