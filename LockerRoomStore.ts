// ============================================================================
// PHASE 5A, 5B, 6 & SESSIONS 0–6C: PERSISTENT GOLD COIN PROGRESSION & 110-ITEM
// COSMETIC STORE — Backed seamlessly by the multi-profile `SaveVault` engine!
// ============================================================================
import {
  DEFAULT_GOAL_EXPLOSION_ID,
  GOAL_EXPLOSIONS,
  GoalExplosionSpec,
} from './GoalExplosionsData';
import {
  DEFAULT_MASCOT_ID,
  SIDELINE_MASCOTS,
  SidelineMascotSpec,
} from './MascotAndSkillsData';
import {sanitizeStoryText} from './RealmOneStoryData';
import {ProfileSave, saveVault} from './SaveVault';
import {
  EconomyTierId,
  getBalancedItemPrice,
  getTierForSlotIndex,
} from './src/game/EconomySystem';

export type CosmeticCategoryId =
  | 'jersey'
  | 'hat'
  | 'ball'
  | 'goalie'
  | 'stadium'
  | 'ornament'
  | 'mascot'
  | 'explosion'
  | 'flag';

export type LockerTabId = Exclude<CosmeticCategoryId, 'flag'> | 'skills';

export interface CosmeticCategoryMeta {
  id: CosmeticCategoryId;
  label: string;
  shortLabel: string;
}

export interface LockerTabMeta {
  id: LockerTabId;
  label: string;
  shortLabel: string;
}

export const COSMETIC_CATEGORIES: readonly CosmeticCategoryMeta[] = [
  {id: 'jersey', label: 'JERSEYS', shortLabel: 'JERSEY'},
  {id: 'hat', label: 'HEADGEAR', shortLabel: 'HEADGEAR'},
  {id: 'ball', label: 'BALL SKINS', shortLabel: 'BALL'},
  {id: 'goalie', label: 'GOALIE SKINS', shortLabel: 'GOALIE'},
  {id: 'stadium', label: 'STADIUMS', shortLabel: 'STADIUM'},
  {id: 'ornament', label: 'ORNAMENTS', shortLabel: 'ORNAMENT'},
  {id: 'mascot', label: 'MASCOTS', shortLabel: 'MASCOT'},
  {
    id: 'explosion',
    label: sanitizeStoryText('GOAL EXPLOSIONS'),
    shortLabel: sanitizeStoryText('EXPLOSION'),
  },
] as const;

export const LOCKER_ROOM_TABS: readonly LockerTabMeta[] = [
  {id: 'jersey', label: 'JERSEYS', shortLabel: 'JERSEY'},
  {id: 'hat', label: 'HEADGEAR', shortLabel: 'HEADGEAR'},
  {id: 'ball', label: 'BALL SKINS', shortLabel: 'BALL'},
  {id: 'goalie', label: 'GOALIE SKINS', shortLabel: 'GOALIE'},
  {id: 'stadium', label: 'STADIUMS', shortLabel: 'STADIUM'},
  {id: 'ornament', label: 'ORNAMENTS', shortLabel: 'ORNAMENT'},
  {id: 'mascot', label: 'MASCOTS', shortLabel: 'MASCOT'},
  {
    id: 'explosion',
    label: sanitizeStoryText('GOAL EXPLOSIONS'),
    shortLabel: sanitizeStoryText('EXPLOSION'),
  },
  {id: 'skills', label: 'PRO SKILLS', shortLabel: 'SKILL'},
] as const;

export interface JerseyVisualSpec {
  primary: string;
  highlight: string;
  shadow: string;
  secondary: string;
  trim: string;
  shorts: string;
  shortsStripe: string;
  scarf: string;
  scarfAccent: string;
  pattern:
    | 'CLASSIC_STRIPE'
    | 'ALPINE_CHEVRON'
    | 'ELF_TRIM'
    | 'CHAMP_2027'
    | 'GLACIER_STRIPES'
    | 'OBSIDIAN_NEON'
    | 'PEPPERMINT_DIAGONAL'
    | 'AURORA_WAVE'
    | 'NORDIC_KNIT'
    | 'FIREBALL_EMBER'
    | 'FROSTBITE_GLACIER'
    | 'GINGERBREAD_FROSTING'
    | 'NORTHERN_STARLIGHT'
    | 'VOLCANIC_WINTER'
    | 'TOYMAKER_ROYAL';
}

export interface HatVisualSpec {
  style:
    | 'HEADBAND'
    | 'FESTIVE_SANTA'
    | 'REINDEER_ANTLERS'
    | 'NEW_YEAR_CROWN_2027'
    | 'POM_POM_BEANIE'
    | 'SNOWMAN_TOP_HAT'
    | 'VIKING_HELMET'
    | 'SKI_GOGGLES_VISOR'
    | 'ELF_POINTED_CAP'
    | 'GOLDEN_HALO_LAUREL'
    | 'POLAR_EXPLORER_USHANKA'
    | 'GINGERBREAD_CHEF_HAT'
    | 'CRYSTAL_SNOWFLAKE_TIARA'
    | 'CYBER_WINTER_VISOR_HELM'
    | 'AURORA_SPIRIT_CROWN';
  primary: string;
  secondary: string;
  accent: string;
}

export type BallTrailStyle =
  | 'SNOW_PUFF'
  | 'PEPPERMINT_RIBBON'
  | 'FROST_SHARDS'
  | 'TINSEL_RIBBON'
  | 'ICING_CRUMBS'
  | 'AURORA_RIBBON'
  | 'COMET_STARDUST'
  | 'GOLDEN_CONFETTI'
  | 'MAGMA_EMBERS'
  | 'PRISM_RAINBOW'
  | 'FROST_RUNES'
  | 'GEAR_SPARKS'
  | 'NEBULA_STARDUST'
  | 'EMERALD_GLINT'
  | 'CHRONO_RIPPLES';

export interface BallVisualSpec {
  style:
    | 'CLASSIC_SNOWBALL'
    | 'CANDY_CANE_SWIRL'
    | 'ICE_CRYSTAL_ORB'
    | 'HOLIDAY_ORNAMENT'
    | 'GINGERBREAD_COOKIE'
    | 'AURORA_PRISM'
    | 'MIDNIGHT_COMET'
    | 'GOLDEN_2027'
    | 'MAGMA_CORE'
    | 'DIAMOND_TROPHY'
    | 'FROST_RUNE_SPHERE'
    | 'CLOCKWORK_GEAR_BALL'
    | 'STARLIGHT_NEBULA_ORB'
    | 'ROYAL_EMERALD_JEWEL'
    | 'TIMEKEEPER_CHRONO_BALL';
  trailStyle: BallTrailStyle;
  primary: string;
  secondary: string;
  accent: string;
  trailColor: string;
  trailSecondary: string;
}

export type GoalieSkinStyle =
  | 'ALPINE_KEEPER'
  | 'SANTA_CLAUS_KEEPER'
  | 'GINGERBREAD_GOALIE'
  | 'FROST_YETI_KEEPER'
  | 'POLAR_EXPLORER'
  | 'NUTCRACKER_GUARD'
  | 'MIDNIGHT_NINJA_KEEPER'
  | 'CYBER_SNOW_ROBOT'
  | 'ROYAL_AURORA_MAGE'
  | 'GOLDEN_CHAMPION_2027'
  | 'ALPINE_SKI_PATROL'
  | 'TOYMAKER_APPRENTICE'
  | 'CRYSTAL_FJORD_WARDEN'
  | 'SHADOW_BLIZZARD_KEEPER'
  | 'CLOCKWORK_TIMEKEEPER';

export interface GoalieVisualSpec {
  style: GoalieSkinStyle;
  torsoPrimary: string;
  torsoHighlight: string;
  torsoShadow: string;
  torsoTrim: string;
  torsoAccent: string;
  shorts: string;
  shortsTrim: string;
  trousers: string;
  sockAccent: string;
  boot: string;
  glovePrimary: string;
  glovePalm: string;
  gloveTrim: string;
  scarfPrimary: string;
  scarfAccent: string;
  headFill: string;
  headShadow: string;
  hatPrimary: string;
  hatSecondary: string;
  hatAccent: string;
}

export type StadiumThemeStyle =
  | 'ALPINE_MORNING'
  | 'FROSTY_CRISP_DAWN'
  | 'COZY_SUNSET_PEAKS'
  | 'TWILIGHT_NORTHERN_AURORA'
  | 'STARLIT_MIDNIGHT_SNOW'
  | 'CANDY_CANE_WONDERLAND'
  | 'GLACIER_ICE_CAVERN'
  | 'GOLD_FLOODLIGHT_NIGHT_2027'
  | 'CYBER_WINTER_NEON_ARENA'
  | 'GRAND_CHAMPIONSHIP_GALA'
  | 'SNOWMAN_VILLAGE_SQUARE'
  | 'TOYMAKER_CLOCKWORK_FACTORY'
  | 'FROZEN_HARBOR_LIGHTHOUSE'
  | 'STARLIGHT_OBSERVATORY_PEAK'
  | 'ETERNAL_2027_CITADEL';

export interface StadiumVisualSpec {
  style: StadiumThemeStyle;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  mountainTint: string;
  mountainTintAlpha: number;
  pitchLight: string;
  pitchDark: string;
  pitchFrostTint: string;
  pitchLineColor: string;
  bannerPrimary: string;
  bannerSecondary: string;
  bannerTrim: string;
  floodlightColor: string;
  accentColor: string;
  hasStars?: boolean;
  hasAurora?: boolean;
  hasFloodlights?: boolean;
  hasFireworks?: boolean;
  hasNeonLines?: boolean;
  has2027Banners?: boolean;
}

export type OrnamentSetStyle =
  | 'BELL_AND_BAUBLE'
  | 'TWIN_GOLDEN_BELLS_2027'
  | 'CANDY_CANE_WREATHS'
  | 'CRYSTAL_SNOWFLAKES'
  | 'GINGERBREAD_STARS'
  | 'GOLDEN_PINECONES'
  | 'MINI_GIFT_BOXES'
  | 'AURORA_LANTERNS'
  | 'CROWN_JEWELS'
  | 'CHAMPIONSHIP_TROPHIES_2027'
  | 'FROSTED_SNOW_GLOBES'
  | 'GOLDEN_SLEIGH_BELLS'
  | 'TOYMAKER_POCKET_WATCHES'
  | 'AURORA_PRISM_CRYSTALS'
  | 'STARLIGHT_2027_MEDALLIONS';

export interface OrnamentVisualSpec {
  style: OrnamentSetStyle;
  primary: string;
  secondary: string;
  accent: string;
  ribbonColor: string;
  haloColor: string;
  shardPalette: readonly string[];
  shatterLabel: string;
}

export interface FlagVisualSpec {
  style:
    | 'HOLIDAY_CUP_BANNER'
    | 'ALPINE_CREST'
    | 'NORTHERN_LIGHTS'
    | 'CHAMPION_STAR_2027';
  primary: string;
  secondary: string;
  accent: string;
}

export interface CosmeticItem {
  id: string;
  category: CosmeticCategoryId;
  name: string;
  description?: string;
  price: number; // 0 = FREE (unless unlockOnlyByReward is true)
  economyTier?: EconomyTierId; // Session 13: Balanced 5-Tier Economy (1..5)
  unlockOnlyByReward?: boolean;
  unlockRequirementLabel?: string;
  tierAccent: 'cyan' | 'emerald' | 'gold' | 'crimson' | 'violet';
  jersey?: JerseyVisualSpec;
  hat?: HatVisualSpec;
  ball?: BallVisualSpec;
  goalie?: GoalieVisualSpec;
  stadium?: StadiumVisualSpec;
  ornament?: OrnamentVisualSpec;
  mascot?: SidelineMascotSpec;
  explosion?: GoalExplosionSpec;
  flag?: FlagVisualSpec;
}

