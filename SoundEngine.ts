// ============================================================================
// PHASE 4A + 4B + SESSION 7A: 100% PROCEDURAL WEB AUDIO API SFX &
// 10-TRACK POLYPHONIC STADIUM & HOLIDAY SOUNDTRACK ENGINE
// Stickman Snowball Strikers: 2027 Holiday Cup
// Zero external .mp3/.wav dependencies — every sound effect and all 10
// polyphonic stadium & holiday songs are synthesized via Web Audio API nodes.
// ============================================================================
import {sanitizeStoryText} from './RealmOneStoryData';
import {
  SoundDesignEngine,
  StadiumAmbienceState,
} from './src/game/SoundDesignEngine';
import {
  BassSynthStyle,
  DrumGrooveStyle,
  formatTrackBadge,
  getSoundtrackById,
  getSoundtrackByIndex,
  getTrackIndexById,
  isValidTrackSelectionId,
  LeadSynthVoice,
  resolveAutoTrackId,
  SOUNDTRACK_PATTERN_STEPS,
  SOUNDTRACK_SELECTION_ORDER,
  SOUNDTRACK_TRACKS,
  SoundtrackId,
  SoundtrackTrackSpec,
  TrackSelectionId,
} from './SoundtrackCatalog';

export type {StadiumAmbienceState};
export type AudioShotType = 'CURVED' | 'KNUCKLEBALL' | 'BICYCLE_KICK';

export type HazardImpactKind =
  | 'KEEPER'
  | 'SNOWMAN'
  | 'WALL'
  | 'DRONE'
  | 'GIANT_SNOWBALL';

export type CornerTargetAudioKind = 'ORNAMENT' | 'GOLDEN_BELL';

export type CinemaVoiceType = 'coach' | 'hero' | 'rival' | 'narrator';

export type MusicScreenState =
  | 'TITLE'
  | 'LOCKER_ROOM'
  | 'MUSIC_BOX'
  | 'MOVIE_THEATER'
  | 'STORY_CUTSCENE'
  | 'PLAYING'
  | 'KICKOFF_TRANSITION'
  | 'STAGE_ADVANCE'
  | 'PAUSED'
  | 'GAMEOVER'
  | 'CUP_WON';

export type MusicGameMode =
  | 'TITLE'
  | 'LOCKER_ROOM'
  | 'HOLIDAY_CUP'
  | 'ENDLESS'
  | 'STORY_PROLOGUE'
  | 'CAREER';

export interface MusicState {
  screen: MusicScreenState;
  isFireball: boolean;
  stageIndex: number; // 1..5 (Stage 4 = Semifinal, Stage 5 = 2027 Final)
  isPaused: boolean;
  mode?: MusicGameMode;
  careerSeason?: number; // 1..20
  careerEpisode?: number; // 1..20
  storyChapter?: number; // 1..5
  storyInFinale?: boolean;
  endlessStreak?: number;
  endlessKeeperLevel?: number;
  theaterTrackOverride?: SoundtrackId | null;
}

export interface ActiveTrackInfo {
  selectionId: TrackSelectionId;
  isAuto: boolean;
  track: SoundtrackTrackSpec;
  trackNumber: number; // 1..10
  totalTracks: number; // 10
  bpm: number;
  formattedBadge: string; // e.g. "TRACK 01 OF 10: SNOWFIELD KICKOFF"
  selectionBadge: string; // "AUTO SOUNDTRACK" or "TRACK 01 OF 10"
  description: string;
  moodLabel: string;
  keyLabel: string;
}

export interface BeatPhaseInfo {
  beatPhase: number; // 0..1 continuous quarter-note beat phase (Session 7B dance sync)
  barPhase: number; // 0..1 continuous 4-beat bar phase
  beatIndex: number; // 0..3
  stepIndex: number; // 0..127
  bpm: number;
  isPlaying: boolean;
  trackId: SoundtrackId;
}

export type TrackChangeReason = 'manual' | 'auto';

export interface AudioMixSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  selectedTrackIndex: number; // 0..9
  selectedTrackId: TrackSelectionId;
  hostMuted: boolean;
}

// === PHASE 4B + SESSION 7A/7B HOOKS: PROCEDURAL BGM SEQUENCER ===
// Clean interface & bus exposure preserved for external/future BGM listeners.
export interface ProceduralBgmHooks {
  onStart?: (ctx: AudioContext, bgmBus: GainNode, intensity: number) => void;
  onStop?: () => void;
  onIntensityChange?: (intensity: number) => void;
}

// --- Hotfix 16C Warm Holiday Orchestral Sequencer Timing & Bus Constants ---
const SCHEDULER_INTERVAL_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.1;
const PAUSE_FILTER_HZ = 600;
const ACTIVE_FILTER_HZ = 18000;
const GAMEOVER_FILTER_HZ = 4600;
const CUP_WON_FILTER_HZ = 15500;
const PAUSE_GAIN_SCALE = 0.35; // -65% volume when paused
const BUS_RAMP_SECONDS = 0.18;
const MUSIC_BUS_HEADROOM = 0.42; // Warm acoustic headroom into master compressor
const SFX_BUS_HEADROOM = 0.72; // Scales 0..1 sfxVolume cleanly into compressor
const GAIN_SMOOTH_TAU = 0.022; // Click/pop-free setTargetAtTime constant

// Stereo Lush Delay & Warmth Filter Bus Constants (Hotfix 16C)
const DELAY_LEFT_SEC = 0.24; // 240ms left channel echo
const DELAY_RIGHT_SEC = 0.252; // 252ms right channel stereo spread
const DELAY_FEEDBACK = 0.22; // Gentle lush 0.22 feedback
const DELAY_WARMTH_LPF_HZ = 1600; // 1600Hz low-pass warmth filter inside echo return
const DELAY_WET_SEND_GAIN = 0.24; // Smooth musical wet send level

function midiToHz(midi: number, semitoneShift = 0): number {
  return 440 * Math.pow(2, (midi + semitoneShift - 69) / 12);
}

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const AUDIO_PREF_STORAGE_KEY = 'stickman_snowball_strikers_audio_v1';
const UNLOCK_EVENTS = [
  'pointerdown',
  'keydown',
  'touchstart',
  'click',
] as const;

const MUTE_RAMP_SECONDS = 0.018; // 18ms anti-click gain ramp
const GLOBAL_MIN_SFX_COOLDOWN_MS = 90; // Hotfix 16A: Minimum 90ms per-SFX-type debounce
const MAX_CONCURRENT_SFX_VOICES = 12; // Hotfix 16A: Strict <= 12 concurrent SFX Web Audio voice cap

function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function isDocumentHidden(): boolean {
  return typeof document !== 'undefined' && document.hidden;
}

function isResumableState(state: AudioContextState): boolean {
  return state !== 'running' && state !== 'closed';
}

function isInterruptedState(state: AudioContextState): boolean {
  return (state as string) === 'interrupted';
}

function kickstartSilentBuffer(ctx: AudioContext): void {
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore iOS Safari kickstart errors
  }
}

