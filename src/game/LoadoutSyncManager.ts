// ============================================================================
// SESSION 8: GLOBAL CROSS-MODE INTEGRATION & UNIFIED LOADOUT SYNC MANAGER
// Single authoritative source of truth bridging `SaveVault` + `LockerRoomStore`
// + `MascotAndSkillsData` + `SoundEngine` across ALL 4 modes:
//   - ROAD TO 2027 (Prologue & Cutscenes)
//   - CAREER SEASONS (20 Seasons / 400 Episodes)
//   - 2027 HOLIDAY CUP (5-Stage Knockout Tournament)
//   - ENDLESS STREAK (Infinite High-Score Run)
// as well as Title Screen, Locker Room, Career Selector, and Highlight Replays.
// Strict B2 Clear English & zero special characters via `sanitizeStoryText()`.
// ============================================================================

import {CUP_STAGES, getConfig, TOTAL_CUP_STAGES} from '../../constants';
import {
  COSMETIC_CATALOG,
  CosmeticItem,
  EquippedLoadout,
  getCosmeticById,
  GoalieVisualSpec,
  lockerStore,
  resolveLoadoutSpecs,
} from '../../LockerRoomStore';
import {
  getHighestUnlockedCareerSeason,
  getMascotSpec,
  getProSkillLevel,
  MascotId,
  PRO_STRIKER_SKILLS,
  ProSkillId,
  SidelineMascotSpec,
} from '../../MascotAndSkillsData';
import {sanitizeStoryText} from '../../RealmOneStoryData';
import {ProfileSave, saveVault} from '../../SaveVault';
import {
  ActiveTrackInfo,
  AudioMixSettings,
  MusicGameMode,
  MusicState,
  ProceduralAudioEngine,
  soundEngine,
} from '../../SoundEngine';
import {clamp, gameAudio} from '../../utils/helper';
import {ytPlayables} from '../../YTPlayablesBridge';
import {formatGoldNumber} from './EconomySystem';
import {
  DEFAULT_DOMINANT_FOOT,
  DominantFoot,
  isValidDominantFoot,
} from './FootballPhysics2D';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================

export type LoadoutGameMode =
  | 'ROAD_TO_2027'
  | 'CAREER_SEASONS'
  | 'HOLIDAY_CUP'
  | 'ENDLESS_STREAK'
  | 'TITLE'
  | 'LOCKER_ROOM'
  | 'CAREER_SELECT'
  | 'STORY_CUTSCENE'
  | 'HIGHLIGHT_REPLAY';

export interface MatchLoadoutContext {
  /** Optional preview override (used live inside Locker Room). */
  previewLoadout?: EquippedLoadout | null;
  /** Optional recorded replay loadout override. */
  replayLoadout?: EquippedLoadout | null;
  /** Optional replay mode info when resolving a recorded clip. */
  replayWasEndless?: boolean;
  replayStageIndex?: number;
  /** Active Cup stage (1..5) for Boss Keeper skin resolution. */
  cupStage?: number;
  /** Scripted rival goalkeeper skin ID (Career episode or Story chapter). */
  scriptedGoalieSkinId?: string | null;
  /** Scripted stadium ID (Career episode or Story chapter). */
  scriptedStadiumId?: string | null;
  /** Live stadium preview ID inside STATE_CAREER_SELECT. */
  previewStadiumId?: string | null;
  /** Optional scripted top-corner ornament override (e.g., Season 6 Gingerbread Stars). */
  ornamentOverride?: string | null;
}

export interface ResolvedMatchLoadout {
  /** Effective loadout with mode-appropriate Stadium / Ornament / Goalie resolution. */
  loadout: EquippedLoadout;
  /** Full resolved visual specs matching `loadout`. */
  specs: ReturnType<typeof resolveLoadoutSpecs>;
  /** Effective rival goalkeeper skin ID (equipped in Endless/Title/Locker; Boss in Cup/Story/Career). */
  effectiveGoalieSkinId: string;
  /** Effective rival goalkeeper visual spec ready for Canvas rendering. */
  effectiveGoalieSpec: GoalieVisualSpec;
  /** Effective stadium ID (equipped in Endless/Title/Locker/Cup; scripted in Story/Career). */
  effectiveStadiumId: string;
  /** Equipped Sideline Mascot spec (rendered cheering at x: 68, y: 630 across all 4 modes). */
  mascotSpec: SidelineMascotSpec;
}