export interface EquippedLoadout {
  jersey: string;
  hat: string;
  ball: string;
  goalie: string;
  stadium: string;
  ornament: string;
  mascot: string;
  explosion: string;
  flag: string;
}

export interface LockerSaveData {
  schemaVersion: number;
  goldCoins: number;
  unlockedItems: string[];
  equipped: EquippedLoadout;
  skillLevels: Record<string, number>;
  cupTrophies: number;
  bestEndlessScore: number;
  bestScore: number;
  bestStreak: number;
}

// ============================================================================
// COMPLETE 30-ITEM CEL-SHADED HOLIDAY CUP CATALOG (10 JERSEYS, 10 HEADGEAR, 10 BALLS + 4 FLAGS)
// Preserves exact IDs for legacy items in every category for 100% save compatibility.
// ============================================================================

const RAW_COSMETIC_CATALOG: readonly CosmeticItem[] = [
  // --- 1. JERSEYS & SCARVES (10 VARIANTS: FREE TO 600 GOLD) ---
  {
    id: 'jersey_classic_red_white',
    category: 'jersey',
    name: 'CLASSIC RED WHITE',
    price: 0,
    tierAccent: 'crimson',
    jersey: {
      primary: '#dc2626',
      highlight: '#ef4444',
      shadow: '#991b1b',
      secondary: '#ffffff',
      trim: '#fef08a',
      shorts: '#0f172a',
      shortsStripe: '#ffffff',
      scarf: '#ef4444',
      scarfAccent: '#ffffff',
      pattern: 'CLASSIC_STRIPE',
    },
  },
  {
    id: 'jersey_alpine_navy_gold',
    category: 'jersey',
    name: 'ALPINE NAVY & GOLD',
    price: 150,
    tierAccent: 'cyan',
    jersey: {
      primary: '#0f172a',
      highlight: '#1e3a8a',
      shadow: '#020617',
      secondary: '#fbbf24',
      trim: '#38bdf8',
      shorts: '#1e293b',
      shortsStripe: '#fbbf24',
      scarf: '#1e3a8a',
      scarfAccent: '#fbbf24',
      pattern: 'ALPINE_CHEVRON',
    },
  },
  {
    id: 'jersey_emerald_elf',
    category: 'jersey',
    name: 'EMERALD HOLIDAY ELF',
    price: 250,
    tierAccent: 'emerald',
    jersey: {
      primary: '#059669',
      highlight: '#10b981',
      shadow: '#064e3b',
      secondary: '#ef4444',
      trim: '#fbbf24',
      shorts: '#064e3b',
      shortsStripe: '#fbbf24',
      scarf: '#10b981',
      scarfAccent: '#ef4444',
      pattern: 'ELF_TRIM',
    },
  },
  {
    id: 'jersey_champ_gold_2027',
    category: 'jersey',
    name: '2027 CHAMPIONSHIP GOLD',
    price: 500,
    tierAccent: 'gold',
    jersey: {
      primary: '#f59e0b',
      highlight: '#fde047',
      shadow: '#b45309',
      secondary: '#0f172a',
      trim: '#ffffff',
      shorts: '#0f172a',
      shortsStripe: '#ffffff',
      scarf: '#fbbf24',
      scarfAccent: '#0f172a',
      pattern: 'CHAMP_2027',
    },
  },
  {
    id: 'jersey_arctic_glacier_cyan',
    category: 'jersey',
    name: 'ARCTIC GLACIER CYAN',
    price: 200,
    tierAccent: 'cyan',
    jersey: {
      primary: '#38bdf8',
      highlight: '#7dd3fc',
      shadow: '#0284c7',
      secondary: '#ffffff',
      trim: '#e0f2fe',
      shorts: '#0369a1',
      shortsStripe: '#e0f2fe',
      scarf: '#38bdf8',
      scarfAccent: '#ffffff',
      pattern: 'GLACIER_STRIPES',
    },
  },
  {
    id: 'jersey_midnight_obsidian',
    category: 'jersey',
    name: 'MIDNIGHT OBSIDIAN',
    price: 300,
    tierAccent: 'gold',
    jersey: {
      primary: '#18181b',
      highlight: '#27272a',
      shadow: '#09090b',
      secondary: '#facc15',
      trim: '#fde047',
      shorts: '#0f172a',
      shortsStripe: '#facc15',
      scarf: '#18181b',
      scarfAccent: '#facc15',
      pattern: 'OBSIDIAN_NEON',
    },
  },
  {
    id: 'jersey_candy_cane_peppermint',
    category: 'jersey',
    name: 'CANDY CANE PEPPERMINT',
    price: 350,
    tierAccent: 'crimson',
    jersey: {
      primary: '#ffffff',
      highlight: '#f8fafc',
      shadow: '#e2e8f0',
      secondary: '#ef4444',
      trim: '#dc2626',
      shorts: '#b91c1c',
      shortsStripe: '#ffffff',
      scarf: '#ffffff',
      scarfAccent: '#ef4444',
      pattern: 'PEPPERMINT_DIAGONAL',
    },
  },
  {
    id: 'jersey_royal_aurora_purple',
    category: 'jersey',
    name: 'ROYAL AURORA PURPLE',
    price: 400,
    tierAccent: 'violet',
    jersey: {
      primary: '#6d28d9',
      highlight: '#8b5cf6',
      shadow: '#4c1d95',
      secondary: '#34d399',
      trim: '#2dd4bf',
      shorts: '#3b0764',
      shortsStripe: '#34d399',
      scarf: '#34d399',
      scarfAccent: '#2dd4bf',
      pattern: 'AURORA_WAVE',
    },
  },
  {
    id: 'jersey_nordic_crimson_cream',
    category: 'jersey',
    name: 'NORDIC CRIMSON & CREAM',
    price: 450,
    tierAccent: 'crimson',
    jersey: {
      primary: '#991b1b',
      highlight: '#b91c1c',
      shadow: '#7f1d1d',
      secondary: '#fef3c7',
      trim: '#fde68a',
      shorts: '#450a0a',
      shortsStripe: '#fef3c7',
      scarf: '#b91c1c',
      scarfAccent: '#fef3c7',
      pattern: 'NORDIC_KNIT',
    },
  },
  {
    id: 'jersey_blazing_fireball_orange',
    category: 'jersey',
    name: 'BLAZING FIREBALL ORANGE',
    price: 600,
    tierAccent: 'gold',
    jersey: {
      primary: '#f97316',
      highlight: '#fb923c',
      shadow: '#c2410c',
      secondary: '#fbbf24',
      trim: '#fde047',
      shorts: '#431407',
      shortsStripe: '#fbbf24',
      scarf: '#f97316',
      scarfAccent: '#fde047',
      pattern: 'FIREBALL_EMBER',
    },
  },
  // Session 6B Expansion: Jerseys #11-#15 (Strict B2 English, zero special chars)
  {
    id: 'jersey_frostbite_glacier',
    category: 'jersey',
    name: sanitizeStoryText('FROSTBITE GLACIER KIT'),
    description: sanitizeStoryText('Ice jersey with cobalt chevrons and frost scarf.'),
    price: 700,
    tierAccent: 'cyan',
    jersey: {
      primary: '#e0f2fe',
      highlight: '#f0f9ff',
      shadow: '#bae6fd',
      secondary: '#1d4ed8',
      trim: '#38bdf8',
      shorts: '#1e3a8a',
      shortsStripe: '#bae6fd',
      scarf: '#bae6fd',
      scarfAccent: '#1d4ed8',
      pattern: 'FROSTBITE_GLACIER',
    },
  },
  {
    id: 'jersey_gingerbread_frosting',
    category: 'jersey',
    name: sanitizeStoryText('GINGERBREAD FROSTING KIT'),
    description: sanitizeStoryText('Spiced brown kit with icing trim and red scarf.'),
    price: 800,
    tierAccent: 'gold',
    jersey: {
      primary: '#b45309',
      highlight: '#d97706',
      shadow: '#78350f',
      secondary: '#ffffff',
      trim: '#ef4444',
      shorts: '#78350f',
      shortsStripe: '#ffffff',
      scarf: '#ffffff',
      scarfAccent: '#ef4444',
      pattern: 'GINGERBREAD_FROSTING',
    },
  },
  {
    id: 'jersey_northern_starlight',
    category: 'jersey',
    name: sanitizeStoryText('NORTHERN STARLIGHT KIT'),
    description: sanitizeStoryText('Midnight indigo kit with gold sash and scarf.'),
    price: 950,
    tierAccent: 'violet',
    jersey: {
      primary: '#1e1b4b',
      highlight: '#312e81',
      shadow: '#0f172a',
      secondary: '#fbbf24',
      trim: '#e2e8f0',
      shorts: '#0f172a',
      shortsStripe: '#fbbf24',
      scarf: '#e2e8f0',
      scarfAccent: '#fbbf24',
      pattern: 'NORTHERN_STARLIGHT',
    },
  },
  {
    id: 'jersey_volcanic_winter',
    category: 'jersey',
    name: sanitizeStoryText('VOLCANIC WINTER KIT'),
    description: sanitizeStoryText('Charcoal kit with ruby stripes and gold scarf.'),
    price: 1150,
    tierAccent: 'crimson',
    jersey: {
      primary: '#27272a',
      highlight: '#3f3f46',
      shadow: '#09090b',
      secondary: '#ef4444',
      trim: '#f97316',
      shorts: '#18181b',
      shortsStripe: '#ef4444',
      scarf: '#dc2626',
      scarfAccent: '#fbbf24',
      pattern: 'VOLCANIC_WINTER',
    },
  },
  {
    id: 'jersey_toymaker_royal',
    category: 'jersey',
    name: sanitizeStoryText('TOYMAKER ROYAL KIT'),
    description: sanitizeStoryText('Royal scarlet and sapphire kit with gold scarf.'),
    price: 0,
    unlockOnlyByReward: true,
    unlockRequirementLabel: sanitizeStoryText('CLEAR SEASON 5'),
    tierAccent: 'gold',
    jersey: {
      primary: '#b91c1c',
      highlight: '#ef4444',
      shadow: '#1e3a8a',
      secondary: '#1d4ed8',
      trim: '#fbbf24',
      shorts: '#1e3a8a',
      shortsStripe: '#fbbf24',
      scarf: '#fbbf24',
      scarfAccent: '#b91c1c',
      pattern: 'TOYMAKER_ROYAL',
    },
  },

  // --- 2. HOLIDAY HEADGEAR (15 VARIANTS: FREE TO 1150 GOLD + CLEAR SEASON 10) ---
  {
    id: 'hat_headband',
    category: 'hat',
    name: 'CLEAN HEADBAND',
    price: 0,
    tierAccent: 'cyan',
    hat: {
      style: 'HEADBAND',
      primary: '#ef4444',
      secondary: '#ffffff',
      accent: '#fbbf24',
    },
  },
  {
    id: 'hat_festive_santa',
    category: 'hat',
    name: 'FESTIVE SANTA HAT',
    price: 150,
    tierAccent: 'crimson',
    hat: {
      style: 'FESTIVE_SANTA',
      primary: '#dc2626',
      secondary: '#ffffff',
      accent: '#f8fafc',
    },
  },
  {
    id: 'hat_reindeer_antlers',
    category: 'hat',
    name: 'REINDEER ANTLERS',
    price: 250,
    tierAccent: 'emerald',
    hat: {
      style: 'REINDEER_ANTLERS',
      primary: '#92400e',
      secondary: '#fbbf24',
      accent: '#ef4444',
    },
  },
  {
    id: 'hat_crown_2027',
    category: 'hat',
    name: '2027 NEW YEAR CROWN',
    price: 500,
    tierAccent: 'gold',
    hat: {
      style: 'NEW_YEAR_CROWN_2027',
      primary: '#fbbf24',
      secondary: '#fef08a',
      accent: '#ef4444',
    },
  },
  {
    id: 'hat_pom_pom_beanie',
    category: 'hat',
    name: 'COZY POM POM BEANIE',
    price: 200,
    tierAccent: 'cyan',
    hat: {
      style: 'POM_POM_BEANIE',
      primary: '#1d4ed8',
      secondary: '#ef4444',
      accent: '#fef3c7',
    },
  },
  {
    id: 'hat_snowman_top_hat',
    category: 'hat',
    name: 'SNOWMAN TOP HAT',
    price: 300,
    tierAccent: 'crimson',
    hat: {
      style: 'SNOWMAN_TOP_HAT',
      primary: '#18181b',
      secondary: '#ef4444',
      accent: '#10b981',
    },
  },
  {
    id: 'hat_viking_winter_helmet',
    category: 'hat',
    name: 'VIKING WINTER HELMET',
    price: 350,
    tierAccent: 'cyan',
    hat: {
      style: 'VIKING_HELMET',
      primary: '#64748b',
      secondary: '#fbbf24',
      accent: '#f8fafc',
    },
  },
  {
    id: 'hat_ski_goggles_visor',
    category: 'hat',
    name: 'SKI GOGGLES & VISOR',
    price: 400,
    tierAccent: 'cyan',
    hat: {
      style: 'SKI_GOGGLES_VISOR',
      primary: '#0f172a',
      secondary: '#38bdf8',
      accent: '#f97316',
    },
  },
  {
    id: 'hat_elf_pointed_cap',
    category: 'hat',
    name: 'ELF POINTED CAP',
    price: 450,
    tierAccent: 'emerald',
    hat: {
      style: 'ELF_POINTED_CAP',
      primary: '#059669',
      secondary: '#fbbf24',
      accent: '#ef4444',
    },
  },
  {
    id: 'hat_golden_halo_laurel',
    category: 'hat',
    name: 'GOLDEN HALO & LAUREL',
    price: 600,
    tierAccent: 'gold',
    hat: {
      style: 'GOLDEN_HALO_LAUREL',
      primary: '#fbbf24',
      secondary: '#fef08a',
      accent: '#f59e0b',
    },
  },
  // Session 6B Expansion: Headgear #11-#15
  {
    id: 'hat_polar_explorer_ushanka',
    category: 'hat',
    name: sanitizeStoryText('POLAR EXPLORER USHANKA'),
    description: sanitizeStoryText('Warm alpine trapper hat with snowy fur trim.'),
    price: 700,
    tierAccent: 'crimson',
    hat: {
      style: 'POLAR_EXPLORER_USHANKA',
      primary: '#991b1b',
      secondary: '#f8fafc',
      accent: '#fbbf24',
    },
  },
  {
    id: 'hat_gingerbread_chef_hat',
    category: 'hat',
    name: sanitizeStoryText('GINGERBREAD BAKER CHEF HAT'),
    description: sanitizeStoryText('Fluffy white baker hat with a crimson ribbon.'),
    price: 800,
    tierAccent: 'gold',
    hat: {
      style: 'GINGERBREAD_CHEF_HAT',
      primary: '#ffffff',
      secondary: '#e2e8f0',
      accent: '#dc2626',
    },
  },
  {
    id: 'hat_crystal_snowflake_tiara',
    category: 'hat',
    name: sanitizeStoryText('CRYSTAL SNOWFLAKE TIARA'),
    description: sanitizeStoryText('Faceted ice snowflake tiara with a frost gem.'),
    price: 950,
    tierAccent: 'cyan',
    hat: {
      style: 'CRYSTAL_SNOWFLAKE_TIARA',
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      accent: '#7dd3fc',
    },
  },
  {
    id: 'hat_cyber_winter_visor_helm',
    category: 'hat',
    name: sanitizeStoryText('CYBER WINTER VISOR HELM'),
    description: sanitizeStoryText('Dark slate helmet with a glowing cyan visor.'),
    price: 1150,
    tierAccent: 'cyan',
    hat: {
      style: 'CYBER_WINTER_VISOR_HELM',
      primary: '#1e293b',
      secondary: '#22d3ee',
      accent: '#38bdf8',
    },
  },
  {
    id: 'hat_aurora_spirit_crown',
    category: 'hat',
    name: sanitizeStoryText('AURORA SPIRIT CROWN'),
    description: sanitizeStoryText('Glowing teal and violet crystal aurora crown.'),
    price: 0,
    unlockOnlyByReward: true,
    unlockRequirementLabel: sanitizeStoryText('CLEAR SEASON 10'),
    tierAccent: 'emerald',
    hat: {
      style: 'AURORA_SPIRIT_CROWN',
      primary: '#2dd4bf',
      secondary: '#a855f7',
      accent: '#fef08a',
    },
  },

  // --- 3. BALL SKINS & CUSTOM SPLINE TRAILS (15 VARIANTS: FREE TO 1400 GOLD + CLEAR SEASON 15) ---
  // Preserves exact IDs for items 1, 2, 3, and 8 for 100% localStorage & ytgame cloud save compatibility.
  {
    id: 'ball_classic_snowball',
    category: 'ball',
    name: 'CLASSIC SNOWBALL',
    price: 0,
    tierAccent: 'cyan',
    ball: {
      style: 'CLASSIC_SNOWBALL',
      trailStyle: 'SNOW_PUFF',
      primary: '#f8fafc',
      secondary: '#bae6fd',
      accent: '#38bdf8',
      trailColor: '#e0f2fe',
      trailSecondary: '#ffffff',
    },
  },
  {
    id: 'ball_candy_cane_swirl',
    category: 'ball',
    name: 'CANDY CANE SWIRL',
    price: 150,
    tierAccent: 'crimson',
    ball: {
      style: 'CANDY_CANE_SWIRL',
      trailStyle: 'PEPPERMINT_RIBBON',
      primary: '#ffffff',
      secondary: '#ef4444',
      accent: '#fda4af',
      trailColor: '#ef4444',
      trailSecondary: '#ffffff',
    },
  },
  {
    id: 'ball_ice_crystal_orb',
    category: 'ball',
    name: 'ICE CRYSTAL ORB',
    price: 200,
    tierAccent: 'cyan',
    ball: {
      style: 'ICE_CRYSTAL_ORB',
      trailStyle: 'FROST_SHARDS',
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      accent: '#0284c7',
      trailColor: '#38bdf8',
      trailSecondary: '#e0f2fe',
    },
  },
  {
    id: 'ball_holiday_ornament',
    category: 'ball',
    name: 'HOLIDAY ORNAMENT BALL',
    price: 250,
    tierAccent: 'crimson',
    ball: {
      style: 'HOLIDAY_ORNAMENT',
      trailStyle: 'TINSEL_RIBBON',
      primary: '#dc2626',
      secondary: '#fbbf24',
      accent: '#fef08a',
      trailColor: '#fbbf24',
      trailSecondary: '#ef4444',
    },
  },
  {
    id: 'ball_gingerbread_cookie',
    category: 'ball',
    name: 'GINGERBREAD COOKIE',
    price: 300,
    tierAccent: 'gold',
    ball: {
      style: 'GINGERBREAD_COOKIE',
      trailStyle: 'ICING_CRUMBS',
      primary: '#b45309',
      secondary: '#ffffff',
      accent: '#ef4444',
      trailColor: '#fef3c7',
      trailSecondary: '#d97706',
    },
  },
  {
    id: 'ball_aurora_prism',
    category: 'ball',
    name: 'AURORA PRISM SPHERE',
    price: 350,
    tierAccent: 'emerald',
    ball: {
      style: 'AURORA_PRISM',
      trailStyle: 'AURORA_RIBBON',
      primary: '#14b8a6',
      secondary: '#7c3aed',
      accent: '#38bdf8',
      trailColor: '#2dd4bf',
      trailSecondary: '#a855f7',
    },
  },
  {
    id: 'ball_midnight_comet',
    category: 'ball',
    name: 'MIDNIGHT COMET',
    price: 400,
    tierAccent: 'violet',
    ball: {
      style: 'MIDNIGHT_COMET',
      trailStyle: 'COMET_STARDUST',
      primary: '#1e1b4b',
      secondary: '#93c5fd',
      accent: '#e0f2fe',
      trailColor: '#93c5fd',
      trailSecondary: '#ffffff',
    },
  },
  {
    id: 'ball_golden_2027',
    category: 'ball',
    name: '2027 GOLDEN NEW YEAR',
    price: 500,
    tierAccent: 'gold',
    ball: {
      style: 'GOLDEN_2027',
      trailStyle: 'GOLDEN_CONFETTI',
      primary: '#fbbf24',
      secondary: '#fef08a',
      accent: '#ef4444',
      trailColor: '#fbbf24',
      trailSecondary: '#fef08a',
    },
  },
  {
    id: 'ball_magma_core',
    category: 'ball',
    name: 'MAGMA CORE',
    price: 600,
    tierAccent: 'crimson',
    ball: {
      style: 'MAGMA_CORE',
      trailStyle: 'MAGMA_EMBERS',
      primary: '#18181b',
      secondary: '#f97316',
      accent: '#fde047',
      trailColor: '#f97316',
      trailSecondary: '#fde047',
    },
  },
  {
    id: 'ball_diamond_trophy',
    category: 'ball',
    name: 'DIAMOND TROPHY BALL',
    price: 750,
    tierAccent: 'cyan',
    ball: {
      style: 'DIAMOND_TROPHY',
      trailStyle: 'PRISM_RAINBOW',
      primary: '#f8fafc',
      secondary: '#bae6fd',
      accent: '#f472b6',
      trailColor: '#ffffff',
      trailSecondary: '#c4b5fd',
    },
  },
  // Session 6B Expansion: Ball Skins #11-#15
  {
    id: 'ball_frost_rune_sphere',
    category: 'ball',
    name: sanitizeStoryText('FROST RUNE SPHERE'),
    description: sanitizeStoryText('Glacier blue orb with white frost rune trails.'),
    price: 850,
    tierAccent: 'cyan',
    ball: {
      style: 'FROST_RUNE_SPHERE',
      trailStyle: 'FROST_RUNES',
      primary: '#0369a1',
      secondary: '#e0f2fe',
      accent: '#38bdf8',
      trailColor: '#38bdf8',
      trailSecondary: '#f0f9ff',
    },
  },
  {
    id: 'ball_clockwork_gear',
    category: 'ball',
    name: sanitizeStoryText('CLOCKWORK GEAR BALL'),
    description: sanitizeStoryText('Brass and steel orb with golden gear sparks.'),
    price: 1000,
    tierAccent: 'gold',
    ball: {
      style: 'CLOCKWORK_GEAR_BALL',
      trailStyle: 'GEAR_SPARKS',
      primary: '#b45309',
      secondary: '#94a3b8',
      accent: '#fbbf24',
      trailColor: '#fbbf24',
      trailSecondary: '#f59e0b',
    },
  },
  {
    id: 'ball_starlight_nebula',
    category: 'ball',
    name: sanitizeStoryText('STARLIGHT NEBULA ORB'),
    description: sanitizeStoryText('Violet cosmos orb with a stardust ribbon.'),
    price: 1200,
    tierAccent: 'violet',
    ball: {
      style: 'STARLIGHT_NEBULA_ORB',
      trailStyle: 'NEBULA_STARDUST',
      primary: '#2e1065',
      secondary: '#a855f7',
      accent: '#f472b6',
      trailColor: '#c084fc',
      trailSecondary: '#38bdf8',
    },
  },
  {
    id: 'ball_royal_emerald_jewel',
    category: 'ball',
    name: sanitizeStoryText('ROYAL EMERALD JEWEL'),
    description: sanitizeStoryText('Faceted emerald and gold ball with gem glints.'),
    price: 1400,
    tierAccent: 'emerald',
    ball: {
      style: 'ROYAL_EMERALD_JEWEL',
      trailStyle: 'EMERALD_GLINT',
      primary: '#059669',
      secondary: '#34d399',
      accent: '#fbbf24',
      trailColor: '#10b981',
      trailSecondary: '#fbbf24',
    },
  },
  {
    id: 'ball_timekeeper_chrono',
    category: 'ball',
    name: sanitizeStoryText('TIMEKEEPER CHRONO BALL'),
    description: sanitizeStoryText('Gold and cyan clockface orb with time ripples.'),
    price: 0,
    unlockOnlyByReward: true,
    unlockRequirementLabel: sanitizeStoryText('CLEAR SEASON 15'),
    tierAccent: 'gold',
    ball: {
      style: 'TIMEKEEPER_CHRONO_BALL',
      trailStyle: 'CHRONO_RIPPLES',
      primary: '#fbbf24',
      secondary: '#22d3ee',
      accent: '#fef9c3',
      trailColor: '#fbbf24',
      trailSecondary: '#22d3ee',
    },
  },

  // --- 4. RIVAL GOALKEEPER SKINS (15 VARIANTS: FREE TO 1750 GOLD) ---
  {
    id: 'alpine_keeper',
    category: 'goalie',
    name: 'ALPINE KEEPER',
    price: 0,
    tierAccent: 'emerald',
    goalie: {
      style: 'ALPINE_KEEPER',
      torsoPrimary: '#0f766e',
      torsoHighlight: '#14b8a6',
      torsoShadow: '#115e59',
      torsoTrim: '#fbbf24',
      torsoAccent: '#ef4444',
      shorts: '#0f172a',
      shortsTrim: '#fbbf24',
      trousers: '#1e293b',
      sockAccent: '#fbbf24',
      boot: '#dc2626',
      glovePrimary: '#ffffff',
      glovePalm: '#fbbf24',
      gloveTrim: '#0f766e',
      scarfPrimary: '#dc2626',
      scarfAccent: '#fbbf24',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#0f766e',
      hatSecondary: '#ffffff',
      hatAccent: '#fbbf24',
    },
  },
  {
    id: 'santa_claus_keeper',
    category: 'goalie',
    name: 'SANTA CLAUS KEEPER',
    price: 150,
    tierAccent: 'crimson',
    goalie: {
      style: 'SANTA_CLAUS_KEEPER',
      torsoPrimary: '#dc2626',
      torsoHighlight: '#ef4444',
      torsoShadow: '#991b1b',
      torsoTrim: '#ffffff',
      torsoAccent: '#fbbf24',
      shorts: '#b91c1c',
      shortsTrim: '#ffffff',
      trousers: '#991b1b',
      sockAccent: '#ffffff',
      boot: '#18181b',
      glovePrimary: '#ef4444',
      glovePalm: '#ffffff',
      gloveTrim: '#ffffff',
      scarfPrimary: '#ffffff',
      scarfAccent: '#dc2626',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#dc2626',
      hatSecondary: '#ffffff',
      hatAccent: '#f8fafc',
    },
  },
  {
    id: 'gingerbread_goalie',
    category: 'goalie',
    name: 'GINGERBREAD GOALIE',
    price: 200,
    tierAccent: 'gold',
    goalie: {
      style: 'GINGERBREAD_GOALIE',
      torsoPrimary: '#b45309',
      torsoHighlight: '#d97706',
      torsoShadow: '#78350f',
      torsoTrim: '#ffffff',
      torsoAccent: '#ef4444',
      shorts: '#78350f',
      shortsTrim: '#ffffff',
      trousers: '#92400e',
      sockAccent: '#ffffff',
      boot: '#78350f',
      glovePrimary: '#ffffff',
      glovePalm: '#fef3c7',
      gloveTrim: '#10b981',
      scarfPrimary: '#10b981',
      scarfAccent: '#ef4444',
      headFill: '#c26d1f',
      headShadow: '#92400e',
      hatPrimary: '#ffffff',
      hatSecondary: '#ef4444',
      hatAccent: '#10b981',
    },
  },
  {
    id: 'frost_yeti_keeper',
    category: 'goalie',
    name: 'FROST YETI KEEPER',
    price: 250,
    tierAccent: 'cyan',
    goalie: {
      style: 'FROST_YETI_KEEPER',
      torsoPrimary: '#f1f5f9',
      torsoHighlight: '#ffffff',
      torsoShadow: '#bae6fd',
      torsoTrim: '#38bdf8',
      torsoAccent: '#0284c7',
      shorts: '#0369a1',
      shortsTrim: '#e0f2fe',
      trousers: '#e0f2fe',
      sockAccent: '#38bdf8',
      boot: '#f8fafc',
      glovePrimary: '#38bdf8',
      glovePalm: '#f0f9ff',
      gloveTrim: '#ffffff',
      scarfPrimary: '#38bdf8',
      scarfAccent: '#e0f2fe',
      headFill: '#e0f2fe',
      headShadow: '#bae6fd',
      hatPrimary: '#ffffff',
      hatSecondary: '#7dd3fc',
      hatAccent: '#0284c7',
    },
  },
  {
    id: 'polar_explorer',
    category: 'goalie',
    name: 'POLAR EXPLORER',
    price: 300,
    tierAccent: 'cyan',
    goalie: {
      style: 'POLAR_EXPLORER',
      torsoPrimary: '#f97316',
      torsoHighlight: '#fb923c',
      torsoShadow: '#c2410c',
      torsoTrim: '#1e3a8a',
      torsoAccent: '#e2e8f0',
      shorts: '#1e3a8a',
      shortsTrim: '#f97316',
      trousers: '#0f172a',
      sockAccent: '#f97316',
      boot: '#334155',
      glovePrimary: '#f97316',
      glovePalm: '#334155',
      gloveTrim: '#e2e8f0',
      scarfPrimary: '#fef3c7',
      scarfAccent: '#1e3a8a',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#1e3a8a',
      hatSecondary: '#38bdf8',
      hatAccent: '#fef3c7',
    },
  },
  {
    id: 'nutcracker_guard',
    category: 'goalie',
    name: 'NUTCRACKER GUARD',
    price: 350,
    tierAccent: 'crimson',
    goalie: {
      style: 'NUTCRACKER_GUARD',
      torsoPrimary: '#dc2626',
      torsoHighlight: '#ef4444',
      torsoShadow: '#991b1b',
      torsoTrim: '#fbbf24',
      torsoAccent: '#ffffff',
      shorts: '#1e3a8a',
      shortsTrim: '#fbbf24',
      trousers: '#1e293b',
      sockAccent: '#fbbf24',
      boot: '#0f172a',
      glovePrimary: '#ffffff',
      glovePalm: '#fef9c3',
      gloveTrim: '#fbbf24',
      scarfPrimary: '#fbbf24',
      scarfAccent: '#dc2626',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#18181b',
      hatSecondary: '#fbbf24',
      hatAccent: '#ef4444',
    },
  },
  {
    id: 'midnight_ninja_keeper',
    category: 'goalie',
    name: 'MIDNIGHT NINJA KEEPER',
    price: 400,
    tierAccent: 'crimson',
    goalie: {
      style: 'MIDNIGHT_NINJA_KEEPER',
      torsoPrimary: '#18181b',
      torsoHighlight: '#27272a',
      torsoShadow: '#09090b',
      torsoTrim: '#dc2626',
      torsoAccent: '#94a3b8',
      shorts: '#09090b',
      shortsTrim: '#dc2626',
      trousers: '#18181b',
      sockAccent: '#dc2626',
      boot: '#09090b',
      glovePrimary: '#27272a',
      glovePalm: '#dc2626',
      gloveTrim: '#ef4444',
      scarfPrimary: '#dc2626',
      scarfAccent: '#18181b',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#18181b',
      hatSecondary: '#ef4444',
      hatAccent: '#cbd5e1',
    },
  },
  {
    id: 'cyber_snow_robot',
    category: 'goalie',
    name: 'CYBER SNOW ROBOT',
    price: 500,
    tierAccent: 'cyan',
    goalie: {
      style: 'CYBER_SNOW_ROBOT',
      torsoPrimary: '#cbd5e1',
      torsoHighlight: '#f8fafc',
      torsoShadow: '#64748b',
      torsoTrim: '#22d3ee',
      torsoAccent: '#0f172a',
      shorts: '#334155',
      shortsTrim: '#22d3ee',
      trousers: '#475569',
      sockAccent: '#22d3ee',
      boot: '#334155',
      glovePrimary: '#22d3ee',
      glovePalm: '#ecfeff',
      gloveTrim: '#0891b2',
      scarfPrimary: '#334155',
      scarfAccent: '#22d3ee',
      headFill: '#e2e8f0',
      headShadow: '#94a3b8',
      hatPrimary: '#cbd5e1',
      hatSecondary: '#22d3ee',
      hatAccent: '#a5f3fc',
    },
  },
  {
    id: 'royal_aurora_mage',
    category: 'goalie',
    name: 'ROYAL AURORA MAGE',
    price: 600,
    tierAccent: 'violet',
    goalie: {
      style: 'ROYAL_AURORA_MAGE',
      torsoPrimary: '#5b21b6',
      torsoHighlight: '#7c3aed',
      torsoShadow: '#3b0764',
      torsoTrim: '#34d399',
      torsoAccent: '#fbbf24',
      shorts: '#3b0764',
      shortsTrim: '#34d399',
      trousers: '#2e1065',
      sockAccent: '#2dd4bf',
      boot: '#4c1d95',
      glovePrimary: '#34d399',
      glovePalm: '#ccfbf1',
      gloveTrim: '#fbbf24',
      scarfPrimary: '#2dd4bf',
      scarfAccent: '#fbbf24',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#5b21b6',
      hatSecondary: '#34d399',
      hatAccent: '#fbbf24',
    },
  },
  {
    id: 'golden_champion_2027',
    category: 'goalie',
    name: '2027 GOLDEN CHAMPION',
    price: 750,
    tierAccent: 'gold',
    goalie: {
      style: 'GOLDEN_CHAMPION_2027',
      torsoPrimary: '#f59e0b',
      torsoHighlight: '#fde047',
      torsoShadow: '#b45309',
      torsoTrim: '#ffffff',
      torsoAccent: '#0f172a',
      shorts: '#ffffff',
      shortsTrim: '#fbbf24',
      trousers: '#f8fafc',
      sockAccent: '#fbbf24',
      boot: '#f59e0b',
      glovePrimary: '#fbbf24',
      glovePalm: '#ffffff',
      gloveTrim: '#fef08a',
      scarfPrimary: '#fbbf24',
      scarfAccent: '#ffffff',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#fbbf24',
      hatSecondary: '#fef08a',
      hatAccent: '#ef4444',
    },
  },
  // Session 6B Expansion: Goalie Skins #11-#15
  {
    id: 'alpine_ski_patrol',
    category: 'goalie',
    name: sanitizeStoryText('ALPINE SKI PATROL'),
    description: sanitizeStoryText('Crimson rescue jacket, snow gloves, and helmet.'),
    price: 850,
    tierAccent: 'crimson',
    goalie: {
      style: 'ALPINE_SKI_PATROL',
      torsoPrimary: '#dc2626',
      torsoHighlight: '#ef4444',
      torsoShadow: '#991b1b',
      torsoTrim: '#ffffff',
      torsoAccent: '#0f172a',
      shorts: '#0f172a',
      shortsTrim: '#ffffff',
      trousers: '#1e293b',
      sockAccent: '#ef4444',
      boot: '#0f172a',
      glovePrimary: '#f8fafc',
      glovePalm: '#ef4444',
      gloveTrim: '#cbd5e1',
      scarfPrimary: '#ffffff',
      scarfAccent: '#dc2626',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#dc2626',
      hatSecondary: '#ffffff',
      hatAccent: '#38bdf8',
    },
  },
  {
    id: 'toymaker_apprentice',
    category: 'goalie',
    name: sanitizeStoryText('TOYMAKER APPRENTICE'),
    description: sanitizeStoryText('Teal workshop vest, leather gloves, and goggles.'),
    price: 1000,
    tierAccent: 'emerald',
    goalie: {
      style: 'TOYMAKER_APPRENTICE',
      torsoPrimary: '#0f766e',
      torsoHighlight: '#14b8a6',
      torsoShadow: '#115e59',
      torsoTrim: '#d97706',
      torsoAccent: '#fbbf24',
      shorts: '#78350f',
      shortsTrim: '#fbbf24',
      trousers: '#451a03',
      sockAccent: '#fbbf24',
      boot: '#78350f',
      glovePrimary: '#b45309',
      glovePalm: '#fef3c7',
      gloveTrim: '#fbbf24',
      scarfPrimary: '#d97706',
      scarfAccent: '#fef08a',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#78350f',
      hatSecondary: '#fbbf24',
      hatAccent: '#38bdf8',
    },
  },
  {
    id: 'crystal_fjord_warden',
    category: 'goalie',
    name: sanitizeStoryText('CRYSTAL FJORD WARDEN'),
    description: sanitizeStoryText('Crystal ice armor, frost gloves, and ice crown.'),
    price: 1200,
    tierAccent: 'cyan',
    goalie: {
      style: 'CRYSTAL_FJORD_WARDEN',
      torsoPrimary: '#0284c7',
      torsoHighlight: '#7dd3fc',
      torsoShadow: '#0c4a6e',
      torsoTrim: '#e0f2fe',
      torsoAccent: '#38bdf8',
      shorts: '#0c4a6e',
      shortsTrim: '#7dd3fc',
      trousers: '#075985',
      sockAccent: '#e0f2fe',
      boot: '#e0f2fe',
      glovePrimary: '#7dd3fc',
      glovePalm: '#ffffff',
      gloveTrim: '#0284c7',
      scarfPrimary: '#e0f2fe',
      scarfAccent: '#38bdf8',
      headFill: '#e0f2fe',
      headShadow: '#bae6fd',
      hatPrimary: '#38bdf8',
      hatSecondary: '#e0f2fe',
      hatAccent: '#0284c7',
    },
  },
  {
    id: 'shadow_blizzard_keeper',
    category: 'goalie',
    name: sanitizeStoryText('SHADOW BLIZZARD KEEPER'),
    description: sanitizeStoryText('Twilight cloak, violet gloves, and winter hood.'),
    price: 1450,
    tierAccent: 'violet',
    goalie: {
      style: 'SHADOW_BLIZZARD_KEEPER',
      torsoPrimary: '#1e1b4b',
      torsoHighlight: '#312e81',
      torsoShadow: '#090d16',
      torsoTrim: '#a855f7',
      torsoAccent: '#c084fc',
      shorts: '#090d16',
      shortsTrim: '#a855f7',
      trousers: '#1e1b4b',
      sockAccent: '#c084fc',
      boot: '#090d16',
      glovePrimary: '#a855f7',
      glovePalm: '#f3e8ff',
      gloveTrim: '#38bdf8',
      scarfPrimary: '#6d28d9',
      scarfAccent: '#38bdf8',
      headFill: '#0f172a',
      headShadow: '#020617',
      hatPrimary: '#1e1b4b',
      hatSecondary: '#a855f7',
      hatAccent: '#38bdf8',
    },
  },
  {
    id: 'clockwork_timekeeper',
    category: 'goalie',
    name: sanitizeStoryText('CLOCKWORK TIMEKEEPER'),
    description: sanitizeStoryText('Navy and gold chrono kit with brass gear crest.'),
    price: 1750,
    tierAccent: 'gold',
    goalie: {
      style: 'CLOCKWORK_TIMEKEEPER',
      torsoPrimary: '#0f172a',
      torsoHighlight: '#1e3a8a',
      torsoShadow: '#020617',
      torsoTrim: '#fbbf24',
      torsoAccent: '#22d3ee',
      shorts: '#1e3a8a',
      shortsTrim: '#fbbf24',
      trousers: '#0f172a',
      sockAccent: '#fbbf24',
      boot: '#b45309',
      glovePrimary: '#fbbf24',
      glovePalm: '#fef9c3',
      gloveTrim: '#22d3ee',
      scarfPrimary: '#fbbf24',
      scarfAccent: '#22d3ee',
      headFill: '#fef3c7',
      headShadow: '#fde68a',
      hatPrimary: '#fbbf24',
      hatSecondary: '#22d3ee',
      hatAccent: '#fef08a',
    },
  },

  // --- 5. STADIUM ILLUSTRATED STORYBOOK SCENERIES (15 VARIANTS: FREE TO 1450 GOLD + CLEAR SEASON 20) ---
  {
    id: 'alpine_morning',
    category: 'stadium',
    name: sanitizeStoryText('ALPINE MORNING'),
    description: sanitizeStoryText('Valley clubhouse, snowy spruce woods, and bunting.'),
    price: 0,
    tierAccent: 'cyan',
    stadium: {
      style: 'ALPINE_MORNING',
      skyTop: '#2196e3',
      skyMid: '#7dd3fc',
      skyBottom: '#e8f6ff',
      mountainTint: '#e0f2fe',
      mountainTintAlpha: 0,
      pitchLight: '#15803d',
      pitchDark: '#166534',
      pitchFrostTint: 'rgba(248, 250, 252, 0.13)',
      pitchLineColor: 'rgba(248, 250, 252, 0.92)',
      bannerPrimary: '#dc2626',
      bannerSecondary: '#15803d',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fef08a',
      accentColor: '#38bdf8',
    },
  },
  {
    id: 'frosty_crisp_dawn',
    category: 'stadium',
    name: sanitizeStoryText('FROSTY CRISP DAWN'),
    description: sanitizeStoryText('Swiss dawn chalets and an arched snowy footbridge.'),
    price: 150,
    tierAccent: 'crimson',
    stadium: {
      style: 'FROSTY_CRISP_DAWN',
      skyTop: '#4f6d9e',
      skyMid: '#d88ca4',
      skyBottom: '#fde6c2',
      mountainTint: '#fda4af',
      mountainTintAlpha: 0.34,
      pitchLight: '#15803d',
      pitchDark: '#14532d',
      pitchFrostTint: 'rgba(255, 228, 230, 0.2)',
      pitchLineColor: 'rgba(255, 241, 242, 0.94)',
      bannerPrimary: '#be123c',
      bannerSecondary: '#0f172a',
      bannerTrim: '#fde68a',
      floodlightColor: '#fecdd3',
      accentColor: '#fb7185',
    },
  },
  {
    id: 'cozy_sunset_peaks',
    category: 'stadium',
    name: sanitizeStoryText('COZY SUNSET PEAKS'),
    description: sanitizeStoryText('Sunset stone mountain lodge and glowing lanterns.'),
    price: 200,
    tierAccent: 'gold',
    stadium: {
      style: 'COZY_SUNSET_PEAKS',
      skyTop: '#462452',
      skyMid: '#c95d4a',
      skyBottom: '#fde0a6',
      mountainTint: '#fb923c',
      mountainTintAlpha: 0.42,
      pitchLight: '#3f6212',
      pitchDark: '#365314',
      pitchFrostTint: 'rgba(254, 215, 170, 0.16)',
      pitchLineColor: 'rgba(255, 247, 237, 0.92)',
      bannerPrimary: '#c2410c',
      bannerSecondary: '#1e293b',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fdba74',
      accentColor: '#f97316',
    },
  },
  {
    id: 'twilight_northern_aurora',
    category: 'stadium',
    name: sanitizeStoryText('TWILIGHT NORTHERN AURORA'),
    description: sanitizeStoryText('Nordic aurora over fjord cliffs and boathouses.'),
    price: 250,
    tierAccent: 'emerald',
    stadium: {
      style: 'TWILIGHT_NORTHERN_AURORA',
      skyTop: '#060e24',
      skyMid: '#152250',
      skyBottom: '#382569',
      mountainTint: '#312e81',
      mountainTintAlpha: 0.56,
      pitchLight: '#0f766e',
      pitchDark: '#115e59',
      pitchFrostTint: 'rgba(167, 243, 208, 0.13)',
      pitchLineColor: 'rgba(236, 253, 245, 0.9)',
      bannerPrimary: '#1e1b4b',
      bannerSecondary: '#065f46',
      bannerTrim: '#34d399',
      floodlightColor: '#34d399',
      accentColor: '#10b981',
      hasStars: true,
      hasAurora: true,
    },
  },
  {
    id: 'starlit_midnight_snow',
    category: 'stadium',
    name: sanitizeStoryText('STARLIT MIDNIGHT SNOW'),
    description: sanitizeStoryText('Midnight clocktower, spires, and market stalls.'),
    price: 300,
    tierAccent: 'cyan',
    stadium: {
      style: 'STARLIT_MIDNIGHT_SNOW',
      skyTop: '#040a1a',
      skyMid: '#0f1c3d',
      skyBottom: '#243c73',
      mountainTint: '#0f172a',
      mountainTintAlpha: 0.64,
      pitchLight: '#14532d',
      pitchDark: '#052e16',
      pitchFrostTint: 'rgba(226, 232, 240, 0.18)',
      pitchLineColor: 'rgba(241, 245, 249, 0.94)',
      bannerPrimary: '#0f172a',
      bannerSecondary: '#1e3a8a',
      bannerTrim: '#e2e8f0',
      floodlightColor: '#e2e8f0',
      accentColor: '#93c5fd',
      hasStars: true,
      hasFloodlights: true,
    },
  },
  {
    id: 'candy_cane_wonderland',
    category: 'stadium',
    name: sanitizeStoryText('CANDY CANE WONDERLAND'),
    description: sanitizeStoryText('Striped carousel pavilion, warm bakeries, and fairy lights.'),
    price: 350,
    tierAccent: 'crimson',
    stadium: {
      style: 'CANDY_CANE_WONDERLAND',
      skyTop: '#5ca4d4',
      skyMid: '#e8b5c8',
      skyBottom: '#fff2e4',
      mountainTint: '#fecdd3',
      mountainTintAlpha: 0.28,
      pitchLight: '#16a34a',
      pitchDark: '#15803d',
      pitchFrostTint: 'rgba(255, 255, 255, 0.22)',
      pitchLineColor: 'rgba(255, 255, 255, 0.96)',
      bannerPrimary: '#ffffff',
      bannerSecondary: '#ef4444',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fda4af',
      accentColor: '#ef4444',
    },
  },
  {
    id: 'glacier_ice_cavern',
    category: 'stadium',
    name: sanitizeStoryText('GLACIER ICE CAVERN'),
    description: sanitizeStoryText('Smooth vaulted blue ice grotto and warm timber decks.'),
    price: 400,
    tierAccent: 'cyan',
    stadium: {
      style: 'GLACIER_ICE_CAVERN',
      skyTop: '#07243a',
      skyMid: '#0f5273',
      skyBottom: '#6ad0e6',
      mountainTint: '#06b6d4',
      mountainTintAlpha: 0.42,
      pitchLight: '#0e7490',
      pitchDark: '#155e75',
      pitchFrostTint: 'rgba(207, 250, 254, 0.24)',
      pitchLineColor: 'rgba(236, 254, 255, 0.96)',
      bannerPrimary: '#0e7490',
      bannerSecondary: '#164e63',
      bannerTrim: '#67e8f9',
      floodlightColor: '#67e8f9',
      accentColor: '#22d3ee',
    },
  },
  {
    id: 'gold_floodlight_night_2027',
    category: 'stadium',
    name: sanitizeStoryText('2027 GOLD FLOODLIGHT NIGHT'),
    description: sanitizeStoryText('Packed two tier grandstands under golden floodlight beams.'),
    price: 500,
    tierAccent: 'gold',
    stadium: {
      style: 'GOLD_FLOODLIGHT_NIGHT_2027',
      skyTop: '#060b1a',
      skyMid: '#101f44',
      skyBottom: '#213163',
      mountainTint: '#0f172a',
      mountainTintAlpha: 0.66,
      pitchLight: '#166534',
      pitchDark: '#14532d',
      pitchFrostTint: 'rgba(254, 240, 138, 0.12)',
      pitchLineColor: 'rgba(254, 249, 195, 0.94)',
      bannerPrimary: '#0f172a',
      bannerSecondary: '#b91c1c',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fbbf24',
      accentColor: '#fbbf24',
      hasStars: true,
      hasFloodlights: true,
      has2027Banners: true,
    },
  },
  {
    id: 'cyber_winter_neon_arena',
    category: 'stadium',
    name: sanitizeStoryText('CYBER WINTER NEON ARENA'),
    description: sanitizeStoryText('City skyline, curved glass decks, and cyan gold lights.'),
    price: 600,
    tierAccent: 'cyan',
    stadium: {
      style: 'CYBER_WINTER_NEON_ARENA',
      skyTop: '#040a1a',
      skyMid: '#0c1d40',
      skyBottom: '#1d3666',
      mountainTint: '#1e1b4b',
      mountainTintAlpha: 0.7,
      pitchLight: '#0f172a',
      pitchDark: '#1e293b',
      pitchFrostTint: 'rgba(56, 189, 248, 0.1)',
      pitchLineColor: '#38bdf8',
      bannerPrimary: '#0f172a',
      bannerSecondary: '#162647',
      bannerTrim: '#38bdf8',
      floodlightColor: '#38bdf8',
      accentColor: '#fbbf24',
      hasStars: true,
      hasFloodlights: true,
      hasNeonLines: true,
    },
  },
  {
    id: 'grand_championship_gala',
    category: 'stadium',
    name: sanitizeStoryText('GRAND CHAMPIONSHIP GALA'),
    description: sanitizeStoryText('Winter palace arches, 2027 clocktower, and golden bunting.'),
    price: 750,
    tierAccent: 'gold',
    stadium: {
      style: 'GRAND_CHAMPIONSHIP_GALA',
      skyTop: '#080e24',
      skyMid: '#1b2354',
      skyBottom: '#523222',
      mountainTint: '#1e1b4b',
      mountainTintAlpha: 0.62,
      pitchLight: '#15803d',
      pitchDark: '#14532d',
      pitchFrostTint: 'rgba(251, 191, 36, 0.14)',
      pitchLineColor: 'rgba(254, 249, 195, 0.96)',
      bannerPrimary: '#0f172a',
      bannerSecondary: '#92400e',
      bannerTrim: '#fde047',
      floodlightColor: '#fde047',
      accentColor: '#fbbf24',
      hasStars: true,
      hasFloodlights: true,
      hasFireworks: true,
      has2027Banners: true,
    },
  },
  // Hotfix 11A-4: Layered 2D Parallax Real-World Winter Stadiums #11-#15 (preserving all SaveVault IDs!)
  {
    id: 'snowman_village_square',
    category: 'stadium',
    name: sanitizeStoryText('STARLIGHT FJORD HARBOR'),
    description: sanitizeStoryText('Nordic fishing harbor with snowy docks and glowing boats.'),
    price: 850,
    tierAccent: 'cyan',
    stadium: {
      style: 'SNOWMAN_VILLAGE_SQUARE',
      skyTop: '#071226',
      skyMid: '#152e54',
      skyBottom: '#4d769e',
      mountainTint: '#152e54',
      mountainTintAlpha: 0.34,
      pitchLight: '#0f766e',
      pitchDark: '#115e59',
      pitchFrostTint: 'rgba(224, 242, 254, 0.16)',
      pitchLineColor: 'rgba(248, 250, 252, 0.94)',
      bannerPrimary: '#163056',
      bannerSecondary: '#7f1d1d',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fef08a',
      accentColor: '#38bdf8',
      hasStars: true,
    },
  },
  {
    id: 'toymaker_clockwork_factory',
    category: 'stadium',
    name: sanitizeStoryText('TOYMAKER CLOCKWORK PLAZA'),
    description: sanitizeStoryText('Timber clockmaker workshops, brass lamps, and garlands.'),
    price: 1000,
    tierAccent: 'gold',
    stadium: {
      style: 'TOYMAKER_CLOCKWORK_FACTORY',
      skyTop: '#17193a',
      skyMid: '#4a3159',
      skyBottom: '#d8945c',
      mountainTint: '#78350f',
      mountainTintAlpha: 0.42,
      pitchLight: '#166534',
      pitchDark: '#14532d',
      pitchFrostTint: 'rgba(253, 224, 71, 0.14)',
      pitchLineColor: 'rgba(254, 249, 195, 0.94)',
      bannerPrimary: '#7f1d1d',
      bannerSecondary: '#0f5c56',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fde047',
      accentColor: '#f59e0b',
      hasStars: true,
    },
  },
  {
    id: 'frozen_harbor_lighthouse',
    category: 'stadium',
    name: sanitizeStoryText('CRYSTAL PALACE GARDENS'),
    description: sanitizeStoryText('Glass winter greenhouse, snowy hedge mazes, and lanterns.'),
    price: 1200,
    tierAccent: 'cyan',
    stadium: {
      style: 'FROZEN_HARBOR_LIGHTHOUSE',
      skyTop: '#1f446c',
      skyMid: '#699cc2',
      skyBottom: '#f7dee3',
      mountainTint: '#699cc2',
      mountainTintAlpha: 0.32,
      pitchLight: '#15803d',
      pitchDark: '#14532d',
      pitchFrostTint: 'rgba(224, 242, 254, 0.2)',
      pitchLineColor: 'rgba(240, 249, 255, 0.95)',
      bannerPrimary: '#1e4268',
      bannerSecondary: '#0f766e',
      bannerTrim: '#f8fafc',
      floodlightColor: '#fef08a',
      accentColor: '#38bdf8',
    },
  },
  {
    id: 'starlight_observatory_peak',
    category: 'stadium',
    name: sanitizeStoryText('AURORA SUMMIT OBSERVATORY'),
    description: sanitizeStoryText('Copper domed mountain observatory under emerald aurora.'),
    price: 1450,
    tierAccent: 'emerald',
    stadium: {
      style: 'STARLIGHT_OBSERVATORY_PEAK',
      skyTop: '#040b1d',
      skyMid: '#10244a',
      skyBottom: '#294070',
      mountainTint: '#10244a',
      mountainTintAlpha: 0.56,
      pitchLight: '#0f766e',
      pitchDark: '#115e59',
      pitchFrostTint: 'rgba(167, 243, 208, 0.14)',
      pitchLineColor: 'rgba(241, 245, 249, 0.94)',
      bannerPrimary: '#13284d',
      bannerSecondary: '#0f766e',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fde047',
      accentColor: '#2dd4bf',
      hasStars: true,
      hasAurora: true,
    },
  },
  {
    id: 'eternal_2027_citadel',
    category: 'stadium',
    name: sanitizeStoryText('ETERNAL 2027 CITADEL'),
    description: sanitizeStoryText('Hilltop amphitheater, golden banners, and 2027 clocktower.'),
    price: 0,
    unlockOnlyByReward: true,
    unlockRequirementLabel: sanitizeStoryText('CLEAR SEASON 20'),
    tierAccent: 'gold',
    stadium: {
      style: 'ETERNAL_2027_CITADEL',
      skyTop: '#070c1b',
      skyMid: '#1a204d',
      skyBottom: '#693c14',
      mountainTint: '#1e1b4b',
      mountainTintAlpha: 0.6,
      pitchLight: '#0f766e',
      pitchDark: '#115e59',
      pitchFrostTint: 'rgba(254, 240, 138, 0.16)',
      pitchLineColor: 'rgba(254, 249, 195, 0.96)',
      bannerPrimary: '#0f172a',
      bannerSecondary: '#b45309',
      bannerTrim: '#fbbf24',
      floodlightColor: '#fef08a',
      accentColor: '#fbbf24',
      hasStars: true,
      hasAurora: true,
      hasFloodlights: true,
      hasFireworks: true,
      has2027Banners: true,
    },
  },

  // --- 6. BREAKABLE TOP-CORNER ORNAMENT TARGET SETS (15 VARIANTS: FREE TO 1650 GOLD) ---
  {
    id: 'bell_and_bauble',
    category: 'ornament',
    name: '2027 BELL & RED BAUBLE',
    price: 0,
    tierAccent: 'crimson',
    ornament: {
      style: 'BELL_AND_BAUBLE',
      primary: '#dc2626',
      secondary: '#fbbf24',
      accent: '#10b981',
      ribbonColor: '#fbbf24',
      haloColor: 'rgba(254, 240, 138, 0.78)',
      shardPalette: ['#dc2626', '#f87171', '#fbbf24', '#fef08a', '#ffffff'],
      shatterLabel: 'ORNAMENT SHATTERED!',
    },
  },
  {
    id: 'twin_golden_bells_2027',
    category: 'ornament',
    name: 'TWIN 2027 GOLDEN BELLS',
    price: 150,
    tierAccent: 'gold',
    ornament: {
      style: 'TWIN_GOLDEN_BELLS_2027',
      primary: '#fbbf24',
      secondary: '#fef08a',
      accent: '#ef4444',
      ribbonColor: '#ef4444',
      haloColor: 'rgba(251, 191, 36, 0.84)',
      shardPalette: ['#fbbf24', '#fef08a', '#f59e0b', '#ef4444', '#ffffff'],
      shatterLabel: '2027 BELL SHATTERED!',
    },
  },
  {
    id: 'candy_cane_wreaths',
    category: 'ornament',
    name: 'CANDY CANE WREATHS',
    price: 200,
    tierAccent: 'crimson',
    ornament: {
      style: 'CANDY_CANE_WREATHS',
      primary: '#ef4444',
      secondary: '#ffffff',
      accent: '#10b981',
      ribbonColor: '#10b981',
      haloColor: 'rgba(254, 202, 202, 0.8)',
      shardPalette: ['#ef4444', '#ffffff', '#10b981', '#fda4af', '#fbbf24'],
      shatterLabel: 'WREATH SHATTERED!',
    },
  },
  {
    id: 'crystal_snowflakes',
    category: 'ornament',
    name: 'CRYSTAL SNOWFLAKES',
    price: 250,
    tierAccent: 'cyan',
    ornament: {
      style: 'CRYSTAL_SNOWFLAKES',
      primary: '#38bdf8',
      secondary: '#e0f2fe',
      accent: '#ffffff',
      ribbonColor: '#7dd3fc',
      haloColor: 'rgba(125, 211, 252, 0.86)',
      shardPalette: ['#38bdf8', '#7dd3fc', '#e0f2fe', '#ffffff', '#0284c7'],
      shatterLabel: 'SNOWFLAKE SHATTERED!',
    },
  },
  {
    id: 'gingerbread_stars',
    category: 'ornament',
    name: 'GINGERBREAD STARS',
    price: 300,
    tierAccent: 'gold',
    ornament: {
      style: 'GINGERBREAD_STARS',
      primary: '#b45309',
      secondary: '#ffffff',
      accent: '#ef4444',
      ribbonColor: '#ef4444',
      haloColor: 'rgba(253, 230, 138, 0.8)',
      shardPalette: ['#b45309', '#d97706', '#ffffff', '#ef4444', '#10b981'],
      shatterLabel: 'COOKIE CRUMBLED!',
    },
  },
  {
    id: 'golden_pinecones',
    category: 'ornament',
    name: 'GOLDEN PINECONES',
    price: 350,
    tierAccent: 'gold',
    ornament: {
      style: 'GOLDEN_PINECONES',
      primary: '#d97706',
      secondary: '#fef08a',
      accent: '#dc2626',
      ribbonColor: '#dc2626',
      haloColor: 'rgba(251, 191, 36, 0.82)',
      shardPalette: ['#f59e0b', '#fbbf24', '#fef08a', '#dc2626', '#ffffff'],
      shatterLabel: 'PINECONE SMASHED!',
    },
  },
  {
    id: 'mini_gift_boxes',
    category: 'ornament',
    name: 'MINI GIFT BOXES',
    price: 400,
    tierAccent: 'crimson',
    ornament: {
      style: 'MINI_GIFT_BOXES',
      primary: '#dc2626',
      secondary: '#fbbf24',
      accent: '#fef08a',
      ribbonColor: '#fbbf24',
      haloColor: 'rgba(251, 191, 36, 0.84)',
      shardPalette: ['#dc2626', '#fbbf24', '#fef08a', '#ffffff', '#10b981'],
      shatterLabel: 'GIFT UNWRAPPED!',
    },
  },
  {
    id: 'aurora_lanterns',
    category: 'ornament',
    name: 'AURORA LANTERNS',
    price: 500,
    tierAccent: 'emerald',
    ornament: {
      style: 'AURORA_LANTERNS',
      primary: '#14b8a6',
      secondary: '#8b5cf6',
      accent: '#fbbf24',
      ribbonColor: '#fbbf24',
      haloColor: 'rgba(45, 212, 191, 0.88)',
      shardPalette: ['#2dd4bf', '#34d399', '#a855f7', '#fbbf24', '#e0f2fe'],
      shatterLabel: 'LANTERN SHATTERED!',
    },
  },
  {
    id: 'crown_jewels',
    category: 'ornament',
    name: 'CROWN JEWELS',
    price: 600,
    tierAccent: 'violet',
    ornament: {
      style: 'CROWN_JEWELS',
      primary: '#e11d48',
      secondary: '#2563eb',
      accent: '#fbbf24',
      ribbonColor: '#fbbf24',
      haloColor: 'rgba(254, 240, 138, 0.88)',
      shardPalette: ['#e11d48', '#fb7185', '#2563eb', '#60a5fa', '#fbbf24'],
      shatterLabel: 'JEWEL SHATTERED!',
    },
  },
  {
    id: 'championship_trophies_2027',
    category: 'ornament',
    name: '2027 CHAMPIONSHIP TROPHIES',
    price: 750,
    tierAccent: 'gold',
    ornament: {
      style: 'CHAMPIONSHIP_TROPHIES_2027',
      primary: '#fbbf24',
      secondary: '#fef9c3',
      accent: '#dc2626',
      ribbonColor: '#dc2626',
      haloColor: 'rgba(254, 240, 138, 0.92)',
      shardPalette: ['#fbbf24', '#fef08a', '#f59e0b', '#dc2626', '#ffffff'],
      shatterLabel: '2027 TROPHY SMASHED!',
    },
  },
  // Session 6B Expansion: Ornaments #11-#15
  {
    id: 'frosted_snow_globes',
    category: 'ornament',
    name: sanitizeStoryText('FROSTED SNOW GLOBES'),
    description: sanitizeStoryText('Glassy snow globes with tiny pine trees inside.'),
    price: 850,
    tierAccent: 'cyan',
    ornament: {
      style: 'FROSTED_SNOW_GLOBES',
      primary: '#bae6fd',
      secondary: '#15803d',
      accent: '#ffffff',
      ribbonColor: '#38bdf8',
      haloColor: 'rgba(186, 230, 253, 0.88)',
      shardPalette: ['#e0f2fe', '#7dd3fc', '#ffffff', '#15803d', '#92400e'],
      shatterLabel: sanitizeStoryText('SNOW GLOBE SHATTERED!'),
    },
  },
  {
    id: 'golden_sleigh_bells',
    category: 'ornament',
    name: sanitizeStoryText('GOLDEN SLEIGH BELLS'),
    description: sanitizeStoryText('Brass sleigh bells tied with evergreen holly.'),
    price: 1000,
    tierAccent: 'gold',
    ornament: {
      style: 'GOLDEN_SLEIGH_BELLS',
      primary: '#f59e0b',
      secondary: '#fef08a',
      accent: '#15803d',
      ribbonColor: '#dc2626',
      haloColor: 'rgba(251, 191, 36, 0.88)',
      shardPalette: ['#f59e0b', '#fbbf24', '#fef08a', '#15803d', '#ef4444'],
      shatterLabel: sanitizeStoryText('SLEIGH BELL SMASHED!'),
    },
  },
  {
    id: 'toymaker_pocket_watches',
    category: 'ornament',
    name: sanitizeStoryText('TOYMAKER POCKET WATCHES'),
    description: sanitizeStoryText('Brass watches bursting into golden gear shards.'),
    price: 1200,
    tierAccent: 'gold',
    ornament: {
      style: 'TOYMAKER_POCKET_WATCHES',
      primary: '#d97706',
      secondary: '#fef9c3',
      accent: '#fbbf24',
      ribbonColor: '#fbbf24',
      haloColor: 'rgba(253, 224, 71, 0.88)',
      shardPalette: ['#fbbf24', '#d97706', '#fef9c3', '#94a3b8', '#0f172a'],
      shatterLabel: sanitizeStoryText('POCKET WATCH SHATTERED!'),
    },
  },
  {
    id: 'aurora_prism_crystals',
    category: 'ornament',
    name: sanitizeStoryText('AURORA PRISM CRYSTALS'),
    description: sanitizeStoryText('Teal and violet crystals bursting into shards.'),
    price: 1400,
    tierAccent: 'emerald',
    ornament: {
      style: 'AURORA_PRISM_CRYSTALS',
      primary: '#2dd4bf',
      secondary: '#a855f7',
      accent: '#e0f2fe',
      ribbonColor: '#2dd4bf',
      haloColor: 'rgba(45, 212, 191, 0.9)',
      shardPalette: ['#2dd4bf', '#34d399', '#a855f7', '#e879f9', '#e0f2fe'],
      shatterLabel: sanitizeStoryText('PRISM CRYSTAL SHATTERED!'),
    },
  },
  {
    id: 'starlight_2027_medallions',
    category: 'ornament',
    name: sanitizeStoryText('STARLIGHT 2027 MEDALLIONS'),
    description: sanitizeStoryText('Emerald 2027 medallions bursting into stars.'),
    price: 1650,
    tierAccent: 'emerald',
    ornament: {
      style: 'STARLIGHT_2027_MEDALLIONS',
      primary: '#10b981',
      secondary: '#fbbf24',
      accent: '#fef9c3',
      ribbonColor: '#fbbf24',
      haloColor: 'rgba(254, 240, 138, 0.94)',
      shardPalette: ['#10b981', '#34d399', '#fbbf24', '#fef08a', '#ffffff'],
      shatterLabel: sanitizeStoryText('2027 MEDALLION SHATTERED!'),
    },
  },

  // --- 7. NATION / TEAM FLAGS (FREE / 100 / 200 / 300 GOLD) ---
  {
    id: 'flag_holiday_cup_banner',
    category: 'flag',
    name: 'HOLIDAY CUP BANNER',
    price: 0,
    tierAccent: 'crimson',
    flag: {
      style: 'HOLIDAY_CUP_BANNER',
      primary: '#0f172a',
      secondary: '#ef4444',
      accent: '#fbbf24',
    },
  },
  {
    id: 'flag_alpine_crest',
    category: 'flag',
    name: 'ALPINE CREST FLAG',
    price: 100,
    tierAccent: 'cyan',
    flag: {
      style: 'ALPINE_CREST',
      primary: '#0284c7',
      secondary: '#ffffff',
      accent: '#10b981',
    },
  },
  {
    id: 'flag_northern_lights',
    category: 'flag',
    name: 'NORTHERN LIGHTS FLAG',
    price: 200,
    tierAccent: 'emerald',
    flag: {
      style: 'NORTHERN_LIGHTS',
      primary: '#1e1b4b',
      secondary: '#10b981',
      accent: '#38bdf8',
    },
  },
  {
    id: 'flag_champion_star_2027',
    category: 'flag',
    name: '2027 CHAMPION STAR FLAG',
    price: 300,
    tierAccent: 'gold',
    flag: {
      style: 'CHAMPION_STAR_2027',
      primary: '#0f172a',
      secondary: '#fbbf24',
      accent: '#ef4444',
    },
  },

  // --- 8. SESSION 5: 10 ANIMATED SIDELINE MASCOTS (FREE TO 2500 GOLD + CLEAR SEASON 20) ---
  ...SIDELINE_MASCOTS.map(
    (m): CosmeticItem => ({
      id: m.id,
      category: 'mascot',
      name: m.name,
      price: m.price,
      unlockOnlyByReward: m.unlockOnlyByReward,
      unlockRequirementLabel: m.unlockRequirementLabel,
      tierAccent: m.tierAccent,
      mascot: m,
    }),
  ),

  // --- 9. SESSION 6C: 10 GOAL EXPLOSIONS (FREE TO 2,800 GOLD — COMPLETING 110 UNLOCKABLES!) ---
  ...GOAL_EXPLOSIONS.map(
    (exp): CosmeticItem => ({
      id: exp.id,
      category: 'explosion',
      name: exp.name,
      description: exp.description,
      price: exp.price,
      tierAccent: exp.tierAccent,
      explosion: exp,
    }),
  ),
] as const;

