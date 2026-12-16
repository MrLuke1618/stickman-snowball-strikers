// ============================================================================
// MICRO-PROMPT E4: LIGHTWEIGHT SHOT TELEMETRY RECORDER (ShotReplayRecorder)
// Bounded in-memory frame recorder & Top-3 Highlight Manager for
// Stickman Snowball Strikers: 2027 Holiday Cup
// ============================================================================

import type {
  CornerTargetKind,
  FreeKickLane,
  KeeperState,
  ShotType,
  StrikerCelebration,
  Vec3,
  WingmanRedirectStyle,
  WingmanState,
} from './gameEngine';
import type {EquippedLoadout} from './LockerRoomStore';
import type {ReplayElementalFrameState} from './src/game/ElementalChemistrySystem';
import type {
  CurlFootClassification,
  ResolvedKickFoot,
} from './src/game/FootballPhysics2D';

export interface ReplayStrikerPose {
  x: number;
  y: number;
  z: number;
  lane: FreeKickLane;
  phase: 'RUN_UP' | 'FLIGHT' | 'CELEBRATE';
  phaseTimer: number;
  flipping: boolean;
  acrobatAngle: number;
  celebration: StrikerCelebration;
  celebrationTimer: number;
  celebrationSlideDir: number;
  kickFoot?: ResolvedKickFoot;
  curlStyle?: CurlFootClassification;
}

export interface ReplayKeeperPose {
  x: number;
  y: number;
  advanceZ?: number;
  state: KeeperState;
  diveTilt: number;
  wobble: number;
  shufflePhase: number;
  diveDir: number;
  bluffDir: number;
  reachExt: number;
  flashTimer: number;
  gloveSparkTimer: number;
  bluffAlertTimer: number;
  laserScanActive?: boolean;
  mistBlindTimer?: number;
}

export interface ReplayWingmanPose {
  active: boolean;
  flank: 'LEFT' | 'RIGHT';
  x: number;
  y: number;
  z: number;
  state: WingmanState;
  stateTimer: number;
  runProgress: number;
  redirectStyle: WingmanRedirectStyle;
  redirectDirX: -1 | 1;
  isAimLocked: boolean;
}

export interface ReplaySnowmanSnapshot {
  x: number;
  z: number;
  vx: number;
  waddlePhase: number;
  scarfColor: string;
  scarfAccent: string;
  hatStyle: 'BEANIE' | 'TOPHAT';
  hitWobble: number;
  hitFlashTimer: number;
  hitSquash: number;
  smashed: boolean;
  smashTimer: number;
  smashFlyX: number;
  smashFlyY: number;
  smashRot: number;
  frozenTimer?: number;
  melted?: boolean;
}

export interface ReplayWallSlotSnapshot {
  offsetX: number;
  scarfColor: string;
  hatColor: string;
  hitWobble: number;
  hitFlashTimer: number;
  shieldShake: number;
  smashed: boolean;
  smashTimer: number;
  smashFlyX: number;
  smashFlyY: number;
  smashRot: number;
}

export interface ReplayWallSnapshot {
  centerX: number;
  z: number;
  slotSpacing: number;
  shieldHalfW: number;
  shieldHeight: number;
  totalHeight: number;
  slots: ReplayWallSlotSnapshot[];
}

export interface ReplayDroneSnapshot {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  halfWidth: number;
  halfHeight: number;
  rotorAngle: number;
  boxColor: string;
  ribbonColor: string;
  hitTilt: number;
  hitSpinAngle: number;
  hitFlashTimer: number;
  hitThisShot: boolean;
}

export interface ReplayGiantSnowballSnapshot {
  x: number;
  z: number;
  radius: number;
  dir: -1 | 1;
  active: boolean;
  cooldownTimer: number;
  rollAngle: number;
  hitSquash: number;
  hitFlashTimer: number;
}

export interface ReplayHazardsSnapshot {
  snowmen: ReplaySnowmanSnapshot[];
  wall: ReplayWallSnapshot | null;
  drones: ReplayDroneSnapshot[];
  giantSnowballs: ReplayGiantSnowballSnapshot[];
}

export interface ReplayOrnamentState {
  side: 'LEFT' | 'RIGHT';
  kind: CornerTargetKind;
  broken: boolean;
  flashTimer: number;
  swayPhase: number;
  swayExtraAmp: number;
  respawnPopTimer: number;
}