export class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sfxGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private musicDryGain: GainNode | null = null;
  private musicMelodicInput: GainNode | null = null;
  private musicDelayBus: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private whiteNoiseBuffer: AudioBuffer | null = null;

  // Session 7B: Independent Music & SFX bus controls (0..1) + host mute override
  private musicEnabled = true;
  private sfxEnabled = true;
  private musicVolume = 0.8;
  private sfxVolume = 1.0;
  private hostMuted = false; // YTPlayablesBridge.isAudioEnabled() override
  private platformMuted = false; // playground-mute event override
  private hostPaused = false;
  private hasUserGesture = false;
  private suspendedByLifecycle = false;
  private muteSuspendTimer: ReturnType<typeof setTimeout> | null = null;
  private unlockCleanup: (() => void) | null = null;
  private muteListeners = new Set<(muted: boolean) => void>();
  private mixListeners = new Set<(mix: AudioMixSettings) => void>();

  // Hotfix 16A: Global Web Audio SFX debounce & simultaneous SFX voice cap
  private lastPlayedMap = new Map<string, number>();
  private activeSfxVoices = 0;

  // Rate-limiting state for continuous/repeated tactile SFX
  private lastSplineTickMs = 0;
  private lastNetSwishMs = 0;
  private lastDialogueBlipMs = 0;
  private lastSfxPreviewMs = 0;
  private bgmIntensity = 0.5;
  private bgmRunning = false;

  // Phase 4B + Session 7A/7B: 10-Track Polyphonic Soundtrack Sequencer State
  private selectedTrackId: TrackSelectionId = 'auto';
  private activeTrackId: SoundtrackId = 'snowfield_kickoff';
  private musicState: MusicState = {
    screen: 'TITLE',
    isFireball: false,
    stageIndex: 1,
    isPaused: false,
    mode: 'TITLE',
  };
  private lastActiveNonPausedScreen: MusicScreenState = 'TITLE';
  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;
  private nextStepTime = 0;
  private lastScheduledStepIndex = 0;
  private lastScheduledStepAudioTime = 0;
  private lastScheduledStepSec = 60 / 116 / 4;
  private trackChangeListeners = new Set<
    (info: ActiveTrackInfo, reason: TrackChangeReason) => void
  >();

  // === PHASE 4B HOOKS: PROCEDURAL BGM SEQUENCER ===
  bgmHooks: ProceduralBgmHooks = {};

  // === SESSION 15B: 3-TIER PROCEDURAL WEB AUDIO SOUND DESIGN DEPARTMENT ===
  readonly soundDesign: SoundDesignEngine;

  constructor() {
    const legacyMuted = this.loadMutedPreference();
    if (legacyMuted) {
      this.musicEnabled = false;
      this.sfxEnabled = false;
    }
    this.soundDesign = new SoundDesignEngine({
      getAudioContext: () =>
        this.hasUserGesture ? this.ensureContext() : this.ctx,
      getSfxGain: () => this.sfxGain,
      isSfxActive: () => this.effectiveSfxActive,
      isAudioReadyForVoice: () => {
        if (!this.effectiveSfxActive || this.hostPaused || isDocumentHidden()) {
          return false;
        }
        const ctx = this.ensureContext();
        if (!ctx || !this.sfxGain || ctx.state === 'closed') return false;
        if (isResumableState(ctx.state)) {
          if (!this.hasUserGesture) {
            this.attachFirstGestureUnlock();
            return false;
          }
          this.attachFirstGestureUnlock();
          void ctx.resume().catch(() => {
            // Ignore autoplay policy rejection
          });
        }
        return true;
      },
      isPausedOrHidden: () =>
        this.hostPaused || isDocumentHidden() || this.musicState.isPaused,
      unlock: () => this.unlock(),
      canPlaySfx: (sfxKey, minCooldownMs) =>
        this.canPlaySfx(sfxKey, minCooldownMs),
      tryAcquireSfxVoice: (durationSec, node) =>
        this.tryAcquireSfxVoice(durationSec, node),
    });
    this.attachLifecycleListeners();
    this.attachFirstGestureUnlock();
  }

  // ==========================================================================
  // SAFE AUDIO LIFECYCLE, PERSISTENCE & MASTER BUS
  // ==========================================================================

  private loadMutedPreference(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      const raw = window.localStorage.getItem(AUDIO_PREF_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as {muted?: boolean};
      return parsed.muted === true;
    } catch {
      return false;
    }
  }

  private saveMutedPreference(muted: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        AUDIO_PREF_STORAGE_KEY,
        JSON.stringify({muted}),
      );
    } catch {
      // Ignore storage errors in sandboxed frames
    }
  }

  private get effectiveMuted(): boolean {
    return (
      this.hostMuted ||
      this.platformMuted ||
      (!this.musicEnabled && !this.sfxEnabled)
    );
  }

  private get effectiveMusicActive(): boolean {
    return (
      this.musicEnabled &&
      this.musicVolume > 0.001 &&
      !this.hostMuted &&
      !this.platformMuted
    );
  }

  private get effectiveSfxActive(): boolean {
    return (
      this.sfxEnabled &&
      this.sfxVolume > 0.001 &&
      !this.hostMuted &&
      !this.platformMuted
    );
  }

  private clearMuteSuspendTimer(): void {
    if (this.muteSuspendTimer !== null) {
      clearTimeout(this.muteSuspendTimer);
      this.muteSuspendTimer = null;
    }
  }

  private attachLifecycleListeners(): void {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        this.handleVisibilityChange();
      });
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', () => {
        this.suspendForBackground();
      });
      window.addEventListener('pageshow', () => {
        this.resumeFromForeground();
      });
      window.addEventListener('focus', () => {
        if (!isDocumentHidden()) {
          this.resumeFromForeground();
        }
      });
      window.addEventListener('playground-mute', (e: Event) => {
        const custom = e as CustomEvent<{muted?: boolean}>;
        if (typeof custom.detail?.muted === 'boolean') {
          this.platformMuted = custom.detail.muted;
          this.syncMasterGainAndContext();
          this.notifyMuteListeners();
          this.notifyMixListeners();
        }
      });
    }
  }

  private attachFirstGestureUnlock(): void {
    if (typeof window === 'undefined' || this.unlockCleanup) return;

    const cleanup = () => {
      for (const ev of UNLOCK_EVENTS) {
        window.removeEventListener(ev, onFirstGesture, true);
      }
      if (this.unlockCleanup === cleanup) {
        this.unlockCleanup = null;
      }
    };

    const onFirstGesture = () => {
      this.hasUserGesture = true;
      // Lazily instantiate and unlock the single shared AudioContext on first gesture
      const ctx = this.ensureContext();
      if (!ctx) {
        cleanup();
        return;
      }
      if (this.effectiveMuted || this.hostPaused || isDocumentHidden()) {
        // Context created safely; keep unlock listener until an unmuted visible gesture runs
        return;
      }
      kickstartSilentBuffer(ctx);
      if (ctx.state === 'running') {
        cleanup();
        this.applyMusicBusDynamics(true);
        this.syncMusicScheduler();
        return;
      }
      void ctx
        .resume()
        .then(() => {
          if (this.ctx === ctx && ctx.state === 'running') {
            if (this.effectiveMuted || this.hostPaused || isDocumentHidden()) {
              this.suspendSafe(ctx);
            } else {
              cleanup();
              this.applyMusicBusDynamics(true);
              this.syncMusicScheduler();
            }
          }
        })
        .catch(() => {
          // Silently guard against autoplay policy rejections
        });
    };

    this.unlockCleanup = cleanup;
    for (const ev of UNLOCK_EVENTS) {
      window.addEventListener(ev, onFirstGesture, {passive: true, capture: true});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx && this.ctx.state !== 'closed') {
      return this.ctx;
    }
    if (typeof window === 'undefined') return null;

    const AudioCtxCtor =
      window.AudioContext ||
      (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtxCtor) return null;

    try {
      const ctx = new AudioCtxCtor();

      // Master signal chain: Voices -> sfxBus / bgmBus -> MasterGain -> DynamicsCompressorNode -> destination
      const compressor = ctx.createDynamicsCompressor();
      const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      compressor.threshold.setValueAtTime(-14, now);
      compressor.knee.setValueAtTime(18, now);
      compressor.ratio.setValueAtTime(6, now);
      compressor.attack.setValueAtTime(0.004, now);
      compressor.release.setValueAtTime(0.16, now);

      const masterGain = ctx.createGain();
      const initialMaster = this.hostMuted || this.platformMuted ? 0 : 1.0;
      masterGain.gain.setValueAtTime(initialMaster, now);

      // Session 7B Dedicated SFX Bus:
      // SFX Voices -> sfxGain -> masterGain -> DynamicsCompressorNode -> destination
      const sfxGain = ctx.createGain();
      sfxGain.gain.setValueAtTime(this.getTargetSfxGain(), now);

      // Hotfix 16C Dedicated Warm Orchestral Music Bus w/ Stereo Lush Delay & Soft-Shaping Headroom:
      // Melodic Voices -> musicMelodicInput -> (musicDryGain + 240/252ms Stereo Warm Delay -> musicDelayBus)
      // Bass & Percussion -> musicDryGain
      // musicDryGain + musicDelayBus -> musicPreMix -> musicSoftShaper -> musicFilter -> musicDuckGain -> musicGain -> masterGain
      const musicPreMix = ctx.createGain();
      musicPreMix.gain.setValueAtTime(0.86, now);

      const musicSoftShaper = ctx.createWaveShaper();
      musicSoftShaper.curve = this.buildWarmSoftClipCurve();
      musicSoftShaper.oversample = '2x';

      const musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.Q.setValueAtTime(0.85, now);
      musicFilter.frequency.setValueAtTime(
        this.getTargetFilterHz(),
        now,
      );

      const musicDuckGain = ctx.createGain();
      musicDuckGain.gain.setValueAtTime(1.0, now);

      const musicGain = ctx.createGain();
      musicGain.gain.setValueAtTime(this.getTargetMusicGain(), now);

      const musicDryGain = ctx.createGain();
      musicDryGain.gain.setValueAtTime(0.9, now);

      const musicDelayBus = ctx.createGain();
      musicDelayBus.gain.setValueAtTime(0.92, now);

      const musicMelodicInput = ctx.createGain();
      musicMelodicInput.gain.setValueAtTime(1.0, now);

      const musicDelaySend = ctx.createGain();
      musicDelaySend.gain.setValueAtTime(DELAY_WET_SEND_GAIN, now);

      // Stereo 240ms / 252ms delay pair with 0.22 feedback & 1600Hz low-pass warmth return
      const delayLeft = ctx.createDelay(1.0);
      delayLeft.delayTime.setValueAtTime(DELAY_LEFT_SEC, now);
      const delayRight = ctx.createDelay(1.0);
      delayRight.delayTime.setValueAtTime(DELAY_RIGHT_SEC, now);

      const delayWarmFilterL = ctx.createBiquadFilter();
      delayWarmFilterL.type = 'lowpass';
      delayWarmFilterL.frequency.setValueAtTime(DELAY_WARMTH_LPF_HZ, now);
      delayWarmFilterL.Q.setValueAtTime(0.65, now);

      const delayWarmFilterR = ctx.createBiquadFilter();
      delayWarmFilterR.type = 'lowpass';
      delayWarmFilterR.frequency.setValueAtTime(DELAY_WARMTH_LPF_HZ, now);
      delayWarmFilterR.Q.setValueAtTime(0.65, now);

      const delayFeedbackL = ctx.createGain();
      delayFeedbackL.gain.setValueAtTime(DELAY_FEEDBACK, now);
      const delayFeedbackR = ctx.createGain();
      delayFeedbackR.gain.setValueAtTime(DELAY_FEEDBACK, now);

      musicMelodicInput.connect(musicDryGain);
      musicMelodicInput.connect(musicDelaySend);

      musicDelaySend.connect(delayLeft);
      musicDelaySend.connect(delayRight);
      delayLeft.connect(delayWarmFilterL);
      delayRight.connect(delayWarmFilterR);

      // Gentle stereo ping-pong feedback kept strictly at 0.22
      delayWarmFilterL.connect(delayFeedbackL);
      delayFeedbackL.connect(delayRight);
      delayWarmFilterR.connect(delayFeedbackR);
      delayFeedbackR.connect(delayLeft);

      if (typeof ctx.createStereoPanner === 'function') {
        const panL = ctx.createStereoPanner();
        panL.pan.setValueAtTime(-0.55, now);
        const panR = ctx.createStereoPanner();
        panR.pan.setValueAtTime(0.55, now);
        delayWarmFilterL.connect(panL);
        panL.connect(musicDelayBus);
        delayWarmFilterR.connect(panR);
        panR.connect(musicDelayBus);
      } else {
        delayWarmFilterL.connect(musicDelayBus);
        delayWarmFilterR.connect(musicDelayBus);
      }

      musicDryGain.connect(musicPreMix);
      musicDelayBus.connect(musicPreMix);
      musicPreMix.connect(musicSoftShaper);
      musicSoftShaper.connect(musicFilter);
      musicFilter.connect(musicDuckGain);
      musicDuckGain.connect(musicGain);
      musicGain.connect(masterGain);

      sfxGain.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.compressor = compressor;
      this.sfxGain = sfxGain;
      this.sfxBus = sfxGain;
      this.musicDryGain = musicDryGain;
      this.musicMelodicInput = musicMelodicInput;
      this.musicDelayBus = musicDelayBus;
      this.musicFilter = musicFilter;
      this.musicDuckGain = musicDuckGain;
      this.musicGain = musicGain;
      this.bgmBus = musicGain;
      this.whiteNoiseBuffer = this.buildWhiteNoiseBuffer(ctx, 2.0);

      if (this.effectiveMuted || isDocumentHidden()) {
        if (ctx.state === 'running') {
          this.suspendSafe(ctx);
        }
      } else if (isResumableState(ctx.state)) {
        this.attachFirstGestureUnlock();
      }

      return ctx;
    } catch {
      return null;
    }
  }

  private buildWarmSoftClipCurve() {
    const samples = 512;
    const curve = new Float32Array(new ArrayBuffer(samples * 4));
    const drive = 1.18;
    const norm = Math.tanh(drive);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / (samples - 1) - 1;
      curve[i] = Math.tanh(x * drive) / norm;
    }
    return curve;
  }

  private buildWhiteNoiseBuffer(
    ctx: AudioContext,
    durationSec: number,
  ): AudioBuffer {
    const sampleRate = ctx.sampleRate || 44100;
    const frameCount = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private suspendSafe(ctx: AudioContext): void {
    if (ctx.state === 'closed' || ctx.state === 'suspended') return;
    void ctx.suspend().catch(() => {
      // Ignore suspend failures on unsupported/closing contexts
    });
  }

  private suspendForBackground(): void {
    this.soundDesign.silenceAmbience();
    this.stopMusicScheduler();
    const ctx = this.ctx;
    if (!ctx || ctx.state === 'closed') return;
    if (ctx.state === 'running' || (!this.effectiveMuted && isInterruptedState(ctx.state))) {
      this.suspendedByLifecycle = true;
      this.suspendSafe(ctx);
    }
  }

  private resumeFromForeground(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state === 'closed') return;
    if (this.effectiveMuted || this.hostPaused || isDocumentHidden()) return;

    const shouldResume =
      this.suspendedByLifecycle ||
      isInterruptedState(ctx.state) ||
      ctx.state === 'suspended';
    this.suspendedByLifecycle = false;

    if (shouldResume && isResumableState(ctx.state)) {
      this.attachFirstGestureUnlock();
      void ctx
        .resume()
        .then(() => {
          if (this.ctx !== ctx || ctx.state === 'closed') return;
          if (this.effectiveMuted || this.hostPaused || isDocumentHidden()) {
            this.suspendSafe(ctx);
          } else {
            this.rampMasterGain(1.0);
            this.applySfxBusGain(true);
            this.applyMusicBusDynamics(true);
            this.syncMusicScheduler();
          }
        })
        .catch(() => {
          // Will resume cleanly on next user gesture
        });
    } else if (ctx.state === 'running') {
      this.syncMusicScheduler();
    }
  }

  private handleVisibilityChange(): void {
    if (isDocumentHidden()) {
      this.suspendForBackground();
    } else {
      this.resumeFromForeground();
    }
  }

  private rampMasterGain(targetGain: number): void {
    const ctx = this.ctx;
    const gain = this.masterGain;
    if (!ctx || !gain || ctx.state === 'closed') return;
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    const safeTarget = clampNum(targetGain, 0, 1);
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(safeTarget, now + MUTE_RAMP_SECONDS);
    } catch {
      gain.gain.setValueAtTime(safeTarget, now);
    }
  }

  private syncMasterGainAndContext(): void {
    this.clearMuteSuspendTimer();
    const ctx = this.ctx;
    if (!ctx || ctx.state === 'closed') return;

    if (this.effectiveMuted) {
      this.soundDesign.silenceAmbience();
      this.stopMusicScheduler();
      this.suspendedByLifecycle = false;
      this.rampMasterGain(0);
      // Suspend cleanly right after the tiny anti-click ramp completes
      this.muteSuspendTimer = setTimeout(() => {
        this.muteSuspendTimer = null;
        if (this.ctx === ctx && this.effectiveMuted && ctx.state === 'running') {
          this.suspendSafe(ctx);
        }
      }, Math.ceil(MUTE_RAMP_SECONDS * 1000) + 12);
      return;
    }

    if (this.hostPaused || isDocumentHidden()) {
      this.suspendedByLifecycle = true;
      if (ctx.state === 'running') {
        this.suspendSafe(ctx);
      }
      return;
    }

    if (isResumableState(ctx.state)) {
      this.attachFirstGestureUnlock();
      void ctx
        .resume()
        .then(() => {
          if (
            this.ctx === ctx &&
            !this.effectiveMuted &&
            !this.hostPaused &&
            !isDocumentHidden()
          ) {
            this.rampMasterGain(1.0);
            this.applySfxBusGain(false);
            this.applyMusicBusDynamics(false);
            this.syncMusicScheduler();
          }
        })
        .catch(() => {
          // Autoplay blocked until gesture
        });
    } else {
      this.rampMasterGain(1.0);
      this.applySfxBusGain(false);
      this.applyMusicBusDynamics(false);
      this.syncMusicScheduler();
    }
  }

  private notifyMuteListeners(): void {
    const muted = this.effectiveMuted;
    this.muteListeners.forEach((fn) => fn(muted));
  }

  private notifyMixListeners(): void {
    const mix = this.getAudioMixSettings();
    this.mixListeners.forEach((fn) => fn(mix));
  }

  // --- Public Audio Controls ---

  /**
   * Phase 6 + Session 7B: Synchronizes Web Audio host mute override immediately
   * with YouTube Playables (`ytgame.system.isAudioEnabled()` / `onAudioEnabledChange`)
   * without overwriting the player's saved Music/SFX mix preferences.
   */
  syncExternalAudioEnabled(isAudioEnabled: boolean): void {
    this.hostMuted = !isAudioEnabled;
    this.platformMuted = false;
    this.syncMasterGainAndContext();
    this.notifyMuteListeners();
    this.notifyMixListeners();
  }

  /**
   * Phase 6: Immediately suspends AudioContext & stops chiptune scheduler when
   * YouTube Playables triggers `ytgame.system.onPause`.
   */
  suspendByHost(): void {
    this.hostPaused = true;
    this.soundDesign.silenceAmbience();
    this.clearMuteSuspendTimer();
    this.stopMusicScheduler();
    const ctx = this.ctx;
    if (!ctx || ctx.state === 'closed') return;
    if (ctx.state === 'running') {
      this.suspendedByLifecycle = true;
      this.rampMasterGain(0);
      this.suspendSafe(ctx);
    }
  }

  /**
   * Phase 6: Smoothly resumes AudioContext & chiptune sequencer when YouTube Playables
   * triggers `ytgame.system.onResume` — strictly ONLY if AUDIO is ON!
   */
  resumeFromHost(): void {
    this.hostPaused = false;
    if (this.effectiveMuted || isDocumentHidden()) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state === 'closed') return;
    this.suspendedByLifecycle = false;
    if (isResumableState(ctx.state)) {
      this.attachFirstGestureUnlock();
      void ctx
        .resume()
        .then(() => {
          if (
            this.ctx !== ctx ||
            ctx.state === 'closed' ||
            this.effectiveMuted ||
            this.hostPaused ||
            isDocumentHidden()
          ) {
            if (ctx.state === 'running' && (this.effectiveMuted || this.hostPaused)) {
              this.suspendSafe(ctx);
            }
            return;
          }
          this.rampMasterGain(1.0);
          this.applySfxBusGain(true);
          this.applyMusicBusDynamics(true);
          this.syncMusicScheduler();
        })
        .catch(() => {
          // Will resume cleanly on next user gesture
        });
    } else if (ctx.state === 'running') {
      this.rampMasterGain(1.0);
      this.applySfxBusGain(false);
      this.applyMusicBusDynamics(false);
      this.syncMusicScheduler();
    }
  }

  unlock(): void {
    this.hasUserGesture = true;
    const ctx = this.ensureContext();
    if (!ctx || this.effectiveMuted || this.hostPaused || isDocumentHidden()) {
      return;
    }
    if (isResumableState(ctx.state)) {
      kickstartSilentBuffer(ctx);
      void ctx
        .resume()
        .then(() => {
          if (
            this.ctx === ctx &&
            ctx.state === 'running' &&
            !this.effectiveMuted &&
            !this.hostPaused &&
            !isDocumentHidden()
          ) {
            this.applyMusicBusDynamics(true);
            this.syncMusicScheduler();
          }
        })
        .catch(() => {
          // Guard autoplay rejection
        });
    } else if (ctx.state === 'running') {
      this.applySfxBusGain(false);
      this.applyMusicBusDynamics(false);
      this.syncMusicScheduler();
    }
  }

  getMasterCompressor(): DynamicsCompressorNode | null {
    return this.compressor;
  }

  isMuted(): boolean {
    return this.effectiveMuted;
  }

  isEnabled(): boolean {
    return !this.effectiveMuted;
  }

  setMuted(muted: boolean): void {
    this.musicEnabled = !muted;
    this.sfxEnabled = !muted;
    this.platformMuted = false;
    this.saveMutedPreference(muted);
    this.syncMasterGainAndContext();
    this.notifyMuteListeners();
    this.notifyMixListeners();
  }

  toggleMute(): boolean {
    const nextMuted = !this.effectiveMuted;
    this.setMuted(nextMuted);
    return nextMuted;
  }

  // --- Session 7B Independent Music & SFX Controls ---

  setMusicEnabled(enabled: boolean): void {
    const next = Boolean(enabled);
    if (this.musicEnabled === next) {
      if (next) this.unlock();
      return;
    }
    this.musicEnabled = next;
    this.saveMutedPreference(!this.musicEnabled && !this.sfxEnabled);
    if (next) {
      this.hasUserGesture = true;
      this.ensureContext();
    }
    this.syncMasterGainAndContext();
    this.notifyMuteListeners();
    this.notifyMixListeners();
  }

  setSfxEnabled(enabled: boolean): void {
    const next = Boolean(enabled);
    if (this.sfxEnabled === next) {
      if (next) this.unlock();
      return;
    }
    this.sfxEnabled = next;
    this.saveMutedPreference(!this.musicEnabled && !this.sfxEnabled);
    if (next) {
      this.hasUserGesture = true;
      this.ensureContext();
    }
    this.syncMasterGainAndContext();
    this.notifyMuteListeners();
    this.notifyMixListeners();
  }

  setMusicVolume(vol: number): void {
    if (!Number.isFinite(vol)) return;
    const clamped = clampNum(vol, 0, 1);
    this.musicVolume = clamped;
    this.applyMusicBusDynamics(false);
    if (this.effectiveMusicActive) {
      this.syncMusicScheduler();
    } else {
      this.stopMusicScheduler();
    }
    this.notifyMixListeners();
  }

  setSfxVolume(vol: number): void {
    if (!Number.isFinite(vol)) return;
    const clamped = clampNum(vol, 0, 1);
    this.sfxVolume = clamped;
    this.applySfxBusGain(false);
    this.notifyMixListeners();
  }

  getAudioMixSettings(): AudioMixSettings {
    return {
      musicEnabled: this.musicEnabled,
      sfxEnabled: this.sfxEnabled,
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      selectedTrackIndex: this.getSelectedTrackIndex(),
      selectedTrackId: this.selectedTrackId,
      hostMuted: this.hostMuted || this.platformMuted,
    };
  }

  /**
   * Hydrates all independent Music/SFX mix controls atomically from SaveVault
   * (on startup, profile switch, cloud merge, or Save Code import).
   */
  applySavedAudioMix(mix: {
    musicEnabled: boolean;
    sfxEnabled: boolean;
    musicVolume: number;
    sfxVolume: number;
    selectedTrackId: string;
    selectedTrackIndex?: number;
  }): ActiveTrackInfo {
    this.musicEnabled = Boolean(mix.musicEnabled);
    this.sfxEnabled = Boolean(mix.sfxEnabled);
    this.musicVolume = Number.isFinite(mix.musicVolume)
      ? clampNum(mix.musicVolume, 0, 1)
      : 0.8;
    this.sfxVolume = Number.isFinite(mix.sfxVolume)
      ? clampNum(mix.sfxVolume, 0, 1)
      : 1.0;

    let trackInfo: ActiveTrackInfo;
    if (mix.selectedTrackId === 'auto') {
      trackInfo = this.setTrackById('auto', false);
    } else if (isValidTrackSelectionId(mix.selectedTrackId)) {
      trackInfo = this.setTrackById(mix.selectedTrackId, false);
    } else if (typeof mix.selectedTrackIndex === 'number') {
      trackInfo = this.setSelectedTrackIndex(mix.selectedTrackIndex, false);
    } else {
      trackInfo = this.setTrackById('auto', false);
    }

    this.syncMasterGainAndContext();
    this.notifyMuteListeners();
    this.notifyMixListeners();
    return trackInfo;
  }

  subscribeAudioMix(listener: (mix: AudioMixSettings) => void): () => void {
    this.mixListeners.add(listener);
    return () => {
      this.mixListeners.delete(listener);
    };
  }

  setVolume(vol: number): void {
    this.setSfxVolume(vol);
  }

  getVolume(): number {
    return this.sfxVolume;
  }

  subscribeMute(listener: (muted: boolean) => void): () => void {
    this.muteListeners.add(listener);
    return () => {
      this.muteListeners.delete(listener);
    };
  }

  // --- Phase 4B / Session 7B Procedural Audio Buses ---

  getAudioContext(): AudioContext | null {
    return this.ensureContext();
  }

  getBgmBus(): GainNode | null {
    this.ensureContext();
    return this.bgmBus;
  }

  getMusicFilter(): BiquadFilterNode | null {
    this.ensureContext();
    return this.musicFilter;
  }

  getMusicGain(): GainNode | null {
    this.ensureContext();
    return this.musicGain;
  }

  getMusicDelayBus(): GainNode | null {
    this.ensureContext();
    return this.musicDelayBus;
  }

  getSfxGain(): GainNode | null {
    this.ensureContext();
    return this.sfxGain;
  }

  setBgmVolume(vol: number): void {
    this.setMusicVolume(vol);
  }

  setBgmIntensity(intensity: number): void {
    this.bgmIntensity = clampNum(intensity, 0, 1);
    this.bgmHooks.onIntensityChange?.(this.bgmIntensity);
  }

  startProceduralBgm(intensity = this.bgmIntensity): void {
    this.bgmIntensity = clampNum(intensity, 0, 1);
    this.musicEnabled = true;
    const ctx = this.ensureContext();
    if (ctx && this.bgmBus && !this.bgmRunning) {
      this.bgmRunning = true;
      this.bgmHooks.onStart?.(ctx, this.bgmBus, this.bgmIntensity);
    }
    this.syncMusicScheduler();
  }

  stopProceduralBgm(): void {
    this.musicEnabled = false;
    this.stopMusicScheduler();
    if (!this.bgmRunning) return;
    this.bgmRunning = false;
    this.bgmHooks.onStop?.();
  }

  // ==========================================================================
  // SESSION 7A: PUBLIC 10-TRACK MUSIC BOX & BEAT-PHASE API (READY FOR 7B!)
  // ==========================================================================

  getTrackList(): readonly SoundtrackTrackSpec[] {
    return SOUNDTRACK_TRACKS;
  }

  getSelectedTrackId(): TrackSelectionId {
    return this.selectedTrackId;
  }

  getSelectedTrackIndex(): number {
    return getTrackIndexById(this.activeTrackId);
  }

  /**
   * Selects a specific track `0..9` directly and plays it live immediately.
   */
  setSelectedTrackIndex(
    index: number,
    notifyManual = true,
  ): ActiveTrackInfo {
    const track = getSoundtrackByIndex(index);
    return this.setTrackById(track.id, notifyManual);
  }

  getActiveTrackInfo(): ActiveTrackInfo {
    const track = getSoundtrackById(this.activeTrackId);
    const isAuto = this.selectedTrackId === 'auto';
    const num = String(track.trackNumber).padStart(2, '0');
    const total = String(SOUNDTRACK_TRACKS.length).padStart(2, '0');
    return {
      selectionId: this.selectedTrackId,
      isAuto,
      track,
      trackNumber: track.trackNumber,
      totalTracks: SOUNDTRACK_TRACKS.length,
      bpm: this.getCurrentBpm(),
      formattedBadge: formatTrackBadge(track),
      selectionBadge: isAuto
        ? sanitizeStoryText(`AUTO MODE • TRACK ${num} OF ${total}`)
        : sanitizeStoryText(`TRACK ${num} OF ${total}`),
      description: track.description,
      moodLabel: track.moodLabel,
      keyLabel: track.keyLabel,
    };
  }

  /**
   * Session 7B Beat-Sync Hook:
   * Returns continuous quarter-note `beatPhase` (0..1), 4-beat `barPhase` (0..1),
   * `beatIndex` (0..3), `stepIndex` (0..127), active `bpm`, and `trackId` so
   * Clubhouse Victory Dance Floor stickman animations lock directly to the groove.
   */
  getCurrentBeatPhase(): BeatPhaseInfo {
    const track = getSoundtrackById(this.activeTrackId);
    const totalTrackSteps = Math.max(16, track.totalSteps || SOUNDTRACK_PATTERN_STEPS);
    const stepsPerBar = Math.max(4, track.stepsPerBar || 16);
    const beatsPerBar = Math.max(1, track.beatsPerBar || 4);
    const bpm = this.getCurrentBpm();
    const ctx = this.ctx;
    const playing =
      ctx !== null &&
      ctx.state === 'running' &&
      this.schedulerTimer !== null &&
      this.effectiveMusicActive &&
      !this.hostPaused;

    if (playing && this.lastScheduledStepSec > 0) {
      const elapsedSteps =
        (ctx.currentTime - this.lastScheduledStepAudioTime) /
        this.lastScheduledStepSec;
      const rawStep = this.lastScheduledStepIndex + elapsedSteps;
      const stepFloat =
        ((rawStep % totalTrackSteps) + totalTrackSteps) % totalTrackSteps;
      return {
        beatPhase: (stepFloat % 4) / 4,
        barPhase: (stepFloat % stepsPerBar) / stepsPerBar,
        beatIndex: Math.floor((stepFloat % stepsPerBar) / 4),
        stepIndex: Math.floor(stepFloat),
        bpm,
        isPlaying: true,
        trackId: this.activeTrackId,
      };
    }

    // Smooth monotonic fallback when muted or awaiting gesture unlock
    const nowSec =
      typeof performance !== 'undefined'
        ? performance.now() / 1000
        : Date.now() / 1000;
    const beatsPerSec = bpm / 60;
    const totalBeats = nowSec * beatsPerSec;
    const totalSteps = (totalBeats * 4) % totalTrackSteps;
    return {
      beatPhase: totalBeats % 1,
      barPhase: (totalBeats % beatsPerBar) / beatsPerBar,
      beatIndex: Math.floor(totalBeats) % beatsPerBar,
      stepIndex: Math.floor(totalSteps),
      bpm,
      isPlaying: false,
      trackId: this.activeTrackId,
    };
  }

  subscribeTrackChange(
    listener: (info: ActiveTrackInfo, reason: TrackChangeReason) => void,
  ): () => void {
    this.trackChangeListeners.add(listener);
    return () => {
      this.trackChangeListeners.delete(listener);
    };
  }

  private notifyTrackChange(reason: TrackChangeReason): void {
    const info = this.getActiveTrackInfo();
    this.trackChangeListeners.forEach((fn) => fn(info, reason));
  }

  /**
   * Selects `'auto'` or any of the 10 procedural soundtrack IDs immediately.
   * When `notifyManual` is true (player tap), smoothly restarts on step 0 and
   * triggers the live Now Playing indicator.
   */
  setTrackById(id: string, notifyManual = true): ActiveTrackInfo {
    const nextSelection: TrackSelectionId = isValidTrackSelectionId(id)
      ? id
      : 'auto';
    const prevSelection = this.selectedTrackId;
    const prevActive = this.activeTrackId;

    this.selectedTrackId = nextSelection;
    const resolved = this.resolveCurrentTrackId();
    const trackChanged = resolved !== prevActive;
    const selectionChanged = nextSelection !== prevSelection;

    if (trackChanged) {
      this.activeTrackId = resolved;
      this.musicStep = 0;
      if (this.ctx && this.ctx.state === 'running') {
        this.duckMusic(0.32, 0.24);
        this.nextStepTime = Math.max(this.ctx.currentTime + 0.03, this.nextStepTime);
      }
    }

    if (notifyManual) {
      this.unlock();
      if (this.effectiveMusicActive) {
        this.applyMusicBusDynamics(false);
        this.syncMusicScheduler();
      }
      this.notifyTrackChange('manual');
      this.notifyMixListeners();
    } else if (trackChanged || selectionChanged) {
      this.notifyTrackChange('auto');
      this.notifyMixListeners();
    }

    return this.getActiveTrackInfo();
  }

  /**
   * Cycles cleanly across `AUTO` and all 10 tracks (`TRACK 01 OF 10`..`TRACK 10 OF 10`).
   */
  cycleTrack(dir: 1 | -1 = 1): ActiveTrackInfo {
    const idx = SOUNDTRACK_SELECTION_ORDER.indexOf(this.selectedTrackId);
    const cur = idx >= 0 ? idx : 0;
    const total = SOUNDTRACK_SELECTION_ORDER.length;
    const nextId = SOUNDTRACK_SELECTION_ORDER[(cur + dir + total) % total];
    return this.setTrackById(nextId, true);
  }

  private resolveCurrentTrackId(): SoundtrackId {
    if (
      this.musicState.screen === 'MOVIE_THEATER' &&
      this.musicState.theaterTrackOverride
    ) {
      return this.musicState.theaterTrackOverride;
    }
    if (this.selectedTrackId !== 'auto') {
      return this.selectedTrackId;
    }
    const effectiveScreen = this.getEffectiveArrangementScreen();
    return resolveAutoTrackId({
      screen: effectiveScreen,
      mode: this.musicState.mode,
      stageIndex: this.musicState.stageIndex,
      careerSeason: this.musicState.careerSeason,
      careerEpisode: this.musicState.careerEpisode,
      storyChapter: this.musicState.storyChapter,
      storyInFinale: this.musicState.storyInFinale,
      endlessStreak: this.musicState.endlessStreak,
      endlessKeeperLevel: this.musicState.endlessKeeperLevel,
    });
  }

  /**
   * State-adaptive sync called whenever game screen, mode, Fireball Fever streak,
   * tournament stage (Stages 1..5), Career Realm/Season, Prologue Chapter,
   * or pause menu changes.
   */
  setMusicState(next: Partial<MusicState>): void {
    const prevPaused = this.musicState.isPaused;
    const prevScreen = this.musicState.screen;
    const prevTrack = this.activeTrackId;

    this.musicState = {
      ...this.musicState,
      ...next,
    };

    if (this.musicState.screen === 'PAUSED') {
      this.musicState.isPaused = true;
    } else if (this.musicState.screen === 'MUSIC_BOX') {
      this.musicState.isPaused = false;
    }

    if (
      this.musicState.screen !== 'PAUSED' &&
      this.musicState.screen !== 'MUSIC_BOX'
    ) {
      this.lastActiveNonPausedScreen = this.musicState.screen;
    }

    const nextTrack = this.resolveCurrentTrackId();
    if (nextTrack !== prevTrack) {
      this.activeTrackId = nextTrack;
      this.musicStep = 0;
      if (this.ctx && this.ctx.state === 'running') {
        this.duckMusic(0.35, 0.28);
      }
      this.notifyTrackChange('auto');
    }

    if (
      prevPaused !== this.musicState.isPaused ||
      prevScreen !== this.musicState.screen
    ) {
      this.applyMusicBusDynamics(false);
    }

    if (this.musicEnabled) {
      this.syncMusicScheduler();
    }
  }

  getMusicState(): Readonly<MusicState> {
    return this.musicState;
  }

  private getEffectiveArrangementScreen(): MusicScreenState {
    if (
      this.musicState.isPaused ||
      this.musicState.screen === 'PAUSED' ||
      this.musicState.screen === 'MUSIC_BOX'
    ) {
      return this.lastActiveNonPausedScreen;
    }
    return this.musicState.screen;
  }

  private getTargetFilterHz(): number {
    // Lift pause low-pass filter completely while previewing tracks inside STATE_MUSIC_BOX
    if (this.musicState.screen === 'MUSIC_BOX') {
      return ACTIVE_FILTER_HZ;
    }
    if (this.musicState.isPaused || this.musicState.screen === 'PAUSED') {
      return PAUSE_FILTER_HZ;
    }
    if (
      this.musicState.screen === 'STORY_CUTSCENE' ||
      this.musicState.screen === 'MOVIE_THEATER'
    ) {
      return 11500;
    }
    if (this.musicState.screen === 'GAMEOVER') {
      return GAMEOVER_FILTER_HZ;
    }
    if (this.musicState.screen === 'CUP_WON') {
      return CUP_WON_FILTER_HZ;
    }
    return ACTIVE_FILTER_HZ;
  }

  private getTargetMusicGain(): number {
    if (!this.effectiveMusicActive) {
      return 0;
    }
    const base = clampNum(this.musicVolume, 0, 1) * MUSIC_BUS_HEADROOM;
    // Full crystal-clear live preview inside STATE_MUSIC_BOX
    if (this.musicState.screen === 'MUSIC_BOX') {
      return base;
    }
    if (this.musicState.isPaused || this.musicState.screen === 'PAUSED') {
      return base * PAUSE_GAIN_SCALE; // Lowered by 65% (35% of active gain)
    }
    if (
      this.musicState.screen === 'STORY_CUTSCENE' ||
      this.musicState.screen === 'MOVIE_THEATER'
    ) {
      return base * 0.72;
    }
    if (this.musicState.screen === 'GAMEOVER') {
      return base * 0.82;
    }
    if (this.musicState.screen === 'CUP_WON') {
      return base * 0.94;
    }
    return base;
  }

  private getTargetSfxGain(): number {
    if (!this.effectiveSfxActive) {
      return 0;
    }
    return clampNum(this.sfxVolume, 0, 1) * SFX_BUS_HEADROOM;
  }

  private applySfxBusGain(immediate: boolean): void {
    const ctx = this.ctx;
    const gain = this.sfxGain;
    if (!ctx || !gain || ctx.state === 'closed') return;
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    const targetGain = this.getTargetSfxGain();
    try {
      gain.gain.cancelScheduledValues(now);
      if (immediate) {
        gain.gain.setValueAtTime(targetGain, now);
      } else {
        gain.gain.setTargetAtTime(targetGain, now, GAIN_SMOOTH_TAU);
      }
    } catch {
      gain.gain.setValueAtTime(targetGain, now);
    }
  }

  private getCurrentBpm(): number {
    const track = getSoundtrackById(this.activeTrackId);
    const screen = this.getEffectiveArrangementScreen();
    const inActivePlay =
      screen === 'PLAYING' ||
      screen === 'KICKOFF_TRANSITION' ||
      screen === 'STAGE_ADVANCE';
    if (inActivePlay && this.musicState.isFireball) {
      return Math.min(148, track.bpm + 6); // Energetic +6 BPM lift during Fireball Fever
    }
    return track.bpm;
  }

  private applyMusicBusDynamics(immediate: boolean): void {
    const ctx = this.ctx;
    const filter = this.musicFilter;
    const gain = this.musicGain;
    if (!ctx || !filter || !gain || ctx.state === 'closed') return;

    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    const targetHz = this.getTargetFilterHz();
    const targetGain = this.getTargetMusicGain();

    try {
      filter.frequency.cancelScheduledValues(now);
      gain.gain.cancelScheduledValues(now);
      if (immediate) {
        filter.frequency.setValueAtTime(targetHz, now);
        gain.gain.setValueAtTime(targetGain, now);
      } else {
        filter.frequency.setValueAtTime(
          clampNum(filter.frequency.value, 80, 22000),
          now,
        );
        filter.frequency.linearRampToValueAtTime(targetHz, now + BUS_RAMP_SECONDS);

        gain.gain.setTargetAtTime(targetGain, now, GAIN_SMOOTH_TAU);
      }
    } catch {
      filter.frequency.setValueAtTime(targetHz, now);
      gain.gain.setValueAtTime(targetGain, now);
    }
  }

  /**
   * Gently ducks the chiptune bus so Goal Fanfare & Championship stingers cut through cleanly.
   */
  private duckMusic(duckLevel = 0.42, holdSeconds = 0.9): void {
    const ctx = this.ctx;
    const duck = this.musicDuckGain;
    if (!ctx || !duck || ctx.state !== 'running') return;
    const now = Math.max(0, ctx.currentTime);
    const safeLevel = clampNum(duckLevel, 0.15, 1.0);
    const hold = clampNum(holdSeconds, 0.25, 2.2);
    try {
      duck.gain.cancelScheduledValues(now);
      duck.gain.setValueAtTime(clampNum(duck.gain.value, 0.05, 1.0), now);
      duck.gain.linearRampToValueAtTime(safeLevel, now + 0.045);
      duck.gain.setValueAtTime(safeLevel, now + hold * 0.65);
      duck.gain.linearRampToValueAtTime(1.0, now + hold);
    } catch {
      duck.gain.setValueAtTime(1.0, now);
    }
  }

  private stopMusicScheduler(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private syncMusicScheduler(): void {
    const ctx = this.ctx;
    const canRun =
      this.effectiveMusicActive &&
      this.hasUserGesture &&
      !this.hostPaused &&
      !isDocumentHidden() &&
      ctx !== null &&
      ctx.state === 'running' &&
      this.musicDryGain !== null &&
      this.musicMelodicInput !== null &&
      this.musicFilter !== null;

    if (!canRun) {
      this.stopMusicScheduler();
      return;
    }

    if (this.schedulerTimer !== null) {
      return;
    }

    // Start smoothly slightly ahead of currentTime so step 0 never clips or bunches up
    const now = Math.max(0, ctx.currentTime);
    this.nextStepTime = now + 0.04;
    if (!this.bgmRunning && this.bgmBus) {
      this.bgmRunning = true;
      this.bgmHooks.onStart?.(ctx, this.bgmBus, this.bgmIntensity);
    }

    this.schedulerTimer = setInterval(() => {
      this.tickMusicScheduler();
    }, SCHEDULER_INTERVAL_MS);
    this.tickMusicScheduler();
  }

  private tickMusicScheduler(): void {
    const ctx = this.ctx;
    const dryDest = this.musicDryGain;
    const melodicDest = this.musicMelodicInput;
    if (
      !ctx ||
      !dryDest ||
      !melodicDest ||
      ctx.state !== 'running' ||
      !this.effectiveMusicActive ||
      this.hostPaused ||
      isDocumentHidden()
    ) {
      this.stopMusicScheduler();
      return;
    }

    const now = ctx.currentTime;
    // Guard against main-thread hiccups or background wakeups creating catch-up bursts
    if (!Number.isFinite(this.nextStepTime) || this.nextStepTime < now - 0.12) {
      this.nextStepTime = now + 0.025;
    }

    let scheduledCount = 0;
    while (this.nextStepTime < now + SCHEDULE_AHEAD_SEC && scheduledCount < 8) {
      const track = getSoundtrackById(this.activeTrackId);
      const totalTrackSteps = Math.max(16, track.totalSteps || SOUNDTRACK_PATTERN_STEPS);
      if (this.musicStep >= totalTrackSteps || this.musicStep < 0) {
        this.musicStep = 0;
      }
      const bpm = this.getCurrentBpm();
      const stepSec = 60 / bpm / 4; // 16th-note duration (works cleanly in 4/4 and 3/4 waltz)
      this.lastScheduledStepIndex = this.musicStep;
      this.lastScheduledStepAudioTime = this.nextStepTime;
      this.lastScheduledStepSec = stepSec;
      this.scheduleSoundtrackStep(
        ctx,
        dryDest,
        melodicDest,
        track,
        this.musicStep,
        this.nextStepTime,
        stepSec,
      );
      this.nextStepTime += stepSec;
      this.musicStep = (this.musicStep + 1) % totalTrackSteps;
      scheduledCount++;
    }
  }

  // ==========================================================================
  // HOTFIX 16C: WARM HOLIDAY ORCHESTRAL & ACOUSTIC PROCEDURAL INSTRUMENTS
  // Strictly ZERO raw square or sawtooth waves in music synthesis!
  // ==========================================================================

  /**
   * 1. Celesta & Music Box Bells:
   * Pure `sine` fundamental + soft `2x` harmonic overtone (~0.22 gain) + optional
   * gentle `3x` sparkle (0.06 gain), smooth 15ms attack, and gentle 0.65s exponential release.
   */
  private playCelestaBellVoice(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    midi: number,
    durSec: number,
    gainPeak: number,
    semitoneShift: number,
    sparkle3x = true,
  ): void {
    const t0 = Math.max(0, at);
    const freq = midiToHz(midi, semitoneShift);
    const peak = Math.max(0.0002, gainPeak);
    const attack = 0.015; // Smooth 15ms celesta hammer attack
    const holdDur = clampNum(durSec * 0.45, 0.04, 0.42);
    const releaseDur = 0.65; // Gentle 0.65s music-box exponential decay
    const totalDur = attack + holdDur + releaseDur;

    // Pure sine fundamental
    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, t0);

    const fundGain = ctx.createGain();
    fundGain.gain.setValueAtTime(1.0, t0);

    // Soft 2x harmonic overtone (~0.22 relative gain)
    const overtone2 = ctx.createOscillator();
    overtone2.type = 'sine';
    overtone2.frequency.setValueAtTime(freq * 2.0, t0);

    const overtone2Gain = ctx.createGain();
    overtone2Gain.gain.setValueAtTime(0.22, t0);
    overtone2Gain.gain.exponentialRampToValueAtTime(0.04, t0 + totalDur * 0.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + attack);
    env.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, peak * 0.62),
      t0 + attack + holdDur,
    );
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + totalDur);

    fund.connect(fundGain);
    overtone2.connect(overtone2Gain);
    fundGain.connect(env);
    overtone2Gain.connect(env);

    // Optional delicate 3x sparkle (0.06 gain, softly attenuated in very high registers)
    if (sparkle3x && freq * 3 < 7200) {
      const overtone3 = ctx.createOscillator();
      overtone3.type = 'sine';
      overtone3.frequency.setValueAtTime(freq * 3.0, t0);
      const overtone3Gain = ctx.createGain();
      const sparkleLevel = freq > 1200 ? 0.035 : 0.06;
      overtone3Gain.gain.setValueAtTime(sparkleLevel, t0);
      overtone3Gain.gain.exponentialRampToValueAtTime(
        0.004,
        t0 + Math.min(0.26, totalDur * 0.4),
      );
      overtone3.connect(overtone3Gain);
      overtone3Gain.connect(env);
      overtone3.start(t0);
      overtone3.stop(t0 + Math.min(0.32, totalDur) + 0.02);
    }

    env.connect(dest);
    fund.start(t0);
    overtone2.start(t0);
    fund.stop(t0 + totalDur + 0.03);
    overtone2.stop(t0 + totalDur + 0.03);
  }

  /**
   * 2. Warm Felt Electric Piano Chords (and single expressive ballad piano notes):
   * Low-pass filtered (1100Hz cutoff, gentle Q: 0.7) layered `triangle` + `sine`
   * polyphonic jazz-holiday voicings with soft 22ms hammer attack and warm sustain/release.
   */
  private playFeltElectricPianoChord(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    chord: readonly number[],
    durSec: number,
    gainPeak: number,
    semitoneShift: number,
    rollSec = 0.009,
  ): void {
    const t0 = Math.max(0, at);
    const dur = Math.max(0.18, durSec);
    const voiceCount = Math.max(1, chord.length);
    const perVoicePeak = Math.max(0.0002, gainPeak / Math.sqrt(voiceCount));
    const attack = 0.022; // Soft 22ms felt hammer attack
    const releaseTail = 0.42;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, t0); // Warm 1100Hz felt cutoff
    lp.Q.setValueAtTime(0.7, t0);
    lp.connect(dest);

    for (let i = 0; i < chord.length; i++) {
      const noteStart = t0 + i * rollSec;
      const freq = midiToHz(chord[i], semitoneShift);
      const totalDur = dur + releaseTail;

      const oscTri = ctx.createOscillator();
      const oscSin = ctx.createOscillator();
      oscTri.type = 'triangle';
      oscSin.type = 'sine';
      oscTri.frequency.setValueAtTime(freq, noteStart);
      oscSin.frequency.setValueAtTime(freq, noteStart);
      oscTri.detune.setValueAtTime((i - 1.5) * 2.2, noteStart);

      const gTri = ctx.createGain();
      const gSin = ctx.createGain();
      gTri.gain.setValueAtTime(0.52, noteStart);
      gSin.gain.setValueAtTime(0.74, noteStart);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, noteStart);
      env.gain.linearRampToValueAtTime(perVoicePeak, noteStart + attack);
      env.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, perVoicePeak * 0.56),
        noteStart + Math.max(attack + 0.04, dur * 0.78),
      );
      env.gain.exponentialRampToValueAtTime(0.0001, noteStart + totalDur);

      oscTri.connect(gTri);
      oscSin.connect(gSin);
      gTri.connect(env);
      gSin.connect(env);
      env.connect(lp);

      oscTri.start(noteStart);
      oscSin.start(noteStart);
      oscTri.stop(noteStart + totalDur + 0.03);
      oscSin.stop(noteStart + totalDur + 0.03);
    }
  }

  /**
   * 3. Warm Orchestral Strings / Pad Swell:
   * Gentle detuned `sine` + low-pass filtered (950Hz) `triangle` slow-attack (120ms)
   * legato swells wrapping Aurora Champions, Starlight Finale, and Eternal Legends in cinema warmth.
   */
  private playWarmStringsPadChord(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    chord: readonly number[],
    durSec: number,
    gainPeak: number,
    semitoneShift: number,
  ): void {
    const t0 = Math.max(0, at);
    const dur = Math.max(0.32, durSec);
    const attack = 0.12; // Lush 120ms legato orchestral swell
    const releaseTail = 0.45;
    const totalDur = dur + releaseTail;
    const voiceCount = Math.max(1, chord.length);
    const peak = Math.max(0.0002, gainPeak / Math.sqrt(voiceCount));

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(950, t0); // Cozy 950Hz orchestral string warmth
    lp.Q.setValueAtTime(0.65, t0);

    const env = ctx.createGain();
    const holdEnd = Math.max(t0 + attack + 0.04, t0 + dur * 0.84);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + attack);
    env.gain.setValueAtTime(peak * 0.9, holdEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + totalDur);

    lp.connect(env);
    env.connect(dest);

    for (let i = 0; i < chord.length; i++) {
      const freq = midiToHz(chord[i], semitoneShift);
      const oscSin = ctx.createOscillator();
      const oscTri = ctx.createOscillator();
      oscSin.type = 'sine';
      oscTri.type = 'triangle';
      oscSin.frequency.setValueAtTime(freq, t0);
      oscTri.frequency.setValueAtTime(freq, t0);
      oscSin.detune.setValueAtTime(-5 + i * 1.6, t0);
      oscTri.detune.setValueAtTime(5 - i * 1.4, t0);

      const gSin = ctx.createGain();
      const gTri = ctx.createGain();
      gSin.gain.setValueAtTime(0.66, t0);
      gTri.gain.setValueAtTime(0.44, t0);

      oscSin.connect(gSin);
      oscTri.connect(gTri);
      gSin.connect(lp);
      gTri.connect(lp);

      oscSin.start(t0);
      oscTri.start(t0);
      oscSin.stop(t0 + totalDur + 0.03);
      oscTri.stop(t0 + totalDur + 0.03);
    }
  }

  /**
   * Warm Harmonic Horn-Pad & Bell Lead (for Victory Dance celebration phrases):
   * Strictly warm low-passed `triangle` + `sine` blend (ZERO raw square/sawtooth!).
   */
  private playWarmHornBellNote(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    midi: number,
    durSec: number,
    gainPeak: number,
    semitoneShift: number,
  ): void {
    const t0 = Math.max(0, at);
    const dur = Math.max(0.1, durSec);
    const freq = midiToHz(midi, semitoneShift);
    const peak = Math.max(0.0002, gainPeak);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(0.85, t0);
    lp.frequency.setValueAtTime(760, t0);
    lp.frequency.linearRampToValueAtTime(1380, t0 + 0.04);
    lp.frequency.exponentialRampToValueAtTime(980, t0 + dur + 0.14);

    const env = ctx.createGain();
    const attack = 0.024;
    const totalDur = dur + 0.18;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak * 0.76, t0 + attack);
    env.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, peak * 0.56),
      t0 + Math.max(attack + 0.03, dur * 0.8),
    );
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + totalDur);

    const tri1 = ctx.createOscillator();
    const tri2 = ctx.createOscillator();
    const sin1 = ctx.createOscillator();
    tri1.type = 'triangle';
    tri2.type = 'triangle';
    sin1.type = 'sine';
    tri1.frequency.setValueAtTime(freq, t0);
    tri2.frequency.setValueAtTime(freq, t0);
    sin1.frequency.setValueAtTime(freq, t0);
    tri1.detune.setValueAtTime(-4.5, t0);
    tri2.detune.setValueAtTime(4.5, t0);

    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const g3 = ctx.createGain();
    g1.gain.setValueAtTime(0.48, t0);
    g2.gain.setValueAtTime(0.42, t0);
    g3.gain.setValueAtTime(0.54, t0);

    tri1.connect(g1);
    tri2.connect(g2);
    sin1.connect(g3);
    g1.connect(lp);
    g2.connect(lp);
    g3.connect(lp);
    lp.connect(env);
    env.connect(dest);

    tri1.start(t0);
    tri2.start(t0);
    sin1.start(t0);
    tri1.stop(t0 + totalDur + 0.03);
    tri2.stop(t0 + totalDur + 0.03);
    sin1.stop(t0 + totalDur + 0.03);

    // Pair gently with warm celesta bell sparkle on top
    this.playCelestaBellVoice(
      ctx,
      dest,
      t0,
      midi,
      dur * 0.75,
      peak * 0.44,
      semitoneShift,
      true,
    );
  }

  /**
   * 4. Round Acoustic Upright Bass / Pizzicato Bass:
   * Warm `sine` fundamental + low-pass filtered (320Hz) `triangle` harmonics sitting
   * warmly underneath with zero harsh buzz.
   */
  private playAcousticUprightBass(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    midi: number,
    durSec: number,
    gainPeak: number,
    semitoneShift: number,
    style: BassSynthStyle,
  ): void {
    const t0 = Math.max(0, at);
    const isPizz =
      style === 'upright_pizzicato' ||
      style === 'upright_samba' ||
      style === 'upright_dance';
    const dur = Math.max(0.09, isPizz ? durSec * 0.85 : durSec * 1.08);
    const freq = midiToHz(midi, semitoneShift);
    const peak = Math.max(0.0002, gainPeak);

    // Warm sine fundamental
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, t0);

    // Low-pass filtered (320Hz) triangle woody harmonics
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, t0);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(320, t0); // Warm 320Hz upright bass filter
    lp.Q.setValueAtTime(0.7, t0);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.78, t0);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(isPizz ? 0.48 : 0.38, t0);

    const env = ctx.createGain();
    const attack = isPizz ? 0.008 : 0.014;
    const releaseTail = isPizz ? 0.08 : 0.16;
    const totalDur = dur + releaseTail;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(peak, t0 + attack);
    env.gain.exponentialRampToValueAtTime(
      Math.max(0.0002, peak * (isPizz ? 0.44 : 0.72)),
      t0 + Math.max(attack + 0.03, dur * 0.65),
    );
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + totalDur);

    sub.connect(subGain);
    body.connect(lp);
    lp.connect(bodyGain);
    subGain.connect(env);
    bodyGain.connect(env);
    env.connect(dest);

    sub.start(t0);
    body.start(t0);
    sub.stop(t0 + totalDur + 0.02);
    body.stop(t0 + totalDur + 0.02);
  }

  /**
   * 5A. Soft Brushed Sleigh Bells:
   * Bandpass-filtered (4500Hz, Q: 2.2) white-noise sleigh-bell jingles with
   * delicate rhythmic jingle shimmer — never harsh electronic static bursts!
   */
  private playBrushedSleighBells(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    isAccent: boolean,
    gainScale: number,
  ): void {
    const t0 = Math.max(0, at);
    const safeScale = Math.max(0.1, gainScale);
    this.filteredNoise(ctx, dest, t0, {
      dur: isAccent ? 0.092 : 0.052,
      gain: (isAccent ? 0.068 : 0.034) * safeScale,
      filterType: 'bandpass',
      freq: 4500,
      q: 2.2,
      attack: 0.008,
      holdRatio: 0.12,
    });

    if (isAccent) {
      // Delicate secondary sleigh-jingle shimmer bounce + soft bell partial
      this.filteredNoise(ctx, dest, t0 + 0.024, {
        dur: 0.068,
        gain: 0.036 * safeScale,
        filterType: 'bandpass',
        freq: 4700,
        q: 2.4,
        attack: 0.006,
        holdRatio: 0.08,
      });
      this.tone(ctx, dest, t0 + 0.003, {
        type: 'sine',
        freq: 4480,
        dur: 0.075,
        gain: 0.012 * safeScale,
        attack: 0.006,
      });
    }
  }

  /**
   * Compatibility alias used by Clubhouse Charity Sleigh Bell SFX.
   */
  private playSleighBells(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    isAccent: boolean,
    gainScale: number,
  ): void {
    this.playBrushedSleighBells(ctx, dest, at, isAccent, gainScale);
  }

  /**
   * 5B. Soft Warm Brushed Snare:
   * 1800Hz bandpass soft white-noise brush puff with gentle attack.
   */
  private playBrushedSnare(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    gainPeak: number,
  ): void {
    this.filteredNoise(ctx, dest, at, {
      dur: 0.105,
      gain: gainPeak * 0.72,
      filterType: 'bandpass',
      freq: 1800,
      freqTo: 1450,
      q: 1.15,
      attack: 0.012,
      holdRatio: 0.14,
    });
  }

  /**
   * 5C. Warm Round Acoustic Kick:
   * Soft sine thump sweeping smoothly from 105Hz -> 48Hz.
   */
  private playWarmAcousticKick(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    gainPeak: number,
  ): void {
    this.tone(ctx, dest, at, {
      type: 'sine',
      freq: 105,
      freqTo: 48,
      dur: 0.135,
      gain: gainPeak,
      attack: 0.005,
    });
  }

  /**
   * Subtle warm celebration claps (gentle soft-filtered multi-tap for Victory Dance).
   */
  private playCrowdChantClap(
    ctx: AudioContext,
    dest: AudioNode,
    at: number,
    gainPeak: number,
  ): void {
    const t0 = Math.max(0, at);
    const taps = [0, 0.012, 0.023];
    for (let i = 0; i < taps.length; i++) {
      this.filteredNoise(ctx, dest, t0 + taps[i], {
        dur: i === taps.length - 1 ? 0.088 : 0.026,
        gain: gainPeak * (i === taps.length - 1 ? 0.62 : 0.4),
        filterType: 'bandpass',
        freq: 1420 + i * 140,
        freqTo: 1020,
        q: 1.4,
        attack: 0.004,
        holdRatio: 0.1,
      });
    }
  }

  /**
   * Routes a lead note to the exact warm holiday instrument defined by the active song.
   */
  private playTrackLeadNote(
    ctx: AudioContext,
    melodicDest: AudioNode,
    at: number,
    midi: number,
    durSec: number,
    gainPeak: number,
    semitoneShift: number,
    voice: LeadSynthVoice,
  ): void {
    switch (voice) {
      case 'celesta':
        this.playCelestaBellVoice(
          ctx,
          melodicDest,
          at,
          midi,
          durSec,
          gainPeak,
          semitoneShift,
          true,
        );
        break;
      case 'celesta_wide':
        this.playCelestaBellVoice(
          ctx,
          melodicDest,
          at,
          midi,
          durSec * 1.12,
          gainPeak * 1.04,
          semitoneShift,
          true,
        );
        break;
      case 'music_box':
        this.playCelestaBellVoice(
          ctx,
          melodicDest,
          at,
          midi,
          durSec * 1.15,
          gainPeak * 0.96,
          semitoneShift,
          true,
        );
        break;
      case 'warm_horn_bell':
        this.playWarmHornBellNote(
          ctx,
          melodicDest,
          at,
          midi,
          durSec,
          gainPeak * 0.96,
          semitoneShift,
        );
        break;
      case 'felt_celesta_ballad':
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          [midi],
          durSec * 1.1,
          gainPeak * 0.72,
          semitoneShift,
          0,
        );
        this.playCelestaBellVoice(
          ctx,
          melodicDest,
          at,
          midi,
          durSec,
          gainPeak * 0.64,
          semitoneShift,
          true,
        );
        break;
      case 'celesta_duet':
        this.playCelestaBellVoice(
          ctx,
          melodicDest,
          at,
          midi,
          durSec * 1.08,
          gainPeak * 0.96,
          semitoneShift,
          true,
        );
        break;
    }
  }

  /**
   * Schedules cozy acoustic kick, soft brushed snare, and brushed sleigh bells.
   */
  private scheduleTrackPercussion(
    ctx: AudioContext,
    dryDest: AudioNode,
    melodicDest: AudioNode,
    bar: number,
    stepInBar: number,
    at: number,
    style: DrumGrooveStyle,
    sleighBells: boolean,
    crowdClaps: boolean,
    inGameplay: boolean,
    isFireball: boolean,
  ): void {
    const energy = inGameplay ? 1.0 : 0.82;

    // 1. Warm Round Acoustic Kick (105Hz -> 48Hz)
    let kickGain = 0;
    switch (style) {
      case 'sleigh_groove':
      case 'championship_finale':
        if (stepInBar === 0 || stepInBar === 8 || (bar % 2 === 1 && stepInBar === 10)) {
          kickGain = 0.34;
        }
        break;
      case 'holiday_samba':
        if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 14) {
          kickGain = stepInBar === 0 || stepInBar === 8 ? 0.34 : 0.22;
        }
        break;
      case 'winter_pulse':
        if (stepInBar === 0 || stepInBar === 8) {
          kickGain = 0.28;
        }
        break;
      case 'brushed_jazz':
        if (stepInBar === 0 || stepInBar === 8 || (bar % 2 === 1 && stepInBar === 14)) {
          kickGain = stepInBar === 14 ? 0.18 : 0.26;
        }
        break;
      case 'waltz_brushes':
        // Triple 3/4 waltz meter (12 steps/bar: beat 1 = 0, beat 2 = 4, beat 3 = 8)
        if (stepInBar === 0) {
          kickGain = 0.24;
        }
        break;
      case 'workshop_march':
        if (stepInBar === 0 || stepInBar === 8 || stepInBar === 10) {
          kickGain = 0.32;
        }
        break;
      case 'tournament_pulse':
        if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 10) {
          kickGain = 0.35;
        }
        break;
      case 'victory_festive':
        if (stepInBar % 4 === 0) {
          kickGain = 0.36;
        } else if (isFireball && stepInBar === 14) {
          kickGain = 0.24;
        }
        break;
      case 'ballad_sleigh':
        if (stepInBar === 0) {
          kickGain = 0.2;
        }
        break;
    }
    if (kickGain > 0) {
      this.playWarmAcousticKick(
        ctx,
        dryDest,
        at,
        kickGain * energy * (isFireball ? 1.06 : 1.0),
      );
    }

    // 2. Soft Warm Brushed Snare (1800Hz bandpass puff)
    let snareGain = 0;
    if (style === 'waltz_brushes') {
      if (stepInBar === 4 || stepInBar === 8) snareGain = 0.15;
    } else if (style === 'ballad_sleigh') {
      if (stepInBar === 8) snareGain = 0.12;
    } else if (style === 'brushed_jazz') {
      if (stepInBar === 4 || stepInBar === 12) snareGain = 0.2;
      else if (stepInBar === 10 || stepInBar === 15) snareGain = 0.1;
    } else if (style === 'holiday_samba') {
      if (stepInBar === 4 || stepInBar === 10 || stepInBar === 12) {
        snareGain = stepInBar === 10 ? 0.12 : 0.18;
      }
    } else {
      if (stepInBar === 4 || stepInBar === 12) snareGain = 0.22;
      else if (bar % 2 === 1 && stepInBar === 15) snareGain = 0.11;
    }
    if (snareGain > 0) {
      this.playBrushedSnare(ctx, dryDest, at, snareGain * energy);
    }

    // 3. Soft Celebratory Claps (Victory Dance)
    if (crowdClaps && (stepInBar === 4 || stepInBar === 12)) {
      this.playCrowdChantClap(ctx, dryDest, at, 0.16 * energy);
    }

    // 4. Soft Brushed Sleigh Bells (4500Hz Q:2.2 routed gently into stereo warmth bus)
    if (sleighBells) {
      if (style === 'waltz_brushes') {
        if (stepInBar === 4 || stepInBar === 8) {
          this.playBrushedSleighBells(ctx, melodicDest, at, stepInBar === 4, 0.78 * energy);
        }
      } else if (style === 'ballad_sleigh') {
        if (stepInBar === 0 || stepInBar === 8) {
          this.playBrushedSleighBells(ctx, melodicDest, at, true, 0.65 * energy);
        }
      } else if (style === 'holiday_samba') {
        if (stepInBar % 2 === 0) {
          this.playBrushedSleighBells(
            ctx,
            melodicDest,
            at,
            stepInBar % 4 === 2,
            1.05 * energy,
          );
        }
      } else if (style === 'brushed_jazz') {
        if (stepInBar === 0 || stepInBar === 4 || stepInBar === 7 || stepInBar === 8 || stepInBar === 12 || stepInBar === 15) {
          this.playBrushedSleighBells(
            ctx,
            melodicDest,
            at,
            stepInBar === 4 || stepInBar === 12,
            0.82 * energy,
          );
        }
      } else if (stepInBar % 2 === 0) {
        this.playBrushedSleighBells(
          ctx,
          melodicDest,
          at,
          stepInBar % 4 === 2,
          0.95 * energy,
        );
      }
    }
  }

  /**
   * Schedules all warm orchestral & acoustic voices for one 16th-note step of the active song.
   */
  private scheduleSoundtrackStep(
    ctx: AudioContext,
    dryDest: AudioNode,
    melodicDest: AudioNode,
    track: SoundtrackTrackSpec,
    step: number,
    at: number,
    stepSec: number,
  ): void {
    const screen = this.getEffectiveArrangementScreen();
    const inGameplay =
      screen === 'PLAYING' ||
      screen === 'KICKOFF_TRANSITION' ||
      screen === 'STAGE_ADVANCE';
    const isFireball = inGameplay && this.musicState.isFireball;
    const semitoneShift = isFireball ? 1 : 0; // +1 semitone key lift in Fireball Fever

    const stepsPerBar = Math.max(4, track.stepsPerBar || 16);
    const bar = Math.floor(step / stepsPerBar) % track.chords.length;
    const stepInBar = step % stepsPerBar;
    const chord = track.chords[bar];

    // 1. Lead Melodic Holiday Voice (Celesta / Music Box / Warm Horn-Bell / Felt Ballad)
    const leadEvt = track.leadSteps[step];
    if (leadEvt) {
      const baseLeadGain =
        track.leadVoice === 'felt_celesta_ballad'
          ? 0.28
          : inGameplay
            ? 0.26
            : 0.24;
      const vel = leadEvt.vel ?? 1.0;
      this.playTrackLeadNote(
        ctx,
        melodicDest,
        at,
        leadEvt.midi,
        leadEvt.durSteps * stepSec * 0.92,
        baseLeadGain * vel,
        semitoneShift,
        track.leadVoice,
      );
    }

    // 1B. Optional Second Celesta Harmony Voice (Eternal Legends soaring two-voice bells)
    const harmEvt = track.harmonySteps?.[step];
    if (harmEvt) {
      this.playCelestaBellVoice(
        ctx,
        melodicDest,
        at,
        harmEvt.midi,
        harmEvt.durSteps * stepSec * 0.9,
        0.16 * (harmEvt.vel ?? 0.72),
        semitoneShift,
        false,
      );
    }

    // 2. Warm Felt Electric Piano Chords & Warm Orchestral Strings / Pad Swells
    if (track.padVoice === 'felt_piano_waltz') {
      // Classic 3/4 waltz oom-pah-pah: warm felt chords on beats 2 & 3 (steps 4 & 8)
      if (stepInBar === 4 || stepInBar === 8) {
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * 3.1,
          0.165,
          semitoneShift,
          0.008,
        );
      }
    } else if (track.padVoice === 'felt_piano_samba') {
      // Playful off-beat samba comping
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 10 || stepInBar === 12) {
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * 2.2,
          stepInBar === 0 ? 0.175 : 0.145,
          semitoneShift,
          0.007,
        );
      }
    } else if (track.padVoice === 'felt_piano_jazz') {
      // Jazzy Midnight 2027 comping on Am9 -> Dm7 -> G9 -> Cmaj7
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * (stepInBar === 0 ? 4.4 : 2.8),
          0.175,
          semitoneShift,
          0.011,
        );
      }
    } else if (track.padVoice === 'felt_piano_march') {
      if (stepInBar === 0 || stepInBar === 4 || stepInBar === 12) {
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * 2.6,
          stepInBar === 0 ? 0.17 : 0.14,
          semitoneShift,
          0.007,
        );
      }
    } else if (track.padVoice === 'felt_piano_dance') {
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * 3.2,
          0.165,
          semitoneShift,
          0.008,
        );
      }
      if (stepInBar === 0) {
        this.playWarmStringsPadChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * (stepsPerBar - 1),
          0.11,
          semitoneShift,
        );
      }
    } else if (track.padVoice === 'strings_pad') {
      // Lush sustained warm orchestral string swells + gentle felt piano downbeat bloom
      if (stepInBar === 0) {
        this.playWarmStringsPadChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * (stepsPerBar - 0.8),
          0.17,
          semitoneShift,
        );
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * 7.5,
          0.125,
          semitoneShift,
          0.014,
        );
      }
    } else if (track.padVoice === 'orchestral_finale') {
      // Grand Eternal Legends union: felt piano chords + full warm orchestral strings
      if (stepInBar === 0) {
        this.playWarmStringsPadChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * (stepsPerBar - 0.8),
          0.165,
          semitoneShift,
        );
      }
      if (stepInBar === 0 || stepInBar === 8) {
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * 6.2,
          0.155,
          semitoneShift,
          0.011,
        );
      }
    } else {
      // Standard warm felt electric piano (`felt_piano`)
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
        this.playFeltElectricPianoChord(
          ctx,
          melodicDest,
          at,
          chord,
          stepSec * (stepInBar === 0 ? 4.8 : 3.2),
          stepInBar === 0 ? 0.175 : 0.14,
          semitoneShift,
          0.01,
        );
      }
    }

    // 3. Delicate Celesta / Ice-Bell Countermelody & Arpeggios
    const counterEvt = track.counterSteps[step];
    if (counterEvt) {
      this.playCelestaBellVoice(
        ctx,
        melodicDest,
        at,
        counterEvt.midi,
        counterEvt.durSteps * stepSec * 0.8,
        0.13 * (counterEvt.vel ?? 0.5),
        semitoneShift,
        track.bellChimeAccentEnabled,
      );
    }

    // 4. Fireball Fever Warm Upper Celesta Sparkle Layer (ZERO harsh chiptune waves!)
    if (isFireball && stepInBar % 2 === 1) {
      const sparkleNote = chord[(stepInBar >> 1) % chord.length] + 12;
      this.playCelestaBellVoice(
        ctx,
        melodicDest,
        at,
        sparkleNote,
        stepSec * 0.8,
        0.075,
        semitoneShift,
        true,
      );
    }

    // 5. Round Acoustic Upright Bass / Pizzicato Bass (routed clean & tight to dry bus)
    const bassEvt = track.bassSteps[step];
    if (bassEvt) {
      this.playAcousticUprightBass(
        ctx,
        dryDest,
        at,
        bassEvt.midi,
        bassEvt.durSteps * stepSec,
        (inGameplay ? 0.36 : 0.32) * (bassEvt.vel ?? 1.0),
        semitoneShift,
        track.bassStyle,
      );
    }

    // 6. Soft Brushed Sleigh Bells & Cozy Acoustic Percussion
    this.scheduleTrackPercussion(
      ctx,
      dryDest,
      melodicDest,
      bar,
      stepInBar,
      at,
      track.drumStyle,
      track.sleighBellsEnabled,
      track.crowdClapsEnabled,
      inGameplay,
      isFireball,
    );
  }

  // ==========================================================================
  // SYNTHESIS PRIMITIVES (Oscillators, Envelopes, Filters & Noise Slices)
  // ==========================================================================

  /**
   * Hotfix 16A: Global minimum 90ms per-SFX-type cooldown guard (`lastPlayedMap`)
   * preventing consecutive-frame contact loops from stacking buzzing oscillators.
   */
  canPlaySfx(
    sfxKey: string,
    minCooldownMs = GLOBAL_MIN_SFX_COOLDOWN_MS,
  ): boolean {
    const cooldown = Math.max(GLOBAL_MIN_SFX_COOLDOWN_MS, minCooldownMs);
    const nowMs =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this.lastPlayedMap.get(sfxKey) ?? -Infinity;
    if (nowMs - last < cooldown) {
      return false;
    }
    this.lastPlayedMap.set(sfxKey, nowMs);
    return true;
  }

  /**
   * Hotfix 16A: Strict <= 12 concurrent SFX Web Audio voice cap with idempotent
   * `onended` + safety fallback timeout decrement so the counter can never drift.
   */
  tryAcquireSfxVoice(
    durationSec: number,
    node?: AudioScheduledSourceNode,
  ): boolean {
    if (this.activeSfxVoices >= MAX_CONCURRENT_SFX_VOICES) {
      return false;
    }
    this.activeSfxVoices += 1;
    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      this.activeSfxVoices = Math.max(0, this.activeSfxVoices - 1);
    };
    if (node) {
      node.onended = release;
    }
    const safeDur = Number.isFinite(durationSec)
      ? Math.max(0.02, Math.min(4.0, durationSec))
      : 0.25;
    setTimeout(release, Math.ceil((safeDur + 0.08) * 1000));
    return true;
  }

  getActiveSfxVoiceCount(): number {
    return this.activeSfxVoices;
  }

  private prepareVoice(
    sfxKey?: string,
    minCooldownMs = GLOBAL_MIN_SFX_COOLDOWN_MS,
  ): {ctx: AudioContext; out: GainNode; now: number} | null {
    if (!this.effectiveSfxActive || this.hostPaused || isDocumentHidden()) {
      return null;
    }
    if (sfxKey && !this.canPlaySfx(sfxKey, minCooldownMs)) {
      return null;
    }
    const ctx = this.ensureContext();
    const out = this.sfxGain;
    if (!ctx || !out || ctx.state === 'closed') return null;

    if (isResumableState(ctx.state)) {
      // Never queue voices before the first user gesture (prevents burst playback on unlock)
      if (!this.hasUserGesture) {
        this.attachFirstGestureUnlock();
        return null;
      }
      this.attachFirstGestureUnlock();
      void ctx.resume().catch(() => {
        // Ignore autoplay rejection
      });
    }

    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    return {ctx, out, now};
  }

  private vary(spread = 0.03): number {
    return 1 + (Math.random() * 2 - 1) * spread;
  }

  private tone(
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
      glide?: 'exp' | 'lin';
      detune?: number;
    },
  ): void {
    if (!Number.isFinite(startAt) || !Number.isFinite(opts.dur) || opts.dur <= 0) {
      return;
    }
    const t0 = Math.max(0, startAt);
    const dur = Math.max(0.008, opts.dur);
    const attack = clampNum(opts.attack ?? 0.003, 0.001, dur * 0.45);
    const peak = Math.max(0.0002, opts.gain);

    const isSfxDest = dest === this.sfxGain || dest === this.sfxBus;
    const osc = ctx.createOscillator();
    if (isSfxDest && !this.tryAcquireSfxVoice(dur, osc)) {
      return;
    }
    const env = ctx.createGain();
    osc.type = opts.type ?? 'sine';
    if (opts.detune) osc.detune.setValueAtTime(opts.detune, t0);

    const f0 = Math.max(15, opts.freq);
    osc.frequency.setValueAtTime(f0, t0);
    if (opts.freqTo !== undefined && Number.isFinite(opts.freqTo)) {
      const f1 = Math.max(15, opts.freqTo);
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

  private filteredNoise(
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
    },
  ): void {
    if (
      !this.whiteNoiseBuffer ||
      !Number.isFinite(startAt) ||
      !Number.isFinite(opts.dur) ||
      opts.dur <= 0
    ) {
      return;
    }

    const t0 = Math.max(0, startAt);
    const dur = Math.max(0.012, opts.dur);
    const attack = clampNum(opts.attack ?? 0.006, 0.001, dur * 0.5);
    const holdRatio = clampNum(opts.holdRatio ?? 0.2, 0, 0.75);
    const peak = Math.max(0.0002, opts.gain);

    const isSfxDest = dest === this.sfxGain || dest === this.sfxBus;
    const src = ctx.createBufferSource();
    if (isSfxDest && !this.tryAcquireSfxVoice(dur, src)) {
      return;
    }
    src.buffer = this.whiteNoiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.Q.setValueAtTime(Math.max(0.2, opts.q ?? 1.2), t0);

    const f0 = Math.max(30, opts.freq);
    filter.frequency.setValueAtTime(f0, t0);
    if (opts.freqMid !== undefined && Number.isFinite(opts.freqMid)) {
      const fMid = Math.max(30, opts.freqMid);
      filter.frequency.exponentialRampToValueAtTime(fMid, t0 + dur * 0.42);
      const fEnd = Math.max(30, opts.freqTo ?? f0);
      filter.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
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
    env.connect(dest);

    const maxOffset = Math.max(0, this.whiteNoiseBuffer.duration - 0.1);
    const offset = Math.random() * maxOffset;
    src.start(t0, offset);
    src.stop(t0 + dur + 0.02);
  }

  private brassBellNote(
    ctx: AudioContext,
    dest: AudioNode,
    startAt: number,
    freq: number,
    dur: number,
    gain: number,
  ): void {
    const t0 = Math.max(0, startAt);

    // Warm holiday brass layer (lowpass-filtered sawtooth + triangle body)
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4800, freq * 5.2), t0);
    lp.frequency.exponentialRampToValueAtTime(
      Math.max(600, freq * 2.1),
      t0 + dur,
    );
    lp.Q.setValueAtTime(1.1, t0);
    lp.connect(dest);

    this.tone(ctx, lp, t0, {
      type: 'sawtooth',
      freq,
      dur,
      gain: gain * 0.45,
      attack: 0.012,
    });
    this.tone(ctx, lp, t0, {
      type: 'triangle',
      freq: freq * 1.002,
      dur,
      gain: gain * 0.52,
      attack: 0.008,
    });

    // Sparkling holiday bell harmonic overtone
    this.tone(ctx, dest, t0, {
      type: 'sine',
      freq: freq * 2,
      dur: dur * 0.72,
      gain: gain * 0.24,
      attack: 0.003,
    });
  }

  // ==========================================================================
  // SESSION 15B: 3-TIER SOUND DESIGN ENGINE PUBLIC BRIDGE
  // ==========================================================================

  updateAmbience(state: StadiumAmbienceState, dt = 1 / 60): void {
    this.soundDesign.updateAmbience(state, dt);
  }

  setAmbiencePaused(paused: boolean): void {
    this.soundDesign.setExternalPauseLock(paused);
  }

  playStadiumRoarPreview(): void {
    this.soundDesign.playStadiumRoarPreview();
  }

  playIceTileSkim(): void {
    this.soundDesign.playIceTileSkim();
  }

  playSnowTrenchScrape(): void {
    this.soundDesign.playSnowTrenchScrape();
  }

  playSolarMeltLaunchWhoosh(): void {
    this.soundDesign.playSolarMeltWhoosh(true);
  }

  playMarimbaClick(pitchStep?: number): void {
    this.soundDesign.playMarimbaClick(pitchStep);
  }

  playVictoryBrassFanfare(): void {
    this.duckMusic(0.36, 1.45);
    this.soundDesign.playVictoryBrassFanfare();
  }

  // ==========================================================================
  // 1. UI NAVIGATION & PRIMARY CTA SFX
  // ==========================================================================

  /**
   * Carousel Tap (< / > / pagination dot / swipe change):
   * Crisp pitched pop — triangle/sine short pitch-drop envelope 420 Hz -> 260 Hz over 55ms.
   */
  /**
   * Session 7B SFX Volume Slider Live Preview Chime:
   * Subtle crisp bell chime routed cleanly through sfxGain so dragging or
   * releasing the SFX VOLUME slider lets the player hear the exact SFX level.
   */
  playSfxTestChime(throttleMs = 0): void {
    const nowMs =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (throttleMs > 0 && nowMs - this.lastSfxPreviewMs < throttleMs) {
      return;
    }
    this.unlock();
    const v = this.prepareVoice('sfx_test_chime', Math.max(90, throttleMs));
    if (!v) return;
    this.lastSfxPreviewMs = nowMs;
    const jitter = this.vary(0.012);
    this.tone(v.ctx, v.out, v.now, {
      type: 'sine',
      freq: 880 * jitter,
      dur: 0.085,
      gain: 0.19,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, v.now + 0.036, {
      type: 'triangle',
      freq: 1318.51 * jitter,
      dur: 0.145,
      gain: 0.16,
      attack: 0.002,
    });
  }

  playCarouselTap(pitchStep?: number): void {
    // Session 15B Tier 3: Warm wooden marimba UI click
    this.soundDesign.playMarimbaClick(pitchStep);
  }

  /**
   * Primary CTA Tap (TAP TO KICK OFF, RESUME, PLAY AGAIN, NEXT MATCH, toggles):
   * Warm wooden marimba knock layered with an ascending holiday chime (C5 -> G5).
   */
  playPrimaryCtaChime(): void {
    this.soundDesign.playMarimbaClick(3);
    const v = this.prepareVoice('sfx_primary_cta', 90);
    if (!v) return;
    const notes = [523.25, 783.99]; // C5 -> G5
    notes.forEach((freq, idx) => {
      const t = v.now + idx * 0.062;
      const dur = idx === 0 ? 0.155 : 0.24;
      this.tone(v.ctx, v.out, t, {
        type: 'sine',
        freq,
        dur,
        gain: 0.18,
        attack: 0.004,
      });
      this.tone(v.ctx, v.out, t, {
        type: 'triangle',
        freq,
        dur: dur * 0.78,
        gain: 0.095,
        attack: 0.003,
      });
      this.tone(v.ctx, v.out, t, {
        type: 'sine',
        freq: freq * 2,
        dur: dur * 0.55,
        gain: 0.06,
        attack: 0.002,
      });
    });
  }

  /**
   * Phase 5A Locker Room Purchase Coin-Chime SFX (onPurchase / playCoinChime):
   * Bright celebratory metallic gold coin chime (B5 -> E6 -> B6 + sparkling
   * crystalline shimmer tail + subtle metallic coin clink transient).
   */
  playCoinChime(): void {
    const v = this.prepareVoice('sfx_coin_chime', 90);
    if (!v) return;
    const t0 = v.now;

    // Tiny crisp metallic coin-clink transient
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.032,
      gain: 0.14,
      filterType: 'highpass',
      freq: 5400,
      q: 1.8,
      attack: 0.001,
    });

    // Classic bright arcade coin leap + sparkling 3rd octave chime: B5 -> E6 -> G#6 -> B6
    const notes: Array<{freq: number; at: number; dur: number; gain: number}> = [
      {freq: 987.77, at: 0.0, dur: 0.13, gain: 0.22},
      {freq: 1318.51, at: 0.068, dur: 0.28, gain: 0.24},
      {freq: 1567.98, at: 0.125, dur: 0.22, gain: 0.15},
      {freq: 1975.53, at: 0.175, dur: 0.36, gain: 0.18},
    ];
    for (const n of notes) {
      this.tone(v.ctx, v.out, t0 + n.at, {
        type: 'sine',
        freq: n.freq,
        dur: n.dur,
        gain: n.gain,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, t0 + n.at, {
        type: 'triangle',
        freq: n.freq,
        dur: n.dur * 0.72,
        gain: n.gain * 0.45,
        attack: 0.002,
      });
      // Sparkling metallic overtone
      this.tone(v.ctx, v.out, t0 + n.at, {
        type: 'sine',
        freq: n.freq * 2,
        dur: n.dur * 0.48,
        gain: n.gain * 0.24,
        attack: 0.0015,
      });
    }
  }

  /**
   * Phase 5A Locker Room Equip Chime SFX:
   * Crisp cloth-snap + bright ascending G5 -> C6 confirmation sparkle.
   */
  playEquipChime(): void {
    const v = this.prepareVoice('sfx_equip_chime', 90);
    if (!v) return;
    const t0 = v.now;
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.036,
      gain: 0.1,
      filterType: 'bandpass',
      freq: 1900,
      freqTo: 950,
      q: 1.5,
      attack: 0.002,
    });
    const notes = [783.99, 1046.5]; // G5 -> C6
    notes.forEach((freq, idx) => {
      const at = t0 + idx * 0.055;
      const dur = idx === 0 ? 0.12 : 0.22;
      this.tone(v.ctx, v.out, at, {
        type: 'sine',
        freq,
        dur,
        gain: 0.19,
        attack: 0.003,
      });
      this.tone(v.ctx, v.out, at, {
        type: 'triangle',
        freq: freq * 2,
        dur: dur * 0.55,
        gain: 0.06,
        attack: 0.002,
      });
    });
  }

  /**
   * Session 5 Pro Striker Skill Upgrade Power-Up Chime SFX:
   * Crisp ascending 5-note harmonic arpeggio scaling slightly higher with level,
   * with an extra gleaming golden octave flourish at MAX LEVEL 10!
   */
  playSkillUpgradeChime(newLevel = 2): void {
    const v = this.prepareVoice('sfx_skill_upgrade', 90);
    if (!v) return;
    const t0 = v.now;
    const lvlPitch = 1 + Math.max(0, Math.min(9, newLevel - 2)) * 0.022;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]; // C5 E5 G5 C6 E6
    notes.forEach((baseHz, i) => {
      const at = t0 + i * 0.052;
      const freq = baseHz * lvlPitch;
      const dur = i === notes.length - 1 ? 0.34 : 0.16;
      this.tone(v.ctx, v.out, at, {
        type: 'sine',
        freq,
        dur,
        gain: 0.19,
        attack: 0.003,
      });
      this.tone(v.ctx, v.out, at, {
        type: 'triangle',
        freq: freq * 1.5,
        dur: dur * 0.65,
        gain: 0.075,
        attack: 0.002,
      });
    });
    if (newLevel >= 10) {
      const maxAt = t0 + 0.28;
      this.brassBellNote(v.ctx, v.out, maxAt, 1046.5, 0.44, 0.16);
      this.tone(v.ctx, v.out, maxAt + 0.04, {
        type: 'sine',
        freq: 2093.0,
        dur: 0.42,
        gain: 0.12,
        attack: 0.003,
      });
    }
  }

  /**
   * Phase 5A Insufficient Gold Muted Buzz SFX:
   * Crisp low muted double-pulse buzz when player taps a locked item without enough Gold.
   */
  playInsufficientGoldBuzz(): void {
    const v = this.prepareVoice('sfx_insufficient_gold', 120);
    if (!v) return;
    const t0 = v.now;
    const lp = v.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(480, t0);
    lp.Q.setValueAtTime(1.0, t0);
    lp.connect(v.out);

    [0, 0.095].forEach((offset, idx) => {
      const baseHz = idx === 0 ? 168 : 138;
      this.tone(v.ctx, lp, t0 + offset, {
        type: 'sawtooth',
        freq: baseHz,
        freqTo: baseHz * 0.88,
        dur: 0.085,
        gain: 0.22,
        attack: 0.004,
      });
      this.tone(v.ctx, lp, t0 + offset, {
        type: 'triangle',
        freq: baseHz * 0.5,
        dur: 0.09,
        gain: 0.16,
        attack: 0.004,
      });
    });
  }

  // ==========================================================================
  // 2. AIMING / SPLINE DRAWING TICKS
  // ==========================================================================

  resetSplineTickThrottle(): void {
    this.lastSplineTickMs = 0;
  }

  /**
   * Rate-limited (throttled ~52ms) pitch-rising snow-sparkle ticks as the player
   * traces their curved spline toward the goal.
   */
  playSplineTick(lengthNorm: number, curvatureNorm: number): void {
    const nowMs =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastSplineTickMs < 90) return;
    const v = this.prepareVoice('sfx_spline_tick', 90);
    if (!v) return;
    this.lastSplineTickMs = nowMs;

    const lenN = clampNum(lengthNorm, 0, 1);
    const curvN = clampNum(curvatureNorm, 0, 1);
    // Smoothly climbing snow-sparkle frequency from ~640 Hz to ~1540 Hz
    const baseFreq = (640 + lenN * 580 + curvN * 320) * this.vary(0.015);

    this.tone(v.ctx, v.out, v.now, {
      type: 'sine',
      freq: baseFreq,
      freqTo: baseFreq * 1.12,
      dur: 0.044,
      gain: 0.1,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, v.now, {
      type: 'triangle',
      freq: baseFreq * 1.5,
      dur: 0.032,
      gain: 0.045,
      attack: 0.002,
    });
    // Tiny frosty snow-crystal brush
    this.filteredNoise(v.ctx, v.out, v.now, {
      dur: 0.022,
      gain: 0.04,
      filterType: 'highpass',
      freq: 4600,
      q: 1.4,
      attack: 0.002,
    });
  }

  // ==========================================================================
  // 3. KICKS, CURVES, VOLLEYS & FIREBALL FEVER
  // ==========================================================================

  /**
   * Kick Thump (onKick):
   * Punchy deep boot-impact thump (sine sweep 110 Hz -> 42 Hz over ~120ms)
   * layered with a tight low-passed snow-thud burst.
   * Automatically layers Bicycle Volley acrobatic snap & Fireball Fever flames!
   */
  playKickThump(
    shotType: AudioShotType,
    power: number,
    isFireball = false,
  ): void {
    const p = clampNum(power, 0.3, 1.0);
    // Session 15B Tier 2: Crisp 90Hz Snowball Kick + snow crunch scaled across 30%..100% power
    this.soundDesign.playSnowballKick(p, shotType);

    // Extra crisp acrobatic volley snap when Bicycle Kick connects
    if (shotType === 'BICYCLE_KICK') {
      this.playVolleyAcrobaticSnap();
    }

    // Fireball Fever blazing flame sweep + crackling ember sparks
    if (isFireball) {
      this.playFireballFlameSweep(p);
    }
  }

  /**
   * Aerodynamic Curve Whoosh (onCurveWhoosh):
   * Bandpass-filtered white-noise sweep whose center frequency rises with shot
   * speed and spline curvature.
   */
  playCurveWhoosh(spinMagnitude: number, speedNorm = 0.7): void {
    const v = this.prepareVoice('sfx_curve_whoosh', 120);
    if (!v) return;
    const spinN = clampNum(Math.abs(spinMagnitude) / 10, 0.15, 1.2);
    const spdN = clampNum(speedNorm, 0.2, 1.0);
    const startFreq = 310 + spdN * 170;
    const peakFreq = 980 + spinN * 780 + spdN * 420;
    const endFreq = 420 + spdN * 140;
    const dur = 0.26 + spinN * 0.08;

    this.filteredNoise(v.ctx, v.out, v.now, {
      dur,
      gain: 0.19 + spinN * 0.09,
      filterType: 'bandpass',
      freq: startFreq,
      freqMid: peakFreq,
      freqTo: endFreq,
      q: 2.6 + spinN * 0.8,
      attack: 0.045,
      holdRatio: 0.12,
    });
  }

  /**
   * Fireball Fever Flame Sweep (streak >= 3):
   * Warm roaring low-mid resonant bandpass noise flame whoosh + crackling
   * high-frequency ember sparks layered over the kick.
   */
  playFireballFlameSweep(power = 0.85): void {
    const v = this.prepareVoice('sfx_fireball_sweep', 140);
    if (!v) return;
    const p = clampNum(power, 0.4, 1.0);

    // Warm roaring low-mid resonant bandpass flame whoosh
    this.filteredNoise(v.ctx, v.out, v.now + 0.008, {
      dur: 0.39,
      gain: 0.3 + p * 0.08,
      filterType: 'bandpass',
      freq: 230,
      freqMid: 680 + p * 180,
      freqTo: 185,
      q: 2.1,
      attack: 0.035,
      holdRatio: 0.22,
    });

    // Warm sub flame body rumble
    this.tone(v.ctx, v.out, v.now + 0.01, {
      type: 'triangle',
      freq: 94,
      freqTo: 48,
      dur: 0.26,
      gain: 0.18,
      attack: 0.015,
    });

    // Crackling high-frequency ember sparks staggered across the flame wake
    const sparkCount = 6;
    for (let i = 0; i < sparkCount; i++) {
      const dt = 0.025 + i * 0.048 + Math.random() * 0.022;
      const crackFreq = 4000 + Math.random() * 3400;
      this.filteredNoise(v.ctx, v.out, v.now + dt, {
        dur: 0.024 + Math.random() * 0.018,
        gain: 0.11 + Math.random() * 0.05,
        filterType: 'highpass',
        freq: crackFreq,
        q: 1.8,
        attack: 0.001,
      });
      this.tone(v.ctx, v.out, v.now + dt, {
        type: 'sine',
        freq: 2400 + Math.random() * 1900,
        freqTo: 1400 + Math.random() * 900,
        dur: 0.032,
        gain: 0.055,
        attack: 0.001,
      });
    }
  }

  /**
   * Subtle holiday bell alert when a 4th-shot Bicycle Volley Cross launches.
   */
  playVolleyCueChime(): void {
    const v = this.prepareVoice('sfx_volley_cue', 120);
    if (!v) return;
    const notes = [783.99, 987.77, 1174.66]; // G5 -> B5 -> D6
    notes.forEach((freq, idx) => {
      this.tone(v.ctx, v.out, v.now + idx * 0.055, {
        type: 'sine',
        freq,
        dur: 0.16,
        gain: 0.13,
        attack: 0.003,
      });
      this.tone(v.ctx, v.out, v.now + idx * 0.055, {
        type: 'triangle',
        freq: freq * 2,
        dur: 0.09,
        gain: 0.045,
        attack: 0.002,
      });
    });
  }

  /**
   * Bicycle Volley Bullet-Time Whoosh:
   * Dramatic downward pitch-bent sub/air bullet-time whoosh when 0.30x
   * DRAG TO VOLLEY! engages.
   */
  playVolleyBulletTimeWhoosh(): void {
    const v = this.prepareVoice('sfx_volley_bullettime', 150);
    if (!v) return;

    // Deep downward pitch-bent sub time-dilation drop
    this.tone(v.ctx, v.out, v.now, {
      type: 'sine',
      freq: 172,
      freqTo: 46,
      dur: 0.36,
      gain: 0.32,
      attack: 0.018,
    });
    this.tone(v.ctx, v.out, v.now, {
      type: 'triangle',
      freq: 344,
      freqTo: 92,
      dur: 0.3,
      gain: 0.11,
      attack: 0.02,
    });

    // Dramatic downward-sweeping air deceleration whoosh
    this.filteredNoise(v.ctx, v.out, v.now, {
      dur: 0.38,
      gain: 0.24,
      filterType: 'bandpass',
      freq: 1950,
      freqTo: 230,
      q: 2.2,
      attack: 0.03,
      holdRatio: 0.15,
    });

    // Subtle crystalline focus chime
    this.tone(v.ctx, v.out, v.now + 0.02, {
      type: 'sine',
      freq: 1046.5,
      freqTo: 783.99,
      dur: 0.24,
      gain: 0.085,
      attack: 0.012,
    });
  }

  /**
   * Extra crisp acrobatic volley snap layered when the Bicycle Kick connects.
   */
  playVolleyAcrobaticSnap(): void {
    const v = this.prepareVoice('sfx_volley_snap', 110);
    if (!v) return;
    const j = this.vary(0.02);

    this.tone(v.ctx, v.out, v.now, {
      type: 'triangle',
      freq: 620 * j,
      freqTo: 155 * j,
      dur: 0.062,
      gain: 0.24,
      attack: 0.001,
    });
    this.filteredNoise(v.ctx, v.out, v.now, {
      dur: 0.072,
      gain: 0.26,
      filterType: 'bandpass',
      freq: 3400 * j,
      freqTo: 960 * j,
      q: 2.0,
      attack: 0.001,
    });
    this.tone(v.ctx, v.out, v.now + 0.012, {
      type: 'sine',
      freq: 1318.51 * j,
      freqTo: 1567.98 * j,
      dur: 0.095,
      gain: 0.11,
      attack: 0.002,
    });
  }

  /**
   * E3-B Teammate Wingman Aim Lock-On Chime:
   * Subtle crisp two-note tick/chime when the player's dragged spline threads
   * through the Wingman's pass-target ring toward goal.
   */
  playWingmanLockTick(): void {
    const v = this.prepareVoice('sfx_wingman_lock', 90);
    if (!v) return;
    const j = this.vary(0.015);
    const t0 = v.now;
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: 880 * j,
      dur: 0.068,
      gain: 0.14,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, t0 + 0.036, {
      type: 'triangle',
      freq: 1318.51 * j,
      dur: 0.115,
      gain: 0.145,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, t0 + 0.036, {
      type: 'sine',
      freq: 2637.02 * j,
      dur: 0.075,
      gain: 0.048,
      attack: 0.0015,
    });
  }

  /**
   * E3-B Teammate Wingman One-Touch Redirect Snap:
   * Crisp acrobatic volley/header redirect impact — tight boot/head thump +
   * airy snap + bright golden harmonic accent as Leg 2 rockets toward goal!
   */
  playWingmanRedirectSnap(isHeader = false): void {
    const v = this.prepareVoice('sfx_wingman_redirect', 110);
    if (!v) return;
    const j = this.vary(0.02);
    const t0 = v.now;

    // Punchy core strike thump (slightly warmer for diving header, sharper for side-volley)
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: (isHeader ? 132 : 124) * j,
      freqTo: (isHeader ? 48 : 42) * j,
      dur: 0.115,
      gain: 0.42,
      attack: 0.0015,
    });

    // Crisp one-touch snap transient
    this.tone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: (isHeader ? 460 : 640) * j,
      freqTo: 150 * j,
      dur: 0.064,
      gain: 0.26,
      attack: 0.001,
    });

    // Aerodynamic redirect whip
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.09,
      gain: 0.28,
      filterType: 'bandpass',
      freq: 3100 * j,
      freqTo: 860 * j,
      q: 1.9,
      attack: 0.001,
    });

    // Bright golden assist spark accent (G5 -> D6)
    this.tone(v.ctx, v.out, t0 + 0.01, {
      type: 'sine',
      freq: 783.99 * j,
      dur: 0.095,
      gain: 0.11,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, t0 + 0.032, {
      type: 'sine',
      freq: 1174.66 * j,
      dur: 0.145,
      gain: 0.12,
      attack: 0.002,
    });
  }

  /**
   * Session 4C Two Pass Team Combo Live Lock Chime:
   * Step 1 lights Ring 1 with an ascending chime; Step 2 lights Ring 2 -> GOAL
   * with a brighter, higher harmonic chord lock!
   */
  playTeamComboLockChime(step: 1 | 2): void {
    const v = this.prepareVoice(`sfx_team_combo_lock_${step}`, 90);
    if (!v) return;
    const j = this.vary(0.012);
    const t0 = v.now;
    if (step === 1) {
      this.tone(v.ctx, v.out, t0, {
        type: 'sine',
        freq: 880 * j, // A5
        dur: 0.075,
        gain: 0.145,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, t0 + 0.036, {
        type: 'triangle',
        freq: 1318.51 * j, // E6
        dur: 0.125,
        gain: 0.15,
        attack: 0.002,
      });
      return;
    }

    // Step 2: Higher harmonic chain lock (E6 -> A6 -> C#7 sparkle)
    const freqs = [1318.51, 1760.0, 2217.46];
    freqs.forEach((f, idx) => {
      const at = t0 + idx * 0.034;
      this.tone(v.ctx, v.out, at, {
        type: idx === 1 ? 'triangle' : 'sine',
        freq: f * j,
        dur: idx === 2 ? 0.18 : 0.11,
        gain: idx === 2 ? 0.14 : 0.155,
        attack: 0.002,
      });
    });
  }

  /**
   * Session 4C Touch 2 Lofted Aerial Cross Pass Chime (Teammate 1 -> Teammate 2):
   * Crisp side-foot pass contact + airy upward arc sweep + bright golden chime.
   */
  playLoftedCrossPass(): void {
    const v = this.prepareVoice('sfx_lofted_cross', 110);
    if (!v) return;
    const j = this.vary(0.018);
    const t0 = v.now;

    // Crisp side-foot lofted pass pop
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: 165 * j,
      freqTo: 62 * j,
      dur: 0.095,
      gain: 0.34,
      attack: 0.0015,
    });
    this.tone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: 520 * j,
      freqTo: 210 * j,
      dur: 0.055,
      gain: 0.2,
      attack: 0.001,
    });

    // Airy upward loft cross swoosh
    this.filteredNoise(v.ctx, v.out, t0 + 0.006, {
      dur: 0.18,
      gain: 0.2,
      filterType: 'bandpass',
      freq: 620 * j,
      freqMid: 1950 * j,
      freqTo: 980 * j,
      q: 2.1,
      attack: 0.018,
      holdRatio: 0.14,
    });

    // Bright ascending pass chime (A5 -> E6)
    this.tone(v.ctx, v.out, t0 + 0.008, {
      type: 'sine',
      freq: 880 * j,
      dur: 0.11,
      gain: 0.13,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, t0 + 0.042, {
      type: 'triangle',
      freq: 1318.51 * j,
      dur: 0.16,
      gain: 0.135,
      attack: 0.002,
    });
  }

  /**
   * Session 4C Touch 3 Aerial Finish Snap (Teammate 2 Diving Header or Scissor Volley):
   * Higher harmonic impact chime + punchy strike thump + radiant shimmer!
   */
  playAerialComboFinishSnap(
    style: 'DIVING_HEADER' | 'SCISSOR_VOLLEY',
  ): void {
    const v = this.prepareVoice('sfx_aerial_finish', 110);
    if (!v) return;
    const j = this.vary(0.018);
    const t0 = v.now;
    const isHeader = style === 'DIVING_HEADER';

    // Heavy aerial strike punch
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: (isHeader ? 148 : 134) * j,
      freqTo: (isHeader ? 46 : 38) * j,
      dur: 0.13,
      gain: 0.45,
      attack: 0.0015,
    });

    // Crisp whip/header snap transient
    this.tone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: (isHeader ? 540 : 760) * j,
      freqTo: 165 * j,
      dur: 0.072,
      gain: 0.28,
      attack: 0.001,
    });

    // Dynamic air whip burst
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.105,
      gain: 0.3,
      filterType: 'bandpass',
      freq: (isHeader ? 2600 : 3500) * j,
      freqTo: 820 * j,
      q: 1.9,
      attack: 0.001,
    });

    // Higher harmonic Team Combo golden finish chord (C6 -> E6 -> G6 -> C7)
    const chord = [1046.5, 1318.51, 1567.98, 2093.0];
    chord.forEach((f, idx) => {
      const at = t0 + 0.008 + idx * 0.024;
      this.tone(v.ctx, v.out, at, {
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        freq: f * j,
        dur: idx === 3 ? 0.24 : 0.14,
        gain: idx === 3 ? 0.13 : 0.12,
        attack: 0.002,
      });
    });
  }

  /**
   * Session 6A Candy Cane Bounce Bumper SFX:
   * Playful elastic spring boing sweep + glossy peppermint pop + bright two-note candy chime!
   */
  playBumperBounce(): void {
    // Session 15B Tier 2: Elastic FM spring-pitch Candy Cane Bumper Boing
    this.soundDesign.playBumperBoing();
  }

  /**
   * Session 6A + 15B Aurora Warp Portal Shimmer SFX:
   * Ethereal dual-detuned frequency-swept harmonic shimmer!
   */
  playPortalWarp(): void {
    this.soundDesign.playAuroraPortalShimmer();
  }

  /**
   * Session 9 + 15B Frost Freeze Crystalline Bell Cascade SFX:
   */
  playFrostFreeze(): void {
    this.soundDesign.playFrostFreezeCascade();
  }

  /**
   * Session 9 + 15B Solar Melt Warm Flame Whoosh & Snowman Melt SFX:
   */
  playSolarMelt(): void {
    this.soundDesign.playSolarMeltWhoosh(false);
  }

  /**
   * Session 9 + 15B STEAM NOVA 3X! Dual Vapor Hiss + Warm Chord Bloom SFX:
   */
  playSteamNova(): void {
    this.soundDesign.playSteamNovaVapor();
  }

  /**
   * Session 10 One Touch Volley Pass Chime SFX:
   * Crisp electric cyan-gold volley snap layered with a bright ascending pass chime!
   */
  playPassChime(): void {
    this.playWingmanRedirectSnap(false);
    const v = this.prepareVoice('sfx_pass_chime', 110);
    if (!v) return;
    const j = this.vary(0.015);
    const t0 = v.now;
    const chime = [1046.5, 1318.51, 1567.98]; // C6 -> E6 -> G6
    chime.forEach((freq, idx) => {
      this.tone(v.ctx, v.out, t0 + 0.014 + idx * 0.032, {
        type: idx === 1 ? 'triangle' : 'sine',
        freq: freq * j,
        dur: idx === 2 ? 0.22 : 0.12,
        gain: 0.125,
        attack: 0.002,
      });
    });
  }

  /**
   * Session 10 Wingman Spirit Gust Wind-Chime Whoosh SFX:
   * Swirling cyan vortex bandpass wind sweep layered with shimmering crystalline wind chimes!
   */
  playSpiritGust(): void {
    const v = this.prepareVoice('sfx_spirit_gust', 140);
    if (!v) return;
    const j = this.vary(0.018);
    const t0 = v.now;

    // 1. Swirling cyan vortex wind whoosh
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.42,
      gain: 0.28,
      filterType: 'bandpass',
      freq: 420 * j,
      freqMid: 2350 * j,
      freqTo: 920 * j,
      q: 2.8,
      attack: 0.025,
      holdRatio: 0.2,
    });

    // 2. Smooth airy harmonic glide lifting the ball's curve
    this.tone(v.ctx, v.out, t0 + 0.008, {
      type: 'sine',
      freq: 523.25 * j,
      freqTo: 1046.5 * j,
      dur: 0.26,
      gain: 0.16,
      attack: 0.012,
    });

    // 3. Shimmering alpine wind-chime triad (E6 -> B6 -> E7 -> G#7)
    const chimes = [1318.51, 1975.53, 2637.02, 3322.44];
    chimes.forEach((freq, idx) => {
      const at = t0 + 0.02 + idx * 0.038;
      this.tone(v.ctx, v.out, at, {
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        freq: freq * j,
        dur: 0.28 - idx * 0.02,
        gain: 0.13 - idx * 0.014,
        attack: 0.002,
      });
    });
  }

  /**
   * Session 10 TWIN FIREBALL STRIKE! Dual-Element Super Launch SFX:
   * Deep thunderous power launch + simultaneous Frost crystal shimmer & blazing Solar flame roar!
   */
  playTwinFireball(): void {
    const v = this.prepareVoice('sfx_twin_fireball', 180);
    if (!v) return;
    const j = this.vary(0.014);
    const t0 = v.now;

    // 1. Heavy dual-core sub launch punch
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: 144 * j,
      freqTo: 36 * j,
      dur: 0.24,
      gain: 0.44,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: 288 * j,
      freqTo: 72 * j,
      dur: 0.14,
      gain: 0.22,
      attack: 0.002,
    });

    // 2. Blazing solar flame roar sweep
    this.filteredNoise(v.ctx, v.out, t0 + 0.006, {
      dur: 0.48,
      gain: 0.34,
      filterType: 'bandpass',
      freq: 260 * j,
      freqMid: 960 * j,
      freqTo: 240 * j,
      q: 1.9,
      attack: 0.02,
      holdRatio: 0.26,
    });

    // 3. Crystalline frost crackle highpass shimmer
    this.filteredNoise(v.ctx, v.out, t0 + 0.01, {
      dur: 0.24,
      gain: 0.2,
      filterType: 'highpass',
      freq: 4800 * j,
      freqTo: 2600 * j,
      q: 1.6,
      attack: 0.003,
    });

    // 4. Soaring dual-element synergy launch chord (C5 -> G5 -> C6 -> E6 -> G6 -> C7)
    const synergyChord = [523.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0];
    synergyChord.forEach((freq, idx) => {
      const at = t0 + 0.018 + idx * 0.036;
      const isLast = idx === synergyChord.length - 1;
      this.tone(v.ctx, v.out, at, {
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        freq: freq * j,
        dur: isLast ? 0.52 : 0.24,
        gain: isLast ? 0.2 : 0.15,
        attack: 0.002,
      });
    });
  }

  // ==========================================================================
  // 4. IMPACTS, HAZARDS, KEEPER, ORNAMENTS & GOALS
  // ==========================================================================

  /**
   * Goalpost / Crossbar Metallic Clang (onPostHit):
   * Authentic metallic CLANG! using inharmonic FM + dual-detuned high-Q
   * resonant partials (~620 Hz, ~1185 Hz, ~1790 Hz) with exponential metallic decay.
   */
  playMetallicPostClang(impactSpeed = 16): void {
    // Session 15B Tier 2: Resonant 620Hz + 1180Hz metallic goalpost & crossbar clang
    this.soundDesign.playMetalClang(clampNum(impactSpeed / 20, 0.55, 1.2));
  }

  /**
   * Top-Corner Ornament / 2027 Golden Bell Smash:
   * Sparkling glass/bell chime (bright high-frequency FM/bell partials +
   * shimmering crystalline arpeggio tinkle).
   */
  playOrnamentBellSmash(kind: CornerTargetAudioKind = 'ORNAMENT'): void {
    const v = this.prepareVoice(`sfx_ornament_${kind}`, 110);
    if (!v) return;
    const t0 = v.now;
    const isBell = kind === 'GOLDEN_BELL';

    // 1. Bright FM glass / golden bell strike body
    const baseHz = isBell ? 1567.98 : 2093.0; // G6 bell vs C7 glass ornament
    const carrier = v.ctx.createOscillator();
    if (!this.tryAcquireSfxVoice(0.6, carrier)) return;
    const mod = v.ctx.createOscillator();
    const modGain = v.ctx.createGain();
    const env = v.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(baseHz, t0);
    mod.type = 'sine';
    mod.frequency.setValueAtTime(baseHz * (isBell ? 2.41 : 2.76), t0);

    modGain.gain.setValueAtTime(isBell ? 420 : 560, t0);
    modGain.gain.exponentialRampToValueAtTime(2.0, t0 + 0.16);

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(0.24, t0 + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + (isBell ? 0.56 : 0.42));

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(v.out);

    carrier.start(t0);
    mod.start(t0);
    carrier.stop(t0 + 0.6);
    mod.stop(t0 + 0.6);

    // 2. Crisp glass-shard burst on ornament smash (or bright bell ring harmonics)
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: isBell ? 0.08 : 0.15,
      gain: isBell ? 0.12 : 0.22,
      filterType: 'highpass',
      freq: isBell ? 5200 : 4200,
      freqTo: 2400,
      q: 1.8,
      attack: 0.001,
    });

    // 3. Shimmering crystalline arpeggio tinkle
    const arpeggio = isBell
      ? [1567.98, 1975.53, 2349.32, 3135.96, 3951.07, 4698.63]
      : [2093.0, 2637.02, 3135.96, 3520.0, 4186.01, 5274.04];

    arpeggio.forEach((freq, i) => {
      const dt = 0.015 + i * 0.036;
      const jitter = this.vary(0.015);
      this.tone(v.ctx, v.out, t0 + dt, {
        type: i % 2 === 0 ? 'sine' : 'triangle',
        freq: freq * jitter,
        dur: 0.22 - i * 0.014,
        gain: 0.115 - i * 0.01,
        attack: 0.002,
      });
    });
  }

  /**
   * Hazard / Keeper Hit Snow Crunch (onSave / hazard block):
   * Tactile filtered-noise snow crunch + soft mid-low thud across Snowman Defenders,
   * Candy-Cane Wall, Gift-Box Drones, Giant Snowballs, and Goalkeeper saves/parries.
   */
  playSnowCrunch(
    kind: HazardImpactKind = 'KEEPER',
    isTipParry = false,
  ): void {
    const v = this.prepareVoice(`sfx_snow_crunch_${kind}`, 110);
    if (!v) return;
    const t0 = v.now;
    const j = this.vary(0.03);

    // 1. Soft mid-low physical thud
    const thudStart =
      kind === 'GIANT_SNOWBALL' ? 98 : kind === 'WALL' ? 148 : 126;
    const thudEnd = kind === 'GIANT_SNOWBALL' ? 36 : 48;
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: thudStart * j,
      freqTo: thudEnd * j,
      dur: kind === 'GIANT_SNOWBALL' ? 0.15 : 0.115,
      gain: kind === 'GIANT_SNOWBALL' ? 0.34 : 0.28,
      attack: 0.002,
    });

    // 2. Tactile two-stage packed-snow crunch (bandpass + icy upper grit)
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.125,
      gain: 0.28,
      filterType: 'bandpass',
      freq: 1050 * j,
      freqMid: 2150 * j,
      freqTo: 620 * j,
      q: 1.5,
      attack: 0.003,
      holdRatio: 0.18,
    });
    this.filteredNoise(v.ctx, v.out, t0 + 0.022, {
      dur: 0.085,
      gain: 0.16,
      filterType: 'highpass',
      freq: 2900 * j,
      freqTo: 1600 * j,
      q: 1.2,
      attack: 0.002,
    });

    // 3. Subtle hazard-specific tactile signature layer
    if (kind === 'KEEPER' && isTipParry) {
      // Crisp padded glove-tip slap
      this.tone(v.ctx, v.out, t0, {
        type: 'triangle',
        freq: 310 * j,
        freqTo: 95 * j,
        dur: 0.055,
        gain: 0.22,
        attack: 0.001,
      });
      this.filteredNoise(v.ctx, v.out, t0, {
        dur: 0.05,
        gain: 0.18,
        filterType: 'bandpass',
        freq: 1750,
        q: 2.2,
        attack: 0.001,
      });
    } else if (kind === 'WALL') {
      // Crisp Candy-Cane shield knock
      this.tone(v.ctx, v.out, t0, {
        type: 'triangle',
        freq: 410 * j,
        freqTo: 165 * j,
        dur: 0.075,
        gain: 0.2,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, t0 + 0.005, {
        type: 'sine',
        freq: 820 * j,
        dur: 0.085,
        gain: 0.1,
        attack: 0.002,
      });
    } else if (kind === 'DRONE') {
      // Hollow festive gift-box pop + ribbon whirl
      this.tone(v.ctx, v.out, t0, {
        type: 'triangle',
        freq: 330 * j,
        freqTo: 130 * j,
        dur: 0.085,
        gain: 0.2,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, t0 + 0.025, {
        type: 'sine',
        freq: 740 * j,
        freqTo: 510 * j,
        dur: 0.07,
        gain: 0.09,
        attack: 0.002,
      });
    }
  }

  /**
   * Extra fiery smash-through burst when Fireball Fever blasts straight through
   * Sliding Snowman Defenders or Candy-Cane Free-Kick Walls without deflecting!
   */
  playFireballSmashThrough(isCandyWall = false): void {
    const v = this.prepareVoice('sfx_fireball_smash', 110);
    if (!v) return;
    const t0 = v.now;

    // Layer tactile snow crunch underneath
    this.playSnowCrunch(isCandyWall ? 'WALL' : 'SNOWMAN', false);

    // Heavy fiery blast punch
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: 122,
      freqTo: 36,
      dur: 0.18,
      gain: 0.36,
      attack: 0.002,
    });

    // Roaring flame smash burst
    this.filteredNoise(v.ctx, v.out, t0 + 0.005, {
      dur: 0.34,
      gain: 0.32,
      filterType: 'bandpass',
      freq: 290,
      freqMid: 840,
      freqTo: 190,
      q: 1.9,
      attack: 0.015,
      holdRatio: 0.22,
    });

    // Shattering candy/ember crackle shower
    for (let i = 0; i < 5; i++) {
      const dt = 0.015 + i * 0.042;
      this.filteredNoise(v.ctx, v.out, t0 + dt, {
        dur: 0.03,
        gain: 0.14,
        filterType: 'highpass',
        freq: 3600 + i * 550,
        q: 1.5,
        attack: 0.001,
      });
      if (isCandyWall) {
        this.tone(v.ctx, v.out, t0 + dt, {
          type: 'triangle',
          freq: (1180 + i * 240) * this.vary(0.04),
          dur: 0.065,
          gain: 0.08,
          attack: 0.001,
        });
      }
    }
  }

  /**
   * Smooth sweeping high-mid filtered noise burst timed to goal net ripple impact.
   */
  playNetSwish(impactSpeed = 14): void {
    // Session 15B Tier 2: Crisp layered nylon net flutter & tension snap
    const nowMs =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastNetSwishMs < 110) return;
    this.lastNetSwishMs = nowMs;
    this.soundDesign.playNetSwish(clampNum(impactSpeed / 16, 0.55, 1.2));
  }

  /**
   * Warm formant-filtered layered stadium crowd cheer swell.
   */
  private playCrowdCheer(durationSec = 1.05, intensity = 1.0): void {
    const v = this.prepareVoice();
    if (!v) return;
    const t0 = v.now + 0.04;
    const dur = clampNum(durationSec, 0.55, 2.1);
    const scale = clampNum(intensity, 0.6, 1.35);

    // Lower vocal crowd formant (~660 Hz -> 780 Hz -> 590 Hz)
    this.filteredNoise(v.ctx, v.out, t0, {
      dur,
      gain: 0.18 * scale,
      filterType: 'bandpass',
      freq: 640,
      freqMid: 820,
      freqTo: 560,
      q: 1.45,
      attack: 0.14,
      holdRatio: 0.34,
    });

    // Upper vocal crowd excitement formant (~1380 Hz -> 1680 Hz -> 1150 Hz)
    this.filteredNoise(v.ctx, v.out, t0 + 0.025, {
      dur: dur * 0.94,
      gain: 0.15 * scale,
      filterType: 'bandpass',
      freq: 1320,
      freqMid: 1720,
      freqTo: 1120,
      q: 1.8,
      attack: 0.16,
      holdRatio: 0.3,
    });

    // Airy stadium applause/cheer shimmer (~2700 Hz)
    this.filteredNoise(v.ctx, v.out, t0 + 0.05, {
      dur: dur * 0.85,
      gain: 0.075 * scale,
      filterType: 'bandpass',
      freq: 2650,
      freqTo: 1900,
      q: 1.2,
      attack: 0.18,
      holdRatio: 0.25,
    });
  }

  /**
   * Goal Sequence (onGoal / onTopBin):
   * Layered net swish + warm formant-filtered stadium crowd cheer + crisp
   * triumphant 4-note Goal Fanfare (C5 -> E5 -> G5 -> C6 holiday brass/bell chord).
   */
  playGoalSequence(
    streak = 1,
    isDeflection = false,
    isSpecialTopBin = false,
  ): void {
    const v = this.prepareVoice('sfx_goal_sequence', 180);
    if (!v) return;

    // Gently duck procedural chiptune for ~0.9s so the 4-note Goal Fanfare & crowd cheer pop crisply
    this.duckMusic(0.42, 0.92);

    // 1. Net swish (if not already fired on immediate net-ripple contact)
    this.playNetSwish(isSpecialTopBin ? 18 : 14);

    // 2. Stadium crowd cheer swell
    const cheerIntensity = 0.9 + Math.min(0.35, streak * 0.07) + (isSpecialTopBin ? 0.15 : 0);
    this.playCrowdCheer(isSpecialTopBin ? 1.25 : 1.0, cheerIntensity);

    // 3. Triumphant 4-note Goal Fanfare: C5 -> E5 -> G5 -> C6
    const t0 = v.now + 0.035;
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    const step = 0.088;

    fanfare.forEach((freq, idx) => {
      const isFinal = idx === fanfare.length - 1;
      const noteAt = t0 + idx * step;
      const dur = isFinal ? 0.46 : 0.15;
      this.brassBellNote(v.ctx, v.out, noteAt, freq, dur, isFinal ? 0.2 : 0.155);
    });

    // Warm C-major holiday harmony chord supporting the final C6 peak
    const chordAt = t0 + 3 * step;
    this.brassBellNote(v.ctx, v.out, chordAt, 523.25, 0.44, 0.11);
    this.brassBellNote(v.ctx, v.out, chordAt, 659.25, 0.44, 0.11);
    this.brassBellNote(v.ctx, v.out, chordAt, 783.99, 0.44, 0.11);

    // Extra sparkling bell flourish on Top-Bin, Trick-Shot, Deflection, or Fireball streak!
    if (isSpecialTopBin || isDeflection || streak >= 3) {
      this.tone(v.ctx, v.out, chordAt + 0.05, {
        type: 'sine',
        freq: 1318.51, // E6
        dur: 0.28,
        gain: 0.1,
        attack: 0.003,
      });
      this.tone(v.ctx, v.out, chordAt + 0.11, {
        type: 'sine',
        freq: 1567.98, // G6
        dur: 0.34,
        gain: 0.105,
        attack: 0.003,
      });
    }
  }

  /**
   * Blazing Fireball Fever ignition stinger (triggered upon reaching 3-goal streak).
   */
  playFireballIgnite(): void {
    const v = this.prepareVoice('sfx_fireball_ignite', 160);
    if (!v) return;
    const t0 = v.now + 0.18;

    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.32,
      gain: 0.22,
      filterType: 'bandpass',
      freq: 260,
      freqMid: 920,
      freqTo: 240,
      q: 2.0,
      attack: 0.03,
    });
    const igniteNotes = [783.99, 987.77, 1174.66, 1567.98]; // G5 B5 D6 G6
    igniteNotes.forEach((freq, i) => {
      this.tone(v.ctx, v.out, t0 + i * 0.055, {
        type: 'triangle',
        freq,
        dur: 0.2,
        gain: 0.12,
        attack: 0.003,
      });
    });
  }

  /**
   * Celebratory flourish on Stage Advance (or compact Endless Keeper Level-Up cue).
   */
  playStageAdvanceFanfare(compact = false): void {
    const v = this.prepareVoice('sfx_stage_advance', 180);
    if (!v) return;
    const t0 = v.now;

    if (compact) {
      const notes = [659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        this.brassBellNote(v.ctx, v.out, t0 + i * 0.07, freq, 0.2, 0.14);
      });
      return;
    }

    this.duckMusic(0.45, 0.95);
    this.playCrowdCheer(1.15, 0.95);
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5]; // C5 D5 E5 G5 C6
    notes.forEach((freq, i) => {
      const isLast = i === notes.length - 1;
      this.brassBellNote(
        v.ctx,
        v.out,
        t0 + i * 0.075,
        freq,
        isLast ? 0.55 : 0.16,
        isLast ? 0.21 : 0.15,
      );
    });
    const chordAt = t0 + (notes.length - 1) * 0.075;
    this.brassBellNote(v.ctx, v.out, chordAt, 659.25, 0.52, 0.11);
    this.brassBellNote(v.ctx, v.out, chordAt, 783.99, 0.52, 0.11);
    this.tone(v.ctx, v.out, chordAt + 0.08, {
      type: 'sine',
      freq: 2093.0,
      dur: 0.38,
      gain: 0.09,
      attack: 0.004,
    });
  }

  /**
   * Grand celebratory flourish for the 2027 Holiday Cup Championship Trophy Lift!
   */
  playChampionshipTrophyFanfare(): void {
    const v = this.prepareVoice('sfx_trophy_fanfare', 220);
    if (!v) return;
    const t0 = v.now;

    // Duck soundtrack cleanly underneath the grand 2027 Holiday Cup Ascending Brass Fanfare
    this.duckMusic(0.32, 1.75);

    // Big roaring championship crowd cheer
    this.playCrowdCheer(1.95, 1.3);

    // Session 15B Tier 3: Triumphant polyphonic ascending brass chord fanfare
    this.soundDesign.playVictoryBrassFanfare();

    // Celebratory firework pop + sparkling sleigh-bell cascade
    [0.36, 0.72, 1.08].forEach((offset, idx) => {
      this.filteredNoise(v.ctx, v.out, t0 + offset, {
        dur: 0.14,
        gain: 0.15,
        filterType: 'bandpass',
        freq: 1600 + idx * 450,
        freqTo: 420,
        q: 1.5,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, t0 + offset + 0.02, {
        type: 'sine',
        freq: 2093 + idx * 520,
        dur: 0.24,
        gain: 0.08,
        attack: 0.003,
      });
    });
  }

  /**
   * Sparkling victory chime when the Victory Summary overlay appears.
   */
  playVictorySummaryChime(): void {
    const v = this.prepareVoice('sfx_victory_summary', 160);
    if (!v) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.tone(v.ctx, v.out, v.now + i * 0.06, {
        type: 'sine',
        freq,
        dur: 0.36,
        gain: 0.14,
        attack: 0.004,
      });
      this.tone(v.ctx, v.out, v.now + i * 0.06, {
        type: 'triangle',
        freq: freq * 2,
        dur: 0.22,
        gain: 0.045,
        attack: 0.003,
      });
    });
  }

  /**
   * Soft downward airy miss swoosh when a shot goes wide/over.
   */
  playMissSwoosh(): void {
    const v = this.prepareVoice('sfx_miss_swoosh', 120);
    if (!v) return;
    this.tone(v.ctx, v.out, v.now, {
      type: 'triangle',
      freq: 310,
      freqTo: 155,
      dur: 0.22,
      gain: 0.16,
      attack: 0.008,
    });
    this.filteredNoise(v.ctx, v.out, v.now, {
      dur: 0.2,
      gain: 0.11,
      filterType: 'bandpass',
      freq: 920,
      freqTo: 320,
      q: 1.8,
      attack: 0.02,
    });
  }

  /**
   * E4 Broadcast Instant Replay Transition Swoosh:
   * Crisp televised broadcast replay sting (gentle airy swoosh + soft crystalline chime).
   */
  playReplayTransitionWhoosh(): void {
    const v = this.prepareVoice('sfx_replay_transition', 140);
    if (!v) return;
    const t0 = v.now;
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.24,
      gain: 0.16,
      filterType: 'bandpass',
      freq: 420,
      freqMid: 1850,
      freqTo: 620,
      q: 2.0,
      attack: 0.03,
      holdRatio: 0.14,
    });
    this.tone(v.ctx, v.out, t0 + 0.02, {
      type: 'sine',
      freq: 783.99,
      freqTo: 1046.5,
      dur: 0.16,
      gain: 0.085,
      attack: 0.008,
    });
  }

  /**
   * Session 1 Moving 2X Multiplier Ring Chime:
   * Shimmering golden bell/ring chime (ascending harmonic glissando + metallic
   * overtone shimmer; extra octave sparkle when stacking into a 4X MEGA GOAL!).
   */
  playRingBonusChime(isMega4x = false): void {
    const v = this.prepareVoice('sfx_ring_bonus', 120);
    if (!v) return;
    const t0 = v.now;
    const notes = isMega4x
      ? [1046.5, 1318.51, 1567.98, 2093.0, 2637.02] // C6 -> E6 -> G6 -> C7 -> E7
      : [1046.5, 1318.51, 1567.98, 2093.0]; // C6 -> E6 -> G6 -> C7

    // Crisp metallic ring-shimmer transient
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.055,
      gain: 0.14,
      filterType: 'highpass',
      freq: 5200,
      q: 2.0,
      attack: 0.002,
    });

    notes.forEach((freq, idx) => {
      const at = t0 + idx * 0.044;
      const dur = idx === notes.length - 1 ? 0.42 : 0.22;
      this.tone(v.ctx, v.out, at, {
        type: 'sine',
        freq,
        dur,
        gain: isMega4x ? 0.2 : 0.17,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, at, {
        type: 'triangle',
        freq: freq * 2,
        dur: dur * 0.56,
        gain: 0.065,
        attack: 0.0015,
      });
    });
  }

  /**
   * Session 1 Holiday Rewind Reverse-Whoosh SFX:
   * Synthesized rising filtered noise + pitch-sweeping reverse tape/chime sweep
   * evoking an instant Score! Hero-style time rewind back to the free-kick spot!
   */
  playRewindWhoosh(): void {
    const v = this.prepareVoice('sfx_rewind_whoosh', 150);
    if (!v) return;
    const t0 = v.now;

    // 1. Rising reverse filtered air/tape whoosh (suction swell peaking near 0.30s)
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.34,
      gain: 0.28,
      filterType: 'bandpass',
      freq: 260,
      freqMid: 1350,
      freqTo: 3200,
      q: 2.4,
      attack: 0.22,
      holdRatio: 0.08,
    });

    // 2. Pitch-sweeping reverse tape/synth rewind glide (low -> high snap!)
    this.tone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: 210,
      freqTo: 1180,
      dur: 0.3,
      gain: 0.2,
      attack: 0.16,
    });
    this.tone(v.ctx, v.out, t0 + 0.04, {
      type: 'sine',
      freq: 330,
      freqTo: 1568,
      dur: 0.28,
      gain: 0.14,
      attack: 0.15,
    });

    // 3. Reverse-arpeggio crystalline time-reset chime lock-in at t = 0.28s
    const snapNotes = [783.99, 1046.5, 1318.51]; // G5 -> C6 -> E6
    snapNotes.forEach((freq, i) => {
      this.tone(v.ctx, v.out, t0 + 0.24 + i * 0.036, {
        type: 'sine',
        freq,
        dur: 0.18,
        gain: 0.14,
        attack: 0.003,
      });
    });
  }

  /**
   * Session 1 3-Star Stage Bonus Crate (+100 GOLD) Festive Coin-Fanfare SFX:
   * Sparkling triple-coin chime + warm brass-bell victory flourish.
   */
  playThreeStarCrateFanfare(): void {
    const v = this.prepareVoice('sfx_three_star_crate', 160);
    if (!v) return;
    const t0 = v.now;

    // Three cascading coin-clink sparkles
    const coinFreqs = [1318.51, 1567.98, 2093.0];
    coinFreqs.forEach((freq, idx) => {
      const at = t0 + idx * 0.075;
      this.tone(v.ctx, v.out, at, {
        type: 'sine',
        freq,
        dur: 0.26,
        gain: 0.2,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, at, {
        type: 'triangle',
        freq: freq * 1.5,
        dur: 0.14,
        gain: 0.075,
        attack: 0.002,
      });
    });

    // Triumphant brass-bell C6 chord bloom
    const chordAt = t0 + 0.24;
    this.brassBellNote(v.ctx, v.out, chordAt, 523.25, 0.44, 0.12);
    this.brassBellNote(v.ctx, v.out, chordAt, 659.25, 0.44, 0.12);
    this.brassBellNote(v.ctx, v.out, chordAt, 783.99, 0.44, 0.13);
    this.brassBellNote(v.ctx, v.out, chordAt, 1046.5, 0.52, 0.18);
  }

  /**
   * Session 3 Cutscene Typewriter Dialogue Voice Blip / Chime:
   * Subtle, musical, speaker-pitched procedural voice blip obeying AUDIO: ON/OFF.
   */
  playDialogueBlip(speaker = 'STRIKER'): void {
    const nowMs =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastDialogueBlipMs < 90) return;
    const v = this.prepareVoice('sfx_dialogue_blip', 90);
    if (!v) return;
    this.lastDialogueBlipMs = nowMs;

    const pitchMap: Record<string, {base: number; type: OscillatorType; overtone: number}> = {
      STRIKER: {base: 587.33, type: 'triangle', overtone: 1.5}, // D5 bright
      WINGMAN: {base: 739.99, type: 'sine', overtone: 2.0}, // F#5 upbeat
      LEAGUE_SCOUT: {base: 329.63, type: 'triangle', overtone: 1.5}, // E4 smooth baritone
      CHAMPION_2027: {base: 440.0, type: 'sine', overtone: 2.0}, // A4 golden resonant
      ALPINE_KEEPER: {base: 415.3, type: 'triangle', overtone: 1.5},
      SANTA_KEEPER: {base: 369.99, type: 'triangle', overtone: 2.0},
      GINGERBREAD_KEEPER: {base: 523.25, type: 'sine', overtone: 1.5},
      FROST_YETI: {base: 293.66, type: 'triangle', overtone: 1.5},
    };
    const spec = pitchMap[speaker] ?? pitchMap.STRIKER;
    const jitter = this.vary(0.06);
    const freq = spec.base * jitter;

    this.tone(v.ctx, v.out, v.now, {
      type: spec.type,
      freq,
      freqTo: freq * 1.07,
      dur: 0.046,
      gain: 0.095,
      attack: 0.003,
    });
    this.tone(v.ctx, v.out, v.now, {
      type: 'sine',
      freq: freq * spec.overtone,
      dur: 0.032,
      gain: 0.035,
      attack: 0.002,
    });
  }

  /**
   * Session 15A Expressive Procedural Character Voice-Chirp Synthesizer
   * (Zero External Audio / Zero TTS — routed cleanly through `sfxGain`,
   * honoring `sfxEnabled` & `sfxVolume`!).
   * Distinct pitch & timbre profiles per character role:
   * - `coach`: Warm low woodwind chirp (Coach Frost / Scout / Miller)
   * - `hero`: Bright cheerful mid-pitch chirp (Hero Striker / Wingman)
   * - `rival`: Bold resonant brassy blip (Boss Keepers / Greedy Twin)
   * - `narrator`: Gentle crystalline chime (Storyteller / Timekeeper)
   */
  playVoiceChirp(voiceType: CinemaVoiceType, wordIndex = 0): void {
    const v = this.prepareVoice(`sfx_voice_${voiceType}`, 90);
    if (!v) return;
    const t0 = v.now;
    const step = Math.abs(Math.floor(wordIndex)) % 6;
    const jitter = this.vary(0.025);

    if (voiceType === 'coach') {
      // Warm low woodwind chirp (soft triangle + mellow sine harmonic)
      const notes = [246.94, 261.63, 293.66, 277.18, 261.63, 293.66];
      const hz = notes[step] * jitter;
      this.tone(v.ctx, v.out, t0, {
        type: 'triangle',
        freq: hz,
        freqTo: hz * 1.06,
        dur: 0.072,
        gain: 0.135,
        attack: 0.008,
      });
      this.tone(v.ctx, v.out, t0 + 0.004, {
        type: 'sine',
        freq: hz * 2.0,
        dur: 0.054,
        gain: 0.04,
        attack: 0.006,
      });
      return;
    }

    if (voiceType === 'hero') {
      // Bright cheerful mid-pitch syllable pulse
      const notes = [523.25, 587.33, 659.25, 587.33, 659.25, 783.99];
      const hz = notes[step] * jitter;
      this.tone(v.ctx, v.out, t0, {
        type: 'triangle',
        freq: hz,
        freqTo: hz * 1.1,
        dur: 0.062,
        gain: 0.125,
        attack: 0.004,
      });
      this.tone(v.ctx, v.out, t0, {
        type: 'sine',
        freq: hz * 1.5,
        dur: 0.044,
        gain: 0.045,
        attack: 0.003,
      });
      return;
    }

    if (voiceType === 'rival') {
      // Bold resonant brassy blip (lowpass-filtered sawtooth + triangle weight)
      const notes = [311.13, 349.23, 329.63, 392.0, 349.23, 293.66];
      const hz = notes[step] * jitter;
      const lp = v.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1450, t0);
      lp.frequency.exponentialRampToValueAtTime(620, t0 + 0.075);
      lp.Q.setValueAtTime(1.4, t0);
      lp.connect(v.out);

      this.tone(v.ctx, lp, t0, {
        type: 'sawtooth',
        freq: hz,
        freqTo: hz * 0.94,
        dur: 0.072,
        gain: 0.115,
        attack: 0.004,
      });
      this.tone(v.ctx, v.out, t0, {
        type: 'triangle',
        freq: hz * 0.5,
        dur: 0.065,
        gain: 0.065,
        attack: 0.005,
      });
      return;
    }

    // `narrator`: Gentle crystalline chime (pure sine + delicate 2x shimmer)
    const notes = [659.25, 783.99, 880.0, 783.99, 987.77, 880.0];
    const hz = notes[step] * jitter;
    this.tone(v.ctx, v.out, t0, {
      type: 'sine',
      freq: hz,
      dur: 0.088,
      gain: 0.095,
      attack: 0.005,
    });
    this.tone(v.ctx, v.out, t0 + 0.006, {
      type: 'sine',
      freq: hz * 2.0,
      dur: 0.064,
      gain: 0.032,
      attack: 0.004,
    });
  }

  /**
   * Session 3 Midnight 2027 Countdown Clocktower Chimes + Firework Sparkles!
   */
  playMidnightClockChimes(): void {
    const v = this.prepareVoice('sfx_midnight_clock', 200);
    if (!v) return;
    const t0 = v.now;
    this.duckMusic(0.36, 1.9);

    // Majestic 4-note Westminster Midnight Chime -> Deep Golden Midnight Toll!
    const chimeNotes: Array<{freq: number; at: number; dur: number; gain: number}> = [
      {freq: 659.25, at: 0.0, dur: 0.34, gain: 0.19}, // E5
      {freq: 523.25, at: 0.24, dur: 0.34, gain: 0.19}, // C5
      {freq: 587.33, at: 0.48, dur: 0.34, gain: 0.19}, // D5
      {freq: 392.0, at: 0.72, dur: 0.56, gain: 0.22}, // G4
      {freq: 523.25, at: 1.12, dur: 1.15, gain: 0.26}, // C5 Midnight Bell Toll!
    ];
    for (const n of chimeNotes) {
      this.tone(v.ctx, v.out, t0 + n.at, {
        type: 'sine',
        freq: n.freq,
        dur: n.dur,
        gain: n.gain,
        attack: 0.004,
      });
      this.tone(v.ctx, v.out, t0 + n.at, {
        type: 'triangle',
        freq: n.freq * 2.0,
        dur: n.dur * 0.7,
        gain: n.gain * 0.38,
        attack: 0.003,
      });
      this.tone(v.ctx, v.out, t0 + n.at, {
        type: 'sine',
        freq: n.freq * 3.01,
        dur: n.dur * 0.45,
        gain: n.gain * 0.16,
        attack: 0.002,
      });
    }

    // Celebratory firework pop bursts right as Midnight strikes!
    [1.14, 1.48, 1.82].forEach((offset, idx) => {
      this.filteredNoise(v.ctx, v.out, t0 + offset, {
        dur: 0.16,
        gain: 0.16,
        filterType: 'bandpass',
        freq: 1700 + idx * 420,
        freqTo: 400,
        q: 1.5,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, t0 + offset + 0.02, {
        type: 'sine',
        freq: 2093 + idx * 440,
        dur: 0.26,
        gain: 0.085,
        attack: 0.003,
      });
    });
  }

  /**
   * Session 14A Clubhouse Skill Cone Drill Knock Chime:
   * Snappy snow-thump + ascending pitched xylophone/bell knock scaling up with drill streak!
   */
  playConeDrillHit(streak = 1): void {
    const v = this.prepareVoice('sfx_cone_drill_hit', 90);
    if (!v) return;
    const t0 = v.now;
    const stepIdx = Math.max(0, Math.min(8, Math.floor(streak) - 1));
    // Major pentatonic ascending climb so streaks feel super musical and snappy
    const scaleHz = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];
    const baseHz = scaleHz[stepIdx] * this.vary(0.014);

    // 1. Snappy snow-kick & hollow plastic cone knock
    this.tone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: 260,
      freqTo: 95,
      dur: 0.06,
      gain: 0.24,
      attack: 0.0015,
    });
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.036,
      gain: 0.14,
      filterType: 'bandpass',
      freq: 1950,
      freqTo: 850,
      q: 2.0,
      attack: 0.001,
    });

    // 2. Crisp ascending bell chime confirming cone hit
    this.tone(v.ctx, v.out, t0 + 0.014, {
      type: 'sine',
      freq: baseHz,
      dur: 0.16,
      gain: 0.21,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, t0 + 0.014, {
      type: 'triangle',
      freq: baseHz * 1.5,
      dur: 0.1,
      gain: 0.085,
      attack: 0.002,
    });
  }

  /**
   * Session 14A Clubhouse Media Interview Camera Flash & Press Cheer:
   * Crisp shutter click + subtle warm press-room cheer swell.
   */
  playCameraFlashCheer(bigCheer = false): void {
    const v = this.prepareVoice('sfx_camera_flash', 100);
    if (!v) return;
    const t0 = v.now;
    // Crisp camera shutter click burst
    this.filteredNoise(v.ctx, v.out, t0, {
      dur: 0.028,
      gain: 0.16,
      filterType: 'highpass',
      freq: 4200,
      q: 1.5,
      attack: 0.001,
    });
    this.tone(v.ctx, v.out, t0 + 0.02, {
      type: 'sine',
      freq: 880,
      dur: 0.11,
      gain: 0.14,
      attack: 0.002,
    });
    this.tone(v.ctx, v.out, t0 + 0.075, {
      type: 'triangle',
      freq: bigCheer ? 1318.51 : 1046.5,
      dur: 0.18,
      gain: 0.15,
      attack: 0.002,
    });
    if (bigCheer) {
      this.playCrowdCheer(0.75, 0.72);
    }
  }

  /**
   * Session 14B Clubhouse Victory Dance Floor Beat Tap Synth Chord:
   * - PERFECT: Golden harmonic party synth chord + snappy dance clap!
   * - GREAT: Bright cyan two-note dance synth sparkle.
   * - MISS: Soft muted wooden tap (gentle streak reset).
   */
  playDanceBeatHit(grade: 'PERFECT' | 'GREAT' | 'MISS', streak = 1): void {
    const v = this.prepareVoice('sfx_dance_beat', 90);
    if (!v) return;
    const t0 = v.now;
    const lift = 1 + Math.min(6, Math.max(0, streak - 1)) * 0.02;

    if (grade === 'PERFECT') {
      // Snappy party clap transient + gleaming major-7th harmonic synth chord
      this.playCrowdChantClap(v.ctx, v.out, t0, 0.16);
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((hz, idx) => {
        this.tone(v.ctx, v.out, t0 + idx * 0.016, {
          type: idx % 2 === 0 ? 'triangle' : 'sine',
          freq: hz * lift,
          dur: idx === 3 ? 0.28 : 0.2,
          gain: idx === 3 ? 0.16 : 0.13,
          attack: 0.003,
        });
      });
      return;
    }

    if (grade === 'GREAT') {
      const notes = [587.33, 880.0];
      notes.forEach((hz, idx) => {
        this.tone(v.ctx, v.out, t0 + idx * 0.032, {
          type: 'sine',
          freq: hz * lift,
          dur: 0.16,
          gain: 0.14,
          attack: 0.003,
        });
      });
      return;
    }

    // Gentle muted off-beat tap
    this.tone(v.ctx, v.out, t0, {
      type: 'triangle',
      freq: 210,
      freqTo: 135,
      dur: 0.075,
      gain: 0.11,
      attack: 0.003,
    });
  }

  /**
   * Session 14B Clubhouse Charity Snowball Toss Gift Launch Whoosh:
   * Crisp light upward parabolic toss swoosh.
   */
  playCharityGiftToss(): void {
    const v = this.prepareVoice('sfx_charity_toss', 90);
    if (!v) return;
    const j = this.vary(0.03);
    this.tone(v.ctx, v.out, v.now, {
      type: 'sine',
      freq: 260 * j,
      freqTo: 560 * j,
      dur: 0.11,
      gain: 0.12,
      attack: 0.004,
    });
    this.filteredNoise(v.ctx, v.out, v.now, {
      dur: 0.11,
      gain: 0.09,
      filterType: 'bandpass',
      freq: 900 * j,
      freqTo: 2200 * j,
      q: 1.8,
      attack: 0.01,
    });
  }

  /**
   * Session 14B Clubhouse Charity Snowball Toss Festive Sleigh Bell Delivery Chime:
   * Sparkling sleigh-bell jingle + holiday chime triad scaled to sleigh tier (100/150/250 PTS).
   */
  playCharitySleighBell(points = 100): void {
    const v = this.prepareVoice('sfx_charity_sleigh', 90);
    if (!v) return;
    const t0 = v.now;
    const j = this.vary(0.014);

    // Sparkling metallic sleigh bell shake
    this.playSleighBells(v.ctx, v.out, t0, true, 1.85);
    this.playSleighBells(v.ctx, v.out, t0 + 0.065, true, 1.35);

    const triad =
      points >= 250
        ? [1046.5, 1318.51, 1567.98, 2093.0]
        : points >= 150
          ? [880.0, 1174.66, 1567.98]
          : [783.99, 1046.5, 1318.51];

    triad.forEach((hz, idx) => {
      const at = t0 + idx * 0.044;
      const isLast = idx === triad.length - 1;
      this.tone(v.ctx, v.out, at, {
        type: idx % 2 === 0 ? 'sine' : 'triangle',
        freq: hz * j,
        dur: isLast ? 0.3 : 0.16,
        gain: isLast ? 0.19 : 0.15,
        attack: 0.002,
      });
      this.tone(v.ctx, v.out, at, {
        type: 'sine',
        freq: hz * 2 * j,
        dur: isLast ? 0.18 : 0.1,
        gain: 0.06,
        attack: 0.0015,
      });
    });
  }

  /**
   * Clean descending winter-horn motif on Match Over.
   */
  playDefeatMotif(): void {
    const v = this.prepareVoice('sfx_defeat_motif', 180);
    if (!v) return;
    const notes = [392.0, 349.23, 311.13, 261.63]; // G4 -> F4 -> Eb4 -> C4
    notes.forEach((freq, i) => {
      const isLast = i === notes.length - 1;
      const t = v.now + i * 0.14;
      this.tone(v.ctx, v.out, t, {
        type: 'triangle',
        freq,
        dur: isLast ? 0.44 : 0.22,
        gain: 0.16,
        attack: 0.01,
      });
      this.tone(v.ctx, v.out, t, {
        type: 'sine',
        freq: freq * 0.5,
        dur: isLast ? 0.46 : 0.24,
        gain: 0.11,
        attack: 0.012,
      });
    });
  }
}

/** Shared singleton procedural Web Audio SFX engine. */
export const soundEngine = new ProceduralAudioEngine();

/** Shared singleton 3-Tier Procedural Sound Design Department bound to soundEngine. */
export const soundDesignEngine = soundEngine.soundDesign;