// Session 13: Authoritative 5-Tier Economy Rebalance across all 110 unlockables
// (preserving 100% of existing item IDs, starter FREE items & Season 5/10/15/20 Exclusives!)
const CATEGORY_TOTALS = new Map<CosmeticCategoryId, number>();
for (let i = 0; i < RAW_COSMETIC_CATALOG.length; i++) {
  const cat = RAW_COSMETIC_CATALOG[i].category;
  CATEGORY_TOTALS.set(cat, (CATEGORY_TOTALS.get(cat) ?? 0) + 1);
}
const CATEGORY_RUNNING_IDX = new Map<CosmeticCategoryId, number>();

export const COSMETIC_CATALOG: readonly CosmeticItem[] =
  RAW_COSMETIC_CATALOG.map((item): CosmeticItem => {
    const slotIdx = CATEGORY_RUNNING_IDX.get(item.category) ?? 0;
    CATEGORY_RUNNING_IDX.set(item.category, slotIdx + 1);
    const totalInCat = CATEGORY_TOTALS.get(item.category) ?? 15;
    const isReward = Boolean(item.unlockOnlyByReward);
    const balancedPrice = getBalancedItemPrice(slotIdx, totalInCat, isReward);
    const economyTier = getTierForSlotIndex(slotIdx, totalInCat, isReward);
    return {
      ...item,
      name: sanitizeStoryText(item.name),
      description: item.description
        ? sanitizeStoryText(item.description)
        : undefined,
      unlockRequirementLabel: item.unlockRequirementLabel
        ? sanitizeStoryText(item.unlockRequirementLabel)
        : undefined,
      price: balancedPrice,
      economyTier,
    };
  });

