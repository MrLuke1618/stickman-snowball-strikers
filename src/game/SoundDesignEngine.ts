// ============================================================================
// SESSION 15B: 3-TIER PROCEDURAL WEB AUDIO SOUND DESIGN DEPARTMENT
// Stickman Snowball Strikers: 2027 Holiday Cup
// 100% procedural Web Audio API synthesis (zero external audio files).
// Attached directly to SoundEngine's single shared AudioContext and routed
// strictly through sfxGain (automatically honoring sfxEnabled, sfxVolume in
// SaveVault, YTPlayablesBridge host mute overrides, visibilitychange/pagehide
// auto-suspend, and Pause ducking with click-free setTargetAtTime ramps).
// ============================================================================

export type FoleyShotKind = 'CURVED' | 'KNUCKLEBALL' | 'BICYCLE_KICK';

export interface SoundDesignHost {
  getAudioContext(): AudioContext | null;
  getSfxGain(): GainNode | null;
  isSfxActive(): boolean;
  isAudioReadyForVoice(): boolean;
  isPausedOrHidden(): boolean;
  unlock(): void;
  /** Hotfix 16A: Shared global 90ms per-SFX-type cooldown guard. */
  canPlaySfx?(sfxKey: string, minCooldownMs?: number): boolean;
  /** Hotfix 16A: Shared global <= 12 concurrent SFX voice cap tracker. */
  tryAcquireSfxVoice?(
    durationSec: number,
    node?: AudioScheduledSourceNode,
  ): boolean;
}

export interface StadiumAmbienceState {
  inLiveMatch: boolean;
  isPaused: boolean;
  windEnabled: boolean;
  windSpeedKmh: number;
  windDirection: -1 | 1;
  ballInFlight: boolean;
  ballGoalProximity01: number; // 0..1 as airborne snowball approaches goal line
  goalCheerBoost01: number; // 0..1 celebratory roar swell after scoring
  fanMorale01: number; // 0..1 normalized Clubhouse Fan Morale
  fireballActive: boolean; // Fireball Fever active
  teamSynergyReady: boolean; // Team Synergy === 100% (TWIN FIREBALL READY!)
}

interface AmbienceBedNodes {
  ctx: AudioContext;
  masterGain: GainNode;
  // Stereo winter wind whistle
  windSrcL: AudioBufferSourceNode;
  windSrcR: AudioBufferSourceNode;
  windFilterL: BiquadFilterNode;
  windFilterR: BiquadFilterNode;
  windWhistleFilter: BiquadFilterNode;
  windWhistleGain: GainNode;
  windPanL: AudioNode;
  windPanR: AudioNode;
  windGain: GainNode;
  // Dynamic stadium crowd murmur & goalmouth swell
  crowdSrc: AudioBufferSourceNode;
  crowdLowFilter: BiquadFilterNode;
  crowdHighFilter: BiquadFilterNode;
  crowdGain: GainNode;
  // Sparkling sleigh-bell shimmer bed
  sleighSrc: AudioBufferSourceNode;
  sleighFilter: BiquadFilterNode;
  sleighGain: GainNode;
}

