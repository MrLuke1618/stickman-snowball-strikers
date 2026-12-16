// ============================================================================
// SESSION 6C: GOAL EXPLOSIONS (10 CEL-SHADED PROCEDURAL NET-BURST EFFECTS)
// Completes the 110-Item Locker Room Catalog (90 Core + 10 Mascots + 10 Goal Explosions)
// Strict B2 clear English & zero special characters via sanitizeStoryText().
// ============================================================================
import {THEME} from './constants';
import {sanitizeStoryText} from './RealmOneStoryData';
import {getBalancedItemPrice} from './src/game/EconomySystem';
import {UI_SANS_FONT} from './unifiedUI';
import {clamp} from './utils/helper';

export type GoalExplosionId =
  | 'classic_snow_burst'
  | 'golden_confetti_shower'
  | 'candy_cane_spiral'
  | 'northern_lights_wave'
  | 'gingerbread_cookie_pop'
  | 'crystal_ice_shatter'
  | 'holiday_gift_fountain'
  | 'solar_flame_nova'
  | 'cyber_neon_ring'
  | 'grand_fireworks_2027';

export const DEFAULT_GOAL_EXPLOSION_ID: GoalExplosionId = 'classic_snow_burst';

export interface GoalExplosionSpec {
  id: GoalExplosionId;
  name: string;
  description: string;
  price: number;
  tierAccent: 'cyan' | 'emerald' | 'gold' | 'crimson' | 'violet';
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  ringColor: string;
}

const RAW_GOAL_EXPLOSIONS: readonly GoalExplosionSpec[] = [
  {
    id: 'classic_snow_burst',
    name: sanitizeStoryText('CLASSIC SNOW BURST'),
    description: sanitizeStoryText(
      'Crisp snowflakes and bright snow puffs.',
    ),
    price: 0,
    tierAccent: 'cyan',
    primaryColor: '#ffffff',
    secondaryColor: '#38bdf8',
    accentColor: '#e0f2fe',
    ringColor: '#bae6fd',
  },
  {
    id: 'golden_confetti_shower',
    name: sanitizeStoryText('GOLDEN CONFETTI SHOWER'),
    description: sanitizeStoryText(
      'Shiny gold ribbons and festive confetti.',
    ),
    price: 150,
    tierAccent: 'gold',
    primaryColor: '#fbbf24',
    secondaryColor: '#10b981',
    accentColor: '#ef4444',
    ringColor: '#fef08a',
  },
  {
    id: 'candy_cane_spiral',
    name: sanitizeStoryText('CANDY CANE SPIRAL'),
    description: sanitizeStoryText(
      'Swirling red and white peppermint spirals.',
    ),
    price: 250,
    tierAccent: 'crimson',
    primaryColor: '#ef4444',
    secondaryColor: '#ffffff',
    accentColor: '#fda4af',
    ringColor: '#ef4444',
  },
  {
    id: 'northern_lights_wave',
    name: sanitizeStoryText('NORTHERN LIGHTS WAVE'),
    description: sanitizeStoryText(
      'Glowing teal and violet aurora ripples.',
    ),
    price: 350,
    tierAccent: 'emerald',
    primaryColor: '#2dd4bf',
    secondaryColor: '#a855f7',
    accentColor: '#38bdf8',
    ringColor: '#34d399',
  },
  {
    id: 'gingerbread_cookie_pop',
    name: sanitizeStoryText('GINGERBREAD COOKIE POP'),
    description: sanitizeStoryText(
      'Spiced star cookies and sweet icing crumbs.',
    ),
    price: 550,
    tierAccent: 'gold',
    primaryColor: '#b45309',
    secondaryColor: '#ffffff',
    accentColor: '#ef4444',
    ringColor: '#fde68a',
  },
  {
    id: 'crystal_ice_shatter',
    name: sanitizeStoryText('CRYSTAL ICE SHATTER'),
    description: sanitizeStoryText(
      'Glowing glacier shards with a cyan flash.',
    ),
    price: 750,
    tierAccent: 'cyan',
    primaryColor: '#38bdf8',
    secondaryColor: '#e0f2fe',
    accentColor: '#0284c7',
    ringColor: '#7dd3fc',
  },
  {
    id: 'holiday_gift_fountain',
    name: sanitizeStoryText('HOLIDAY GIFT BOX FOUNTAIN'),
    description: sanitizeStoryText(
      'Wrapped holiday gifts with golden bows.',
    ),
    price: 1000,
    tierAccent: 'crimson',
    primaryColor: '#dc2626',
    secondaryColor: '#10b981',
    accentColor: '#fbbf24',
    ringColor: '#fbbf24',
  },
  {
    id: 'solar_flame_nova',
    name: sanitizeStoryText('SOLAR FLAME NOVA'),
    description: sanitizeStoryText(
      'Blazing gold and crimson solar net wave.',
    ),
    price: 1350,
    tierAccent: 'crimson',
    primaryColor: '#f97316',
    secondaryColor: '#fbbf24',
    accentColor: '#ef4444',
    ringColor: '#fde047',
  },
  {
    id: 'cyber_neon_ring',
    name: sanitizeStoryText('CYBER NEON RING'),
    description: sanitizeStoryText(
      'Electric cyan and magenta laser rings.',
    ),
    price: 1800,
    tierAccent: 'violet',
    primaryColor: '#22d3ee',
    secondaryColor: '#e879f9',
    accentColor: '#ffffff',
    ringColor: '#22d3ee',
  },
  {
    id: 'grand_fireworks_2027',
    name: sanitizeStoryText('2027 GRAND FIREWORKS'),
    description: sanitizeStoryText(
      'Dazzling 2027 New Year fireworks bloom.',
    ),
    price: 2800,
    tierAccent: 'gold',
    primaryColor: '#fbbf24',
    secondaryColor: '#ef4444',
    accentColor: '#22d3ee',
    ringColor: '#fef08a',
  },
] as const;