export function getItemEconomyTier(item: CosmeticItem): EconomyTierId {
  return item.economyTier ?? (item.unlockOnlyByReward ? 5 : 1);
}

export const STARTER_EQUIPPED: EquippedLoadout = {
  jersey: 'jersey_classic_red_white',
  hat: 'hat_headband',
  ball: 'ball_classic_snowball',
  goalie: 'alpine_keeper',
  stadium: 'alpine_morning',
  ornament: 'bell_and_bauble',
  mascot: DEFAULT_MASCOT_ID,
  explosion: DEFAULT_GOAL_EXPLOSION_ID,
  flag: 'flag_holiday_cup_banner',
};

export const STARTER_UNLOCKED_IDS: readonly string[] = COSMETIC_CATALOG.filter(
  (item) => item.price === 0 && !item.unlockOnlyByReward,
).map((item) => item.id);

export const STARTER_GOLD_COINS = 100;

// Safe migration map for deprecated Phase 5A cosmetic IDs -> Phase 5B equivalents
// (Starter FREE IDs migrate cleanly to starter FREE IDs; paid unlocks migrate to their matching tier!)
const DEPRECATED_ID_MIGRATION: Readonly<Record<string, string>> = {
  // Jerseys
  jersey_crimson_striker: 'jersey_classic_red_white',
  jersey_alpine_ice: 'jersey_alpine_navy_gold',
  jersey_emerald_pine: 'jersey_emerald_elf',
  jersey_aurora_midnight: 'jersey_emerald_elf',
  jersey_royal_gold_2027: 'jersey_champ_gold_2027',
  // Headgear
  hat_santa_beanie: 'hat_headband',
  hat_elf_pom_cap: 'hat_festive_santa',
  hat_frost_antler_crown: 'hat_reindeer_antlers',
  hat_golden_top_hat: 'hat_reindeer_antlers',
  hat_champion_crown_2027: 'hat_crown_2027',
  // Balls
  ball_peppermint_swirl: 'ball_candy_cane_swirl',
  ball_glacier_crystal: 'ball_ice_crystal_orb',
  ball_aurora_plasma: 'ball_ice_crystal_orb',
  // Flags
  flag_golden_star: 'flag_holiday_cup_banner',
  flag_alpine_summit: 'flag_alpine_crest',
  flag_crimson_maple: 'flag_alpine_crest',
  flag_nordic_aurora: 'flag_northern_lights',
  flag_world_cup_2027: 'flag_champion_star_2027',
};