export interface ReplayNetImpactEvent {
  hitX: number;
  hitY: number;
  hitZ: number;
  impactVz: number;
}

export interface ReplayOrnamentShatterEvent {
  side: 'LEFT' | 'RIGHT';
  kind: CornerTargetKind;
  hitX: number;
  hitY: number;
  goalZ: number;
}

export interface ReplayWingmanRedirectEvent {
  x: number;
  y: number;
  z: number;
  isHeader: boolean;
  finishStyle?: WingmanRedirectStyle;
}

export interface ReplayFireballSmashEvent {
  x: number;
  y: number;
  z: number;
  isCandyWall: boolean;
}

export interface ReplayGoalConfettiEvent {
  x: number;
  y: number;
  z: number;
  count: number;
}

export interface ReplayGoalExplosionEvent {
  x: number;
  y: number;
  z: number;
  explosionId: string;
}

export interface ReplayMultiplierRingState {
  active: boolean;
  x: number;
  y: number;
  z: number;
  radius: number;
  hit: boolean;
  hitFlashTimer: number;
}

export interface ReplayRingBonusEvent {
  x: number;
  y: number;
  z: number;
  isMega4x: boolean;
}

export interface ReplayBumperSnapshot {
  id: number;
  flank: 'LEFT' | 'RIGHT';
  x: number;
  z: number;
  worldRadius: number;
  worldHeight: number;
  bounceTimer: number;
}

export interface ReplayPortalPairSnapshot {
  active: boolean;
  inFlank: 'LEFT' | 'RIGHT';
  inX: number;
  inY: number;
  inZ: number;
  outX: number;
  outY: number;
  outZ: number;
  exitTargetX: number;
  exitTargetY: number;
  captureRadiusPx: number;
  worldCaptureRadius: number;
  warpPulseTimer: number;
}

export interface ReplayBumperBounceEvent {
  x: number;
  y: number;
  z: number;
}

export interface ReplayPortalWarpEvent {
  inX: number;
  inY: number;
  inZ: number;
  outX: number;
  outY: number;
  outZ: number;
}

export interface ReplayElementalEvent {
  kind: 'FROST_FREEZE' | 'ICE_BOOST' | 'SOLAR_MELT' | 'STEAM_NOVA';
  x: number;
  y: number;
  z: number;
}

export interface ShotReplayFrame {
  t: number;
  ballX: number;
  ballY: number;
  ballZ: number;
  ballScale: number;
  ballAngle: number;
  ballWobbleX: number;
  ballWobbleY: number;
  ballSpinX: number;
  isFireball: boolean;
  isTwinFireball?: boolean;
  twinFireballPhase?: number;
  isVolley: boolean;
  shotType: ShotType;
  strikerPose: ReplayStrikerPose;
  keeperPose: ReplayKeeperPose;
  wingmanPose: ReplayWingmanPose | null;
  wingman2Pose?: ReplayWingmanPose | null;
  hazardsSnapshot: ReplayHazardsSnapshot;
  ornamentsState: [ReplayOrnamentState, ReplayOrnamentState];
  ringState?: ReplayMultiplierRingState | null;
  bumpersState?: ReplayBumperSnapshot[];
  portalState?: ReplayPortalPairSnapshot | null;
  elementalState?: ReplayElementalFrameState | null;
  netImpact: ReplayNetImpactEvent | null;
  ornamentShatter: ReplayOrnamentShatterEvent | null;
  wingmanRedirectEvent: ReplayWingmanRedirectEvent | null;
  wingman2RedirectEvent?: ReplayWingmanRedirectEvent | null;
  fireballSmashEvent: ReplayFireballSmashEvent | null;
  goalConfettiEvent: ReplayGoalConfettiEvent | null;
  goalExplosionEvent?: ReplayGoalExplosionEvent | null;
  ringBonusEvent?: ReplayRingBonusEvent | null;
  bumperBounceEvent?: ReplayBumperBounceEvent | null;
  portalWarpEvent?: ReplayPortalWarpEvent | null;
  elementalEvent?: ReplayElementalEvent | null;
}

export interface RecordedHighlightClip {
  id: number;
  frames: ShotReplayFrame[];
  duration: number;
  impactTime: number;
  splinePath: Vec3[];
  wingmanSplitIndex: number;
  wingman2SplitIndex?: number;
  points: number;
  speedKmh: number;
  curveMeters: number;
  shotTypeBadge: string;
  isWonderGoal: boolean;
  cosmetics: EquippedLoadout;
  stageIndex: number;
  endlessMode: boolean;
  endlessKeeperLevel: number;
  launchLane: FreeKickLane;
  northWindEnabled: boolean;
  windDirection: -1 | 1;
  windSpeedKmh: number;
  blackoutGlow?: boolean;
}