export interface UnifiedGameplayModifiers {
  /** Active equipped Sideline Mascot ID & spec. */
  mascotId: MascotId;
  mascotSpec: SidelineMascotSpec;
  /** Highest Career Season unlocked (1..20) governing progressive Pro Skill unlocks. */
  highestUnlockedSeason: number;
  /** Resolved effective level (0 if locked, 1..10 if unlocked) for all 12 Pro Striker Skills. */
  skillLevels: Record<ProSkillId, number>;

  // --- Mascot Passive Perks (All 10 Sideline Mascots) ---
  /** Pip the Penguin: 0.85x wind drift, else 1.0x. */
  mascotWindScale: number;
  /** Barnaby Snow Bear: 1.12x corner ornament hit radius, else 1.0x. */
  ornamentHitRangeMultiplier: number;
  /** Jingles the Elf (+15%) / 2027 Golden Dragon (+25%) match Gold multiplier. */
  mascotGoldMultiplier: number;
  /** Blitzen Mini Reindeer: 2 goals for Fireball Fever instead of 3. */
  fireballStreakRequired: number;
  /** Nutcracker Drummer: 0.85x moving pitch hazard speed, else 1.0x. */
  mascotHazardSpeedMultiplier: number;
  /** Frosty Yeti Cub: freezes rival keeper briefly on >= 90% power shots. */
  keeperFreezeOnHighPower: boolean;
  keeperFreezeDurationSec: number;
  keeperFreezeMinPowerPct: number;
  /** Aurora Fox: extends aim curve preview line further down pitch. */
  extendedAimPreview: boolean;
  /** Clockwork Soldier: grants 1 free Holiday Rewind every 5 Career episodes cleared. */
  clockworkRewindEnabled: boolean;
  /** Starlight Phoenix: aerial volleys ignite Fireball Fever right away. */
  aerialVolleyInstantFireball: boolean;
  /** 2027 Golden Dragon: launches golden sky fireworks & dragon sparks on every goal. */
  goldenDragonFireworks: boolean;

  // --- Pro Striker Skill Modifiers (All 12 Skills, Levels 1..10) ---
  /** Outside Foot Curve: extra banana curl authority (+2.5% per level). */
  outsideFootCurveBoost: number;
  /** Dipping Knuckle Shot: level (0..10) driving late crossbar dip control. */
  dippingKnuckleLevel: number;
  /** Soft Loft Chip: level (0..10) driving high chip arc & sweeper clearance. */
  softLoftChipLevel: number;
  /** Steady Wind Control: 1 - lvl * 0.03 (clamped >= 0.60). */
  windSkillScale: number;
  /** Combined Pip the Penguin * Steady Wind Control lateral wind drift scale. */
  effectiveWindDriftScale: number;
  /** Rocket Shot Power: raised top ball speed ceiling (base + lvl * 2.5 km/h). */
  rocketShotMaxSpeedKmh: number;
  /** Rocket Shot Power: spline speed velocity multiplier (1 + lvl * 0.015). */
  rocketShotSpeedMultiplier: number;
  /** Bicycle Volley Timing: level (0..10) widening bullet-time window & duration. */
  bicycleVolleyTimingLevel: number;
  /** Power Header Leap: level (0..10), bonus points (+15/lvl) & aerial redirect velocity boosts. */
  powerHeaderLeapLevel: number;
  powerHeaderBonusPoints: number;
  twoPassSpeedMultiplier: number;
  singleRedirectSpeedMultiplier: number;
  /** Ice Grip Cleats: reduces swirling storm wind wobble (max(0.35, 1 - lvl * 0.06)). */
  iceGripSwirlScale: number;
  /** Quick Pass Vision: widened teammate pass target ring radius in logical px. */
  effectiveWingmanRingRadiusPx: number;
  /** Calm Final Shot: level (0..10) & gentle tempo slowdown on final remaining star. */
  calmFinalShotLevel: number;
  calmFinalShotTempoScale: number;
  /** Captain Morale Boost: level (0..10) & Star Shield saves per match (1, or 2 at Lvl 8+). */
  captainMoraleBoostLevel: number;
  captainMaxSavesPerMatch: number;
  /** 2027 Champion Instinct: bonus points & Gold multiplier (1 + lvl * 0.03). */
  championInstinctMultiplier: number;

