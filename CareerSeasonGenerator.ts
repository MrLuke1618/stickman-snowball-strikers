// ============================================================================
// SESSION 4A: 20-SEASON / 400-EPISODE DETERMINISTIC CAREER GENERATOR
// 4 Fantasy Holiday Realms × 5 Seasons × 20 Episodes = 400 Levels (1,200 Stars)
// ============================================================================
// Pure deterministic seeded PRNG (`seed = season * 100 + episode`) so every
// episode S01E01..S20E20 produces a repeatable, well-balanced tactical pitch
// cycling across all 10 Session 2 2.5D Architectural Stadium Sceneries.
// ============================================================================

import {BossKeeperArchetype} from './constants';
import {
  CareerEpisodeStoryMeta,
  getRealmOneEpisodeStoryMeta,
  REALM_ONE_SEASONS,
  sanitizeStoryText,
} from './RealmOneStoryData';
import {
  getRealmTwoEpisodeStoryMeta,
  REALM_TWO_SEASONS,
} from './RealmTwoStoryData';
import {
  getRealmThreeEpisodeStoryMeta,
  REALM_THREE_SEASONS,
} from './RealmThreeStoryData';
import {
  getRealmFourEpisodeStoryMeta,
  REALM_FOUR_SEASONS,
} from './RealmFourStoryData';
import {
  getCareerEpisodeBaseGold,
  getCareerFirstClearChestGold,
} from './src/game/EconomySystem';

export {type CareerEpisodeStoryMeta, sanitizeStoryText};

export const TOTAL_CAREER_SEASONS = 20;
export const EPISODES_PER_SEASON = 20;
export const TOTAL_CAREER_EPISODES =
  TOTAL_CAREER_SEASONS * EPISODES_PER_SEASON; // 400
export const MAX_CAREER_STARS = TOTAL_CAREER_EPISODES * 3; // 1,200

export type CareerRealmIndex = 1 | 2 | 3 | 4;

export type CareerBossArchetype =
  | 'balanced'
  | 'sweeper'
  | 'wall_commander'
  | 'laser_tracker'
  | 'reflex_boss';

export type CareerLaneId = 'LEFT' | 'CENTER' | 'RIGHT';

export type CareerTacticalObjectiveType =
  | 'TOP_BIN'
  | 'CURVE_GOAL'
  | 'WINGMAN_ASSIST'
  | 'ORNAMENT_SHATTER'
  | 'POWER_STRIKE_85'
  | 'RING_2X'
  | 'BICYCLE_VOLLEY';

export interface CareerTacticalObjectiveSpec {
  type: CareerTacticalObjectiveType;
  label: string;
  hudShort: string;
}

export interface CareerEpisodeHazardProfile {
  slidingSnowmenCount: 0 | 1 | 2;
  snowmanSpeed: number;
  wallCount: 0 | 2 | 3;
  droneCount: 0 | 1 | 2;
  droneSpeed: number;
  giantSnowball: boolean;
  giantSnowballSpeed: number;
}

export interface CareerRealmMeta {
  realmIndex: CareerRealmIndex;
  roman: 'I' | 'II' | 'III' | 'IV';
  realmName: string;
  shortBadge: string;
  accentColor: string;
  seasonStart: number;
  seasonEnd: number;
  stadiumPool: readonly string[];
  rivalPool: readonly string[];
}

export interface CareerEpisodeConfig {
  id: string; // "S01E01" .. "S20E20"
  season: number; // 1..20
  episode: number; // 1..20
  globalIndex: number; // 1..400
  realmIndex: CareerRealmIndex;
  realmName: string;
  realmBadge: string;
  realmAccent: string;
  episodeTitle: string;
  stadiumId: string;
  stadiumDisplayName: string;
  goalieSkinId: string;
  rivalDisplayName: string;
  bossArchetype: CareerBossArchetype;
  engineBossId: BossKeeperArchetype;
  bossLabel: string;
  goalsRequired: number;
  hazards: CareerEpisodeHazardProfile;
  forceWind: boolean;
  windStrength: number; // km/h when forceWind is true
  windDirection: -1 | 1;
  preferredLanes: readonly CareerLaneId[];
  wingmanEnabled: boolean;
  wingmanFrequency: number; // every N non-volley shots
  movingRingEnabled: boolean;
  difficultyTier: number; // 0.4 .. 9.6
  isMidBoss: boolean;
  isSeasonFinale: boolean;
  clearGoldReward: number;
  firstClearChestGold: number;
  tacticalObjective: CareerTacticalObjectiveSpec;
  starObjectives: readonly [string, string, string];
  storyMeta: CareerEpisodeStoryMeta | null;
}

// ============================================================================
// CANONICAL DISPLAY NAMES (10 Session 2 Architectural Stadiums & 10 Keepers)
// ============================================================================

const STADIUM_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  alpine_morning: 'ALPINE MORNING',
  frosty_crisp_dawn: 'FROSTY CRISP DAWN',
  cozy_sunset_peaks: 'COZY SUNSET PEAKS',
  twilight_northern_aurora: 'TWILIGHT NORTHERN AURORA',
  starlit_midnight_snow: 'STARLIT MIDNIGHT SNOW',
  candy_cane_wonderland: 'CANDY CANE WONDERLAND',
  glacier_ice_cavern: 'GLACIER ICE CAVERN',
  gold_floodlight_night_2027: '2027 GOLD FLOODLIGHT NIGHT',
  cyber_winter_neon_arena: 'CYBER WINTER NEON ARENA',
  grand_championship_gala: 'GRAND CHAMPIONSHIP GALA',
  snowman_village_square: 'STARLIGHT FJORD HARBOR',
  toymaker_clockwork_factory: 'TOYMAKER CLOCKWORK PLAZA',
  frozen_harbor_lighthouse: 'CRYSTAL PALACE GARDENS',
  starlight_observatory_peak: 'AURORA SUMMIT OBSERVATORY',
  eternal_2027_citadel: 'ETERNAL 2027 CITADEL',
};