export const GOAL_EXPLOSIONS: readonly GoalExplosionSpec[] =
  RAW_GOAL_EXPLOSIONS.map((exp, idx) => ({
    ...exp,
    price: getBalancedItemPrice(idx, RAW_GOAL_EXPLOSIONS.length, false),
  }));

const EXPLOSION_BY_ID = new Map<string, GoalExplosionSpec>(
  GOAL_EXPLOSIONS.map((spec) => [spec.id, spec]),
);

export function getGoalExplosionSpec(
  id: string | null | undefined,
): GoalExplosionSpec {
  if (typeof id === 'string') {
    const found = EXPLOSION_BY_ID.get(id);
    if (found) return found;
  }
  return GOAL_EXPLOSIONS[0];
}

// ============================================================================
// PROCEDURAL 60 FPS GOAL EXPLOSION PARTICLE & SHOCKWAVE ENGINE
// Supports both World-Space (Active Matches & Replays) and Screen-Space
// (Locker Room Upper Goal-Net Live Showcase) with zero GC churn in draw().
// ============================================================================

type ExplosionParticleShape =
  | 'SNOW_PUFF'
  | 'SNOWFLAKE'
  | 'CONFETTI'
  | 'RIBBON'
  | 'PEPPERMINT'
  | 'SPARKLE_STAR'
  | 'AURORA_MOTE'
  | 'STAR_COOKIE'
  | 'ROUND_COOKIE'
  | 'GUMDROP'
  | 'ICE_SHARD'
  | 'GIFT_BOX'
  | 'FLAME_TONGUE'
  | 'EMBER'
  | 'PIXEL_SPARK'
  | 'FIREWORK_STREAK'
  | 'BADGE_2027';

interface ExplosionParticle {
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  color: string;
  secondaryColor: string;
  shape: ExplosionParticleShape;
  age: number;
  delay: number;
  maxAge: number;
  gravity: number;
  drag: number;
  flutterAmp: number;
  flutterFreq: number;
  phase: number;
}

type ExplosionRingKind =
  | 'CIRCLE'
  | 'FROST_FLASH'
  | 'SPIRAL_TWIN'
  | 'AURORA_WAVE'
  | 'SOLAR_NOVA'
  | 'CYBER_HEX'
  | 'CYBER_CIRCLE';

interface ExplosionRing {
  kind: ExplosionRingKind;
  offsetX: number;
  offsetY: number;
  startR: number;
  endR: number;
  age: number;
  delay: number;
  maxAge: number;
  color: string;
  secondaryColor: string;
  lineWidth: number;
  spinSpeed: number;
}

export interface GoalExplosionInstance {
  explosionId: GoalExplosionId;
  space: 'WORLD' | 'SCREEN';
  originX: number;
  originY: number;
  originZ: number;
  scaleFactor: number;
  age: number;
  duration: number;
  particles: ExplosionParticle[];
  rings: ExplosionRing[];
}

export interface ProjectPointResult {
  sx: number;
  sy: number;
  scale: number;
  visible: boolean;
}

const MAX_ACTIVE_GOAL_EXPLOSIONS = 4;