  // --- Session 14A Clubhouse Modifiers (Next-Match +15% Pro Skill Boost & Fan Morale) ---
  /** True when player finished a Clubhouse Skill Cone Drill for a +15% Pro Skill Boost. */
  nextMatchSkillBoostActive: boolean;
  /** 1.15 when nextMatchSkillBoostActive is true, else 1.0. */
  proSkillBoostMultiplier: number;
  /** Current Clubhouse Fan Morale (0..100). */
  fanMorale: number;
  /** High Fan Morale (>= 75%) makes stadium bleachers cheer livelier on goals. */
  fanMoraleHighCheer: boolean;
  /** Very High Fan Morale (>= 80%) awards +5% celebratory score bonus on goals. */
  fanMoraleGoalScoreMultiplier: number;
}

export interface PlayerProgressSummary {
  goldCoins: number;
  currentSeason: number; // 1..20
  totalSeasons: number; // 20
  prologueCompleted: boolean;
  prologueStatus: 'COMPLETE' | 'IN PROGRESS';
  unlockedCount: number; // 0..110 (deduplicated strictly against the 110 official unlockables)
  totalUnlockables: number; // 110
  // Sanitized B2 clear English formatted readouts (zero hyphens, dashes, asterisks, or ellipsis)
  goldLabel: string;
  seasonLabel: string;
  prologueLabel: string;
  unlockedLabel: string;
}

export interface SyncAudioResult {
  trackInfo: ActiveTrackInfo;
  audioMix: AudioMixSettings;
}

export interface SyncAllOptions {
  soundEngineInstance?: ProceduralAudioEngine;
  mode?: LoadoutGameMode;
  audioContext?: Partial<MusicState>;
  /** Persist SaveVault immediately before broadcasting sync. */
  flushSave?: boolean;
}

// ============================================================================
// OFFICIAL 110 UNLOCKABLE COSMETICS REGISTRY
// 15 Jerseys + 15 Headgear + 15 Ball Skins + 15 Goalie Skins + 15 Stadiums +
// 15 Ornaments (90 core) + 10 Sideline Mascots + 10 Goal Explosions = 110
// (Strictly excludes the 4 internal `flag` celebration banners.)
// ============================================================================

const OFFICIAL_LOCKER_ITEMS: readonly CosmeticItem[] = COSMETIC_CATALOG.filter(
  (item) => item.category !== 'flag',
);

const OFFICIAL_LOCKER_ITEM_ID_SET = new Set<string>(
  OFFICIAL_LOCKER_ITEMS.map((item) => item.id),
);

export const TOTAL_LOCKER_UNLOCKABLES = OFFICIAL_LOCKER_ITEMS.length; // 110

function mapLoadoutModeToMusicMode(mode: LoadoutGameMode): MusicGameMode {
  switch (mode) {
    case 'ROAD_TO_2027':
    case 'STORY_CUTSCENE':
      return 'STORY_PROLOGUE';
    case 'CAREER_SEASONS':
      return 'CAREER';
    case 'ENDLESS_STREAK':
      return 'ENDLESS';
    case 'HOLIDAY_CUP':
      return 'HOLIDAY_CUP';
    case 'LOCKER_ROOM':
      return 'LOCKER_ROOM';
    case 'TITLE':
    case 'CAREER_SELECT':
    case 'HIGHLIGHT_REPLAY':
    default:
      return 'TITLE';
  }
}

// ============================================================================
// CENTRALIZED LoadoutSyncManager CLASS
// ============================================================================