const GOALIE_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  alpine_keeper: 'ALPINE KEEPER',
  santa_claus_keeper: 'SANTA CLAUS KEEPER',
  gingerbread_goalie: 'GINGERBREAD GOALIE',
  frost_yeti_keeper: 'FROST YETI KEEPER',
  polar_explorer: 'POLAR EXPLORER',
  nutcracker_guard: 'NUTCRACKER GUARD',
  midnight_ninja_keeper: 'MIDNIGHT NINJA',
  cyber_snow_robot: 'CYBER SNOW ROBOT',
  royal_aurora_mage: 'ROYAL AURORA MAGE',
  golden_champion_2027: '2027 GOLDEN CHAMPION',
  alpine_ski_patrol: 'ALPINE SKI PATROL',
  toymaker_apprentice: 'TOYMAKER APPRENTICE',
  crystal_fjord_warden: 'CRYSTAL FJORD WARDEN',
  shadow_blizzard_keeper: 'SHADOW BLIZZARD KEEPER',
  clockwork_timekeeper: 'CLOCKWORK TIMEKEEPER',
};

const BOSS_ARCHETYPE_TO_ENGINE: Readonly<
  Record<CareerBossArchetype, BossKeeperArchetype>
> = {
  balanced: 'ALPINE_BALANCED',
  sweeper: 'POLAR_SWEEPER',
  wall_commander: 'NUTCRACKER_WALL_COMMANDER',
  laser_tracker: 'CYBER_LASER_TRACKER',
  reflex_boss: 'GOLDEN_REFLEX_BOSS',
};

const BOSS_ARCHETYPE_LABEL: Readonly<Record<CareerBossArchetype, string>> = {
  balanced: 'BALANCED',
  sweeper: 'AGGRESSIVE SWEEPER',
  wall_commander: 'WALL COMMANDER',
  laser_tracker: 'LASER READ TRACKER',
  reflex_boss: 'ACROBATIC REFLEX BOSS',
};

export const CAREER_REALMS: readonly CareerRealmMeta[] = [
  {
    realmIndex: 1,
    roman: 'I',
    realmName: 'ALPINE SNOW TOWN',
    shortBadge: 'REALM I • ALPINE SNOW TOWN',
    accentColor: '#38bdf8',
    seasonStart: 1,
    seasonEnd: 5,
    stadiumPool: [
      'alpine_morning',
      'frosty_crisp_dawn',
      'cozy_sunset_peaks',
      'starlit_midnight_snow',
    ],
    rivalPool: ['alpine_keeper', 'polar_explorer', 'santa_claus_keeper'],
  },
  {
    realmIndex: 2,
    roman: 'II',
    realmName: 'GINGERBREAD AND TOYMAKER KINGDOM',
    shortBadge: 'REALM II • GINGERBREAD KINGDOM',
    accentColor: '#f59e0b',
    seasonStart: 6,
    seasonEnd: 10,
    stadiumPool: [
      'candy_cane_wonderland',
      'starlit_midnight_snow',
      'cozy_sunset_peaks',
      'frosty_crisp_dawn',
    ],
    rivalPool: ['nutcracker_guard', 'gingerbread_goalie', 'polar_explorer'],
  },
  {
    realmIndex: 3,
    roman: 'III',
    realmName: 'AURORA GLACIER AND CRYSTAL FJORD',
    shortBadge: 'REALM III • AURORA GLACIER',
    accentColor: '#10b981',
    seasonStart: 11,
    seasonEnd: 15,
    stadiumPool: [
      'twilight_northern_aurora',
      'glacier_ice_cavern',
      'cyber_winter_neon_arena',
      'starlit_midnight_snow',
    ],
    rivalPool: ['frost_yeti_keeper', 'royal_aurora_mage', 'cyber_snow_robot'],
  },
  {
    realmIndex: 4,
    roman: 'IV',
    realmName: '2027 TIMEKEEPER CITADEL',
    shortBadge: 'REALM IV • TIMEKEEPER CITADEL',
    accentColor: '#fbbf24',
    seasonStart: 16,
    seasonEnd: 20,
    stadiumPool: [
      'gold_floodlight_night_2027',
      'cyber_winter_neon_arena',
      'grand_championship_gala',
      'eternal_2027_citadel',
    ],
    rivalPool: [
      'cyber_snow_robot',
      'golden_champion_2027',
      'midnight_ninja_keeper',
    ],
  },
] as const;