export interface HighlightSummaryItem {
  id: number;
  points: number;
  speedKmh: number;
  curveMeters: number;
  shotTypeBadge: string;
  isWonderGoal: boolean;
  stageIndex: number;
}

export interface ShotRecordingStartMeta {
  splinePath: Vec3[];
  wingmanSplitIndex: number;
  wingman2SplitIndex?: number;
  cosmetics: EquippedLoadout;
  stageIndex: number;
  endlessMode: boolean;
  endlessKeeperLevel: number;
  launchLane: FreeKickLane;
  northWindEnabled: boolean;
  windDirection: -1 | 1;
  windSpeedKmh: number;
  blackoutGlow?: boolean;
}

export interface ShotGoalMetadata {
  splinePath: Vec3[];
  wingmanSplitIndex: number;
  wingman2SplitIndex?: number;
  points: number;
  speedKmh: number;
  curveMeters: number;
  shotTypeBadge: string;
  isWonderGoal: boolean;
}

const MAX_FRAMES_PER_SHOT = 180;
const MAX_HIGHLIGHTS = 3;
const FOLLOW_THROUGH_SECONDS = 0.45;
const MIN_SAMPLE_DT = 1 / 65;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Lightweight, bounded in-memory telemetry recorder that captures per-frame
 * snapshots of each free kick, Bicycle Volley, and Wingman 1-2 pass combo,
 * automatically retaining the Top 3 highest-scoring goals of the current run.
 */
export class ShotReplayRecorder {
  private highlights: RecordedHighlightClip[] = [];
  private nextClipId = 1;

  private active = false;
  private frames: ShotReplayFrame[] = [];
  private elapsed = 0;
  private lastSampleTime = -1;

  private startMeta: ShotRecordingStartMeta | null = null;
  private goalMeta: ShotGoalMetadata | null = null;
  private goalImpactTime = 0;
  private followThroughElapsed = 0;
  private finalizedCurrent = false;

  /** Clears all saved run highlights & active buffer on fresh match start. */
  resetMatchHighlights(): void {
    this.highlights = [];
    this.discardCurrentShot();
  }

  /** Begins recording a fresh shot into a bounded frame buffer. */
  startRecording(meta: ShotRecordingStartMeta): void {
    this.active = true;
    this.frames = [];
    this.elapsed = 0;
    this.lastSampleTime = -1;
    this.startMeta = {
      ...meta,
      splinePath: meta.splinePath.map((p) => ({x: p.x, y: p.y, z: p.z})),
      cosmetics: {...meta.cosmetics},
    };
    this.goalMeta = null;
    this.goalImpactTime = 0;
    this.followThroughElapsed = 0;
    this.finalizedCurrent = false;
  }

  /** Updates the traced spline path (e.g. after live mid-air nudging or North Wind drift). */
  updateSplinePath(
    splinePath: Vec3[],
    wingmanSplitIndex: number,
    wingman2SplitIndex = -1,
  ): void {
    if (!this.active || !this.startMeta) return;
    this.startMeta.splinePath = splinePath.map((p) => ({
      x: p.x,
      y: p.y,
      z: p.z,
    }));
    this.startMeta.wingmanSplitIndex = wingmanSplitIndex;
    this.startMeta.wingman2SplitIndex = wingman2SplitIndex;
  }

  isRecording(): boolean {
    return this.active;
  }

  hasGoalMarked(): boolean {
    return this.active && this.goalMeta !== null;
  }

  isFollowThroughComplete(): boolean {
    return (
      this.active &&
      this.goalMeta !== null &&
      this.followThroughElapsed >= FOLLOW_THROUGH_SECONDS
    );
  }