export interface LoadoutSyncSnapshot {
  profile: ProfileSave;
  equipped: EquippedLoadout;
  modifiers: UnifiedGameplayModifiers;
  progress: PlayerProgressSummary;
  wingmanAssistEnabled: boolean;
  dominantFoot: DominantFoot;
  fanMorale: number;
  nextMatchSkillBoost: boolean;
}

class LoadoutSyncManagerEngine {
  private cachedModifiers: UnifiedGameplayModifiers | null = null;
  private cachedProgress: PlayerProgressSummary | null = null;
  private listeners = new Set<(snapshot: LoadoutSyncSnapshot) => void>();

  constructor() {
    // Keep cached modifiers & summary automatically synchronized with every SaveVault mutation
    saveVault.subscribe(() => {
      this.invalidateCache();
      this.emitSync();
    });
  }

  private invalidateCache(): void {
    this.cachedModifiers = null;
    this.cachedProgress = null;
  }

  private emitSync(): void {
    if (this.listeners.size === 0) return;
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  subscribe(listener: (snapshot: LoadoutSyncSnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  isWingmanAssistEnabled(profileOverride?: ProfileSave): boolean {
    const profile = profileOverride ?? saveVault.getActiveProfile();
    return typeof profile.wingmanAssistEnabled === 'boolean'
      ? profile.wingmanAssistEnabled
      : typeof profile.settings?.wingmanAssistEnabled === 'boolean'
        ? profile.settings.wingmanAssistEnabled
        : true;
  }

  getDominantFoot(profileOverride?: ProfileSave): DominantFoot {
    const profile = profileOverride ?? saveVault.getActiveProfile();
    if (isValidDominantFoot(profile.dominantFoot)) {
      return profile.dominantFoot;
    }
    if (isValidDominantFoot(profile.settings?.dominantFoot)) {
      return profile.settings.dominantFoot;
    }
    return DEFAULT_DOMINANT_FOOT;
  }

  getSnapshot(): LoadoutSyncSnapshot {
    const profile = saveVault.getActiveProfile();
    const equipped = lockerStore.getSnapshot().equipped;
    const modifiers = this.computeSkillAndMascotModifiers(profile);
    const progress = this.getPlayerProgressSummary(profile);
    const wingmanAssistEnabled = this.isWingmanAssistEnabled(profile);
    const dominantFoot = this.getDominantFoot(profile);
    return {
      profile,
      equipped,
      modifiers,
      progress,
      wingmanAssistEnabled,
      dominantFoot,
      fanMorale: profile.fanMorale,
      nextMatchSkillBoost: profile.nextMatchSkillBoost,
    };
  }

  // ==========================================================================
  // 1. COSMETICS RESOLUTION ACROSS ALL 4 MODES + PREVIEW / REPLAY STATES
  // ==========================================================================

  /**
   * Resolves the exact active cosmetics for any mode (`ROAD_TO_2027`,
   * `CAREER_SEASONS`, `HOLIDAY_CUP`, `ENDLESS_STREAK`, `TITLE`, `LOCKER_ROOM`,
   * `CAREER_SELECT`, `STORY_CUTSCENE`, `HIGHLIGHT_REPLAY`).
   *
   * - Always preserves equipped Jersey (Striker + matching Teammates), Headgear,
   *   Ball Skin & Trail, Corner Ornaments (unless episode overrides), Goal Explosion,
   *   and Sideline Mascot (`x: 68, y: 630`) across ALL 4 modes!
   * - Applies equipped Goalie Skin in `ENDLESS_STREAK`, `TITLE`, `LOCKER_ROOM`,
   *   and `CAREER_SELECT`, while cleanly preserving scripted Boss Keepers in
   *   `HOLIDAY_CUP`, `ROAD_TO_2027`, and `CAREER_SEASONS`.
   * - Applies equipped Stadium in `ENDLESS_STREAK`, `TITLE`, `LOCKER_ROOM`,
   *   and `HOLIDAY_CUP`, while cleanly preserving scripted story/career stadiums.
   */
  resolveMatchLoadout(
    mode: LoadoutGameMode,
    context: MatchLoadoutContext = {},
  ): ResolvedMatchLoadout {
    const baseEquipped: EquippedLoadout =
      mode === 'HIGHLIGHT_REPLAY' && context.replayLoadout
        ? {...context.replayLoadout}
        : context.previewLoadout
          ? {...context.previewLoadout}
          : {...lockerStore.getSnapshot().equipped};

    let effectiveStadiumId = baseEquipped.stadium;
    let effectiveOrnamentId = baseEquipped.ornament;

    if (mode === 'CAREER_SELECT' && context.previewStadiumId) {
      effectiveStadiumId = context.previewStadiumId;
    } else if (
      (mode === 'CAREER_SEASONS' ||
        mode === 'ROAD_TO_2027' ||
        mode === 'STORY_CUTSCENE') &&
      context.scriptedStadiumId
    ) {
      effectiveStadiumId = context.scriptedStadiumId;
    }

    if (mode === 'CAREER_SEASONS' && context.ornamentOverride) {
      effectiveOrnamentId = context.ornamentOverride;
    }

    // Resolve Rival Goalkeeper Skin cleanly by mode rules
    let effectiveGoalieSkinId = baseEquipped.goalie;
    if (mode === 'HIGHLIGHT_REPLAY') {
      if (context.scriptedGoalieSkinId) {
        effectiveGoalieSkinId = context.scriptedGoalieSkinId;
      } else if (!context.replayWasEndless && context.replayStageIndex) {
        const stageIdx = clamp(context.replayStageIndex - 1, 0, TOTAL_CUP_STAGES - 1);
        effectiveGoalieSkinId = CUP_STAGES[stageIdx].bossGoalieSkinId;
      }
    } else if (
      mode === 'CAREER_SEASONS' ||
      mode === 'ROAD_TO_2027' ||
      mode === 'STORY_CUTSCENE'
    ) {
      if (context.scriptedGoalieSkinId) {
        effectiveGoalieSkinId = context.scriptedGoalieSkinId;
      }
    } else if (mode === 'HOLIDAY_CUP') {
      const stageIdx = clamp((context.cupStage ?? 1) - 1, 0, TOTAL_CUP_STAGES - 1);
      effectiveGoalieSkinId = CUP_STAGES[stageIdx].bossGoalieSkinId;
    }
    // ENDLESS_STREAK, TITLE, LOCKER_ROOM, CAREER_SELECT always keep baseEquipped.goalie!

    const resolvedLoadout: EquippedLoadout = {
      ...baseEquipped,
      stadium: effectiveStadiumId,
      ornament: effectiveOrnamentId,
    };

    const specs = resolveLoadoutSpecs(resolvedLoadout);
    const effectiveGoalieSpec: GoalieVisualSpec =
      getCosmeticById(effectiveGoalieSkinId)?.goalie ?? specs.goalie;
    const mascotSpec = getMascotSpec(resolvedLoadout.mascot);

    return {
      loadout: resolvedLoadout,
      specs,
      effectiveGoalieSkinId,
      effectiveGoalieSpec,
      effectiveStadiumId,
      mascotSpec,
    };
  }

  // ==========================================================================
  // 2. UNIFIED GAMEPLAY MODIFIERS (ALL 10 MASCOTS + ALL 12 PRO STRIKER SKILLS)
  // ==========================================================================

  /**
   * Computes one authoritative modifier object combining the equipped Sideline
   * Mascot passive perk AND all 12 Pro Striker Skill levels (1..10) so every
   * single one of the 4 modes reads identical values with zero gaps.
   */
  computeSkillAndMascotModifiers(
    profileOverride?: ProfileSave,
    mascotIdOverride?: string,
  ): UnifiedGameplayModifiers {
    if (!profileOverride && !mascotIdOverride && this.cachedModifiers) {
      return this.cachedModifiers;
    }

    const profile = profileOverride ?? saveVault.getActiveProfile();
    const equipped = profileOverride
      ? profile.equipped
      : lockerStore.getSnapshot().equipped;
    const mascotSpec = getMascotSpec(mascotIdOverride ?? equipped.mascot);
    const mascotId = mascotSpec.id;

    const highestUnlockedSeason = getHighestUnlockedCareerSeason(
      profile.currentCareerEpisode,
    );

    const skillLevels = {} as Record<ProSkillId, number>;
    for (let i = 0; i < PRO_STRIKER_SKILLS.length; i++) {
      const skId = PRO_STRIKER_SKILLS[i].id;
      skillLevels[skId] = getProSkillLevel(
        skId,
        profile.skillLevels,
        highestUnlockedSeason,
      );
    }

    // --- Mascot passive perks ---
    const mascotWindScale = mascotId === 'pip_penguin' ? 0.85 : 1.0;
    const ornamentHitRangeMultiplier = mascotId === 'barnaby_bear' ? 1.12 : 1.0;
    const mascotGoldMultiplier =
      mascotId === 'mascot_2027_golden_dragon'
        ? 1.25
        : mascotId === 'jingles_elf'
          ? 1.15
          : 1.0;
    const fireballStreakRequired =
      mascotId === 'blitzen_reindeer'
        ? 2
        : (getConfig('fireballStreakRequired') as number);
    const mascotHazardSpeedMultiplier =
      mascotId === 'nutcracker_drummer' ? 0.85 : 1.0;
    const keeperFreezeOnHighPower = mascotId === 'frosty_yeti_cub';
    const extendedAimPreview = mascotId === 'aurora_fox';
    const clockworkRewindEnabled = mascotId === 'clockwork_soldier';
    const aerialVolleyInstantFireball = mascotId === 'starlight_phoenix';
    const goldenDragonFireworks = mascotId === 'mascot_2027_golden_dragon';

    // --- Session 14A: Clubhouse Next-Match +15% Pro Skill Boost & Fan Morale ---
    const nextMatchSkillBoostActive = Boolean(profile.nextMatchSkillBoost);
    const proSkillBoostMultiplier = nextMatchSkillBoostActive ? 1.15 : 1.0;
    const fanMorale = clamp(
      typeof profile.fanMorale === 'number' && Number.isFinite(profile.fanMorale)
        ? Math.round(profile.fanMorale)
        : 50,
      0,
      100,
    );
    const fanMoraleHighCheer = fanMorale >= 75;
    const fanMoraleGoalScoreMultiplier = fanMorale >= 80 ? 1.05 : 1.0;

    // --- Pro Striker Skill derived multipliers (scaled by +15% when Clubhouse Pro Boost is active!) ---
    const effSkill = (lvl: number) => lvl * proSkillBoostMultiplier;
    const outsideFootCurveBoost =
      effSkill(skillLevels.outside_foot_curve) * 0.025 +
      (nextMatchSkillBoostActive ? 0.03 : 0);
    const dippingKnuckleLevel = effSkill(skillLevels.dipping_knuckle);
    const softLoftChipLevel = effSkill(skillLevels.soft_loft_chip);
    const windSkillScale = Math.max(
      0.55,
      1 - effSkill(skillLevels.steady_wind_control) * 0.03,
    );
    const effectiveWindDriftScale = mascotWindScale * windSkillScale;

    const baseMaxKmh = getConfig('maxShotSpeedKmh') as number;
    const rocketLvl = effSkill(skillLevels.rocket_shot_power);
    const rocketShotMaxSpeedKmh = Math.round(
      baseMaxKmh + rocketLvl * 2.5 + (nextMatchSkillBoostActive ? 4 : 0),
    );
    const rocketShotSpeedMultiplier =
      1 + rocketLvl * 0.015 + (nextMatchSkillBoostActive ? 0.025 : 0);

    const bicycleVolleyTimingLevel = effSkill(
      skillLevels.bicycle_volley_timing,
    );
    const powerHeaderLeapLevel = effSkill(skillLevels.power_header_leap);
    const powerHeaderBonusPoints = Math.round(powerHeaderLeapLevel * 15);
    const twoPassSpeedMultiplier = 1.15 + powerHeaderLeapLevel * 0.016;
    const singleRedirectSpeedMultiplier = 1.12 + powerHeaderLeapLevel * 0.012;

    const iceGripSwirlScale = Math.max(
      0.32,
      1 - effSkill(skillLevels.ice_grip_cleats) * 0.06,
    );
    const baseRingR = getConfig('wingmanTargetRingRadiusPx') as number;
    const effectiveWingmanRingRadiusPx =
      baseRingR + effSkill(skillLevels.quick_pass_vision) * 2.5;

    const calmFinalShotLevel = effSkill(skillLevels.calm_final_shot);
    const calmFinalShotTempoScale = clamp(
      1 - calmFinalShotLevel * 0.025,
      0.7,
      1.0,
    );

    const captainMoraleBoostLevel = effSkill(skillLevels.captain_morale_boost);
    const captainMaxSavesPerMatch =
      skillLevels.captain_morale_boost >= 8
        ? 2
        : skillLevels.captain_morale_boost > 0
          ? 1
          : 0;

    const championInstinctMultiplier =
      1 + effSkill(skillLevels.champion_instinct_2027) * 0.03;

    const computed: UnifiedGameplayModifiers = {
      mascotId,
      mascotSpec,
      highestUnlockedSeason,
      skillLevels,
      mascotWindScale,
      ornamentHitRangeMultiplier,
      mascotGoldMultiplier,
      fireballStreakRequired,
      mascotHazardSpeedMultiplier,
      keeperFreezeOnHighPower,
      keeperFreezeDurationSec: 0.45,
      keeperFreezeMinPowerPct: 89.5,
      extendedAimPreview,
      clockworkRewindEnabled,
      aerialVolleyInstantFireball,
      goldenDragonFireworks,
      outsideFootCurveBoost,
      dippingKnuckleLevel,
      softLoftChipLevel,
      windSkillScale,
      effectiveWindDriftScale,
      rocketShotMaxSpeedKmh,
      rocketShotSpeedMultiplier,
      bicycleVolleyTimingLevel,
      powerHeaderLeapLevel,
      powerHeaderBonusPoints,
      twoPassSpeedMultiplier,
      singleRedirectSpeedMultiplier,
      iceGripSwirlScale,
      effectiveWingmanRingRadiusPx,
      calmFinalShotLevel,
      calmFinalShotTempoScale,
      captainMoraleBoostLevel,
      captainMaxSavesPerMatch,
      championInstinctMultiplier,
      nextMatchSkillBoostActive,
      proSkillBoostMultiplier,
      fanMorale,
      fanMoraleHighCheer,
      fanMoraleGoalScoreMultiplier,
    };

    if (!profileOverride && !mascotIdOverride) {
      this.cachedModifiers = computed;
    }
    return computed;
  }

  // ==========================================================================
  // 3. UNIFIED AUDIO SYNC FROM SaveVault -> SoundEngine (+ YTPlayablesBridge)
  // ==========================================================================

  /**
   * Applies `musicEnabled`, `sfxEnabled`, `musicVolume`, `sfxVolume`,
   * `selectedTrackIndex`, and `selectedTrackId` from `SaveVault` into
   * `SoundEngine` (respecting manual Music Box song selection across ALL 4
   * modes and falling back to context-aware `AUTO` routing when set to `auto`).
   */
  syncAudioFromVault(
    engine: ProceduralAudioEngine = soundEngine,
    mode?: LoadoutGameMode,
    context?: Partial<MusicState>,
  ): SyncAudioResult {
    const profile = saveVault.getActiveProfile();
    const savedTrackId =
      profile.selectedTrackId || profile.settings.selectedTrackId || 'auto';

    const trackInfo = engine.applySavedAudioMix({
      musicEnabled: profile.musicEnabled,
      sfxEnabled: profile.sfxEnabled,
      musicVolume: profile.musicVolume,
      sfxVolume: profile.sfxVolume,
      selectedTrackId: savedTrackId,
      selectedTrackIndex: profile.selectedTrackIndex,
    });

    const hostAudio = ytPlayables.isAudioEnabled();
    if (hostAudio !== null) {
      engine.syncExternalAudioEnabled(hostAudio);
    }

    const latestMix = engine.getAudioMixSettings();
    gameAudio.setVolume(latestMix.sfxVolume);
    gameAudio.setMuted(!latestMix.sfxEnabled || latestMix.hostMuted);

    if (mode !== undefined || context !== undefined) {
      engine.setMusicState({
        ...(mode !== undefined ? {mode: mapLoadoutModeToMusicMode(mode)} : {}),
        ...(context ?? {}),
      });
    }

    return {
      trackInfo: engine.getActiveTrackInfo() ?? trackInfo,
      audioMix: engine.getAudioMixSettings(),
    };
  }

  // ==========================================================================
  // 4. LIVE PLAYER PROGRESS SUMMARY (EXACT X OF 110 DEDUPLICATED COUNT)
  // ==========================================================================

  getPlayerProgressSummary(profileOverride?: ProfileSave): PlayerProgressSummary {
    if (!profileOverride && this.cachedProgress) {
      return this.cachedProgress;
    }

    const profile = profileOverride ?? saveVault.getActiveProfile();
    const goldCoins = Math.max(0, Math.floor(profile.goldCoins || 0));
    const currentSeason = Math.min(
      20,
      Math.max(1, Math.ceil((profile.currentCareerEpisode || 1) / 20)),
    );
    const prologueCompleted = Boolean(profile.storyCompleted);
    const prologueStatus: 'COMPLETE' | 'IN PROGRESS' = prologueCompleted
      ? 'COMPLETE'
      : 'IN PROGRESS';

    // Deduplicate unlocked IDs strictly against the 110 official Locker Room unlockables
    const ownedOfficialIds = new Set<string>();
    for (let i = 0; i < OFFICIAL_LOCKER_ITEMS.length; i++) {
      const item = OFFICIAL_LOCKER_ITEMS[i];
      if (item.price === 0 && !item.unlockOnlyByReward) {
        ownedOfficialIds.add(item.id);
      }
    }
    for (let i = 0; i < profile.unlockedIds.length; i++) {
      const id = profile.unlockedIds[i];
      if (OFFICIAL_LOCKER_ITEM_ID_SET.has(id)) {
        ownedOfficialIds.add(id);
      }
    }
    const unlockedCount = ownedOfficialIds.size;
    const totalUnlockables = TOTAL_LOCKER_UNLOCKABLES;

    const seasonPadded = String(currentSeason).padStart(2, '0');
    const summary: PlayerProgressSummary = {
      goldCoins,
      currentSeason,
      totalSeasons: 20,
      prologueCompleted,
      prologueStatus,
      unlockedCount,
      totalUnlockables,
      goldLabel: sanitizeStoryText(`GOLD: ${formatGoldNumber(goldCoins)}`),
      seasonLabel: sanitizeStoryText(`SEASON ${seasonPadded} OF 20`),
      prologueLabel: sanitizeStoryText(`PROLOGUE: ${prologueStatus}`),
      unlockedLabel: sanitizeStoryText(
        `UNLOCKED: ${unlockedCount} OF ${totalUnlockables}`,
      ),
    };

    if (!profileOverride) {
      this.cachedProgress = summary;
    }
    return summary;
  }

  // ==========================================================================
  // 5. ATOMIC CROSS-MODE SYNC ENTRYPOINT (`syncAll`)
  // ==========================================================================

  /**
   * Synchronizes SaveVault cosmetics, Sideline Mascot perks, all 12 Pro Striker
   * Skill modifiers, progress summary, and SoundEngine audio mix in one atomic
   * call on boot, profile switch, Save Code import, Locker Room exit, or launch
   * into any of the 4 modes.
   */
  syncAll(options: SyncAllOptions = {}): {
    snapshot: LoadoutSyncSnapshot;
    audio: SyncAudioResult;
  } {
    if (options.flushSave) {
      saveVault.save({immediateCloud: true, notifyIndicator: false});
    }
    this.invalidateCache();
    const audio = this.syncAudioFromVault(
      options.soundEngineInstance ?? soundEngine,
      options.mode,
      options.audioContext,
    );
    const snapshot = this.getSnapshot();
    this.emitSync();
    return {snapshot, audio};
  }
}

/** Shared singleton unified cross-mode loadout & audio sync manager. */
export const loadoutSyncManager = new LoadoutSyncManagerEngine();