const AMBIENCE_TAU = 0.085; // Click-free smooth ramp constant (85ms)
const AMBIENCE_SILENCE_TAU = 0.04;
const GLOBAL_MIN_SFX_COOLDOWN_MS = 90;
const MAX_CONCURRENT_SFX_VOICES = 12;
const MARIMBA_SCALE_HZ = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
] as const;

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export class SoundDesignEngine {
  private host: SoundDesignHost;
  private noiseBuffer: AudioBuffer | null = null;
  private noiseBufferCtx: AudioContext | null = null;
  private stereoNoiseBuffer: AudioBuffer | null = null;
  private stereoNoiseCtx: AudioContext | null = null;
  private ambienceNodes: AmbienceBedNodes | null = null;

  // Hotfix 16A: Local fallback debounce map & voice counter when host hooks are absent
  private lastPlayedMap = new Map<string, number>();
  private localActiveVoices = 0;

  // Rate-limit timers so continuous surface gliders & shimmers stay silky and never buzz
  private lastIceSkimMs = 0;
  private lastSnowScrapeMs = 0;
  private lastNetSwishMs = 0;
  private lastSleighPulseMs = 0;
  private marimbaCursor = 0;
  private ambiencePhase = 0;
  private externalPauseLock = false;

  constructor(host: SoundDesignHost) {
    this.host = host;
  }

  // ==========================================================================
  // SHARED BUFFER & VOICE HELPERS (Routed Strictly Through Host sfxGain)
  // ==========================================================================

  private canPlaySfx(
    sfxKey: string,
    minCooldownMs = GLOBAL_MIN_SFX_COOLDOWN_MS,
  ): boolean {
    const cooldown = Math.max(GLOBAL_MIN_SFX_COOLDOWN_MS, minCooldownMs);
    if (this.host.canPlaySfx) {
      return this.host.canPlaySfx(sfxKey, cooldown);
    }
    const now = nowMs();
    const last = this.lastPlayedMap.get(sfxKey) ?? -Infinity;
    if (now - last < cooldown) {
      return false;
    }
    this.lastPlayedMap.set(sfxKey, now);
    return true;
  }

  private tryAcquireVoice(
    durationSec: number,
    node?: AudioScheduledSourceNode,
  ): boolean {
    if (this.host.tryAcquireSfxVoice) {
      return this.host.tryAcquireSfxVoice(durationSec, node);
    }
    if (this.localActiveVoices >= MAX_CONCURRENT_SFX_VOICES) {
      return false;
    }
    this.localActiveVoices += 1;
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      this.localActiveVoices = Math.max(0, this.localActiveVoices - 1);
    };
    if (node) {
      node.onended = release;
    }
    const fallbackMs = Math.max(60, Math.ceil((durationSec + 0.08) * 1000));
    setTimeout(release, fallbackMs);
    return true;
  }

  private prepareVoice(
    sfxKey?: string,
    minCooldownMs = GLOBAL_MIN_SFX_COOLDOWN_MS,
  ): {ctx: AudioContext; out: GainNode; now: number} | null {
    if (!this.host.isAudioReadyForVoice()) return null;
    if (sfxKey && !this.canPlaySfx(sfxKey, minCooldownMs)) return null;
    const ctx = this.host.getAudioContext();
    const out = this.host.getSfxGain();
    if (!ctx || !out || ctx.state === 'closed') return null;
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    return {ctx, out, now};
  }

  private ensureMonoNoise(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBufferCtx === ctx) {
      return this.noiseBuffer;
    }
    const sr = ctx.sampleRate || 44100;
    const length = Math.max(1, Math.floor(sr * 2.5));
    const buf = ctx.createBuffer(1, length, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      ch[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    this.noiseBufferCtx = ctx;
    return buf;
  }

  private ensureStereoNoise(ctx: AudioContext): AudioBuffer {
    if (this.stereoNoiseBuffer && this.stereoNoiseCtx === ctx) {
      return this.stereoNoiseBuffer;
    }
    const sr = ctx.sampleRate || 44100;
    const length = Math.max(1, Math.floor(sr * 3.0));
    const buf = ctx.createBuffer(2, length, sr);
    // Mild pink-tinted stereo noise for smooth winter wind & stadium crowd warmth
    for (let c = 0; c < 2; c++) {
      const data = buf.getChannelData(c);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        const mixed = b0 + b1 + b2 + white * 0.18;
        data[i] = clamp(mixed * 0.72, -1, 1);
      }
    }
    this.stereoNoiseBuffer = buf;
    this.stereoNoiseCtx = ctx;
    return buf;
  }

  private createPanner(ctx: AudioContext, pan: number, at: number): AudioNode {
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(clamp(pan, -1, 1), at);
      return p;
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(1.0, at);
    return g;
  }

  private vary(spread = 0.025): number {
    return 1 + (Math.random() * 2 - 1) * spread;
  }

  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    startAt: number,
    opts: {
      type?: OscillatorType;
      freq: number;
      freqTo?: number;
      dur: number;
      gain: number;
      attack?: number;
      detune?: number;
      glide?: 'exp' | 'lin';
    },
  ): void {
    if (!Number.isFinite(startAt) || !Number.isFinite(opts.dur) || opts.dur <= 0) {
      return;
    }
    const t0 = Math.max(0, startAt);
    const dur = Math.max(0.008, opts.dur);
    const attack = clamp(opts.attack ?? 0.003, 0.001, dur * 0.48);
    const peak = Math.max(0.0002, opts.gain);

    const osc = ctx.createOscillator();
    if (!this.tryAcquireVoice(dur, osc)) {
      return;
    }
    const env = ctx.createGain();
    osc.type = opts.type ?? 'sine';
    if (opts.detune) osc.detune.setValueAtTime(opts.detune, t0);

    const f0 = Math.max(18, opts.freq);
    osc.frequency.setValueAtTime(f0, t0);
    if (opts.freqTo !== undefined && Number.isFinite(opts.freqTo)) {
      const f1 = Math.max(18, opts.freqTo);
      if (opts.glide === 'lin') {
        osc.frequency.linearRampToValueAtTime(f1, t0 + dur);
      } else {
        osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      }
    }

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(env);
    env.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private playFilteredNoise(
    ctx: AudioContext,
    dest: AudioNode,
    startAt: number,
    opts: {
      dur: number;
      gain: number;
      filterType: BiquadFilterType;
      freq: number;
      freqMid?: number;
      freqTo?: number;
      q?: number;
      attack?: number;
      holdRatio?: number;
      pan?: number;
    },
  ): void {
    if (!Number.isFinite(startAt) || !Number.isFinite(opts.dur) || opts.dur <= 0) {
      return;
    }
    const buf = this.ensureMonoNoise(ctx);
    const t0 = Math.max(0, startAt);
    const dur = Math.max(0.012, opts.dur);
    const attack = clamp(opts.attack ?? 0.005, 0.001, dur * 0.5);
    const holdRatio = clamp(opts.holdRatio ?? 0.16, 0, 0.72);
    const peak = Math.max(0.0002, opts.gain);

    const src = ctx.createBufferSource();
    if (!this.tryAcquireVoice(dur, src)) {
      return;
    }
    src.buffer = buf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.Q.setValueAtTime(Math.max(0.25, opts.q ?? 1.2), t0);
    const f0 = Math.max(30, opts.freq);
    filter.frequency.setValueAtTime(f0, t0);
    if (opts.freqMid !== undefined && Number.isFinite(opts.freqMid)) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(30, opts.freqMid),
        t0 + dur * 0.42,
      );
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(30, opts.freqTo ?? f0),
        t0 + dur,
      );
    } else if (opts.freqTo !== undefined && Number.isFinite(opts.freqTo)) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(30, opts.freqTo),
        t0 + dur,
      );
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + attack);
    const sustainEnd = t0 + attack + (dur - attack) * holdRatio;
    if (holdRatio > 0.01) {
      env.gain.setValueAtTime(peak, sustainEnd);
    }
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(env);
    if (opts.pan !== undefined && Math.abs(opts.pan) > 0.01) {
      const panner = this.createPanner(ctx, opts.pan, t0);
      env.connect(panner);
      panner.connect(dest);
    } else {
      env.connect(dest);
    }

    const offset = Math.random() * Math.max(0, buf.duration - 0.12);
    src.start(t0, offset);
    src.stop(t0 + dur + 0.02);
  }

  // ==========================================================================
  // TIER 1 — DYNAMIC STADIUM AMBIENCE BED
  // Stereo Winter Wind Whistle + Dynamic Crowd Murmur/Goalmouth Swell +
  // Fireball Fever / 100% Team Synergy Sleigh-Bell Shimmer Bed
  // ==========================================================================

  private ensureAmbienceBed(): AmbienceBedNodes | null {
    const ctx = this.host.getAudioContext();
    const sfxGain = this.host.getSfxGain();
    if (!ctx || !sfxGain || ctx.state !== 'running') return null;

    if (this.ambienceNodes && this.ambienceNodes.ctx === ctx) {
      return this.ambienceNodes;
    }

    // Tear down any stale graph bound to an old closed context
    this.disposeAmbienceBed();

    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    const stereoNoise = this.ensureStereoNoise(ctx);
    const monoNoise = this.ensureMonoNoise(ctx);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.connect(sfxGain);

    // 1. Stereo Winter Wind Whistle (Left & Right band-passed stereo noise + resonant whistle)
    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0, now);
    windGain.connect(masterGain);

    const windSrcL = ctx.createBufferSource();
    windSrcL.buffer = stereoNoise;
    windSrcL.loop = true;
    const windFilterL = ctx.createBiquadFilter();
    windFilterL.type = 'bandpass';
    windFilterL.frequency.setValueAtTime(480, now);
    windFilterL.Q.setValueAtTime(2.3, now);
    const windPanL = this.createPanner(ctx, -0.68, now);
    windSrcL.connect(windFilterL);
    windFilterL.connect(windPanL);
    windPanL.connect(windGain);

    const windSrcR = ctx.createBufferSource();
    windSrcR.buffer = stereoNoise;
    windSrcR.loop = true;
    const windFilterR = ctx.createBiquadFilter();
    windFilterR.type = 'bandpass';
    windFilterR.frequency.setValueAtTime(530, now);
    windFilterR.Q.setValueAtTime(2.5, now);
    const windPanR = this.createPanner(ctx, 0.68, now);
    windSrcR.connect(windFilterR);
    windFilterR.connect(windPanR);
    windPanR.connect(windGain);

    // Gentle resonant whistling winter wind overtone (340 Hz to 1,250 Hz)
    const windWhistleFilter = ctx.createBiquadFilter();
    windWhistleFilter.type = 'bandpass';
    windWhistleFilter.frequency.setValueAtTime(620, now);
    windWhistleFilter.Q.setValueAtTime(11.0, now);
    const windWhistleGain = ctx.createGain();
    windWhistleGain.gain.setValueAtTime(0.24, now);
    windSrcL.connect(windWhistleFilter);
    windWhistleFilter.connect(windWhistleGain);
    windWhistleGain.connect(windGain);

    // 2. Dynamic Stadium Crowd Murmur & Goalmouth Roar Swell (warm dual-bandpass formants)
    const crowdGain = ctx.createGain();
    crowdGain.gain.setValueAtTime(0, now);
    crowdGain.connect(masterGain);

    const crowdSrc = ctx.createBufferSource();
    crowdSrc.buffer = stereoNoise;
    crowdSrc.loop = true;

    const crowdLowFilter = ctx.createBiquadFilter();
    crowdLowFilter.type = 'bandpass';
    crowdLowFilter.frequency.setValueAtTime(430, now);
    crowdLowFilter.Q.setValueAtTime(1.3, now);

    const crowdHighFilter = ctx.createBiquadFilter();
    crowdHighFilter.type = 'bandpass';
    crowdHighFilter.frequency.setValueAtTime(1020, now);
    crowdHighFilter.Q.setValueAtTime(1.6, now);

    const crowdHighMix = ctx.createGain();
    crowdHighMix.gain.setValueAtTime(0.62, now);

    crowdSrc.connect(crowdLowFilter);
    crowdSrc.connect(crowdHighFilter);
    crowdLowFilter.connect(crowdGain);
    crowdHighFilter.connect(crowdHighMix);
    crowdHighMix.connect(crowdGain);

    // 3. Sparkling Sleigh-Bell Shimmer Bed (delicate high-harmonic shimmer on Fireball Fever or 100% Synergy)
    const sleighGain = ctx.createGain();
    sleighGain.gain.setValueAtTime(0, now);
    sleighGain.connect(masterGain);

    const sleighSrc = ctx.createBufferSource();
    sleighSrc.buffer = monoNoise;
    sleighSrc.loop = true;

    const sleighFilter = ctx.createBiquadFilter();
    sleighFilter.type = 'bandpass';
    sleighFilter.frequency.setValueAtTime(6800, now);
    sleighFilter.Q.setValueAtTime(3.6, now);

    sleighSrc.connect(sleighFilter);
    sleighFilter.connect(sleighGain);

    // Start looped bed sources with staggered offsets for natural stereo decorrelation
    windSrcL.start(now, 0.0);
    windSrcR.start(now, 1.37);
    crowdSrc.start(now, 0.61);
    sleighSrc.start(now, 0.23);

    this.ambienceNodes = {
      ctx,
      masterGain,
      windSrcL,
      windSrcR,
      windFilterL,
      windFilterR,
      windWhistleFilter,
      windWhistleGain,
      windPanL,
      windPanR,
      windGain,
      crowdSrc,
      crowdLowFilter,
      crowdHighFilter,
      crowdGain,
      sleighSrc,
      sleighFilter,
      sleighGain,
    };

    return this.ambienceNodes;
  }

  private disposeAmbienceBed(): void {
    const n = this.ambienceNodes;
    if (!n) return;
    this.ambienceNodes = null;
    try {
      n.windSrcL.stop();
      n.windSrcR.stop();
      n.crowdSrc.stop();
      n.sleighSrc.stop();
      n.masterGain.disconnect();
    } catch {
      // Ignore already-stopped nodes on closed contexts
    }
  }

  setExternalPauseLock(paused: boolean): void {
    this.externalPauseLock = paused;
    if (paused) {
      this.silenceAmbience();
    }
  }

  silenceAmbience(): void {
    const n = this.ambienceNodes;
    if (!n || n.ctx.state === 'closed') return;
    const now = Number.isFinite(n.ctx.currentTime)
      ? Math.max(0, n.ctx.currentTime)
      : 0;
    try {
      n.masterGain.gain.setTargetAtTime(0, now, AMBIENCE_SILENCE_TAU);
      n.windGain.gain.setTargetAtTime(0, now, AMBIENCE_SILENCE_TAU);
      n.crowdGain.gain.setTargetAtTime(0, now, AMBIENCE_SILENCE_TAU);
      n.sleighGain.gain.setTargetAtTime(0, now, AMBIENCE_SILENCE_TAU);
    } catch {
      // Ignore parameter errors during context teardown
    }
  }

  /**
   * Smoothly modulates all three Tier 1 dynamic stadium ambience layers every frame
   * using click-free `setTargetAtTime` ramps. Automatically fades to 0 when muted,
   * paused, or in quiet menu overlays.
   */
  updateAmbience(state: StadiumAmbienceState, dt = 1 / 60): void {
    this.ambiencePhase += clamp(dt, 0, 0.05);

    const activeAudio =
      this.host.isSfxActive() &&
      !this.host.isPausedOrHidden() &&
      !this.externalPauseLock &&
      !state.isPaused &&
      state.inLiveMatch;

    if (!activeAudio) {
      this.silenceAmbience();
      return;
    }

    const n = this.ensureAmbienceBed();
    if (!n) return;

    const now = Number.isFinite(n.ctx.currentTime)
      ? Math.max(0, n.ctx.currentTime)
      : 0;
    const t = this.ambiencePhase;

    // Smoothly bring ambience master bed up to 1.0 during active match play
    n.masterGain.gain.setTargetAtTime(1.0, now, AMBIENCE_TAU);

    // --- 1. Stereo Winter Wind Whistle (340 Hz to 1,250 Hz scaling with North Wind speed) ---
    if (state.windEnabled && state.windSpeedKmh > 0.5) {
      const windNorm = clamp((state.windSpeedKmh - 8) / 18, 0, 1);
      const gustWave = 0.5 + 0.5 * Math.sin(t * 1.45) * Math.cos(t * 0.62);
      const baseCutHz = clamp(
        340 + windNorm * 720 + gustWave * 190,
        340,
        1250,
      );
      const rightCutHz = clamp(baseCutHz * 1.08, 340, 1250);
      const whistleHz = clamp(baseCutHz * 1.04, 340, 1250);
      const windLevel = (0.042 + windNorm * 0.072) * (0.82 + gustWave * 0.24);

      n.windFilterL.frequency.setTargetAtTime(baseCutHz, now, 0.11);
      n.windFilterR.frequency.setTargetAtTime(rightCutHz, now, 0.11);
      n.windWhistleFilter.frequency.setTargetAtTime(whistleHz, now, 0.14);
      n.windWhistleGain.gain.setTargetAtTime(
        0.18 + windNorm * 0.22,
        now,
        0.12,
      );
      n.windGain.gain.setTargetAtTime(windLevel, now, 0.1);

      // Subtle directional stereo lean matching active windDirection (-1 left / +1 right)
      if ('pan' in n.windPanL && 'pan' in n.windPanR) {
        const panBias = state.windDirection * 0.14;
        (n.windPanL as StereoPannerNode).pan.setTargetAtTime(
          clamp(-0.68 + panBias, -0.9, -0.3),
          now,
          0.15,
        );
        (n.windPanR as StereoPannerNode).pan.setTargetAtTime(
          clamp(0.68 + panBias, 0.3, 0.9),
          now,
          0.15,
        );
      }
    } else {
      n.windGain.gain.setTargetAtTime(0, now, AMBIENCE_TAU);
    }

    // --- 2. Dynamic Stadium Crowd Murmur & Goalmouth Swell ---
    const morale01 = clamp(state.fanMorale01, 0, 1);
    const prox = state.ballInFlight ? clamp(state.ballGoalProximity01, 0, 1) : 0;
    const cheerBoost = clamp(state.goalCheerBoost01, 0, 1);
    const swell = Math.max(Math.pow(prox, 1.35), cheerBoost);
    const crowdBreath = 0.9 + 0.1 * Math.sin(t * 0.85) + 0.06 * Math.sin(t * 1.7);

    const crowdLevel =
      (0.044 + morale01 * 0.026 + swell * (0.115 + morale01 * 0.035)) *
      crowdBreath;
    const lowHz = 410 + swell * 340 + morale01 * 50;
    const highHz = 960 + swell * 840 + morale01 * 120;

    n.crowdLowFilter.frequency.setTargetAtTime(lowHz, now, 0.09);
    n.crowdHighFilter.frequency.setTargetAtTime(highHz, now, 0.09);
    n.crowdGain.gain.setTargetAtTime(clamp(crowdLevel, 0, 0.24), now, 0.085);

    // --- 3. Sparkling Sleigh-Bell Shimmer Bed (Fireball Fever OR 100% Team Synergy) ---
    const sleighActive = state.fireballActive || state.teamSynergyReady;
    if (sleighActive) {
      const pulseWave = 0.55 + 0.45 * Math.sin(t * 10.5);
      const shimmerHz = 6400 + 1100 * Math.sin(t * 5.2);
      n.sleighFilter.frequency.setTargetAtTime(shimmerHz, now, 0.07);
      n.sleighGain.gain.setTargetAtTime(0.032 + pulseWave * 0.028, now, 0.06);

      // Delicate rhythmic high-harmonic metallic sleigh-bell pulse every ~240ms
      const tMs = nowMs();
      if (tMs - this.lastSleighPulseMs >= 240) {
        this.lastSleighPulseMs = tMs;
        const sfxOut = this.host.getSfxGain();
        if (sfxOut) {
          const jitter = this.vary(0.015);
          const bellHz = state.fireballActive ? 5274.04 : 6271.93;
          this.playTone(n.ctx, sfxOut, now, {
            type: 'sine',
            freq: bellHz * jitter,
            dur: 0.075,
            gain: 0.026,
            attack: 0.002,
          });
          this.playTone(n.ctx, sfxOut, now + 0.004, {
            type: 'triangle',
            freq: bellHz * 1.26 * jitter,
            dur: 0.06,
            gain: 0.016,
            attack: 0.002,
          });
        }
      }
    } else {
      n.sleighGain.gain.setTargetAtTime(0, now, AMBIENCE_TAU);
    }
  }

  /**
   * Studio Quick Preview for `STADIUM ROAR` inside `STATE_MUSIC_BOX`:
   * Auditions the Tier 1 dynamic stadium crowd murmur swelling into a full
   * cheering goalmouth stadium roar + crisp winter air shimmer.
   */
  playStadiumRoarPreview(): void {
    this.host.unlock();
    const v = this.prepareVoice('foley_stadium_roar', 180);
    if (!v) return;
    const t0 = v.now;

    // Warm dual-bandpass crowd murmur swelling into triumphant stadium roar (L/R stereo!)
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 1.15,
      gain: 0.24,
      filterType: 'bandpass',
      freq: 440,
      freqMid: 840,
      freqTo: 520,
      q: 1.35,
      attack: 0.22,
      holdRatio: 0.34,
      pan: -0.35,
    });
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.02, {
      dur: 1.12,
      gain: 0.22,
      filterType: 'bandpass',
      freq: 1020,
      freqMid: 1860,
      freqTo: 1120,
      q: 1.6,
      attack: 0.24,
      holdRatio: 0.32,
      pan: 0.35,
    });
    // Airy crowd applause sparkle at crest of roar
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.14, {
      dur: 0.86,
      gain: 0.1,
      filterType: 'bandpass',
      freq: 2600,
      freqMid: 3400,
      freqTo: 1950,
      q: 1.3,
      attack: 0.18,
      holdRatio: 0.24,
    });
    // Subtle triumphant stadium horn swell underneath
    this.playTone(v.ctx, v.out, t0 + 0.12, {
      type: 'triangle',
      freq: 261.63,
      dur: 0.62,
      gain: 0.075,
      attack: 0.09,
    });
    this.playTone(v.ctx, v.out, t0 + 0.14, {
      type: 'sine',
      freq: 392.0,
      dur: 0.6,
      gain: 0.06,
      attack: 0.09,
    });
  }

  // ==========================================================================
  // TIER 2 — SURFACE & MATERIAL CONTACT FOLEY
  // ==========================================================================

  /**
   * Crisp Snowball Kick (`0.30` to `1.00` power scaling):
   * Layered low-end `90Hz` pitch-dropping boot thud (sine + triangle body)
   * paired with short band-passed white-noise snow crunch & crisp air snap.
   */
  playSnowballKick(
    power01: number,
    shotType: FoleyShotKind = 'CURVED',
  ): void {
    const v = this.prepareVoice('foley_snowball_kick', 90);
    if (!v) return;
    const p = clamp(power01, 0.3, 1.0);
    const j = this.vary(0.022);
    const t0 = v.now;

    // 1. Core low-end 90Hz pitch-dropping boot thud (sine body)
    const startHz = (shotType === 'KNUCKLEBALL' ? 96 : 90) * j;
    const endHz = (34 + (1 - p) * 10) * j;
    this.playTone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: startHz,
      freqTo: endHz,
      dur: 0.115 + p * 0.035,
      gain: 0.38 + p * 0.18,
      attack: 0.002,
    });

    // 2. Layered triangle boot-punch transient scaling with shot power
    this.playTone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: (178 + p * 68) * j,
      freqTo: 56 * j,
      dur: 0.044 + p * 0.016,
      gain: 0.18 + p * 0.12,
      attack: 0.001,
    });

    // 3. Short band-passed white-noise snow crunch scaling brightness with power
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.068 + p * 0.034,
      gain: 0.2 + p * 0.14,
      filterType: 'bandpass',
      freq: (820 + p * 740) * j,
      freqTo: 290 * j,
      q: 1.35,
      attack: 0.002,
      holdRatio: 0.12,
    });

    // 4. Subtle crisp air snap on medium-to-full strikes (extra snap on Knuckleball)
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.004, {
      dur: shotType === 'KNUCKLEBALL' ? 0.068 : 0.045,
      gain: (shotType === 'KNUCKLEBALL' ? 0.22 : 0.08) + p * 0.1,
      filterType: 'highpass',
      freq: (2400 + p * 1200) * j,
      freqTo: 1200 * j,
      q: 1.5,
      attack: 0.0015,
    });
  }

  /**
   * Ice Boost Tile Skim:
   * Crisp crystalline sliding hiss (high-bandpass noise + glassy harmonic shimmer),
   * rate-limited cleanly so skimming across tiles sounds silky and never buzzes.
   */
  playIceTileSkim(): void {
    const tMs = nowMs();
    if (tMs - this.lastIceSkimMs < 150) return;
    const v = this.prepareVoice('foley_ice_skim', 150);
    if (!v) return;
    this.lastIceSkimMs = tMs;

    const j = this.vary(0.02);
    const t0 = v.now;

    // High-bandpass crystalline sliding hiss
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.19,
      gain: 0.16,
      filterType: 'bandpass',
      freq: 4400 * j,
      freqMid: 6800 * j,
      freqTo: 3400 * j,
      q: 2.2,
      attack: 0.012,
      holdRatio: 0.2,
    });

    // Glassy crystalline harmonic shimmer
    const glassPartials = [2637.02, 3520.0, 4698.63];
    glassPartials.forEach((hz, idx) => {
      this.playTone(v.ctx, v.out, t0 + idx * 0.016, {
        type: 'sine',
        freq: hz * j,
        freqTo: hz * 1.06 * j,
        dur: 0.14 - idx * 0.02,
        gain: 0.055 - idx * 0.012,
        attack: 0.004,
      });
    });
  }

  /**
   * Snow Trench Scrape:
   * Soft powdery snow scrape (mid-low filtered noise burst + subtle frosty grit),
   * rate-limited cleanly so continuous trench gliding sounds silky and never buzzes.
   */
  playSnowTrenchScrape(): void {
    const tMs = nowMs();
    if (tMs - this.lastSnowScrapeMs < 140) return;
    const v = this.prepareVoice('foley_snow_scrape', 140);
    if (!v) return;
    this.lastSnowScrapeMs = tMs;

    const j = this.vary(0.03);
    const t0 = v.now;

    // Soft powdery mid-low snow carve swoosh
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.15,
      gain: 0.15,
      filterType: 'bandpass',
      freq: 520 * j,
      freqMid: 1120 * j,
      freqTo: 340 * j,
      q: 1.45,
      attack: 0.014,
      holdRatio: 0.22,
    });
    // Subtle powdery snow crystal texture
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.01, {
      dur: 0.1,
      gain: 0.065,
      filterType: 'highpass',
      freq: 2900 * j,
      freqTo: 1800 * j,
      q: 1.1,
      attack: 0.008,
    });
  }

  /**
   * Metal Goalpost & Crossbar Clang:
   * Resonant metallic harmonic ring combining 620Hz fundamental + 1180Hz bell
   * overtone + crisp metallic strike click with authentic decaying shimmer.
   */
  playMetalClang(intensity = 1.0): void {
    const v = this.prepareVoice('foley_metal_clang', 110);
    if (!v) return;
    const strength = clamp(intensity, 0.4, 1.25);
    const j = this.vary(0.014);
    const t0 = v.now;

    // 1. Crisp steel strike click transient
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.026,
      gain: 0.26 * strength,
      filterType: 'bandpass',
      freq: 2450 * j,
      freqTo: 960 * j,
      q: 2.6,
      attack: 0.001,
    });

    // 2. 620Hz FM metallic carrier fundamental modulated by inharmonic 930Hz bell partial
    const carrier = v.ctx.createOscillator();
    if (!this.tryAcquireVoice(0.58, carrier)) return;
    const mod = v.ctx.createOscillator();
    const modGain = v.ctx.createGain();
    const env = v.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(620 * j, t0);
    mod.type = 'sine';
    mod.frequency.setValueAtTime(930 * j, t0);
    modGain.gain.setValueAtTime(280 * strength, t0);
    modGain.gain.exponentialRampToValueAtTime(1.0, t0 + 0.15);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.28 * strength, t0 + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.56);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(v.out);
    carrier.start(t0);
    mod.start(t0);
    carrier.stop(t0 + 0.58);
    mod.stop(t0 + 0.58);

    // 3. 620Hz fundamental + 1180Hz bell overtone + decaying metallic shimmer partials
    const partials: Array<{
      freq: number;
      dur: number;
      gain: number;
      type: OscillatorType;
    }> = [
      {freq: 620 * j, dur: 0.52, gain: 0.17, type: 'triangle'},
      {freq: 625.5 * j, dur: 0.46, gain: 0.12, type: 'sine'},
      {freq: 1180 * j, dur: 0.46, gain: 0.19, type: 'sine'},
      {freq: 1186.4 * j, dur: 0.41, gain: 0.13, type: 'triangle'},
      {freq: 1796 * j, dur: 0.31, gain: 0.11, type: 'sine'},
      {freq: 2490 * j, dur: 0.21, gain: 0.06, type: 'sine'},
    ];
    for (const pt of partials) {
      this.playTone(v.ctx, v.out, t0, {
        type: pt.type,
        freq: pt.freq,
        dur: pt.dur,
        gain: pt.gain * strength,
        attack: 0.0015,
      });
    }
  }

  /**
   * Nylon Net Swish:
   * Crisp layered nylon net flutter (swept bandpass noise + soft tension snap)
   * timed right as the snowball ripples the spring-mass goal net.
   */
  playNetSwish(intensity = 1.0): void {
    const tMs = nowMs();
    if (tMs - this.lastNetSwishMs < 110) return;
    const v = this.prepareVoice('foley_net_swish', 110);
    if (!v) return;
    this.lastNetSwishMs = tMs;

    const strength = clamp(intensity, 0.5, 1.2);
    const j = this.vary(0.02);
    const t0 = v.now;

    // Soft nylon cord tension snap
    this.playTone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: 295 * j,
      freqTo: 118 * j,
      dur: 0.048,
      gain: 0.12 * strength,
      attack: 0.002,
    });

    // Primary swept nylon mesh swish
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.27,
      gain: 0.25 * strength,
      filterType: 'bandpass',
      freq: 1350 * j,
      freqMid: 3550 * j,
      freqTo: 860 * j,
      q: 1.65,
      attack: 0.015,
      holdRatio: 0.16,
    });

    // Secondary airy nylon flutter tail
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.05, {
      dur: 0.23,
      gain: 0.13 * strength,
      filterType: 'highpass',
      freq: 2550 * j,
      freqTo: 1180 * j,
      q: 1.1,
      attack: 0.022,
    });
  }

  /**
   * Candy Cane Bumper Boing:
   * Playful elastic spring-pitch bounce (oscillating FM pitch-bent sine +
   * glossy peppermint knock + bright peppermint sparkle ping).
   */
  playBumperBoing(): void {
    const v = this.prepareVoice('foley_bumper_boing', 110);
    if (!v) return;
    const j = this.vary(0.024);
    const t0 = v.now;

    // 1. Oscillating FM spring-pitch bounce (classic playful elastic boing!)
    const carrier = v.ctx.createOscillator();
    if (!this.tryAcquireVoice(0.28, carrier)) return;
    const vibrato = v.ctx.createOscillator();
    const vibGain = v.ctx.createGain();
    const env = v.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(195 * j, t0);
    carrier.frequency.exponentialRampToValueAtTime(545 * j, t0 + 0.085);
    carrier.frequency.exponentialRampToValueAtTime(340 * j, t0 + 0.24);

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(24, t0);
    vibGain.gain.setValueAtTime(52, t0);
    vibGain.gain.exponentialRampToValueAtTime(4, t0 + 0.24);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.32, t0 + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);

    vibrato.connect(vibGain);
    vibGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(v.out);
    carrier.start(t0);
    vibrato.start(t0);
    carrier.stop(t0 + 0.28);
    vibrato.stop(t0 + 0.28);

    // 2. Crisp glossy peppermint knock transient
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.036,
      gain: 0.17,
      filterType: 'bandpass',
      freq: 2450 * j,
      freqTo: 1120 * j,
      q: 2.2,
      attack: 0.001,
    });

    // 3. Peppermint sparkle ping triad (C6 -> G6 -> C7)
    const pings = [1046.5, 1567.98, 2093.0];
    pings.forEach((hz, idx) => {
      this.playTone(v.ctx, v.out, t0 + 0.012 + idx * 0.03, {
        type: idx === 1 ? 'triangle' : 'sine',
        freq: hz * j,
        dur: idx === 2 ? 0.22 : 0.12,
        gain: idx === 2 ? 0.12 : 0.135,
        attack: 0.002,
      });
    });
  }

  // ==========================================================================
  // TIER 3 — SIGNATURE ELEMENTAL, CUTSCENE & UI AUDIO
  // ==========================================================================

  /**
   * Warm Wooden Marimba UI Click:
   * Resonant woody marimba percussive tone (short fundamental sine +
   * 4th-harmonic wooden knock transient + subtle wooden mallet click).
   */
  playMarimbaClick(pitchStep?: number): void {
    const v = this.prepareVoice('foley_marimba_click', 90);
    if (!v) return;
    const t0 = v.now;

    let idx: number;
    if (typeof pitchStep === 'number' && Number.isFinite(pitchStep)) {
      const len = MARIMBA_SCALE_HZ.length;
      idx = ((Math.round(pitchStep) % len) + len) % len;
    } else {
      idx = this.marimbaCursor;
      this.marimbaCursor = (this.marimbaCursor + 1) % MARIMBA_SCALE_HZ.length;
    }

    const baseHz = MARIMBA_SCALE_HZ[idx] * this.vary(0.012);

    // 1. Warm woody marimba fundamental sine tone
    this.playTone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: baseHz,
      freqTo: baseHz * 0.992,
      dur: 0.095,
      gain: 0.22,
      attack: 0.002,
    });

    // 2. Classic rosewood 4th-harmonic (2-octave) marimba knock transient
    this.playTone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: baseHz * 4.0,
      dur: 0.028,
      gain: 0.095,
      attack: 0.001,
    });

    // 3. Subtle woody mallet strike click
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.016,
      gain: 0.07,
      filterType: 'bandpass',
      freq: 1850,
      q: 2.2,
      attack: 0.001,
    });
  }

  /**
   * Crystalline Bell Cascade (`FROST CHIME` & Frost Freeze reactions):
   * Shimmering descending/ascending crystalline bell arpeggio + frosty ice crackle.
   */
  playFrostFreezeCascade(): void {
    this.host.unlock();
    const v = this.prepareVoice('foley_frost_freeze', 110);
    if (!v) return;
    const j = this.vary(0.014);
    const t0 = v.now;

    // 1. Delicate icy crystal freeze crackle
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.11,
      gain: 0.16,
      filterType: 'highpass',
      freq: 4800 * j,
      freqTo: 2400 * j,
      q: 1.8,
      attack: 0.002,
    });

    // 2. Shimmering descending-then-ascending crystalline bell arpeggio
    //    (C7 -> A6 -> G6 -> A6 -> E7 -> A7)
    const cascade = [2093.0, 1760.0, 1567.98, 1760.0, 2637.02, 3520.0];
    cascade.forEach((hz, idx) => {
      const at = t0 + idx * 0.036;
      const isTail = idx === cascade.length - 1;
      this.playTone(v.ctx, v.out, at, {
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        freq: hz * j,
        dur: isTail ? 0.34 : 0.2,
        gain: isTail ? 0.15 : 0.135 - idx * 0.008,
        attack: 0.002,
      });
      // Delicate glassy overtone partial
      this.playTone(v.ctx, v.out, at + 0.003, {
        type: 'sine',
        freq: hz * 2.0 * j,
        dur: 0.12,
        gain: 0.038,
        attack: 0.0015,
      });
    });

    // 3. Cool sub-bell crystalline shimmer bloom
    this.playTone(v.ctx, v.out, t0 + 0.015, {
      type: 'sine',
      freq: 880 * j,
      freqTo: 1318.51 * j,
      dur: 0.24,
      gain: 0.11,
      attack: 0.006,
    });
  }

  /**
   * Warm Flame Whoosh (Solar Melt high-power strikes & Snowman puddle melts):
   * Rich swept low-to-mid filtered flame roar + warm sizzle.
   */
  playSolarMeltWhoosh(subtleLaunch = false): void {
    const v = this.prepareVoice(
      subtleLaunch ? 'foley_solar_launch' : 'foley_solar_melt',
      100,
    );
    if (!v) return;
    const j = this.vary(0.02);
    const t0 = v.now;
    const scale = subtleLaunch ? 0.65 : 1.0;

    // 1. Warm solar ignition punch sweep
    this.playTone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: 175 * j,
      freqTo: 58 * j,
      dur: 0.16,
      gain: 0.26 * scale,
      attack: 0.003,
    });

    // 2. Rich swept low-to-mid filtered flame roar
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: subtleLaunch ? 0.24 : 0.34,
      gain: 0.28 * scale,
      filterType: 'bandpass',
      freq: 210 * j,
      freqMid: 820 * j,
      freqTo: 220 * j,
      q: 1.9,
      attack: 0.018,
      holdRatio: 0.2,
    });

    // 3. Warm solar sizzle-steam tail
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.012, {
      dur: subtleLaunch ? 0.2 : 0.36,
      gain: 0.24 * scale,
      filterType: 'bandpass',
      freq: 2950 * j,
      freqMid: 5200 * j,
      freqTo: 1850 * j,
      q: 1.5,
      attack: 0.014,
      holdRatio: 0.24,
    });

    if (!subtleLaunch) {
      // Crisp warm solar amber chime accent on melt impact
      this.playTone(v.ctx, v.out, t0 + 0.018, {
        type: 'sine',
        freq: 783.99 * j,
        dur: 0.14,
        gain: 0.12,
        attack: 0.003,
      });
      this.playTone(v.ctx, v.out, t0 + 0.056, {
        type: 'triangle',
        freq: 1174.66 * j,
        dur: 0.18,
        gain: 0.105,
        attack: 0.003,
      });
    }
  }

  /**
   * Dual Vapor Hiss (`STEAM NOVA 3X!` Ice-Tile vaporization):
   * Layered high-pressure stereo steam hiss + resonant warm chord bloom.
   */
  playSteamNovaVapor(): void {
    const v = this.prepareVoice('foley_steam_nova', 140);
    if (!v) return;
    const j = this.vary(0.015);
    const t0 = v.now;

    // 1. Deep nova ignition thump
    this.playTone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: 142 * j,
      freqTo: 40 * j,
      dur: 0.22,
      gain: 0.36,
      attack: 0.002,
    });

    // 2. Dual high-pressure stereo vapor hiss jets (Left & Right panned!)
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.005, {
      dur: 0.54,
      gain: 0.28,
      filterType: 'bandpass',
      freq: 980 * j,
      freqMid: 4600 * j,
      freqTo: 1380 * j,
      q: 1.35,
      attack: 0.016,
      holdRatio: 0.28,
      pan: -0.55,
    });
    this.playFilteredNoise(v.ctx, v.out, t0 + 0.018, {
      dur: 0.52,
      gain: 0.26,
      filterType: 'bandpass',
      freq: 820 * j,
      freqMid: 3900 * j,
      freqTo: 1220 * j,
      q: 1.45,
      attack: 0.018,
      holdRatio: 0.26,
      pan: 0.55,
    });

    // 3. Resonant warm golden major-9th chord bloom (C6 -> E6 -> G6 -> B6 -> D7)
    const bloom = [1046.5, 1318.51, 1567.98, 1975.53, 2349.32];
    bloom.forEach((hz, idx) => {
      const at = t0 + 0.025 + idx * 0.038;
      const isLast = idx === bloom.length - 1;
      this.playTone(v.ctx, v.out, at, {
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        freq: hz * j,
        dur: isLast ? 0.5 : 0.28,
        gain: isLast ? 0.19 : 0.15,
        attack: 0.01,
      });
    });
  }

  /**
   * Portal Shimmer (Aurora Warp Portal teleports):
   * Ethereal dual-detuned frequency-swept harmonic shimmer + northern-lights cascade.
   */
  playAuroraPortalShimmer(): void {
    const v = this.prepareVoice('foley_aurora_portal', 140);
    if (!v) return;
    const j = this.vary(0.018);
    const t0 = v.now;

    // 1. Swirling aurora bandpass intake-to-exit sweep
    this.playFilteredNoise(v.ctx, v.out, t0, {
      dur: 0.36,
      gain: 0.22,
      filterType: 'bandpass',
      freq: 380 * j,
      freqMid: 2650 * j,
      freqTo: 1180 * j,
      q: 3.0,
      attack: 0.02,
      holdRatio: 0.18,
    });

    // 2. Dual-detuned ethereal frequency-swept harmonic shimmer pair
    const panL = this.createPanner(v.ctx, -0.45, t0);
    const panR = this.createPanner(v.ctx, 0.45, t0);
    panL.connect(v.out);
    panR.connect(v.out);

    this.playTone(v.ctx, panL, t0, {
      type: 'sine',
      freq: 293.66 * j,
      freqTo: 880.0 * j,
      dur: 0.26,
      gain: 0.22,
      attack: 0.008,
      detune: -11,
    });
    this.playTone(v.ctx, panR, t0 + 0.008, {
      type: 'triangle',
      freq: 440.0 * j,
      freqTo: 1318.51 * j,
      dur: 0.28,
      gain: 0.16,
      attack: 0.01,
      detune: 11,
    });

    // 3. Ethereal northern-lights crystal shimmer cascade (D6 -> F#6 -> A6 -> D7 -> F#7)
    const notes = [1174.66, 1479.98, 1760.0, 2349.32, 2959.96];
    notes.forEach((hz, idx) => {
      const at = t0 + 0.024 + idx * 0.03;
      this.playTone(v.ctx, idx % 2 === 0 ? panL : panR, at, {
        type: 'sine',
        freq: hz * j,
        dur: 0.25 - idx * 0.02,
        gain: 0.12 - idx * 0.012,
        attack: 0.003,
      });
    });
  }

  /**
   * Ascending Brass Fanfare (Season Clear, Holiday Cup Victory & Trophy Unlocks):
   * Triumphant polyphonic ascending brass chord fanfare with resonant brass
   * filter swell and sparkling celebration bell overtones.
   */
  playVictoryBrassFanfare(): void {
    const v = this.prepareVoice('foley_victory_brass', 200);
    if (!v) return;
    const t0 = v.now;

    const playBrassVoice = (
      at: number,
      freq: number,
      dur: number,
      gain: number,
    ) => {
      const lp = v.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.setValueAtTime(1.25, at);
      lp.frequency.setValueAtTime(Math.max(420, freq * 1.6), at);
      lp.frequency.linearRampToValueAtTime(
        Math.min(5600, freq * 5.6),
        at + Math.min(0.075, dur * 0.3),
      );
      lp.frequency.exponentialRampToValueAtTime(
        Math.max(720, freq * 2.4),
        at + dur,
      );
      lp.connect(v.out);

      this.playTone(v.ctx, lp, at, {
        type: 'sawtooth',
        freq,
        dur,
        gain: gain * 0.48,
        attack: 0.014,
        detune: -6,
      });
      this.playTone(v.ctx, lp, at, {
        type: 'sawtooth',
        freq,
        dur,
        gain: gain * 0.44,
        attack: 0.014,
        detune: 6,
      });
      this.playTone(v.ctx, lp, at, {
        type: 'triangle',
        freq: freq * 0.5,
        dur,
        gain: gain * 0.3,
        attack: 0.016,
      });
      // Sparkling brass bell shimmer harmonic
      this.playTone(v.ctx, v.out, at, {
        type: 'sine',
        freq: freq * 2.0,
        dur: dur * 0.68,
        gain: gain * 0.16,
        attack: 0.004,
      });
    };

    // Ascending triumphant melody: C5 -> E5 -> G5 -> B5 -> C6!
    const phrase: Array<{hz: number; at: number; dur: number; gain: number}> = [
      {hz: 523.25, at: 0.0, dur: 0.16, gain: 0.17},
      {hz: 659.25, at: 0.11, dur: 0.16, gain: 0.18},
      {hz: 783.99, at: 0.22, dur: 0.18, gain: 0.19},
      {hz: 987.77, at: 0.34, dur: 0.16, gain: 0.2},
      {hz: 1046.5, at: 0.48, dur: 0.86, gain: 0.24},
    ];
    for (const n of phrase) {
      playBrassVoice(t0 + n.at, n.hz, n.dur, n.gain);
    }

    // Lush polyphonic triumphant brass chord sustaining at the peak (C4 + G4 + C5 + E5 + G5)
    const peakAt = t0 + 0.48;
    const chord = [261.63, 392.0, 523.25, 659.25, 783.99];
    for (const hz of chord) {
      playBrassVoice(peakAt, hz, 0.84, 0.095);
    }
  }
}