const CATALOG_BY_ID = new Map<string, CosmeticItem>(
  COSMETIC_CATALOG.map((item) => [item.id, item]),
);

function migrateCosmeticId(id: string): string | null {
  if (CATALOG_BY_ID.has(id)) return id;
  const mapped = DEPRECATED_ID_MIGRATION[id];
  if (mapped && CATALOG_BY_ID.has(mapped)) return mapped;
  return null;
}

export function getCosmeticById(id: string): CosmeticItem | undefined {
  return CATALOG_BY_ID.get(id);
}

export function getItemsByCategory(
  category: CosmeticCategoryId,
): CosmeticItem[] {
  return COSMETIC_CATALOG.filter((item) => item.category === category);
}

export function resolveLoadoutSpecs(loadout: EquippedLoadout): {
  jersey: JerseyVisualSpec;
  hat: HatVisualSpec;
  ball: BallVisualSpec;
  goalie: GoalieVisualSpec;
  stadium: StadiumVisualSpec;
  ornament: OrnamentVisualSpec;
  explosion: GoalExplosionSpec;
  flag: FlagVisualSpec;
} {
  const fallbackJersey = CATALOG_BY_ID.get(STARTER_EQUIPPED.jersey)!.jersey!;
  const fallbackHat = CATALOG_BY_ID.get(STARTER_EQUIPPED.hat)!.hat!;
  const fallbackBall = CATALOG_BY_ID.get(STARTER_EQUIPPED.ball)!.ball!;
  const fallbackGoalie = CATALOG_BY_ID.get(STARTER_EQUIPPED.goalie)!.goalie!;
  const fallbackStadium = CATALOG_BY_ID.get(STARTER_EQUIPPED.stadium)!.stadium!;
  const fallbackOrnament = CATALOG_BY_ID.get(STARTER_EQUIPPED.ornament)!.ornament!;
  const fallbackExplosion = CATALOG_BY_ID.get(STARTER_EQUIPPED.explosion)!.explosion!;
  const fallbackFlag = CATALOG_BY_ID.get(STARTER_EQUIPPED.flag)!.flag!;

  return {
    jersey: CATALOG_BY_ID.get(loadout.jersey)?.jersey ?? fallbackJersey,
    hat: CATALOG_BY_ID.get(loadout.hat)?.hat ?? fallbackHat,
    ball: CATALOG_BY_ID.get(loadout.ball)?.ball ?? fallbackBall,
    goalie: CATALOG_BY_ID.get(loadout.goalie)?.goalie ?? fallbackGoalie,
    stadium: CATALOG_BY_ID.get(loadout.stadium)?.stadium ?? fallbackStadium,
    ornament: CATALOG_BY_ID.get(loadout.ornament)?.ornament ?? fallbackOrnament,
    explosion: CATALOG_BY_ID.get(loadout.explosion)?.explosion ?? fallbackExplosion,
    flag: CATALOG_BY_ID.get(loadout.flag)?.flag ?? fallbackFlag,
  };
}

