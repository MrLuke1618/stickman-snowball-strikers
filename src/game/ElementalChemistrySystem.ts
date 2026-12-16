// ============================================================================
// SESSION 9: UNIVERSAL FROST FREEZE VS. SOLAR MELT SHOT CHEMISTRY
//            & SCULPTED SNOW TRENCH DRIFT PHYSICS (ALL 4 MODES)
// Stickman Snowball Strikers: 2027 Holiday Cup
// ============================================================================
// - Frost Freeze (< 85% power, non-Fireball): pale-cyan sparkle trail, freezes
//   glossy Ice Boost Tiles on mid-pitch turf (max 3/round, 1.22x speed skip),
//   and chills Sliding Snowmen solid in ice blocks for 2.5 seconds.
// - Solar Melt (>= 85% power or Fireball Fever): blazing golden-orange strike,
//   permanently melts Sliding Snowmen for that round into shimmering puddles,
//   and vaporizes Ice Boost Tiles into STEAM NOVA 3X! (+350 PTS, +30 GOLD,
//   warm mist blinds the rival keeper for ~1.8s, qualifies as Wonder-Goal).
// - Sculpted Snow Trench Drift (low skimming shots altitude < 14px): carves up
//   to 4 painterly storybook snow trenches (no black ink outlines); subsequent
//   low shots glide 1.12x faster along a trench (|dot| > 0.72) or gain subtle
//   curve bite when crossing a ridge perpendicularly (|dot| < 0.45, 0.18s CD).
// - All player-facing labels pass through sanitizeStoryText() & drawFittedText()
//   with zero hyphens, dashes, asterisks, or ellipsis truncation.
// ============================================================================