  /**
   * Appends a compact frame snapshot while keeping memory strictly bounded
   * around `MAX_FRAMES_PER_SHOT` (~180 frames). Frames carrying discrete impact
   * events (net ripple, ornament shatter, wingman redirect, fireball smash,
   * confetti) are always preserved.
   */
  recordFrame(dt: number, frameData: Omit<ShotReplayFrame, 't'>): void {
    if (!this.active || this.finalizedCurrent) return;

    const safeDt = Math.max(0, Math.min(dt, 0.05));
    this.elapsed += safeDt;
    if (this.goalMeta !== null) {
      this.followThroughElapsed += safeDt;
    }

    const hasEvent = Boolean(
      frameData.netImpact ||
        frameData.ornamentShatter ||
        frameData.wingmanRedirectEvent ||
        frameData.wingman2RedirectEvent ||
        frameData.fireballSmashEvent ||
        frameData.goalConfettiEvent ||
        frameData.goalExplosionEvent ||
        frameData.ringBonusEvent ||
        frameData.bumperBounceEvent ||
        frameData.portalWarpEvent ||
        frameData.elementalEvent,
    );

    if (
      !hasEvent &&
      this.frames.length > 0 &&
      this.elapsed - this.lastSampleTime < MIN_SAMPLE_DT
    ) {
      return;
    }

    // If buffer hits the 180-frame ceiling, compact early non-event frames cleanly
    if (this.frames.length >= MAX_FRAMES_PER_SHOT) {
      let removed = false;
      for (let i = 1; i < Math.floor(this.frames.length * 0.6); i += 2) {
        const f = this.frames[i];
        if (
          !f.netImpact &&
          !f.ornamentShatter &&
          !f.wingmanRedirectEvent &&
          !f.wingman2RedirectEvent &&
          !f.fireballSmashEvent &&
          !f.goalConfettiEvent &&
          !f.goalExplosionEvent &&
          !f.ringBonusEvent &&
          !f.bumperBounceEvent &&
          !f.portalWarpEvent &&
          !f.elementalEvent
        ) {
          this.frames.splice(i, 1);
          removed = true;
          break;
        }
      }
      if (!removed) {
        if (!hasEvent) return;
        this.frames.shift();
      }
    }

    this.lastSampleTime = this.elapsed;
    this.frames.push({
      t: this.elapsed,
      ...frameData,
    });
  }

  /** Marks the current recorded shot as a scored goal and starts the ~0.45s follow-through window. */
  markGoalScored(meta: ShotGoalMetadata): void {
    if (!this.active) return;
    this.goalMeta = {
      ...meta,
      splinePath: meta.splinePath.map((p) => ({x: p.x, y: p.y, z: p.z})),
    };
    this.goalImpactTime = this.elapsed;
    this.followThroughElapsed = 0;
  }

