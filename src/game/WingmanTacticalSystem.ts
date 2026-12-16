// ============================================================================
// SESSION 10: SINGLEPLAYER WINGMAN TACTICAL ASSIST & TWIN FIREBALL SYNERGY
// Stickman Snowball Strikers: 2027 Holiday Cup
// ============================================================================
// - Active across 2027 HOLIDAY CUP, CAREER SEASONS (skipping Season 15 solo
//   rescue `wingmanStranded` episodes), and ENDLESS STREAK whenever
//   `wingmanAssistEnabled` is ON (persisted in SaveVault, default true).
// - Crisp Gold Ring (#fbbf24) at Striker's feet + pulsing Cyan Ring (#38bdf8)
//   at AI Wingman's feet for unmistakable pitch readability.
// - Lateral Wingman positioning (WASD / Arrow Keys on desktop, or tapping the
//   mid-pitch Wingman Lane y: 380..585 on mobile) + One Touch Volley Pass
//   (<= 78px ball proximity -> redirected far-corner volley, +34% Synergy,
//   +25 BONUS GOLD) OR Spirit Gust (mid-flight cyan vortex bending ball
//   toward the open far post, once per shot, +25% Synergy, +25 BONUS GOLD).
// - Top-center TEAM SYNERGY meter (0% to 100%) centered cleanly beneath the
//   single-row top HUD & secondary status strip (y: 90..114, strictly below
//   76px YouTube safe zone and above Pre-Kick Story Cards at y: 124).
// - At 100% Synergy, next kick automatically unleashes TWIN FIREBALL STRIKE!
//   (dual spiraling Frost cyan + Solar gold-orange snowballs, ornament sweep
//   shatter, permanent Snowman puddle melt, wall/drone smash-through, Wonder
//   Goal Instant Replay parity, and TEAM SYNERGY +600 reward).
// - Strict B2 clear English, zero special characters (`-`, `—`, `–`, `*`), and
//   zero ellipsis truncation (`sanitizeStoryText()` + `drawFittedText()`).
// ============================================================================

import {THEME} from '../../constants';
import {sanitizeStoryText} from '../../RealmOneStoryData';
import {
  drawFittedText,
  drawUnifiedPill,
  UI_SANS_FONT,
  UNIFIED_UI,
} from '../../unifiedUI';

export interface SpiritGustRibbon {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  age: number;
  maxAge: number;
  seed: number;
}

export interface WingmanLanePing {
  sx: number;
  sy: number;
  age: number;
  maxAge: number;
}

export interface TacticalCalloutPill {
  id: number;
  label: string;
  borderColor: string;
  textColor: string;
  sx: number;
  sy: number;
  age: number;
  maxAge: number;
}

export interface WingmanTacticalSnapshot {
  teamSynergy: number;
  displaySynergy: number;
}

