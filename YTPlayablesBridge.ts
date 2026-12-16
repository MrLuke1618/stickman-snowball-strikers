// ============================================================================
// PHASE 6: OFFICIAL YOUTUBE PLAYABLES SDK LIFECYCLE & CLOUD SAVE BRIDGE
// Fault-tolerant adapter for window.ytgame with graceful standalone browser
// fallbacks (localStorage + in-memory storage, visibilitychange / pagehide).
// Zero external requests, zero uncaught promise rejections.
// ============================================================================

export interface YTGameNamespace {
  firstFrameReady?: () => void;
  gameReady?: () => void;
  saveData?: (data: string) => Promise<void> | void;
  loadData?: () => Promise<string> | string;
}

export interface YTSystemNamespace {
  isAudioEnabled?: () => boolean;
  onAudioEnabledChange?: (
    callback: (isAudioEnabled: boolean) => void,
  ) => (() => void) | void;
  onPause?: (callback: () => void) => (() => void) | void;
  onResume?: (callback: () => void) => (() => void) | void;
}

export interface YTEngagementNamespace {
  sendScore?: (score: {value: number}) => Promise<void> | void;
}

export interface YTGameSDK {
  SDK_VERSION?: string;
  IN_PLAYABLES_ENV?: boolean;
  game?: YTGameNamespace;
  system?: YTSystemNamespace;
  engagement?: YTEngagementNamespace;
}

export interface PlatformBridgeRewardResult {
  granted: boolean;
  source: string;
  placement: string;
}

export interface PlatformBridgeAPI {
  mode: 'youtube_playable' | 'admob_mobile';
  isYouTubePlayable?: () => boolean;
  isAdMobMobile?: () => boolean;
  showRewardedAd?: (
    placement: string,
    onRewardCallback?: (result: PlatformBridgeRewardResult) => void,
  ) => Promise<boolean>;
  showInterstitialAd?: () => Promise<boolean>;
}

declare global {
  interface Window {
    ytgame?: YTGameSDK;
    PlatformBridge?: PlatformBridgeAPI;
    __sssSuspendAudioForAd?: () => void;
    __sssResumeAudioAfterAd?: () => void;
  }
}

function getYTGame(): YTGameSDK | null {
  if (typeof window === 'undefined') return null;
  const sdk = window.ytgame;
  return sdk && typeof sdk === 'object' ? sdk : null;
}

export class YTPlayablesBridge {
  private firstFrameReadySent = false;
  private gameReadySent = false;

  /**
   * Returns true when the official YouTube Playables SDK (`window.ytgame`) is present.
   */
  isSdkPresent(): boolean {
    return getYTGame() !== null;
  }

  /**
   * Returns true when running inside the YouTube Playables environment.
   */
  isInPlayablesEnv(): boolean {
    const sdk = getYTGame();
    if (!sdk) return false;
    return sdk.IN_PLAYABLES_ENV !== false;
  }

  /**
   * Signals `ytgame.game.firstFrameReady()` strictly once immediately after
   * the first canvas frame finishes rendering.
   */
  signalFirstFrameReady(): void {
    if (this.firstFrameReadySent) return;
    this.firstFrameReadySent = true;
    try {
      getYTGame()?.game?.firstFrameReady?.();
    } catch {
      // Fault-tolerant standalone / sandbox guard
    }
  }

  /**
   * Signals `ytgame.game.gameReady()` strictly once as soon as initialization
   * and initial cloud/local save load completes (zero blocking splash).
   */
  signalGameReady(): void {
    if (this.gameReadySent) return;
    this.gameReadySent = true;
    try {
      getYTGame()?.game?.gameReady?.();
    } catch {
      // Fault-tolerant standalone / sandbox guard
    }
  }

  /**
   * Queries YouTube Playables initial audio setting via `ytgame.system.isAudioEnabled()`.
   * Returns `null` when running standalone outside YouTube Playables.
   */
  isAudioEnabled(): boolean | null {
    try {
      const fn = getYTGame()?.system?.isAudioEnabled;
      if (typeof fn !== 'function') return null;
      const result = fn();
      return typeof result === 'boolean' ? result : null;
    } catch {
      return null;
    }
  }

  /**
   * Subscribes to `ytgame.system.onAudioEnabledChange` so the Web Audio engine
   * and `AUDIO: ON / OFF` toggle stay strictly in sync with YouTube controls.
   */
  onAudioEnabledChange(
    callback: (isAudioEnabled: boolean) => void,
  ): () => void {
    let active = true;
    let sdkUnsub: (() => void) | void;

    try {
      const register = getYTGame()?.system?.onAudioEnabledChange;
      if (typeof register === 'function') {
        sdkUnsub = register((enabled: boolean) => {
          if (!active || typeof enabled !== 'boolean') return;
          callback(enabled);
        });
      }
    } catch {
      // Gracefully ignore in standalone mode
    }

    return () => {
      active = false;
      try {
        if (typeof sdkUnsub === 'function') sdkUnsub();
      } catch {
        // Ignore SDK unsubscribe errors
      }
    };
  }

