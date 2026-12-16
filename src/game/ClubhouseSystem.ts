// ============================================================================
// SESSION 14A: CLUBHOUSE HUB SHELL, ROOM 01 SKILL CONE DRILL &
//              ROOM 02 MEDIA INTERVIEW (Extensible for Session 14B Rooms!)
// ============================================================================
// - Strictly framed inside 540x960 portrait coordinates below the 76px YouTube
//   safe zone (`y: 84` Crimson crest, `y: 140` Status Strip, `y: 198..870`
//   Room Panel, `y: 884..938` Emerald DONE CTA).
// - 100% Free-to-Play, non-staked gameplay: ZERO entry fees, ZERO wagers.
// - Strict B2 clear English, ZERO special characters (`-`, `—`, `–`, `*`),
//   ZERO `"..."` / `"…"` truncation via `cleanClubhouseText()` + `drawFittedText()`.
// - Mobile-first `14px+` bold `UI_SANS_FONT`, `UI_BANNER_FONT` strictly 28px+.
// ============================================================================

import {resolveLoadoutSpecs} from '../../LockerRoomStore';
import {sanitizeStoryText} from '../../RealmOneStoryData';
import type {ProfileSave} from '../../SaveVault';
import type {ActiveTrackInfo, BeatPhaseInfo} from '../../SoundEngine';
import {
  drawCrispText,
  drawFittedText,
  drawUnifiedCard,
  drawUnifiedPill,
  UI_BANNER_FONT,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';
import {clamp} from '../../utils/helper';
import {
  CharityTossState,
  createInitialCharityTossState,
  createInitialDanceFloorState,
  DanceFloorState,
  getDanceMultiplier,
  launchCharityGift,
  launchCharityGiftAtTrack,
  renderCharityCourtyardStage,
  renderCharityTossRoom,
  renderDanceFloorStage,
  renderVictoryDanceRoom,
  startCharityTossRound,
  startDanceFloorRound,
  stepCharityToss,
  stepDanceFloor,
  triggerDanceBeatTap,
} from './ClubhouseMiniGames';
import {
  buildLifetimeCareerStats,
  getEarnedTrophyCount,
  renderTrophyRoom,
  renderTrophyRoomShelvesOnly,
  TOTAL_TROPHIES,
  TOTAL_TROPHY_SHELVES,
  TROPHY_SHELF_TITLES,
} from './ClubhouseTrophyRoom';
import {formatGoldNumber} from './EconomySystem';

export {
  buildLifetimeCareerStats,
  createInitialCharityTossState,
  createInitialDanceFloorState,
  getDanceMultiplier,
  getEarnedTrophyCount,
  launchCharityGift,
  launchCharityGiftAtTrack,
  renderCharityCourtyardStage,
  renderDanceFloorStage,
  renderTrophyRoom,
  renderTrophyRoomShelvesOnly,
  startCharityTossRound,
  startDanceFloorRound,
  stepCharityToss,
  stepDanceFloor,
  TOTAL_TROPHIES,
  TOTAL_TROPHY_SHELVES,
  triggerDanceBeatTap,
  TROPHY_SHELF_TITLES,
};
export type {CharityTossState, DanceFloorState};

// ============================================================================
// SANITIZATION & 5-ROOM CLUBHOUSE REGISTRY (Sessions 14A, 14B & 14C Complete!)
// ============================================================================

export function cleanClubhouseText(raw: string): string {
  return sanitizeStoryText(raw)
    .replace(/\u2026/g, ' ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export type ClubhouseRoomId =
  | 'skill_cone_drill'
  | 'media_interview'
  | 'victory_dance_floor'
  | 'charity_snowball_toss'
  | 'trophy_room';

export interface ClubhouseRoomSpec {
  id: ClubhouseRoomId;
  title: string;
  subtitle: string;
}

export const CLUBHOUSE_ROOMS: readonly ClubhouseRoomSpec[] = [
  {
    id: 'skill_cone_drill',
    title: 'SKILL CONE DRILL',
    subtitle: 'FREE PRACTICE',
  },
  {
    id: 'media_interview',
    title: 'MEDIA INTERVIEW',
    subtitle: 'PRESS ROOM',
  },
  {
    id: 'victory_dance_floor',
    title: 'VICTORY DANCE FLOOR',
    subtitle: 'BEAT PARTY',
  },
  {
    id: 'charity_snowball_toss',
    title: 'CHARITY SNOWBALL TOSS',
    subtitle: 'HOLIDAY COURTYARD',
  },
  {
    id: 'trophy_room',
    title: 'TROPHY ROOM',
    subtitle: 'CAREER GALLERY',
  },
];

// ============================================================================
// ROOM 01: SKILL CONE DRILL (20s Free Practice Pitch Mini-Game)
// ============================================================================

export type ConeDrillDifficulty = 'standard' | 'pro_speed';
export type ConeDrillPhase = 'IDLE' | 'ACTIVE' | 'COMPLETE';

export interface DrillConeNode {
  index: number; // 0..4 (keyboard keys 1..5)
  x: number; // logical 540x960 coordinate inside pitch (x: 42..498, y: 280..630)
  y: number;
  lit: boolean;
  litTimer: number;
  litDuration: number;
  hitPopTimer: number;
  missFlashTimer: number;
}

export interface DrillKickBall {
  active: boolean;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  progress: number; // 0..1
  wasHit: boolean;
}

export interface DrillSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  age: number;
  maxAge: number;
}

export interface DrillFloatText {
  text: string;
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

export interface ConeDrillState {
  phase: ConeDrillPhase;
  difficulty: ConeDrillDifficulty;
  timeRemaining: number; // 20s -> 0s
  durationSec: number; // 20s
  score: number;
  conesHit: number;
  streak: number;
  maxStreak: number;
  spawnCooldown: number;
  lastRewardGold: number;
  lastIsNewBest: boolean;
  rewardSettled: boolean; // Hotfix 16A: Strict once-per-round payout guard
  strikerKickTimer: number;
  strikerKickDir: number;
  cones: DrillConeNode[];
  kicks: DrillKickBall[];
  sparks: DrillSpark[];
  floats: DrillFloatText[];
}

export const CONE_DRILL_DURATION_SEC = 20;

const CONE_POSITIONS: ReadonlyArray<{x: number; y: number}> = [
  {x: 132, y: 368}, // 1: Top Left
  {x: 270, y: 342}, // 2: Top Center
  {x: 408, y: 368}, // 3: Top Right
  {x: 174, y: 462}, // 4: Mid Left
  {x: 366, y: 462}, // 5: Mid Right
];

export function createInitialConeDrillState(): ConeDrillState {
  return {
    phase: 'IDLE',
    difficulty: 'standard',
    timeRemaining: CONE_DRILL_DURATION_SEC,
    durationSec: CONE_DRILL_DURATION_SEC,
    score: 0,
    conesHit: 0,
    streak: 0,
    maxStreak: 0,
    spawnCooldown: 0.25,
    lastRewardGold: 0,
    lastIsNewBest: false,
    rewardSettled: false,
    strikerKickTimer: 0,
    strikerKickDir: 0,
    cones: CONE_POSITIONS.map((pt, idx) => ({
      index: idx,
      x: pt.x,
      y: pt.y,
      lit: idx === 1,
      litTimer: 0,
      litDuration: 1.4,
      hitPopTimer: 0,
      missFlashTimer: 0,
    })),
    kicks: [],
    sparks: [],
    floats: [],
  };
}

export function getConeStreakMultiplier(streak: number): number {
  if (streak >= 10) return 5;
  if (streak >= 7) return 4;
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}

export function computeConeDrillGoldReward(
  conesHit: number,
  maxStreak: number,
  difficulty: ConeDrillDifficulty,
): number {
  // 100% free practice reward: scales cleanly from 25 to 140 Gold by skill!
  const base = 25;
  const coneBonus = conesHit * (difficulty === 'pro_speed' ? 4.5 : 3.5);
  const streakBonus = maxStreak * 2.5;
  const raw = Math.round(base + coneBonus + streakBonus);
  return clamp(raw, 25, 140);
}

export function startConeDrill(
  state: ConeDrillState,
  difficulty: ConeDrillDifficulty,
): void {
  const cadence = difficulty === 'pro_speed' ? 0.95 : 1.4;
  state.phase = 'ACTIVE';
  state.difficulty = difficulty;
  state.durationSec = CONE_DRILL_DURATION_SEC;
  state.timeRemaining = CONE_DRILL_DURATION_SEC;
  state.score = 0;
  state.conesHit = 0;
  state.streak = 0;
  state.maxStreak = 0;
  state.spawnCooldown = 0.08;
  state.lastRewardGold = 0;
  state.lastIsNewBest = false;
  state.rewardSettled = false;
  state.strikerKickTimer = 0;
  state.strikerKickDir = 0;
  state.kicks = [];
  state.sparks = [];
  state.floats = [];
  state.cones = CONE_POSITIONS.map((pt, idx) => ({
    index: idx,
    x: pt.x,
    y: pt.y,
    lit: false,
    litTimer: 0,
    litDuration: cadence * 1.45,
    hitPopTimer: 0,
    missFlashTimer: 0,
  }));
  // Light one cone immediately so action begins right on frame 1!
  const firstIdx = Math.floor(Math.random() * state.cones.length);
  state.cones[firstIdx].lit = true;
  state.cones[firstIdx].litTimer = 0;
  state.cones[firstIdx].litDuration = cadence * 1.65;
  state.spawnCooldown = cadence;
}

function lightNextCones(state: ConeDrillState): void {
  const isPro = state.difficulty === 'pro_speed';
  const cadence = isPro ? 0.95 : 1.4;
  const maxLit = isPro ? 2 : 1;
  const currentlyLit = state.cones.filter((c) => c.lit).length;
  const desiredNew = isPro
    ? Math.min(maxLit - currentlyLit, Math.random() < 0.55 ? 2 : 1)
    : Math.max(0, 1 - currentlyLit);

  const unlit = state.cones.filter((c) => !c.lit && c.hitPopTimer <= 0.12);
  const pool = unlit.length > 0 ? unlit : state.cones.filter((c) => !c.lit);
  for (let n = 0; n < desiredNew && pool.length > 0; n++) {
    const pickIdx = Math.floor(Math.random() * pool.length);
    const chosen = pool.splice(pickIdx, 1)[0];
    chosen.lit = true;
    chosen.litTimer = 0;
    chosen.litDuration = isPro ? 1.38 : 1.9;
  }
  state.spawnCooldown = cadence;
}

export function stepConeDrill(
  state: ConeDrillState,
  dt: number,
  onDrillFinished: (result: {
    score: number;
    conesHit: number;
    maxStreak: number;
    goldReward: number;
    difficulty: ConeDrillDifficulty;
  }) => void,
): void {
  const safeDt = Math.min(0.05, Math.max(0, dt));

  if (state.strikerKickTimer > 0) {
    state.strikerKickTimer = Math.max(0, state.strikerKickTimer - safeDt);
  }

  for (let i = state.kicks.length - 1; i >= 0; i--) {
    const k = state.kicks[i];
    k.progress += safeDt * 5.2;
    if (k.progress >= 1) {
      state.kicks.splice(i, 1);
    }
  }

  for (let i = state.sparks.length - 1; i >= 0; i--) {
    const sp = state.sparks[i];
    sp.age += safeDt;
    if (sp.age >= sp.maxAge) {
      state.sparks.splice(i, 1);
      continue;
    }
    sp.vy += 260 * safeDt;
    sp.x += sp.vx * safeDt;
    sp.y += sp.vy * safeDt;
  }

  for (let i = state.floats.length - 1; i >= 0; i--) {
    const fl = state.floats[i];
    fl.age += safeDt;
    if (fl.age >= fl.maxAge) {
      state.floats.splice(i, 1);
      continue;
    }
    fl.y -= 36 * safeDt;
  }

  for (let i = 0; i < state.cones.length; i++) {
    const c = state.cones[i];
    if (c.hitPopTimer > 0) {
      c.hitPopTimer = Math.max(0, c.hitPopTimer - safeDt);
    }
    if (c.missFlashTimer > 0) {
      c.missFlashTimer = Math.max(0, c.missFlashTimer - safeDt);
    }
  }

  if (state.phase !== 'ACTIVE') {
    // Gentle idle showcase cone cycling on IDLE screen
    if (state.phase === 'IDLE') {
      state.spawnCooldown -= safeDt;
      if (state.spawnCooldown <= 0) {
        state.spawnCooldown = 1.25;
        const activeIdx = state.cones.findIndex((c) => c.lit);
        const nextIdx = (activeIdx + 1) % state.cones.length;
        for (let i = 0; i < state.cones.length; i++) {
          state.cones[i].lit = i === nextIdx;
          state.cones[i].litTimer = 0;
        }
      }
    }
    return;
  }

  state.timeRemaining = Math.max(0, state.timeRemaining - safeDt);
  if (state.timeRemaining <= 0) {
    state.phase = 'COMPLETE';
    for (let i = 0; i < state.cones.length; i++) {
      state.cones[i].lit = false;
    }
    if (!state.rewardSettled) {
      state.rewardSettled = true;
      const goldReward = computeConeDrillGoldReward(
        state.conesHit,
        state.maxStreak,
        state.difficulty,
      );
      state.lastRewardGold = goldReward;
      onDrillFinished({
        score: state.score,
        conesHit: state.conesHit,
        maxStreak: state.maxStreak,
        goldReward,
        difficulty: state.difficulty,
      });
    }
    return;
  }

  // Advance lit cone expiry timers
  for (let i = 0; i < state.cones.length; i++) {
    const c = state.cones[i];
    if (c.lit) {
      c.litTimer += safeDt;
      if (c.litTimer >= c.litDuration) {
        c.lit = false;
        c.litTimer = 0;
        if (state.streak > 0) {
          state.streak = 0;
        }
      }
    }
  }

  state.spawnCooldown -= safeDt;
  const anyLit = state.cones.some((c) => c.lit);
  if (state.spawnCooldown <= 0 || !anyLit) {
    lightNextCones(state);
  }
}

export function triggerConeTap(
  state: ConeDrillState,
  coneIndex: number,
): {hit: boolean; points: number; streak: number; multiplier: number} {
  if (state.phase !== 'ACTIVE') {
    return {hit: false, points: 0, streak: state.streak, multiplier: 1};
  }
  const cone = state.cones[coneIndex];
  if (!cone) {
    return {hit: false, points: 0, streak: state.streak, multiplier: 1};
  }

  const startX = 270;
  const startY = 582;
  const curveSign = cone.x >= startX ? 1 : -1;
  const ctrlX = (startX + cone.x) * 0.5 + curveSign * 52;
  const ctrlY = (startY + cone.y) * 0.5 - 24;

  state.strikerKickTimer = 0.24;
  state.strikerKickDir = curveSign;

  state.kicks.push({
    active: true,
    startX,
    startY,
    ctrlX,
    ctrlY,
    targetX: cone.x,
    targetY: cone.y - 6,
    progress: 0,
    wasHit: cone.lit,
  });

  if (cone.lit) {
    cone.lit = false;
    cone.litTimer = 0;
    cone.hitPopTimer = 0.42;

    state.conesHit += 1;
    state.streak += 1;
    if (state.streak > state.maxStreak) {
      state.maxStreak = state.streak;
    }
    const mult = getConeStreakMultiplier(state.streak);
    const basePts = state.difficulty === 'pro_speed' ? 30 : 20;
    const points = basePts * mult;
    state.score += points;

    // Celebratory golden-orange sparks on hit
    const palette = ['#fbbf24', '#f97316', '#fef08a', '#ffffff', '#10b981'];
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 68 + Math.random() * 125;
      state.sparks.push({
        x: cone.x,
        y: cone.y - 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 64,
        color: palette[i % palette.length],
        size: 3.5 + Math.random() * 3.0,
        age: 0,
        maxAge: 0.44 + Math.random() * 0.24,
      });
    }

    state.floats.push({
      text: cleanClubhouseText(mult > 1 ? `+${points} (${mult}X)` : `+${points}`),
      x: cone.x,
      y: cone.y - 34,
      color: UNIFIED_UI.gold,
      age: 0,
      maxAge: 0.72,
    });

    // Queue next glowing target promptly so rapid play feels silky-smooth
    if (!state.cones.some((c) => c.lit)) {
      state.spawnCooldown = Math.min(
        state.spawnCooldown,
        state.difficulty === 'pro_speed' ? 0.14 : 0.22,
      );
    }

    return {hit: true, points, streak: state.streak, multiplier: mult};
  }

  // Unlit cone tapped: cleanly reset drill streak only (zero Gold penalty!)
  cone.missFlashTimer = 0.34;
  state.streak = 0;
  state.floats.push({
    text: cleanClubhouseText('STREAK RESET'),
    x: cone.x,
    y: cone.y - 28,
    color: '#f8fafc',
    age: 0,
    maxAge: 0.65,
  });
  return {hit: false, points: 0, streak: 0, multiplier: 1};
}

// ============================================================================
// ROOM 02: MEDIA INTERVIEW (15 Varied B2-English Sports-Reporter Questions)
// ============================================================================

export type InterviewChoiceTone =
  | 'TEAM_SPIRIT'
  | 'BOLD_PREDICTION'
  | 'HUMBLE_FOCUS';

export interface MediaInterviewChoice {
  tone: InterviewChoiceTone;
  tagLabel: string;
  replyText: string;
  reactionText: string;
  moraleGain: number;
  goldReward: number;
}

export interface MediaInterviewQuestion {
  id: string;
  questionText: string;
  choices: readonly [
    MediaInterviewChoice,
    MediaInterviewChoice,
    MediaInterviewChoice,
  ];
}

export const MEDIA_INTERVIEW_POOL: readonly MediaInterviewQuestion[] = [
  {
    id: 'q_winter_curve',
    questionText:
      'How did your winter curve training prepare you for the snowy arena today?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'My teammate and I practiced curved shots together every morning.',
        reactionText: 'Fans love seeing your close bond out on the snow!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Expect top corner rockets that no keeper can reach today!',
        reactionText: 'Cameras flash brightly as the press room gasps with excitement!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'I stay calm, read the wind, and trust my footwork.',
        reactionText: 'Reporters nod warmly at your cool championship discipline.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_boss_keepers',
    questionText:
      'Which rival goalkeeper gives your squad the toughest challenge in the Holiday Cup?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'Every keeper is tough, yet our teamwork unlocks every defense.',
        reactionText: 'The reporter smiles and writes down your supportive quote.',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'None of them can stop my curved shots this winter!',
        reactionText: 'Front page headline! Reporters scramble to record your bold promise.',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'I respect every keeper and study how they dive early.',
        reactionText: 'A thoughtful answer that earns respect across the winter league.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_sideline_mascot',
    questionText:
      'How does your sideline mascot keep team spirits bright during freezing matches?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'Seeing our mascot cheer lifts our whole squad every kick.',
        reactionText: 'Young fans in the gallery cheer loudly for your mascot!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Our mascot loves fireworks because we score so many goals!',
        reactionText: 'Laughter and flashing lenses fill the cozy Holiday Cup studio!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'That cheerful energy reminds me to enjoy every single kick.',
        reactionText: 'The press crew appreciates your sunny, grounded holiday attitude.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_defensive_wall',
    questionText:
      'What is the secret behind bending a snowball past a tall defensive wall?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'My Wingman opens space so my curve clears the wall.',
        reactionText: 'Your teammate gives you a proud thumbs up from the hallway!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Pure magic spin and fearless aim into the top bin!',
        reactionText: 'Shutter clicks echo around the room after that confident line!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'Good balance, patient timing, and watching the spin closely.',
        reactionText: 'Coaches across town will repeat that crisp advice tomorrow.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_north_wind',
    questionText:
      'How do you stay focused when strong North Wind gusts blow across the pitch?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'We call out every gust together before I strike cleanly.',
        reactionText: 'Great communication wins matches even in freezing winter storms!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'I bend the storm wind itself right into the net!',
        reactionText: 'What a fearless quote! Cameras flash across the front row!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'I aim into the breeze and let gravity guide it.',
        reactionText: 'The sports desk praises your calm touch in wild weather.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_wingman_trust',
    questionText:
      'Fans love your passes with your Wingman. How did you build that trust?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'We spent countless snowy afternoons passing until it felt natural.',
        reactionText: 'The crowd adores a true friendship built on snowy pitches!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Our Twin Fireball combo is the best duo play worldwide!',
        reactionText: 'The reporter grins wide at your electrifying superstar claim!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'We listen carefully, keep moving, and never rush the pass.',
        reactionText: 'Smart, steady habits that make every pass look effortless.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_power_strikes',
    questionText:
      'What goes through your mind before hitting a full power strike toward goal?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'I hear the cheering stands and kick for every fan.',
        reactionText: 'Supporters watching from home erupt with applause for you!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'I pick the top corner ornament and shatter it cleanly!',
        reactionText: 'Bold target! Bright camera flashes light up the press table!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'I take a deep breath and strike cleanly through center.',
        reactionText: 'Classic composure from a true winter tournament striker.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_cup_trophy',
    questionText:
      'How are you feeling about lifting the 2027 Holiday Cup trophy this season?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'We want to lift that golden trophy with our whole town.',
        reactionText: 'Every snow town fan feels like part of your championship run!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Save space on our shelf because that trophy is ours!',
        reactionText: 'Big energy! Every journalist scribbles down your bold headline!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'We take one match at a time and stay ready.',
        reactionText: 'Wise focus that keeps your squad sharp until midnight.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_kick_foot',
    questionText:
      'Do you prefer curving with your left foot, right foot, or switching freely?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'Using both feet helps me reach my Wingman from anywhere.',
        reactionText: 'Selfless versatility that keeps your whole team dangerous!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Both boots deliver top corner stunners from any pitch angle!',
        reactionText: 'The press row cheers at your fearless two footed confidence!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'Practicing both feet keeps every goalkeeper guessing my next kick.',
        reactionText: 'Smart footwork that pays off in tight knockout matches.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_northern_lights',
    questionText:
      'What makes playing under midnight northern lights so special for your club?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'The glowing sky brings our teammates and fans closer together.',
        reactionText: 'A heartwarming quote that fills the arena with holiday spirit!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'I shine brightest when the stadium lights turn into legends!',
        reactionText: 'Star power! Bright flashes pop across the press room!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'The cool night air helps me focus on clean strikes.',
        reactionText: 'Cool, calm, and ready for the brightest midnight stage.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_snowstorm_comeback',
    questionText:
      'How did your squad bounce back after losing an early lead in snowstorms?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'Nobody blamed anyone, and we encouraged each other to fight.',
        reactionText: 'True captains lift their teammates when the snow gets deep!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'A comeback just makes our victory highlight reel even better!',
        reactionText: 'Reporters chuckle and snap photos of your confident grin!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'We adjusted our aim, stayed patient, and trusted our drills.',
        reactionText: 'Steady problem solving always turns tough matches around.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_locker_style',
    questionText:
      'Fans noticed your fresh Locker Room kit today. Does style help you score?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'Matching kits make our whole club feel proud and united.',
        reactionText: 'Supporters are already waving matching scarves outside!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Champions deserve shiny gold kits when scoring wonder goals!',
        reactionText: 'Flashbulbs pop brightly as you strike a hero pose!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'Warm gear feels comfortable, though smart practice wins every match.',
        reactionText: 'Simple, honest wisdom that fans respect deeply.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_crossbar_rebound',
    questionText:
      'How do you react when a shot hits the crossbar and bounces away?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'My Wingman smiles, grabs the ball, and fires me up.',
        reactionText: 'That positive energy keeps the whole stadium believing!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'The very next kick goes straight past the keeper cleanly!',
        reactionText: 'Fearless confidence! Cameras flash in approval!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'I learn from the angle and strike slightly lower next.',
        reactionText: 'Sharp adjustments like that build legendary strikers.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_young_players',
    questionText:
      'What advice would you share with young players practicing in snowy backyards today?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'Pass with your friends and celebrate every great save together.',
        reactionText: 'Kids watching the broadcast are cheering across town!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Aim for the top corners and dream of midnight finals!',
        reactionText: 'An inspiring superstar quote for tomorrow morning papers!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'Keep practicing small drills daily and enjoy learning new curves.',
        reactionText: 'Warm, encouraging advice every young striker can follow.',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
  {
    id: 'q_roaring_crowds',
    questionText:
      'Are you ready for the roaring crowds waiting at the 2027 Holiday Cup arena?',
    choices: [
      {
        tone: 'TEAM_SPIRIT',
        tagLabel: 'TEAM SPIRIT',
        replyText: 'Our loyal fans are the heartbeat of this winter club!',
        reactionText: 'A huge roar rises outside the Clubhouse press room!',
        moraleGain: 8,
        goldReward: 20,
      },
      {
        tone: 'BOLD_PREDICTION',
        tagLabel: 'BOLD PREDICTION',
        replyText: 'Get your cameras ready for a show of curved wonders!',
        reactionText: 'Dazzling flashes light up the press desk as reporters applaud!',
        moraleGain: 6,
        goldReward: 45,
      },
      {
        tone: 'HUMBLE_FOCUS',
        tagLabel: 'HUMBLE FOCUS',
        replyText: 'We trained hard in the Clubhouse and feel truly prepared.',
        reactionText: 'Calm confidence that tells everyone your team is ready!',
        moraleGain: 7,
        goldReward: 30,
      },
    ],
  },
];

export type MediaInterviewPhase = 'QUESTION' | 'REACTION' | 'COMPLETE';

export interface PressFlashTwinkle {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  size: number;
}

export interface MediaInterviewState {
  phase: MediaInterviewPhase;
  questions: readonly MediaInterviewQuestion[];
  questionIndex: number; // 0..2
  selectedChoiceIndex: number | null;
  reactionText: string;
  reactionRewardText: string;
  reactionTimer: number;
  totalMoraleGained: number;
  totalGoldEarned: number;
  actualMoraleSaved: number;
  rewardSettled: boolean; // Hotfix 16A: Strict once-per-interview payout guard
  reporterNodTimer: number;
  flashes: PressFlashTwinkle[];
  ambientFlashCooldown: number;
}

export function selectInterviewQuestionSet(
  interviewsCompleted: number,
): readonly MediaInterviewQuestion[] {
  const total = MEDIA_INTERVIEW_POOL.length;
  const startIdx = (Math.max(0, Math.floor(interviewsCompleted)) * 3) % total;
  return [
    MEDIA_INTERVIEW_POOL[startIdx % total],
    MEDIA_INTERVIEW_POOL[(startIdx + 1) % total],
    MEDIA_INTERVIEW_POOL[(startIdx + 2) % total],
  ];
}

export function createInitialInterviewState(
  interviewsCompleted: number,
): MediaInterviewState {
  return {
    phase: 'QUESTION',
    questions: selectInterviewQuestionSet(interviewsCompleted),
    questionIndex: 0,
    selectedChoiceIndex: null,
    reactionText: '',
    reactionRewardText: '',
    reactionTimer: 0,
    totalMoraleGained: 0,
    totalGoldEarned: 0,
    actualMoraleSaved: 0,
    rewardSettled: false,
    reporterNodTimer: 0,
    flashes: [],
    ambientFlashCooldown: 0.75,
  };
}

export function spawnInterviewFlashes(
  state: MediaInterviewState,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    state.flashes.push({
      x: 56 + Math.random() * 428,
      y: 294 + Math.random() * 142,
      age: 0,
      maxAge: 0.34 + Math.random() * 0.22,
      size: 10 + Math.random() * 14,
    });
  }
}

export function submitInterviewChoice(
  state: MediaInterviewState,
  choiceIndex: number,
): {
  accepted: boolean;
  tone?: InterviewChoiceTone;
  moraleGain?: number;
  goldReward?: number;
} {
  if (state.phase !== 'QUESTION') {
    return {accepted: false};
  }
  const q = state.questions[state.questionIndex];
  const choice = q?.choices[choiceIndex];
  if (!choice) {
    return {accepted: false};
  }

  state.phase = 'REACTION';
  state.selectedChoiceIndex = choiceIndex;
  state.reactionText = cleanClubhouseText(choice.reactionText);
  state.reactionRewardText = cleanClubhouseText(
    `+${choice.moraleGain}% FAN MORALE • +${choice.goldReward} GOLD`,
  );
  state.reactionTimer = 1.45;
  state.totalMoraleGained += choice.moraleGain;
  state.totalGoldEarned += choice.goldReward;
  state.reporterNodTimer = 0.85;

  spawnInterviewFlashes(
    state,
    choice.tone === 'BOLD_PREDICTION' ? 7 : 3,
  );

  return {
    accepted: true,
    tone: choice.tone,
    moraleGain: choice.moraleGain,
    goldReward: choice.goldReward,
  };
}

export function advanceInterviewAfterReaction(
  state: MediaInterviewState,
  onInterviewComplete: (result: {
    moraleGain: number;
    goldEarned: number;
  }) => void,
): boolean {
  if (state.phase !== 'REACTION') return false;
  if (state.questionIndex + 1 < state.questions.length) {
    state.questionIndex += 1;
    state.phase = 'QUESTION';
    state.selectedChoiceIndex = null;
    state.reactionText = '';
    state.reactionRewardText = '';
    state.reactionTimer = 0;
    return false;
  }

  // Completed Question 3 of 3: add press-wrap bonus (+10..+15 Gold -> +70..+150 total!)
  state.phase = 'COMPLETE';
  state.reactionTimer = 0;
  if (!state.rewardSettled) {
    state.rewardSettled = true;
    const completionBonus = state.totalGoldEarned >= 120 ? 15 : 10;
    const finalGold = clamp(state.totalGoldEarned + completionBonus, 50, 150);
    state.totalGoldEarned = finalGold;
    spawnInterviewFlashes(state, 9);
    onInterviewComplete({
      moraleGain: state.totalMoraleGained,
      goldEarned: finalGold,
    });
  }
  return true;
}

export function stepMediaInterview(
  state: MediaInterviewState,
  dt: number,
  onInterviewComplete: (result: {
    moraleGain: number;
    goldEarned: number;
  }) => void,
): void {
  const safeDt = Math.min(0.05, Math.max(0, dt));

  if (state.reporterNodTimer > 0) {
    state.reporterNodTimer = Math.max(0, state.reporterNodTimer - safeDt);
  }

  for (let i = state.flashes.length - 1; i >= 0; i--) {
    const fl = state.flashes[i];
    fl.age += safeDt;
    if (fl.age >= fl.maxAge) {
      state.flashes.splice(i, 1);
    }
  }

  state.ambientFlashCooldown -= safeDt;
  if (state.ambientFlashCooldown <= 0) {
    state.ambientFlashCooldown = 1.45 + Math.random() * 1.4;
    spawnInterviewFlashes(state, 1);
  }

  if (state.phase === 'REACTION') {
    state.reactionTimer -= safeDt;
    if (state.reactionTimer <= 0) {
      advanceInterviewAfterReaction(state, onInterviewComplete);
    }
  }
}

// ============================================================================
// 540x960 LOGICAL HITBOX LAYOUT (Strict 1:1 Pointer Mapping)
// ============================================================================

export interface ClubhouseRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ClubhouseHitLayout {
  panel: ClubhouseRect;
  prevArrow: ClubhouseRect;
  nextArrow: ClubhouseRect;
  doneButton: ClubhouseRect;
  roomDots: Array<{cx: number; cy: number; r: number}>;
  // Room 01 — Skill Cone Drill hitboxes
  drillPitch: ClubhouseRect;
  drillStandardBtn: ClubhouseRect;
  drillProSpeedBtn: ClubhouseRect;
  drillStopBtn: ClubhouseRect;
  drillPlayAgainBtn: ClubhouseRect;
  drillSwitchModeBtn: ClubhouseRect;
  // Room 02 — Media Interview hitboxes
  interviewChoiceBtns: [ClubhouseRect, ClubhouseRect, ClubhouseRect];
  interviewNextBtn: ClubhouseRect;
  interviewNewBtn: ClubhouseRect;
  // Room 03 — Victory Dance Floor hitboxes
  danceStage: ClubhouseRect;
  danceStartBtn: ClubhouseRect;
  danceTapPadBtn: ClubhouseRect;
  danceStopBtn: ClubhouseRect;
  danceAgainBtn: ClubhouseRect;
  // Room 04 — Charity Snowball Toss hitboxes
  charityCourtyard: ClubhouseRect;
  charityStartBtn: ClubhouseRect;
  charityStopBtn: ClubhouseRect;
  charityAgainBtn: ClubhouseRect;
  // Room 05 — Trophy Room shelf paging hitboxes
  trophyPrevShelfBtn: ClubhouseRect;
  trophyNextShelfBtn: ClubhouseRect;
}

export function getClubhouseHitLayout(): ClubhouseHitLayout {
  const roomCount = CLUBHOUSE_ROOMS.length;
  const dotSpacing = 26;
  const dotsStartX = 270 - ((roomCount - 1) * dotSpacing) * 0.5;
  const roomDots = Array.from({length: roomCount}, (_, idx) => ({
    cx: dotsStartX + idx * dotSpacing,
    cy: 266,
    r: 17,
  }));

  return {
    panel: {x: 20, y: 198, w: 500, h: 672},
    prevArrow: {x: 36, y: 212, w: 48, h: 48},
    nextArrow: {x: 456, y: 212, w: 48, h: 48},
    doneButton: {x: 150, y: 884, w: 240, h: 54},
    roomDots,
    drillPitch: {x: 42, y: 280, w: 456, h: 350},
    drillStandardBtn: {x: 42, y: 742, w: 456, h: 52},
    drillProSpeedBtn: {x: 42, y: 804, w: 456, h: 52},
    drillStopBtn: {x: 160, y: 794, w: 220, h: 48},
    drillPlayAgainBtn: {x: 42, y: 796, w: 236, h: 54},
    drillSwitchModeBtn: {x: 290, y: 796, w: 208, h: 54},
    interviewChoiceBtns: [
      {x: 42, y: 582, w: 456, h: 64},
      {x: 42, y: 656, w: 456, h: 64},
      {x: 42, y: 730, w: 456, h: 64},
    ],
    interviewNextBtn: {x: 150, y: 792, w: 240, h: 54},
    interviewNewBtn: {x: 120, y: 792, w: 300, h: 54},
    danceStage: {x: 42, y: 280, w: 456, h: 350},
    danceStartBtn: {x: 42, y: 754, w: 456, h: 58},
    danceTapPadBtn: {x: 42, y: 726, w: 456, h: 68},
    danceStopBtn: {x: 160, y: 808, w: 220, h: 46},
    danceAgainBtn: {x: 110, y: 796, w: 320, h: 56},
    charityCourtyard: {x: 42, y: 280, w: 456, h: 350},
    charityStartBtn: {x: 42, y: 754, w: 456, h: 58},
    charityStopBtn: {x: 160, y: 794, w: 220, h: 48},
    charityAgainBtn: {x: 110, y: 796, w: 320, h: 56},
    trophyPrevShelfBtn: {x: 42, y: 280, w: 44, h: 44},
    trophyNextShelfBtn: {x: 454, y: 280, w: 44, h: 44},
  };
}

export function hitTestClubhouseRect(
  px: number,
  py: number,
  r: ClubhouseRect,
  pad = 0,
): boolean {
  return (
    px >= r.x - pad &&
    px <= r.x + r.w + pad &&
    py >= r.y - pad &&
    py <= r.y + r.h + pad
  );
}

export function hitTestClubhouseDot(
  px: number,
  py: number,
  layout: ClubhouseHitLayout,
): number {
  for (let i = 0; i < layout.roomDots.length; i++) {
    const d = layout.roomDots[i];
    if (Math.hypot(px - d.cx, py - d.cy) <= d.r) {
      return i;
    }
  }
  return -1;
}

export function hitTestDrillCone(
  px: number,
  py: number,
  cones: readonly DrillConeNode[],
  hitRadiusPx = 42,
): number {
  let bestIdx = -1;
  let bestDist = hitRadiusPx;
  for (let i = 0; i < cones.length; i++) {
    const c = cones[i];
    const d = Math.hypot(px - c.x, py - (c.y - 10));
    if (d <= bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

// ============================================================================
// SHARED ROUNDED RECT & WORD-WRAP HELPERS (ZERO ELLIPSIS TRUNCATION!)
// ============================================================================

function traceRoundRectPath(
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

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
): string[] {
  const clean = cleanClubhouseText(text);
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

// ============================================================================
// CEL-SHADED MINI STRIKER & BALL HELPERS (Syncs Equipped Locker Room Gear!)
// ============================================================================

function drawMiniStrikerHeadAndTorso(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  profile: ProfileSave,
  kickLean = 0,
  smiling = true,
): void {
  const specs = resolveLoadoutSpecs({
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

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(kickLean * 0.24);
  ctx.scale(scale, scale);

  // Legs
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(-7, 6);
  ctx.lineTo(-10, 26);
  ctx.moveTo(7, 6);
  ctx.lineTo(10 + kickLean * 12, 26 - Math.abs(kickLean) * 8);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Slim Torso Singlet wearing equipped Jersey primary + secondary + scarf!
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

  // Jersey chest stripe accent
  ctx.fillStyle = specs.jersey.secondary;
  ctx.fillRect(-9, -9, 18, 5.5);

  // Arms
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-11, -14);
  ctx.lineTo(-20, -2);
  ctx.moveTo(11, -14);
  ctx.lineTo(20, -2 - Math.abs(kickLean) * 6);
  ctx.stroke();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.8;
  ctx.stroke();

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
  ctx.quadraticCurveTo(18, -16, 22, -9);
  ctx.lineTo(16, -6);
  ctx.quadraticCurveTo(13, -12, 6, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Clean round Stick-Athlete Head
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -31, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes & cheerful smile
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-4, -32, 1.8, 0, Math.PI * 2);
  ctx.arc(4, -32, 1.8, 0, Math.PI * 2);
  ctx.fill();
  if (smiling) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, -29.5, 4.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Headgear accent matching equipped Hat colors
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

  ctx.restore();
}

function drawMiniEquippedBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  profile: ProfileSave,
): void {
  const safeR = Math.max(4, r);
  const specs = resolveLoadoutSpecs({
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

  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = specs.ball.primary;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, safeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = specs.ball.secondary;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2, safeR * 0.45), 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(-safeR * 0.3, -safeR * 0.3, Math.max(1.2, safeR * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// ROOM 01 RENDERER: SKILL CONE DRILL
// ============================================================================

export function renderConeDrillPitch(
  ctx: CanvasRenderingContext2D,
  pitch: ClubhouseRect,
  drill: ConeDrillState,
  profile: ProfileSave,
  time: number,
): void {
  const {x, y, w, h} = pitch;

  ctx.save();
  // Rounded winter practice pitch frame
  const r = 14;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.save();
  ctx.clip();

  // Crisp alpine sky band at top of practice pitch
  const skyH = 54;
  const skyGrad = ctx.createLinearGradient(x, y, x, y + skyH);
  skyGrad.addColorStop(0, '#0ea5e9');
  skyGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, skyH);

  // Soft curved snowy treeline hills along top fence (zero heavy black outlines on background!)
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + skyH);
  ctx.quadraticCurveTo(x + w * 0.25, y + 18, x + w * 0.5, y + 34);
  ctx.quadraticCurveTo(x + w * 0.78, y + 14, x + w + 10, y + skyH);
  ctx.closePath();
  ctx.fill();

  // Layered winter spruce clusters along practice fence
  const trees = [32, 74, 126, 332, 386, 424];
  for (let i = 0; i < trees.length; i++) {
    const tx = x + trees[i];
    const ty = y + skyH;
    const th = 22 + (i % 2) * 8;
    ctx.fillStyle = '#1e5b52';
    ctx.beginPath();
    ctx.moveTo(tx, ty - th);
    ctx.lineTo(tx + 14, ty);
    ctx.lineTo(tx - 14, ty);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(tx, ty - th);
    ctx.lineTo(tx + 6, ty - th * 0.48);
    ctx.lineTo(tx - 6, ty - th * 0.48);
    ctx.closePath();
    ctx.fill();
  }

  // Snow-dusted emerald practice turf stripes
  const stripeCount = 7;
  const turfY = y + skyH;
  const turfH = h - skyH;
  const stripeH = turfH / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#166534';
    ctx.fillRect(x, turfY + i * stripeH, w, stripeH + 1);
  }

  // Crisp white snowy practice pitch markings
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x + 14, turfY + 2);
  ctx.lineTo(x + w - 14, turfY + 2);
  ctx.stroke();

  // Practice box lines & kicking spot
  ctx.strokeRect(x + 76, turfY + 2, w - 152, 134);
  ctx.beginPath();
  ctx.arc(x + w * 0.5, turfY + 136, 42, 0, Math.PI);
  ctx.stroke();

  // Bottom kicking circle around Striker spot
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 42, 34, 12, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle drifting practice snow flurries
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  for (let i = 0; i < 16; i++) {
    const sx = x + ((i * 67 + time * (18 + (i % 3) * 8)) % w);
    const sy = y + ((i * 53 + time * (26 + (i % 4) * 9)) % h);
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 + (i % 2) * 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw the 5 Cel-Shaded Orange-and-Gold Training Cones
  for (let i = 0; i < drill.cones.length; i++) {
    const c = drill.cones[i];
    const pulse = c.lit ? 1 + Math.sin(time * 12 + i) * 0.08 : 1;
    const popBounce =
      c.hitPopTimer > 0
        ? Math.sin(clamp(c.hitPopTimer / 0.42, 0, 1) * Math.PI)
        : 0;
    const tilt = popBounce * (i % 2 === 0 ? 0.55 : -0.55);

    ctx.save();
    ctx.translate(c.x, c.y);

    // Golden target halo ring when glowing (`HIT!`)
    if (c.lit) {
      const haloR = Math.max(12, 32 * pulse);
      const grad = ctx.createRadialGradient(0, -10, 6, 0, -10, haloR + 10);
      grad.addColorStop(0, 'rgba(251, 191, 36, 0.52)');
      grad.addColorStop(0.65, 'rgba(251, 191, 36, 0.22)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -10, haloR + 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 2, Math.max(8, 30 * pulse), Math.max(4, 12 * pulse), 0, 0, Math.PI * 2);
      ctx.stroke();

      // Remaining time arc around glowing cone during active drill
      if (drill.phase === 'ACTIVE') {
        const remFrac = clamp(1 - c.litTimer / Math.max(0.2, c.litDuration), 0, 1);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -10, 28, -Math.PI * 0.5, -Math.PI * 0.5 + remFrac * Math.PI * 2);
        ctx.stroke();
      }
    }

    // Contact shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cone body (rotates/bounces on hit!)
    ctx.save();
    ctx.translate(0, -popBounce * 10);
    ctx.rotate(tilt);

    // Rounded square-ish cel-shaded orange cone base
    ctx.fillStyle = c.missFlashTimer > 0 ? '#ef4444' : c.lit ? '#fbbf24' : '#ea580c';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tapered orange traffic/training cone triangle
    ctx.fillStyle = c.missFlashTimer > 0 ? '#f87171' : c.lit ? '#f97316' : '#ea580c';
    ctx.beginPath();
    ctx.moveTo(-14, 1);
    ctx.lineTo(-4, -30);
    ctx.quadraticCurveTo(0, -33, 4, -30);
    ctx.lineTo(14, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright reflective golden/white band across cone middle
    ctx.fillStyle = c.lit ? '#fef08a' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-10, -9);
    ctx.lineTo(-7.2, -18);
    ctx.lineTo(7.2, -18);
    ctx.lineTo(10, -9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Subtle number badge (`1`..`5`) on base for keyboard clarity
    drawCrispText(ctx, String(i + 1), 0, 2, {
      font: `800 12px ${UI_SANS_FONT}`,
      fillColor: '#ffffff',
      align: 'center',
      baseline: 'middle',
    });

    ctx.restore();

    // Glowing `HIT!` tag directly above active cone!
    if (c.lit) {
      drawUnifiedPill(ctx, 0, -45, 56, 22, {
        variant: 'gold',
        borderColor: '#0f172a',
        borderWidth: 2,
        shadowOffsetY: 2,
        label: cleanClubhouseText('HIT!'),
        textColor: '#0f172a',
        fontSize: 13,
        minFontSize: 12,
      });
    }

    ctx.restore();
  }

  // Draw flying curved snowballs from Striker's foot into tapped cones
  for (let i = 0; i < drill.kicks.length; i++) {
    const k = drill.kicks[i];
    const t = clamp(k.progress, 0, 1);
    const omt = 1 - t;
    const bx = omt * omt * k.startX + 2 * omt * t * k.ctrlX + t * t * k.targetX;
    const by = omt * omt * k.startY + 2 * omt * t * k.ctrlY + t * t * k.targetY;

    // Curved ribbon trail
    ctx.save();
    ctx.strokeStyle = k.wasHit ? '#fbbf24' : '#bae6fd';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.78 * (1 - t * 0.4);
    ctx.beginPath();
    const steps = 10;
    for (let s = 0; s <= steps; s++) {
      const u = Math.max(0, t - 0.35) + (t - Math.max(0, t - 0.35)) * (s / steps);
      const ou = 1 - u;
      const px = ou * ou * k.startX + 2 * ou * u * k.ctrlX + u * u * k.targetX;
      const py = ou * ou * k.startY + 2 * ou * u * k.ctrlY + u * u * k.targetY;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    const ballR = Math.max(6, 12.5 * (1 - t * 0.34));
    drawMiniEquippedBall(ctx, bx, by, ballR, profile);
  }

  // Draw Striker at bottom practice spot & ready snowball
  const kickAnim =
    drill.strikerKickTimer > 0
      ? Math.sin((drill.strikerKickTimer / 0.24) * Math.PI) * drill.strikerKickDir
      : Math.sin(time * 2.5) * 0.06;
  drawMiniStrikerHeadAndTorso(
    ctx,
    x + w * 0.5 - 26,
    y + h - 42,
    0.92,
    profile,
    kickAnim,
    true,
  );
  drawMiniEquippedBall(
    ctx,
    x + w * 0.5 + 8,
    y + h - 22,
    11.5,
    profile,
  );

  // Hit sparks & floating score popups
  for (let i = 0; i < drill.sparks.length; i++) {
    const sp = drill.sparks[i];
    const life = clamp(1 - sp.age / sp.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = life;
    ctx.fillStyle = sp.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, Math.max(1.2, sp.size * life), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < drill.floats.length; i++) {
    const fl = drill.floats[i];
    const life = clamp(1 - fl.age / fl.maxAge, 0, 1);
    ctx.save();
    ctx.globalAlpha = life;
    drawCrispText(ctx, fl.text, fl.x, fl.y, {
      font: `800 17px ${UI_SANS_FONT}`,
      fillColor: fl.color,
      align: 'center',
      baseline: 'middle',
    });
    ctx.restore();
  }

  // Active difficulty badge pinned top-left of pitch
  const modePillLabel = cleanClubhouseText(
    drill.difficulty === 'pro_speed' ? 'PRO SPEED' : 'STANDARD',
  );
  drawUnifiedPill(ctx, x + 64, y + 22, 108, 26, {
    variant: 'navy',
    borderColor: drill.difficulty === 'pro_speed' ? '#fbbf24' : '#38bdf8',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: modePillLabel,
    textColor: drill.difficulty === 'pro_speed' ? '#fbbf24' : '#f8fafc',
    fontSize: 13,
    minFontSize: 12,
  });

  // Live Multiplier Badge pinned top-right of pitch during active drill
  if (drill.phase === 'ACTIVE') {
    const mult = getConeStreakMultiplier(drill.streak);
    drawUnifiedPill(ctx, x + w - 58, y + 22, 94, 26, {
      variant: mult >= 3 ? 'gold' : 'navy',
      borderColor: mult >= 3 ? '#0f172a' : '#fbbf24',
      borderWidth: 2,
      shadowOffsetY: 2,
      label: cleanClubhouseText(`${mult}X STREAK`),
      textColor: mult >= 3 ? '#0f172a' : '#fbbf24',
      fontSize: 13,
      minFontSize: 12,
    });
  }

  ctx.restore(); // end clip

  // Outer pitch frame border
  ctx.strokeStyle = UNIFIED_UI.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function renderSkillConeDrillRoom(
  ctx: CanvasRenderingContext2D,
  layout: ClubhouseHitLayout,
  drill: ConeDrillState,
  profile: ProfileSave,
  time: number,
  pressedId: string | null,
): void {
  renderConeDrillPitch(ctx, layout.drillPitch, drill, profile, time);

  if (drill.phase === 'IDLE') {
    // Crisp B2 clear English instruction card (y: 640..732)
    drawUnifiedCard(ctx, 42, 640, 456, 92, {
      variant: 'navy',
      radius: 14,
      borderColor: 'rgba(251, 191, 36, 0.72)',
      borderWidth: 2,
      shadowOffsetY: 2,
    });

    const bestLabel = cleanClubhouseText(
      `BEST DRILL SCORE: ${formatGoldNumber(profile.bestConeDrillScore)}`,
    );
    drawFittedText(
      ctx,
      bestLabel,
      270,
      659,
      424,
      `800 14.5px ${UI_SANS_FONT}`,
      13.5,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'center',
        baseline: 'middle',
      },
    );

    const tipLines = wrapCanvasText(
      ctx,
      'Tap glowing orange cones quickly for 20 seconds to earn free Gold and activate a 15% Pro Skill Boost for your next match.',
      424,
      `700 14px ${UI_SANS_FONT}`,
    );
    for (let i = 0; i < Math.min(2, tipLines.length); i++) {
      drawFittedText(
        ctx,
        tipLines[i],
        270,
        686 + i * 21,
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

    // Two FREE practice difficulty buttons (zero entry fee or wager!)
    const stdBtn = layout.drillStandardBtn;
    const stdPressY = pressedId === 'drill_std' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      stdBtn.x + stdBtn.w * 0.5,
      stdBtn.y + stdBtn.h * 0.5 + stdPressY,
      stdBtn.w,
      stdBtn.h,
      {
        variant: 'emerald',
        borderColor: '#0f172a',
        borderWidth: 2,
        shadowOffsetY: pressedId === 'drill_std' ? 1 : 4,
        label: cleanClubhouseText('STANDARD DRILL (FREE)'),
        textColor: '#ffffff',
        fontSize: 18,
        minFontSize: 15,
      },
    );

    const proBtn = layout.drillProSpeedBtn;
    const proPressY = pressedId === 'drill_pro' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      proBtn.x + proBtn.w * 0.5,
      proBtn.y + proBtn.h * 0.5 + proPressY,
      proBtn.w,
      proBtn.h,
      {
        variant: 'gold',
        borderColor: '#0f172a',
        borderWidth: 2,
        shadowOffsetY: pressedId === 'drill_pro' ? 1 : 4,
        label: cleanClubhouseText('PRO SPEED DRILL (FREE)'),
        textColor: '#0f172a',
        fontSize: 18,
        minFontSize: 15,
      },
    );
    return;
  }

  if (drill.phase === 'ACTIVE') {
    // 3-Pill Live Drill Readout Row (y: 644..696)
    const mult = getConeStreakMultiplier(drill.streak);
    const lowTime = drill.timeRemaining <= 5;
    const pills = [
      {
        x: 42,
        w: 144,
        label: cleanClubhouseText(`TIME ${drill.timeRemaining.toFixed(1)}S`),
        color: lowTime ? '#ef4444' : '#ffffff',
        border: lowTime ? '#ef4444' : UNIFIED_UI.gold,
      },
      {
        x: 198,
        w: 144,
        label: cleanClubhouseText(`SCORE ${drill.score}`),
        color: UNIFIED_UI.gold,
        border: UNIFIED_UI.gold,
      },
      {
        x: 354,
        w: 144,
        label: cleanClubhouseText(`STREAK ${drill.streak} (${mult}X)`),
        color: mult >= 3 ? '#10b981' : '#38bdf8',
        border: mult >= 3 ? '#10b981' : UNIFIED_UI.gold,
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

    // 20-Second Depleting Progress Bar (y: 710..726)
    const frac = clamp(drill.timeRemaining / drill.durationSec, 0, 1);
    ctx.save();
    ctx.fillStyle = '#0b1220';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    traceRoundRectPath(ctx, 42, 710, 456, 16, 8);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(0, Math.round(452 * frac));
    if (fillW > 2) {
      ctx.fillStyle = lowTime ? '#ef4444' : '#fbbf24';
      traceRoundRectPath(ctx, 44, 712, fillW, 12, 6);
      ctx.fill();
    }
    ctx.restore();

    // Helpful control hint
    drawFittedText(
      ctx,
      cleanClubhouseText('TAP GLOWING CONES QUICKLY OR PRESS KEYS 1 TO 5'),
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

    // Compact Stop Drill button (y: 794..842)
    const stopBtn = layout.drillStopBtn;
    const stopPressY = pressedId === 'drill_stop' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      stopBtn.x + stopBtn.w * 0.5,
      stopBtn.y + stopBtn.h * 0.5 + stopPressY,
      stopBtn.w,
      stopBtn.h,
      {
        variant: 'navy',
        borderColor: '#fbbf24',
        borderWidth: 2,
        shadowOffsetY: pressedId === 'drill_stop' ? 1 : 3,
        label: cleanClubhouseText('STOP DRILL'),
        textColor: '#ffffff',
        fontSize: 16,
        minFontSize: 14,
      },
    );
    return;
  }

  // COMPLETE phase summary card (y: 640..784) + Play Again / Switch Mode row (y: 796..850)
  drawUnifiedCard(ctx, 42, 640, 456, 144, {
    variant: 'navy',
    radius: 16,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 3,
  });

  drawFittedText(
    ctx,
    cleanClubhouseText(
      drill.lastIsNewBest ? 'DRILL COMPLETE • NEW RECORD!' : 'DRILL COMPLETE!',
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
    cleanClubhouseText(
      `CONES HIT: ${drill.conesHit}  •  SCORE: ${drill.score}  •  BEST STREAK: ${drill.maxStreak}`,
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

  // Earned Gold Pill & Active Pro Boost Pill side-by-side
  drawUnifiedPill(ctx, 152, 744, 200, 40, {
    variant: 'gold',
    borderColor: '#0f172a',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanClubhouseText(`+${drill.lastRewardGold} GOLD EARNED`),
    textColor: '#0f172a',
    fontSize: 15,
    minFontSize: 13.5,
  });

  drawUnifiedPill(ctx, 378, 744, 212, 40, {
    variant: 'emerald',
    borderColor: '#0f172a',
    borderWidth: 2,
    shadowOffsetY: 2,
    label: cleanClubhouseText('PRO BOOST +15% ACTIVE!'),
    textColor: '#ffffff',
    fontSize: 14.5,
    minFontSize: 13,
  });

  const againBtn = layout.drillPlayAgainBtn;
  const againY = pressedId === 'drill_again' ? 2 : 0;
  drawUnifiedPill(
    ctx,
    againBtn.x + againBtn.w * 0.5,
    againBtn.y + againBtn.h * 0.5 + againY,
    againBtn.w,
    againBtn.h,
    {
      variant: 'emerald',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: pressedId === 'drill_again' ? 1 : 4,
      label: cleanClubhouseText('PLAY AGAIN'),
      textColor: '#ffffff',
      fontSize: 18,
      minFontSize: 15,
    },
  );

  const switchBtn = layout.drillSwitchModeBtn;
  const switchY = pressedId === 'drill_switch' ? 2 : 0;
  const otherLabel =
    drill.difficulty === 'standard' ? 'TRY PRO SPEED' : 'TRY STANDARD';
  drawUnifiedPill(
    ctx,
    switchBtn.x + switchBtn.w * 0.5,
    switchBtn.y + switchBtn.h * 0.5 + switchY,
    switchBtn.w,
    switchBtn.h,
    {
      variant: 'navy',
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: pressedId === 'drill_switch' ? 1 : 3,
      label: cleanClubhouseText(otherLabel),
      textColor: UNIFIED_UI.gold,
      fontSize: 16,
      minFontSize: 14,
    },
  );
}

// ============================================================================
// ROOM 02 RENDERER: MEDIA INTERVIEW
// ============================================================================

export function renderMediaPressBackdrop(
  ctx: CanvasRenderingContext2D,
  box: ClubhouseRect,
  interview: MediaInterviewState,
  profile: ProfileSave,
  time: number,
): void {
  const {x, y, w, h} = box;
  const r = 14;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.save();
  ctx.clip();

  // Holiday Cup Press Backdrop Wall (Deep Navy + Crimson Sponsor Ribbon)
  const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
  bgGrad.addColorStop(0, '#1e3a8a');
  bgGrad.addColorStop(0.65, '#0f172a');
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(x, y, w, h);

  // Step-and-repeat golden holiday crest backdrop banner
  ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
  ctx.fillRect(x, y + 14, w, 34);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y + 14);
  ctx.lineTo(x + w, y + 14);
  ctx.moveTo(x, y + 48);
  ctx.lineTo(x + w, y + 48);
  ctx.stroke();

  drawFittedText(
    ctx,
    cleanClubhouseText('★  2027 HOLIDAY CUP PRESS ROOM  ★'),
    x + w * 0.5,
    y + 31,
    w - 28,
    `800 14px ${UI_SANS_FONT}`,
    12,
    {
      fillColor: '#fef08a',
      align: 'center',
      baseline: 'middle',
    },
  );

  // Subtle background golden star pattern
  ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
  for (let i = 0; i < 6; i++) {
    const sx = x + 38 + i * 76;
    const sy = y + 72 + (i % 2) * 20;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated Sports Reporter on Left holding Notepad & Broadcast Mic!
  const repX = x + 104;
  const repY = y + h - 42;
  const nod =
    interview.reporterNodTimer > 0
      ? Math.sin(time * 18) * 3.5
      : Math.sin(time * 3.2) * 1.4;

  ctx.save();
  ctx.translate(repX, repY);
  // Reporter blazer torso
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-14, -18);
  ctx.lineTo(14, -18);
  ctx.lineTo(16, 22);
  ctx.lineTo(-16, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crimson reporter tie
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(-3, -18);
  ctx.lineTo(3, -18);
  ctx.lineTo(4, -2);
  ctx.lineTo(0, 4);
  ctx.lineTo(-4, -2);
  ctx.closePath();
  ctx.fill();

  // Reporter head nodding warmly
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(0, -30 + nod, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Glasses & smile
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-7, -34 + nod, 5.5, 4.5);
  ctx.strokeRect(1.5, -34 + nod, 5.5, 4.5);
  ctx.beginPath();
  ctx.moveTo(-1.5, -32 + nod);
  ctx.lineTo(1.5, -32 + nod);
  ctx.stroke();
  // Press fedora cap
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(0, -39 + nod, 14, 3.8, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -46 + nod, 16, 7);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-8, -42 + nod, 16, 2.5);

  // Notepad in left hand + extended press mic in right hand
  ctx.fillStyle = '#fef9c3';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.fillRect(-26, -12, 14, 18);
  ctx.strokeRect(-26, -12, 14, 18);

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(36, -18);
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(40, -20, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Equipped Striker smiling behind the Holiday Cup Press Desk!
  const strikerBob = Math.sin(time * 3.6) * 1.6;
  drawMiniStrikerHeadAndTorso(
    ctx,
    x + w * 0.5 + 44,
    y + h - 38 + strikerBob,
    1.15,
    profile,
    0,
    true,
  );

  // Press Desk foreground bar with twin microphones & festive mug
  const deskY = y + h - 42;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.fillRect(x + 150, deskY, w - 166, 46);
  ctx.strokeRect(x + 150, deskY, w - 166, 46);

  // Warm Gold front desk trim strip
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x + 152, deskY + 2, w - 170, 5);

  // Desk microphones pointing toward Striker
  const mics = [x + 246, x + 318];
  for (let i = 0; i < mics.length; i++) {
    const mx = mics[i];
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(mx, deskY + 2);
    ctx.lineTo(mx + (i === 0 ? 8 : -8), deskY - 22);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(mx + (i === 0 ? 9 : -9), deskY - 24, 6.5, 4.5, i === 0 ? -0.35 : 0.35, 0, Math.PI * 2);
    ctx.fill();
    // Tiny Crimson/Gold broadcast mic cube
    ctx.fillStyle = i === 0 ? '#ef4444' : '#10b981';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.fillRect(mx + (i === 0 ? 1 : -13), deskY - 17, 12, 10);
    ctx.strokeRect(mx + (i === 0 ? 1 : -13), deskY - 17, 12, 10);
  }

  // Festive hot-cocoa mug on press desk
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.fillRect(x + 368, deskY - 15, 16, 17);
  ctx.strokeRect(x + 368, deskY - 15, 16, 17);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x + 385, deskY - 7, 4.5, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Animated Camera Flash Twinkles popping across the press room!
  for (let i = 0; i < interview.flashes.length; i++) {
    const fl = interview.flashes[i];
    const life = clamp(1 - fl.age / fl.maxAge, 0, 1);
    const rFlash = Math.max(2, fl.size * (0.4 + (1 - life) * 0.9));
    ctx.save();
    ctx.globalAlpha = life * 0.9;
    ctx.translate(fl.x, fl.y);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -rFlash);
    ctx.lineTo(rFlash * 0.25, -rFlash * 0.25);
    ctx.lineTo(rFlash, 0);
    ctx.lineTo(rFlash * 0.25, rFlash * 0.25);
    ctx.lineTo(0, rFlash);
    ctx.lineTo(-rFlash * 0.25, rFlash * 0.25);
    ctx.lineTo(-rFlash, 0);
    ctx.lineTo(-rFlash * 0.25, -rFlash * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore(); // end clip

  ctx.strokeStyle = UNIFIED_UI.gold;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function renderMediaInterviewRoom(
  ctx: CanvasRenderingContext2D,
  layout: ClubhouseHitLayout,
  interview: MediaInterviewState,
  profile: ProfileSave,
  time: number,
  pressedId: string | null,
): void {
  renderMediaPressBackdrop(
    ctx,
    {x: 42, y: 280, w: 456, h: 170},
    interview,
    profile,
    time,
  );

  if (interview.phase === 'COMPLETE') {
    // Clean Interview Complete Summary Card (y: 464..774)
    drawUnifiedCard(ctx, 42, 464, 456, 310, {
      variant: 'navy',
      radius: 16,
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: 4,
    });

    drawUnifiedPill(ctx, 270, 502, 260, 36, {
      variant: 'crimson',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: 3,
      label: cleanClubhouseText('INTERVIEW COMPLETE!'),
      textColor: '#ffffff',
      fontSize: 17,
      minFontSize: 14,
    });

    drawFittedText(
      ctx,
      cleanClubhouseText('GREAT ANSWERS! THE FANS ARE FIRED UP TODAY!'),
      270,
      548,
      420,
      `700 15px ${UI_SANS_FONT}`,
      14,
      {
        fillColor: UNIFIED_UI.crispBodyWhite,
        align: 'center',
        baseline: 'middle',
      },
    );

    // Earned Rewards Row
    drawUnifiedPill(ctx, 154, 604, 200, 48, {
      variant: 'gold',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: 3,
      label: cleanClubhouseText(`+${interview.totalGoldEarned} GOLD EARNED`),
      textColor: '#0f172a',
      fontSize: 16,
      minFontSize: 14,
    });

    drawUnifiedPill(ctx, 384, 604, 206, 48, {
      variant: 'navy',
      borderColor: '#38bdf8',
      borderWidth: 2,
      shadowOffsetY: 3,
      label: cleanClubhouseText(
        `MORALE +${interview.actualMoraleSaved}% (${profile.fanMorale}%)`,
      ),
      textColor: '#38bdf8',
      fontSize: 15,
      minFontSize: 13.5,
    });

    // Fan Morale Progress Bar inside summary
    const barX = 72;
    const barY = 656;
    const barW = 396;
    const barH = 20;
    ctx.save();
    ctx.fillStyle = '#0b1220';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    traceRoundRectPath(ctx, barX, barY, barW, barH, 10);
    ctx.fill();
    ctx.stroke();
    const fillW = Math.max(0, Math.round((barW - 4) * (profile.fanMorale / 100)));
    if (fillW > 2) {
      const mGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
      mGrad.addColorStop(0, '#38bdf8');
      mGrad.addColorStop(1, '#10b981');
      ctx.fillStyle = mGrad;
      traceRoundRectPath(ctx, barX + 2, barY + 2, fillW, barH - 4, 8);
      ctx.fill();
    }
    ctx.restore();

    // Meaningful Fan Morale gameplay benefit readout
    const perkNote =
      profile.fanMorale >= 80
        ? 'STADIUM CHEERS BOOSTED + 5% BONUS GOAL SCORE ACTIVE!'
        : profile.fanMorale >= 75
          ? 'LIVELY STADIUM BLEACHER CHEERS ACTIVE! REACH 80% FOR +5% SCORE!'
          : 'REACH 75% MORALE FOR LIVELY CHEERS AND 80% FOR +5% GOAL SCORE!';
    const perkLines = wrapCanvasText(
      ctx,
      perkNote,
      416,
      `700 14px ${UI_SANS_FONT}`,
    );
    for (let i = 0; i < Math.min(2, perkLines.length); i++) {
      drawFittedText(
        ctx,
        perkLines[i],
        270,
        708 + i * 22,
        416,
        `700 14px ${UI_SANS_FONT}`,
        13.5,
        {
          fillColor: profile.fanMorale >= 75 ? '#10b981' : UNIFIED_UI.gold,
          align: 'center',
          baseline: 'middle',
        },
      );
    }

    const newBtn = layout.interviewNewBtn;
    const pressY = pressedId === 'interview_new' ? 2 : 0;
    drawUnifiedPill(
      ctx,
      newBtn.x + newBtn.w * 0.5,
      newBtn.y + newBtn.h * 0.5 + pressY,
      newBtn.w,
      newBtn.h,
      {
        variant: 'emerald',
        borderColor: '#0f172a',
        borderWidth: 2,
        shadowOffsetY: pressedId === 'interview_new' ? 1 : 4,
        label: cleanClubhouseText('NEW INTERVIEW'),
        textColor: '#ffffff',
        fontSize: 19,
        minFontSize: 15,
      },
    );
    return;
  }

  // Question Card (x: 42, y: 460, w: 456, h: 112)
  const q = interview.questions[interview.questionIndex] ?? interview.questions[0];
  drawUnifiedCard(ctx, 42, 460, 456, 112, {
    variant: 'navy',
    radius: 14,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 3,
  });

  // Top Header inside Question Card: QUESTION X OF 3 + FREE badge
  drawUnifiedPill(ctx, 134, 482, 158, 24, {
    variant: 'gold',
    borderColor: '#0f172a',
    borderWidth: 1.8,
    shadowOffsetY: 1.5,
    label: cleanClubhouseText(
      `QUESTION ${interview.questionIndex + 1} OF ${interview.questions.length}`,
    ),
    textColor: '#0f172a',
    fontSize: 13,
    minFontSize: 12,
  });

  drawUnifiedPill(ctx, 426, 482, 112, 24, {
    variant: 'navy',
    borderColor: '#10b981',
    borderWidth: 1.8,
    shadowOffsetY: 1.5,
    label: cleanClubhouseText('FREE PRESS'),
    textColor: '#10b981',
    fontSize: 12.5,
    minFontSize: 11.5,
  });

  // Crisp 15px #f8fafc Question Text (8-16 words, <= 3 lines)
  const qFont = `700 15px ${UI_SANS_FONT}`;
  const qLines = wrapCanvasText(ctx, q.questionText, 424, qFont);
  const qStartY = qLines.length <= 2 ? 514 : 506;
  for (let i = 0; i < Math.min(3, qLines.length); i++) {
    drawFittedText(ctx, qLines[i], 60, qStartY + i * 21, 424, qFont, 14, {
      fillColor: UNIFIED_UI.crispBodyWhite,
      align: 'left',
      baseline: 'middle',
    });
  }

  if (interview.phase === 'REACTION') {
    // Reporter Reaction Card (y: 584..774)
    drawUnifiedCard(ctx, 42, 584, 456, 190, {
      variant: 'navy',
      radius: 16,
      borderColor: '#38bdf8',
      borderWidth: 2,
      shadowOffsetY: 3,
    });

    drawUnifiedPill(ctx, 270, 616, 210, 28, {
      variant: 'navy',
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: 2,
      label: cleanClubhouseText('REPORTER REACTION'),
      textColor: UNIFIED_UI.gold,
      fontSize: 13.5,
      minFontSize: 12,
    });

    const rLines = wrapCanvasText(
      ctx,
      interview.reactionText,
      416,
      `700 16px ${UI_SANS_FONT}`,
    );
    for (let i = 0; i < Math.min(2, rLines.length); i++) {
      drawFittedText(
        ctx,
        rLines[i],
        270,
        662 + i * 24,
        416,
        `700 16px ${UI_SANS_FONT}`,
        14,
        {
          fillColor: UNIFIED_UI.crispBodyWhite,
          align: 'center',
          baseline: 'middle',
        },
      );
    }

    drawUnifiedPill(ctx, 270, 732, 340, 38, {
      variant: 'gold',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: 2,
      label: interview.reactionRewardText,
      textColor: '#0f172a',
      fontSize: 15,
      minFontSize: 13.5,
    });

    const nextBtn = layout.interviewNextBtn;
    const pressY = pressedId === 'interview_next' ? 2 : 0;
    const isLast = interview.questionIndex + 1 >= interview.questions.length;
    drawUnifiedPill(
      ctx,
      nextBtn.x + nextBtn.w * 0.5,
      nextBtn.y + nextBtn.h * 0.5 + pressY,
      nextBtn.w,
      nextBtn.h,
      {
        variant: 'emerald',
        borderColor: '#0f172a',
        borderWidth: 2,
        shadowOffsetY: pressedId === 'interview_next' ? 1 : 4,
        label: cleanClubhouseText(isLast ? 'SEE RESULTS' : 'NEXT QUESTION'),
        textColor: '#ffffff',
        fontSize: 18,
        minFontSize: 15,
      },
    );
    return;
  }

  // 3 Full-Width >= 54px Multiple-Choice Answer Buttons (y: 582..794, each 456x64px)
  const toneAccent: Record<InterviewChoiceTone, string> = {
    TEAM_SPIRIT: '#10b981',
    BOLD_PREDICTION: '#fbbf24',
    HUMBLE_FOCUS: '#38bdf8',
  };

  for (let i = 0; i < 3; i++) {
    const choice = q.choices[i];
    const rect = layout.interviewChoiceBtns[i];
    const pressKey = `choice_${i}`;
    const pressY = pressedId === pressKey ? 2 : 0;
    const accent = toneAccent[choice.tone];

    drawUnifiedCard(ctx, rect.x, rect.y + pressY, rect.w, rect.h, {
      variant: 'navy',
      radius: 14,
      borderColor: pressedId === pressKey ? '#ffffff' : accent,
      borderWidth: 2,
      shadowOffsetY: pressedId === pressKey ? 1 : 3,
    });

    // Top-left style tag + Top-right reward preview
    drawFittedText(
      ctx,
      cleanClubhouseText(`${i + 1}. ${choice.tagLabel}`),
      rect.x + 14,
      rect.y + pressY + 18,
      230,
      `800 13.5px ${UI_SANS_FONT}`,
      12.5,
      {
        fillColor: accent,
        align: 'left',
        baseline: 'middle',
      },
    );

    drawFittedText(
      ctx,
      cleanClubhouseText(`+${choice.moraleGain}% MORALE  •  +${choice.goldReward} GOLD`),
      rect.x + rect.w - 14,
      rect.y + pressY + 18,
      210,
      `800 13px ${UI_SANS_FONT}`,
      12,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'right',
        baseline: 'middle',
      },
    );

    // Crisp 14.5px bold answer line fitted cleanly with ZERO truncation!
    drawFittedText(
      ctx,
      cleanClubhouseText(choice.replyText),
      rect.x + 14,
      rect.y + pressY + 44,
      rect.w - 28,
      `700 14.5px ${UI_SANS_FONT}`,
      13,
      {
        fillColor: UNIFIED_UI.crispBodyWhite,
        align: 'left',
        baseline: 'middle',
      },
    );
  }

  // Subtle bottom prompt inside room panel
  drawFittedText(
    ctx,
    cleanClubhouseText('TAP AN ANSWER OR PRESS KEYS 1, 2, OR 3'),
    270,
    826,
    440,
    `700 14px ${UI_SANS_FONT}`,
    13,
    {
      fillColor: 'rgba(248, 250, 252, 0.78)',
      align: 'center',
      baseline: 'middle',
    },
  );
}

// ============================================================================
// MAIN 540x960 CLUBHOUSE HUB RENDERER
// ============================================================================

export interface RenderClubhouseParams {
  roomIndex: number;
  trophyShelfIndex: number;
  profile: ProfileSave;
  drill: ConeDrillState;
  interview: MediaInterviewState;
  dance: DanceFloorState;
  charity: CharityTossState;
  activeTrackInfo: ActiveTrackInfo;
  beatPhaseInfo: BeatPhaseInfo;
  time: number;
  pressedControl: string | null;
  dragOffsetX: number;
}

export function renderClubhouseHub(
  ctx: CanvasRenderingContext2D,
  params: RenderClubhouseParams,
): void {
  const {
    roomIndex,
    trophyShelfIndex,
    profile,
    drill,
    interview,
    dance,
    charity,
    activeTrackInfo,
    beatPhaseInfo,
    time,
    pressedControl,
    dragOffsetX,
  } = params;
  const w = 540;
  const h = 960;
  const roomCount = CLUBHOUSE_ROOMS.length;
  const safeIdx = ((roomIndex % roomCount) + roomCount) % roomCount;
  const currentRoom = CLUBHOUSE_ROOMS[safeIdx];
  const layout = getClubhouseHitLayout();

  ctx.clearRect(0, 0, w, h);

  // Subtle winter backdrop veil so the Clubhouse Hub feels grounded over the live alpine stadium
  const veil = ctx.createLinearGradient(0, 0, 0, h);
  veil.addColorStop(0, 'rgba(9, 13, 22, 0.56)');
  veil.addColorStop(0.5, 'rgba(15, 23, 42, 0.72)');
  veil.addColorStop(1, 'rgba(9, 13, 22, 0.7)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);

  // TOP 76px YOUTUBE SAFE ZONE (y: 0..76): 100% Clear!

  // 1. TOP CRIMSON RED BANNER CREST (x: 90, y: 84, w: 360, h: 48 — Impact 28px+ Banner Font!)
  drawUnifiedCard(ctx, 90, 84, 360, 48, {
    variant: 'crimson',
    radius: 16,
    borderColor: '#0f172a',
    borderWidth: 2,
    shadowOffsetY: 4,
    glossHighlight: true,
  });
  drawCrispText(ctx, cleanClubhouseText('CLUBHOUSE'), 270, 109, {
    font: `400 30px ${UI_BANNER_FONT}`,
    fillColor: '#ffffff',
    align: 'center',
    baseline: 'middle',
  });

  // 2. COMPACT UNIFIED CLUBHOUSE STATUS STRIP (x: 20, y: 140, w: 500, h: 48)
  drawUnifiedCard(ctx, 20, 140, 500, 48, {
    variant: 'navy',
    radius: 14,
    borderColor: UNIFIED_UI.gold,
    borderWidth: 2,
    shadowOffsetY: 3,
  });

  // Subtle vertical dividers separating GOLD | FAN MORALE | PRO BOOST
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(164, 148);
  ctx.lineTo(164, 180);
  ctx.moveTo(352, 148);
  ctx.lineTo(352, 180);
  ctx.stroke();
  ctx.restore();

  // Left: Gold Coin Dot + GOLD: XXX
  ctx.save();
  ctx.fillStyle = UNIFIED_UI.gold;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(36, 164, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(36, 164, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawFittedText(
    ctx,
    cleanClubhouseText(`GOLD: ${formatGoldNumber(profile.goldCoins)}`),
    48,
    164.5,
    110,
    `800 14px ${UI_SANS_FONT}`,
    13,
    {
      fillColor: UNIFIED_UI.gold,
      align: 'left',
      baseline: 'middle',
    },
  );

  // Center: FAN MORALE: XX% + Cyan/Emerald mini bar
  drawFittedText(
    ctx,
    cleanClubhouseText(`FAN MORALE: ${profile.fanMorale}%`),
    258,
    156.5,
    176,
    `800 14px ${UI_SANS_FONT}`,
    13,
    {
      fillColor: profile.fanMorale >= 75 ? '#10b981' : '#38bdf8',
      align: 'center',
      baseline: 'middle',
    },
  );
  ctx.save();
  ctx.fillStyle = '#0b1220';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 1.2;
  traceRoundRectPath(ctx, 184, 170, 148, 8, 4);
  ctx.fill();
  ctx.stroke();
  const moraleBarW = Math.max(0, Math.round(146 * (profile.fanMorale / 100)));
  if (moraleBarW > 1) {
    const mg = ctx.createLinearGradient(185, 170, 331, 170);
    mg.addColorStop(0, '#38bdf8');
    mg.addColorStop(1, '#10b981');
    ctx.fillStyle = mg;
    traceRoundRectPath(ctx, 185, 171, moraleBarW, 6, 3);
    ctx.fill();
  }
  ctx.restore();

  // Right: Show TROPHIES: X OF 22 in Room 05, CHARITY STARS in Room 04,
  // and PRO BOOST: +15% / READY in Rooms 01-03 (zero crowding, crisp 14px bold sans-serif!)
  const boostActive = Boolean(profile.nextMatchSkillBoost);
  if (currentRoom.id === 'trophy_room') {
    const earnedTrophies = getEarnedTrophyCount(profile);
    drawFittedText(
      ctx,
      cleanClubhouseText(`TROPHIES: ${earnedTrophies} OF ${TOTAL_TROPHIES}`),
      436,
      164.5,
      156,
      `800 14px ${UI_SANS_FONT}`,
      12.5,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'center',
        baseline: 'middle',
      },
    );
  } else if (currentRoom.id === 'charity_snowball_toss') {
    drawFittedText(
      ctx,
      cleanClubhouseText(`CHARITY STARS: ${profile.charityStars}`),
      436,
      164.5,
      156,
      `800 14px ${UI_SANS_FONT}`,
      12.5,
      {
        fillColor: UNIFIED_UI.gold,
        align: 'center',
        baseline: 'middle',
      },
    );
  } else {
    drawFittedText(
      ctx,
      cleanClubhouseText(boostActive ? 'PRO BOOST: +15%' : 'PRO BOOST: READY'),
      436,
      164.5,
      154,
      `800 14px ${UI_SANS_FONT}`,
      13,
      {
        fillColor: boostActive ? '#10b981' : 'rgba(248, 250, 252, 0.72)',
        align: 'center',
        baseline: 'middle',
      },
    );
  }

  // 3. MAIN UNIFIED DEEP ALPINE NAVY ROOM PANEL (x: 20, y: 198, w: 500, h: 672)
  ctx.save();
  if (Math.abs(dragOffsetX) > 0.5) {
    ctx.translate(dragOffsetX, 0);
  }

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

  // Top Room Switcher Row (y: 212..264)
  const canSwitchRoom =
    drill.phase !== 'ACTIVE' &&
    dance.phase !== 'ACTIVE' &&
    charity.phase !== 'ACTIVE';
  const drawRoomArrow = (
    rect: ClubhouseRect,
    dir: -1 | 1,
    pressed: boolean,
  ) => {
    const py = pressed ? 2 : 0;
    ctx.save();
    if (!canSwitchRoom) ctx.globalAlpha = 0.42;
    drawUnifiedCard(ctx, rect.x, rect.y + py, rect.w, rect.h, {
      variant: 'navy',
      radius: 13,
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: pressed ? 1 : 3,
    });
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5 + py;
    ctx.strokeStyle = UNIFIED_UI.gold;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (dir < 0) {
      ctx.moveTo(cx + 5, cy - 8);
      ctx.lineTo(cx - 5, cy);
      ctx.lineTo(cx + 5, cy + 8);
    } else {
      ctx.moveTo(cx - 5, cy - 8);
      ctx.lineTo(cx + 5, cy);
      ctx.lineTo(cx - 5, cy + 8);
    }
    ctx.stroke();
    ctx.restore();
  };

  drawRoomArrow(layout.prevArrow, -1, pressedControl === 'prev');
  drawRoomArrow(layout.nextArrow, 1, pressedControl === 'next');

  // Clean ROOM 01 OF 02 Warm Gold badge
  const roomCounterLabel = cleanClubhouseText(
    `ROOM ${String(safeIdx + 1).padStart(2, '0')} OF ${String(roomCount).padStart(2, '0')}`,
  );
  drawUnifiedPill(ctx, 270, 222, 138, 22, {
    variant: 'gold',
    borderColor: '#0f172a',
    borderWidth: 1.8,
    shadowOffsetY: 1.5,
    label: roomCounterLabel,
    textColor: '#0f172a',
    fontSize: 12.5,
    minFontSize: 11.5,
  });

  // Full unclipped 19px extra-bold Room Title
  drawFittedText(
    ctx,
    cleanClubhouseText(currentRoom.title),
    270,
    247,
    348,
    `800 19.5px ${UI_SANS_FONT}`,
    15,
    {
      fillColor: '#ffffff',
      align: 'center',
      baseline: 'middle',
    },
  );

  // Clickable Room Pagination Dots at y: 266
  for (let i = 0; i < layout.roomDots.length; i++) {
    const dot = layout.roomDots[i];
    const active = i === safeIdx;
    ctx.save();
    ctx.fillStyle = active ? UNIFIED_UI.gold : '#0f172a';
    ctx.strokeStyle = active ? '#0f172a' : 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (active) {
      traceRoundRectPath(ctx, dot.cx - 12, dot.cy - 4.5, 24, 9, 4.5);
    } else {
      ctx.arc(dot.cx, dot.cy, 4.5, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Active Room Body
  if (currentRoom.id === 'skill_cone_drill') {
    renderSkillConeDrillRoom(
      ctx,
      layout,
      drill,
      profile,
      time,
      pressedControl,
    );
  } else if (currentRoom.id === 'media_interview') {
    renderMediaInterviewRoom(
      ctx,
      layout,
      interview,
      profile,
      time,
      pressedControl,
    );
  } else if (currentRoom.id === 'victory_dance_floor') {
    renderVictoryDanceRoom(
      ctx,
      {
        stage: layout.danceStage,
        startBtn: layout.danceStartBtn,
        tapPadBtn: layout.danceTapPadBtn,
        stopBtn: layout.danceStopBtn,
        againBtn: layout.danceAgainBtn,
      },
      dance,
      profile,
      activeTrackInfo,
      beatPhaseInfo,
      time,
      pressedControl,
    );
  } else if (currentRoom.id === 'charity_snowball_toss') {
    renderCharityTossRoom(
      ctx,
      {
        courtyard: layout.charityCourtyard,
        startBtn: layout.charityStartBtn,
        stopBtn: layout.charityStopBtn,
        againBtn: layout.charityAgainBtn,
      },
      charity,
      profile,
      time,
      pressedControl,
    );
  } else {
    renderTrophyRoom(
      ctx,
      {
        prevShelfBtn: layout.trophyPrevShelfBtn,
        nextShelfBtn: layout.trophyNextShelfBtn,
      },
      profile,
      trophyShelfIndex,
      time,
      pressedControl,
    );
  }

  ctx.restore(); // end drag translate

  // 4. BOTTOM EMERALD GREEN `DONE` BUTTON (x: 150, y: 884, w: 240, h: 54)
  const doneBtn = layout.doneButton;
  const donePressY = pressedControl === 'done' ? 2 : 0;
  drawUnifiedPill(
    ctx,
    doneBtn.x + doneBtn.w * 0.5,
    doneBtn.y + doneBtn.h * 0.5 + donePressY,
    doneBtn.w,
    doneBtn.h,
    {
      variant: 'emerald',
      borderColor: '#0f172a',
      borderWidth: 2,
      shadowOffsetY: pressedControl === 'done' ? 1 : 4,
      label: cleanClubhouseText('DONE'),
      textColor: '#ffffff',
      fontSize: 19,
      minFontSize: 16,
    },
  );
}