function clampNum(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Modular singleplayer Wingman Tactical Assist & Twin Fireball Synergy system.
 * Keeps all synergy meter state, Spirit Gust vortex visuals, double-helix
 * Twin Fireball rendering, foot clarity rings, and unified callout pills
 * cleanly decoupled from `gameEngine.ts`.
 */
export class WingmanTacticalSystem {
  teamSynergy = 0; // 0..100
  displaySynergy = 0; // smoothly interpolated for crisp progress bar fill
  spiritGustUsedThisShot = false;
  spiritGustTriggeredThisShot = false;
  volleyPassTriggeredThisShot = false;
  twinFireballActiveThisShot = false;
  twinFireballHelixPhase = 0;

  /** Optional lateral dash target (logical screen X in 115..425) set by Wingman Lane taps. */
  wingmanLaneTargetScreenX: number | null = null;

  /** Countdown timer driving the Wingman's forward arm sweep when casting Spirit Gust. */
  wingmanArmSweepTimer = 0;
  readonly wingmanArmSweepDuration = 0.52;

  private synergyFlashTimer = 0;
  private nextCalloutId = 1;
  private spiritGustRibbons: SpiritGustRibbon[] = [];
  private lanePings: WingmanLanePing[] = [];
  private calloutPills: TacticalCalloutPill[] = [];

  /** Clears match-scoped Synergy & VFX when starting a fresh run/episode/menu return. */
  resetMatch(): void {
    this.teamSynergy = 0;
    this.displaySynergy = 0;
    this.synergyFlashTimer = 0;
    this.beginShotSetup();
    this.calloutPills = [];
    this.lanePings = [];
  }

  /** Resets per-shot tactical flags while preserving accumulated Team Synergy across shots. */
  beginShotSetup(): void {
    this.spiritGustUsedThisShot = false;
    this.spiritGustTriggeredThisShot = false;
    this.volleyPassTriggeredThisShot = false;
    this.twinFireballActiveThisShot = false;
    this.wingmanLaneTargetScreenX = null;
    this.wingmanArmSweepTimer = 0;
    this.spiritGustRibbons = [];
  }

  isTwinFireballReady(): boolean {
    return this.teamSynergy >= 100;
  }

  /**
   * Adds Team Synergy (0..100) and triggers a smooth glow flash on the top-center meter.
   */
  addSynergy(deltaPct: number): {newSynergy: number; justReachedFull: boolean} {
    if (!Number.isFinite(deltaPct) || deltaPct <= 0) {
      return {newSynergy: this.teamSynergy, justReachedFull: false};
    }
    const wasFull = this.teamSynergy >= 100;
    this.teamSynergy = clampNum(Math.round(this.teamSynergy + deltaPct), 0, 100);
    this.synergyFlashTimer = 0.55;
    const justReachedFull = !wasFull && this.teamSynergy >= 100;
    return {newSynergy: this.teamSynergy, justReachedFull};
  }

  /**
   * Consumes 100% Team Synergy on the next kick to arm a Twin Fireball Strike!
   */
  consumeTwinFireballIfReady(): boolean {
    if (this.teamSynergy < 100) return false;
    this.teamSynergy = 0;
    this.displaySynergy = 0;
    this.twinFireballActiveThisShot = true;
    this.twinFireballHelixPhase = 0;
    this.synergyFlashTimer = 0.65;
    return true;
  }

  /** Returns normalized 0..1 progress of the Wingman's Spirit Gust arm sweep animation. */
  getArmSweepProgress(): number {
    if (this.wingmanArmSweepTimer <= 0) return 0;
    return clampNum(
      1 - this.wingmanArmSweepTimer / this.wingmanArmSweepDuration,
      0,
      1,
    );
  }

  /** Spawns a subtle cyan ripple ping where the player tapped inside the Wingman Lane. */
  spawnLanePing(sx: number, sy: number): void {
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) return;
    this.lanePings.push({
      sx: clampNum(sx, 105, 435),
      sy: clampNum(sy, 380, 590),
      age: 0,
      maxAge: 0.42,
    });
    if (this.lanePings.length > 3) {
      this.lanePings.shift();
    }
  }

  /** Spawns swirling cyan Spirit Gust wind ribbons from the Wingman toward the airborne ball. */
  spawnSpiritGustVisual(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
  ): void {
    this.wingmanArmSweepTimer = this.wingmanArmSweepDuration;
    for (let i = 0; i < 3; i++) {
      this.spiritGustRibbons.push({
        fromX,
        fromY,
        toX,
        toY,
        age: 0,
        maxAge: 0.68 + i * 0.08,
        seed: i * 2.1 + Math.random() * 0.8,
      });
    }
  }

  /** Spawns a unified Deep Alpine Navy + 2px Warm Gold floating callout pill. */
  spawnCallout(
    rawLabel: string,
    sx: number,
    sy: number,
    borderColor: string = UNIFIED_UI.gold,
    textColor: string = UNIFIED_UI.gold,
  ): void {
    const clean = sanitizeStoryText(rawLabel);
    if (!clean) return;
    const clampedX = clampNum(Number.isFinite(sx) ? sx : 270, 102, 438);
    const clampedY = clampNum(Number.isFinite(sy) ? sy : 310, 128, 720);

    for (let i = 0; i < this.calloutPills.length; i++) {
      const ex = this.calloutPills[i];
      if (ex.label === clean && ex.age < 0.35) {
        ex.age = 0;
        ex.sx = clampedX;
        ex.sy = clampedY;
        return;
      }
    }

    this.calloutPills.push({
      id: this.nextCalloutId++,
      label: clean,
      borderColor,
      textColor,
      sx: clampedX,
      sy: clampedY,
      age: 0,
      maxAge: 1.45,
    });
    if (this.calloutPills.length > 4) {
      this.calloutPills.shift();
    }
  }

  /** Steps Synergy smoothing, helix rotation, Spirit Gust ribbons, pings, and callouts in unscaled realDt. */
  update(dt: number, simDt: number): void {
    const safeDt = Math.max(0, Math.min(dt, 0.05));
    const safeSimDt = Math.max(0, Math.min(simDt, 0.05));

    const rate = 1 - Math.exp(-8.5 * safeDt);
    this.displaySynergy += (this.teamSynergy - this.displaySynergy) * rate;
    if (Math.abs(this.teamSynergy - this.displaySynergy) < 0.15) {
      this.displaySynergy = this.teamSynergy;
    }

    if (this.synergyFlashTimer > 0) {
      this.synergyFlashTimer = Math.max(0, this.synergyFlashTimer - safeDt);
    }

    if (this.wingmanArmSweepTimer > 0) {
      this.wingmanArmSweepTimer = Math.max(
        0,
        this.wingmanArmSweepTimer - safeDt,
      );
    }

    // Advance double-helix orbital phase cleanly during Twin Fireball flight
    if (this.twinFireballActiveThisShot) {
      this.twinFireballHelixPhase += safeSimDt * 18.5;
    }

    for (let i = this.spiritGustRibbons.length - 1; i >= 0; i--) {
      const r = this.spiritGustRibbons[i];
      r.age += safeDt;
      if (r.age >= r.maxAge) {
        this.spiritGustRibbons.splice(i, 1);
      }
    }

    for (let i = this.lanePings.length - 1; i >= 0; i--) {
      const p = this.lanePings[i];
      p.age += safeDt;
      if (p.age >= p.maxAge) {
        this.lanePings.splice(i, 1);
      }
    }

    for (let i = this.calloutPills.length - 1; i >= 0; i--) {
      const c = this.calloutPills[i];
      c.age += safeDt;
      if (c.age >= c.maxAge) {
        this.calloutPills.splice(i, 1);
      }
    }
  }

  captureSnapshot(): WingmanTacticalSnapshot {
    return {
      teamSynergy: this.teamSynergy,
      displaySynergy: this.teamSynergy,
    };
  }

  restoreSnapshot(snap: WingmanTacticalSnapshot | null | undefined): void {
    if (!snap) return;
    this.teamSynergy = clampNum(Math.round(snap.teamSynergy), 0, 100);
    this.displaySynergy = this.teamSynergy;
    this.beginShotSetup();
    this.calloutPills = [];
    this.lanePings = [];
  }

  // ==========================================================================
  // RENDERING HELPERS
  // ==========================================================================

  /**
   * Draws crisp cel-shaded visual clarity rings on the snowy turf beneath the
   * Striker (Gold `#fbbf24`) and active AI Wingman (pulsing Cyan `#38bdf8`).
   */
  drawFootClarityRing(
    ctx: CanvasRenderingContext2D,
    sx: number,
    sy: number,
    rx: number,
    ry: number,
    role: 'STRIKER' | 'WINGMAN',
    globalTime: number,
    boostPulse = 0,
  ): void {
    if (!Number.isFinite(sx) || !Number.isFinite(sy)) return;
    const isWingman = role === 'WINGMAN';
    const pulse = isWingman
      ? 1 + Math.sin(globalTime * 6.2) * 0.065 + boostPulse * 0.14
      : 1 + Math.sin(globalTime * 3.8) * 0.025;
    const safeRx = Math.max(10, rx * pulse);
    const safeRy = Math.max(4, ry * pulse);
    const ringColor = isWingman ? '#38bdf8' : '#fbbf24';
    const glowRgba = isWingman
      ? 'rgba(56, 189, 248, 0.32)'
      : 'rgba(251, 191, 36, 0.24)';

    ctx.save();

    // Soft radial turf halo
    ctx.strokeStyle = glowRgba;
    ctx.lineWidth = isWingman ? 7.5 : 5.5;
    ctx.beginPath();
    ctx.ellipse(sx, sy, safeRx * 1.08, safeRy * 1.12, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Dark ink casing for crisp comic readability on bright snow
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.lineWidth = isWingman ? 5.2 : 4.6;
    ctx.beginPath();
    ctx.ellipse(sx, sy, safeRx, safeRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Primary crisp Gold (Striker) or pulsing Cyan (Wingman) ring
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = isWingman ? 3.0 : 2.6;
    ctx.beginPath();
    ctx.ellipse(sx, sy, safeRx, safeRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle animated outer pulse wave for active Wingman
    if (isWingman) {
      const wave = (globalTime * 1.2) % 1;
      const waveAlpha = (1 - wave) * 0.55;
      ctx.strokeStyle = `rgba(125, 211, 252, ${waveAlpha})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(
        sx,
        sy,
        Math.max(4, safeRx * (1.02 + wave * 0.42)),
        Math.max(2, safeRy * (1.02 + wave * 0.42)),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  /** Draws subtle cyan tap ripples inside the Wingman Lane on mobile/mouse tap. */
  drawLanePings(ctx: CanvasRenderingContext2D): void {
    if (this.lanePings.length === 0) return;
    ctx.save();
    for (let i = 0; i < this.lanePings.length; i++) {
      const p = this.lanePings[i];
      const u = clampNum(p.age / p.maxAge, 0, 1);
      const alpha = (1 - u) * 0.82;
      const rx = Math.max(4, 14 + u * 26);
      const ry = Math.max(2, rx * 0.38);
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
      ctx.lineWidth = Math.max(1.4, 3.2 * (1 - u));
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Draws swirling cyan Spirit Gust wind vortex ribbons from Wingman to airborne ball. */
  drawSpiritGustRibbons(
    ctx: CanvasRenderingContext2D,
    globalTime: number,
  ): void {
    if (this.spiritGustRibbons.length === 0) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < this.spiritGustRibbons.length; i++) {
      const rib = this.spiritGustRibbons[i];
      const u = clampNum(rib.age / rib.maxAge, 0, 1);
      const alpha = u < 0.2 ? u / 0.2 : clampNum(1 - (u - 0.2) / 0.8, 0, 1);

      const dx = rib.toX - rib.fromX;
      const dy = rib.toY - rib.fromY;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / dist;
      const ny = dx / dist;

      // Swirling double-wave cyan wind ribbon
      const segs = 14;
      const headU = clampNum(u * 2.2, 0.15, 1);
      const tailU = clampNum((u - 0.18) * 1.4, 0, headU - 0.08);

      const pts: Array<{x: number; y: number}> = [];
      for (let s = 0; s <= segs; s++) {
        const f = tailU + ((headU - tailU) * s) / segs;
        const swirl =
          Math.sin(f * Math.PI * 3.2 + rib.seed - globalTime * 18) *
          (14 + i * 5) *
          Math.sin(f * Math.PI);
        pts.push({
          x: rib.fromX + dx * f + nx * swirl,
          y: rib.fromY + dy * f + ny * swirl,
        });
      }

      if (pts.length >= 2) {
        // Soft outer cyan wind aura
        ctx.globalAlpha = alpha * 0.45;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 10 - i * 1.8;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) {
          ctx.lineTo(pts[s].x, pts[s].y);
        }
        ctx.stroke();

        // Crisp luminous pale-cyan core ribbon
        ctx.globalAlpha = alpha * 0.92;
        ctx.strokeStyle = i === 0 ? '#e0f2fe' : '#7dd3fc';
        ctx.lineWidth = Math.max(2, 4.4 - i * 0.9);
        ctx.stroke();

        // Sparkling vortex swirl tip ring at leading edge
        const tip = pts[pts.length - 1];
        ctx.globalAlpha = alpha * 0.88;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(
          tip.x,
          tip.y,
          Math.max(2, 6 + (1 - u) * 7),
          globalTime * 10 + i,
          globalTime * 10 + i + Math.PI * 1.35,
        );
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Renders the Twin Fireball visual spectacle:
   * - `isReadyOrbit = true` (100% Synergy before kick): orbiting cyan Frost &
   *   solar-gold sparks circling the ready snowball at the penalty spot!
   * - `isReadyOrbit = false` (active Twin Fireball Strike in flight/replay):
   *   dual spiraling Frost (electric cyan) & Solar (blazing gold-orange)
   *   snowballs orbiting tightly in a double-helix around the shot center!
   */
  drawTwinFireballVisual(
    ctx: CanvasRenderingContext2D,
    centerSx: number,
    centerSy: number,
    ballRadiusPx: number,
    helixPhase: number,
    globalTime: number,
    isReadyOrbit: boolean,
  ): void {
    if (!Number.isFinite(centerSx) || !Number.isFinite(centerSy)) return;
    const baseR = Math.max(6, ballRadiusPx);

    ctx.save();
    ctx.translate(centerSx, centerSy);

    if (isReadyOrbit) {
      // Orbiting cyan Frost & blazing solar-gold sparks around the ready snowball
      const orbitR = baseR * 1.48;
      const rot = globalTime * 4.8;

      // Subtle dual-color ready ring around the ball
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, orbitR), rot, rot + Math.PI * 0.85);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.84)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(
        0,
        0,
        Math.max(4, orbitR),
        rot + Math.PI,
        rot + Math.PI * 1.85,
      );
      ctx.stroke();

      // Twin orbiting mini Frost & Solar energy orbs
      for (let k = 0; k < 2; k++) {
        const ang = rot + k * Math.PI;
        const ox = Math.cos(ang) * orbitR;
        const oy = Math.sin(ang) * orbitR;
        const isFrost = k === 0;
        const orbR = Math.max(3.6, baseR * 0.34);

        const glowR = orbR * 2.2;
        const g = ctx.createRadialGradient(ox, oy, 1, ox, oy, glowR);
        g.addColorStop(
          0,
          isFrost ? 'rgba(224, 242, 254, 0.95)' : 'rgba(254, 240, 138, 0.95)',
        );
        g.addColorStop(
          0.55,
          isFrost ? 'rgba(56, 189, 248, 0.55)' : 'rgba(249, 115, 22, 0.55)',
        );
        g.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ox, oy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isFrost ? '#38bdf8' : '#f97316';
        ctx.strokeStyle = THEME.ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isFrost ? '#e0f2fe' : '#fef08a';
        ctx.beginPath();
        ctx.arc(ox - orbR * 0.22, oy - orbR * 0.22, orbR * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      return;
    }

    // Active TWIN FIREBALL STRIKE! Double-Helix Dual Frost & Solar Snowballs!
    const sepR = Math.max(5, baseR * 0.66);
    const orbR = Math.max(5.5, baseR * 0.78);
    const frostX = Math.cos(helixPhase) * sepR;
    const frostY = Math.sin(helixPhase) * sepR * 0.72;
    const solarX = -frostX;
    const solarY = -frostY;

    // Luminous twin-element combined aura bloom
    const bloomR = Math.max(12, baseR * 2.35);
    const bloom = ctx.createRadialGradient(0, 0, baseR * 0.2, 0, 0, bloomR);
    bloom.addColorStop(0, 'rgba(255, 255, 255, 0.68)');
    bloom.addColorStop(0.42, 'rgba(251, 191, 36, 0.36)');
    bloom.addColorStop(0.74, 'rgba(56, 189, 248, 0.28)');
    bloom.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(0, 0, bloomR, 0, Math.PI * 2);
    ctx.fill();

    // Interlocking double-helix arc connecting the Frost and Solar cores
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(2, baseR * 0.22);
    ctx.beginPath();
    ctx.arc(0, 0, sepR, helixPhase, helixPhase + Math.PI);
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = Math.max(2, baseR * 0.22);
    ctx.beginPath();
    ctx.arc(0, 0, sepR, helixPhase + Math.PI, helixPhase + Math.PI * 2);
    ctx.stroke();

    const drawElementOrb = (
      ox: number,
      oy: number,
      isFrost: boolean,
    ) => {
      // Element corona halo
      const haloR = orbR * 1.85;
      const hg = ctx.createRadialGradient(ox, oy, orbR * 0.2, ox, oy, haloR);
      if (isFrost) {
        hg.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
        hg.addColorStop(0.5, 'rgba(56, 189, 248, 0.62)');
        hg.addColorStop(1, 'rgba(2, 132, 199, 0)');
      } else {
        hg.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
        hg.addColorStop(0.5, 'rgba(249, 115, 22, 0.68)');
        hg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      }
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(ox, oy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Cel-shaded core sphere
      ctx.fillStyle = isFrost ? '#38bdf8' : '#f97316';
      ctx.strokeStyle = THEME.ink;
      ctx.lineWidth = Math.max(1.8, Math.min(2.5, orbR * 0.2));
      ctx.beginPath();
      ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner incandescent highlight
      ctx.fillStyle = isFrost ? '#e0f2fe' : '#fef08a';
      ctx.beginPath();
      ctx.arc(
        ox - orbR * 0.22,
        oy - orbR * 0.22,
        Math.max(2, orbR * 0.48),
        0,
        Math.PI * 2,
      );
      ctx.fill();

      // Crisp specular glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(
        ox - orbR * 0.34,
        oy - orbR * 0.34,
        Math.max(1.2, orbR * 0.2),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    };

    // Draw rear orb first, front orb second based on sin(helixPhase) for convincing 3D double-helix depth!
    if (Math.sin(helixPhase) >= 0) {
      drawElementOrb(solarX, solarY, false);
      drawElementOrb(frostX, frostY, true);
    } else {
      drawElementOrb(frostX, frostY, true);
      drawElementOrb(solarX, solarY, false);
    }

    ctx.restore();
  }

  /**
   * Renders the sleek top-center `TEAM SYNERGY` progress pill (`w: 224, h: 24`)
   * strictly below the 76px YouTube safe zone & secondary HUD (`y: 58..84`),
   * centered at `(270, 102)` (`y: 90..114`), cleanly above Pre-Kick Story Cards
   * (`y: 124..256`) and the goal crossbar (`y: 282`).
   */
  drawTeamSynergyMeter(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    globalTime: number,
  ): void {
    const w = 248;
    const h = 26;
    const cx = viewW * 0.5;
    const cy = 103; // y: 90..116 (clean gap below y: 58..86 HUD and above y: 122 story card!)
    const x0 = cx - w * 0.5;
    const y0 = cy - h * 0.5;
    const r = h * 0.5;

    const frac = clampNum(this.displaySynergy / 100, 0, 1);
    const isFull = this.teamSynergy >= 100;
    const pulse = isFull ? 0.5 + 0.5 * Math.sin(globalTime * 9.5) : 0;
    const flash = clampNum(this.synergyFlashTimer / 0.55, 0, 1);

    ctx.save();

    const tracePill = (ox: number, oy: number, pw: number, ph: number) => {
      const pr = ph * 0.5;
      ctx.beginPath();
      ctx.moveTo(ox + pr, oy);
      ctx.lineTo(ox + pw - pr, oy);
      ctx.arc(ox + pw - pr, oy + pr, pr, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.lineTo(ox + pr, oy + ph);
      ctx.arc(ox + pr, oy + pr, pr, Math.PI * 0.5, Math.PI * 1.5);
      ctx.closePath();
    };

    // Subtle pulsing gold aura behind pill when Twin Fireball is READY (100%)!
    if (isFull || flash > 0.05) {
      ctx.save();
      ctx.globalAlpha = isFull ? 0.32 + pulse * 0.28 : flash * 0.32;
      tracePill(x0 - 3, y0 - 3, w + 6, h + 6);
      ctx.fillStyle = isFull ? '#fbbf24' : '#38bdf8';
      ctx.fill();
      ctx.restore();
    }

    // Drop shadow
    tracePill(x0, y0 + 2.5, w, h);
    ctx.fillStyle = UNIFIED_UI.shadowColor;
    ctx.fill();

    // Solid opaque Deep Alpine Navy backing + clipped Cyan-to-Gold gradient progress bar
    ctx.save();
    tracePill(x0, y0, w, h);
    ctx.fillStyle = UNIFIED_UI.navySurface;
    ctx.fill();
    ctx.clip();

    if (frac > 0.005) {
      const fillW = Math.max(h * 0.5, w * frac);
      const grad = ctx.createLinearGradient(x0, y0, x0 + w, y0);
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.45, '#38bdf8');
      grad.addColorStop(0.78, '#fbbf24');
      grad.addColorStop(1, '#fef08a');
      ctx.fillStyle = grad;
      ctx.fillRect(x0, y0, fillW, h);

      // Subtle glossy top highlight inside the progress fill
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(x0 + 4, y0 + 2, Math.max(0, fillW - 8), 5);
    }

    // Subtle shimmer sweep across the full 100% meter
    if (isFull) {
      const sweepX = x0 + (((globalTime * 1.35) % 1.8) - 0.4) * w;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.moveTo(sweepX - 10, y0);
      ctx.lineTo(sweepX + 8, y0);
      ctx.lineTo(sweepX - 4, y0 + h);
      ctx.lineTo(sweepX - 22, y0 + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Uniform 2px Warm Gold border (#fbbf24, brightening to #fef08a on pulse)
    tracePill(x0, y0, w, h);
    ctx.strokeStyle = isFull && pulse > 0.5 ? '#fef08a' : UNIFIED_UI.gold;
    ctx.lineWidth = UNIFIED_UI.borderWidth;
    ctx.stroke();

    // Crisp zero-truncation label via drawFittedText() & sanitizeStoryText()
    const pct = clampNum(Math.round(this.teamSynergy), 0, 100);
    const label = sanitizeStoryText(
      isFull ? 'TWIN FIREBALL READY!' : `TEAM SYNERGY ${pct}%`,
    );
    drawFittedText(
      ctx,
      label,
      cx,
      cy + 0.5,
      w - r * 1.35,
      `800 14px ${UI_SANS_FONT}`,
      12.5,
      {
        fillColor: isFull ? '#fef08a' : UNIFIED_UI.white,
        align: 'center',
        baseline: 'middle',
      },
    );

    ctx.restore();
  }

  /** Draws floating unified Deep Alpine Navy + 2px Warm Gold tactical callout pills. */
  drawTacticalCallouts(ctx: CanvasRenderingContext2D): void {
    if (this.calloutPills.length === 0) return;

    ctx.save();
    for (let i = 0; i < this.calloutPills.length; i++) {
      const pill = this.calloutPills[i];
      const u = clampNum(pill.age / pill.maxAge, 0, 1);
      const popIn =
        u < 0.16
          ? 0.78 + 0.28 * (u / 0.16)
          : u < 0.28
            ? 1.06 - 0.06 * ((u - 0.16) / 0.12)
            : 1.0;
      const fade = u > 0.72 ? clampNum(1 - (u - 0.72) / 0.28, 0, 1) : 1.0;
      const liftY = u * 36;

      const font = `800 16px ${UI_SANS_FONT}`;
      ctx.font = font;
      const textW = ctx.measureText(pill.label).width;
      const pillW = clampNum(textW + 34, 132, 260);
      const pillH = 32;
      const drawX = clampNum(pill.sx, pillW * 0.5 + 10, 540 - pillW * 0.5 - 10);
      const drawY = clampNum(pill.sy - liftY, 124, 730);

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
        fontSize: 16,
        minFontSize: 13,
        font,
      });
      ctx.restore();
    }
    ctx.restore();
  }
}
