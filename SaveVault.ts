// ============================================================================
// SESSION 0: FUTURE-PROOF VERSIONED SAVE ENGINE (SaveVault) & MULTI-PROFILE
// PERSISTENCE + CROSS-DEVICE COMPRESSED BASE64 SAVE CODE TRANSFER
// ============================================================================
// - schemaVersion: 1 (engineered for non-destructive forward migration to v2/v3+)
// - 3 Switchable Profiles (SLOT 1, SLOT 2, SLOT 3) with extensible fields
// - Dual-Slot Corruption Guard: SSS_2027_SAVE_PRIMARY + SSS_2027_SAVE_BACKUP
// - In-memory fallback for restricted WebViews + YouTube Playables Cloud Sync
// - Highest-Progress Startup Resolution (totalPlaytimeSec + totalGoals + lastSavedAt)
// - Self-contained SSS1: Save Code encoder/decoder with FNV-1a integrity checksum
// ============================================================================

import {
  getSoundtrackByIndex,
  getTrackIndexById,
  isValidTrackSelectionId,
  SOUNDTRACK_TRACKS,
} from './SoundtrackCatalog';
import {isValidDateKey} from './src/game/EconomySystem';
import {
  DEFAULT_DOMINANT_FOOT,
  DominantFoot,
  isValidDominantFoot,
} from './src/game/FootballPhysics2D';
import {
  computeRetroactiveEarnedReelIds,
  getGrandEndingIdForSeason,
  isValidTheaterReelId,
} from './src/game/MovieTheaterData';
import {ytPlayables} from './YTPlayablesBridge';

export type {DominantFoot};
export {DEFAULT_DOMINANT_FOOT};
export type ProfileSlotIndex = 0 | 1 | 2;
export const DEFAULT_SELECTED_TRACK_ID = 'auto';
export const DEFAULT_MUSIC_ENABLED = true;
export const DEFAULT_SFX_ENABLED = true;
export const DEFAULT_MUSIC_VOLUME = 0.8;
export const DEFAULT_SFX_VOLUME = 1.0;
export const DEFAULT_SELECTED_TRACK_INDEX = 0;
export const DEFAULT_WINGMAN_ASSIST_ENABLED = true;
export const DEFAULT_FAN_MORALE = 50;
export const DEFAULT_NEXT_MATCH_SKILL_BOOST = false;
export const DEFAULT_INTERVIEWS_COMPLETED = 0;
export const DEFAULT_BEST_CONE_DRILL_SCORE = 0;
export const DEFAULT_CHARITY_STARS = 0;
export const DEFAULT_BEST_DANCE_SCORE = 0;
export const DEFAULT_BEST_CHARITY_SCORE = 0;

const TROPHY_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

export function formatTrophyEarnedDate(timestampMs = Date.now()): string {
  const d = new Date(Number.isFinite(timestampMs) ? timestampMs : Date.now());
  const mon = TROPHY_MONTHS[d.getMonth()] ?? 'DEC';
  const day = String(d.getDate()).padStart(2, '0');
  const yr = d.getFullYear();
  return `${mon} ${day} ${yr}`;
}

function sanitizeTrophyDateValue(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/[\u2014\u2013\-*]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
    .slice(0, 18);
  return cleaned.length > 0 ? cleaned : null;
}

function applyRetroactiveTrophyDates(
  dates: Record<string, string>,
  params: {
    storyCompleted: boolean;
    holidayCupWon: boolean;
    cupTrophies: number;
    careerStars: Readonly<Record<string, number>>;
    claimedCareerBonuses: ReadonlySet<string>;
    currentCareerEpisode: number;
  },
): void {
  if (params.storyCompleted && !dates.road_to_2027) {
    dates.road_to_2027 = 'EARNED';
  }
  if ((params.holidayCupWon || params.cupTrophies > 0) && !dates.holiday_cup_2027) {
    dates.holiday_cup_2027 = 'EARNED';
  }
  for (let season = 1; season <= 20; season++) {
    const pad = String(season).padStart(2, '0');
    const trophyKey = `season_${pad}`;
    const finaleKey = `S${pad}E20`;
    const minNextIndex = season * 20 + 1;
    const cleared =
      (params.careerStars[finaleKey] ?? 0) > 0 ||
      params.claimedCareerBonuses.has(finaleKey) ||
      (minNextIndex <= 400 && params.currentCareerEpisode >= minNextIndex);
    if (cleared && !dates[trophyKey]) {
      dates[trophyKey] = 'EARNED';
    }
  }
}

function clampFanMorale(v: unknown, fallback = DEFAULT_FAN_MORALE): number {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }
  return fallback;
}

function clampUnitVolume(v: unknown, fallback: number): number {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return Math.max(0, Math.min(1, Math.round(v * 100) / 100));
  }
  return fallback;
}

function clampTrackIndex(v: unknown, fallback: number): number {
  if (typeof v === 'number' && Number.isFinite(v)) {
    const maxIdx = Math.max(0, SOUNDTRACK_TRACKS.length - 1);
    return Math.max(0, Math.min(maxIdx, Math.floor(v)));
  }
  return fallback;
}

export const SAVE_VAULT_SCHEMA_VERSION = 1;
export const SAVE_KEY_PRIMARY = 'SSS_2027_SAVE_PRIMARY';
export const SAVE_KEY_BACKUP = 'SSS_2027_SAVE_BACKUP';

// Legacy Phase 1-6 storage keys migrated non-destructively into SLOT 1 (profiles[0])
const LEGACY_PROFILE_STORAGE_KEY = 'stickman_snowball_strikers_profile_v1';
const LEGACY_BEST_STORAGE_KEY = 'stickman_snowball_strikers_best_v1';
const LEGACY_AUDIO_STORAGE_KEY = 'stickman_snowball_strikers_audio_v1';

export const VAULT_STARTER_GOLD = 100;

export const DEFAULT_VAULT_EXPLOSION_ID = 'classic_snow_burst';

export const VAULT_STARTER_EQUIPPED: Readonly<Record<string, string>> = {
  jersey: 'jersey_classic_red_white',
  hat: 'hat_headband',
  ball: 'ball_classic_snowball',
  goalie: 'alpine_keeper',
  stadium: 'alpine_morning',
  ornament: 'bell_and_bauble',
  flag: 'flag_holiday_cup_banner',
  mascot: 'pip_penguin',
  explosion: DEFAULT_VAULT_EXPLOSION_ID,
};

export const VAULT_STARTER_UNLOCKED_IDS: readonly string[] = [
  'jersey_classic_red_white',
  'hat_headband',
  'ball_classic_snowball',
  'alpine_keeper',
  'alpine_morning',
  'bell_and_bauble',
  'flag_holiday_cup_banner',
  'pip_penguin',
  DEFAULT_VAULT_EXPLOSION_ID,
];

// Session 6B: Free Season Milestone Exclusives (auto-unlocked on Finale clear & retroactively on profile load!)
export const SEASON_MILESTONE_UNLOCKS: ReadonlyArray<{
  episodeId: string;
  season: number;
  minNextEpisodeIndex: number;
  unlockIds: readonly string[];
  displayLabel: string;
}> = [
  {
    episodeId: 'S05E20',
    season: 5,
    minNextEpisodeIndex: 101,
    unlockIds: ['jersey_toymaker_royal'],
    displayLabel: 'TOYMAKER ROYAL KIT',
  },
  {
    episodeId: 'S10E20',
    season: 10,
    minNextEpisodeIndex: 201,
    unlockIds: ['hat_aurora_spirit_crown'],
    displayLabel: 'AURORA SPIRIT CROWN',
  },
  {
    episodeId: 'S15E20',
    season: 15,
    minNextEpisodeIndex: 301,
    unlockIds: ['ball_timekeeper_chrono'],
    displayLabel: 'TIMEKEEPER CHRONO BALL',
  },
  {
    episodeId: 'S20E20',
    season: 20,
    minNextEpisodeIndex: 401,
    unlockIds: ['eternal_2027_citadel', 'mascot_2027_golden_dragon'],
    displayLabel: 'ETERNAL 2027 CITADEL',
  },
];

function applyRetroactiveSeasonMilestoneUnlocks(
  unlockSet: Set<string>,
  careerStars: Readonly<Record<string, number>>,
  currentCareerEpisode: number,
  claimedCareerBonuses: ReadonlySet<string>,
): void {
  for (const m of SEASON_MILESTONE_UNLOCKS) {
    const cleared =
      (careerStars[m.episodeId] ?? 0) > 0 ||
      claimedCareerBonuses.has(m.episodeId) ||
      (m.minNextEpisodeIndex <= 400 &&
        currentCareerEpisode >= m.minNextEpisodeIndex);
    if (cleared) {
      for (const id of m.unlockIds) {
        unlockSet.add(id);
      }
    }
  }
}

// Non-destructive migration map for deprecated Phase 5A cosmetic IDs -> Phase 5B equivalents
const DEPRECATED_COSMETIC_ID_MAP: Readonly<Record<string, string>> = {
  jersey_crimson_striker: 'jersey_classic_red_white',
  jersey_alpine_ice: 'jersey_alpine_navy_gold',
  jersey_emerald_pine: 'jersey_emerald_elf',
  jersey_aurora_midnight: 'jersey_emerald_elf',
  jersey_royal_gold_2027: 'jersey_champ_gold_2027',
  hat_santa_beanie: 'hat_headband',
  hat_elf_pom_cap: 'hat_festive_santa',
  hat_frost_antler_crown: 'hat_reindeer_antlers',
  hat_golden_top_hat: 'hat_reindeer_antlers',
  hat_champion_crown_2027: 'hat_crown_2027',
  ball_peppermint_swirl: 'ball_candy_cane_swirl',
  ball_glacier_crystal: 'ball_ice_crystal_orb',
  ball_aurora_plasma: 'ball_ice_crystal_orb',
  flag_golden_star: 'flag_holiday_cup_banner',
  flag_alpine_summit: 'flag_alpine_crest',
  flag_crimson_maple: 'flag_alpine_crest',
  flag_nordic_aurora: 'flag_northern_lights',
  flag_world_cup_2027: 'flag_champion_star_2027',
};

export interface ProfileSettings {
  audioEnabled: boolean;
  musicEnabled: boolean; // Session 7B: Independent Music toggle (default true)
  sfxEnabled: boolean; // Session 7B: Independent SFX toggle (default true)
  musicVolume: number; // Session 7B: 0..1 (default 0.8)
  sfxVolume: number; // Session 7B: 0..1 (default 1.0)
  selectedTrackIndex: number; // Session 7B: 0..9 (default 0)
  northWindEnabled: boolean;
  shotAssistEnabled: boolean;
  wingmanAssistEnabled: boolean; // Session 10: Singleplayer Wingman Tactical Assist (default true)
  dominantFoot: DominantFoot; // Session 12: Selectable Dominant Foot ('left' | 'right' | 'auto', default 'auto')
  selectedTrackId: string; // Session 7A/7B: 'auto' or any of the 10 procedural soundtrack IDs
  [futureKey: string]: unknown;
}

export interface ProfileSave {
  slotIndex: ProfileSlotIndex;
  strikerName: string;
  goldCoins: number;
  bestScore: number;
  bestEndlessScore: number;
  bestStreak: number;
  bestEndlessStreak: number; // Session 14C: Synced cleanly with bestStreak for Trophy Room stats
  totalGoals: number;
  totalGoalsScored: number; // Session 14C: Synced cleanly with totalGoals across all 4 modes
  totalPlaytimeSec: number;
  cupTrophies: number;
  holidayCupWon: boolean; // Session 14C: True when Stage 5 2027 Holiday Cup Final has been won
  trophyEarnedDates: Record<string, string>; // Session 14C: Zero-hyphen earned dates for all 22 trophies
  storyChapterUnlocked: number; // Session 3 ROAD TO 2027 (1..5)
  storyCompleted: boolean; // Session 3 ROAD TO 2027 completed flag
  storyFinaleRewardClaimed: boolean; // Guards +500 Gold first-completion bonus
  unlockedIds: string[];
  equipped: Record<string, string>;
  equippedExplosion: string; // Session 6C: Goal Explosion net-burst effect (synced with equipped.explosion)
  selectedTrackId: string; // Session 7A/7B: Soundtrack selection synced cleanly with settings.selectedTrackId
  musicEnabled: boolean; // Session 7B: Synced with settings.musicEnabled
  sfxEnabled: boolean; // Session 7B: Synced with settings.sfxEnabled
  musicVolume: number; // Session 7B: 0..1 synced with settings.musicVolume
  sfxVolume: number; // Session 7B: 0..1 synced with settings.sfxVolume
  selectedTrackIndex: number; // Session 7B: 0..9 synced with settings.selectedTrackIndex
  wingmanAssistEnabled: boolean; // Session 10: Synced with settings.wingmanAssistEnabled (default true)
  dominantFoot: DominantFoot; // Session 12: Synced with settings.dominantFoot (default 'auto')
  levelStars: Record<string, number>;
  careerStars: Record<string, number>; // Session 4A: { "S01E01": 3, ... }
  currentCareerEpisode: number; // Session 4A: highest unlocked Career episode (1..400)
  claimedCareerBonuses: string[]; // Session 4B-1/4B-2: idempotent first-clear bonus flags (e.g. "S05E20", "S10E20")
  skillLevels: Record<string, number>; // Session 5: 12 Pro Striker Skills (Levels 1..10)
  careerEpisodesSinceRewind: number; // Session 5: Clockwork Soldier Career clear counter (0..4)
  clockworkRewindCharges: number; // Session 5: Earned Clockwork Soldier free Holiday Rewind charges
  lastDailyChallengeDate: string; // Session 13: Calendar date key ('YYYYMMDD') guarding +250G Daily Challenge first clear
  fanMorale: number; // Session 14A: Clubhouse Fan Morale (0..100, default 50)
  nextMatchSkillBoost: boolean; // Session 14A: +15% Pro Skill Boost active for next match (default false)
  interviewsCompleted: number; // Session 14A: Completed Media Interview sessions (default 0)
  bestConeDrillScore: number; // Session 14A: Highest Skill Cone Drill score (default 0)
  charityStars: number; // Session 14B: Cumulative Charity Stars earned from Room 04 (default 0)
  bestDanceScore: number; // Session 14B: Highest Victory Dance Floor score in Room 03 (default 0)
  bestCharityScore: number; // Session 14B: Most gifts delivered in a Room 04 round (default 0)
  unlockedReels: string[]; // Session 15A: Progression-unlocked Movie Theater reels & Grand Endings
  watchedReels: string[]; // Session 15A: Movie Theater reels already watched by player
  settings: ProfileSettings;
  lastSavedAt: number;
  extra?: Record<string, unknown>;
}

export interface SaveVaultData {
  schemaVersion: number;
  activeSlot: ProfileSlotIndex;
  lastSavedAt: number;
  profiles: [ProfileSave, ProfileSave, ProfileSave];
  extra?: Record<string, unknown>;
}

interface StoredVaultEnvelope {
  v: number;
  sig: string;
  data: SaveVaultData;
}

// ============================================================================
// SAFE STORAGE + IN-MEMORY FALLBACK (Restricted WebView / Sandboxed Iframe Safe)
// ============================================================================

const memoryStore = new Map<string, string>();

function safeGetItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // Restricted WebView / blocked storage -> fall back to in-memory map
  }
  return memoryStore.get(key) ?? null;
}

function safeSetItem(key: string, value: string): boolean {
  memoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return true;
    }
  } catch {
    // Quota exceeded or restricted WebView -> in-memory map holds latest valid state
  }
  return false;
}

// ============================================================================
// INTEGRITY CHECKSUM (Deterministic 32-bit FNV-1a Hex Signature)
// ============================================================================

function computeChecksumHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

// ============================================================================
// HELPERS & FORMATTING
// ============================================================================

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Hotfix 16A: Strict numeric sanitization guardrail ensuring NaN, Infinity, or
 * negative values can NEVER corrupt persisted SaveVault counters.
 */
export function clampFinite(
  v: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, v));
}

export function sanitizeNonNegInt(
  v: unknown,
  fallback = 0,
  max = 999_999_999,
): number {
  const safeFallback =
    typeof fallback === 'number' && Number.isFinite(fallback)
      ? Math.max(0, Math.floor(fallback))
      : 0;
  if (typeof v !== 'number' || !Number.isFinite(v)) {
    return safeFallback;
  }
  return Math.max(0, Math.min(max, Math.floor(v)));
}

function safeNonNegInt(v: unknown, fallback: number): number {
  return sanitizeNonNegInt(v, fallback);
}

function safeNonNegFloat(v: unknown, fallback: number): number {
  return clampFinite(v, 0, 1e12, Math.max(0, fallback));
}