// ============================================================================
// SAFE PERSISTENCE FACADE (Delegates 100% to centralized multi-profile SaveVault)
// ============================================================================

const CURRENT_SCHEMA_VERSION = 5;

function resolveEquippedFromProfile(profile: ProfileSave): EquippedLoadout {
  const unlockSet = new Set<string>([
    ...STARTER_UNLOCKED_IDS,
    ...profile.unlockedIds,
  ]);
  const result: EquippedLoadout = {...STARTER_EQUIPPED};
  (
    [
      'jersey',
      'hat',
      'ball',
      'goalie',
      'stadium',
      'ornament',
      'mascot',
      'explosion',
      'flag',
    ] as const
  ).forEach((cat) => {
    const candidate =
      cat === 'explosion'
        ? profile.equippedExplosion || profile.equipped.explosion
        : profile.equipped[cat];
    if (typeof candidate === 'string') {
      const migrated = migrateCosmeticId(candidate);
      if (
        migrated &&
        unlockSet.has(migrated) &&
        CATALOG_BY_ID.get(migrated)?.category === cat
      ) {
        result[cat] = migrated;
      }
    }
  });
  return result;
}

function profileToLockerSaveData(profile: ProfileSave): LockerSaveData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    goldCoins: profile.goldCoins,
    unlockedItems: [...profile.unlockedIds],
    equipped: resolveEquippedFromProfile(profile),
    skillLevels: {...profile.skillLevels},
    cupTrophies: profile.cupTrophies,
    bestEndlessScore: profile.bestEndlessScore,
    bestScore: profile.bestScore,
    bestStreak: profile.bestStreak,
  };
}