import {sanitizeStoryText} from '../../RealmOneStoryData';
import {
  drawFittedText,
  drawUnifiedPill,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';

export type ShotElement = 'frost' | 'solar';

export interface Projected2D {
  sx: number;
  sy: number;
  scale: number;
  visible: boolean;
}

export type ProjectWorldFn = (wx: number, wy: number, wz: number) => Projected2D;

export interface IceBoostTile {
  id: number;
  x: number;
  z: number;
  worldHalfW: number;
  worldHalfD: number;
  age: number;
  spawnAnim: number;
  shimmerPhase: number;
  boostPulseTimer: number;
  createdByShotId: number;
  hitThisShot: boolean;
}

export interface MeltedPuddle {
  id: number;
  x: number;
  z: number;
  worldRadiusX: number;
  worldRadiusZ: number;
  age: number;
  ripplePhase: number;
  steamTimer: number;
  slotIndex: number;
}

export interface SteamNovaEffect {
  x: number;
  y: number;
  z: number;
  age: number;
  maxAge: number;
}

export interface ElementalCalloutPill {
  id: number;
  label: string;
  borderColor: string;
  textColor: string;
  sx: number;
  sy: number;
  age: number;
  maxAge: number;
}

export interface SnowTrenchPoint {
  x: number;
  z: number;
}

export interface SnowTrench {
  id: number;
  points: SnowTrenchPoint[];
  age: number;
  softness: number; // 0 = freshly carved -> 0.58 = softly snow-filled
  shotId: number;
  crossCooldown: number; // 0.18s per-trench perpendicular crossing cooldown
}

export interface ElementalChemistrySnapshot {
  iceTiles: IceBoostTile[];
  meltedPuddles: MeltedPuddle[];
  meltedSnowmanSlots: number[];
  snowTrenches: SnowTrench[];
  nextId: number;
  shotCounter: number;
}

export interface ReplayIceTileState {
  id: number;
  x: number;
  z: number;
  worldHalfW: number;
  worldHalfD: number;
  spawnAnim: number;
  shimmerPhase: number;
  boostPulseTimer: number;
}

export interface ReplayPuddleState {
  id: number;
  x: number;
  z: number;
  worldRadiusX: number;
  worldRadiusZ: number;
  ripplePhase: number;
  steamTimer: number;
}

export interface ReplayTrenchState {
  id: number;
  points: SnowTrenchPoint[];
  softness: number;
}

export interface ReplayElementalFrameState {
  shotElement: ShotElement;
  iceTiles: ReplayIceTileState[];
  meltedPuddles: ReplayPuddleState[];
  snowTrenches: ReplayTrenchState[];
  keeperMistTimer: number;
}

export interface TrenchInteractionResult {
  glideBoostActive: boolean;
  glideMultiplier: number;
  crossedRidge: boolean;
  ridgeDirX: number;
  ridgeDirZ: number;
}

const MAX_ICE_TILES = 3;
const MAX_SNOW_TRENCHES = 4;
const TRENCH_SAMPLE_DIST_M = 0.36;
const TRENCH_CROSS_COOLDOWN_SEC = 0.18;
const TRENCH_GLIDE_ALIGN_MIN = 0.72;
const TRENCH_CROSS_ALIGN_MAX = 0.45;
const TRENCH_INTERACT_RADIUS_M = 0.42;

function clampNum(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Classifies a shot as Frost Freeze (`'frost'`) or Solar Melt (`'solar'`).
 * - Solar Melt: shot power >= 85% OR active 2027 New Year Fireball Fever.
 * - Frost Freeze: standard low-to-medium power (< 85%) when Fireball Fever is inactive.
 */
export function classifyShotElement(
  powerPct: number,
  isFireballFever: boolean,
  solarThresholdPct = 85,
): ShotElement {
  if (isFireballFever || powerPct >= solarThresholdPct - 0.05) {
    return 'solar';
  }
  return 'frost';
}

/**
 * Modular Elemental Chemistry & Sculpted Snow Trench Drift manager.
 * Works identically across ROAD TO 2027, CAREER SEASONS, 2027 HOLIDAY CUP,
 * and ENDLESS STREAK with full Holiday Rewind & ShotReplayRecorder support.
 */
export class ElementalChemistrySystem {
  iceTiles: IceBoostTile[] = [];
  meltedPuddles: MeltedPuddle[] = [];
  meltedSnowmanSlots: Set<number> = new Set();
  snowTrenches: SnowTrench[] = [];
  steamNovas: SteamNovaEffect[] = [];
  calloutPills: ElementalCalloutPill[] = [];

  private nextId = 1;
  private shotCounter = 0;
  private activeCarvingTrench: SnowTrench | null = null;
  private createdIceTileThisShot = false;
  private currentShotElement: ShotElement = 'frost';
  private steamNovaTriggeredThisShot = false;
  private iceBoostTriggeredThisShot = false;
  private keeperMistBlindTimer = 0;
  private currentGlideMult = 1.0;

  /** Clears all round-scoped pitch chemistry (between stages, episodes, or runs). */
  resetRound(): void {
    this.iceTiles = [];
    this.meltedPuddles = [];
    this.meltedSnowmanSlots.clear();
    this.snowTrenches = [];
    this.steamNovas = [];
    this.calloutPills = [];
    this.activeCarvingTrench = null;
    this.createdIceTileThisShot = false;
    this.currentShotElement = 'frost';
    this.steamNovaTriggeredThisShot = false;
    this.iceBoostTriggeredThisShot = false;
    this.keeperMistBlindTimer = 0;
    this.currentGlideMult = 1.0;
  }

  /** Prepares per-shot flags at the start of a new free kick or volley. */
  beginShotSetup(): void {
    this.shotCounter += 1;
    this.activeCarvingTrench = null;
    this.createdIceTileThisShot = false;
    this.steamNovaTriggeredThisShot = false;
    this.iceBoostTriggeredThisShot = false;
    this.keeperMistBlindTimer = 0;
    this.currentGlideMult = 1.0;

    for (let i = 0; i < this.iceTiles.length; i++) {
      this.iceTiles[i].hitThisShot = false;
    }
    // Hotfix 16D-3B: Clear any lingering snow trails completely whenever the next shot resets
    this.snowTrenches = [];
  }

  /** Locks in the launched shot's element (`'frost'` or `'solar'`). */
  onShotLaunched(element: ShotElement): void {
    this.currentShotElement = element;
    this.activeCarvingTrench = null;
    this.createdIceTileThisShot = false;
    this.steamNovaTriggeredThisShot = false;
    this.iceBoostTriggeredThisShot = false;
    this.currentGlideMult = 1.0;
    for (let i = 0; i < this.iceTiles.length; i++) {
      this.iceTiles[i].hitThisShot = false;
    }
    for (let i = 0; i < this.snowTrenches.length; i++) {
      this.snowTrenches[i].crossCooldown = 0;
    }
  }

  getCurrentShotElement(): ShotElement {
    return this.currentShotElement;
  }

  hasTriggeredSteamNovaThisShot(): boolean {
    return this.steamNovaTriggeredThisShot;
  }

  hasTriggeredIceBoostThisShot(): boolean {
    return this.iceBoostTriggeredThisShot;
  }

  getKeeperMistBlindTimer(): number {
    return this.keeperMistBlindTimer;
  }

  getCurrentGlideMultiplier(): number {
    return this.currentGlideMult;
  }

  isSnowmanSlotMelted(slotIndex: number): boolean {
    return this.meltedSnowmanSlots.has(slotIndex);
  }

  /** Updates timers, tile shimmers, steam novas, mist blind & callout pills in unscaled realDt. */
  update(dt: number, _simDt: number): void {
    const realDt = Math.max(0, Math.min(dt, 0.05));
    if (this.keeperMistBlindTimer > 0) {
      this.keeperMistBlindTimer = Math.max(0, this.keeperMistBlindTimer - realDt);
    }

    for (let i = 0; i < this.iceTiles.length; i++) {
      const tile = this.iceTiles[i];
      tile.age += realDt;
      tile.spawnAnim = clampNum(tile.spawnAnim + realDt * 4.5, 0, 1);
      tile.shimmerPhase += realDt * 2.4;
      if (tile.boostPulseTimer > 0) {
        tile.boostPulseTimer = Math.max(0, tile.boostPulseTimer - realDt);
      }
    }

    for (let i = 0; i < this.meltedPuddles.length; i++) {
      const pud = this.meltedPuddles[i];
      pud.age += realDt;
      pud.ripplePhase += realDt * 3.0;
      if (pud.steamTimer > 0) {
        pud.steamTimer = Math.max(0, pud.steamTimer - realDt);
      }
    }

    for (let i = this.snowTrenches.length - 1; i >= 0; i--) {
      const tr = this.snowTrenches[i];
      tr.age += realDt;
      if (tr.crossCooldown > 0) {
        tr.crossCooldown = Math.max(0, tr.crossCooldown - realDt);
      }
      if (tr.age >= 2.2) {
        this.snowTrenches.splice(i, 1);
      }
    }

    for (let i = this.steamNovas.length - 1; i >= 0; i--) {
      const sn = this.steamNovas[i];
      sn.age += realDt;
      if (sn.age >= sn.maxAge) {
        this.steamNovas.splice(i, 1);
      }
    }

    for (let i = this.calloutPills.length - 1; i >= 0; i--) {
      const pill = this.calloutPills[i];
      pill.age += realDt;
      if (pill.age >= pill.maxAge) {
        this.calloutPills.splice(i, 1);
      }
    }
  }

  /** Spawns a unified Deep Alpine Navy + 2px Warm Gold floating callout pill. */
  spawnCalloutPill(
    rawLabel: string,
    sx: number,
    sy: number,
    borderColor: string = UNIFIED_UI.gold,
    textColor: string = UNIFIED_UI.gold,
  ): void {
    const clean = sanitizeStoryText(rawLabel);
    if (!clean) return;
    const clampedX = clampNum(Number.isFinite(sx) ? sx : 270, 96, 444);
    const clampedY = clampNum(Number.isFinite(sy) ? sy : 340, 118, 720);
    // Avoid stacking duplicate identical pills right on top of each other
    for (let i = 0; i < this.calloutPills.length; i++) {
      const existing = this.calloutPills[i];
      if (existing.label === clean && existing.age < 0.35) {
        existing.age = 0;
        existing.sx = clampedX;
        existing.sy = clampedY;
        return;
      }
    }
    this.calloutPills.push({
      id: this.nextId++,
      label: clean,
      borderColor,
      textColor,
      sx: clampedX,
      sy: clampedY,
      age: 0,
      maxAge: 1.35,
    });
    if (this.calloutPills.length > 4) {
      this.calloutPills.shift();
    }
  }

  /**
   * Attempts to freeze a glossy Ice Boost Tile on mid-pitch turf (`sy` in `410..610`)
   * while a Frost Freeze shot travels across the snow. Capped at 3 tiles per round.
   */
  tryCreateIceTileFromFrostShot(
    ballX: number,
    ballY: number,
    ballZ: number,
    altitudePx: number,
    groundSy: number,
    curveMag: number,
  ): IceBoostTile | null {
    if (this.currentShotElement !== 'frost' || this.createdIceTileThisShot) {
      return null;
    }
    // Mid-pitch turf band (~410..610px screen Y, safely inside pitch width)
    if (groundSy < 432 || groundSy > 596) return null;
    if (ballZ < 4.5 || ballZ > 14.2 || Math.abs(ballX) > 2.65) return null;

    // Trigger reliably when skimming low, curving strongly, or reaching mid-pitch ~z >= 7.8
    const sweetSpot =
      (altitudePx < 22 && ballZ >= 5.6) ||
      (curveMag >= 1.4 && ballZ >= 6.8) ||
      (ballY <= 1.15 && ballZ >= 8.2);
    if (!sweetSpot) return null;

    // Ensure clean separation from existing active Ice Boost Tiles
    for (let i = 0; i < this.iceTiles.length; i++) {
      const ex = this.iceTiles[i];
      if (Math.hypot(ex.x - ballX, (ex.z - ballZ) * 0.55) < 0.92) {
        return null;
      }
    }

    this.createdIceTileThisShot = true;
    const tile: IceBoostTile = {
      id: this.nextId++,
      x: clampNum(ballX, -2.55, 2.55),
      z: clampNum(ballZ, 5.0, 14.2),
      worldHalfW: 0.4,
      worldHalfD: 0.82,
      age: 0,
      spawnAnim: 0.05,
      shimmerPhase: Math.random() * Math.PI * 2,
      boostPulseTimer: 0,
      createdByShotId: this.shotCounter,
      hitThisShot: true,
    };

    this.iceTiles.push(tile);
    while (this.iceTiles.length > MAX_ICE_TILES) {
      this.iceTiles.shift();
    }
    return tile;
  }

  /**
   * Checks whether the flying ball interacts with any active Ice Boost Tile:
   * - Frost shot on existing tile -> `'ICE_BOOST'` (`1.22x` speed skip!)
   * - Solar Melt shot on active tile -> `'STEAM_NOVA'` (vaporizes tile, blinds keeper, +350 pts / +30 Gold!)
   */
  checkIceTileInteraction(
    prevX: number,
    prevZ: number,
    ballX: number,
    ballY: number,
    ballZ: number,
    mistBlindDurationSec = 1.8,
  ):
    | {kind: 'NONE'}
    | {kind: 'ICE_BOOST'; tile: IceBoostTile}
    | {kind: 'STEAM_NOVA'; x: number; y: number; z: number} {
    // Allow low-to-mid flight shots (`ballY <= 1.48m`) to skim/ignite ground ice tiles reliably
    if (ballY > 1.48 || this.iceTiles.length === 0) {
      return {kind: 'NONE'};
    }

    const segDx = ballX - prevX;
    const segDz = ballZ - prevZ;
    const segLenSq = segDx * segDx + segDz * segDz;

    for (let i = this.iceTiles.length - 1; i >= 0; i--) {
      const tile = this.iceTiles[i];
      if (tile.hitThisShot) continue;
      if (
        this.currentShotElement === 'frost' &&
        tile.createdByShotId === this.shotCounter
      ) {
        continue;
      }

      const tSeg =
        segLenSq > 0.00001
          ? clampNum(
              ((tile.x - prevX) * segDx + (tile.z - prevZ) * segDz) / segLenSq,
              0,
              1,
            )
          : 0;
      const nearX = prevX + segDx * tSeg;
      const nearZ = prevZ + segDz * tSeg;
      const dx = Math.abs(nearX - tile.x);
      const dz = Math.abs(nearZ - tile.z);

      // Generous elliptical overlap matching the visible ~66x38px glossy ice tile
      const normDist = Math.hypot(
        dx / (tile.worldHalfW + 0.3),
        dz / (tile.worldHalfD + 0.36),
      );
      if (normDist > 1.0) continue;

      if (this.currentShotElement === 'solar') {
        // Vaporize the Ice Boost Tile into a dramatic STEAM NOVA 3X!
        const novaX = tile.x;
        const novaY = Math.max(0.28, ballY);
        const novaZ = tile.z;
        this.iceTiles.splice(i, 1);
        this.steamNovaTriggeredThisShot = true;
        this.keeperMistBlindTimer = Math.max(
          this.keeperMistBlindTimer,
          mistBlindDurationSec,
        );
        this.steamNovas.push({
          x: novaX,
          y: novaY,
          z: novaZ,
          age: 0,
          maxAge: 1.15,
        });
        return {kind: 'STEAM_NOVA', x: novaX, y: novaY, z: novaZ};
      } else {
        tile.hitThisShot = true;
        tile.boostPulseTimer = 0.6;
        this.iceBoostTriggeredThisShot = true;
        return {kind: 'ICE_BOOST', tile};
      }
    }

    return {kind: 'NONE'};
  }

  /** Permanently records a melted Sliding Snowman as a shimmering water puddle for this round. */
  recordMeltedSnowman(slotIndex: number, worldX: number, worldZ: number): MeltedPuddle {
    this.meltedSnowmanSlots.add(slotIndex);
    const puddle: MeltedPuddle = {
      id: this.nextId++,
      x: worldX,
      z: worldZ,
      worldRadiusX: 0.56,
      worldRadiusZ: 0.72,
      age: 0,
      ripplePhase: Math.random() * Math.PI * 2,
      steamTimer: 1.4,
      slotIndex,
    };
    this.meltedPuddles.push(puddle);
    if (this.meltedPuddles.length > 6) {
      this.meltedPuddles.shift();
    }
    return puddle;
  }

  /**
   * Sculpted Snow Trench Drift Physics for low skimming shots (`altitudePx < 14`):
   * 1. Carves smooth spline-sampled points into the current shot's trench (capped at 4 trenches).
   * 2. Checks existing trenches from earlier shots:
   *    - Aligned (`|dot| > 0.72`) -> smooth `1.12x` glide speed boost.
   *    - Perpendicular (`|dot| < 0.45`, `0.18s` cooldown) -> subtle curve bite off ridge!
   */
  stepSnowTrenchPhysics(
    ballX: number,
    ballZ: number,
    velX: number,
    velZ: number,
    altitudePx: number,
    goalZ: number,
    dt: number,
    glideBoostFactor = 1.12,
  ): TrenchInteractionResult {
    const isLowSkim =
      altitudePx < 14 && ballZ >= 0.45 && ballZ <= goalZ - 0.55 && velZ > 1.5;

    if (!isLowSkim) {
      this.activeCarvingTrench = null;
      this.currentGlideMult +=
        (1.0 - this.currentGlideMult) * (1 - Math.exp(-10 * dt));
      if (Math.abs(this.currentGlideMult - 1.0) < 0.002) {
        this.currentGlideMult = 1.0;
      }
      return {
        glideBoostActive: false,
        glideMultiplier: this.currentGlideMult,
        crossedRidge: false,
        ridgeDirX: 0,
        ridgeDirZ: 1,
      };
    }

    // 1. Carve current shot's sculpted snow trench
    if (!this.activeCarvingTrench) {
      const fresh: SnowTrench = {
        id: this.nextId++,
        points: [{x: ballX, z: ballZ}],
        age: 0,
        softness: 0,
        shotId: this.shotCounter,
        crossCooldown: 0,
      };
      this.snowTrenches.push(fresh);
      while (this.snowTrenches.length > MAX_SNOW_TRENCHES) {
        this.snowTrenches.shift();
      }
      this.activeCarvingTrench = fresh;
    } else {
      const pts = this.activeCarvingTrench.points;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(ballX - last.x, ballZ - last.z) >= TRENCH_SAMPLE_DIST_M) {
        pts.push({x: ballX, z: ballZ});
        if (pts.length > 56) {
          pts.shift();
        }
      }
    }

    // 2. Evaluate interaction against previously carved snow trenches
    const speedXZ = Math.max(0.001, Math.hypot(velX, velZ));
    const bdx = velX / speedXZ;
    const bdz = velZ / speedXZ;

    let bestAlign = -1;
    let alignedFound = false;
    let crossedRidge = false;
    let ridgeDirX = 0;
    let ridgeDirZ = 1;

    for (let t = 0; t < this.snowTrenches.length; t++) {
      const tr = this.snowTrenches[t];
      if (tr.shotId === this.shotCounter || tr.points.length < 2) continue;

      let minDist = Infinity;
      let bestTx = 0;
      let bestTz = 1;

      for (let i = 0; i < tr.points.length - 1; i++) {
        const a = tr.points[i];
        const b = tr.points[i + 1];
        const sdx = b.x - a.x;
        const sdz = b.z - a.z;
        const lenSq = sdx * sdx + sdz * sdz;
        if (lenSq < 0.0001) continue;
        const u = clampNum(((ballX - a.x) * sdx + (ballZ - a.z) * sdz) / lenSq, 0, 1);
        const cx = a.x + sdx * u;
        const cz = a.z + sdz * u;
        const d = Math.hypot(ballX - cx, ballZ - cz);
        if (d < minDist) {
          minDist = d;
          const len = Math.sqrt(lenSq);
          bestTx = sdx / len;
          bestTz = sdz / len;
        }
      }

      if (minDist > TRENCH_INTERACT_RADIUS_M) continue;

      const dotAbs = Math.abs(bdx * bestTx + bdz * bestTz);
      if (dotAbs > TRENCH_GLIDE_ALIGN_MIN && dotAbs > bestAlign) {
        bestAlign = dotAbs;
        alignedFound = true;
      } else if (
        dotAbs < TRENCH_CROSS_ALIGN_MAX &&
        tr.crossCooldown <= 0 &&
        !crossedRidge
      ) {
        tr.crossCooldown = TRENCH_CROSS_COOLDOWN_SEC;
        crossedRidge = true;
        ridgeDirX = bestTx;
        ridgeDirZ = bestTz;
      }
    }

    const targetGlide = alignedFound ? glideBoostFactor : 1.0;
    this.currentGlideMult +=
      (targetGlide - this.currentGlideMult) * (1 - Math.exp(-12 * dt));

    return {
      glideBoostActive: alignedFound,
      glideMultiplier: this.currentGlideMult,
      crossedRidge,
      ridgeDirX,
      ridgeDirZ,
    };
  }

  // ==========================================================================
  // HOLIDAY REWIND SNAPSHOTS & SHOT REPLAY TELEMETRY
  // ==========================================================================

  captureSnapshot(): ElementalChemistrySnapshot {
    return {
      iceTiles: this.iceTiles.map((t) => ({...t, hitThisShot: false})),
      meltedPuddles: this.meltedPuddles.map((p) => ({...p})),
      meltedSnowmanSlots: Array.from(this.meltedSnowmanSlots),
      snowTrenches: this.snowTrenches.map((tr) => ({
        ...tr,
        points: tr.points.map((pt) => ({x: pt.x, z: pt.z})),
        crossCooldown: 0,
      })),
      nextId: this.nextId,
      shotCounter: this.shotCounter,
    };
  }

  restoreSnapshot(snap: ElementalChemistrySnapshot | null | undefined): void {
    if (!snap) return;
    this.iceTiles = snap.iceTiles.map((t) => ({...t, hitThisShot: false}));
    this.meltedPuddles = snap.meltedPuddles.map((p) => ({...p}));
    this.meltedSnowmanSlots = new Set(snap.meltedSnowmanSlots);
    this.snowTrenches = snap.snowTrenches.map((tr) => ({
      ...tr,
      points: tr.points.map((pt) => ({x: pt.x, z: pt.z})),
      crossCooldown: 0,
    }));
    this.nextId = snap.nextId;
    this.shotCounter = snap.shotCounter;
    this.activeCarvingTrench = null;
    this.createdIceTileThisShot = false;
    this.steamNovaTriggeredThisShot = false;
    this.iceBoostTriggeredThisShot = false;
    this.keeperMistBlindTimer = 0;
    this.currentGlideMult = 1.0;
    this.steamNovas = [];
    this.calloutPills = [];
  }

  captureReplayFrameState(): ReplayElementalFrameState {
    return {
      shotElement: this.currentShotElement,
      iceTiles: this.iceTiles.map((t) => ({
        id: t.id,
        x: t.x,
        z: t.z,
        worldHalfW: t.worldHalfW,
        worldHalfD: t.worldHalfD,
        spawnAnim: t.spawnAnim,
        shimmerPhase: t.shimmerPhase,
        boostPulseTimer: t.boostPulseTimer,
      })),
      meltedPuddles: this.meltedPuddles.map((p) => ({
        id: p.id,
        x: p.x,
        z: p.z,
        worldRadiusX: p.worldRadiusX,
        worldRadiusZ: p.worldRadiusZ,
        ripplePhase: p.ripplePhase,
        steamTimer: p.steamTimer,
      })),
      snowTrenches: this.snowTrenches.map((tr) => ({
        id: tr.id,
        points: tr.points.map((pt) => ({x: pt.x, z: pt.z})),
        softness: tr.softness,
      })),
      keeperMistTimer: this.keeperMistBlindTimer,
    };
  }

  applyReplayFrameState(state: ReplayElementalFrameState | null | undefined): void {
    if (!state) return;
    this.currentShotElement = state.shotElement;
    this.keeperMistBlindTimer = state.keeperMistTimer;
    this.iceTiles = state.iceTiles.map((t) => ({
      ...t,
      age: 1,
      createdByShotId: -1,
      hitThisShot: false,
    }));
    this.meltedPuddles = state.meltedPuddles.map((p) => ({
      ...p,
      age: 1,
      slotIndex: -1,
    }));
    this.snowTrenches = state.snowTrenches.map((tr) => ({
      ...tr,
      points: tr.points.map((pt) => ({x: pt.x, z: pt.z})),
      age: 1,
      shotId: -1,
      crossCooldown: 0,
    }));
  }

  spawnReplaySteamNova(x: number, y: number, z: number): void {
    this.steamNovas.push({
      x,
      y,
      z,
      age: 0,
      maxAge: 1.15,
    });
  }

  // ==========================================================================
  // RENDERING: STORYBOOK SNOW TRENCHES, PUDDLES, ICE BOOST TILES, STEAM NOVAS,
  //            KEEPER WARM MIST & UNIFIED CALLOUT PILLS
  // ==========================================================================

  /**
   * Draws all ground-level pitch chemistry layers directly on the snowy turf
   * (called right after `drawSnowyPitch` and before actors/ball).
   * - Sculpted Snow Trenches use soft painterly winter-storybook shading with
   *   ZERO harsh black outlines.
   * - Melted Snowman water puddles shimmer softly on the turf.
   * - Ice Boost Tiles render glossy translucent cel-shaded crystalline frost patches.
   */
  drawPitchSurfaceChemistry(
    ctx: CanvasRenderingContext2D,
    project: ProjectWorldFn,
    globalTime: number,
  ): void {
    this.drawSnowTrenches(ctx, project);
    this.drawMeltedPuddles(ctx, project, globalTime);
    this.drawIceBoostTiles(ctx, project, globalTime);
  }

  private drawSnowTrenches(
    ctx: CanvasRenderingContext2D,
    project: ProjectWorldFn,
  ): void {
    if (this.snowTrenches.length === 0) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let t = 0; t < this.snowTrenches.length; t++) {
      const tr = this.snowTrenches[t];
      if (tr.points.length < 2) continue;

      const fade = clampNum(1 - tr.age / 2.2, 0, 1);
      if (fade <= 0.01) continue;

      const screenPts: Array<{sx: number; sy: number; scale: number}> = [];
      for (let i = 0; i < tr.points.length; i++) {
        const pt = tr.points[i];
        const p = project(pt.x, 0, pt.z);
        if (p.visible && Number.isFinite(p.sx) && Number.isFinite(p.sy)) {
          screenPts.push({sx: p.sx, sy: p.sy, scale: p.scale});
        }
      }
      if (screenPts.length < 2) continue;

      // Hotfix 16D-3B: Delicate translucent powder trail (rgba(255, 255, 255, 0.24)) dissolving smoothly over 2.2s
      ctx.globalAlpha = fade;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      const avgScale =
        (screenPts[0].scale + screenPts[screenPts.length - 1].scale) * 0.5;
      ctx.lineWidth = clampNum(0.14 * avgScale, 4, 10);
      ctx.beginPath();
      ctx.moveTo(screenPts[0].sx, screenPts[0].sy);
      for (let i = 1; i < screenPts.length; i++) {
        ctx.lineTo(screenPts[i].sx, screenPts[i].sy);
      }
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawMeltedPuddles(
    ctx: CanvasRenderingContext2D,
    project: ProjectWorldFn,
    globalTime: number,
  ): void {
    if (this.meltedPuddles.length === 0) return;

    ctx.save();
    for (let i = 0; i < this.meltedPuddles.length; i++) {
      const pud = this.meltedPuddles[i];
      const p = project(pud.x, 0, pud.z);
      if (!p.visible || !Number.isFinite(p.sx) || !Number.isFinite(p.sy)) continue;

      const rx = clampNum(pud.worldRadiusX * p.scale, 18, 42);
      const ry = clampNum(rx * 0.42, 8, 19);

      // Soft wet-snow halo rim
      ctx.fillStyle = 'rgba(148, 197, 232, 0.34)';
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy + 1, rx * 1.18, ry * 1.18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shimmering alpine puddle water body
      const grad = ctx.createRadialGradient(
        p.sx - rx * 0.25,
        p.sy - ry * 0.25,
        2,
        p.sx,
        p.sy,
        Math.max(4, rx),
      );
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
      grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.68)');
      grad.addColorStop(1, 'rgba(14, 116, 144, 0.56)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gentle concentric water ripple ring
      const rip = (pud.ripplePhase * 0.45) % 1;
      ctx.strokeStyle = `rgba(240, 249, 255, ${(1 - rip) * 0.65})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(
        p.sx,
        p.sy,
        Math.max(2, rx * (0.3 + rip * 0.62)),
        Math.max(1, ry * (0.3 + rip * 0.62)),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();

      // Glossy sky reflection specular glint
      ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
      ctx.beginPath();
      ctx.ellipse(
        p.sx - rx * 0.3,
        p.sy - ry * 0.22,
        Math.max(2, rx * 0.28),
        Math.max(1, ry * 0.16),
        -0.2,
        0,
        Math.PI * 2,
      );
      ctx.fill();

      // Soft warm rising steam wisps right after a Snowman melts!
      if (pud.steamTimer > 0) {
        const steamAlpha = clampNum(pud.steamTimer / 1.4, 0, 1);
        for (let w = 0; w < 3; w++) {
          const wPhase = ((globalTime * 1.4 + w * 0.34 + pud.id) % 1);
          const wx = p.sx + (w - 1) * rx * 0.42 + Math.sin(globalTime * 4 + w) * 4;
          const wy = p.sy - 6 - wPhase * 34;
          const wr = Math.max(2, (7 + wPhase * 9) * (1 - wPhase * 0.35));
          ctx.fillStyle = `rgba(248, 250, 252, ${steamAlpha * (1 - wPhase) * 0.55})`;
          ctx.beginPath();
          ctx.arc(wx, wy, wr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  private drawIceBoostTiles(
    ctx: CanvasRenderingContext2D,
    project: ProjectWorldFn,
    globalTime: number,
  ): void {
    if (this.iceTiles.length === 0) return;

    ctx.save();
    for (let i = 0; i < this.iceTiles.length; i++) {
      const tile = this.iceTiles[i];
      const p = project(tile.x, 0, tile.z);
      if (!p.visible || !Number.isFinite(p.sx) || !Number.isFinite(p.sy)) continue;

      const scalePop =
        tile.spawnAnim < 1
          ? 0.45 + 0.55 * Math.sin(tile.spawnAnim * Math.PI * 0.55)
          : 1.0;
      const boostPulse = tile.boostPulseTimer > 0 ? tile.boostPulseTimer / 0.6 : 0;
      const w = clampNum(tile.worldHalfW * 2 * p.scale, 54, 76) * scalePop;
      const h = clampNum(w * 0.56, 30, 44) * scalePop;
      const rx = w * 0.5;
      const ry = h * 0.5;
      const rad = Math.min(14, ry * 0.65);

      ctx.save();
      ctx.translate(p.sx, p.sy);

      // 1. Crisp pale-blue crystalline outer glow halo
      const glowR = Math.max(8, rx * (1.35 + boostPulse * 0.35));
      const halo = ctx.createRadialGradient(0, 0, ry * 0.25, 0, 0, glowR);
      halo.addColorStop(0, `rgba(186, 230, 253, ${0.46 + boostPulse * 0.3})`);
      halo.addColorStop(0.65, `rgba(56, 189, 248, ${0.26 + boostPulse * 0.24})`);
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.ellipse(0, 0, glowR, glowR * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Helper for rounded crystalline frost patch
      const traceTile = () => {
        ctx.beginPath();
        ctx.moveTo(-rx + rad, -ry);
        ctx.lineTo(rx - rad, -ry);
        ctx.quadraticCurveTo(rx, -ry, rx, -ry + rad);
        ctx.lineTo(rx, ry - rad);
        ctx.quadraticCurveTo(rx, ry, rx - rad, ry);
        ctx.lineTo(-rx + rad, ry);
        ctx.quadraticCurveTo(-rx, ry, -rx, ry - rad);
        ctx.lineTo(-rx, -ry + rad);
        ctx.quadraticCurveTo(-rx, -ry, -rx + rad, -ry);
        ctx.closePath();
      };

      // 2. Glossy translucent cel-shaded ice fill
      ctx.save();
      traceTile();
      const iceGrad = ctx.createLinearGradient(-rx, -ry, rx, ry);
      iceGrad.addColorStop(0, 'rgba(224, 242, 254, 0.86)');
      iceGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.78)');
      iceGrad.addColorStop(1, 'rgba(56, 189, 248, 0.82)');
      ctx.fillStyle = iceGrad;
      ctx.fill();
      ctx.clip();

      // Crystalline inner geometric ice facets
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(-rx, -ry);
      ctx.lineTo(0, -ry);
      ctx.lineTo(-rx * 0.35, ry);
      ctx.lineTo(-rx, ry);
      ctx.closePath();
      ctx.fill();

      // Soft sweeping diagonal ice specular sheen
      const sheenShift = (((globalTime * 0.55 + tile.shimmerPhase) % 2.2) - 1.1) * w;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.beginPath();
      ctx.moveTo(sheenShift - 10, -ry - 2);
      ctx.lineTo(sheenShift + 8, -ry - 2);
      ctx.lineTo(sheenShift - 12, ry + 2);
      ctx.lineTo(sheenShift - 26, ry + 2);
      ctx.closePath();
      ctx.fill();

      // Subtle forward boost chevron cue etched inside the ice crystal
      ctx.strokeStyle = 'rgba(240, 249, 255, 0.88)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 3);
      ctx.lineTo(0, -4);
      ctx.lineTo(7, 3);
      ctx.moveTo(-5, 8);
      ctx.lineTo(0, 3);
      ctx.lineTo(5, 8);
      ctx.stroke();

      ctx.restore();

      // 3. Crisp luminous ice-white & frost-cyan cel border
      traceTile();
      ctx.strokeStyle = boostPulse > 0.1 ? '#ffffff' : '#e0f2fe';
      ctx.lineWidth = 2.4 + boostPulse * 1.6;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(2, 132, 199, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Tiny sparkling 4-point frost glints on tile corners
      const glintScale = 0.65 + 0.35 * Math.sin(globalTime * 6 + tile.shimmerPhase);
      const gr = Math.max(2, 5.2 * glintScale);
      const gx = rx * 0.62;
      const gy = -ry * 0.56;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(gx, gy - gr);
      ctx.lineTo(gx + gr * 0.28, gy - gr * 0.28);
      ctx.lineTo(gx + gr, gy);
      ctx.lineTo(gx + gr * 0.28, gy + gr * 0.28);
      ctx.lineTo(gx, gy + gr);
      ctx.lineTo(gx - gr * 0.28, gy + gr * 0.28);
      ctx.lineTo(gx - gr, gy);
      ctx.lineTo(gx - gr * 0.28, gy - gr * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Renders a translucent faceted ice block encasing a chilled Sliding Snowman
   * plus frosty crystal glints and a subtle melting countdown ring!
   */
  drawFrozenSnowmanOverlay(
    ctx: CanvasRenderingContext2D,
    groundSx: number,
    groundSy: number,
    scalePx: number,
    frozenTimer: number,
    maxFreezeSeconds: number,
    globalTime: number,
  ): void {
    if (frozenTimer <= 0.01) return;
    const s = scalePx;
    const remainFrac = clampNum(frozenTimer / Math.max(0.1, maxFreezeSeconds), 0, 1);
    const fadeOut = remainFrac < 0.18 ? remainFrac / 0.18 : 1;

    const blockW = Math.max(28, 1.04 * s);
    const blockH = Math.max(46, 1.88 * s);
    const bx = groundSx - blockW * 0.5;
    const by = groundSy - blockH + 4;
    const rad = Math.min(10, blockW * 0.18);

    ctx.save();
    ctx.globalAlpha = fadeOut;

    const traceBlock = () => {
      ctx.beginPath();
      ctx.moveTo(bx + rad, by);
      ctx.lineTo(bx + blockW - rad, by);
      ctx.lineTo(bx + blockW, by + rad);
      ctx.lineTo(bx + blockW, by + blockH - 4);
      ctx.lineTo(bx, by + blockH - 4);
      ctx.lineTo(bx, by + rad);
      ctx.closePath();
    };

    // Translucent faceted ice cube fill
    ctx.save();
    traceBlock();
    const grad = ctx.createLinearGradient(bx, by, bx + blockW, by + blockH);
    grad.addColorStop(0, 'rgba(224, 242, 254, 0.58)');
    grad.addColorStop(0.5, 'rgba(125, 211, 252, 0.42)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.54)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.clip();

    // Diagonal glossy ice refraction bands
    ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
    ctx.beginPath();
    ctx.moveTo(bx + blockW * 0.08, by);
    ctx.lineTo(bx + blockW * 0.34, by);
    ctx.lineTo(bx + blockW * 0.12, by + blockH);
    ctx.lineTo(bx - blockW * 0.08, by + blockH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(bx + blockW * 0.52, by);
    ctx.lineTo(bx + blockW * 0.66, by);
    ctx.lineTo(bx + blockW * 0.42, by + blockH);
    ctx.lineTo(bx + blockW * 0.3, by + blockH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Crisp faceted cel-shaded ice rim
    traceBlock();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Frosty crystal glints on top-left & upper-right ice corners
    const pulse = 0.72 + 0.28 * Math.sin(globalTime * 9);
    const drawGlint = (gx: number, gy: number, gr: number) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(gx, gy - gr);
      ctx.lineTo(gx + gr * 0.28, gy - gr * 0.28);
      ctx.lineTo(gx + gr, gy);
      ctx.lineTo(gx + gr * 0.28, gy + gr * 0.28);
      ctx.lineTo(gx, gy + gr);
      ctx.lineTo(gx - gr * 0.28, gy + gr * 0.28);
      ctx.lineTo(gx - gr, gy);
      ctx.lineTo(gx - gr * 0.28, gy - gr * 0.28);
      ctx.closePath();
      ctx.fill();
    };
    drawGlint(bx + blockW * 0.16, by + blockH * 0.14, 5.5 * pulse);
    drawGlint(bx + blockW * 0.86, by + blockH * 0.34, 4.2 * pulse);

    // Subtle melting countdown ring perched cleanly above the ice block!
    const ringCx = groundSx;
    const ringCy = by - 14;
    const ringR = 10.5;
    ctx.fillStyle = UNIFIED_UI.navySurface;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, ringR + 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      ringCx,
      ringCy,
      ringR,
      -Math.PI * 0.5,
      -Math.PI * 0.5 + remainFrac * Math.PI * 2,
    );
    ctx.stroke();

    drawFittedText(
      ctx,
      `${frozenTimer.toFixed(1)}`,
      ringCx,
      ringCy + 0.5,
      ringR * 1.9,
      `800 11px ${UI_SANS_FONT}`,
      10,
      {
        fillColor: '#e0f2fe',
        align: 'center',
        baseline: 'middle',
      },
    );

    ctx.restore();
  }

  /**
   * Draws swirling warm mist puffs enveloping the rival Goalkeeper when blinded
   * by a STEAM NOVA 3X! elemental combo!
   */
  drawKeeperMistBlindOverlay(
    ctx: CanvasRenderingContext2D,
    keeperHeadSx: number,
    keeperHeadSy: number,
    scalePx: number,
    globalTime: number,
  ): void {
    if (this.keeperMistBlindTimer <= 0.01) return;
    const fade = clampNum(this.keeperMistBlindTimer / 0.45, 0, 1);
    const radius = Math.max(22, 0.62 * scalePx);

    ctx.save();
    ctx.globalAlpha = fade;

    // Soft warm golden-white steam cloud halo around keeper's eyes
    const glow = ctx.createRadialGradient(
      keeperHeadSx,
      keeperHeadSy,
      radius * 0.15,
      keeperHeadSx,
      keeperHeadSy,
      radius * 1.45,
    );
    glow.addColorStop(0, 'rgba(255, 251, 235, 0.85)');
    glow.addColorStop(0.55, 'rgba(254, 240, 138, 0.45)');
    glow.addColorStop(1, 'rgba(248, 250, 252, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(keeperHeadSx, keeperHeadSy, radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Cute orbiting warm mist puffs swirling around the keeper's vision
    const puffCount = 6;
    for (let i = 0; i < puffCount; i++) {
      const ang = globalTime * 3.4 + (i / puffCount) * Math.PI * 2;
      const px = keeperHeadSx + Math.cos(ang) * radius * 0.72;
      const py = keeperHeadSy + Math.sin(ang) * radius * 0.44 - Math.sin(globalTime * 5 + i) * 3;
      const pr = Math.max(6, radius * (0.34 + 0.08 * Math.sin(globalTime * 7 + i * 2)));
      ctx.fillStyle =
        i % 2 === 0
          ? 'rgba(255, 255, 255, 0.82)'
          : 'rgba(254, 243, 199, 0.78)';
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp Deep Alpine Navy + Warm Gold `MISTED!` indicator above the swirling clouds
    const pillY = Math.max(100, keeperHeadSy - radius - 18);
    drawUnifiedPill(ctx, clampNum(keeperHeadSx, 72, 468), pillY, 96, 26, {
      variant: 'navy',
      borderColor: UNIFIED_UI.gold,
      borderWidth: 2,
      shadowOffsetY: 2,
      label: sanitizeStoryText('MISTED!'),
      textColor: UNIFIED_UI.gold,
      fontSize: 14,
      minFontSize: 13,
      font: `800 14px ${UI_SANS_FONT}`,
    });

    ctx.restore();
  }

  /**
   * Draws expanding swirling warm steam-and-gold Steam Nova bursts + floating
   * unified Deep Alpine Navy + 2px Warm Gold elemental callout pills!
   */
  drawSteamNovasAndCallouts(
    ctx: CanvasRenderingContext2D,
    project: ProjectWorldFn,
    globalTime: number,
  ): void {
    // 1. Expanding Steam Nova 3X bursts
    if (this.steamNovas.length > 0) {
      ctx.save();
      for (let i = 0; i < this.steamNovas.length; i++) {
        const sn = this.steamNovas[i];
        const p = project(sn.x, sn.y, sn.z);
        if (!p.visible || !Number.isFinite(p.sx) || !Number.isFinite(p.sy)) continue;

        const prog = clampNum(sn.age / sn.maxAge, 0, 1);
        const ease = 1 - Math.pow(1 - prog, 3);
        const alpha = clampNum(1 - prog, 0, 1);
        const maxR = Math.max(46, 1.55 * p.scale);
        const curR = Math.max(8, maxR * ease);

        // Warm glowing golden-white steam core bloom
        const grad = ctx.createRadialGradient(p.sx, p.sy, curR * 0.1, p.sx, p.sy, curR);
        grad.addColorStop(0, `rgba(255, 251, 235, ${alpha * 0.72})`);
        grad.addColorStop(0.5, `rgba(251, 191, 36, ${alpha * 0.42})`);
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, curR, 0, Math.PI * 2);
        ctx.fill();

        // Swirling warm steam puffs expanding outward
        const puffCount = 8;
        for (let k = 0; k < puffCount; k++) {
          const ang = (k / puffCount) * Math.PI * 2 + prog * 2.4 + globalTime * 0.8;
          const dist = curR * 0.78;
          const px = p.sx + Math.cos(ang) * dist;
          const py = p.sy + Math.sin(ang) * dist * 0.72 - prog * 26;
          const pr = Math.max(4, (12 + (k % 3) * 4) * (1 - prog * 0.45));
          ctx.fillStyle =
            k % 2 === 0
              ? `rgba(255, 255, 255, ${alpha * 0.78})`
              : `rgba(254, 240, 138, ${alpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }

        // Twin golden & white expanding shockwave rings
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha * 0.95})`;
        ctx.lineWidth = Math.max(1.5, 5.5 * alpha);
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, curR, curR * 0.7, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
        ctx.lineWidth = Math.max(1.2, 3 * alpha);
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, curR * 0.68, curR * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Unified Deep Alpine Navy + 2px Warm Gold Callout Pills
    if (this.calloutPills.length > 0) {
      ctx.save();
      for (let i = 0; i < this.calloutPills.length; i++) {
        const pill = this.calloutPills[i];
        const u = clampNum(pill.age / pill.maxAge, 0, 1);
        const popIn = u < 0.16 ? 0.78 + 0.28 * (u / 0.16) : u < 0.28 ? 1.06 - 0.06 * ((u - 0.16) / 0.12) : 1.0;
        const fade = u > 0.72 ? clampNum(1 - (u - 0.72) / 0.28, 0, 1) : 1.0;
        const liftY = u * 36;

        const font = `800 15px ${UI_SANS_FONT}`;
        ctx.font = font;
        const textW = ctx.measureText(pill.label).width;
        const pillW = clampNum(textW + 32, 126, 236);
        const pillH = 32;
        const drawX = clampNum(pill.sx, pillW * 0.5 + 10, 540 - pillW * 0.5 - 10);
        const drawY = clampNum(pill.sy - liftY, 102, 730);

        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(drawX, drawY);
        ctx.scale(popIn, popIn);
        drawUnifiedPill(ctx, 0, 0, pillW, pillH, {
          variant: 'navy',
          borderColor: pill.borderColor,
          borderWidth: UNIFIED_UI.borderWidth,
          shadowOffsetY: 3,
          label: pill.label,
          textColor: pill.textColor,
          fontSize: 15,
          minFontSize: 13,
          font,
        });
        ctx.restore();
      }
      ctx.restore();
    }
  }
}