const REALM_EPISODE_TITLES: Readonly<Record<CareerRealmIndex, readonly string[]>> =
  {
    1: [
      'FROZEN POND TRIAL',
      'SNOW STREET OPENER',
      'PINE VALLEY CURLER',
      'TIMBER LODGE DERBY',
      'CHALET FREE KICK',
      'VILLAGE MARKET CUP',
      'SKI LIFT SHOWDOWN',
      'FROSTLINE DUEL',
      'LANTERN SQUARE CLASH',
      'ALPINE MID SEASON BOSS',
      'SNOWMAN WALL TEST',
      'RIDGEWAY BEND',
      'SUNSET GONDOLA CUP',
      'COBBLESTONE CIRCUIT',
      'BELLTOWER SHOOTOUT',
      'WINTER PROMOTION LEG 1',
      'MOUNTAIN PASS GAUNTLET',
      'STARLIT SEMIFINAL',
      'SUMMIT PLAYOFF',
      'MOUNTAIN PROMOTION FINAL',
    ],
    2: [
      'COAL DUST RELEGATION',
      'PEPPERMINT LANE',
      'ICING ARCH CHALLENGE',
      'GINGERBREAD DERBY',
      'TOYMAKER WORKSHOP',
      'GUMDROP FREE KICK',
      'CANDY CANE GAUNTLET',
      'DRONE DELIVERY RAID',
      'CLOCKWORK MARCH',
      'NUTCRACKER SABOTEUR',
      'SUGARPLUM SHOWDOWN',
      'TIN SOLDIER WALL',
      'CARAMEL EXPRESS',
      'FROSTED CHIMNEY CUP',
      'WIND UP REBOUND',
      'GIFT DRONE AMBUSH',
      'ROYAL BAKERY CUP',
      'CLOCKWORK SEMIFINAL',
      'TOYBOX PLAYOFF',
      'TOYMAKER KINGDOM FINAL',
    ],
    3: [
      'WINGMAN ICE RESCUE',
      'NORTH WIND FJORD',
      'CRYSTAL CAVERN TRIAL',
      'AURORA RIBBON BEND',
      'GLACIER DRIFT DUEL',
      'FROZEN WATERFALL CUP',
      'SNOWBALL AVALANCHE',
      'POLAR CROSSWIND TEST',
      'NORTHERN LIGHTS DERBY',
      'AURORA MAGE CLASH',
      'ICE PILLAR SLALOM',
      'FJORD PASS COMBO',
      'GALE FORCE FREE KICK',
      'STARLIGHT GLACIER',
      'YETI FORTRESS SIEGE',
      'BLIZZARD CORRIDOR',
      'CRYSTAL SPIRE CUP',
      'AURORA SEMIFINAL',
      'ARCTIC PLAYOFF',
      'CRYSTAL FJORD FINAL',
    ],
    4: [
      'COUNTDOWN CRISIS',
      'CHRONO FLOODLIGHTS',
      'NEON DOME OPENER',
      'TIMEKEEPER GAUNTLET',
      'LASER SCAN CHALLENGE',
      'MIDNIGHT VELOCITY',
      'CYBER SNOW PROTOCOL',
      'GOLDEN RING TRIAL',
      'CITADEL SKYLINE CUP',
      'TIMEKEEPER WARDEN',
      'HOLOGRAM FREE KICK',
      '2027 HYPER CURVE',
      'CLOCKWORK PARADOX',
      'NEON SNOWSTORM',
      'GRAND COLONNADE CLASH',
      'CHRONOMETER SIEGE',
      'CHAMPIONSHIP CRUCIBLE',
      'CITADEL SEMIFINAL',
      'MIDNIGHT PLAYOFF',
      '2027 CITADEL CHAMPIONSHIP',
    ],
  };

// ============================================================================
// PURE DETERMINISTIC SEEDED PRNG (Mulberry32)
// ============================================================================