function sanitizeProfileNumericsInPlace(p: ProfileSave): void {
  p.goldCoins = sanitizeNonNegInt(p.goldCoins, VAULT_STARTER_GOLD);
  p.bestEndlessScore = sanitizeNonNegInt(p.bestEndlessScore, 0);
  p.bestScore = Math.max(
    sanitizeNonNegInt(p.bestScore, 0),
    p.bestEndlessScore,
  );
  const maxStreak = Math.max(
    sanitizeNonNegInt(p.bestStreak, 0),
    sanitizeNonNegInt(p.bestEndlessStreak, 0),
  );
  p.bestStreak = maxStreak;
  p.bestEndlessStreak = maxStreak;
  const maxGoals = Math.max(
    sanitizeNonNegInt(p.totalGoals, 0),
    sanitizeNonNegInt(p.totalGoalsScored, 0),
  );
  p.totalGoals = maxGoals;
  p.totalGoalsScored = maxGoals;
  p.totalPlaytimeSec = clampFinite(p.totalPlaytimeSec, 0, 1e10, 0);
  p.cupTrophies = sanitizeNonNegInt(p.cupTrophies, 0, 99999);
  p.storyChapterUnlocked = clampFinite(
    Math.floor(p.storyChapterUnlocked),
    1,
    5,
    1,
  );
  p.currentCareerEpisode = clampFinite(
    Math.floor(p.currentCareerEpisode),
    1,
    400,
    1,
  );
  p.fanMorale = clampFanMorale(p.fanMorale, DEFAULT_FAN_MORALE);
  p.interviewsCompleted = sanitizeNonNegInt(p.interviewsCompleted, 0);
  p.bestConeDrillScore = sanitizeNonNegInt(p.bestConeDrillScore, 0);
  p.charityStars = sanitizeNonNegInt(p.charityStars, 0);
  p.bestDanceScore = sanitizeNonNegInt(p.bestDanceScore, 0);
  p.bestCharityScore = sanitizeNonNegInt(p.bestCharityScore, 0);
  p.careerEpisodesSinceRewind =
    sanitizeNonNegInt(p.careerEpisodesSinceRewind, 0) % 5;
  p.clockworkRewindCharges = sanitizeNonNegInt(
    p.clockworkRewindCharges,
    0,
    20,
  );
  p.musicVolume = clampUnitVolume(p.musicVolume, DEFAULT_MUSIC_VOLUME);
  p.sfxVolume = clampUnitVolume(p.sfxVolume, DEFAULT_SFX_VOLUME);
  p.selectedTrackIndex = clampTrackIndex(
    p.selectedTrackIndex,
    DEFAULT_SELECTED_TRACK_INDEX,
  );
  if (p.settings) {
    p.settings.musicVolume = p.musicVolume;
    p.settings.sfxVolume = p.sfxVolume;
    p.settings.selectedTrackIndex = p.selectedTrackIndex;
  }
  p.lastSavedAt = sanitizeNonNegInt(p.lastSavedAt, 0, Number.MAX_SAFE_INTEGER);

  if (p.skillLevels && typeof p.skillLevels === 'object') {
    for (const [k, val] of Object.entries(p.skillLevels)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 1) {
        delete p.skillLevels[k];
      } else {
        p.skillLevels[k] = clampFinite(Math.floor(val), 1, 10, 1);
      }
    }
  }
  if (p.careerStars && typeof p.careerStars === 'object') {
    for (const [k, val] of Object.entries(p.careerStars)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
        delete p.careerStars[k];
      } else {
        p.careerStars[k] = clampFinite(Math.floor(val), 1, 3, 1);
      }
    }
  }
  if (p.levelStars && typeof p.levelStars === 'object') {
    for (const [k, val] of Object.entries(p.levelStars)) {
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
        delete p.levelStars[k];
      } else {
        p.levelStars[k] = sanitizeNonNegInt(val, 0, 3);
      }
    }
  }
}