  /**
   * Subscribes to `ytgame.system.onPause` and `ytgame.system.onResume` with
   * graceful standalone browser fallbacks (`visibilitychange` / `pagehide` / `pageshow`).
   */
  subscribeLifecycle(handlers: {
    onPause: () => void;
    onResume: () => void;
  }): () => void {
    let active = true;
    let pausedByBridge = false;
    let unsubPause: (() => void) | void;
    let unsubResume: (() => void) | void;
    let boundSdkPause = false;
    let boundSdkResume = false;

    const triggerPause = () => {
      if (!active || pausedByBridge) return;
      pausedByBridge = true;
      try {
        handlers.onPause();
      } catch {
        // Never allow handler errors to bubble into host SDK
      }
    };

    const triggerResume = () => {
      if (!active) return;
      if (!pausedByBridge) {
        // Still allow host onResume to restore AudioContext cleanly
        try {
          handlers.onResume();
        } catch {
          // Ignore
        }
        return;
      }
      pausedByBridge = false;
      try {
        handlers.onResume();
      } catch {
        // Ignore
      }
    };

    try {
      const sys = getYTGame()?.system;
      if (typeof sys?.onPause === 'function') {
        unsubPause = sys.onPause(triggerPause);
        boundSdkPause = true;
      }
      if (typeof sys?.onResume === 'function') {
        unsubResume = sys.onResume(triggerResume);
        boundSdkResume = true;
      }
    } catch {
      // Fall back cleanly to browser visibility lifecycle
    }

    const handleVisibility = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        triggerPause();
      } else {
        triggerResume();
      }
    };

    const handlePageHide = () => {
      triggerPause();
    };

    const handlePageShow = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        triggerResume();
      }
    };

    // Always attach standard browser fallbacks when SDK pause/resume hooks are absent
    if (!boundSdkPause || !boundSdkResume) {
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', handleVisibility);
      }
      if (typeof window !== 'undefined') {
        window.addEventListener('pagehide', handlePageHide);
        window.addEventListener('pageshow', handlePageShow);
      }
    }

    return () => {
      active = false;
      try {
        if (typeof unsubPause === 'function') unsubPause();
      } catch {
        // Ignore
      }
      try {
        if (typeof unsubResume === 'function') unsubResume();
      } catch {
        // Ignore
      }
      if (!boundSdkPause || !boundSdkResume) {
        if (typeof document !== 'undefined') {
          document.removeEventListener('visibilitychange', handleVisibility);
        }
        if (typeof window !== 'undefined') {
          window.removeEventListener('pagehide', handlePageHide);
          window.removeEventListener('pageshow', handlePageShow);
        }
      }
    };
  }

  /**
   * Asynchronously loads cloud save data via `ytgame.game.loadData()`.
   * Safely times out and returns `null` when standalone or on any SDK error.
   */
  async loadData(timeoutMs = 2500): Promise<string | null> {
    const fn = getYTGame()?.game?.loadData;
    if (typeof fn !== 'function') {
      return null;
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const loadPromise = Promise.resolve(fn()).then((res) =>
        typeof res === 'string' && res.trim().length > 0 ? res : null,
      );
      const timeoutPromise = new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), Math.max(250, timeoutMs));
      });
      return await Promise.race([loadPromise, timeoutPromise]);
    } catch {
      return null;
    } finally {
      if (timer !== null) {
        clearTimeout(timer);
      }
    }
  }

  /**
   * Fire-and-forget cloud save persistence via `ytgame.game.saveData(data)`.
   * Guarded with both `try/catch` and `.catch(...)` so it never throws.
   */
  saveData(serialized: string): void {
    if (typeof serialized !== 'string' || serialized.length === 0) return;
    try {
      const fn = getYTGame()?.game?.saveData;
      if (typeof fn !== 'function') return;
      Promise.resolve(fn(serialized)).catch(() => {
        // Ignore cloud save errors in offline / sandbox environments
      });
    } catch {
      // Ignore synchronous SDK errors
    }
  }

  /**
   * Reports integer final run score via `ytgame.engagement.sendScore({ value })`.
   * Guarded with `score > 0`, `try/catch`, and `.catch(...)`.
   */
  sendScore(score: number): void {
    const intScore = Math.floor(score);
    if (!Number.isFinite(intScore) || intScore <= 0) return;
    try {
      const fn = getYTGame()?.engagement?.sendScore;
      if (typeof fn !== 'function') return;
      Promise.resolve(fn({value: intScore})).catch(() => {
        // Ignore score submission failures cleanly
      });
    } catch {
      // Ignore synchronous SDK errors
    }
  }
}

/** Shared singleton YouTube Playables SDK bridge. */
export const ytPlayables = new YTPlayablesBridge();

/**
 * Dual-Target PlatformBridge wrapper (`youtube_playable` default vs `admob_mobile`).
 * Guarantees zero external requests in YouTube Playables mode.
 */
export const platformBridge = {
  getMode(): 'youtube_playable' | 'admob_mobile' {
    if (typeof window !== 'undefined' && window.PlatformBridge?.mode === 'admob_mobile') {
      return 'admob_mobile';
    }
    return 'youtube_playable';
  },
  isAdMobMobile(): boolean {
    return this.getMode() === 'admob_mobile';
  },
  showRewardedAd(
    placement: string,
    onRewardCallback: (result: PlatformBridgeRewardResult) => void,
  ): void {
    if (
      typeof window !== 'undefined' &&
      typeof window.PlatformBridge?.showRewardedAd === 'function'
    ) {
      void window.PlatformBridge.showRewardedAd(placement, onRewardCallback);
      return;
    }
    onRewardCallback({
      granted: true,
      source: 'youtube_native',
      placement,
    });
  },
  showInterstitialOnMatchEnd(): void {
    if (
      typeof window !== 'undefined' &&
      this.isAdMobMobile() &&
      typeof window.PlatformBridge?.showInterstitialAd === 'function'
    ) {
      void window.PlatformBridge.showInterstitialAd();
    }
  },
};