class LockerRoomPersistenceManager {
  private listeners = new Set<(data: LockerSaveData) => void>();

  constructor() {
    saveVault.subscribe(() => {
      const snap = this.getSnapshot();
      this.listeners.forEach((fn) => fn(snap));
    });
  }

  /**
   * Reconciles cloud save JSON from `ytgame.game.loadData()` via `SaveVault`
   * highest-progress resolution without ever dropping progress or unknown fields.
   */
  mergeCloudSave(rawCloudJson: string | null | undefined): LockerSaveData {
    saveVault.reconcileCloudSave(rawCloudJson);
    return this.getSnapshot();
  }

  getSnapshot(): LockerSaveData {
    return profileToLockerSaveData(saveVault.getActiveProfile());
  }

  subscribe(listener: (data: LockerSaveData) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  isUnlocked(itemId: string): boolean {
    const item = CATALOG_BY_ID.get(itemId);
    if (!item) return false;
    return (
      (item.price === 0 && !item.unlockOnlyByReward) ||
      saveVault.getActiveProfile().unlockedIds.includes(itemId)
    );
  }

  isEquipped(itemId: string): boolean {
    const item = CATALOG_BY_ID.get(itemId);
    if (!item) return false;
    return this.getSnapshot().equipped[item.category] === itemId;
  }

  addGold(amount: number): LockerSaveData {
    if (!Number.isFinite(amount) || amount <= 0) return this.getSnapshot();
    saveVault.addGold(Math.round(amount), true);
    return this.getSnapshot();
  }

  incrementCupTrophies(): LockerSaveData {
    saveVault.incrementCupTrophies();
    return this.getSnapshot();
  }

  recordRunScores(
    score: number,
    streak: number,
    isEndlessMode: boolean,
  ): LockerSaveData {
    saveVault.recordRunScores(score, streak, isEndlessMode, false);
    return this.getSnapshot();
  }

  flushSave(): LockerSaveData {
    saveVault.save({immediateCloud: true, notifyIndicator: true});
    return this.getSnapshot();
  }

  equipItem(itemId: string): {ok: boolean; data: LockerSaveData} {
    const item = CATALOG_BY_ID.get(itemId);
    if (!item || !this.isUnlocked(itemId)) {
      return {ok: false, data: this.getSnapshot()};
    }
    if (this.isEquipped(itemId)) {
      return {ok: true, data: this.getSnapshot()};
    }
    saveVault.equipCosmetic(item.category, itemId);
    return {ok: true, data: this.getSnapshot()};
  }

  purchaseAndEquipItem(itemId: string): {
    status:
      | 'PURCHASED'
      | 'ALREADY_OWNED'
      | 'INSUFFICIENT_GOLD'
      | 'LOCKED_REWARD'
      | 'INVALID';
    data: LockerSaveData;
  } {
    const item = CATALOG_BY_ID.get(itemId);
    if (!item) {
      return {status: 'INVALID', data: this.getSnapshot()};
    }
    if (this.isUnlocked(itemId)) {
      this.equipItem(itemId);
      return {status: 'ALREADY_OWNED', data: this.getSnapshot()};
    }
    if (item.unlockOnlyByReward) {
      return {status: 'LOCKED_REWARD', data: this.getSnapshot()};
    }
    const res = saveVault.unlockAndEquipCosmetic(
      item.category,
      itemId,
      item.price,
    );
    if (!res.ok) {
      return {status: 'INSUFFICIENT_GOLD', data: this.getSnapshot()};
    }
    return {status: 'PURCHASED', data: this.getSnapshot()};
  }
}

export const lockerStore = new LockerRoomPersistenceManager();