function createSeededRng(seed: number): () => number {
  let state = (seed | 0) ^ 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// INDEXING & FORMATTING HELPERS
// ============================================================================

export function clampSeason(season: number): number {
  if (!Number.isFinite(season)) return 1;
  return Math.max(1, Math.min(TOTAL_CAREER_SEASONS, Math.floor(season)));
}

export function clampEpisode(episode: number): number {
  if (!Number.isFinite(episode)) return 1;
  return Math.max(1, Math.min(EPISODES_PER_SEASON, Math.floor(episode)));
}

export function clampGlobalIndex(globalIndex: number): number {
  if (!Number.isFinite(globalIndex)) return 1;
  return Math.max(1, Math.min(TOTAL_CAREER_EPISODES, Math.floor(globalIndex)));
}

export function seasonEpisodeToGlobalIndex(
  season: number,
  episode: number,
): number {
  const s = clampSeason(season);
  const e = clampEpisode(episode);
  return (s - 1) * EPISODES_PER_SEASON + e;
}

export function globalIndexToSeasonEpisode(globalIndex: number): {
  season: number;
  episode: number;
} {
  const g = clampGlobalIndex(globalIndex);
  const season = Math.floor((g - 1) / EPISODES_PER_SEASON) + 1;
  const episode = ((g - 1) % EPISODES_PER_SEASON) + 1;
  return {season, episode};
}

export function formatCareerEpisodeId(season: number, episode: number): string {
  const s = clampSeason(season);
  const e = clampEpisode(episode);
  return `S${String(s).padStart(2, '0')}E${String(e).padStart(2, '0')}`;
}

export function getRealmMetaForSeason(season: number): CareerRealmMeta {
  const s = clampSeason(season);
  if (s <= 5) return CAREER_REALMS[0];
  if (s <= 10) return CAREER_REALMS[1];
  if (s <= 15) return CAREER_REALMS[2];
  return CAREER_REALMS[3];
}

export function getSeasonPlotTitle(season: number): string | null {
  const s = clampSeason(season);
  const arc =
    REALM_ONE_SEASONS[s] ??
    REALM_TWO_SEASONS[s] ??
    REALM_THREE_SEASONS[s] ??
    REALM_FOUR_SEASONS[s];
  return arc ? sanitizeStoryText(arc.plotTitle) : null;
}

export function getSeasonProgressStars(
  careerStars: Readonly<Record<string, number>>,
  season: number,
): number {
  const s = clampSeason(season);
  let total = 0;
  for (let ep = 1; ep <= EPISODES_PER_SEASON; ep++) {
    const val = careerStars[formatCareerEpisodeId(s, ep)] ?? 0;
    if (val > 0) total += Math.min(3, Math.floor(val));
  }
  return total;
}

// ============================================================================
// DETERMINISTIC 400-EPISODE GENERATOR (`seed = season * 100 + episode`)
// ============================================================================

const EPISODE_CACHE = new Map<number, CareerEpisodeConfig>();

function pickTacticalObjective(
  realmIndex: CareerRealmIndex,
  season: number,
  episode: number,
  rng: () => number,
  wingmanEnabled: boolean,
  movingRingEnabled: boolean,
): CareerTacticalObjectiveSpec {
  const isFinale = episode === 20;
  const isMidBoss = episode === 10;

  if (realmIndex === 1) {
    if (isFinale) {
      return {
        type: 'TOP_BIN',
        label: 'Score a Top Bin Goal',
        hudShort: '★ TOP BIN GOAL',
      };
    }
    const pool: CareerTacticalObjectiveSpec[] = [
      {
        type: 'CURVE_GOAL',
        label: 'Score a Banana or S Curve Goal',
        hudShort: '★ CURVE GOAL',
      },
      {
        type: 'TOP_BIN',
        label: 'Score a Top Bin Goal',
        hudShort: '★ TOP BIN GOAL',
      },
      {
        type: 'ORNAMENT_SHATTER',
        label: 'Shatter a Top Corner Ornament',
        hudShort: '★ SHATTER ORNAMENT',
      },
      {
        type: 'POWER_STRIKE_85',
        label: 'Blast an 85%+ Power Goal',
        hudShort: '★ 85%+ POWER GOAL',
      },
    ];
    if (wingmanEnabled) {
      pool.push({
        type: 'WINGMAN_ASSIST',
        label: 'Land a Wingman Hero Assist',
        hudShort: '★ WINGMAN ASSIST',
      });
    }
    return pool[Math.floor(rng() * pool.length)];
  }

  if (realmIndex === 2) {
    if (isMidBoss || isFinale) {
      return {
        type: 'CURVE_GOAL',
        label: 'Bend a Curve Around the Wall',
        hudShort: '★ CURVE AROUND WALL',
      };
    }
    const pool: CareerTacticalObjectiveSpec[] = [
      {
        type: 'CURVE_GOAL',
        label: 'Score a Banana or S Curve Goal',
        hudShort: '★ CURVE GOAL',
      },
      {
        type: 'ORNAMENT_SHATTER',
        label: 'Shatter a Top Corner Ornament',
        hudShort: '★ SHATTER ORNAMENT',
      },
      {
        type: 'POWER_STRIKE_85',
        label: 'Blast an 85%+ Power Goal',
        hudShort: '★ 85%+ POWER GOAL',
      },
      {
        type: 'BICYCLE_VOLLEY',
        label: 'Score a Bicycle Volley Goal',
        hudShort: '★ BICYCLE VOLLEY',
      },
    ];
    if (wingmanEnabled) {
      pool.push({
        type: 'WINGMAN_ASSIST',
        label: 'Land a Wingman Hero Assist',
        hudShort: '★ WINGMAN ASSIST',
      });
    }
    if (movingRingEnabled) {
      pool.push({
        type: 'RING_2X',
        label: 'Score Through a Moving 2X Ring',
        hudShort: '★ HIT 2X RING',
      });
    }
    return pool[Math.floor(rng() * pool.length)];
  }

  if (realmIndex === 3) {
    if (episode === 1 || episode === 12 || (episode % 5 === 2 && wingmanEnabled)) {
      return {
        type: 'WINGMAN_ASSIST',
        label: 'Land a Wingman Hero Assist',
        hudShort: '★ WINGMAN ASSIST',
      };
    }
    if (isFinale) {
      return {
        type: 'CURVE_GOAL',
        label: 'Score a High Curve Wind Goal',
        hudShort: '★ WIND CURVE GOAL',
      };
    }
    const pool: CareerTacticalObjectiveSpec[] = [
      {
        type: 'WINGMAN_ASSIST',
        label: 'Land a Wingman Hero Assist',
        hudShort: '★ WINGMAN ASSIST',
      },
      {
        type: 'CURVE_GOAL',
        label: 'Score a Banana or S Curve Goal',
        hudShort: '★ CURVE GOAL',
      },
      {
        type: 'TOP_BIN',
        label: 'Score a Top Bin Goal',
        hudShort: '★ TOP BIN GOAL',
      },
      {
        type: 'ORNAMENT_SHATTER',
        label: 'Shatter a Top Corner Ornament',
        hudShort: '★ SHATTER ORNAMENT',
      },
    ];
    return pool[Math.floor(rng() * pool.length)];
  }

  // Realm IV: 2027 Timekeeper Citadel (Power Rockets, 2X Rings, Top Bins & Volleys!)
  if (isFinale) {
    return {
      type: 'POWER_STRIKE_85',
      label: 'Blast an 85%+ Championship Goal',
      hudShort: '★ 85%+ POWER GOAL',
    };
  }
  const pool: CareerTacticalObjectiveSpec[] = [
    {
      type: 'RING_2X',
      label: 'Score Through a Moving 2X Ring',
      hudShort: '★ HIT 2X RING',
    },
    {
      type: 'POWER_STRIKE_85',
      label: 'Blast an 85%+ Power Goal',
      hudShort: '★ 85%+ POWER GOAL',
    },
    {
      type: 'TOP_BIN',
      label: 'Score a Top Bin Goal',
      hudShort: '★ TOP BIN GOAL',
    },
    {
      type: 'CURVE_GOAL',
      label: 'Score a Banana or S Curve Goal',
      hudShort: '★ CURVE GOAL',
    },
    {
      type: 'WINGMAN_ASSIST',
      label: 'Land a Wingman Hero Assist',
      hudShort: '★ WINGMAN ASSIST',
    },
    {
      type: 'BICYCLE_VOLLEY',
      label: 'Score a Bicycle Volley Goal',
      hudShort: '★ BICYCLE VOLLEY',
    },
  ];
  void season;
  return pool[Math.floor(rng() * pool.length)];
}

export function generateCareerEpisode(
  rawSeason: number,
  rawEpisode: number,
): CareerEpisodeConfig {
  const season = clampSeason(rawSeason);
  const episode = clampEpisode(rawEpisode);
  const globalIndex = seasonEpisodeToGlobalIndex(season, episode);

  const cached = EPISODE_CACHE.get(globalIndex);
  if (cached) return cached;

  const seed = season * 100 + episode;
  const rng = createSeededRng(seed);
  const realm = getRealmMetaForSeason(season);
  const storyMeta =
    getRealmOneEpisodeStoryMeta(season, episode) ??
    getRealmTwoEpisodeStoryMeta(season, episode) ??
    getRealmThreeEpisodeStoryMeta(season, episode) ??
    getRealmFourEpisodeStoryMeta(season, episode);
  const seasonInRealm = season - realm.seasonStart; // 0..4
  const isMidBoss = episode === 10;
  const isSeasonFinale = episode === 20;

  // 1. Stadium Selection (Cycles across all 10 Session 2 architectural stadiums with Realm authenticity)
  let stadiumId: string;
  if (realm.realmIndex === 4 && isSeasonFinale) {
    stadiumId = 'grand_championship_gala';
  } else if (realm.realmIndex === 4 && isMidBoss) {
    stadiumId = 'cyber_winter_neon_arena';
  } else if (realm.realmIndex === 1 && episode === 1 && season === 1) {
    stadiumId = 'alpine_morning';
  } else if (realm.realmIndex === 2 && (isMidBoss || isSeasonFinale)) {
    stadiumId = 'candy_cane_wonderland';
  } else if (realm.realmIndex === 3 && isSeasonFinale) {
    stadiumId = season % 2 === 1 ? 'twilight_northern_aurora' : 'glacier_ice_cavern';
  } else {
    const pool = realm.stadiumPool;
    const baseIdx = (seasonInRealm * 3 + Math.floor((episode - 1) / 2)) % pool.length;
    const jitter = rng() < 0.35 ? 1 : 0;
    stadiumId = pool[(baseIdx + jitter) % pool.length];
  }

  // 2. Rival Keeper Skin & Boss Archetype Selection
  let goalieSkinId: string;
  let bossArchetype: CareerBossArchetype;

  if (realm.realmIndex === 1) {
    if (isSeasonFinale) {
      goalieSkinId = season >= 3 ? 'polar_explorer' : 'santa_claus_keeper';
      bossArchetype = season >= 2 ? 'sweeper' : 'balanced';
    } else if (isMidBoss) {
      goalieSkinId = 'polar_explorer';
      bossArchetype = 'sweeper';
    } else {
      const rPick = rng();
      goalieSkinId =
        rPick < 0.48
          ? 'alpine_keeper'
          : rPick < 0.78
            ? 'polar_explorer'
            : 'santa_claus_keeper';
      bossArchetype =
        goalieSkinId === 'polar_explorer' && (season >= 3 || episode >= 14)
          ? 'sweeper'
          : 'balanced';
    }
  } else if (realm.realmIndex === 2) {
    if (isMidBoss || isSeasonFinale) {
      goalieSkinId = 'nutcracker_guard';
      bossArchetype = 'wall_commander';
    } else {
      const rPick = rng();
      goalieSkinId =
        rPick < 0.42
          ? 'gingerbread_goalie'
          : rPick < 0.76
            ? 'nutcracker_guard'
            : 'polar_explorer';
      bossArchetype =
        goalieSkinId === 'nutcracker_guard'
          ? 'wall_commander'
          : goalieSkinId === 'polar_explorer'
            ? 'sweeper'
            : 'balanced';
    }
  } else if (realm.realmIndex === 3) {
    if (isSeasonFinale) {
      goalieSkinId = season >= 14 ? 'cyber_snow_robot' : 'royal_aurora_mage';
      bossArchetype = season >= 14 ? 'laser_tracker' : 'sweeper';
    } else if (isMidBoss) {
      goalieSkinId = 'cyber_snow_robot';
      bossArchetype = 'laser_tracker';
    } else {
      const rPick = rng();
      goalieSkinId =
        rPick < 0.42
          ? 'frost_yeti_keeper'
          : rPick < 0.74
            ? 'royal_aurora_mage'
            : 'cyber_snow_robot';
      bossArchetype =
        goalieSkinId === 'cyber_snow_robot'
          ? 'laser_tracker'
          : goalieSkinId === 'royal_aurora_mage' && rng() < 0.5
            ? 'wall_commander'
            : rng() < 0.45
              ? 'sweeper'
              : 'balanced';
    }
  } else {
    // Realm IV: 2027 Timekeeper Citadel
    if (isSeasonFinale) {
      goalieSkinId = 'golden_champion_2027';
      bossArchetype = 'reflex_boss';
    } else if (isMidBoss) {
      goalieSkinId = 'cyber_snow_robot';
      bossArchetype = 'laser_tracker';
    } else {
      const rPick = rng();
      if (rPick < 0.44) {
        goalieSkinId = 'cyber_snow_robot';
        bossArchetype = 'laser_tracker';
      } else if (rPick < 0.82) {
        goalieSkinId = 'golden_champion_2027';
        bossArchetype = 'reflex_boss';
      } else {
        goalieSkinId = 'midnight_ninja_keeper';
        bossArchetype = rng() < 0.55 ? 'reflex_boss' : 'sweeper';
      }
    }
  }

  // 3. Goal Targets (Balanced progression per Realm)
  let goalsRequired = 3;
  if (realm.realmIndex === 1) {
    goalsRequired = episode >= 13 || isSeasonFinale || season >= 4 ? 4 : 3;
    if (season === 1 && episode <= 8) goalsRequired = 3;
  } else if (realm.realmIndex === 2) {
    goalsRequired = isSeasonFinale
      ? 5
      : episode >= 8 || isMidBoss
        ? 4
        : 3;
  } else if (realm.realmIndex === 3) {
    goalsRequired = isSeasonFinale || (episode >= 15 && season >= 13) ? 5 : 4;
  } else {
    goalsRequired = isSeasonFinale || isMidBoss || episode >= 9 ? 5 : 4;
  }

  // 4. Tactical Hazard Layout per Realm & Boss Archetype
  const progressFrac = (globalIndex - 1) / (TOTAL_CAREER_EPISODES - 1); // 0..1
  let slidingSnowmenCount: 0 | 1 | 2 = 0;
  let wallCount: 0 | 2 | 3 = 0;
  let droneCount: 0 | 1 | 2 = 0;
  let giantSnowball = false;

  if (realm.realmIndex === 1) {
    slidingSnowmenCount =
      season === 1 && episode <= 2
        ? 1
        : episode >= 11 || season >= 3
          ? 2
          : 1;
    if (season >= 3 && (episode % 4 === 0 || isSeasonFinale)) {
      wallCount = 2;
      slidingSnowmenCount = 1;
    }
  } else if (realm.realmIndex === 2) {
    if (bossArchetype === 'wall_commander' || isMidBoss || isSeasonFinale) {
      wallCount = season >= 8 || isSeasonFinale ? 3 : 2;
      droneCount = episode >= 7 || isSeasonFinale ? 1 : 0;
      slidingSnowmenCount = droneCount === 0 ? 1 : 0;
    } else {
      const pat = Math.floor(rng() * 3);
      if (pat === 0) {
        wallCount = episode >= 10 ? 3 : 2;
        slidingSnowmenCount = 1;
      } else if (pat === 1) {
        droneCount = 1;
        slidingSnowmenCount = 1;
      } else {
        wallCount = 2;
        droneCount = 1;
      }
    }
  } else if (realm.realmIndex === 3) {
    if (bossArchetype === 'wall_commander') {
      wallCount = 3;
      droneCount = 1;
    } else {
      const pat = Math.floor(rng() * 3);
      if (pat === 0) {
        droneCount = 1;
        giantSnowball = true;
      } else if (pat === 1) {
        slidingSnowmenCount = 2;
        giantSnowball = episode >= 8;
      } else {
        wallCount = 2;
        droneCount = 1;
        giantSnowball = isSeasonFinale;
      }
    }
  } else {
    // Realm IV: High-stakes Countdown Crisis gauntlets with stacked hazards
    if (bossArchetype === 'wall_commander') {
      wallCount = 3;
      droneCount = 1;
    } else if (isSeasonFinale) {
      droneCount = 2;
      giantSnowball = true;
    } else {
      const pat = Math.floor(rng() * 3);
      if (pat === 0) {
        droneCount = 2;
        giantSnowball = true;
      } else if (pat === 1) {
        wallCount = 3;
        droneCount = 1;
      } else {
        droneCount = 1;
        slidingSnowmenCount = 1;
        giantSnowball = true;
      }
    }
  }

  // Ensure Wall Commander boss always has a Candy-Cane Wall to shift!
  if (bossArchetype === 'wall_commander' && wallCount === 0) {
    wallCount = realm.realmIndex >= 3 || isSeasonFinale ? 3 : 2;
  }

  const hazards: CareerEpisodeHazardProfile = {
    slidingSnowmenCount,
    snowmanSpeed: Number((0.92 + progressFrac * 0.44 + rng() * 0.08).toFixed(2)),
    wallCount,
    droneCount,
    droneSpeed: Number((1.06 + progressFrac * 0.36 + rng() * 0.08).toFixed(2)),
    giantSnowball,
    giantSnowballSpeed: Number((2.55 + progressFrac * 0.65).toFixed(2)),
  };

  // 5. Wind, Wingman, Moving 2X Ring & Launch Lanes
  const forceWind =
    realm.realmIndex === 3 ||
    (realm.realmIndex === 4 && (episode % 2 === 0 || isSeasonFinale)) ||
    (realm.realmIndex === 2 && episode >= 14 && episode % 3 === 0);
  const windStrength = forceWind
    ? Math.round(
        (realm.realmIndex === 3 ? 14 : realm.realmIndex === 4 ? 16 : 12) +
          rng() * (realm.realmIndex === 3 ? 8 : 6),
      )
    : 0;
  const windDirection: -1 | 1 = rng() < 0.5 ? -1 : 1;

  const wingmanEnabled =
    realm.realmIndex === 3 ||
    realm.realmIndex === 4 ||
    (realm.realmIndex === 2 && episode % 2 === 1) ||
    (realm.realmIndex === 1 && episode >= 6 && episode % 3 === 0);
  const wingmanFrequency =
    realm.realmIndex === 3 ? 2 : realm.realmIndex === 4 ? 3 : 3;

  const movingRingEnabled =
    realm.realmIndex === 4 ||
    (realm.realmIndex === 3 && episode % 2 === 0) ||
    (realm.realmIndex === 2 && episode % 3 === 0) ||
    (realm.realmIndex === 1 && episode % 4 === 0);

  const laneRoll = Math.floor(rng() * 4);
  const preferredLanes: readonly CareerLaneId[] =
    season === 1 && episode <= 2
      ? ['CENTER']
      : laneRoll === 0
        ? ['CENTER', 'LEFT', 'RIGHT']
        : laneRoll === 1
          ? ['LEFT', 'CENTER', 'RIGHT']
          : laneRoll === 2
            ? ['RIGHT', 'CENTER', 'LEFT']
            : ['LEFT', 'RIGHT', 'CENTER'];

  // 6. Tactical Skill Objective + 3 Star Objectives
  const tacticalObjective = pickTacticalObjective(
    realm.realmIndex,
    season,
    episode,
    rng,
    wingmanEnabled,
    movingRingEnabled,
  );

  // If tactical objective requires Wingman or 2X Ring, guarantee they are active!
  const finalWingmanEnabled =
    wingmanEnabled || tacticalObjective.type === 'WINGMAN_ASSIST';
  const finalMovingRingEnabled =
    movingRingEnabled || tacticalObjective.type === 'RING_2X';

  const starObjectives: readonly [string, string, string] = [
    `Clear ${goalsRequired} Goals`,
    tacticalObjective.label,
    'Finish With All 3 Stars Intact',
  ];

  // 7. Naming, Difficulty Tier & Clear Gold Reward
  const titles = REALM_EPISODE_TITLES[realm.realmIndex];
  const baseTitle = titles[(episode - 1) % titles.length];
  const episodeTitle =
    season === 20 && episode === 20
      ? 'ULTIMATE 2027 WORLD FINAL'
      : baseTitle;

  const stadiumDisplayName =
    STADIUM_DISPLAY_NAMES[stadiumId] ?? 'ALPINE MORNING';
  const rivalDisplayName =
    GOALIE_DISPLAY_NAMES[goalieSkinId] ?? 'ALPINE KEEPER';
  const engineBossId = BOSS_ARCHETYPE_TO_ENGINE[bossArchetype];
  const bossLabel = `VS. ${rivalDisplayName} • ${BOSS_ARCHETYPE_LABEL[bossArchetype]}`;

  const difficultyTier = Number(
    (
      0.5 +
      (realm.realmIndex - 1) * 1.9 +
      seasonInRealm * 0.34 +
      (episode / EPISODES_PER_SEASON) * 1.3 +
      (isSeasonFinale ? 0.65 : isMidBoss ? 0.35 : 0)
    ).toFixed(2),
  );

  // Session 13: Progressive Realm I-IV Career base Gold (50..85, 95..140, 150..210, 225..300)
  // + First Clear Chest (+150, +225, +325, +450) tracked safely via SaveVault!
  const clearGoldReward = getCareerEpisodeBaseGold(season);
  const firstClearChestGold = getCareerFirstClearChestGold(season);

  // Session 4B-1, 4B-2 & 4B-3: Apply Realm I, II & III Serial Drama overrides (Seasons 1 to 15, S01E01..S15E20)
  // so stadium, wind, hazards, keeper, lanes, goals, and custom story matched objectives align 1:1!
  const finalStadiumId = storyMeta?.stadiumId ?? stadiumId;
  const finalGoalieSkinId = storyMeta?.goalieSkinId ?? goalieSkinId;
  const finalBossArchetype: CareerBossArchetype =
    storyMeta?.bossArchetypeOverride ??
    (storyMeta?.goalieSkinId === 'alpine_keeper' ||
    storyMeta?.goalieSkinId === 'gingerbread_goalie' ||
    storyMeta?.goalieSkinId === 'frost_yeti_keeper'
      ? 'balanced'
      : storyMeta?.goalieSkinId === 'polar_explorer' ||
          storyMeta?.goalieSkinId === 'royal_aurora_mage'
        ? 'sweeper'
        : storyMeta?.goalieSkinId === 'nutcracker_guard'
          ? 'wall_commander'
          : storyMeta?.goalieSkinId === 'cyber_snow_robot'
            ? 'laser_tracker'
            : bossArchetype);
  const finalEngineBossId = BOSS_ARCHETYPE_TO_ENGINE[finalBossArchetype];
  const finalStadiumDisplayName = sanitizeStoryText(
    STADIUM_DISPLAY_NAMES[finalStadiumId] ?? stadiumDisplayName,
  );
  const finalRivalDisplayName = sanitizeStoryText(
    GOALIE_DISPLAY_NAMES[finalGoalieSkinId] ?? rivalDisplayName,
  );
  const finalBossLabel = sanitizeStoryText(
    `VS. ${finalRivalDisplayName} • ${BOSS_ARCHETYPE_LABEL[finalBossArchetype]}`,
  );

  const finalHazards: CareerEpisodeHazardProfile = storyMeta?.hazardsOverride
    ? {
        ...hazards,
        ...storyMeta.hazardsOverride,
      }
    : hazards;
  if (finalBossArchetype === 'wall_commander' && finalHazards.wallCount === 0) {
    finalHazards.wallCount = 2;
  }

  const finalForceWind =
    storyMeta?.forceWind === true ||
    storyMeta?.swirlingWind === true ||
    storyMeta?.objectiveType === 'low_ground_wind' ||
    forceWind;
  const finalWindStrength = finalForceWind
    ? (storyMeta?.windStrength ?? (windStrength > 0 ? windStrength : 18))
    : 0;

  const requiresWingman =
    storyMeta?.objectiveType === 'wingman_assists' ||
    storyMeta?.objectiveType === 'strict_wingman_only';
  const finalWingman = storyMeta?.wingmanStranded
    ? false
    : finalWingmanEnabled || requiresWingman;
  const finalWingmanFreq = requiresWingman ? 1 : wingmanFrequency;
  const finalMovingRing =
    finalMovingRingEnabled ||
    storyMeta?.objectiveType === 'ring_goals' ||
    (season === 20 && episode === 20);

  const finalPreferredLanes: readonly CareerLaneId[] =
    storyMeta?.preferredLanesOverride ??
    (storyMeta?.objectiveType === 'wing_angles'
      ? ['LEFT', 'RIGHT']
      : storyMeta?.objectiveType === 'alternating_lanes'
        ? ['CENTER', 'LEFT', 'RIGHT']
        : preferredLanes);

  const finalGoalsRequired = storyMeta
    ? storyMeta.objectiveTarget
    : goalsRequired;

  // Keep tactical bonus objective complementary to story objective & zero forbidden chars
  let finalTactical: CareerTacticalObjectiveSpec = {
    ...tacticalObjective,
    label: sanitizeStoryText(tacticalObjective.label),
    hudShort: sanitizeStoryText(tacticalObjective.hudShort),
  };
  if (storyMeta) {
    const obj = storyMeta.objectiveType;
    if (obj === 'finesse_curve' && finalTactical.type === 'POWER_STRIKE_85') {
      finalTactical = {
        type: 'CURVE_GOAL',
        label: 'Score a Banana or S Curve Goal',
        hudShort: '★ CURVE GOAL',
      };
    } else if (
      obj === 'shatter_both_ornaments' ||
      obj === 'shatter_ornaments'
    ) {
      finalTactical = {
        type: 'CURVE_GOAL',
        label: 'Score a Banana or S Curve Goal',
        hudShort: '★ CURVE GOAL',
      };
    } else if (
      (obj === 'strict_wingman_only' ||
        obj === 'wingman_assists' ||
        obj === 'fireball_blasts' ||
        obj === 'alternating_lanes' ||
        obj === 'wing_angles' ||
        obj === 'comeback_zero_miss') &&
      finalTactical.type === 'BICYCLE_VOLLEY'
    ) {
      finalTactical = {
        type: 'TOP_BIN',
        label: 'Score a Top Bin Goal',
        hudShort: '★ TOP BIN GOAL',
      };
    } else if (
      (obj === 'strict_wingman_only' || storyMeta.wingmanStranded) &&
      finalTactical.type === 'WINGMAN_ASSIST'
    ) {
      finalTactical = {
        type: 'TOP_BIN',
        label: 'Score a Top Bin Goal',
        hudShort: '★ TOP BIN GOAL',
      };
    } else if (
      obj === 'power_strikes' &&
      finalTactical.type === 'POWER_STRIKE_85'
    ) {
      finalTactical = {
        type: 'CURVE_GOAL',
        label: 'Score a Banana or S Curve Goal',
        hudShort: '★ CURVE GOAL',
      };
    }
  }

  const livesStarLabel =
    storyMeta?.startingLivesOverride && storyMeta.startingLivesOverride < 3
      ? 'Finish With Zero Stars Lost'
      : 'Finish With All 3 Stars Intact';

  const finalStarObjectives: readonly [string, string, string] = storyMeta
    ? [
        sanitizeStoryText(storyMeta.objectiveText),
        finalTactical.label,
        livesStarLabel,
      ]
    : [
        sanitizeStoryText(starObjectives[0]),
        finalTactical.label,
        sanitizeStoryText(starObjectives[2]),
      ];

  const finalEpisodeTitle = storyMeta
    ? storyMeta.episodeTitle
    : sanitizeStoryText(episodeTitle);

  const config: CareerEpisodeConfig = {
    id: formatCareerEpisodeId(season, episode),
    season,
    episode,
    globalIndex,
    realmIndex: realm.realmIndex,
    realmName: sanitizeStoryText(realm.realmName),
    realmBadge: sanitizeStoryText(realm.shortBadge),
    realmAccent: realm.accentColor,
    episodeTitle: finalEpisodeTitle,
    stadiumId: finalStadiumId,
    stadiumDisplayName: finalStadiumDisplayName,
    goalieSkinId: finalGoalieSkinId,
    rivalDisplayName: finalRivalDisplayName,
    bossArchetype: finalBossArchetype,
    engineBossId: finalEngineBossId,
    bossLabel: finalBossLabel,
    goalsRequired: finalGoalsRequired,
    hazards: finalHazards,
    forceWind: finalForceWind,
    windStrength: finalWindStrength,
    windDirection,
    preferredLanes: finalPreferredLanes,
    wingmanEnabled: finalWingman,
    wingmanFrequency: finalWingmanFreq,
    movingRingEnabled: finalMovingRing,
    difficultyTier,
    isMidBoss,
    isSeasonFinale,
    clearGoldReward,
    firstClearChestGold,
    tacticalObjective: finalTactical,
    starObjectives: finalStarObjectives,
    storyMeta,
  };

  EPISODE_CACHE.set(globalIndex, config);
  return config;
}

export function generateCareerEpisodeByIndex(
  globalIndex: number,
): CareerEpisodeConfig {
  const {season, episode} = globalIndexToSeasonEpisode(globalIndex);
  return generateCareerEpisode(season, episode);
}