  /**
   * Finalizes the scored goal clip, ranks it into the Top 3 highest-scoring
   * goals of the run (sorted descending by `points`), and returns the clip.
   */
  finalizeGoalClip(): RecordedHighlightClip | null {
    if (
      !this.active ||
      this.finalizedCurrent ||
      !this.startMeta ||
      !this.goalMeta ||
      this.frames.length < 2
    ) {
      this.discardCurrentShot();
      return null;
    }

    this.finalizedCurrent = true;
    this.active = false;

    const firstT = this.frames[0].t;
    const normalizedFrames = this.frames.map((f) => ({
      ...f,
      t: Math.max(0, f.t - firstT),
    }));
    const duration = Math.max(
      0.25,
      normalizedFrames[normalizedFrames.length - 1].t,
    );
    const impactTime = Math.max(0, Math.min(duration, this.goalImpactTime - firstT));

    const clip: RecordedHighlightClip = {
      id: this.nextClipId++,
      frames: normalizedFrames,
      duration,
      impactTime,
      splinePath:
        this.goalMeta.splinePath.length >= 2
          ? this.goalMeta.splinePath
          : this.startMeta.splinePath,
      wingmanSplitIndex: this.goalMeta.wingmanSplitIndex,
      wingman2SplitIndex:
        this.goalMeta.wingman2SplitIndex ?? this.startMeta.wingman2SplitIndex ?? -1,
      points: this.goalMeta.points,
      speedKmh: this.goalMeta.speedKmh,
      curveMeters: this.goalMeta.curveMeters,
      shotTypeBadge: this.goalMeta.shotTypeBadge,
      isWonderGoal: this.goalMeta.isWonderGoal,
      cosmetics: {...this.startMeta.cosmetics},
      stageIndex: this.startMeta.stageIndex,
      endlessMode: this.startMeta.endlessMode,
      endlessKeeperLevel: this.startMeta.endlessKeeperLevel,
      launchLane: this.startMeta.launchLane,
      northWindEnabled: this.startMeta.northWindEnabled,
      windDirection: this.startMeta.windDirection,
      windSpeedKmh: this.startMeta.windSpeedKmh,
      blackoutGlow: Boolean(this.startMeta.blackoutGlow),
    };

    // Retain Top 3 highest-scoring goals sorted descending by points (tie-break: speed, then newest)
    this.highlights.push(clip);
    this.highlights.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.speedKmh !== a.speedKmh) return b.speedKmh - a.speedKmh;
      return b.id - a.id;
    });
    if (this.highlights.length > MAX_HIGHLIGHTS) {
      this.highlights.length = MAX_HIGHLIGHTS;
    }

    this.frames = [];
    this.startMeta = null;
    this.goalMeta = null;
    return clip;
  }

  /** Discards an active non-goal shot (miss, save, hazard block, or reset). */
  discardCurrentShot(): void {
    this.active = false;
    this.frames = [];
    this.elapsed = 0;
    this.lastSampleTime = -1;
    this.startMeta = null;
    this.goalMeta = null;
    this.goalImpactTime = 0;
    this.followThroughElapsed = 0;
    this.finalizedCurrent = false;
  }

  getHighlights(): readonly RecordedHighlightClip[] {
    return this.highlights;
  }

  getHighlightCount(): number {
    return this.highlights.length;
  }

  getHighlightSummaries(): HighlightSummaryItem[] {
    return this.highlights.map((c) => ({
      id: c.id,
      points: c.points,
      speedKmh: c.speedKmh,
      curveMeters: c.curveMeters,
      shotTypeBadge: c.shotTypeBadge,
      isWonderGoal: c.isWonderGoal,
      stageIndex: c.stageIndex,
    }));
  }

  /**
   * Samples & smoothly interpolates a recorded clip at `timeSec` so `0.45x` /
   * `0.5x` slow-motion playback renders silky-smooth at 60 FPS without stutter.
   */
  sampleFrame(
    clip: RecordedHighlightClip,
    timeSec: number,
  ): {frame: ShotReplayFrame; frameIndex: number} {
    const frames = clip.frames;
    if (frames.length === 1 || timeSec <= frames[0].t) {
      return {frame: frames[0], frameIndex: 0};
    }
    const lastIdx = frames.length - 1;
    if (timeSec >= frames[lastIdx].t) {
      return {frame: frames[lastIdx], frameIndex: lastIdx};
    }

    // Binary search for bracketing frames
    let lo = 0;
    let hi = lastIdx;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].t <= timeSec) lo = mid;
      else hi = mid;
    }

    const a = frames[lo];
    const b = frames[hi];
    const span = Math.max(0.0001, b.t - a.t);
    const u = clamp01((timeSec - a.t) / span);

    const interpWingman: ReplayWingmanPose | null =
      a.wingmanPose && b.wingmanPose
        ? {
            ...a.wingmanPose,
            x: lerp(a.wingmanPose.x, b.wingmanPose.x, u),
            y: lerp(a.wingmanPose.y, b.wingmanPose.y, u),
            z: lerp(a.wingmanPose.z, b.wingmanPose.z, u),
            stateTimer: lerp(a.wingmanPose.stateTimer, b.wingmanPose.stateTimer, u),
            runProgress: lerp(
              a.wingmanPose.runProgress,
              b.wingmanPose.runProgress,
              u,
            ),
          }
        : a.wingmanPose;

    const interpWingman2: ReplayWingmanPose | null =
      a.wingman2Pose && b.wingman2Pose
        ? {
            ...a.wingman2Pose,
            x: lerp(a.wingman2Pose.x, b.wingman2Pose.x, u),
            y: lerp(a.wingman2Pose.y, b.wingman2Pose.y, u),
            z: lerp(a.wingman2Pose.z, b.wingman2Pose.z, u),
            stateTimer: lerp(
              a.wingman2Pose.stateTimer,
              b.wingman2Pose.stateTimer,
              u,
            ),
            runProgress: lerp(
              a.wingman2Pose.runProgress,
              b.wingman2Pose.runProgress,
              u,
            ),
          }
        : (a.wingman2Pose ?? null);

    const interpSnowmen: ReplaySnowmanSnapshot[] = a.hazardsSnapshot.snowmen.map(
      (sa, i) => {
        const sb = b.hazardsSnapshot.snowmen[i];
        if (!sb) return sa;
        return {
          ...sa,
          x: lerp(sa.x, sb.x, u),
          vx: lerp(sa.vx, sb.vx, u),
          waddlePhase: lerp(sa.waddlePhase, sb.waddlePhase, u),
          hitWobble: lerp(sa.hitWobble, sb.hitWobble, u),
          hitSquash: lerp(sa.hitSquash, sb.hitSquash, u),
          smashTimer: lerp(sa.smashTimer, sb.smashTimer, u),
          smashFlyX: lerp(sa.smashFlyX, sb.smashFlyX, u),
          smashFlyY: lerp(sa.smashFlyY, sb.smashFlyY, u),
          smashRot: lerp(sa.smashRot, sb.smashRot, u),
          frozenTimer: lerp(sa.frozenTimer ?? 0, sb.frozenTimer ?? 0, u),
          melted: sa.melted,
        };
      },
    );

    const interpWall: ReplayWallSnapshot | null =
      a.hazardsSnapshot.wall && b.hazardsSnapshot.wall
        ? {
            ...a.hazardsSnapshot.wall,
            centerX: lerp(
              a.hazardsSnapshot.wall.centerX,
              b.hazardsSnapshot.wall.centerX,
              u,
            ),
            slots: a.hazardsSnapshot.wall.slots.map((sa, i) => {
              const sb = b.hazardsSnapshot.wall?.slots[i];
              if (!sb) return sa;
              return {
                ...sa,
                hitWobble: lerp(sa.hitWobble, sb.hitWobble, u),
                shieldShake: lerp(sa.shieldShake, sb.shieldShake, u),
                smashTimer: lerp(sa.smashTimer, sb.smashTimer, u),
                smashFlyX: lerp(sa.smashFlyX, sb.smashFlyX, u),
                smashFlyY: lerp(sa.smashFlyY, sb.smashFlyY, u),
                smashRot: lerp(sa.smashRot, sb.smashRot, u),
              };
            }),
          }
        : a.hazardsSnapshot.wall;

    const interpDrones: ReplayDroneSnapshot[] = a.hazardsSnapshot.drones.map(
      (da, i) => {
        const db = b.hazardsSnapshot.drones[i];
        if (!db) return da;
        return {
          ...da,
          x: lerp(da.x, db.x, u),
          y: lerp(da.y, db.y, u),
          vx: lerp(da.vx, db.vx, u),
          rotorAngle: lerp(da.rotorAngle, db.rotorAngle, u),
          hitTilt: lerp(da.hitTilt, db.hitTilt, u),
          hitSpinAngle: lerp(da.hitSpinAngle, db.hitSpinAngle, u),
        };
      },
    );

    const interpGiants: ReplayGiantSnowballSnapshot[] =
      a.hazardsSnapshot.giantSnowballs.map((ga, i) => {
        const gb = b.hazardsSnapshot.giantSnowballs[i];
        if (!gb || ga.active !== gb.active) return ga;
        return {
          ...ga,
          x: lerp(ga.x, gb.x, u),
          rollAngle: lerp(ga.rollAngle, gb.rollAngle, u),
          hitSquash: lerp(ga.hitSquash, gb.hitSquash, u),
        };
      });

    // Snap cleanly across instantaneous Aurora Portal teleports instead of sliding across pitch
    const isPortalJump =
      Math.hypot(b.ballX - a.ballX, b.ballZ - a.ballZ) > 2.2 ||
      Boolean(b.portalWarpEvent);
    const ballT = isPortalJump ? (u < 0.5 ? 0 : 1) : u;

    const interpBumpers: ReplayBumperSnapshot[] | undefined = a.bumpersState
      ? a.bumpersState.map((ba, i) => {
          const bb = b.bumpersState?.[i];
          if (!bb) return ba;
          return {
            ...ba,
            bounceTimer: lerp(ba.bounceTimer, bb.bounceTimer, u),
          };
        })
      : undefined;

    const interpPortal: ReplayPortalPairSnapshot | null =
      a.portalState && b.portalState
        ? {
            ...a.portalState,
            warpPulseTimer: lerp(
              a.portalState.warpPulseTimer,
              b.portalState.warpPulseTimer,
              u,
            ),
          }
        : (a.portalState ?? null);

    const frame: ShotReplayFrame = {
      t: timeSec,
      ballX: lerp(a.ballX, b.ballX, ballT),
      ballY: lerp(a.ballY, b.ballY, ballT),
      ballZ: lerp(a.ballZ, b.ballZ, ballT),
      ballScale: lerp(a.ballScale, b.ballScale, u),
      ballAngle: lerp(a.ballAngle, b.ballAngle, u),
      ballWobbleX: lerp(a.ballWobbleX, b.ballWobbleX, u),
      ballWobbleY: lerp(a.ballWobbleY, b.ballWobbleY, u),
      ballSpinX: lerp(a.ballSpinX, b.ballSpinX, u),
      isFireball: a.isFireball,
      isTwinFireball: Boolean(a.isTwinFireball),
      twinFireballPhase: lerp(
        a.twinFireballPhase ?? 0,
        b.twinFireballPhase ?? 0,
        u,
      ),
      isVolley: a.isVolley,
      shotType: a.shotType,
      strikerPose: {
        ...a.strikerPose,
        x: lerp(a.strikerPose.x, b.strikerPose.x, u),
        y: lerp(a.strikerPose.y, b.strikerPose.y, u),
        z: lerp(a.strikerPose.z, b.strikerPose.z, u),
        phaseTimer: lerp(a.strikerPose.phaseTimer, b.strikerPose.phaseTimer, u),
        acrobatAngle: lerp(
          a.strikerPose.acrobatAngle,
          b.strikerPose.acrobatAngle,
          u,
        ),
        celebrationTimer: lerp(
          a.strikerPose.celebrationTimer,
          b.strikerPose.celebrationTimer,
          u,
        ),
      },
      keeperPose: {
        ...a.keeperPose,
        x: lerp(a.keeperPose.x, b.keeperPose.x, u),
        y: lerp(a.keeperPose.y, b.keeperPose.y, u),
        advanceZ: lerp(
          a.keeperPose.advanceZ ?? 0,
          b.keeperPose.advanceZ ?? 0,
          u,
        ),
        diveTilt: lerp(a.keeperPose.diveTilt, b.keeperPose.diveTilt, u),
        wobble: lerp(a.keeperPose.wobble, b.keeperPose.wobble, u),
        shufflePhase: lerp(
          a.keeperPose.shufflePhase,
          b.keeperPose.shufflePhase,
          u,
        ),
        reachExt: lerp(a.keeperPose.reachExt, b.keeperPose.reachExt, u),
        mistBlindTimer: lerp(
          a.keeperPose.mistBlindTimer ?? 0,
          b.keeperPose.mistBlindTimer ?? 0,
          u,
        ),
      },
      wingmanPose: interpWingman,
      wingman2Pose: interpWingman2,
      hazardsSnapshot: {
        snowmen: interpSnowmen,
        wall: interpWall,
        drones: interpDrones,
        giantSnowballs: interpGiants,
      },
      ornamentsState: [
        {
          ...a.ornamentsState[0],
          swayExtraAmp: lerp(
            a.ornamentsState[0].swayExtraAmp,
            b.ornamentsState[0].swayExtraAmp,
            u,
          ),
        },
        {
          ...a.ornamentsState[1],
          swayExtraAmp: lerp(
            a.ornamentsState[1].swayExtraAmp,
            b.ornamentsState[1].swayExtraAmp,
            u,
          ),
        },
      ],
      ringState:
        a.ringState && b.ringState
          ? {
              ...a.ringState,
              x: lerp(a.ringState.x, b.ringState.x, u),
              y: lerp(a.ringState.y, b.ringState.y, u),
              hitFlashTimer: lerp(
                a.ringState.hitFlashTimer,
                b.ringState.hitFlashTimer,
                u,
              ),
            }
          : a.ringState ?? null,
      bumpersState: interpBumpers,
      portalState: interpPortal,
      elementalState: a.elementalState ?? null,
      netImpact: a.netImpact,
      ornamentShatter: a.ornamentShatter,
      wingmanRedirectEvent: a.wingmanRedirectEvent,
      wingman2RedirectEvent: a.wingman2RedirectEvent ?? null,
      fireballSmashEvent: a.fireballSmashEvent,
      goalConfettiEvent: a.goalConfettiEvent,
      goalExplosionEvent: a.goalExplosionEvent ?? null,
      ringBonusEvent: a.ringBonusEvent ?? null,
      bumperBounceEvent: a.bumperBounceEvent ?? null,
      portalWarpEvent: a.portalWarpEvent ?? null,
      elementalEvent: a.elementalEvent ?? null,
    };

    return {frame, frameIndex: lo};
  }
}