function createParticlesForExplosion(
  id: GoalExplosionId,
): {particles: ExplosionParticle[]; rings: ExplosionRing[]; duration: number} {
  const particles: ExplosionParticle[] = [];
  const rings: ExplosionRing[] = [];

  if (id === 'classic_snow_burst') {
    rings.push(
      {
        kind: 'CIRCLE',
        offsetX: 0,
        offsetY: 0,
        startR: 10,
        endR: 112,
        age: 0,
        delay: 0,
        maxAge: 0.56,
        color: '#e0f2fe',
        secondaryColor: '#38bdf8',
        lineWidth: 7.5,
        spinSpeed: 0,
      },
      {
        kind: 'CIRCLE',
        offsetX: 0,
        offsetY: 0,
        startR: 6,
        endR: 78,
        age: 0,
        delay: 0.06,
        maxAge: 0.48,
        color: '#ffffff',
        secondaryColor: '#bae6fd',
        lineWidth: 4.5,
        spinSpeed: 0,
      },
    );

    // Billowing cel-shaded snow puffs
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 72 + Math.random() * 140;
      particles.push({
        dx: (Math.random() - 0.5) * 14,
        dy: (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 26,
        size: 8.5 + Math.random() * 7.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5,
        color: i % 3 === 0 ? '#e0f2fe' : '#ffffff',
        secondaryColor: '#bae6fd',
        shape: 'SNOW_PUFF',
        age: 0,
        delay: 0,
        maxAge: 0.62 + Math.random() * 0.4,
        gravity: 165,
        drag: 2.2,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Crisp cel-shaded 6-point snowflakes
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const spd = 95 + Math.random() * 160;
      particles.push({
        dx: (Math.random() - 0.5) * 10,
        dy: (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 36,
        size: 8 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        color: i % 2 === 0 ? '#ffffff' : '#bae6fd',
        secondaryColor: '#38bdf8',
        shape: 'SNOWFLAKE',
        age: 0,
        delay: Math.random() * 0.05,
        maxAge: 0.8 + Math.random() * 0.42,
        gravity: 135,
        drag: 1.8,
        flutterAmp: 18,
        flutterFreq: 6,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return {particles, rings, duration: 1.28};
  }

  if (id === 'golden_confetti_shower') {
    rings.push(
      {
        kind: 'CIRCLE',
        offsetX: 0,
        offsetY: 0,
        startR: 10,
        endR: 122,
        age: 0,
        delay: 0,
        maxAge: 0.56,
        color: '#fbbf24',
        secondaryColor: '#fef08a',
        lineWidth: 7.5,
        spinSpeed: 0,
      },
      {
        kind: 'CIRCLE',
        offsetX: 0,
        offsetY: 0,
        startR: 8,
        endR: 86,
        age: 0,
        delay: 0.08,
        maxAge: 0.5,
        color: '#fef9c3',
        secondaryColor: '#fbbf24',
        lineWidth: 4.2,
        spinSpeed: 0,
      },
    );

    const confettiCols = ['#fbbf24', '#10b981', '#ef4444', '#fef08a', '#fbbf24'];
    for (let i = 0; i < 28; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.55;
      const spd = 95 + Math.random() * 190;
      particles.push({
        dx: (Math.random() - 0.5) * 20,
        dy: (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: 6.5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        color: confettiCols[i % confettiCols.length],
        secondaryColor: '#fef9c3',
        shape: i % 4 === 0 ? 'RIBBON' : 'CONFETTI',
        age: 0,
        delay: Math.random() * 0.08,
        maxAge: 0.92 + Math.random() * 0.45,
        gravity: 215,
        drag: 1.65,
        flutterAmp: 42,
        flutterFreq: 9.5,
        phase: Math.random() * Math.PI * 2,
      });
    }

    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 80 + Math.random() * 135;
      particles.push({
        dx: 0,
        dy: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 7.5 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8,
        color: '#fef08a',
        secondaryColor: '#fbbf24',
        shape: 'SPARKLE_STAR',
        age: 0,
        delay: 0.04 * (i % 3),
        maxAge: 0.65 + Math.random() * 0.3,
        gravity: 65,
        drag: 1.9,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }
    return {particles, rings, duration: 1.42};
  }

  if (id === 'candy_cane_spiral') {
    rings.push({
      kind: 'SPIRAL_TWIN',
      offsetX: 0,
      offsetY: 0,
      startR: 12,
      endR: 126,
      age: 0,
      delay: 0,
      maxAge: 0.85,
      color: '#ef4444',
      secondaryColor: '#ffffff',
      lineWidth: 9.5,
      spinSpeed: 5.8,
    });

    // Flying cel-shaded peppermint candies
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + 0.15;
      const spd = 115 + Math.random() * 135;
      particles.push({
        dx: Math.cos(ang) * 8,
        dy: Math.sin(ang) * 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 9 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (i % 2 === 0 ? 1 : -1) * (8 + Math.random() * 6),
        color: '#ef4444',
        secondaryColor: '#ffffff',
        shape: 'PEPPERMINT',
        age: 0,
        delay: Math.random() * 0.08,
        maxAge: 0.84 + Math.random() * 0.36,
        gravity: 210,
        drag: 1.4,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }

    // Sugar sparks
    for (let i = 0; i < 18; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 185;
      particles.push({
        dx: 0,
        dy: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        size: 5.2 + Math.random() * 3.8,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 14,
        color: i % 3 === 0 ? '#ef4444' : i % 3 === 1 ? '#ffffff' : '#fda4af',
        secondaryColor: '#ffffff',
        shape: 'SPARKLE_STAR',
        age: 0,
        delay: Math.random() * 0.1,
        maxAge: 0.62 + Math.random() * 0.32,
        gravity: 110,
        drag: 2.0,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }
    return {particles, rings, duration: 1.28};
  }

  if (id === 'northern_lights_wave') {
    rings.push(
      {
        kind: 'AURORA_WAVE',
        offsetX: 0,
        offsetY: 0,
        startR: 12,
        endR: 136,
        age: 0,
        delay: 0,
        maxAge: 0.88,
        color: '#2dd4bf',
        secondaryColor: '#a855f7',
        lineWidth: 11,
        spinSpeed: 2.2,
      },
      {
        kind: 'AURORA_WAVE',
        offsetX: 0,
        offsetY: 0,
        startR: 8,
        endR: 102,
        age: 0,
        delay: 0.12,
        maxAge: 0.82,
        color: '#a855f7',
        secondaryColor: '#38bdf8',
        lineWidth: 8,
        spinSpeed: -2.6,
      },
    );

    const aurCols = ['#2dd4bf', '#34d399', '#38bdf8', '#a855f7', '#e879f9'];
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const spd = 55 + Math.random() * 145;
      particles.push({
        dx: (Math.random() - 0.5) * 26,
        dy: (Math.random() - 0.5) * 20,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 48,
        size: 5.5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        color: aurCols[i % aurCols.length],
        secondaryColor: '#f0fdfa',
        shape: i % 3 === 0 ? 'SPARKLE_STAR' : 'AURORA_MOTE',
        age: 0,
        delay: Math.random() * 0.12,
        maxAge: 0.86 + Math.random() * 0.44,
        gravity: -45, // Polar light motes float gently upward!
        drag: 1.7,
        flutterAmp: 26,
        flutterFreq: 5.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return {particles, rings, duration: 1.38};
  }

  if (id === 'gingerbread_cookie_pop') {
    rings.push({
      kind: 'CIRCLE',
      offsetX: 0,
      offsetY: 0,
      startR: 10,
      endR: 110,
      age: 0,
      delay: 0,
      maxAge: 0.54,
      color: '#fde68a',
      secondaryColor: '#d97706',
      lineWidth: 7.5,
      spinSpeed: 0,
    });

    // Flying cel-shaded spiced star & round cookies with white icing trim
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 95 + Math.random() * 145;
      particles.push({
        dx: (Math.random() - 0.5) * 12,
        dy: (Math.random() - 0.5) * 12,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 55,
        size: 10 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 11,
        color: '#b45309',
        secondaryColor: '#ffffff',
        shape: i % 2 === 0 ? 'STAR_COOKIE' : 'ROUND_COOKIE',
        age: 0,
        delay: Math.random() * 0.06,
        maxAge: 0.84 + Math.random() * 0.36,
        gravity: 255,
        drag: 1.35,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }

    // Sweet white icing crumbs & colorful gumdrop dots
    const gumCols = ['#ffffff', '#ef4444', '#10b981', '#fbbf24', '#ffffff'];
    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 85 + Math.random() * 165;
      particles.push({
        dx: (Math.random() - 0.5) * 10,
        dy: (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 4.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 10,
        color: gumCols[i % gumCols.length],
        secondaryColor: '#ffffff',
        shape: 'GUMDROP',
        age: 0,
        delay: Math.random() * 0.05,
        maxAge: 0.68 + Math.random() * 0.36,
        gravity: 240,
        drag: 1.5,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }
    return {particles, rings, duration: 1.28};
  }

  if (id === 'crystal_ice_shatter') {
    rings.push(
      {
        kind: 'FROST_FLASH',
        offsetX: 0,
        offsetY: 0,
        startR: 14,
        endR: 132,
        age: 0,
        delay: 0,
        maxAge: 0.52,
        color: '#e0f2fe',
        secondaryColor: '#38bdf8',
        lineWidth: 6.5,
        spinSpeed: 1.4,
      },
      {
        kind: 'CIRCLE',
        offsetX: 0,
        offsetY: 0,
        startR: 8,
        endR: 118,
        age: 0,
        delay: 0.04,
        maxAge: 0.56,
        color: '#38bdf8',
        secondaryColor: '#ffffff',
        lineWidth: 6,
        spinSpeed: 0,
      },
    );

    const shardCols = ['#38bdf8', '#7dd3fc', '#e0f2fe', '#0284c7', '#ffffff'];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const spd = 125 + Math.random() * 185;
      particles.push({
        dx: (Math.random() - 0.5) * 10,
        dy: (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 8.5 + Math.random() * 6.5,
        rot: ang,
        vRot: (Math.random() - 0.5) * 15,
        color: shardCols[i % shardCols.length],
        secondaryColor: '#ffffff',
        shape: 'ICE_SHARD',
        age: 0,
        delay: 0,
        maxAge: 0.72 + Math.random() * 0.36,
        gravity: 245,
        drag: 1.65,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }
    return {particles, rings, duration: 1.18};
  }

  if (id === 'holiday_gift_fountain') {
    rings.push({
      kind: 'CIRCLE',
      offsetX: 0,
      offsetY: 0,
      startR: 10,
      endR: 114,
      age: 0,
      delay: 0,
      maxAge: 0.54,
      color: '#fbbf24',
      secondaryColor: '#ef4444',
      lineWidth: 7,
      spinSpeed: 0,
    });

    const boxCols = ['#dc2626', '#10b981', '#fbbf24', '#ef4444', '#059669'];
    const ribCols = ['#fbbf24', '#fbbf24', '#dc2626', '#ffffff', '#fef08a'];
    // Fountain of arcing wrapped presents launching upward!
    for (let i = 0; i < 14; i++) {
      const spread = (i / 13 - 0.5) * 2.1 + (Math.random() - 0.5) * 0.25;
      particles.push({
        dx: (Math.random() - 0.5) * 16,
        dy: 8 + (Math.random() - 0.5) * 8,
        vx: spread * (115 + Math.random() * 55),
        vy: -(165 + Math.random() * 115),
        size: 10 + Math.random() * 4.5,
        rot: (Math.random() - 0.5) * 0.7,
        vRot: (Math.random() - 0.5) * 9.5,
        color: boxCols[i % boxCols.length],
        secondaryColor: ribCols[i % ribCols.length],
        shape: 'GIFT_BOX',
        age: 0,
        delay: (i % 5) * 0.035,
        maxAge: 0.96 + Math.random() * 0.34,
        gravity: 360,
        drag: 0.85,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }

    // Golden bow sparkles
    for (let i = 0; i < 16; i++) {
      const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.4;
      const spd = 95 + Math.random() * 145;
      particles.push({
        dx: 0,
        dy: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 50,
        size: 6 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 10,
        color: i % 2 === 0 ? '#fbbf24' : '#fef08a',
        secondaryColor: '#ffffff',
        shape: 'SPARKLE_STAR',
        age: 0,
        delay: Math.random() * 0.14,
        maxAge: 0.72 + Math.random() * 0.34,
        gravity: 130,
        drag: 1.6,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }
    return {particles, rings, duration: 1.42};
  }

  if (id === 'solar_flame_nova') {
    rings.push(
      {
        kind: 'SOLAR_NOVA',
        offsetX: 0,
        offsetY: 0,
        startR: 12,
        endR: 142,
        age: 0,
        delay: 0,
        maxAge: 0.68,
        color: '#ef4444',
        secondaryColor: '#fbbf24',
        lineWidth: 11,
        spinSpeed: 2.8,
      },
      {
        kind: 'CIRCLE',
        offsetX: 0,
        offsetY: 0,
        startR: 6,
        endR: 98,
        age: 0,
        delay: 0.08,
        maxAge: 0.58,
        color: '#fef08a',
        secondaryColor: '#f97316',
        lineWidth: 6.5,
        spinSpeed: 0,
      },
    );

    // Rising blazing orange-gold flame tongues
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const spd = 85 + Math.random() * 145;
      particles.push({
        dx: Math.cos(ang) * 10,
        dy: Math.sin(ang) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 68,
        size: 10 + Math.random() * 6,
        rot: 0,
        vRot: 0,
        color: i % 2 === 0 ? '#f97316' : '#ef4444',
        secondaryColor: '#fef08a',
        shape: 'FLAME_TONGUE',
        age: 0,
        delay: Math.random() * 0.06,
        maxAge: 0.68 + Math.random() * 0.34,
        gravity: -120,
        drag: 1.9,
        flutterAmp: 14,
        flutterFreq: 10,
        phase: i,
      });
    }

    // Hot rising embers
    const emberCols = ['#fbbf24', '#f97316', '#fef08a', '#ef4444'];
    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 185;
      particles.push({
        dx: 0,
        dy: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 4.5 + Math.random() * 3.5,
        rot: 0,
        vRot: 0,
        color: emberCols[i % emberCols.length],
        secondaryColor: '#fef9c3',
        shape: 'EMBER',
        age: 0,
        delay: Math.random() * 0.1,
        maxAge: 0.72 + Math.random() * 0.36,
        gravity: -85,
        drag: 1.8,
        flutterAmp: 20,
        flutterFreq: 8,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return {particles, rings, duration: 1.25};
  }

  if (id === 'cyber_neon_ring') {
    rings.push(
      {
        kind: 'CYBER_HEX',
        offsetX: 0,
        offsetY: 0,
        startR: 12,
        endR: 138,
        age: 0,
        delay: 0,
        maxAge: 0.68,
        color: '#22d3ee',
        secondaryColor: '#e879f9',
        lineWidth: 7.5,
        spinSpeed: 2.6,
      },
      {
        kind: 'CYBER_CIRCLE',
        offsetX: 0,
        offsetY: 0,
        startR: 10,
        endR: 112,
        age: 0,
        delay: 0.1,
        maxAge: 0.64,
        color: '#e879f9',
        secondaryColor: '#22d3ee',
        lineWidth: 6.5,
        spinSpeed: -3.8,
      },
      {
        kind: 'CYBER_HEX',
        offsetX: 0,
        offsetY: 0,
        startR: 8,
        endR: 86,
        age: 0,
        delay: 0.2,
        maxAge: 0.56,
        color: '#ffffff',
        secondaryColor: '#22d3ee',
        lineWidth: 4.5,
        spinSpeed: -2.2,
      },
    );

    const neonCols = ['#22d3ee', '#e879f9', '#ffffff', '#38bdf8', '#f472b6'];
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = 110 + Math.random() * 190;
      particles.push({
        dx: 0,
        dy: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 5.5 + Math.random() * 4.5,
        rot: 0,
        vRot: 0,
        color: neonCols[i % neonCols.length],
        secondaryColor: '#0f172a',
        shape: 'PIXEL_SPARK',
        age: 0,
        delay: (i % 3) * 0.05,
        maxAge: 0.62 + Math.random() * 0.34,
        gravity: 30,
        drag: 2.1,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }
    return {particles, rings, duration: 1.2};
  }

  // 10. grand_fireworks_2027: Multi-stage cascading chrysanthemum blooms + crisp floating 2027 star sparks!
  const stages: Array<{
    ox: number;
    oy: number;
    delay: number;
    colA: string;
    colB: string;
    count: number;
    maxR: number;
  }> = [
    {
      ox: 0,
      oy: -6,
      delay: 0,
      colA: '#fbbf24',
      colB: '#ef4444',
      count: 20,
      maxR: 122,
    },
    {
      ox: -58,
      oy: -24,
      delay: 0.22,
      colA: '#22d3ee',
      colB: '#fef08a',
      count: 16,
      maxR: 88,
    },
    {
      ox: 58,
      oy: -18,
      delay: 0.4,
      colA: '#a855f7',
      colB: '#fbbf24',
      count: 16,
      maxR: 92,
    },
  ];

  for (let s = 0; s < stages.length; s++) {
    const st = stages[s];
    rings.push({
      kind: 'CIRCLE',
      offsetX: st.ox,
      offsetY: st.oy,
      startR: 8,
      endR: st.maxR,
      age: 0,
      delay: st.delay,
      maxAge: 0.56,
      color: st.colA,
      secondaryColor: st.colB,
      lineWidth: s === 0 ? 7.5 : 5.5,
      spinSpeed: 0,
    });

    for (let i = 0; i < st.count; i++) {
      const ang = (i / st.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = (s === 0 ? 120 : 95) + Math.random() * 115;
      particles.push({
        dx: st.ox,
        dy: st.oy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 18,
        size: 5 + Math.random() * 3.5,
        rot: ang,
        vRot: 0,
        color: i % 2 === 0 ? st.colA : st.colB,
        secondaryColor: '#ffffff',
        shape: 'FIREWORK_STREAK',
        age: 0,
        delay: st.delay,
        maxAge: 0.68 + Math.random() * 0.28,
        gravity: 135,
        drag: 2.1,
        flutterAmp: 0,
        flutterFreq: 0,
        phase: i,
      });
    }
  }

  // Crisp floating `2027` star badges rising from the center of the grand bloom!
  const badgeOffsets: Array<[number, number, number, number]> = [
    [0, -14, 0, -56],
    [-46, -6, -34, -44],
    [46, -4, 34, -46],
  ];
  for (let b = 0; b < badgeOffsets.length; b++) {
    const [bx, by, bvx, bvy] = badgeOffsets[b];
    particles.push({
      dx: bx,
      dy: by,
      vx: bvx,
      vy: bvy,
      size: b === 0 ? 15 : 11.5,
      rot: 0,
      vRot: 0,
      color: '#fbbf24',
      secondaryColor: '#fef9c3',
      shape: 'BADGE_2027',
      age: 0,
      delay: b === 0 ? 0.06 : 0.26 + (b - 1) * 0.16,
      maxAge: 0.96,
      gravity: 22,
      drag: 1.5,
      flutterAmp: 0,
      flutterFreq: 0,
      phase: b,
    });
  }

  return {particles, rings, duration: 1.52};
}

export function spawnWorldGoalExplosion(
  list: GoalExplosionInstance[],
  explosionId: string | undefined,
  worldX: number,
  worldY: number,
  worldZ: number,
): void {
  const spec = getGoalExplosionSpec(explosionId);
  const built = createParticlesForExplosion(spec.id);
  list.push({
    explosionId: spec.id,
    space: 'WORLD',
    originX: worldX,
    originY: worldY,
    originZ: worldZ,
    scaleFactor: 1.0,
    age: 0,
    duration: built.duration,
    particles: built.particles,
    rings: built.rings,
  });
  while (list.length > MAX_ACTIVE_GOAL_EXPLOSIONS) {
    list.shift();
  }
}

export function spawnScreenGoalExplosion(
  list: GoalExplosionInstance[],
  explosionId: string | undefined,
  screenX: number,
  screenY: number,
  scaleFactor = 1.12,
): void {
  const spec = getGoalExplosionSpec(explosionId);
  const built = createParticlesForExplosion(spec.id);
  list.push({
    explosionId: spec.id,
    space: 'SCREEN',
    originX: screenX,
    originY: screenY,
    originZ: 0,
    scaleFactor,
    age: 0,
    duration: built.duration,
    particles: built.particles,
    rings: built.rings,
  });
  while (list.length > MAX_ACTIVE_GOAL_EXPLOSIONS) {
    list.shift();
  }
}

export function updateGoalExplosions(
  list: GoalExplosionInstance[],
  dt: number,
): void {
  if (dt <= 0 || list.length === 0) return;
  for (let i = list.length - 1; i >= 0; i--) {
    const inst = list[i];
    inst.age += dt;
    if (inst.age >= inst.duration) {
      list.splice(i, 1);
      continue;
    }

    for (let r = 0; r < inst.rings.length; r++) {
      const ring = inst.rings[r];
      if (inst.age < ring.delay) continue;
      ring.age = Math.min(ring.maxAge, inst.age - ring.delay);
    }

    for (let p = 0; p < inst.particles.length; p++) {
      const pt = inst.particles[p];
      if (inst.age < pt.delay) continue;
      const stepDt = Math.min(dt, inst.age - pt.delay);
      pt.age += stepDt;
      if (pt.age >= pt.maxAge) continue;

      const damp = Math.max(0.75, 1 - pt.drag * stepDt);
      pt.vx *= damp;
      pt.vy = pt.vy * damp + pt.gravity * stepDt;
      if (pt.flutterAmp > 0) {
        pt.vx +=
          Math.sin(pt.age * pt.flutterFreq + pt.phase) * pt.flutterAmp * stepDt;
      }
      pt.dx += pt.vx * stepDt;
      pt.dy += pt.vy * stepDt;
      pt.rot += pt.vRot * stepDt;
    }
  }
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  r: number,
  fill: string,
  strokeInk: boolean,
) {
  const sr = Math.max(1.5, r);
  ctx.fillStyle = fill;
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
  if (strokeInk) {
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawRingElement(
  ctx: CanvasRenderingContext2D,
  ring: ExplosionRing,
  effScale: number,
) {
  if (ring.age <= 0 || ring.age >= ring.maxAge) return;
  const u = clamp(ring.age / Math.max(0.01, ring.maxAge), 0, 1);
  const ease = 1 - Math.pow(1 - u, 3);
  const alpha = clamp(1 - u * u, 0, 1);
  const r = Math.max(1, (ring.startR + (ring.endR - ring.startR) * ease) * effScale);
  const lw = Math.max(1.5, ring.lineWidth * (1 - u * 0.55) * effScale);

  ctx.save();
  ctx.translate(ring.offsetX * effScale, ring.offsetY * effScale);
  ctx.globalAlpha = alpha;

  if (ring.kind === 'CIRCLE') {
    // Crisp cel-shaded dark ink casing + bright colored ring core
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = lw + 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ring.color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ring.secondaryColor;
    ctx.lineWidth = Math.max(1.2, lw * 0.36);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0, r * 0.94), 0, Math.PI * 2);
    ctx.stroke();
  } else if (ring.kind === 'FROST_FLASH') {
    // Crystalline 8-point frost star-flash expanding brightly
    const rot = ring.age * ring.spinSpeed;
    ctx.rotate(rot);
    ctx.fillStyle = ring.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rr = i % 2 === 0 ? r * 0.96 : r * 0.36;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.globalAlpha = alpha * 0.68;
    ctx.fill();
    ctx.globalAlpha = alpha * 0.92;
    ctx.stroke();
  } else if (ring.kind === 'SPIRAL_TWIN') {
    // Rotating twin red-and-white peppermint spiral ribbons spinning out from net center!
    const baseRot = ring.age * ring.spinSpeed;
    ctx.lineCap = 'round';
    const arms = [
      {offset: 0, col: ring.color},
      {offset: Math.PI, col: ring.secondaryColor},
      {offset: Math.PI * 0.5, col: ring.color},
      {offset: Math.PI * 1.5, col: ring.secondaryColor},
    ];
    for (let aIdx = 0; aIdx < arms.length; aIdx++) {
      const arm = arms[aIdx];
      const traceSpiral = () => {
        ctx.beginPath();
        const steps = 18;
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          const sr = Math.max(1, r * (0.12 + frac * 0.92));
          const ang = baseRot + arm.offset + frac * 2.55;
          const px = Math.cos(ang) * sr;
          const py = Math.sin(ang) * sr;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      };
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = lw + 3.8;
      traceSpiral();
      ctx.stroke();

      ctx.strokeStyle = arm.col;
      ctx.lineWidth = lw;
      traceSpiral();
      ctx.stroke();
    }
  } else if (ring.kind === 'AURORA_WAVE') {
    // Expanding shimmering undulating wavy aurora shockwave band!
    const phase = ring.age * ring.spinSpeed;
    const traceWaveRing = (radScale: number) => {
      ctx.beginPath();
      const segs = 32;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const wobble = 1 + Math.sin(a * 6 + phase * 3) * 0.085;
        const rr = Math.max(1, r * radScale * wobble);
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr * 0.78;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = lw + 3.4;
    traceWaveRing(1.0);
    ctx.stroke();

    ctx.strokeStyle = ring.color;
    ctx.lineWidth = lw;
    traceWaveRing(1.0);
    ctx.stroke();

    ctx.strokeStyle = ring.secondaryColor;
    ctx.lineWidth = Math.max(1.5, lw * 0.48);
    traceWaveRing(0.88);
    ctx.stroke();
  } else if (ring.kind === 'SOLAR_NOVA') {
    // Expanding fiery spiked double solar nova wave!
    ctx.rotate(ring.age * ring.spinSpeed);
    const traceNova = (radScale: number) => {
      ctx.beginPath();
      const pts = 24;
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const rr = Math.max(1, r * radScale * (i % 2 === 0 ? 1.06 : 0.88));
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = lw + 4;
    traceNova(1.0);
    ctx.stroke();

    ctx.strokeStyle = ring.color;
    ctx.lineWidth = lw;
    traceNova(1.0);
    ctx.stroke();

    ctx.strokeStyle = ring.secondaryColor;
    ctx.lineWidth = Math.max(2, lw * 0.52);
    traceNova(0.86);
    ctx.stroke();
  } else if (ring.kind === 'CYBER_HEX') {
    // Concentric glowing electric cyan / magenta hexagonal laser ring!
    ctx.rotate(ring.age * ring.spinSpeed);
    const traceHex = (rad: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = lw + 3.8;
    traceHex(r);
    ctx.stroke();

    ctx.strokeStyle = ring.color;
    ctx.lineWidth = lw;
    traceHex(r);
    ctx.stroke();

    ctx.strokeStyle = ring.secondaryColor;
    ctx.lineWidth = Math.max(1.5, lw * 0.42);
    traceHex(Math.max(1, r * 0.82));
    ctx.stroke();
  } else if (ring.kind === 'CYBER_CIRCLE') {
    // Dashed pulsing laser circle ring
    ctx.rotate(ring.age * ring.spinSpeed);
    ctx.setLineDash([14 * effScale, 8 * effScale]);
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = lw + 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ring.color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawParticleElement(
  ctx: CanvasRenderingContext2D,
  pt: ExplosionParticle,
  effScale: number,
) {
  if (pt.age <= 0 || pt.age >= pt.maxAge) return;
  const life = clamp(1 - pt.age / Math.max(0.01, pt.maxAge), 0, 1);
  const alpha = life < 0.28 ? life / 0.28 : 1;
  const sz = Math.max(1.8, pt.size * (0.45 + 0.55 * life) * effScale);

  ctx.save();
  ctx.translate(pt.dx * effScale, pt.dy * effScale);
  ctx.globalAlpha = alpha;

  if (pt.shape === 'SNOW_PUFF') {
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0, sz), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-sz * 0.28, -sz * 0.28, Math.max(0, sz * 0.34), 0, Math.PI * 2);
    ctx.fill();
  } else if (pt.shape === 'SNOWFLAKE') {
    ctx.rotate(pt.rot);
    ctx.lineCap = 'round';
    // Cel-shaded 6-point snowflake with dark ink outline
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = Math.max(3.6, sz * 0.44);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -sz, Math.sin(a) * -sz);
      ctx.lineTo(Math.cos(a) * sz, Math.sin(a) * sz);
      ctx.stroke();
    }
    ctx.strokeStyle = pt.color;
    ctx.lineWidth = Math.max(1.8, sz * 0.22);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -sz, Math.sin(a) * -sz);
      ctx.lineTo(Math.cos(a) * sz, Math.sin(a) * sz);
      ctx.stroke();
    }
    ctx.fillStyle = pt.secondaryColor;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.5, sz * 0.32), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pt.shape === 'CONFETTI') {
    ctx.rotate(pt.rot);
    const flip = Math.max(0.28, Math.abs(Math.cos(pt.age * 11 + pt.phase)));
    const cw = sz * 1.9;
    const ch = sz * 1.05 * flip;
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-cw * 0.5, -ch * 0.5, cw, ch);
    ctx.strokeRect(-cw * 0.5, -ch * 0.5, cw, ch);
  } else if (pt.shape === 'RIBBON') {
    ctx.rotate(pt.rot);
    const rw = sz * 2.5;
    const rh = sz * 0.72;
    ctx.lineCap = 'round';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = rh + 3;
    ctx.beginPath();
    ctx.moveTo(-rw * 0.5, 0);
    ctx.quadraticCurveTo(0, -sz * 0.8, rw * 0.5, 0);
    ctx.stroke();

    ctx.strokeStyle = pt.color;
    ctx.lineWidth = rh;
    ctx.stroke();
  } else if (pt.shape === 'PEPPERMINT') {
    ctx.rotate(pt.rot);
    const r = Math.max(3, sz);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = pt.secondaryColor;
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = pt.color;
    for (let w = 0; w < 4; w++) {
      const a0 = (w / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r * 1.15, a0, a0 + Math.PI * 0.25);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pt.shape === 'SPARKLE_STAR') {
    ctx.rotate(pt.rot);
    drawFourPointStar(ctx, sz * 1.35, pt.color, true);
  } else if (pt.shape === 'AURORA_MOTE') {
    const r = Math.max(2, sz);
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pt.secondaryColor;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1, r * 0.45), 0, Math.PI * 2);
    ctx.fill();
  } else if (pt.shape === 'STAR_COOKIE') {
    ctx.rotate(pt.rot);
    const traceStar = (outer: number, inner: number) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
        const rr = i % 2 === 0 ? outer : inner;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    ctx.lineJoin = 'round';
    traceStar(sz * 1.25, sz * 0.58);
    ctx.fillStyle = pt.color;
    ctx.fill();
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Sweet white icing inner trim
    traceStar(sz * 0.85, sz * 0.38);
    ctx.strokeStyle = pt.secondaryColor;
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else if (pt.shape === 'ROUND_COOKIE') {
    ctx.rotate(pt.rot);
    const r = Math.max(3, sz * 0.95);
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = pt.secondaryColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1, r * 0.65), 0, Math.PI * 2);
    ctx.stroke();
  } else if (pt.shape === 'GUMDROP') {
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.8, sz * 0.85), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pt.shape === 'ICE_SHARD') {
    ctx.rotate(pt.rot);
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -sz * 1.45);
    ctx.lineTo(sz * 0.78, 0);
    ctx.lineTo(0, sz * 1.2);
    ctx.lineTo(-sz * 0.68, -sz * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -sz * 1.05);
    ctx.lineTo(sz * 0.36, -sz * 0.15);
    ctx.lineTo(-sz * 0.28, -sz * 0.15);
    ctx.closePath();
    ctx.fill();
  } else if (pt.shape === 'GIFT_BOX') {
    ctx.rotate(pt.rot);
    const bw = sz * 1.85;
    const bh = sz * 1.6;
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
    ctx.strokeRect(-bw * 0.5, -bh * 0.5, bw, bh);

    // Cross ribbon
    ctx.fillStyle = pt.secondaryColor;
    ctx.fillRect(-bw * 0.15, -bh * 0.5, bw * 0.3, bh);
    ctx.fillRect(-bw * 0.5, -bh * 0.15, bw, bh * 0.3);

    // Golden bow loops on top
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(
      -bw * 0.2,
      -bh * 0.64,
      Math.max(2, bw * 0.2),
      Math.max(1.5, bh * 0.18),
      -0.38,
      0,
      Math.PI * 2,
    );
    ctx.ellipse(
      bw * 0.2,
      -bh * 0.64,
      Math.max(2, bw * 0.2),
      Math.max(1.5, bh * 0.18),
      0.38,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.stroke();
  } else if (pt.shape === 'FLAME_TONGUE') {
    const fw = sz * 0.85;
    const fh = sz * 1.65;
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -fh);
    ctx.bezierCurveTo(fw * 1.15, -fh * 0.2, fw * 0.9, fh * 0.6, 0, fh * 0.55);
    ctx.bezierCurveTo(-fw * 0.9, fh * 0.6, -fw * 1.15, -fh * 0.2, 0, -fh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner molten yellow core
    ctx.fillStyle = pt.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(0, -fh * 0.52);
    ctx.bezierCurveTo(fw * 0.55, 0, fw * 0.42, fh * 0.36, 0, fh * 0.36);
    ctx.bezierCurveTo(-fw * 0.42, fh * 0.36, -fw * 0.55, 0, 0, -fh * 0.52);
    ctx.closePath();
    ctx.fill();
  } else if (pt.shape === 'EMBER') {
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.6, sz * 0.9), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pt.secondaryColor;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0.8, sz * 0.42), 0, Math.PI * 2);
    ctx.fill();
  } else if (pt.shape === 'PIXEL_SPARK') {
    const s = Math.max(3, sz * 1.25);
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
    ctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
  } else if (pt.shape === 'FIREWORK_STREAK') {
    const ang = Math.atan2(pt.vy, pt.vx);
    ctx.rotate(ang);
    const len = Math.max(7, sz * 2.8);
    ctx.lineCap = 'round';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = Math.max(3.6, sz * 0.72);
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(0, 0);
    ctx.stroke();

    ctx.strokeStyle = pt.color;
    ctx.lineWidth = Math.max(2, sz * 0.44);
    ctx.stroke();

    ctx.fillStyle = pt.secondaryColor;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.6, sz * 0.44), 0, Math.PI * 2);
    ctx.fill();
  } else if (pt.shape === 'BADGE_2027') {
    const fontPx = Math.max(11, Math.round(sz * 1.18));
    ctx.font = `800 ${fontPx}px ${UI_SANS_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = THEME.ink;
    ctx.lineWidth = 3.8;
    ctx.strokeText('2027', 0, 0);
    ctx.fillStyle = pt.color;
    ctx.fillText('2027', 0, 0);

    // Flanking crisp golden star glints
    ctx.save();
    ctx.translate(-fontPx * 1.25, -fontPx * 0.12);
    drawFourPointStar(ctx, Math.max(3, fontPx * 0.3), pt.secondaryColor, true);
    ctx.restore();
    ctx.save();
    ctx.translate(fontPx * 1.25, -fontPx * 0.12);
    drawFourPointStar(ctx, Math.max(3, fontPx * 0.3), pt.secondaryColor, true);
    ctx.restore();
  }

  ctx.restore();
}

export function drawGoalExplosions(
  ctx: CanvasRenderingContext2D,
  list: readonly GoalExplosionInstance[],
  project: (wx: number, wy: number, wz: number) => ProjectPointResult,
): void {
  if (list.length === 0) return;

  for (let i = 0; i < list.length; i++) {
    const inst = list[i];
    let cx = inst.originX;
    let cy = inst.originY;
    let effScale = inst.scaleFactor;

    if (inst.space === 'WORLD') {
      const p = project(inst.originX, inst.originY, inst.originZ);
      if (!p.visible || !Number.isFinite(p.sx) || !Number.isFinite(p.sy)) {
        continue;
      }
      cx = p.sx;
      cy = p.sy;
      effScale = clamp(p.scale / 58, 0.72, 1.38) * inst.scaleFactor;
    }

    if (!Number.isFinite(cx) || !Number.isFinite(cy)) continue;

    ctx.save();
    ctx.translate(cx, cy);

    // 1. Expanding Cel-Shaded Shockwave / Spiral / Aurora / Nova / Cyber Rings
    for (let r = 0; r < inst.rings.length; r++) {
      drawRingElement(ctx, inst.rings[r], effScale);
    }

    // 2. Crisp Cel-Shaded Explosion Particles
    for (let p = 0; p < inst.particles.length; p++) {
      drawParticleElement(ctx, inst.particles[p], effScale);
    }

    ctx.restore();
  }
}