export function sanitizeStrikerName(
  raw: unknown,
  slotIndex: ProfileSlotIndex,
): string {
  const fallback = `STRIKER ${slotIndex + 1}`;
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[\u2014\u2013\-*_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[^a-zA-Z0-9 '.!]/g, '')
    .trim()
    .toUpperCase()
    .slice(0, 14);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function computeCareerModeStars(profile: ProfileSave): number {
  let total = 0;
  if (profile.careerStars && typeof profile.careerStars === 'object') {
    for (const val of Object.values(profile.careerStars)) {
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        total += Math.min(3, Math.floor(val));
      }
    }
  }
  return Math.min(1200, total);
}

export function computeCareerStars(profile: ProfileSave): number {
  let stageStars = 0;
  if (profile.levelStars && typeof profile.levelStars === 'object') {
    for (const val of Object.values(profile.levelStars)) {
      if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
        stageStars += Math.floor(val);
      }
    }
  }
  const seasonCareerStars = computeCareerModeStars(profile);
  const trophyBonus = Math.max(0, Math.floor(profile.cupTrophies || 0)) * 3;
  return stageStars + seasonCareerStars + trophyBonus;
}

export function formatPlaytimeHHMM(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const totalMinutes = Math.floor(safe / 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function formatPlaytimeReadable(totalSeconds: number): string {
  const safe = Math.max(
    0,
    Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0),
  );
  const totalMinutes = Math.floor(safe / 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}H ${String(mins).padStart(2, '0')}M`;
  }
  return `${mins}M`;
}

export function createDefaultProfile(slotIndex: ProfileSlotIndex): ProfileSave {
  return {
    slotIndex,
    strikerName: `STRIKER ${slotIndex + 1}`,
    goldCoins: VAULT_STARTER_GOLD,
    bestScore: 0,
    bestEndlessScore: 0,
    bestStreak: 0,
    bestEndlessStreak: 0,
    totalGoals: 0,
    totalGoalsScored: 0,
    totalPlaytimeSec: 0,
    cupTrophies: 0,
    holidayCupWon: false,
    trophyEarnedDates: {},
    storyChapterUnlocked: 1,
    storyCompleted: false,
    storyFinaleRewardClaimed: false,
    unlockedIds: [...VAULT_STARTER_UNLOCKED_IDS],
    equipped: {...VAULT_STARTER_EQUIPPED},
    equippedExplosion: DEFAULT_VAULT_EXPLOSION_ID,
    selectedTrackId: DEFAULT_SELECTED_TRACK_ID,
    musicEnabled: DEFAULT_MUSIC_ENABLED,
    sfxEnabled: DEFAULT_SFX_ENABLED,
    musicVolume: DEFAULT_MUSIC_VOLUME,
    sfxVolume: DEFAULT_SFX_VOLUME,
    selectedTrackIndex: DEFAULT_SELECTED_TRACK_INDEX,
    wingmanAssistEnabled: DEFAULT_WINGMAN_ASSIST_ENABLED,
    dominantFoot: DEFAULT_DOMINANT_FOOT,
    levelStars: {},
    careerStars: {},
    currentCareerEpisode: 1,
    claimedCareerBonuses: [],
    skillLevels: {},
    careerEpisodesSinceRewind: 0,
    clockworkRewindCharges: 0,
    lastDailyChallengeDate: '',
    fanMorale: DEFAULT_FAN_MORALE,
    nextMatchSkillBoost: DEFAULT_NEXT_MATCH_SKILL_BOOST,
    interviewsCompleted: DEFAULT_INTERVIEWS_COMPLETED,
    bestConeDrillScore: DEFAULT_BEST_CONE_DRILL_SCORE,
    charityStars: DEFAULT_CHARITY_STARS,
    bestDanceScore: DEFAULT_BEST_DANCE_SCORE,
    bestCharityScore: DEFAULT_BEST_CHARITY_SCORE,
    unlockedReels: [],
    watchedReels: [],
    settings: {
      audioEnabled: true,
      musicEnabled: DEFAULT_MUSIC_ENABLED,
      sfxEnabled: DEFAULT_SFX_ENABLED,
      musicVolume: DEFAULT_MUSIC_VOLUME,
      sfxVolume: DEFAULT_SFX_VOLUME,
      selectedTrackIndex: DEFAULT_SELECTED_TRACK_INDEX,
      northWindEnabled: false,
      shotAssistEnabled: true,
      wingmanAssistEnabled: DEFAULT_WINGMAN_ASSIST_ENABLED,
      dominantFoot: DEFAULT_DOMINANT_FOOT,
      selectedTrackId: DEFAULT_SELECTED_TRACK_ID,
    },
    lastSavedAt: 0,
  };
}

export function createDefaultVault(): SaveVaultData {
  return {
    schemaVersion: SAVE_VAULT_SCHEMA_VERSION,
    activeSlot: 0,
    lastSavedAt: 0,
    profiles: [
      createDefaultProfile(0),
      createDefaultProfile(1),
      createDefaultProfile(2),
    ],
  };
}

function cloneProfile(p: ProfileSave): ProfileSave {
  const cloned: ProfileSave = {
    slotIndex: p.slotIndex,
    strikerName: p.strikerName,
    goldCoins: p.goldCoins,
    bestScore: p.bestScore,
    bestEndlessScore: p.bestEndlessScore,
    bestStreak: p.bestStreak,
    bestEndlessStreak: Math.max(p.bestEndlessStreak ?? 0, p.bestStreak ?? 0),
    totalGoals: Math.max(p.totalGoals ?? 0, p.totalGoalsScored ?? 0),
    totalGoalsScored: Math.max(p.totalGoalsScored ?? 0, p.totalGoals ?? 0),
    totalPlaytimeSec: p.totalPlaytimeSec,
    cupTrophies: p.cupTrophies,
    holidayCupWon: Boolean(p.holidayCupWon || p.cupTrophies > 0),
    trophyEarnedDates: {...(p.trophyEarnedDates ?? {})},
    storyChapterUnlocked: p.storyChapterUnlocked,
    storyCompleted: p.storyCompleted,
    storyFinaleRewardClaimed: p.storyFinaleRewardClaimed,
    unlockedIds: [...p.unlockedIds],
    equipped: {...p.equipped},
    equippedExplosion: p.equippedExplosion || p.equipped.explosion || DEFAULT_VAULT_EXPLOSION_ID,
    selectedTrackId: isValidTrackSelectionId(p.selectedTrackId)
      ? p.selectedTrackId
      : isValidTrackSelectionId(p.settings?.selectedTrackId)
        ? p.settings.selectedTrackId
        : DEFAULT_SELECTED_TRACK_ID,
    musicEnabled:
      typeof p.musicEnabled === 'boolean'
        ? p.musicEnabled
        : typeof p.settings?.musicEnabled === 'boolean'
          ? p.settings.musicEnabled
          : DEFAULT_MUSIC_ENABLED,
    sfxEnabled:
      typeof p.sfxEnabled === 'boolean'
        ? p.sfxEnabled
        : typeof p.settings?.sfxEnabled === 'boolean'
          ? p.settings.sfxEnabled
          : DEFAULT_SFX_ENABLED,
    musicVolume: clampUnitVolume(
      p.musicVolume ?? p.settings?.musicVolume,
      DEFAULT_MUSIC_VOLUME,
    ),
    sfxVolume: clampUnitVolume(
      p.sfxVolume ?? p.settings?.sfxVolume,
      DEFAULT_SFX_VOLUME,
    ),
    selectedTrackIndex: clampTrackIndex(
      p.selectedTrackIndex ?? p.settings?.selectedTrackIndex,
      DEFAULT_SELECTED_TRACK_INDEX,
    ),
    wingmanAssistEnabled:
      typeof p.wingmanAssistEnabled === 'boolean'
        ? p.wingmanAssistEnabled
        : typeof p.settings?.wingmanAssistEnabled === 'boolean'
          ? p.settings.wingmanAssistEnabled
          : DEFAULT_WINGMAN_ASSIST_ENABLED,
    dominantFoot: isValidDominantFoot(p.dominantFoot)
      ? p.dominantFoot
      : isValidDominantFoot(p.settings?.dominantFoot)
        ? p.settings.dominantFoot
        : DEFAULT_DOMINANT_FOOT,
    levelStars: {...p.levelStars},
    careerStars: {...p.careerStars},
    currentCareerEpisode: p.currentCareerEpisode,
    claimedCareerBonuses: [...p.claimedCareerBonuses],
    skillLevels: {...p.skillLevels},
    careerEpisodesSinceRewind: p.careerEpisodesSinceRewind,
    clockworkRewindCharges: p.clockworkRewindCharges,
    lastDailyChallengeDate: isValidDateKey(p.lastDailyChallengeDate)
      ? p.lastDailyChallengeDate
      : '',
    fanMorale: clampFanMorale(p.fanMorale, DEFAULT_FAN_MORALE),
    nextMatchSkillBoost: Boolean(p.nextMatchSkillBoost),
    interviewsCompleted: safeNonNegInt(
      p.interviewsCompleted,
      DEFAULT_INTERVIEWS_COMPLETED,
    ),
    bestConeDrillScore: safeNonNegInt(
      p.bestConeDrillScore,
      DEFAULT_BEST_CONE_DRILL_SCORE,
    ),
    charityStars: safeNonNegInt(p.charityStars, DEFAULT_CHARITY_STARS),
    bestDanceScore: safeNonNegInt(p.bestDanceScore, DEFAULT_BEST_DANCE_SCORE),
    bestCharityScore: safeNonNegInt(
      p.bestCharityScore,
      DEFAULT_BEST_CHARITY_SCORE,
    ),
    unlockedReels: Array.isArray(p.unlockedReels) ? [...p.unlockedReels] : [],
    watchedReels: Array.isArray(p.watchedReels) ? [...p.watchedReels] : [],
    settings: {
      ...p.settings,
      musicEnabled:
        typeof p.settings?.musicEnabled === 'boolean'
          ? p.settings.musicEnabled
          : typeof p.musicEnabled === 'boolean'
            ? p.musicEnabled
            : DEFAULT_MUSIC_ENABLED,
      sfxEnabled:
        typeof p.settings?.sfxEnabled === 'boolean'
          ? p.settings.sfxEnabled
          : typeof p.sfxEnabled === 'boolean'
            ? p.sfxEnabled
            : DEFAULT_SFX_ENABLED,
      musicVolume: clampUnitVolume(
        p.settings?.musicVolume ?? p.musicVolume,
        DEFAULT_MUSIC_VOLUME,
      ),
      sfxVolume: clampUnitVolume(
        p.settings?.sfxVolume ?? p.sfxVolume,
        DEFAULT_SFX_VOLUME,
      ),
      selectedTrackIndex: clampTrackIndex(
        p.settings?.selectedTrackIndex ?? p.selectedTrackIndex,
        DEFAULT_SELECTED_TRACK_INDEX,
      ),
      wingmanAssistEnabled:
        typeof p.settings?.wingmanAssistEnabled === 'boolean'
          ? p.settings.wingmanAssistEnabled
          : typeof p.wingmanAssistEnabled === 'boolean'
            ? p.wingmanAssistEnabled
            : DEFAULT_WINGMAN_ASSIST_ENABLED,
      dominantFoot: isValidDominantFoot(p.settings?.dominantFoot)
        ? p.settings.dominantFoot
        : isValidDominantFoot(p.dominantFoot)
          ? p.dominantFoot
          : DEFAULT_DOMINANT_FOOT,
      selectedTrackId: isValidTrackSelectionId(p.settings?.selectedTrackId)
        ? p.settings.selectedTrackId
        : isValidTrackSelectionId(p.selectedTrackId)
          ? p.selectedTrackId
          : DEFAULT_SELECTED_TRACK_ID,
    },
    lastSavedAt: p.lastSavedAt,
  };
  if (p.extra && Object.keys(p.extra).length > 0) {
    cloned.extra = deepCloneUnknown(p.extra) as Record<string, unknown>;
  }
  return cloned;
}

function cloneVault(v: SaveVaultData): SaveVaultData {
  const cloned: SaveVaultData = {
    schemaVersion: v.schemaVersion,
    activeSlot: v.activeSlot,
    lastSavedAt: v.lastSavedAt,
    profiles: [
      cloneProfile(v.profiles[0]),
      cloneProfile(v.profiles[1]),
      cloneProfile(v.profiles[2]),
    ],
  };
  if (v.extra && Object.keys(v.extra).length > 0) {
    cloned.extra = deepCloneUnknown(v.extra) as Record<string, unknown>;
  }
  return cloned;
}

function deepCloneUnknown(val: unknown): unknown {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map((item) => deepCloneUnknown(item));
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    out[k] = deepCloneUnknown(v);
  }
  return out;
}

// ============================================================================
// NON-DESTRUCTIVE FORWARD MIGRATION (`migrateSave(raw)`)
// ============================================================================

const KNOWN_PROFILE_KEYS = new Set([
  'slotIndex',
  'strikerName',
  'goldCoins',
  'bestScore',
  'bestEndlessScore',
  'bestStreak',
  'bestEndlessStreak',
  'totalGoals',
  'totalGoalsScored',
  'totalPlaytimeSec',
  'cupTrophies',
  'cupsWon',
  'holidayCupWon',
  'trophyEarnedDates',
  'storyChapterUnlocked',
  'storyCompleted',
  'storyFinaleRewardClaimed',
  'unlockedIds',
  'unlockedItems',
  'equipped',
  'equippedExplosion',
  'selectedTrackId',
  'musicEnabled',
  'sfxEnabled',
  'musicVolume',
  'sfxVolume',
  'selectedTrackIndex',
  'wingmanAssistEnabled',
  'dominantFoot',
  'levelStars',
  'careerStars',
  'currentCareerEpisode',
  'claimedCareerBonuses',
  'skillLevels',
  'careerEpisodesSinceRewind',
  'clockworkRewindCharges',
  'lastDailyChallengeDate',
  'fanMorale',
  'nextMatchSkillBoost',
  'interviewsCompleted',
  'bestConeDrillScore',
  'charityStars',
  'bestDanceScore',
  'bestCharityScore',
  'unlockedReels',
  'watchedReels',
  'settings',
  'lastSavedAt',
  'schemaVersion',
  'extra',
]);

const KNOWN_ROOT_KEYS = new Set([
  'schemaVersion',
  'activeSlot',
  'lastSavedAt',
  'profiles',
  'extra',
]);

function mapCosmeticIdNonDestructive(rawId: string): string {
  const trimmed = rawId.trim();
  if (!trimmed) return trimmed;
  return DEPRECATED_COSMETIC_ID_MAP[trimmed] ?? trimmed;
}

export function migrateProfileSave(
  raw: unknown,
  slotIndex: ProfileSlotIndex,
): ProfileSave {
  const base = createDefaultProfile(slotIndex);
  if (!isPlainObject(raw)) return base;

  // Preserve any unknown future fields from raw profile (plus any existing `extra` map)
  const extraFields: Record<string, unknown> = isPlainObject(raw.extra)
    ? (deepCloneUnknown(raw.extra) as Record<string, unknown>)
    : {};
  for (const [key, val] of Object.entries(raw)) {
    if (!KNOWN_PROFILE_KEYS.has(key)) {
      extraFields[key] = deepCloneUnknown(val);
    }
  }

  // Merge unlockedIds non-destructively (accepts both `unlockedIds` and legacy `unlockedItems`)
  const unlockSet = new Set<string>(VAULT_STARTER_UNLOCKED_IDS);
  const rawUnlocks = Array.isArray(raw.unlockedIds)
    ? raw.unlockedIds
    : Array.isArray(raw.unlockedItems)
      ? raw.unlockedItems
      : [];
  for (const item of rawUnlocks) {
    if (typeof item === 'string' && item.trim().length > 0) {
      unlockSet.add(mapCosmeticIdNonDestructive(item));
    }
  }

  // Merge equipped non-destructively (keeps all 8 current keys + any unknown future cosmetic slot keys!)
  const mergedEquipped: Record<string, string> = {...VAULT_STARTER_EQUIPPED};
  if (isPlainObject(raw.equipped)) {
    for (const [slotKey, rawVal] of Object.entries(raw.equipped)) {
      if (typeof rawVal === 'string' && rawVal.trim().length > 0) {
        const mapped = mapCosmeticIdNonDestructive(rawVal);
        mergedEquipped[slotKey] = mapped;
        // Never leave an equipped item locked if migrated cleanly
        unlockSet.add(mapped);
      }
    }
  }
  if (!mergedEquipped.mascot || mergedEquipped.mascot.trim().length === 0) {
    mergedEquipped.mascot = 'pip_penguin';
  }
  const rawExpDirect =
    typeof raw.equippedExplosion === 'string' &&
    raw.equippedExplosion.trim().length > 0
      ? mapCosmeticIdNonDestructive(raw.equippedExplosion)
      : '';
  const resolvedExplosion =
    rawExpDirect ||
    (mergedEquipped.explosion && mergedEquipped.explosion.trim().length > 0
      ? mergedEquipped.explosion
      : DEFAULT_VAULT_EXPLOSION_ID);
  mergedEquipped.explosion = resolvedExplosion;
  unlockSet.add(DEFAULT_VAULT_EXPLOSION_ID);
  unlockSet.add(resolvedExplosion);

  // Merge Session 5 Pro Striker skillLevels non-destructively (clamped cleanly 1..10)
  const mergedSkillLevels: Record<string, number> = {};
  if (isPlainObject(raw.skillLevels)) {
    for (const [skId, skLvl] of Object.entries(raw.skillLevels)) {
      if (
        typeof skId === 'string' &&
        skId.trim().length > 0 &&
        typeof skLvl === 'number' &&
        Number.isFinite(skLvl) &&
        skLvl >= 1
      ) {
        mergedSkillLevels[skId.trim()] = Math.max(
          1,
          Math.min(10, Math.floor(skLvl)),
        );
      }
    }
  }
  const careerEpisodesSinceRewind =
    safeNonNegInt(raw.careerEpisodesSinceRewind, 0) % 5;
  const clockworkRewindCharges = Math.min(
    20,
    safeNonNegInt(raw.clockworkRewindCharges, 0),
  );

  // Merge extensible levelStars dictionary non-destructively
  const mergedLevelStars: Record<string, number> = {};
  if (isPlainObject(raw.levelStars)) {
    for (const [levelKey, starVal] of Object.entries(raw.levelStars)) {
      if (typeof starVal === 'number' && Number.isFinite(starVal) && starVal >= 0) {
        mergedLevelStars[levelKey] = Math.floor(starVal);
      }
    }
  }

  // Merge Session 4A extensible careerStars dictionary non-destructively ({ "S01E01": 3, ... })
  const mergedCareerStars: Record<string, number> = {};
  if (isPlainObject(raw.careerStars)) {
    for (const [epKey, starVal] of Object.entries(raw.careerStars)) {
      if (
        typeof epKey === 'string' &&
        epKey.trim().length > 0 &&
        typeof starVal === 'number' &&
        Number.isFinite(starVal) &&
        starVal > 0
      ) {
        mergedCareerStars[epKey.trim().toUpperCase()] = Math.max(
          1,
          Math.min(3, Math.floor(starVal)),
        );
      }
    }
  }

  const currentCareerEpisode =
    typeof raw.currentCareerEpisode === 'number' &&
    Number.isFinite(raw.currentCareerEpisode)
      ? Math.max(1, Math.min(400, Math.floor(raw.currentCareerEpisode)))
      : 1;

  // Merge Session 4B-1/4B-2 idempotent first-clear career bonus claims non-destructively
  const bonusClaimSet = new Set<string>();
  if (Array.isArray(raw.claimedCareerBonuses)) {
    for (const key of raw.claimedCareerBonuses) {
      if (typeof key === 'string' && key.trim().length > 0) {
        bonusClaimSet.add(key.trim().toUpperCase());
      }
    }
  }
  // Legacy migration guard: existing saves that already cleared S05E20, S10E20, S15E20, or S20E20 cannot re-farm bonus gold
  if ((mergedCareerStars['S05E20'] ?? 0) > 0) {
    bonusClaimSet.add('S05E20');
  }
  if ((mergedCareerStars['S10E20'] ?? 0) > 0) {
    bonusClaimSet.add('S10E20');
  }
  if ((mergedCareerStars['S15E20'] ?? 0) > 0) {
    bonusClaimSet.add('S15E20');
  }
  if ((mergedCareerStars['S20E20'] ?? 0) > 0) {
    bonusClaimSet.add('S20E20');
  }

  // Session 6B: Retroactively ensure cleared Season 5, 10, 15, and 20 Milestone Exclusives are always unlocked!
  applyRetroactiveSeasonMilestoneUnlocks(
    unlockSet,
    mergedCareerStars,
    currentCareerEpisode,
    bonusClaimSet,
  );

  // Merge extensible settings object non-destructively
  const mergedSettings: ProfileSettings = {...base.settings};
  let hasExplicitMusicEnabled = false;
  let hasExplicitSfxEnabled = false;
  if (isPlainObject(raw.settings)) {
    for (const [sk, sv] of Object.entries(raw.settings)) {
      if (sk === 'audioEnabled' && typeof sv === 'boolean') {
        mergedSettings.audioEnabled = sv;
      } else if (sk === 'musicEnabled' && typeof sv === 'boolean') {
        mergedSettings.musicEnabled = sv;
        hasExplicitMusicEnabled = true;
      } else if (sk === 'sfxEnabled' && typeof sv === 'boolean') {
        mergedSettings.sfxEnabled = sv;
        hasExplicitSfxEnabled = true;
      } else if (sk === 'musicVolume' && typeof sv === 'number' && Number.isFinite(sv)) {
        mergedSettings.musicVolume = clampUnitVolume(sv, DEFAULT_MUSIC_VOLUME);
      } else if (sk === 'sfxVolume' && typeof sv === 'number' && Number.isFinite(sv)) {
        mergedSettings.sfxVolume = clampUnitVolume(sv, DEFAULT_SFX_VOLUME);
      } else if (sk === 'selectedTrackIndex' && typeof sv === 'number' && Number.isFinite(sv)) {
        mergedSettings.selectedTrackIndex = clampTrackIndex(
          sv,
          DEFAULT_SELECTED_TRACK_INDEX,
        );
      } else if (sk === 'northWindEnabled' && typeof sv === 'boolean') {
        mergedSettings.northWindEnabled = sv;
      } else if (sk === 'shotAssistEnabled' && typeof sv === 'boolean') {
        mergedSettings.shotAssistEnabled = sv;
      } else if (sk === 'wingmanAssistEnabled' && typeof sv === 'boolean') {
        mergedSettings.wingmanAssistEnabled = sv;
      } else if (sk === 'dominantFoot' && isValidDominantFoot(sv)) {
        mergedSettings.dominantFoot = sv;
      } else if (sk === 'selectedTrackId' && isValidTrackSelectionId(sv)) {
        mergedSettings.selectedTrackId = sv;
      } else if (sv !== undefined) {
        mergedSettings[sk] = deepCloneUnknown(sv);
      }
    }
  }
  if (typeof raw.musicEnabled === 'boolean') {
    mergedSettings.musicEnabled = raw.musicEnabled;
    hasExplicitMusicEnabled = true;
  }
  if (typeof raw.sfxEnabled === 'boolean') {
    mergedSettings.sfxEnabled = raw.sfxEnabled;
    hasExplicitSfxEnabled = true;
  }
  if (typeof raw.wingmanAssistEnabled === 'boolean') {
    mergedSettings.wingmanAssistEnabled = raw.wingmanAssistEnabled;
  }
  if (typeof mergedSettings.wingmanAssistEnabled !== 'boolean') {
    mergedSettings.wingmanAssistEnabled = DEFAULT_WINGMAN_ASSIST_ENABLED;
  }
  if (isValidDominantFoot(raw.dominantFoot)) {
    mergedSettings.dominantFoot = raw.dominantFoot;
  }
  if (!isValidDominantFoot(mergedSettings.dominantFoot)) {
    mergedSettings.dominantFoot = DEFAULT_DOMINANT_FOOT;
  }
  if (!hasExplicitMusicEnabled && mergedSettings.audioEnabled === false) {
    mergedSettings.musicEnabled = false;
  }
  if (!hasExplicitSfxEnabled && mergedSettings.audioEnabled === false) {
    mergedSettings.sfxEnabled = false;
  }
  mergedSettings.musicVolume = clampUnitVolume(
    typeof raw.musicVolume === 'number' ? raw.musicVolume : mergedSettings.musicVolume,
    DEFAULT_MUSIC_VOLUME,
  );
  mergedSettings.sfxVolume = clampUnitVolume(
    typeof raw.sfxVolume === 'number' ? raw.sfxVolume : mergedSettings.sfxVolume,
    DEFAULT_SFX_VOLUME,
  );
  mergedSettings.audioEnabled =
    mergedSettings.musicEnabled || mergedSettings.sfxEnabled;

  const resolvedSelectedTrackId = isValidTrackSelectionId(raw.selectedTrackId)
    ? raw.selectedTrackId
    : isValidTrackSelectionId(mergedSettings.selectedTrackId)
      ? mergedSettings.selectedTrackId
      : DEFAULT_SELECTED_TRACK_ID;
  mergedSettings.selectedTrackId = resolvedSelectedTrackId;

  const resolvedTrackIndex =
    resolvedSelectedTrackId !== 'auto'
      ? getTrackIndexById(resolvedSelectedTrackId)
      : clampTrackIndex(
          typeof raw.selectedTrackIndex === 'number'
            ? raw.selectedTrackIndex
            : mergedSettings.selectedTrackIndex,
          DEFAULT_SELECTED_TRACK_INDEX,
        );
  mergedSettings.selectedTrackIndex = resolvedTrackIndex;

  const bestEndlessScore = safeNonNegInt(raw.bestEndlessScore, 0);
  const bestScore = Math.max(
    safeNonNegInt(raw.bestScore, 0),
    bestEndlessScore,
  );
  const cupTrophies =
    typeof raw.cupTrophies === 'number' && Number.isFinite(raw.cupTrophies)
      ? Math.max(0, Math.floor(raw.cupTrophies))
      : safeNonNegInt(raw.cupsWon, 0);

  // Respect 0 gold if explicitly saved on an existing profile; default 100 starter gold only if missing
  const goldCoins =
    typeof raw.goldCoins === 'number' && Number.isFinite(raw.goldCoins)
      ? Math.max(0, Math.floor(raw.goldCoins))
      : VAULT_STARTER_GOLD;

  const rawStoryChap =
    typeof raw.storyChapterUnlocked === 'number' &&
    Number.isFinite(raw.storyChapterUnlocked)
      ? Math.max(1, Math.min(5, Math.floor(raw.storyChapterUnlocked)))
      : 1;
  const storyCompleted = raw.storyCompleted === true;
  const storyChapterUnlocked = storyCompleted ? 5 : rawStoryChap;
  const storyFinaleRewardClaimed =
    raw.storyFinaleRewardClaimed === true || storyCompleted;

  const bestStreak = safeNonNegInt(raw.bestStreak, 0);
  const bestEndlessStreak = Math.max(
    safeNonNegInt(raw.bestEndlessStreak, 0),
    bestStreak,
  );
  const totalGoalsScored = Math.max(
    safeNonNegInt(raw.totalGoalsScored, 0),
    safeNonNegInt(raw.totalGoals, 0),
  );
  const holidayCupWon = raw.holidayCupWon === true || cupTrophies > 0;

  const mergedTrophyDates: Record<string, string> = {};
  if (isPlainObject(raw.trophyEarnedDates)) {
    for (const [tk, tv] of Object.entries(raw.trophyEarnedDates)) {
      const cleanKey = tk.trim().toLowerCase();
      const cleanDate = sanitizeTrophyDateValue(tv);
      if (cleanKey.length > 0 && cleanDate) {
        mergedTrophyDates[cleanKey] = cleanDate;
      }
    }
  }
  applyRetroactiveTrophyDates(mergedTrophyDates, {
    storyCompleted,
    holidayCupWon,
    cupTrophies,
    careerStars: mergedCareerStars,
    claimedCareerBonuses: bonusClaimSet,
    currentCareerEpisode,
  });

  // Session 15A: Non-destructive Movie Theater unlockedReels & watchedReels + retroactive backfill!
  const unlockedReelSet = new Set<string>();
  if (Array.isArray(raw.unlockedReels)) {
    for (const rid of raw.unlockedReels) {
      if (isValidTheaterReelId(rid)) {
        unlockedReelSet.add(rid);
      }
    }
  }
  const earnedReels = computeRetroactiveEarnedReelIds({
    storyChapterUnlocked,
    storyCompleted,
    careerStars: mergedCareerStars,
    claimedCareerBonuses: bonusClaimSet,
    currentCareerEpisode,
    holidayCupWon,
    cupTrophies,
  });
  for (const rid of earnedReels) {
    unlockedReelSet.add(rid);
  }

  const watchedReelSet = new Set<string>();
  if (Array.isArray(raw.watchedReels)) {
    for (const rid of raw.watchedReels) {
      if (isValidTheaterReelId(rid) && unlockedReelSet.has(rid)) {
        watchedReelSet.add(rid);
      }
    }
  }

  const profile: ProfileSave = {
    slotIndex,
    strikerName: sanitizeStrikerName(raw.strikerName, slotIndex),
    goldCoins,
    bestScore,
    bestEndlessScore,
    bestStreak: bestEndlessStreak,
    bestEndlessStreak,
    totalGoals: totalGoalsScored,
    totalGoalsScored,
    totalPlaytimeSec: safeNonNegFloat(raw.totalPlaytimeSec, 0),
    cupTrophies,
    holidayCupWon,
    trophyEarnedDates: mergedTrophyDates,
    storyChapterUnlocked,
    storyCompleted,
    storyFinaleRewardClaimed,
    unlockedIds: Array.from(unlockSet),
    equipped: mergedEquipped,
    equippedExplosion: resolvedExplosion,
    selectedTrackId: resolvedSelectedTrackId,
    musicEnabled: mergedSettings.musicEnabled,
    sfxEnabled: mergedSettings.sfxEnabled,
    musicVolume: mergedSettings.musicVolume,
    sfxVolume: mergedSettings.sfxVolume,
    selectedTrackIndex: resolvedTrackIndex,
    wingmanAssistEnabled: mergedSettings.wingmanAssistEnabled,
    dominantFoot: mergedSettings.dominantFoot,
    levelStars: mergedLevelStars,
    careerStars: mergedCareerStars,
    currentCareerEpisode,
    claimedCareerBonuses: Array.from(bonusClaimSet),
    skillLevels: mergedSkillLevels,
    careerEpisodesSinceRewind,
    clockworkRewindCharges,
    lastDailyChallengeDate: isValidDateKey(raw.lastDailyChallengeDate)
      ? raw.lastDailyChallengeDate
      : '',
    fanMorale: clampFanMorale(raw.fanMorale, DEFAULT_FAN_MORALE),
    nextMatchSkillBoost: raw.nextMatchSkillBoost === true,
    interviewsCompleted: safeNonNegInt(
      raw.interviewsCompleted,
      DEFAULT_INTERVIEWS_COMPLETED,
    ),
    bestConeDrillScore: safeNonNegInt(
      raw.bestConeDrillScore,
      DEFAULT_BEST_CONE_DRILL_SCORE,
    ),
    charityStars: safeNonNegInt(raw.charityStars, DEFAULT_CHARITY_STARS),
    bestDanceScore: safeNonNegInt(raw.bestDanceScore, DEFAULT_BEST_DANCE_SCORE),
    bestCharityScore: safeNonNegInt(
      raw.bestCharityScore,
      DEFAULT_BEST_CHARITY_SCORE,
    ),
    unlockedReels: Array.from(unlockedReelSet),
    watchedReels: Array.from(watchedReelSet),
    settings: mergedSettings,
    lastSavedAt: safeNonNegInt(raw.lastSavedAt, 0),
  };

  if (Object.keys(extraFields).length > 0) {
    profile.extra = extraFields;
  }

  return profile;
}

/**
 * Non-destructive forward migration:
 * Deep-merges any loaded save object (v1 SaveVault, legacy Phase 5/6 flat save,
 * legacy best-score save, or future v2/v3+ SaveVault) onto the current schema
 * without dropping unknown fields, unknown cosmetic IDs, or unknown levelStars keys.
 */
export function migrateSave(raw: unknown): SaveVaultData {
  const fresh = createDefaultVault();

  let input: unknown = raw;
  if (typeof input === 'string') {
    try {
      input = JSON.parse(input);
    } catch {
      return fresh;
    }
  }

  // Unwrap integrity envelope if present
  if (isPlainObject(input) && isPlainObject(input.data) && typeof input.sig === 'string') {
    input = input.data;
  }

  if (!isPlainObject(input)) {
    return fresh;
  }

  // Case A: Modern SaveVault (v1, v2, v3...) with `profiles` array
  if (Array.isArray(input.profiles)) {
    const rawProfiles = input.profiles;
    const p0 = migrateProfileSave(rawProfiles[0], 0);
    const p1 = migrateProfileSave(rawProfiles[1], 1);
    const p2 = migrateProfileSave(rawProfiles[2], 2);

    const rawActive =
      typeof input.activeSlot === 'number' && Number.isFinite(input.activeSlot)
        ? Math.floor(input.activeSlot)
        : 0;
    const activeSlot: ProfileSlotIndex =
      rawActive === 1 ? 1 : rawActive === 2 ? 2 : 0;

    const rootSchema =
      typeof input.schemaVersion === 'number' &&
      Number.isFinite(input.schemaVersion) &&
      input.schemaVersion >= SAVE_VAULT_SCHEMA_VERSION
        ? Math.floor(input.schemaVersion)
        : SAVE_VAULT_SCHEMA_VERSION;

    const rootExtra: Record<string, unknown> = isPlainObject(input.extra)
      ? (deepCloneUnknown(input.extra) as Record<string, unknown>)
      : {};
    for (const [k, v] of Object.entries(input)) {
      if (!KNOWN_ROOT_KEYS.has(k)) {
        rootExtra[k] = deepCloneUnknown(v);
      }
    }

    const lastSavedAt = Math.max(
      safeNonNegInt(input.lastSavedAt, 0),
      p0.lastSavedAt,
      p1.lastSavedAt,
      p2.lastSavedAt,
    );

    const migrated: SaveVaultData = {
      schemaVersion: rootSchema,
      activeSlot,
      lastSavedAt,
      profiles: [p0, p1, p2],
    };
    if (Object.keys(rootExtra).length > 0) {
      migrated.extra = rootExtra;
    }
    return migrated;
  }

  // Case B: Legacy Phase 1-6 single-profile flat save -> migrate seamlessly into SLOT 1 (profiles[0])!
  const looksLikeLegacyProfile =
    'goldCoins' in input ||
    'unlockedItems' in input ||
    'unlockedIds' in input ||
    'equipped' in input ||
    'bestScore' in input ||
    'bestEndlessScore' in input ||
    'cupTrophies' in input ||
    'cupsWon' in input;

  if (looksLikeLegacyProfile) {
    const slot0 = migrateProfileSave(input, 0);
    // Estimate baseline lastSavedAt so a valid legacy save outranks an empty fresh slot
    if (
      slot0.lastSavedAt === 0 &&
      (slot0.bestScore > 0 ||
        slot0.cupTrophies > 0 ||
        slot0.goldCoins !== VAULT_STARTER_GOLD ||
        slot0.unlockedIds.length > VAULT_STARTER_UNLOCKED_IDS.length)
    ) {
      slot0.lastSavedAt = 1;
    }
    return {
      schemaVersion: SAVE_VAULT_SCHEMA_VERSION,
      activeSlot: 0,
      lastSavedAt: slot0.lastSavedAt,
      profiles: [slot0, createDefaultProfile(1), createDefaultProfile(2)],
    };
  }

  return fresh;
}

// ============================================================================
// VALIDATION & HIGHEST-PROGRESS RESOLUTION
// ============================================================================

function validateVaultIntegrity(data: SaveVaultData): boolean {
  if (!isPlainObject(data)) return false;
  if (!Array.isArray(data.profiles) || data.profiles.length !== 3) return false;
  if (data.activeSlot !== 0 && data.activeSlot !== 1 && data.activeSlot !== 2) {
    return false;
  }
  if (!Number.isFinite(data.lastSavedAt) || data.lastSavedAt < 0) return false;

  for (let i = 0; i < 3; i++) {
    const p = data.profiles[i];
    if (!isPlainObject(p)) return false;
    if (
      !Number.isFinite(p.goldCoins) ||
      !Number.isFinite(p.bestScore) ||
      !Number.isFinite(p.bestEndlessScore) ||
      !Number.isFinite(p.bestStreak) ||
      !Number.isFinite(p.bestEndlessStreak) ||
      !Number.isFinite(p.totalGoals) ||
      !Number.isFinite(p.totalGoalsScored) ||
      !Number.isFinite(p.totalPlaytimeSec) ||
      !Number.isFinite(p.cupTrophies) ||
      typeof p.holidayCupWon !== 'boolean' ||
      !isPlainObject(p.trophyEarnedDates) ||
      !Number.isFinite(p.storyChapterUnlocked) ||
      typeof p.storyCompleted !== 'boolean' ||
      !Number.isFinite(p.lastSavedAt)
    ) {
      return false;
    }
    if (!Array.isArray(p.unlockedIds)) return false;
    if (!isPlainObject(p.equipped)) return false;
    if (typeof p.equippedExplosion !== 'string' || p.equippedExplosion.trim().length === 0) {
      return false;
    }
    if (typeof p.selectedTrackId !== 'string' || p.selectedTrackId.trim().length === 0) {
      return false;
    }
    if (
      typeof p.musicEnabled !== 'boolean' ||
      typeof p.sfxEnabled !== 'boolean' ||
      !Number.isFinite(p.musicVolume) ||
      p.musicVolume < 0 ||
      p.musicVolume > 1 ||
      !Number.isFinite(p.sfxVolume) ||
      p.sfxVolume < 0 ||
      p.sfxVolume > 1 ||
      !Number.isFinite(p.selectedTrackIndex) ||
      p.selectedTrackIndex < 0 ||
      p.selectedTrackIndex >= SOUNDTRACK_TRACKS.length ||
      typeof p.wingmanAssistEnabled !== 'boolean' ||
      !isValidDominantFoot(p.dominantFoot)
    ) {
      return false;
    }
    if (!isPlainObject(p.levelStars)) return false;
    if (!isPlainObject(p.careerStars)) return false;
    if (!Array.isArray(p.claimedCareerBonuses)) return false;
    if (!isPlainObject(p.skillLevels)) return false;
    if (
      !Number.isFinite(p.careerEpisodesSinceRewind) ||
      p.careerEpisodesSinceRewind < 0 ||
      !Number.isFinite(p.clockworkRewindCharges) ||
      p.clockworkRewindCharges < 0 ||
      typeof p.lastDailyChallengeDate !== 'string' ||
      !Number.isFinite(p.fanMorale) ||
      p.fanMorale < 0 ||
      p.fanMorale > 100 ||
      typeof p.nextMatchSkillBoost !== 'boolean' ||
      !Number.isFinite(p.interviewsCompleted) ||
      p.interviewsCompleted < 0 ||
      !Number.isFinite(p.bestConeDrillScore) ||
      p.bestConeDrillScore < 0 ||
      !Number.isFinite(p.charityStars) ||
      p.charityStars < 0 ||
      !Number.isFinite(p.bestDanceScore) ||
      p.bestDanceScore < 0 ||
      !Number.isFinite(p.bestCharityScore) ||
      p.bestCharityScore < 0 ||
      !Array.isArray(p.unlockedReels) ||
      !Array.isArray(p.watchedReels)
    ) {
      return false;
    }
    if (
      !Number.isFinite(p.currentCareerEpisode) ||
      p.currentCareerEpisode < 1 ||
      p.currentCareerEpisode > 400
    ) {
      return false;
    }
    if (!isPlainObject(p.settings)) return false;
  }
  return true;
}

function parseStoredCandidate(rawStr: string | null | undefined): SaveVaultData | null {
  if (!rawStr || typeof rawStr !== 'string' || rawStr.trim().length === 0) {
    return null;
  }
  try {
    const parsed = JSON.parse(rawStr) as unknown;
    if (!isPlainObject(parsed)) return null;

    // If wrapped in integrity envelope, verify checksum before trusting!
    if (typeof parsed.sig === 'string' && isPlainObject(parsed.data)) {
      const payloadStr = JSON.stringify(parsed.data);
      const expected = computeChecksumHex(payloadStr);
      if (parsed.sig !== expected) {
        return null;
      }
      const migrated = migrateSave(parsed.data);
      return validateVaultIntegrity(migrated) ? migrated : null;
    }

    // Also accept unwrapped SaveVault JSON or legacy flat JSON (e.g. older cloud saves)
    const migrated = migrateSave(parsed);
    return validateVaultIntegrity(migrated) ? migrated : null;
  } catch {
    return null;
  }
}

export function computeProfileProgressScore(p: ProfileSave): number {
  const extraUnlocks = Math.max(
    0,
    p.unlockedIds.length - VAULT_STARTER_UNLOCKED_IDS.length,
  );
  const careerStars = computeCareerStars(p);
  const goldDelta = Math.max(0, p.goldCoins - VAULT_STARTER_GOLD);
  let extraSkillUpgrades = 0;
  if (p.skillLevels && typeof p.skillLevels === 'object') {
    for (const lvl of Object.values(p.skillLevels)) {
      if (typeof lvl === 'number' && Number.isFinite(lvl) && lvl > 1) {
        extraSkillUpgrades += Math.min(9, Math.floor(lvl - 1));
      }
    }
  }
  return (
    p.totalPlaytimeSec +
    p.totalGoals * 20 +
    careerStars * 30 +
    extraUnlocks * 45 +
    extraSkillUpgrades * 40 +
    p.cupTrophies * 120 +
    Math.max(0, p.storyChapterUnlocked - 1) * 35 +
    (p.storyCompleted ? 90 : 0) +
    Math.max(0, p.currentCareerEpisode - 1) * 28 +
    (p.bestScore > 0 ? Math.min(250, p.bestScore / 50) : 0) +
    goldDelta * 0.1 +
    (p.lastSavedAt > 0 ? p.lastSavedAt / 1e13 : 0)
  );
}

function computeVaultProgressScore(v: SaveVaultData): number {
  return (
    computeProfileProgressScore(v.profiles[0]) +
    computeProfileProgressScore(v.profiles[1]) +
    computeProfileProgressScore(v.profiles[2]) +
    (v.lastSavedAt > 0 ? v.lastSavedAt / 1e13 : 0)
  );
}

function mergeHigherProgressProfiles(
  winner: ProfileSave,
  other: ProfileSave,
): ProfileSave {
  const winScore = computeProfileProgressScore(winner);
  const otherScore = computeProfileProgressScore(other);

  // If the other candidate clearly has higher progress on this slot, use it as base
  const primary = otherScore > winScore ? cloneProfile(other) : cloneProfile(winner);
  const secondary = otherScore > winScore ? winner : other;

  // Non-destructively union unlocks & keep best records if both slots had real activity
  const secondaryActive =
    secondary.totalGoals > 0 ||
    secondary.totalPlaytimeSec > 0 ||
    secondary.bestScore > 0 ||
    secondary.storyChapterUnlocked > 1 ||
    secondary.storyCompleted ||
    secondary.currentCareerEpisode > 1 ||
    Object.keys(secondary.careerStars).length > 0 ||
    secondary.unlockedIds.length > VAULT_STARTER_UNLOCKED_IDS.length;
  if (!secondaryActive) {
    return primary;
  }

  const unlockSet = new Set<string>([
    ...VAULT_STARTER_UNLOCKED_IDS,
    ...primary.unlockedIds,
    ...secondary.unlockedIds,
  ]);
  primary.unlockedIds = Array.from(unlockSet);
  primary.bestScore = Math.max(primary.bestScore, secondary.bestScore);
  primary.bestEndlessScore = Math.max(
    primary.bestEndlessScore,
    secondary.bestEndlessScore,
  );
  primary.bestStreak = Math.max(
    primary.bestStreak,
    secondary.bestStreak,
    primary.bestEndlessStreak,
    secondary.bestEndlessStreak,
  );
  primary.bestEndlessStreak = primary.bestStreak;
  primary.totalGoals = Math.max(
    primary.totalGoals,
    secondary.totalGoals,
    primary.totalGoalsScored,
    secondary.totalGoalsScored,
  );
  primary.totalGoalsScored = primary.totalGoals;
  primary.totalPlaytimeSec = Math.max(
    primary.totalPlaytimeSec,
    secondary.totalPlaytimeSec,
  );
  primary.cupTrophies = Math.max(primary.cupTrophies, secondary.cupTrophies);
  primary.holidayCupWon =
    primary.holidayCupWon || secondary.holidayCupWon || primary.cupTrophies > 0;
  for (const [tk, tv] of Object.entries(secondary.trophyEarnedDates ?? {})) {
    const cleanDate = sanitizeTrophyDateValue(tv);
    if (cleanDate && (!primary.trophyEarnedDates[tk] || primary.trophyEarnedDates[tk] === 'EARNED')) {
      primary.trophyEarnedDates[tk] = cleanDate;
    }
  }
  primary.storyChapterUnlocked = Math.max(
    primary.storyChapterUnlocked,
    secondary.storyChapterUnlocked,
  );
  primary.storyCompleted = primary.storyCompleted || secondary.storyCompleted;
  primary.storyFinaleRewardClaimed =
    primary.storyFinaleRewardClaimed || secondary.storyFinaleRewardClaimed;
  if (primary.storyCompleted) {
    primary.storyChapterUnlocked = 5;
  }
  primary.goldCoins = Math.max(primary.goldCoins, secondary.goldCoins);
  primary.lastSavedAt = Math.max(primary.lastSavedAt, secondary.lastSavedAt);

  // Keep highest star rating for every level key across both candidates
  for (const [levelId, stars] of Object.entries(secondary.levelStars)) {
    const cur = primary.levelStars[levelId] ?? 0;
    if (stars > cur) {
      primary.levelStars[levelId] = stars;
    }
  }

  // Keep highest Session 4A Career Episode star ratings & highest unlocked episode
  primary.currentCareerEpisode = Math.max(
    primary.currentCareerEpisode,
    secondary.currentCareerEpisode,
  );
  for (const [epId, stars] of Object.entries(secondary.careerStars)) {
    const cur = primary.careerStars[epId] ?? 0;
    if (stars > cur) {
      primary.careerStars[epId] = stars;
    }
  }

  // Union idempotent Career Bonus claims across both candidates
  const claimedSet = new Set<string>([
    ...primary.claimedCareerBonuses,
    ...secondary.claimedCareerBonuses,
  ]);
  primary.claimedCareerBonuses = Array.from(claimedSet);

  // Session 6B: Ensure merged profile retains all retroactive Season 5/10/15/20 milestone exclusives
  const mergedUnlockSet = new Set<string>(primary.unlockedIds);
  applyRetroactiveSeasonMilestoneUnlocks(
    mergedUnlockSet,
    primary.careerStars,
    primary.currentCareerEpisode,
    claimedSet,
  );
  primary.unlockedIds = Array.from(mergedUnlockSet);
  const mergedExp =
    primary.equippedExplosion ||
    primary.equipped.explosion ||
    DEFAULT_VAULT_EXPLOSION_ID;
  primary.equippedExplosion = mergedExp;
  primary.equipped.explosion = mergedExp;
  const mergedTrack = isValidTrackSelectionId(primary.selectedTrackId)
    ? primary.selectedTrackId
    : isValidTrackSelectionId(primary.settings.selectedTrackId)
      ? primary.settings.selectedTrackId
      : DEFAULT_SELECTED_TRACK_ID;
  primary.selectedTrackId = mergedTrack;
  primary.settings.selectedTrackId = mergedTrack;
  const mergedTrackIdx =
    mergedTrack !== 'auto'
      ? getTrackIndexById(mergedTrack)
      : clampTrackIndex(
          primary.selectedTrackIndex ?? primary.settings.selectedTrackIndex,
          DEFAULT_SELECTED_TRACK_INDEX,
        );
  primary.selectedTrackIndex = mergedTrackIdx;
  primary.settings.selectedTrackIndex = mergedTrackIdx;
  primary.musicEnabled =
    typeof primary.musicEnabled === 'boolean'
      ? primary.musicEnabled
      : primary.settings.musicEnabled;
  primary.sfxEnabled =
    typeof primary.sfxEnabled === 'boolean'
      ? primary.sfxEnabled
      : primary.settings.sfxEnabled;
  primary.musicVolume = clampUnitVolume(
    primary.musicVolume,
    DEFAULT_MUSIC_VOLUME,
  );
  primary.sfxVolume = clampUnitVolume(primary.sfxVolume, DEFAULT_SFX_VOLUME);
  primary.settings.musicEnabled = primary.musicEnabled;
  primary.settings.sfxEnabled = primary.sfxEnabled;
  primary.settings.musicVolume = primary.musicVolume;
  primary.settings.sfxVolume = primary.sfxVolume;
  primary.settings.audioEnabled = primary.musicEnabled || primary.sfxEnabled;
  primary.wingmanAssistEnabled =
    typeof primary.wingmanAssistEnabled === 'boolean'
      ? primary.wingmanAssistEnabled
      : typeof primary.settings.wingmanAssistEnabled === 'boolean'
        ? primary.settings.wingmanAssistEnabled
        : DEFAULT_WINGMAN_ASSIST_ENABLED;
  primary.settings.wingmanAssistEnabled = primary.wingmanAssistEnabled;
  primary.dominantFoot = isValidDominantFoot(primary.dominantFoot)
    ? primary.dominantFoot
    : isValidDominantFoot(primary.settings.dominantFoot)
      ? primary.settings.dominantFoot
      : DEFAULT_DOMINANT_FOOT;
  primary.settings.dominantFoot = primary.dominantFoot;

  // Keep highest Session 5 Pro Striker Skill levels & Clockwork Rewind charges across both candidates
  for (const [skId, skLvl] of Object.entries(secondary.skillLevels)) {
    const cur = primary.skillLevels[skId] ?? 0;
    if (skLvl > cur) {
      primary.skillLevels[skId] = skLvl;
    }
  }
  primary.clockworkRewindCharges = Math.max(
    primary.clockworkRewindCharges,
    secondary.clockworkRewindCharges,
  );
  primary.careerEpisodesSinceRewind = Math.max(
    primary.careerEpisodesSinceRewind,
    secondary.careerEpisodesSinceRewind,
  ) % 5;
  const pDate = isValidDateKey(primary.lastDailyChallengeDate)
    ? primary.lastDailyChallengeDate
    : '';
  const sDate = isValidDateKey(secondary.lastDailyChallengeDate)
    ? secondary.lastDailyChallengeDate
    : '';
  primary.lastDailyChallengeDate = sDate > pDate ? sDate : pDate;
  primary.fanMorale = clampFanMorale(
    Math.max(primary.fanMorale, secondary.fanMorale),
    DEFAULT_FAN_MORALE,
  );
  primary.nextMatchSkillBoost = Boolean(
    primary.nextMatchSkillBoost || secondary.nextMatchSkillBoost,
  );
  primary.interviewsCompleted = Math.max(
    primary.interviewsCompleted,
    secondary.interviewsCompleted,
  );
  primary.bestConeDrillScore = Math.max(
    primary.bestConeDrillScore,
    secondary.bestConeDrillScore,
  );
  primary.charityStars = Math.max(primary.charityStars, secondary.charityStars);
  primary.bestDanceScore = Math.max(
    primary.bestDanceScore,
    secondary.bestDanceScore,
  );
  primary.bestCharityScore = Math.max(
    primary.bestCharityScore,
    secondary.bestCharityScore,
  );
  applyRetroactiveTrophyDates(primary.trophyEarnedDates, {
    storyCompleted: primary.storyCompleted,
    holidayCupWon: primary.holidayCupWon,
    cupTrophies: primary.cupTrophies,
    careerStars: primary.careerStars,
    claimedCareerBonuses: new Set(primary.claimedCareerBonuses),
    currentCareerEpisode: primary.currentCareerEpisode,
  });

  // Session 15A: Union unlockedReels & watchedReels + backfill earned reels across merges
  const mergedReels = new Set<string>([
    ...(primary.unlockedReels ?? []),
    ...(secondary.unlockedReels ?? []),
    ...computeRetroactiveEarnedReelIds({
      storyChapterUnlocked: primary.storyChapterUnlocked,
      storyCompleted: primary.storyCompleted,
      careerStars: primary.careerStars,
      claimedCareerBonuses: new Set(primary.claimedCareerBonuses),
      currentCareerEpisode: primary.currentCareerEpisode,
      holidayCupWon: primary.holidayCupWon,
      cupTrophies: primary.cupTrophies,
    }),
  ]);
  primary.unlockedReels = Array.from(mergedReels).filter(isValidTheaterReelId);
  const mergedWatched = new Set<string>([
    ...(primary.watchedReels ?? []),
    ...(secondary.watchedReels ?? []),
  ]);
  primary.watchedReels = Array.from(mergedWatched).filter(
    (rid) => isValidTheaterReelId(rid) && mergedReels.has(rid),
  );

  return primary;
}

// ============================================================================
// SELF-CONTAINED COMPRESSED BASE64 SAVE CODE (`SSS1:<payload>.<checksum>`)
// ============================================================================
// Compact key-packing + lightweight reversible cosmetic prefix compaction +
// URL-safe UTF-8 Base64 + 8-char FNV-1a checksum. Zero external libraries!

const SAVE_CODE_PREFIX = 'SSS1:';

const COSMETIC_PREFIX_TOKENS: ReadonlyArray<readonly [string, string]> = [
  ['jersey_', '~j'],
  ['hat_', '~h'],
  ['ball_', '~b'],
  ['flag_', '~f'],
  ['cup_stage_', '~s'],
  ['_keeper', '~k'],
  ['_2027', '~7'],
];

function compactTokenString(str: string): string {
  let out = str;
  for (const [plain, tok] of COSMETIC_PREFIX_TOKENS) {
    if (out.includes(plain)) {
      out = out.split(plain).join(tok);
    }
  }
  return out;
}

function expandTokenString(str: string): string {
  let out = str;
  for (let i = COSMETIC_PREFIX_TOKENS.length - 1; i >= 0; i--) {
    const [plain, tok] = COSMETIC_PREFIX_TOKENS[i];
    if (out.includes(tok)) {
      out = out.split(tok).join(plain);
    }
  }
  return out;
}

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64Url: string): string {
  const std = b64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (std.length % 4)) % 4;
  const padded = std + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

interface CompactProfilePacket {
  v: number;
  n: string;
  g: number;
  b: number;
  e: number;
  k: number;
  tg: number;
  pt: number;
  ct: number;
  sc?: number; // storyChapterUnlocked (1..5)
  sd?: number; // storyCompleted (0 | 1)
  sr?: number; // storyFinaleRewardClaimed (0 | 1)
  u: string[]; // non-starter unlocked cosmetic IDs (compact tokenized)
  q: Record<string, string>; // non-starter equipped slots (compact tokenized)
  ls?: Record<string, number>;
  cs?: Record<string, number>; // Session 4A careerStars (non-zero entries)
  ce?: number; // Session 4A currentCareerEpisode (1..400)
  cb?: string[]; // Session 4B-1/4B-2 claimedCareerBonuses
  sk?: Record<string, number>; // Session 5 Pro Striker skillLevels (> 1)
  cr?: number; // Session 5 careerEpisodesSinceRewind (0..4)
  cw?: number; // Session 5 clockworkRewindCharges
  st?: [number, number, number]; // [audioEnabled, northWindEnabled, shotAssistEnabled]
  am?: [number, number, number, number, number]; // Session 7B: [musicEnabled, sfxEnabled, musicVolPct, sfxVolPct, trackIdx]
  wa?: number; // Session 10: wingmanAssistEnabled (0 | 1, omitted defaults true)
  df?: 'l' | 'r' | 'a'; // Session 12: dominantFoot ('l' | 'r' | 'a', omitted defaults 'auto')
  dc?: string; // Session 13: lastDailyChallengeDate ('YYYYMMDD')
  fm?: number; // Session 14A: fanMorale (0..100, omitted when 50)
  nb?: number; // Session 14A: nextMatchSkillBoost (1 when active)
  ic?: number; // Session 14A: interviewsCompleted
  cd?: number; // Session 14A: bestConeDrillScore
  ch?: number; // Session 14B: charityStars
  bd?: number; // Session 14B: bestDanceScore
  bc?: number; // Session 14B: bestCharityScore
  hw?: number; // Session 14C: holidayCupWon (1 when true)
  td?: Record<string, string>; // Session 14C: trophyEarnedDates
  ur?: string[]; // Session 15A: unlockedReels
  wr?: string[]; // Session 15A: watchedReels
  tr?: string; // Session 7A/7B selectedTrackId (omitted when 'auto')
  ts: number;
  ex?: Record<string, unknown>;
}

export function encodeProfileSaveCode(profile: ProfileSave): string {
  const starterSet = new Set(VAULT_STARTER_UNLOCKED_IDS);
  const nonStarterUnlocks = profile.unlockedIds
    .filter((id) => !starterSet.has(id))
    .map(compactTokenString);

  const nonDefaultEquipped: Record<string, string> = {};
  for (const [k, v] of Object.entries(profile.equipped)) {
    if (VAULT_STARTER_EQUIPPED[k] !== v) {
      nonDefaultEquipped[k] = compactTokenString(v);
    }
  }
  const activeExp =
    profile.equippedExplosion ||
    profile.equipped.explosion ||
    DEFAULT_VAULT_EXPLOSION_ID;
  if (activeExp !== DEFAULT_VAULT_EXPLOSION_ID) {
    nonDefaultEquipped.explosion = compactTokenString(activeExp);
  }

  const compactStars: Record<string, number> = {};
  for (const [k, v] of Object.entries(profile.levelStars)) {
    if (v > 0) {
      compactStars[compactTokenString(k)] = Math.floor(v);
    }
  }

  const packet: CompactProfilePacket = {
    v: SAVE_VAULT_SCHEMA_VERSION,
    n: profile.strikerName,
    g: Math.floor(profile.goldCoins),
    b: Math.floor(profile.bestScore),
    e: Math.floor(profile.bestEndlessScore),
    k: Math.floor(profile.bestStreak),
    tg: Math.floor(profile.totalGoals),
    pt: Math.floor(profile.totalPlaytimeSec),
    ct: Math.floor(profile.cupTrophies),
    u: nonStarterUnlocks,
    q: nonDefaultEquipped,
    st: [
      profile.settings.audioEnabled ? 1 : 0,
      profile.settings.northWindEnabled ? 1 : 0,
      profile.settings.shotAssistEnabled ? 1 : 0,
    ],
    am: [
      profile.musicEnabled ? 1 : 0,
      profile.sfxEnabled ? 1 : 0,
      Math.round(clampUnitVolume(profile.musicVolume, DEFAULT_MUSIC_VOLUME) * 100),
      Math.round(clampUnitVolume(profile.sfxVolume, DEFAULT_SFX_VOLUME) * 100),
      clampTrackIndex(profile.selectedTrackIndex, DEFAULT_SELECTED_TRACK_INDEX),
    ],
    wa: profile.wingmanAssistEnabled ? 1 : 0,
    ...(profile.dominantFoot !== DEFAULT_DOMINANT_FOOT
      ? {df: profile.dominantFoot === 'left' ? 'l' : 'r'}
      : {}),
    ts: profile.lastSavedAt || Date.now(),
  };

  if (profile.storyChapterUnlocked > 1 || profile.storyCompleted) {
    packet.sc = Math.max(1, Math.min(5, Math.floor(profile.storyChapterUnlocked)));
  }
  if (profile.storyCompleted) {
    packet.sd = 1;
  }
  if (profile.storyFinaleRewardClaimed) {
    packet.sr = 1;
  }
  if (Object.keys(compactStars).length > 0) {
    packet.ls = compactStars;
  }
  const compactCareerStars: Record<string, number> = {};
  for (const [k, v] of Object.entries(profile.careerStars)) {
    if (v > 0) {
      compactCareerStars[k] = Math.min(3, Math.floor(v));
    }
  }
  if (Object.keys(compactCareerStars).length > 0) {
    packet.cs = compactCareerStars;
  }
  if (profile.currentCareerEpisode > 1) {
    packet.ce = Math.max(1, Math.min(400, Math.floor(profile.currentCareerEpisode)));
  }
  if (profile.claimedCareerBonuses.length > 0) {
    packet.cb = [...profile.claimedCareerBonuses];
  }
  const compactSkills: Record<string, number> = {};
  for (const [skId, skLvl] of Object.entries(profile.skillLevels)) {
    if (skLvl > 1) {
      compactSkills[skId] = Math.min(10, Math.floor(skLvl));
    }
  }
  if (Object.keys(compactSkills).length > 0) {
    packet.sk = compactSkills;
  }
  if (profile.careerEpisodesSinceRewind > 0) {
    packet.cr = profile.careerEpisodesSinceRewind % 5;
  }
  if (profile.clockworkRewindCharges > 0) {
    packet.cw = Math.min(20, Math.floor(profile.clockworkRewindCharges));
  }
  if (isValidDateKey(profile.lastDailyChallengeDate)) {
    packet.dc = profile.lastDailyChallengeDate;
  }
  const safeMorale = clampFanMorale(profile.fanMorale, DEFAULT_FAN_MORALE);
  if (safeMorale !== DEFAULT_FAN_MORALE) {
    packet.fm = safeMorale;
  }
  if (profile.nextMatchSkillBoost) {
    packet.nb = 1;
  }
  if (profile.interviewsCompleted > 0) {
    packet.ic = Math.floor(profile.interviewsCompleted);
  }
  if (profile.bestConeDrillScore > 0) {
    packet.cd = Math.floor(profile.bestConeDrillScore);
  }
  if (profile.charityStars > 0) {
    packet.ch = Math.floor(profile.charityStars);
  }
  if (profile.bestDanceScore > 0) {
    packet.bd = Math.floor(profile.bestDanceScore);
  }
  if (profile.bestCharityScore > 0) {
    packet.bc = Math.floor(profile.bestCharityScore);
  }
  if (profile.holidayCupWon || profile.cupTrophies > 0) {
    packet.hw = 1;
  }
  if (
    profile.trophyEarnedDates &&
    Object.keys(profile.trophyEarnedDates).length > 0
  ) {
    packet.td = {...profile.trophyEarnedDates};
  }
  if (Array.isArray(profile.unlockedReels) && profile.unlockedReels.length > 0) {
    packet.ur = [...profile.unlockedReels];
  }
  if (Array.isArray(profile.watchedReels) && profile.watchedReels.length > 0) {
    packet.wr = [...profile.watchedReels];
  }
  const activeTrackId = isValidTrackSelectionId(profile.selectedTrackId)
    ? profile.selectedTrackId
    : isValidTrackSelectionId(profile.settings.selectedTrackId)
      ? profile.settings.selectedTrackId
      : DEFAULT_SELECTED_TRACK_ID;
  if (activeTrackId !== DEFAULT_SELECTED_TRACK_ID) {
    packet.tr = activeTrackId;
  }
  if (profile.extra && Object.keys(profile.extra).length > 0) {
    packet.ex = profile.extra;
  }

  const json = JSON.stringify(packet);
  const b64 = utf8ToBase64Url(json);
  const sig = computeChecksumHex(`${SAVE_CODE_PREFIX}${b64}`);
  return `${SAVE_CODE_PREFIX}${b64}.${sig}`;
}

export function decodeProfileSaveCode(
  rawCode: string,
  targetSlot: ProfileSlotIndex,
): {ok: true; profile: ProfileSave} | {ok: false; error: string} {
  if (typeof rawCode !== 'string') {
    return {ok: false, error: 'INVALID SAVE CODE'};
  }
  const cleaned = rawCode.trim().replace(/\s+/g, '');
  if (!cleaned.startsWith(SAVE_CODE_PREFIX)) {
    return {ok: false, error: 'INVALID SAVE CODE'};
  }

  const body = cleaned.slice(SAVE_CODE_PREFIX.length);
  const dotIdx = body.lastIndexOf('.');
  if (dotIdx <= 0 || dotIdx >= body.length - 1) {
    return {ok: false, error: 'INVALID SAVE CODE'};
  }

  const b64 = body.slice(0, dotIdx);
  const providedSig = body.slice(dotIdx + 1).toLowerCase();
  const expectedSig = computeChecksumHex(`${SAVE_CODE_PREFIX}${b64}`);
  if (providedSig !== expectedSig) {
    return {ok: false, error: 'INVALID SAVE CODE'};
  }

  try {
    const jsonStr = base64UrlToUtf8(b64);
    const parsed = JSON.parse(jsonStr) as unknown;
    if (!isPlainObject(parsed)) {
      return {ok: false, error: 'INVALID SAVE CODE'};
    }

    // If a full vault object was ever encoded into SSS1:, migrate via migrateSave() cleanly
    if (Array.isArray(parsed.profiles)) {
      const migratedVault = migrateSave(parsed);
      const chosen = cloneProfile(migratedVault.profiles[migratedVault.activeSlot]);
      chosen.slotIndex = targetSlot;
      chosen.lastSavedAt = Date.now();
      return {ok: true, profile: chosen};
    }

    // Verify expected compact packet shape (`g`, `b`, `n` present)
    if (
      typeof parsed.g !== 'number' ||
      typeof parsed.b !== 'number' ||
      typeof parsed.n !== 'string'
    ) {
      return {ok: false, error: 'INVALID SAVE CODE'};
    }

    const expandedUnlocks: string[] = [...VAULT_STARTER_UNLOCKED_IDS];
    if (Array.isArray(parsed.u)) {
      for (const tok of parsed.u) {
        if (typeof tok === 'string' && tok.trim().length > 0) {
          expandedUnlocks.push(expandTokenString(tok));
        }
      }
    }

    const expandedEquipped: Record<string, string> = {...VAULT_STARTER_EQUIPPED};
    if (isPlainObject(parsed.q)) {
      for (const [k, v] of Object.entries(parsed.q)) {
        if (typeof v === 'string' && v.trim().length > 0) {
          expandedEquipped[k] = expandTokenString(v);
        }
      }
    }

    const expandedStars: Record<string, number> = {};
    if (isPlainObject(parsed.ls)) {
      for (const [k, v] of Object.entries(parsed.ls)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          expandedStars[expandTokenString(k)] = Math.floor(v);
        }
      }
    }

    const expandedCareerStars: Record<string, number> = {};
    if (isPlainObject(parsed.cs)) {
      for (const [k, v] of Object.entries(parsed.cs)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          expandedCareerStars[k.trim().toUpperCase()] = Math.max(
            1,
            Math.min(3, Math.floor(v)),
          );
        }
      }
    }

    const stArr = Array.isArray(parsed.st) ? parsed.st : null;
    const amArr = Array.isArray(parsed.am) ? parsed.am : null;
    const decodedAudioEnabled = stArr ? Boolean(stArr[0]) : true;
    const decodedMusicEnabled = amArr ? Boolean(amArr[0]) : decodedAudioEnabled;
    const decodedSfxEnabled = amArr ? Boolean(amArr[1]) : decodedAudioEnabled;
    const decodedMusicVolume =
      amArr && typeof amArr[2] === 'number'
        ? clampUnitVolume(amArr[2] / 100, DEFAULT_MUSIC_VOLUME)
        : DEFAULT_MUSIC_VOLUME;
    const decodedSfxVolume =
      amArr && typeof amArr[3] === 'number'
        ? clampUnitVolume(amArr[3] / 100, DEFAULT_SFX_VOLUME)
        : DEFAULT_SFX_VOLUME;
    const decodedTrackId = isValidTrackSelectionId(parsed.tr)
      ? parsed.tr
      : DEFAULT_SELECTED_TRACK_ID;
    const decodedTrackIndex =
      decodedTrackId !== 'auto'
        ? getTrackIndexById(decodedTrackId)
        : amArr && typeof amArr[4] === 'number'
          ? clampTrackIndex(amArr[4], DEFAULT_SELECTED_TRACK_INDEX)
          : DEFAULT_SELECTED_TRACK_INDEX;
    const rawCandidate: Record<string, unknown> = {
      slotIndex: targetSlot,
      strikerName: parsed.n,
      goldCoins: parsed.g,
      bestScore: parsed.b,
      bestEndlessScore: typeof parsed.e === 'number' ? parsed.e : 0,
      bestStreak: typeof parsed.k === 'number' ? parsed.k : 0,
      bestEndlessStreak: typeof parsed.k === 'number' ? parsed.k : 0,
      totalGoals: typeof parsed.tg === 'number' ? parsed.tg : 0,
      totalGoalsScored: typeof parsed.tg === 'number' ? parsed.tg : 0,
      totalPlaytimeSec: typeof parsed.pt === 'number' ? parsed.pt : 0,
      cupTrophies: typeof parsed.ct === 'number' ? parsed.ct : 0,
      holidayCupWon:
        Boolean(parsed.hw) ||
        (typeof parsed.ct === 'number' && parsed.ct > 0),
      trophyEarnedDates: isPlainObject(parsed.td) ? parsed.td : {},
      storyChapterUnlocked: typeof parsed.sc === 'number' ? parsed.sc : 1,
      storyCompleted: Boolean(parsed.sd),
      storyFinaleRewardClaimed: Boolean(parsed.sr) || Boolean(parsed.sd),
      unlockedIds: expandedUnlocks,
      equipped: expandedEquipped,
      equippedExplosion:
        expandedEquipped.explosion || DEFAULT_VAULT_EXPLOSION_ID,
      levelStars: expandedStars,
      careerStars: expandedCareerStars,
      currentCareerEpisode:
        typeof parsed.ce === 'number' && Number.isFinite(parsed.ce)
          ? Math.max(1, Math.min(400, Math.floor(parsed.ce)))
          : 1,
      claimedCareerBonuses: Array.isArray(parsed.cb)
        ? parsed.cb.filter((x): x is string => typeof x === 'string')
        : [],
      skillLevels: isPlainObject(parsed.sk) ? parsed.sk : {},
      careerEpisodesSinceRewind:
        typeof parsed.cr === 'number' && Number.isFinite(parsed.cr)
          ? Math.max(0, Math.floor(parsed.cr)) % 5
          : 0,
      clockworkRewindCharges:
        typeof parsed.cw === 'number' && Number.isFinite(parsed.cw)
          ? Math.max(0, Math.min(20, Math.floor(parsed.cw)))
          : 0,
      lastDailyChallengeDate: isValidDateKey(parsed.dc) ? parsed.dc : '',
      fanMorale:
        typeof parsed.fm === 'number'
          ? clampFanMorale(parsed.fm, DEFAULT_FAN_MORALE)
          : DEFAULT_FAN_MORALE,
      nextMatchSkillBoost: Boolean(parsed.nb),
      interviewsCompleted:
        typeof parsed.ic === 'number' && Number.isFinite(parsed.ic)
          ? Math.max(0, Math.floor(parsed.ic))
          : DEFAULT_INTERVIEWS_COMPLETED,
      bestConeDrillScore:
        typeof parsed.cd === 'number' && Number.isFinite(parsed.cd)
          ? Math.max(0, Math.floor(parsed.cd))
          : DEFAULT_BEST_CONE_DRILL_SCORE,
      charityStars:
        typeof parsed.ch === 'number' && Number.isFinite(parsed.ch)
          ? Math.max(0, Math.floor(parsed.ch))
          : DEFAULT_CHARITY_STARS,
      bestDanceScore:
        typeof parsed.bd === 'number' && Number.isFinite(parsed.bd)
          ? Math.max(0, Math.floor(parsed.bd))
          : DEFAULT_BEST_DANCE_SCORE,
      bestCharityScore:
        typeof parsed.bc === 'number' && Number.isFinite(parsed.bc)
          ? Math.max(0, Math.floor(parsed.bc))
          : DEFAULT_BEST_CHARITY_SCORE,
      unlockedReels: Array.isArray(parsed.ur)
        ? parsed.ur.filter(isValidTheaterReelId)
        : [],
      watchedReels: Array.isArray(parsed.wr)
        ? parsed.wr.filter(isValidTheaterReelId)
        : [],
      selectedTrackId: decodedTrackId,
      musicEnabled: decodedMusicEnabled,
      sfxEnabled: decodedSfxEnabled,
      musicVolume: decodedMusicVolume,
      sfxVolume: decodedSfxVolume,
      selectedTrackIndex: decodedTrackIndex,
      wingmanAssistEnabled:
        typeof parsed.wa === 'number'
          ? Boolean(parsed.wa)
          : DEFAULT_WINGMAN_ASSIST_ENABLED,
      dominantFoot:
        parsed.df === 'l'
          ? 'left'
          : parsed.df === 'r'
            ? 'right'
            : DEFAULT_DOMINANT_FOOT,
      settings: {
        audioEnabled: decodedMusicEnabled || decodedSfxEnabled,
        musicEnabled: decodedMusicEnabled,
        sfxEnabled: decodedSfxEnabled,
        musicVolume: decodedMusicVolume,
        sfxVolume: decodedSfxVolume,
        selectedTrackIndex: decodedTrackIndex,
        northWindEnabled: stArr ? Boolean(stArr[1]) : false,
        shotAssistEnabled: stArr ? Boolean(stArr[2]) : true,
        wingmanAssistEnabled:
          typeof parsed.wa === 'number'
            ? Boolean(parsed.wa)
            : DEFAULT_WINGMAN_ASSIST_ENABLED,
        dominantFoot:
          parsed.df === 'l'
            ? 'left'
            : parsed.df === 'r'
              ? 'right'
              : DEFAULT_DOMINANT_FOOT,
        selectedTrackId: decodedTrackId,
      },
      lastSavedAt: Date.now(),
    };
    if (isPlainObject(parsed.ex)) {
      rawCandidate.extra = parsed.ex;
    }

    // Route through migrateSave() to guarantee full forward-compatible validation
    const wrappedVault = migrateSave({
      schemaVersion:
        typeof parsed.v === 'number' ? parsed.v : SAVE_VAULT_SCHEMA_VERSION,
      activeSlot: targetSlot,
      lastSavedAt: Date.now(),
      profiles: [
        targetSlot === 0 ? rawCandidate : createDefaultProfile(0),
        targetSlot === 1 ? rawCandidate : createDefaultProfile(1),
        targetSlot === 2 ? rawCandidate : createDefaultProfile(2),
      ],
    });

    return {
      ok: true,
      profile: cloneProfile(wrappedVault.profiles[targetSlot]),
    };
  } catch {
    return {ok: false, error: 'INVALID SAVE CODE'};
  }
}

// ============================================================================
// CENTRALIZED SaveVault ENGINE CLASS
// ============================================================================

export interface SaveOptions {
  immediateCloud?: boolean;
  notifyIndicator?: boolean;
}

class SaveVaultEngine {
  private vault: SaveVaultData;
  private listeners = new Set<(vault: SaveVaultData) => void>();
  private saveIndicatorListeners = new Set<(savedAt: number) => void>();

  private cloudFlushTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingCloudPayload: string | null = null;
  private lastCloudPushMs = 0;
  private readonly cloudThrottleMs = 1800;

  constructor() {
    this.vault = this.loadBestStartupVault();
    this.attachLifecycleAutosave();
  }

  /**
   * Inspects SSS_2027_SAVE_PRIMARY, SSS_2027_SAVE_BACKUP, and legacy Phase 1-6
   * localStorage saves, runs migrateSave() on every valid candidate, and selects
   * the highest-progress vault while preserving any higher-progress individual slot.
   */
  private loadBestStartupVault(): SaveVaultData {
    const candidates: SaveVaultData[] = [];

    const primary = parseStoredCandidate(safeGetItem(SAVE_KEY_PRIMARY));
    if (primary) candidates.push(primary);

    const backup = parseStoredCandidate(safeGetItem(SAVE_KEY_BACKUP));
    if (backup) candidates.push(backup);

    const legacy = this.readLegacyLocalCandidate();
    if (legacy) candidates.push(legacy);

    if (candidates.length === 0) {
      const fresh = createDefaultVault();
      this.writeDualSlot(fresh, false, false);
      return fresh;
    }

    // Sort descending by aggregate progress score (totalPlaytimeSec + totalGoals + stars + lastSavedAt)
    candidates.sort(
      (a, b) => computeVaultProgressScore(b) - computeVaultProgressScore(a),
    );
    const resolved = cloneVault(candidates[0]);

    // Ensure no individual slot lost progress if primary/backup/legacy diverged
    for (let c = 1; c < candidates.length; c++) {
      const other = candidates[c];
      for (let slot = 0; slot < 3; slot++) {
        resolved.profiles[slot] = mergeHigherProgressProfiles(
          resolved.profiles[slot],
          other.profiles[slot],
        );
      }
    }

    // Heal corrupted primary or upgrade legacy save silently on boot
    if (!primary || !backup) {
      this.writeDualSlot(resolved, false, false);
    }

    return resolved;
  }

  private readLegacyLocalCandidate(): SaveVaultData | null {
    const legacyProfileRaw = safeGetItem(LEGACY_PROFILE_STORAGE_KEY);
    const legacyBestRaw = safeGetItem(LEGACY_BEST_STORAGE_KEY);
    const legacyAudioRaw = safeGetItem(LEGACY_AUDIO_STORAGE_KEY);

    if (!legacyProfileRaw && !legacyBestRaw) return null;

    let mergedObj: Record<string, unknown> = {};
    if (legacyProfileRaw) {
      try {
        const parsed = JSON.parse(legacyProfileRaw);
        if (isPlainObject(parsed)) {
          mergedObj = {...parsed};
        }
      } catch {
        // Ignore malformed legacy profile
      }
    }

    if (legacyBestRaw) {
      try {
        const parsed = JSON.parse(legacyBestRaw);
        if (isPlainObject(parsed)) {
          const bScore = safeNonNegInt(parsed.bestScore, 0);
          const bStreak = safeNonNegInt(parsed.bestStreak, 0);
          mergedObj.bestScore = Math.max(
            safeNonNegInt(mergedObj.bestScore, 0),
            bScore,
          );
          mergedObj.bestStreak = Math.max(
            safeNonNegInt(mergedObj.bestStreak, 0),
            bStreak,
          );
        }
      } catch {
        // Ignore malformed legacy best scores
      }
    }

    if (legacyAudioRaw) {
      try {
        const parsed = JSON.parse(legacyAudioRaw);
        if (isPlainObject(parsed) && typeof parsed.muted === 'boolean') {
          mergedObj.settings = {
            ...(isPlainObject(mergedObj.settings) ? mergedObj.settings : {}),
            audioEnabled: !parsed.muted,
          };
        }
      } catch {
        // Ignore malformed legacy audio pref
      }
    }

    if (Object.keys(mergedObj).length === 0) return null;
    const migrated = migrateSave(mergedObj);
    return validateVaultIntegrity(migrated) ? migrated : null;
  }

  private attachLifecycleAutosave(): void {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.save({immediateCloud: true, notifyIndicator: false});
        }
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => {
        this.save({immediateCloud: true, notifyIndicator: false});
      });
    }
  }

  private buildValidatedEnvelopeString(data: SaveVaultData): string | null {
    if (!validateVaultIntegrity(data)) return null;
    try {
      const dataStr = JSON.stringify(data);
      const sig = computeChecksumHex(dataStr);
      const envelope: StoredVaultEnvelope = {
        v: data.schemaVersion,
        sig,
        data,
      };
      const serialized = JSON.stringify(envelope);
      // Verify round-trip JSON parse & signature before touching storage
      const check = parseStoredCandidate(serialized);
      if (!check) return null;
      return serialized;
    } catch {
      return null;
    }
  }

  private scheduleCloudSync(serialized: string, immediate: boolean): void {
    this.pendingCloudPayload = serialized;
    const now = Date.now();

    if (immediate || now - this.lastCloudPushMs >= this.cloudThrottleMs) {
      if (this.cloudFlushTimer !== null) {
        clearTimeout(this.cloudFlushTimer);
        this.cloudFlushTimer = null;
      }
      this.lastCloudPushMs = now;
      const toSend = this.pendingCloudPayload;
      this.pendingCloudPayload = null;
      if (toSend) {
        ytPlayables.saveData(toSend);
      }
      return;
    }

    if (this.cloudFlushTimer === null) {
      const delay = Math.max(200, this.cloudThrottleMs - (now - this.lastCloudPushMs));
      this.cloudFlushTimer = setTimeout(() => {
        this.cloudFlushTimer = null;
        const toSend = this.pendingCloudPayload;
        this.pendingCloudPayload = null;
        if (toSend) {
          this.lastCloudPushMs = Date.now();
          ytPlayables.saveData(toSend);
        }
      }, delay);
    }
  }

  /**
   * Dual-slot crash-safe write:
   * 1. Validate JSON & checksum.
   * 2. Write SSS_2027_SAVE_PRIMARY.
   * 3. Read-back verify SSS_2027_SAVE_PRIMARY before rotating into SSS_2027_SAVE_BACKUP.
   * 4. Sync to ytgame.game.saveData() via YTPlayablesBridge.
   */
  private writeDualSlot(
    next: SaveVaultData,
    syncCloud: boolean,
    immediateCloud: boolean,
  ): boolean {
    // Hotfix 16A: Defense-in-depth numeric sanitization before validation & storage
    next.lastSavedAt = sanitizeNonNegInt(
      next.lastSavedAt,
      0,
      Number.MAX_SAFE_INTEGER,
    );
    for (let i = 0; i < next.profiles.length; i++) {
      sanitizeProfileNumericsInPlace(next.profiles[i]);
    }
    const serialized = this.buildValidatedEnvelopeString(next);
    if (!serialized) return false;

    this.vault = cloneVault(next);

    // Step 1: Write Primary slot
    safeSetItem(SAVE_KEY_PRIMARY, serialized);

    // Step 2: Verify Primary slot reads back cleanly before updating Backup slot!
    const primaryReadback = safeGetItem(SAVE_KEY_PRIMARY);
    if (primaryReadback === serialized && parseStoredCandidate(primaryReadback)) {
      safeSetItem(SAVE_KEY_BACKUP, serialized);
    }

    // Maintain lightweight legacy best-score mirror for backwards compatibility
    const active = this.vault.profiles[this.vault.activeSlot];
    safeSetItem(
      LEGACY_BEST_STORAGE_KEY,
      JSON.stringify({
        bestScore: active.bestScore,
        bestStreak: active.bestStreak,
      }),
    );

    if (syncCloud) {
      this.scheduleCloudSync(serialized, immediateCloud);
    }

    const snap = this.getVaultSnapshot();
    this.listeners.forEach((fn) => fn(snap));
    return true;
  }

  private emitSavedIndicator(timestamp: number): void {
    this.saveIndicatorListeners.forEach((fn) => fn(timestamp));
  }

  // ==========================================================================
  // PUBLIC API
  // ==========================================================================

  getVaultSnapshot(): SaveVaultData {
    return cloneVault(this.vault);
  }

  getActiveSlot(): ProfileSlotIndex {
    return this.vault.activeSlot;
  }

  getActiveProfile(): ProfileSave {
    return cloneProfile(this.vault.profiles[this.vault.activeSlot]);
  }

  subscribe(listener: (vault: SaveVaultData) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  subscribeSaveIndicator(listener: (savedAt: number) => void): () => void {
    this.saveIndicatorListeners.add(listener);
    return () => {
      this.saveIndicatorListeners.delete(listener);
    };
  }

  /**
   * Explicitly persists the current vault to Primary + Backup + Cloud and
   * triggers the subtle bottom-left `SAVED ✓` indicator when `notifyIndicator !== false`.
   */
  save(options: SaveOptions = {}): boolean {
    const now = Date.now();
    const next = cloneVault(this.vault);
    next.lastSavedAt = now;
    next.profiles[next.activeSlot].lastSavedAt = now;

    const ok = this.writeDualSlot(
      next,
      true,
      options.immediateCloud ?? true,
    );
    if (ok && options.notifyIndicator !== false) {
      this.emitSavedIndicator(now);
    }
    return ok;
  }

  /**
   * Reconciles asynchronous `ytgame.game.loadData()` cloud save against the
   * local vault using highest-progress resolution across all 3 slots.
   */
  reconcileCloudSave(rawCloudJson: string | null | undefined): SaveVaultData {
    const cloudVault = parseStoredCandidate(rawCloudJson);
    if (!cloudVault) {
      return this.getVaultSnapshot();
    }

    const localScore = computeVaultProgressScore(this.vault);
    const cloudScore = computeVaultProgressScore(cloudVault);
    const base = cloudScore > localScore ? cloneVault(cloudVault) : cloneVault(this.vault);
    const other = cloudScore > localScore ? this.vault : cloudVault;

    for (let slot = 0; slot < 3; slot++) {
      base.profiles[slot] = mergeHigherProgressProfiles(
        base.profiles[slot],
        other.profiles[slot],
      );
    }

    base.lastSavedAt = Math.max(this.vault.lastSavedAt, cloudVault.lastSavedAt);
    const localContributedExtra =
      computeVaultProgressScore(base) > cloudScore + 0.01;
    this.writeDualSlot(base, localContributedExtra, false);
    return this.getVaultSnapshot();
  }

  // --- Profile Management (3 Switchable Slots + Rename + Save Code Transfer) ---

  switchProfile(slotIndex: ProfileSlotIndex): ProfileSave {
    if (this.vault.activeSlot === slotIndex) {
      return this.getActiveProfile();
    }
    const now = Date.now();
    const next = cloneVault(this.vault);
    next.activeSlot = slotIndex;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  renameSlot(slotIndex: ProfileSlotIndex, newName: string): ProfileSave {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const target = next.profiles[slotIndex];
    target.strikerName = sanitizeStrikerName(newName, slotIndex);
    target.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, false);
    this.emitSavedIndicator(now);
    return cloneProfile(this.vault.profiles[slotIndex]);
  }

  renameActiveProfile(newName: string): ProfileSave {
    return this.renameSlot(this.vault.activeSlot, newName);
  }

  /**
   * Hotfix 16B: Safely resets the targeted slot (0 | 1 | 2) back to a clean fresh
   * starter profile (`100` Gold, `0` Stars, `0` Goals, `0` Best Score/Streak,
   * `0` Playtime, starter unlocked/equipped gear only, Season 1 Episode 1,
   * Prologue Chapter 1, all skills at base Level 1, Fan Morale 50, Charity Stars 0,
   * and zero-hyphen default name `STRIKER 1` / `STRIKER 2` / `STRIKER 3`),
   * immediately persisting to Primary + Backup `localStorage` and debounced cloud sync.
   */
  resetSlot(slotIndex: ProfileSlotIndex): {
    resetProfile: ProfileSave;
    wasActiveSlot: boolean;
  } {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const fresh = createDefaultProfile(slotIndex);
    fresh.lastSavedAt = now;
    next.profiles[slotIndex] = fresh;
    next.lastSavedAt = now;
    const wasActiveSlot = next.activeSlot === slotIndex;

    // Immediate Primary + Backup localStorage write + debounced ytgame.game.saveData()
    this.writeDualSlot(next, true, false);
    this.emitSavedIndicator(now);
    return {
      resetProfile: cloneProfile(this.vault.profiles[slotIndex]),
      wasActiveSlot,
    };
  }

  exportSaveCode(slotIndex?: ProfileSlotIndex): string {
    const targetSlot = slotIndex ?? this.vault.activeSlot;
    return encodeProfileSaveCode(cloneProfile(this.vault.profiles[targetSlot]));
  }

  importSaveCode(
    rawCode: string,
    slotIndex?: ProfileSlotIndex,
  ): {ok: true; profile: ProfileSave} | {ok: false; error: string} {
    const targetSlot = slotIndex ?? this.vault.activeSlot;
    const decoded = decodeProfileSaveCode(rawCode, targetSlot);
    if (!decoded.ok) {
      return decoded;
    }

    const now = Date.now();
    const next = cloneVault(this.vault);
    next.profiles[targetSlot] = cloneProfile(decoded.profile);
    next.profiles[targetSlot].slotIndex = targetSlot;
    next.profiles[targetSlot].lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {ok: true, profile: cloneProfile(this.vault.profiles[targetSlot])};
  }

  // --- Gameplay Progression Mutations ---

  addPlaytime(deltaSeconds: number, triggerIndicator = false): void {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.totalPlaytimeSec += deltaSeconds;
    const now = Date.now();
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    // Throttled cloud write, silent local persist so playtime never spams SAVED ✓ every second
    this.writeDualSlot(next, true, false);
    if (triggerIndicator) {
      this.emitSavedIndicator(now);
    }
  }

  recordGoalScored(params: {
    score: number;
    streak: number;
    goldEarned: number;
    isEndlessMode: boolean;
  }): ProfileSave {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];

    active.totalGoals = sanitizeNonNegInt(active.totalGoals, 0) + 1;
    active.totalGoalsScored = active.totalGoals;
    const safeGoldGain = sanitizeNonNegInt(
      Number.isFinite(params.goldEarned) ? Math.round(params.goldEarned) : 0,
      0,
    );
    if (safeGoldGain > 0) {
      active.goldCoins = sanitizeNonNegInt(active.goldCoins, 0) + safeGoldGain;
    }

    const safeScore = sanitizeNonNegInt(params.score, 0);
    const safeStreak = sanitizeNonNegInt(params.streak, 0);
    if (params.isEndlessMode) {
      active.bestEndlessScore = Math.max(active.bestEndlessScore, safeScore);
    }
    active.bestScore = Math.max(
      active.bestScore,
      safeScore,
      active.bestEndlessScore,
    );
    active.bestStreak = Math.max(active.bestStreak, safeStreak);
    active.bestEndlessStreak = Math.max(
      active.bestEndlessStreak,
      active.bestStreak,
      safeStreak,
    );
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  recordLevelStars(levelId: string, starsEarned: number): ProfileSave {
    if (!levelId || !Number.isFinite(starsEarned) || starsEarned <= 0) {
      return this.getActiveProfile();
    }
    const safeStars = Math.max(1, Math.min(3, Math.floor(starsEarned)));
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    const prev = active.levelStars[levelId] ?? 0;
    if (safeStars > prev) {
      active.levelStars[levelId] = safeStars;
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  addGold(amount: number, showIndicator = true): ProfileSave {
    if (!Number.isFinite(amount) || amount <= 0) return this.getActiveProfile();
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.goldCoins += Math.round(amount);
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    if (showIndicator) this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  spendGold(
    amount: number,
    showIndicator = true,
  ): {ok: boolean; profile: ProfileSave} {
    if (!Number.isFinite(amount)) {
      return {ok: false, profile: this.getActiveProfile()};
    }
    const cost = sanitizeNonNegInt(amount, 0);
    if (cost <= 0) {
      return {ok: true, profile: this.getActiveProfile()};
    }
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    if (activeCur.goldCoins < cost) {
      return {ok: false, profile: this.getActiveProfile()};
    }
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.goldCoins = Math.max(0, active.goldCoins - cost);
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    if (showIndicator) this.emitSavedIndicator(now);
    return {ok: true, profile: this.getActiveProfile()};
  }

  incrementCupTrophies(): ProfileSave {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.cupTrophies += 1;
    active.holidayCupWon = true;
    if (
      !active.trophyEarnedDates.holiday_cup_2027 ||
      active.trophyEarnedDates.holiday_cup_2027 === 'EARNED'
    ) {
      active.trophyEarnedDates.holiday_cup_2027 = formatTrophyEarnedDate(now);
    }
    if (!active.unlockedReels.includes('CUP_2027')) {
      active.unlockedReels.push('CUP_2027');
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  recordRunScores(
    score: number,
    streak: number,
    isEndlessMode: boolean,
    forceSave = false,
  ): ProfileSave {
    const safeScore = sanitizeNonNegInt(score, 0);
    const safeStreak = sanitizeNonNegInt(streak, 0);
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    const nextBestEndless = isEndlessMode
      ? Math.max(activeCur.bestEndlessScore, safeScore)
      : activeCur.bestEndlessScore;
    const nextBestScore = Math.max(
      activeCur.bestScore,
      safeScore,
      nextBestEndless,
    );
    const nextBestStreak = Math.max(activeCur.bestStreak, safeStreak);

    if (
      !forceSave &&
      nextBestEndless === activeCur.bestEndlessScore &&
      nextBestScore === activeCur.bestScore &&
      nextBestStreak === activeCur.bestStreak
    ) {
      return this.getActiveProfile();
    }

    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.bestEndlessScore = nextBestEndless;
    active.bestScore = nextBestScore;
    active.bestStreak = nextBestStreak;
    active.bestEndlessStreak = Math.max(
      active.bestEndlessStreak,
      nextBestStreak,
    );
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  equipCosmetic(category: string, itemId: string): ProfileSave {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    if (
      active.equipped[category] === itemId &&
      (category !== 'explosion' || active.equippedExplosion === itemId)
    ) {
      return this.getActiveProfile();
    }
    active.equipped[category] = itemId;
    if (category === 'explosion') {
      active.equippedExplosion = itemId;
    }
    if (!active.unlockedIds.includes(itemId)) {
      active.unlockedIds.push(itemId);
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  unlockAndEquipCosmetic(
    category: string,
    itemId: string,
    price: number,
  ): {ok: boolean; profile: ProfileSave} {
    if (!Number.isFinite(price) || price < 0) {
      return {ok: false, profile: this.getActiveProfile()};
    }
    const safePrice = sanitizeNonNegInt(price, 0);
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    if (activeCur.goldCoins < safePrice) {
      return {ok: false, profile: this.getActiveProfile()};
    }

    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.goldCoins = Math.max(
      0,
      sanitizeNonNegInt(active.goldCoins, 0) - safePrice,
    );
    if (!active.unlockedIds.includes(itemId)) {
      active.unlockedIds.push(itemId);
    }
    active.equipped[category] = itemId;
    if (category === 'explosion') {
      active.equippedExplosion = itemId;
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {ok: true, profile: this.getActiveProfile()};
  }

  updateSettings(partial: Partial<ProfileSettings>): ProfileSave {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.settings = {
      ...active.settings,
      ...partial,
    };
    if (typeof partial.musicEnabled === 'boolean') {
      active.musicEnabled = partial.musicEnabled;
      active.settings.musicEnabled = partial.musicEnabled;
    }
    if (typeof partial.sfxEnabled === 'boolean') {
      active.sfxEnabled = partial.sfxEnabled;
      active.settings.sfxEnabled = partial.sfxEnabled;
    }
    if (
      typeof partial.audioEnabled === 'boolean' &&
      partial.musicEnabled === undefined &&
      partial.sfxEnabled === undefined
    ) {
      active.musicEnabled = partial.audioEnabled;
      active.sfxEnabled = partial.audioEnabled;
      active.settings.musicEnabled = partial.audioEnabled;
      active.settings.sfxEnabled = partial.audioEnabled;
    }
    active.settings.audioEnabled = active.musicEnabled || active.sfxEnabled;

    if (typeof partial.musicVolume === 'number' && Number.isFinite(partial.musicVolume)) {
      const vol = clampUnitVolume(partial.musicVolume, DEFAULT_MUSIC_VOLUME);
      active.musicVolume = vol;
      active.settings.musicVolume = vol;
    }
    if (typeof partial.sfxVolume === 'number' && Number.isFinite(partial.sfxVolume)) {
      const vol = clampUnitVolume(partial.sfxVolume, DEFAULT_SFX_VOLUME);
      active.sfxVolume = vol;
      active.settings.sfxVolume = vol;
    }
    if (typeof partial.wingmanAssistEnabled === 'boolean') {
      active.wingmanAssistEnabled = partial.wingmanAssistEnabled;
      active.settings.wingmanAssistEnabled = partial.wingmanAssistEnabled;
    }
    if (isValidDominantFoot(partial.dominantFoot)) {
      active.dominantFoot = partial.dominantFoot;
      active.settings.dominantFoot = partial.dominantFoot;
    }
    if (
      typeof partial.selectedTrackId === 'string' &&
      isValidTrackSelectionId(partial.selectedTrackId)
    ) {
      active.selectedTrackId = partial.selectedTrackId;
      active.settings.selectedTrackId = partial.selectedTrackId;
      if (partial.selectedTrackId !== 'auto') {
        const idx = getTrackIndexById(partial.selectedTrackId);
        active.selectedTrackIndex = idx;
        active.settings.selectedTrackIndex = idx;
      }
    }
    if (
      typeof partial.selectedTrackIndex === 'number' &&
      Number.isFinite(partial.selectedTrackIndex)
    ) {
      const idx = clampTrackIndex(
        partial.selectedTrackIndex,
        DEFAULT_SELECTED_TRACK_INDEX,
      );
      active.selectedTrackIndex = idx;
      active.settings.selectedTrackIndex = idx;
      if (partial.selectedTrackId === undefined) {
        const trackId = getSoundtrackByIndex(idx).id;
        active.selectedTrackId = trackId;
        active.settings.selectedTrackId = trackId;
      }
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, false);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  setSelectedTrackId(trackId: string): ProfileSave {
    const validId = isValidTrackSelectionId(trackId)
      ? trackId
      : DEFAULT_SELECTED_TRACK_ID;
    return this.updateSettings({selectedTrackId: validId});
  }

  setSelectedTrackIndex(trackIndex: number): ProfileSave {
    const safeIdx = clampTrackIndex(trackIndex, DEFAULT_SELECTED_TRACK_INDEX);
    const track = getSoundtrackByIndex(safeIdx);
    return this.updateSettings({
      selectedTrackIndex: safeIdx,
      selectedTrackId: track.id,
    });
  }

  setDominantFoot(foot: DominantFoot): ProfileSave {
    const safeFoot = isValidDominantFoot(foot) ? foot : DEFAULT_DOMINANT_FOOT;
    return this.updateSettings({dominantFoot: safeFoot});
  }

  // --- Session 3: ROAD TO 2027 Guided Prologue Persistence ---

  recordStoryChapterCleared(clearedChapter: number): ProfileSave {
    const safeCleared = clampFinite(Math.floor(clearedChapter), 1, 5, 1);
    const nextUnlock = Math.min(5, safeCleared + 1);
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.storyChapterUnlocked = Math.max(
      active.storyChapterUnlocked,
      nextUnlock,
    );
    const prologueReelId = `P0${safeCleared}`;
    if (
      isValidTheaterReelId(prologueReelId) &&
      !active.unlockedReels.includes(prologueReelId)
    ) {
      active.unlockedReels.push(prologueReelId);
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }

  completeStoryPrologue(
    firstClearGoldReward: number,
    bonusUnlockIds: readonly string[],
  ): {
    profile: ProfileSave;
    goldAwarded: number;
    newlyUnlockedIds: string[];
  } {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];

    let goldAwarded = 0;
    const safeReward = sanitizeNonNegInt(
      Number.isFinite(firstClearGoldReward)
        ? Math.round(firstClearGoldReward)
        : 0,
      0,
    );
    if (!active.storyFinaleRewardClaimed && safeReward > 0) {
      goldAwarded = safeReward;
      active.goldCoins = sanitizeNonNegInt(active.goldCoins, 0) + goldAwarded;
      active.storyFinaleRewardClaimed = true;
    }

    const newlyUnlockedIds: string[] = [];
    for (const id of bonusUnlockIds) {
      if (id && !active.unlockedIds.includes(id)) {
        active.unlockedIds.push(id);
        newlyUnlockedIds.push(id);
      }
    }

    active.storyChapterUnlocked = 5;
    active.storyCompleted = true;
    for (let ch = 1; ch <= 5; ch++) {
      const rid = `P0${ch}`;
      if (!active.unlockedReels.includes(rid)) {
        active.unlockedReels.push(rid);
      }
    }
    if (
      !active.trophyEarnedDates.road_to_2027 ||
      active.trophyEarnedDates.road_to_2027 === 'EARNED'
    ) {
      active.trophyEarnedDates.road_to_2027 = formatTrophyEarnedDate(now);
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);

    return {
      profile: this.getActiveProfile(),
      goldAwarded,
      newlyUnlockedIds,
    };
  }

  // --- Session 4A: 20-Season / 400-Episode Career Persistence ---

  recordCareerEpisodeCleared(
    episodeId: string,
    globalIndex: number,
    starsEarned: number,
  ): {
    profile: ProfileSave;
    prevStars: number;
    bestStars: number;
    isFirstClear: boolean;
    isFirstThreeStar: boolean;
  } {
    const safeStars = clampFinite(Math.floor(starsEarned), 1, 3, 1);
    const safeGlobal = clampFinite(Math.floor(globalIndex), 1, 400, 1);
    const key = episodeId.trim().toUpperCase();
    const now = Date.now();

    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    const prevStars = active.careerStars[key] ?? 0;
    const bestStars = Math.max(prevStars, safeStars);
    if (key.length > 0) {
      active.careerStars[key] = bestStars;
      const finaleMatch = /^S(\d{2})E20$/.exec(key);
      if (finaleMatch) {
        const trophyId = `season_${finaleMatch[1]}`;
        if (
          !active.trophyEarnedDates[trophyId] ||
          active.trophyEarnedDates[trophyId] === 'EARNED'
        ) {
          active.trophyEarnedDates[trophyId] = formatTrophyEarnedDate(now);
        }
        const seasonNum = Number.parseInt(finaleMatch[1], 10);
        const seasonReelId = `S${finaleMatch[1]}`;
        if (
          isValidTheaterReelId(seasonReelId) &&
          !active.unlockedReels.includes(seasonReelId)
        ) {
          active.unlockedReels.push(seasonReelId);
        }
        const grandEndingId = getGrandEndingIdForSeason(seasonNum);
        if (grandEndingId && !active.unlockedReels.includes(grandEndingId)) {
          active.unlockedReels.push(grandEndingId);
        }
      }
    }
    const nextUnlocked = Math.min(400, safeGlobal + 1);
    active.currentCareerEpisode = Math.max(
      active.currentCareerEpisode,
      nextUnlocked,
    );
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);

    return {
      profile: this.getActiveProfile(),
      prevStars,
      bestStars,
      isFirstClear: prevStars === 0,
      isFirstThreeStar: safeStars === 3 && prevStars < 3,
    };
  }

  /**
   * Idempotently claims a first-clear Career Season Finale bonus (such as
   * S05E20 Promotion Bonus or S10E20 Nutcracker Guard Boss +150 GOLD Bonus Chest).
   * Never awards gold twice across replays, save migrations, or cloud merges.
   */
  claimCareerBonusOnce(
    bonusKey: string,
    goldAmount: number,
  ): {
    claimed: boolean;
    goldAwarded: number;
    profile: ProfileSave;
  } {
    const key = bonusKey.trim().toUpperCase();
    const safeGold = sanitizeNonNegInt(
      Number.isFinite(goldAmount) ? Math.round(goldAmount) : 0,
      0,
    );
    if (!key || safeGold <= 0) {
      return {
        claimed: false,
        goldAwarded: 0,
        profile: this.getActiveProfile(),
      };
    }

    const activeCur = this.vault.profiles[this.vault.activeSlot];
    if (activeCur.claimedCareerBonuses.includes(key)) {
      return {
        claimed: false,
        goldAwarded: 0,
        profile: this.getActiveProfile(),
      };
    }

    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.claimedCareerBonuses.push(key);
    active.goldCoins += safeGold;
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);

    return {
      claimed: true,
      goldAwarded: safeGold,
      profile: this.getActiveProfile(),
    };
  }

  /**
   * Idempotently claims the Grand Saga Finale (`S20E20`) rewards:
   * - First clear awards `goldAmount` (`+500 GOLD`), unlocks `eternal_2027_citadel`
   *   and `mascot_2027_golden_dragon`, and auto-equips `mascot_2027_golden_dragon`
   *   forward-compatibly into `equipped.mascot`.
   * - Replaying `S20E20` never re-farms gold while guaranteeing all finale unlocks stay owned.
   */
  claimCareerFinaleRewardsOnce(
    bonusKey: string,
    goldAmount: number,
    unlockIds: readonly string[],
    autoEquipMascot?: string,
  ): {
    claimed: boolean;
    goldAwarded: number;
    newlyUnlockedIds: string[];
    profile: ProfileSave;
  } {
    const key = bonusKey.trim().toUpperCase();
    const safeGold = sanitizeNonNegInt(
      Number.isFinite(goldAmount) ? Math.round(goldAmount) : 0,
      0,
    );
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    const alreadyClaimed = key.length > 0 && activeCur.claimedCareerBonuses.includes(key);

    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];

    let goldAwarded = 0;
    if (!alreadyClaimed && key.length > 0) {
      active.claimedCareerBonuses.push(key);
      if (safeGold > 0) {
        active.goldCoins += safeGold;
        goldAwarded = safeGold;
      }
    }

    const newlyUnlockedIds: string[] = [];
    for (const rawId of unlockIds) {
      const id = rawId.trim();
      if (id && !active.unlockedIds.includes(id)) {
        active.unlockedIds.push(id);
        newlyUnlockedIds.push(id);
      }
    }

    let mascotChanged = false;
    if (
      autoEquipMascot &&
      autoEquipMascot.trim().length > 0 &&
      (!active.equipped.mascot ||
        active.equipped.mascot.trim().length === 0 ||
        active.equipped.mascot === 'pip_penguin')
    ) {
      active.equipped.mascot = autoEquipMascot.trim();
      mascotChanged = true;
    }

    if (!alreadyClaimed || newlyUnlockedIds.length > 0 || mascotChanged) {
      active.lastSavedAt = now;
      next.lastSavedAt = now;
      this.writeDualSlot(next, true, true);
      this.emitSavedIndicator(now);
    }

    return {
      claimed: !alreadyClaimed,
      goldAwarded,
      newlyUnlockedIds,
      profile: this.getActiveProfile(),
    };
  }

  /**
   * Session 6B: Grants free Season Milestone Exclusive cosmetic unlocks
   * (Seasons 5, 10, 15, and 20) idempotently and saves to Primary + Backup + Cloud.
   */
  grantMilestoneUnlockIds(unlockIds: readonly string[]): {
    newlyUnlockedIds: string[];
    profile: ProfileSave;
  } {
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    const toAdd: string[] = [];
    for (const rawId of unlockIds) {
      const id = rawId.trim();
      if (id && !activeCur.unlockedIds.includes(id) && !toAdd.includes(id)) {
        toAdd.push(id);
      }
    }
    if (toAdd.length === 0) {
      return {newlyUnlockedIds: [], profile: this.getActiveProfile()};
    }

    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    for (const id of toAdd) {
      active.unlockedIds.push(id);
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);

    return {
      newlyUnlockedIds: toAdd,
      profile: this.getActiveProfile(),
    };
  }

  // --- Session 5: Pro Striker Skills & Clockwork Soldier Free Rewind Counter ---

  upgradeProSkill(
    skillId: string,
    nextLevel: number,
    costGold: number,
  ): {ok: boolean; profile: ProfileSave} {
    if (!Number.isFinite(nextLevel) || !Number.isFinite(costGold) || costGold < 0) {
      return {ok: false, profile: this.getActiveProfile()};
    }
    const safeNext = clampFinite(Math.floor(nextLevel), 2, 10, 2);
    const safeCost = sanitizeNonNegInt(costGold, 0);
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    const currentLvl = Math.max(1, Math.floor(activeCur.skillLevels[skillId] ?? 1));
    if (currentLvl >= 10 || safeNext <= currentLvl || activeCur.goldCoins < safeCost) {
      return {ok: false, profile: this.getActiveProfile()};
    }

    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.goldCoins = Math.max(0, active.goldCoins - safeCost);
    active.skillLevels[skillId] = safeNext;
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {ok: true, profile: this.getActiveProfile()};
  }

  incrementClockworkCareerCounter(): {
    grantedCharge: boolean;
    totalCharges: number;
    profile: ProfileSave;
  } {
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    const nextCount = active.careerEpisodesSinceRewind + 1;
    let grantedCharge = false;
    if (nextCount >= 5) {
      active.careerEpisodesSinceRewind = 0;
      active.clockworkRewindCharges = Math.min(
        20,
        active.clockworkRewindCharges + 1,
      );
      grantedCharge = true;
    } else {
      active.careerEpisodesSinceRewind = nextCount;
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {
      grantedCharge,
      totalCharges: active.clockworkRewindCharges,
      profile: this.getActiveProfile(),
    };
  }

  consumeClockworkRewindCharge(): {
    consumed: boolean;
    remaining: number;
    profile: ProfileSave;
  } {
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    if (activeCur.clockworkRewindCharges <= 0) {
      return {consumed: false, remaining: 0, profile: this.getActiveProfile()};
    }
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.clockworkRewindCharges = Math.max(
      0,
      active.clockworkRewindCharges - 1,
    );
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {
      consumed: true,
      remaining: active.clockworkRewindCharges,
      profile: this.getActiveProfile(),
    };
  }

  // --- Session 13: Daily Challenge First Clear Bonus (+250G once per calendar day YYYYMMDD) ---

  isDailyChallengeClaimedToday(dateKey: string): boolean {
    if (!isValidDateKey(dateKey)) return false;
    return this.vault.profiles[this.vault.activeSlot].lastDailyChallengeDate === dateKey;
  }

  claimDailyChallengeOnce(
    dateKey: string,
    goldAmount: number,
  ): {
    claimed: boolean;
    goldAwarded: number;
    profile: ProfileSave;
  } {
    const safeGold = sanitizeNonNegInt(
      Number.isFinite(goldAmount) ? Math.round(goldAmount) : 0,
      0,
    );
    if (!isValidDateKey(dateKey) || safeGold <= 0) {
      return {
        claimed: false,
        goldAwarded: 0,
        profile: this.getActiveProfile(),
      };
    }
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    if (activeCur.lastDailyChallengeDate === dateKey) {
      return {
        claimed: false,
        goldAwarded: 0,
        profile: this.getActiveProfile(),
      };
    }
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.lastDailyChallengeDate = dateKey;
    active.goldCoins += safeGold;
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {
      claimed: true,
      goldAwarded: safeGold,
      profile: this.getActiveProfile(),
    };
  }

  // --- Session 14A: Clubhouse Hub Persistence (Skill Cone Drill & Media Interview) ---

  recordConeDrillComplete(params: {
    score: number;
    goldEarned: number;
    activateBoost?: boolean;
  }): {
    profile: ProfileSave;
    isNewBest: boolean;
    goldAwarded: number;
  } {
    const safeScore = sanitizeNonNegInt(params.score, 0);
    const safeGold = sanitizeNonNegInt(
      Number.isFinite(params.goldEarned) ? Math.round(params.goldEarned) : 0,
      0,
    );
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    const isNewBest = safeScore > active.bestConeDrillScore;

    if (isNewBest) {
      active.bestConeDrillScore = safeScore;
    }
    if (safeGold > 0) {
      active.goldCoins += safeGold;
    }
    if (params.activateBoost !== false) {
      active.nextMatchSkillBoost = true;
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {
      profile: this.getActiveProfile(),
      isNewBest,
      goldAwarded: safeGold,
    };
  }

  recordMediaInterviewComplete(params: {
    moraleGain: number;
    goldEarned: number;
  }): {
    profile: ProfileSave;
    newFanMorale: number;
    actualMoraleGain: number;
    goldAwarded: number;
  } {
    const safeGold = sanitizeNonNegInt(
      Number.isFinite(params.goldEarned) ? Math.round(params.goldEarned) : 0,
      0,
    );
    const safeDelta = Number.isFinite(params.moraleGain)
      ? Math.round(params.moraleGain)
      : 0;
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];

    const prevMorale = clampFanMorale(active.fanMorale, DEFAULT_FAN_MORALE);
    const newFanMorale = clampFanMorale(prevMorale + safeDelta, prevMorale);
    active.fanMorale = newFanMorale;
    active.interviewsCompleted += 1;
    if (safeGold > 0) {
      active.goldCoins += safeGold;
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {
      profile: this.getActiveProfile(),
      newFanMorale,
      actualMoraleGain: Math.max(0, newFanMorale - prevMorale),
      goldAwarded: safeGold,
    };
  }

  consumeNextMatchSkillBoost(): ProfileSave {
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    if (!activeCur.nextMatchSkillBoost) {
      return this.getActiveProfile();
    }
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.nextMatchSkillBoost = false;
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, true);
    return this.getActiveProfile();
  }

  // --- Session 14B: Clubhouse Rooms 03 & 04 Persistence (Dance Floor & Charity Toss) ---

  recordDanceFloorComplete(params: {
    score: number;
    goldEarned: number;
    moraleGain: number;
  }): {
    profile: ProfileSave;
    isNewBest: boolean;
    newFanMorale: number;
    actualMoraleGain: number;
    goldAwarded: number;
  } {
    const safeScore = sanitizeNonNegInt(params.score, 0);
    const safeGold = sanitizeNonNegInt(
      Number.isFinite(params.goldEarned) ? Math.round(params.goldEarned) : 0,
      0,
    );
    const safeDelta = Number.isFinite(params.moraleGain)
      ? Math.round(params.moraleGain)
      : 0;
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];

    const isNewBest = safeScore > active.bestDanceScore;
    if (isNewBest) {
      active.bestDanceScore = safeScore;
    }
    const prevMorale = clampFanMorale(active.fanMorale, DEFAULT_FAN_MORALE);
    const newFanMorale = clampFanMorale(prevMorale + safeDelta, prevMorale);
    active.fanMorale = newFanMorale;
    if (safeGold > 0) {
      active.goldCoins += safeGold;
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {
      profile: this.getActiveProfile(),
      isNewBest,
      newFanMorale,
      actualMoraleGain: Math.max(0, newFanMorale - prevMorale),
      goldAwarded: safeGold,
    };
  }

  recordCharityTossComplete(params: {
    giftsDelivered: number;
    starsEarned: number;
    goldEarned: number;
  }): {
    profile: ProfileSave;
    isNewBest: boolean;
    totalCharityStars: number;
    starsAwarded: number;
    goldAwarded: number;
  } {
    const safeGifts = sanitizeNonNegInt(params.giftsDelivered, 0);
    const safeStars = clampFinite(Math.floor(params.starsEarned), 0, 3, 0);
    const safeGold = sanitizeNonNegInt(
      Number.isFinite(params.goldEarned) ? Math.round(params.goldEarned) : 0,
      0,
    );
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];

    const isNewBest = safeGifts > active.bestCharityScore;
    if (isNewBest) {
      active.bestCharityScore = safeGifts;
    }
    active.charityStars = Math.max(0, active.charityStars + safeStars);
    if (safeGold > 0) {
      active.goldCoins += safeGold;
    }
    active.lastSavedAt = now;
    next.lastSavedAt = now;

    this.writeDualSlot(next, true, true);
    this.emitSavedIndicator(now);
    return {
      profile: this.getActiveProfile(),
      isNewBest,
      totalCharityStars: active.charityStars,
      starsAwarded: safeStars,
      goldAwarded: safeGold,
    };
  }

  // --- Session 15A: Movie Theater Reel Watched Persistence ---

  markTheaterReelWatched(reelId: string): ProfileSave {
    if (!isValidTheaterReelId(reelId)) {
      return this.getActiveProfile();
    }
    const activeCur = this.vault.profiles[this.vault.activeSlot];
    if (
      !activeCur.unlockedReels.includes(reelId) ||
      activeCur.watchedReels.includes(reelId)
    ) {
      return this.getActiveProfile();
    }
    const now = Date.now();
    const next = cloneVault(this.vault);
    const active = next.profiles[next.activeSlot];
    active.watchedReels.push(reelId);
    active.lastSavedAt = now;
    next.lastSavedAt = now;
    this.writeDualSlot(next, true, false);
    this.emitSavedIndicator(now);
    return this.getActiveProfile();
  }
}

/** Shared singleton future-proof SaveVault engine. */
export const saveVault = new SaveVaultEngine();
