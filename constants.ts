import {SpriteConfig} from './utils/helper';

/**
 * Configuration for Stickman Snowball Strikers: Holiday Cup.
 * All gameplay, physics, visual, audio, and asset values are centralized here.
 */
export const CONFIG = {
  // --- TEMPLATE PRESERVED KEYS ---
  playerSprite: {
    value: undefined as SpriteConfig | undefined,
    type: 'sprite',
    label: 'Player Sprite',
    group: 'Visuals',
  },

  // --- GAME ---
  title: {
    value: 'Stickman Snowball Strikers',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  baseCanvasWidth: {
    value: 540,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 960,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },

  // --- SYSTEM ---
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },

  // --- THEME (Alpine Holiday Comic Palette) ---
  backgroundColor: {
    value: '#38bdf8',
    type: 'color',
    label: 'Background Color',
    group: 'THEME',
  },
  primaryColor: {
    value: '#dc2626',
    type: 'color',
    label: 'Primary Color',
    group: 'THEME',
  },
  accentGoldColor: {
    value: '#facc15',
    type: 'color',
    label: 'Accent Gold Color',
    group: 'THEME',
  },
  inkColor: {
    value: '#0f172a',
    type: 'color',
    label: 'Comic Ink Color',
    group: 'THEME',
  },
  pitchLightColor: {
    value: '#15803d',
    type: 'color',
    label: 'Pitch Light Stripe',
    group: 'THEME',
  },
  pitchDarkColor: {
    value: '#166534',
    type: 'color',
    label: 'Pitch Dark Stripe',
    group: 'THEME',
  },
  fontFamily: {
    value: "'Impact', 'Arial Black', 'Franklin Gothic Heavy', system-ui, sans-serif",
    type: 'string',
    label: 'Font Family',
    group: 'THEME',
  },

  // --- AUDIO ---
  defaultMusicVolume: {
    value: 0.25,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.65,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // --- RULES (Win/Loss & Scoring) ---
  startingLives: {
    value: 3,
    type: 'number',
    label: 'Starting Lives (Stars)',
    group: 'Rules',
  },
  targetWinScore: {
    value: 2500,
    type: 'number',
    label: 'Holiday Cup Score Goal',
    group: 'Rules',
  },
  targetWinStreak: {
    value: 10,
    type: 'number',
    label: 'Holiday Cup Streak Goal',
    group: 'Rules',
  },
  baseGoalPoints: {
    value: 150,
    type: 'number',
    label: 'Base Goal Points',
    group: 'Rules',
  },
  topBinBonusPoints: {
    value: 250,
    type: 'number',
    label: 'Top Bin Bonus',
    group: 'Rules',
  },
  bicycleKickBonusPoints: {
    value: 200,
    type: 'number',
    label: 'Bicycle Kick Bonus',
    group: 'Rules',
  },
  knuckleballBonusPoints: {
    value: 150,
    type: 'number',
    label: 'Knuckleball Bonus',
    group: 'Rules',
  },
  bananaCurveBonusPoints: {
    value: 100,
    type: 'number',
    label: 'Banana Curve Bonus',
    group: 'Rules',
  },
  sCurveBonusPoints: {
    value: 150,
    type: 'number',
    label: 'S Curve Bonus',
    group: 'Rules',
  },
  keeperDeflectionBonusPoints: {
    value: 100,
    type: 'number',
    label: 'Keeper Deflection Bonus',
    group: 'Rules',
  },
  volleyEveryNShots: {
    value: 4,
    type: 'number',
    label: 'Volley Every N Shots',
    group: 'Rules',
  },
  wingmanEveryNNonVolleyShots: {
    value: 4,
    type: 'number',
    label: 'Wingman Every N Non Volley Shots',
    group: 'Rules',
  },
  heroAssistBonusPoints: {
    value: 350,
    type: 'number',
    label: 'Hero Assist One Two Bonus',
    group: 'Rules',
  },
  heroAssistBonusGold: {
    value: 25,
    type: 'number',
    label: 'Hero Assist Bonus Gold',
    group: 'Rules',
  },
  teamComboBonusPoints: {
    value: 500,
    type: 'number',
    label: 'Two Pass Team Combo Bonus',
    group: 'Rules',
  },
  teamComboBonusGold: {
    value: 40,
    type: 'number',
    label: 'Two Pass Team Combo Bonus Gold',
    group: 'Rules',
  },
  bankShotBonusPoints: {
    value: 300,
    type: 'number',
    label: 'Candy Cane Bumper Bank Shot Bonus',
    group: 'Rules',
  },
  bankShotBonusGold: {
    value: 30,
    type: 'number',
    label: 'Candy Cane Bumper Bank Shot Gold',
    group: 'Rules',
  },
  portalGoalBonusPoints: {
    value: 400,
    type: 'number',
    label: 'Aurora Warp Portal Goal Bonus',
    group: 'Rules',
  },
  portalGoalBonusGold: {
    value: 40,
    type: 'number',
    label: 'Aurora Warp Portal Goal Gold',
    group: 'Rules',
  },
  steamNovaBonusPoints: {
    value: 350,
    type: 'number',
    label: 'Steam Nova 3X Combo Bonus Points',
    group: 'Rules',
  },
  steamNovaBonusGold: {
    value: 30,
    type: 'number',
    label: 'Steam Nova 3X Combo Bonus Gold',
    group: 'Rules',
  },
  wingmanVolleyPassRangePx: {
    value: 78,
    type: 'number',
    label: 'Wingman One Touch Volley Range (px)',
    group: 'CONTROLS',
  },
  wingmanVolleySynergyGain: {
    value: 34,
    type: 'number',
    label: 'Wingman Volley Synergy Gain (%)',
    group: 'Rules',
  },
  spiritGustSynergyGain: {
    value: 25,
    type: 'number',
    label: 'Spirit Gust Synergy Gain (%)',
    group: 'Rules',
  },
  spiritGustBonusGold: {
    value: 25,
    type: 'number',
    label: 'Spirit Gust Bonus Gold',
    group: 'Rules',
  },
  twinFireballBonusPoints: {
    value: 600,
    type: 'number',
    label: 'Twin Fireball Synergy Bonus Points',
    group: 'Rules',
  },
  twinFireballBonusGold: {
    value: 50,
    type: 'number',
    label: 'Twin Fireball Synergy Bonus Gold',
    group: 'Rules',
  },
  wingmanLateralSlideSpeedPx: {
    value: 265,
    type: 'number',
    label: 'Wingman Lateral Slide Speed (px/s)',
    group: 'CONTROLS',
  },
  solarPowerThresholdPct: {
    value: 85,
    type: 'number',
    label: 'Solar Melt Shot Power Threshold (%)',
    group: 'Physics',
  },
  iceBoostSpeedMultiplier: {
    value: 1.22,
    type: 'number',
    label: 'Ice Boost Tile Forward Speed Multiplier',
    group: 'Physics',
  },
  trenchGlideSpeedMultiplier: {
    value: 1.12,
    type: 'number',
    label: 'Snow Trench Aligned Glide Multiplier',
    group: 'Physics',
  },
  snowmanFreezeSeconds: {
    value: 2.5,
    type: 'number',
    label: 'Frost Freeze Snowman Duration (s)',
    group: 'Physics',
  },
  keeperMistBlindSeconds: {
    value: 1.8,
    type: 'number',
    label: 'Steam Nova Keeper Mist Duration (s)',
    group: 'Physics',
  },
  cornerTargetRespawnGoals: {
    value: 4,
    type: 'number',
    label: 'Corner Ornament Respawn Every N Goals',
    group: 'Rules',
  },
  fireballStreakRequired: {
    value: 3,
    type: 'number',
    label: 'Fireball Fever Streak Required',
    group: 'Rules',
  },
  fireballRewardMultiplier: {
    value: 2,
    type: 'number',
    label: 'Fireball Fever Score & Gold Multiplier',
    group: 'Rules',
  },
  goldRegularGoal: {
    value: 15,
    type: 'number',
    label: 'Regular Goal Gold',
    group: 'Rules',
  },
  goldTrickShotGoal: {
    value: 40,
    type: 'number',
    label: 'Trick Shot and Top Bin Gold',
    group: 'Rules',
  },
  goldChampionshipBonus: {
    value: 400,
    type: 'number',
    label: 'Holiday Cup Final Bonus Gold',
    group: 'Rules',
  },
  endlessStreakMilestoneStep: {
    value: 3,
    type: 'number',
    label: 'Endless Streak Milestone Step',
    group: 'Rules',
  },
  endlessStreakMilestoneGold: {
    value: 15,
    type: 'number',
    label: 'Endless Streak Milestone Gold',
    group: 'Rules',
  },
  dailyChallengeFirstClearGold: {
    value: 250,
    type: 'number',
    label: 'Daily Challenge First Clear Gold',
    group: 'Rules',
  },
  ringBonusMultiplier: {
    value: 2,
    type: 'number',
    label: '2X Multiplier Ring Reward Factor',
    group: 'Rules',
  },
  threeStarCrateGold: {
    value: 100,
    type: 'number',
    label: '3 Star Stage Bonus Crate Gold',
    group: 'Rules',
  },
  rewindCostGold: {
    value: 25,
    type: 'number',
    label: 'Holiday Rewind Paid Cost (Gold)',
    group: 'Rules',
  },
  rewindWindowSeconds: {
    value: 2.2,
    type: 'number',
    label: 'Holiday Rewind Prompt Duration (s)',
    group: 'Rules',
  },
  rewindAnimSeconds: {
    value: 0.35,
    type: 'number',
    label: 'Holiday Rewind Shimmer Duration (s)',
    group: 'Rules',
  },
  multiplierRingRadiusMeters: {
    value: 0.52,
    type: 'number',
    label: '2X Multiplier Ring Radius (m)',
    group: 'Physics',
  },
  northWindBonusMultiplier: {
    value: 1.25,
    type: 'number',
    label: 'North Wind Score & Gold Multiplier',
    group: 'Rules',
  },
  northWindMinKmh: {
    value: 10,
    type: 'number',
    label: 'North Wind Min Speed (km/h)',
    group: 'Physics',
  },
  northWindMaxKmh: {
    value: 24,
    type: 'number',
    label: 'North Wind Max Speed (km/h)',
    group: 'Physics',
  },
  northWindMaxDriftMeters: {
    value: 1.45,
    type: 'number',
    label: 'North Wind Max Flight Drift (m)',
    group: 'Physics',
  },

  // --- PHYSICS (2.5D Ball & Curve Kinematics) ---
  gravity: {
    value: 11.4,
    type: 'number',
    label: 'Gravity (m/s^2)',
    group: 'Physics',
  },
  airDrag: {
    value: 0.14,
    type: 'number',
    label: 'Air Drag',
    group: 'Physics',
  },
  magnusStrength: {
    value: 1.0,
    type: 'number',
    label: 'Curve Spin Multiplier',
    group: 'Physics',
  },
  aftertouchStrength: {
    value: 6.2,
    type: 'number',
    label: 'Mid Air Aftertouch Force',
    group: 'Physics',
  },
  shotPowerScale: {
    value: 1.0,
    type: 'number',
    label: 'Shot Power Scale',
    group: 'Physics',
  },
  slowMoScale: {
    value: 0.45,
    type: 'number',
    label: 'Slow Mo Time Scale',
    group: 'Physics',
  },
  enableSlowMoHighlight: {
    value: true,
    type: 'boolean',
    label: 'Slow Mo Top Bin Camera',
    group: 'Physics',
  },
  goalDistanceZ: {
    value: 18.0,
    type: 'number',
    label: 'Goal Distance (m)',
    group: 'Physics',
  },
  goalHalfWidth: {
    value: 3.66,
    type: 'number',
    label: 'Goal Half Width (m)',
    group: 'Physics',
  },
  goalHeight: {
    value: 2.52,
    type: 'number',
    label: 'Goal Crossbar Height (m)',
    group: 'Physics',
  },
  ballRadiusMeters: {
    value: 0.24,
    type: 'number',
    label: 'Ball Radius (m)',
    group: 'Physics',
  },
  keeperHitboxHalfWidth: {
    value: 0.88,
    type: 'number',
    label: 'Keeper Half Width (m)',
    group: 'Physics',
  },
  keeperHitboxHeight: {
    value: 1.84,
    type: 'number',
    label: 'Keeper Height (m)',
    group: 'Physics',
  },
  snowmanHalfWidth: {
    value: 0.42,
    type: 'number',
    label: 'Sliding Snowman Half Width (m)',
    group: 'Physics',
  },
  snowmanHeight: {
    value: 1.66,
    type: 'number',
    label: 'Sliding Snowman Height (m)',
    group: 'Physics',
  },
  snowmanPatrolRange: {
    value: 2.55,
    type: 'number',
    label: 'Sliding Snowman Patrol Half Range (m)',
    group: 'Physics',
  },
  wallSlotSpacing: {
    value: 0.72,
    type: 'number',
    label: 'Candy Cane Wall Defender Spacing (m)',
    group: 'Physics',
  },
  wallShieldHalfWidth: {
    value: 0.35,
    type: 'number',
    label: 'Candy Cane Shield Half Width (m)',
    group: 'Physics',
  },
  wallShieldHeight: {
    value: 1.52,
    type: 'number',
    label: 'Candy Cane Shield Height (m)',
    group: 'Physics',
  },
  wallTotalHeight: {
    value: 1.74,
    type: 'number',
    label: 'Candy Cane Wall Total Height (m)',
    group: 'Physics',
  },
  droneHalfWidth: {
    value: 0.42,
    type: 'number',
    label: 'Gift Box Drone Half Width (m)',
    group: 'Physics',
  },
  droneHalfHeight: {
    value: 0.34,
    type: 'number',
    label: 'Gift Box Drone Half Height (m)',
    group: 'Physics',
  },
  dronePatrolRange: {
    value: 2.45,
    type: 'number',
    label: 'Gift Box Drone Patrol Half Range (m)',
    group: 'Physics',
  },
  giantSnowballRadius: {
    value: 0.46,
    type: 'number',
    label: 'Rolling Giant Snowball Radius (m)',
    group: 'Physics',
  },
  giantSnowballZ: {
    value: 6.7,
    type: 'number',
    label: 'Rolling Giant Snowball Depth (m)',
    group: 'Physics',
  },
  giantSnowballSpeed: {
    value: 2.65,
    type: 'number',
    label: 'Rolling Giant Snowball Speed (m/s)',
    group: 'Physics',
  },
  giantSnowballInterval: {
    value: 1.35,
    type: 'number',
    label: 'Rolling Giant Snowball Interval (s)',
    group: 'Physics',
  },
  keeperBluffChance: {
    value: 0.35,
    type: 'number',
    label: 'Keeper Fake Dive Bluff Chance',
    group: 'Physics',
  },
  hitstopSeconds: {
    value: 0.045,
    type: 'number',
    label: 'Impact Hitstop Duration (s)',
    group: 'Physics',
  },
  topBinRadius: {
    value: 0.78,
    type: 'number',
    label: 'Top Bin Target Radius (m)',
    group: 'Physics',
  },
  minShotSpeedKmh: {
    value: 80,
    type: 'number',
    label: 'Min Shot Speed (km/h)',
    group: 'Physics',
  },
  maxShotSpeedKmh: {
    value: 155,
    type: 'number',
    label: 'Max Shot Speed (km/h)',
    group: 'Physics',
  },
  midAirNudgeStrength: {
    value: 2.35,
    type: 'number',
    label: 'Mid Air Spline Nudge (m)',
    group: 'Physics',
  },
  knucklePowerThreshold: {
    value: 0.714,
    type: 'number',
    label: 'Knuckleball Power Threshold',
    group: 'Physics',
  },
  knucklePowerMinPct: {
    value: 90,
    type: 'number',
    label: 'Knuckleball Min Shot Power (%)',
    group: 'Physics',
  },
  shotPowerMinPct: {
    value: 65,
    type: 'number',
    label: 'Shot Power Min (%)',
    group: 'Physics',
  },
  shotPowerMaxDragPct: {
    value: 95,
    type: 'number',
    label: 'Shot Power Max Drag Speed (%)',
    group: 'Physics',
  },
  shotPowerMaxPct: {
    value: 100,
    type: 'number',
    label: 'Shot Power Max (%)',
    group: 'Physics',
  },
  shotPowerHoldChargeSeconds: {
    value: 0.45,
    type: 'number',
    label: 'Shot Power Hold Charge Duration (s)',
    group: 'Physics',
  },
  volleyBulletTimeScale: {
    value: 0.15,
    type: 'number',
    label: 'Volley Bullet Time Scale',
    group: 'Physics',
  },
  knuckleMaxCurveRatio: {
    value: 0.16,
    type: 'number',
    label: 'Knuckleball Max Curve Ratio',
    group: 'Physics',
  },

  // --- CONTROLS (Touch & Keyboard Tuning) ---
  minSwipeLengthPx: {
    value: 32,
    type: 'number',
    label: 'Min Swipe Length (px)',
    group: 'CONTROLS',
  },
  maxSwipeLengthPx: {
    value: 260,
    type: 'number',
    label: 'Max Power Swipe Length (px)',
    group: 'CONTROLS',
  },
  keyboardAftertouchRate: {
    value: 1.0,
    type: 'number',
    label: 'Keyboard Curve Authority',
    group: 'CONTROLS',
  },
  touchSwipeForgiveness: {
    value: 1.18,
    type: 'number',
    label: 'Touch Swipe Aim Forgiveness',
    group: 'CONTROLS',
  },
  wingmanTargetRingRadiusPx: {
    value: 40,
    type: 'number',
    label: 'Wingman Pass Target Ring Radius (px)',
    group: 'CONTROLS',
  },

  // --- ASSETS (Derived strictly from read_assets_metadata) ---
  assetBackdropAspectRatio: {
    value: 1376 / 768,
    type: 'number',
    label: 'Alpine Backdrop Aspect Ratio',
    group: 'ASSETS',
  },
  assetBackdropWidth: {
    value: 1376,
    type: 'number',
    label: 'Alpine Backdrop Width',
    group: 'ASSETS',
  },
  assetBackdropHeight: {
    value: 768,
    type: 'number',
    label: 'Alpine Backdrop Height',
    group: 'ASSETS',
  },
  assetStarLifeAspectRatio: {
    value: 655 / 634,
    type: 'number',
    label: 'Holiday Star Aspect Ratio',
    group: 'ASSETS',
  },
  assetStarLifeWidth: {
    value: 655,
    type: 'number',
    label: 'Holiday Star Width',
    group: 'ASSETS',
  },
  assetStarLifeHeight: {
    value: 634,
    type: 'number',
    label: 'Holiday Star Height',
    group: 'ASSETS',
  },
  assetSnowballAspectRatio: {
    value: 740 / 723,
    type: 'number',
    label: 'Snowball Aspect Ratio',
    group: 'ASSETS',
  },
  assetSnowballWidth: {
    value: 740,
    type: 'number',
    label: 'Snowball Width',
    group: 'ASSETS',
  },
  assetSnowballHeight: {
    value: 723,
    type: 'number',
    label: 'Snowball Height',
    group: 'ASSETS',
  },
  assetKeeperAspectRatio: {
    value: 726 / 721,
    type: 'number',
    label: 'Practice Keeper Aspect Ratio',
    group: 'ASSETS',
  },
  assetKeeperWidth: {
    value: 726,
    type: 'number',
    label: 'Practice Keeper Width',
    group: 'ASSETS',
  },
  assetKeeperHeight: {
    value: 721,
    type: 'number',
    label: 'Practice Keeper Height',
    group: 'ASSETS',
  },
  assetTopBinAspectRatio: {
    value: 787 / 817,
    type: 'number',
    label: 'Top Bin Target Aspect Ratio',
    group: 'ASSETS',
  },
  assetTopBinWidth: {
    value: 787,
    type: 'number',
    label: 'Top Bin Target Width',
    group: 'ASSETS',
  },
  assetTopBinHeight: {
    value: 817,
    type: 'number',
    label: 'Top Bin Target Height',
    group: 'ASSETS',
  },
  assetStrikerFrameWidth: {
    value: 512,
    type: 'number',
    label: 'Striker Frame Width',
    group: 'ASSETS',
  },
  assetStrikerFrameHeight: {
    value: 512,
    type: 'number',
    label: 'Striker Frame Height',
    group: 'ASSETS',
  },
  assetStrikerAspectRatio: {
    value: 1.0,
    type: 'number',
    label: 'Striker Frame Aspect Ratio',
    group: 'ASSETS',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

/**
 * Type helper for reading values in game code.
 */
export type ConfigKey = keyof typeof CONFIG;

/**
 * Gets a configuration value by key.
 */
export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

export const THEME = {
  skyTop: '#38bdf8',
  skyBottom: '#bae6fd',
  ink: '#0f172a',
  inkStroke: '#090d16',
  navy: '#0f172a',
  navySurface: 'rgba(15, 23, 42, 0.96)',
  navyBorder: '#1e293b',
  crimson: '#ef4444',
  crimsonDark: '#b91c1c',
  gold: '#fbbf24',
  goldAmber: '#f59e0b',
  emeraldAction: '#10b981',
  emeraldLight: '#15803d',
  emeraldDark: '#166534',
  snowWhite: '#f8fafc',
  iceCyan: '#38bdf8',
  uiFont:
    "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
  bannerFont:
    "Impact, 'Arial Black', system-ui, sans-serif",
  condensedFont:
    "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
  displayFont:
    "Impact, 'Arial Black', system-ui, sans-serif",
  outlineWidth: 2.5,
  borderRadius: '14px',
} as const;

export type CupStageAtmosphere =
  | 'SUNNY_ALPINE'
  | 'CRISP_WINTER'
  | 'ALPINE_QUARTERFINAL'
  | 'TWILIGHT_AURORA'
  | 'FINAL_ARENA';

export type BossKeeperArchetype =
  | 'ALPINE_BALANCED'
  | 'POLAR_SWEEPER'
  | 'NUTCRACKER_WALL_COMMANDER'
  | 'CYBER_LASER_TRACKER'
  | 'GOLDEN_REFLEX_BOSS';

export interface CupStageConfig {
  stage: number;
  name: string;
  shortName: string;
  goalsRequired: number;
  atmosphere: CupStageAtmosphere;
  bossId: BossKeeperArchetype;
  bossGoalieSkinId: string;
  bossName: string;
  bossArchetype: string;
  bossBadgeText: string;
  bossTip: string;
}

export const CUP_STAGES: readonly CupStageConfig[] = [
  {
    stage: 1,
    name: 'GROUP STAGE',
    shortName: 'GROUP',
    goalsRequired: 3,
    atmosphere: 'SUNNY_ALPINE',
    bossId: 'ALPINE_BALANCED',
    bossGoalieSkinId: 'alpine_keeper',
    bossName: 'ALPINE KEEPER',
    bossArchetype: 'BALANCED',
    bossBadgeText: 'VS. ALPINE KEEPER • BALANCED',
    bossTip: 'Classic rhythm & textbook dives',
  },
  {
    stage: 2,
    name: 'ROUND OF 16',
    shortName: 'R16',
    goalsRequired: 4,
    atmosphere: 'CRISP_WINTER',
    bossId: 'POLAR_SWEEPER',
    bossGoalieSkinId: 'polar_explorer',
    bossName: 'POLAR EXPLORER',
    bossArchetype: 'AGGRESSIVE SWEEPER',
    bossBadgeText: 'VS. POLAR EXPLORER • AGGRESSIVE SWEEPER',
    bossTip: 'Rushes off line if you linger. Curve or chip!',
  },
  {
    stage: 3,
    name: 'QUARTERFINAL',
    shortName: 'QF',
    goalsRequired: 4,
    atmosphere: 'ALPINE_QUARTERFINAL',
    bossId: 'NUTCRACKER_WALL_COMMANDER',
    bossGoalieSkinId: 'nutcracker_guard',
    bossName: 'NUTCRACKER GUARD',
    bossArchetype: 'WALL COMMANDER',
    bossBadgeText: 'VS. NUTCRACKER GUARD • WALL COMMANDER',
    bossTip: 'Shifts Candy Cane Wall in sync. Bend an S curve!',
  },
  {
    stage: 4,
    name: 'SEMIFINAL',
    shortName: 'SF',
    goalsRequired: 5,
    atmosphere: 'TWILIGHT_AURORA',
    bossId: 'CYBER_LASER_TRACKER',
    bossGoalieSkinId: 'cyber_snow_robot',
    bossName: 'CYBER SNOW ROBOT',
    bossArchetype: 'LASER READ TRACKER',
    bossBadgeText: 'VS. CYBER SNOW ROBOT • LASER READ TRACKER',
    bossTip: 'Reads straight shots fast. Curve, volley, or pass!',
  },
  {
    stage: 5,
    name: '2027 HOLIDAY CUP FINAL',
    shortName: 'FINAL',
    goalsRequired: 5,
    atmosphere: 'FINAL_ARENA',
    bossId: 'GOLDEN_REFLEX_BOSS',
    bossGoalieSkinId: 'golden_champion_2027',
    bossName: '2027 GOLDEN CHAMPION',
    bossArchetype: 'ACROBATIC REFLEX BOSS',
    bossBadgeText: 'VS. 2027 GOLDEN CHAMPION • ACROBATIC REFLEX BOSS',
    bossTip: 'Extended reach below 85% power. Blast 85%+ or Fireball!',
  },
] as const;

export const TOTAL_CUP_STAGES = CUP_STAGES.length;

export const PRESETS = {};
