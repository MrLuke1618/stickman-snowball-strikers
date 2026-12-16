// tslint:disable
/* eslint-disable */
// ============================================================================
// STICKMAN SNOWBALL STRIKERS: 2027 HOLIDAY CUP
// Powered by the permanent 9:16 Portrait-First Carousel Design System
// (See PortraitCarousel.tsx -> // === 9:16 PORTRAIT UI CONTRACT ===)
// ============================================================================
import {Menu, RotateCw, Sparkles, Star, Trophy, Zap} from 'lucide-react';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  generateCareerEpisode,
  globalIndexToSeasonEpisode,
} from './CareerSeasonGenerator';
import {getConfig, THEME, TOTAL_CUP_STAGES} from './constants';
import {
  HudSnapshot,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  SnowballStrikersEngine,
  TrickShotBonus,
} from './gameEngine';
import {
  CosmeticItem,
  getItemsByCategory,
  LOCKER_ROOM_TABS,
  lockerStore,
  LockerTabId,
  STARTER_EQUIPPED,
  STARTER_UNLOCKED_IDS,
} from './LockerRoomStore';
import {
  getHighestUnlockedCareerSeason,
  getProSkillLevel,
  getSkillUpgradeCost,
  isProSkillUnlocked,
  MAX_SKILL_LEVEL,
  ProSkillId,
} from './MascotAndSkillsData';
import {
  AudioEqualizerBellIcon,
  CareerSeasonsIcon,
  CareerSelectOverlay,
  clientToLogical,
  ClubhouseLodgeIcon,
  ClubhouseOverlay,
  CodexOverlay,
  EndlessFlameIcon,
  FinishRunFlagTrophyIcon,
  FittedSingleLineText,
  GoldBreakdownCard,
  HighlightReelOverlay,
  HighlightsReelIcon,
  HolidayCupTrophyIcon,
  HowToPlayCodexIcon,
  KickFootIcon,
  LockerRoomCarouselOptions,
  LockerRoomKitIcon,
  LockerRoomOverlay,
  MainMenuStadiumIcon,
  MatchSetupIcon,
  MatchSetupOverlay,
  MovieTheaterMarqueeIcon,
  MovieTheaterOverlay,
  MusicBoxOverlay,
  NorthWindIcon,
  openLockerRoomCarousel,
  PortraitCarousel,
  PortraitCarouselSlide,
  PortraitStageOverlay,
  PRIMARY_EMERALD_CTA_CLASS,
  ProfileVaultBadgeIcon,
  ProfileVaultOverlay,
  registerLockerRoomOpener,
  registerTitleSlide,
  ResumeMatchPlayIcon,
  RoadTo2027Icon,
  SoundtrackMusicBoxIcon,
  SpinningSnowballRefreshIcon,
  TitleScreenOverlay,
  useRegisteredTitleSlides,
  WingmanAssistIcon,
} from './PortraitCarousel';
import {
  bannerTextStyle,
  crispTextStyle,
  UI_SANS_FONT,
  UNIFIED_CARD_CLASS,
  UNIFIED_CARD_STYLE,
  UNIFIED_CRIMSON_BANNER_CLASS,
  UNIFIED_CRISP_TEXT_STYLE,
  UNIFIED_PILL_CLASS,
  UNIFIED_PILL_STYLE,
} from './unifiedUI';
import {sanitizeStoryText} from './RealmOneStoryData';
import {
  ProfileSave,
  ProfileSlotIndex,
  SaveVaultData,
  saveVault,
} from './SaveVault';
import {
  ActiveTrackInfo,
  AudioMixSettings,
  MusicGameMode,
  MusicScreenState,
  soundEngine,
} from './SoundEngine';
import {SoundtrackId, SOUNDTRACK_TRACKS} from './SoundtrackCatalog';
import type {ConeDrillDifficulty} from './src/game/ClubhouseSystem';
import {
  getTheaterReelUnlockLaunch,
  MovieTheaterReelSpec,
  TheaterCategoryId,
} from './src/game/MovieTheaterData';
import {
  createEmptyGoldBreakdown,
  formatGoldNumber,
} from './src/game/EconomySystem';
import {
  cycleDominantFoot,
  DominantFoot,
  formatDominantFootLabel,
} from './src/game/FootballPhysics2D';
import {loadoutSyncManager} from './src/game/LoadoutSyncManager';
import {getStoryChapterConfig, STORY_STARTING_STARS} from './StoryPrologueData';
import {createTouchState, useTouchMode, useTouchReset} from './TouchMode';
import {
  createFixedStepper,
  gameAudio,
  GameState,
  prepareCanvas,
  useAssets,
  useAutoFocus,
  useInput,
  usePageVisibility,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';
import {platformBridge, ytPlayables} from './YTPlayablesBridge';

// Declared at module scope so useAssets never loops
const ASSETS_MANIFEST: Record<string, string> = {
  alpine_stadium_backdrop: 'assets/images/alpine_stadium_backdrop.png',
  holiday_star_life: 'assets/images/holiday_star_life.png',
  snowball_football: 'assets/images/snowball_football.png',
  practice_keeper_target: 'assets/images/practice_keeper_target.png',
  top_bin_bullseye: 'assets/images/top_bin_bullseye.png',
  stickman_striker_idle: 'assets/images/stickman_striker_idle.png',
  stickman_striker_run: 'assets/images/stickman_striker_run.png',
  stickman_striker_kick: 'assets/images/stickman_striker_kick.png',
  stickman_striker_jump: 'assets/images/stickman_striker_jump.png',
};

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  bestScore: 0,
  streak: 0,
  bestStreak: 0,
  goalsScored: 0,
  topSpeedKmh: 0,
  bestCurveMeters: 0,
  lives: 3,
  shotNumber: 1,
  isVolleyShot: false,
  endlessMode: false,
  cupStage: 1,
  cupStageName: 'GROUP STAGE',
  cupStageShortName: 'GROUP',
  cupStageGoals: 0,
  cupStageGoalTarget: 3,
  nextStageName: 'ROUND OF 16',
  inStageIntro: false,
  stageIntroProgress: 0,
  inStageAdvance: false,
  stageAdvanceProgress: 0,
  inTrophyLift: false,
  bossName: 'ALPINE KEEPER',
  bossArchetype: 'BALANCED',
  bossBadgeText: 'VS. ALPINE KEEPER • BALANCED',
  bossTip: 'Classic rhythm & textbook dives',
  nextBossBadgeText: 'VS. POLAR EXPLORER • AGGRESSIVE SWEEPER',
  nextBossTip: 'Rushes off line if you linger. Curve or chip!',
  stageObjectives: [
    {id: 'goal_target', label: 'Clear Goal Target (0/3)', done: false},
    {id: 'style_goal', label: 'Score a Top Bin or Curve Goal', done: false},
    {
      id: 'mastery',
      label: 'All 3 Stars Intact or Hero Assist / Volley',
      done: false,
    },
  ],
  lastStageEarnedStars: 0,
  stageThreeStarCrateAwarded: false,
  cupStageBestStars: 0,
  rewindPromptActive: false,
  rewindPromptRemaining: 0,
  rewindPromptDuration: 2.2,
  rewindIsFree: true,
  rewindCostGold: 25,
  inRewinding: false,
  endlessKeeperLevel: 1,
  totalGold: 100,
  matchGoldEarned: 0,
  championshipBonusAwarded: false,
  goldBreakdown: createEmptyGoldBreakdown(0),
  dailyChallengeClaimedToday: false,
  strikerName: 'STRIKER 1',
  careerStars: 0,
  totalGoals: 0,
  cupTrophies: 0,
  bestEndlessScore: 0,
  equipped: {...STARTER_EQUIPPED},
  unlockedItems: [...STARTER_UNLOCKED_IDS],
  skillLevels: {},
  clockworkRewindCharges: 0,
  captainShieldActive: false,
  northWindEnabled: false,
  windSpeedKmh: 14,
  windDirection: 1,
  wingmanAssistEnabled: true,
  teamSynergy: 0,
  dominantFoot: 'auto',
  fanMorale: 50,
  nextMatchSkillBoostActive: false,
  fireballActive: false,
  storyMode: false,
  storyChapter: 1,
  storyChapterHudLabel: 'CH 1 • DEC 24',
  storyChapterTitle: 'SNOWY BACKYARD KICKABOUT',
  storyDateLabel: 'DEC 24',
  storyObjectiveText: 'GOAL: SCORE 3 CURVED GOALS (0/3)',
  storyGoalsScored: 0,
  storyGoalTarget: 3,
  storyHeroAssists: 0,
  storyOrnamentsHit: 0,
  storyInCutscene: false,
  storyInChapterClear: false,
  storyInChapterFail: false,
  storyInFinaleCard: false,
  storyChapterUnlocked: 1,
  storyCompleted: false,
  storyFinaleGoldAwarded: 0,
  storyFinaleNewlyUnlocked: [],
  season1BannerActive: false,
  careerMode: false,
  careerEpisodeId: 'S01E01',
  careerSeason: 1,
  careerEpisode: 1,
  careerGlobalIndex: 1,
  careerRealmBadge: 'REALM I • ALPINE SNOW TOWN',
  careerEpisodeTitle: 'CRACKED GREENHOUSE GLASS',
  careerGoalsScored: 0,
  careerGoalTarget: 3,
  careerTacticalHudLabel: '★ CURVE GOAL',
  careerTacticalDone: false,
  careerInEpisodeClear: false,
  careerInEpisodeFail: false,
  careerEarnedStars: 0,
  careerThreeStarCrateAwarded: false,
  careerClearGoldAwarded: 0,
  careerObjectives: [],
  careerHasNextEpisode: true,
  careerTotalModeStars: 0,
  currentCareerEpisode: 1,
  careerSeasonPlotTitle: null,
  careerActTag: null,
  careerStoryObjectiveHud: null,
  careerStoryObjectiveDone: false,
  careerStoryResolution: null,
  careerPromotionBonusAwarded: 0,
  careerPromotionBonusLabel: 'PROMOTION BONUS',
  careerToyDrive2xGold: false,
  careerSuddenDeathStars: null,
  careerStartingLives: 3,
  careerVolleyDisabled: false,
  careerFerryTimerRemaining: null,
  careerFerryExpired: false,
  careerNoAimPreview: false,
  careerBlackoutGlow: false,
  careerSwirlingWind: false,
  careerWingmanStranded: false,
  careerClockTimeLabel: null,
  careerSagaCompleted: false,
  careerSagaFirstClear: false,
  careerMilestoneUnlockLabel: null,
  careerMilestoneFirstUnlock: false,
  twoPassComboActive: false,
  inInstantReplay: false,
  highlights: [],
  telemetry: null,
  telemetryAlpha: 0,
};

const FireballFlameIcon: React.FC<{size?: number}> = ({size = 12}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    className="shrink-0"
    aria-hidden="true">
    <path
      d="M8.5 1.2C8.9 4.1 12.2 5.4 12.2 9.2C12.2 12.2 10.1 14.5 7.7 14.5C5.1 14.5 3.3 12.5 3.3 9.8C3.3 7.8 4.4 6.1 5.6 5.1C5.4 6.4 6.1 7.2 6.7 7.4C6.2 5.1 7.0 2.6 8.5 1.2Z"
      fill="#f97316"
      stroke="#0f172a"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M8.1 6.4C8.9 7.8 10.1 8.8 10.1 10.5C10.1 12.1 9.0 13.3 7.7 13.3C6.4 13.3 5.5 12.3 5.5 11.0C5.5 9.6 6.7 8.4 8.1 6.4Z"
      fill="#fef08a"
    />
  </svg>
);

const GoldCoinDot: React.FC<{size?: number}> = ({size = 11}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    className="shrink-0"
    aria-hidden="true">
    <circle
      cx="8"
      cy="8"
      r="6.5"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="1.8"
    />
    <circle cx="8" cy="8" r="3.4" fill="#fef08a" />
  </svg>
);

const GoldenDragonBadgeIcon: React.FC<{size?: number}> = ({size = 38}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    className="shrink-0"
    aria-hidden="true">
    <circle
      cx="24"
      cy="24"
      r="21"
      fill="#0f172a"
      stroke="#fbbf24"
      strokeWidth="2.6"
    />
    {/* Emerald wings */}
    <ellipse
      cx="14"
      cy="25"
      rx="6"
      ry="3.5"
      transform="rotate(-24 14 25)"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="1.8"
    />
    <ellipse
      cx="34"
      cy="25"
      rx="6"
      ry="3.5"
      transform="rotate(24 34 25)"
      fill="#10b981"
      stroke="#0f172a"
      strokeWidth="1.8"
    />
    {/* Golden dragon horns & crest */}
    <path
      d="M19 15L15 8L22 13Z M29 15L33 8L26 13Z"
      fill="#fef9c3"
      stroke="#0f172a"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {/* Golden dragon body & warm belly */}
    <ellipse
      cx="24"
      cy="30"
      rx="8"
      ry="9"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <ellipse cx="24" cy="31" rx="4.5" ry="6" fill="#fef08a" />
    {/* Festive crimson scarf */}
    <rect
      x="17"
      y="22"
      width="14"
      height="4"
      rx="2"
      fill="#ef4444"
      stroke="#0f172a"
      strokeWidth="1.6"
    />
    {/* Golden dragon head */}
    <circle
      cx="24"
      cy="18"
      r="7"
      fill="#fbbf24"
      stroke="#0f172a"
      strokeWidth="2"
    />
    <circle cx="21.5" cy="17.5" r="1.4" fill="#0f172a" />
    <circle cx="26.5" cy="17.5" r="1.4" fill="#0f172a" />
    <circle cx="24" cy="20.4" r="1.2" fill="#ef4444" />
  </svg>
);

// Unified Solid Deep Alpine Navy callout pills (rgba(15,23,42,0.96) fill + 2px #fbbf24 Warm Gold border + crisp outlined White & Gold text)
const BONUS_TONE_CLASSES: Record<TrickShotBonus['tone'], string> = {
  gold: `${UNIFIED_PILL_CLASS} text-[#ffffff]`,
  cyan: `${UNIFIED_PILL_CLASS} text-[#ffffff]`,
  emerald: `${UNIFIED_PILL_CLASS} text-[#ffffff]`,
  crimson: `${UNIFIED_PILL_CLASS} text-[#ffffff]`,
  amber: `${UNIFIED_PILL_CLASS} text-[#ffffff]`,
  violet: `${UNIFIED_PILL_CLASS} text-[#ffffff]`,
};

export default function App() {
  const rootViewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const lastStageMetricsRef = useRef({
    w: 0,
    h: 0,
    dpr: 0,
    bufW: 0,
    bufH: 0,
  });
  const stepperRef = useRef<ReturnType<typeof createFixedStepper>>();
  const firstFrameSentRef = useRef(false);

  // --- TOUCH / INPUT MODE STATE ---
  const touchRef = useRef(createTouchState());
  const showTouchControls = useTouchMode(touchRef);

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const assetsRef = useRef(assets);
  assetsRef.current = assets;
  const isPageVisible = usePageVisibility();

  // Session 7A/7B: 10-Track Soundtrack & Independent Audio Mix UI state + 2-second Now Playing pill
  const [activeTrackInfo, setActiveTrackInfo] = useState<ActiveTrackInfo>(() =>
    soundEngine.getActiveTrackInfo(),
  );
  const [audioMix, setAudioMix] = useState<AudioMixSettings>(() =>
    soundEngine.getAudioMixSettings(),
  );
  const [nowPlayingBadge, setNowPlayingBadge] = useState<{
    badge: string;
    subtitle: string;
  } | null>(null);
  const nowPlayingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNowPlayingPill = useCallback((info: ActiveTrackInfo) => {
    if (nowPlayingTimerRef.current !== null) {
      clearTimeout(nowPlayingTimerRef.current);
      nowPlayingTimerRef.current = null;
    }
    setNowPlayingBadge({
      badge: info.formattedBadge,
      subtitle: info.isAuto
        ? sanitizeStoryText(`AUTO MODE • ${info.track.bpm} BPM`)
        : sanitizeStoryText(`${info.track.bpm} BPM • ${info.moodLabel.toUpperCase()}`),
    });
    nowPlayingTimerRef.current = setTimeout(() => {
      nowPlayingTimerRef.current = null;
      setNowPlayingBadge(null);
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (nowPlayingTimerRef.current !== null) {
        clearTimeout(nowPlayingTimerRef.current);
        nowPlayingTimerRef.current = null;
      }
    };
  }, []);

  // Session 7B + Session 8: Hydrate persisted Music/SFX toggles, smooth volumes & selected track
  // atomically from SaveVault via `LoadoutSyncManager` and sync host mute overrides with YTPlayablesBridge.
  useEffect(() => {
    const initialSync = loadoutSyncManager.syncAudioFromVault(soundEngine);
    setActiveTrackInfo(initialSync.trackInfo);
    setAudioMix(initialSync.audioMix);

    const unsubMix = soundEngine.subscribeAudioMix((nextMix) => {
      setAudioMix(nextMix);
      gameAudio.setVolume(nextMix.sfxVolume);
      gameAudio.setMuted(!nextMix.sfxEnabled || nextMix.hostMuted);
    });

    const unsubHostAudio = ytPlayables.onAudioEnabledChange((enabled) => {
      soundEngine.syncExternalAudioEnabled(enabled);
      const latestMix = soundEngine.getAudioMixSettings();
      setAudioMix(latestMix);
      gameAudio.setMuted(!latestMix.sfxEnabled || !enabled);
    });

    const unsubTrack = soundEngine.subscribeTrackChange((info, reason) => {
      setActiveTrackInfo(info);
      if (reason === 'manual' && !isMusicBoxOpenRef.current) {
        showNowPlayingPill(info);
      } else if (
        reason === 'auto' &&
        soundEngine.getAudioMixSettings().musicEnabled &&
        !soundEngine.getAudioMixSettings().hostMuted &&
        gameStateRef.current.status === 'PLAYING'
      ) {
        showNowPlayingPill(info);
      }
    });

    return () => {
      unsubMix();
      unsubHostAudio();
      unsubTrack();
    };
  }, [showNowPlayingPill]);

  const autoStartHandlerRef = useRef<() => void>(() => {});

  // Do not remove: Playground save/resume
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        autoStartHandlerRef.current();
      },
    });

  const startLevel = Math.min(initialLevel, TOTAL_CUP_STAGES);
  const startScore = initialScore;

  const levelStartScoreRef = useRef(startScore);
  const prevLevelRef = useRef(startLevel);
  const runWonRef = useRef(false);

  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: startScore,
    level: startLevel,
    lives: getConfig('startingLives') as number,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  // 9:16 Portrait Carousel navigation, Session 0 Profile Vault & settings state
  const [vault, setVault] = useState<SaveVaultData>(() =>
    saveVault.getVaultSnapshot(),
  );
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isLockerRoomOpen, setIsLockerRoomOpen] = useState(false);
  const [isProfilesOpen, setIsProfilesOpen] = useState(false);
  const [isCareerSelectOpen, setIsCareerSelectOpen] = useState(false);
  const [isMusicBoxOpen, setIsMusicBoxOpen] = useState(false);
  const [musicBoxReturnState, setMusicBoxReturnState] = useState<
    'STATE_TITLE' | 'STATE_PAUSED'
  >('STATE_TITLE');
  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [codexReturnState, setCodexReturnState] = useState<
    'STATE_TITLE' | 'STATE_PAUSED'
  >('STATE_TITLE');
  const [codexChapterIdx, setCodexChapterIdx] = useState(0);
  const [isClubhouseOpen, setIsClubhouseOpen] = useState(false);
  const [clubhouseRoomIdx, setClubhouseRoomIdx] = useState(0);
  const [isMovieTheaterOpen, setIsMovieTheaterOpen] = useState(false);
  const [isMatchSetupOpen, setIsMatchSetupOpen] = useState(false);
  const [movieTheaterCategory, setMovieTheaterCategory] =
    useState<TheaterCategoryId>('prologue');
  const [movieTheaterReelIdx, setMovieTheaterReelIdx] = useState(0);
  const [theaterPlayingTrackId, setTheaterPlayingTrackId] =
    useState<SoundtrackId | null>(null);
  const [careerSelectedSeason, setCareerSelectedSeason] = useState(1);
  const [careerSelectedEpisode, setCareerSelectedEpisode] = useState(1);
  const [isHighlightsOpen, setIsHighlightsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [highlightSlowMo, setHighlightSlowMo] = useState(true);
  const [titleSlideIdx, setTitleSlideIdx] = useState(0);
  const [pauseSlideIdx, setPauseSlideIdx] = useState(0);
  const [gameOverSlideIdx, setGameOverSlideIdx] = useState(0);
  const [victorySlideIdx, setVictorySlideIdx] = useState(0);
  const [lockerCategoryIdx, setLockerCategoryIdx] = useState(0);
  const [lockerItemIdx, setLockerItemIdx] = useState(0);
  const [selectedEndlessMode, setSelectedEndlessMode] = useState(false);
  const [matchGoldDoubled, setMatchGoldDoubled] = useState(false);

  // Shot Assist Guide, Optional North Wind & Session 10 Wingman Assist toggles (synced cleanly with SaveVault profile settings)
  const [shotAssistGuideOn, setShotAssistGuideOn] = useState(
    () => saveVault.getActiveProfile().settings.shotAssistEnabled,
  );
  const [northWindOn, setNorthWindOn] = useState(
    () => saveVault.getActiveProfile().settings.northWindEnabled,
  );
  const [wingmanAssistOn, setWingmanAssistOn] = useState(() =>
    loadoutSyncManager.isWingmanAssistEnabled(),
  );
  const [dominantFoot, setDominantFoot] = useState<DominantFoot>(() =>
    loadoutSyncManager.getDominantFoot(),
  );

  const isGameMenuOpenRef = useRef(isGameMenuOpen);
  isGameMenuOpenRef.current = isGameMenuOpen;
  const isLockerRoomOpenRef = useRef(isLockerRoomOpen);
  isLockerRoomOpenRef.current = isLockerRoomOpen;
  const isProfilesOpenRef = useRef(isProfilesOpen);
  isProfilesOpenRef.current = isProfilesOpen;
  const isCareerSelectOpenRef = useRef(isCareerSelectOpen);
  isCareerSelectOpenRef.current = isCareerSelectOpen;
  const isMusicBoxOpenRef = useRef(isMusicBoxOpen);
  isMusicBoxOpenRef.current = isMusicBoxOpen;
  const musicBoxReturnStateRef = useRef(musicBoxReturnState);
  musicBoxReturnStateRef.current = musicBoxReturnState;
  const isCodexOpenRef = useRef(isCodexOpen);
  isCodexOpenRef.current = isCodexOpen;
  const codexReturnStateRef = useRef(codexReturnState);
  codexReturnStateRef.current = codexReturnState;
  const isClubhouseOpenRef = useRef(isClubhouseOpen);
  isClubhouseOpenRef.current = isClubhouseOpen;
  const isMovieTheaterOpenRef = useRef(isMovieTheaterOpen);
  isMovieTheaterOpenRef.current = isMovieTheaterOpen;
  const isMatchSetupOpenRef = useRef(isMatchSetupOpen);
  isMatchSetupOpenRef.current = isMatchSetupOpen;
  const isMovieTheaterPlayingRef = useRef(false);
  isMovieTheaterPlayingRef.current = theaterPlayingTrackId !== null;
  const isHighlightsOpenRef = useRef(isHighlightsOpen);
  isHighlightsOpenRef.current = isHighlightsOpen;
  const selectedEndlessRef = useRef(selectedEndlessMode);
  selectedEndlessRef.current = selectedEndlessMode;

  useEffect(() => {
    return saveVault.subscribe((nextVault) => {
      setVault(nextVault);
    });
  }, []);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  // Reset touch state cleanly on phase/menu transitions (placed AFTER useState)
  useTouchReset(
    touchRef,
    gameState.status,
    showTouchControls,
    isGameMenuOpen ||
      isMusicBoxOpen ||
      isCodexOpen ||
      isClubhouseOpen ||
      isMovieTheaterOpen ||
      isMatchSetupOpen,
  );

  // Win/Lose SFX stingers tied cleanly to gameState.status (100% Procedural Web Audio SFX)
  useEffect(() => {
    if (gameState.status === 'GAME_OVER') {
      soundEngine.playDefeatMotif();
      setGameOverSlideIdx(0);
      setMatchGoldDoubled(false);
      platformBridge.showInterstitialOnMatchEnd();
    } else if (gameState.status === 'VICTORY') {
      soundEngine.playVictorySummaryChime();
      setVictorySlideIdx(0);
      setMatchGoldDoubled(false);
      platformBridge.showInterstitialOnMatchEnd();
    }
  }, [gameState.status]);

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
    }
  }, [gameState.status]);

  useEffect(() => {
    const canHandleBackKey =
      gameState.status !== 'START' ||
      isGameMenuOpen ||
      isLockerRoomOpen ||
      isProfilesOpen ||
      isCareerSelectOpen ||
      isMusicBoxOpen ||
      isCodexOpen ||
      isClubhouseOpen ||
      isMovieTheaterOpen ||
      isMatchSetupOpen ||
      isHighlightsOpen;
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [
    gameState.status,
    isGameMenuOpen,
    isLockerRoomOpen,
    isProfilesOpen,
    isCareerSelectOpen,
    isMusicBoxOpen,
    isCodexOpen,
    isClubhouseOpen,
    isMovieTheaterOpen,
    isMatchSetupOpen,
    isHighlightsOpen,
  ]);

  // --- ENGINE INSTANCE (Ref-cached for 60 FPS simulation) ---
  const engineRef = useRef<SnowballStrikersEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new SnowballStrikersEngine({
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onScoreChange: (newScore) => {
        setGameState((prev) =>
          prev.score === newScore ? prev : {...prev, score: newScore},
        );
      },
      onStageChange: (stage) => {
        setGameState((prev) =>
          prev.level === stage ? prev : {...prev, level: stage},
        );
      },
      onLivesChange: (lives) => {
        setGameState((prev) =>
          prev.lives === lives ? prev : {...prev, lives},
        );
      },
      onGameOver: (finalScore) => {
        setGameState((prev) => ({
          ...prev,
          status: 'GAME_OVER',
          score: finalScore,
          lives: 0,
        }));
      },
      onVictory: (finalScore) => {
        setGameState((prev) => ({
          ...prev,
          status: 'VICTORY',
          score: finalScore,
        }));
      },
    });
  }

  const applyProfileSettingsToUi = useCallback((profile: ProfileSave) => {
    setShotAssistGuideOn(profile.settings.shotAssistEnabled);
    setNorthWindOn(profile.settings.northWindEnabled);
    const nextWingmanAssist =
      loadoutSyncManager.isWingmanAssistEnabled(profile);
    setWingmanAssistOn(nextWingmanAssist);
    const nextDominantFoot = loadoutSyncManager.getDominantFoot(profile);
    setDominantFoot(nextDominantFoot);
    const {audio} = loadoutSyncManager.syncAll({
      soundEngineInstance: soundEngine,
    });
    setActiveTrackInfo(audio.trackInfo);
    setAudioMix(audio.audioMix);
    engineRef.current?.setWingmanAssistEnabled(nextWingmanAssist);
    engineRef.current?.setDominantFoot(nextDominantFoot);
    engineRef.current?.refreshLockerProfile();
  }, []);

  // Sync initial persisted profile HUD, YouTube Playables pause/resume & async cloud save merge, then signal gameReady()
  useEffect(() => {
    engineRef.current?.syncHud();

    // Subscribe to ytgame.system.onPause / onResume (with graceful browser visibilitychange/pagehide fallback)
    const unsubLifecycle = ytPlayables.subscribeLifecycle({
      onPause: () => {
        engineRef.current?.cancelActivePointerDrag();
        engineRef.current?.flushPlaytime(false);
        saveVault.save({immediateCloud: true, notifyIndicator: false});
        soundEngine.suspendByHost();
        gameAudio.setMuted(true);
        if (
          gameStateRef.current.status === 'PLAYING' &&
          !isMusicBoxOpenRef.current &&
          !isCodexOpenRef.current &&
          !isClubhouseOpenRef.current &&
          !isMovieTheaterOpenRef.current
        ) {
          setPauseSlideIdx(0);
          setIsGameMenuOpen(true);
          setGameState((prev) =>
            prev.status === 'PLAYING' ? {...prev, status: 'PAUSED'} : prev,
          );
        }
      },
      onResume: () => {
        engineRef.current?.cancelActivePointerDrag();
        soundEngine.resumeFromHost();
        const latestMix = soundEngine.getAudioMixSettings();
        gameAudio.setMuted(!latestMix.sfxEnabled || latestMix.hostMuted);
      },
    });

    // Asynchronously load & reconcile YouTube Playables cloud save via highest-progress SaveVault resolution, then signal gameReady()
    let cancelled = false;
    void ytPlayables
      .loadData()
      .then((cloudJson) => {
        if (cancelled) return;
        if (cloudJson) {
          saveVault.reconcileCloudSave(cloudJson);
          applyProfileSettingsToUi(saveVault.getActiveProfile());
        }
      })
      .catch(() => {
        // Fault-tolerant fallback to local/in-memory profile
      })
      .finally(() => {
        if (!cancelled) {
          ytPlayables.signalGameReady();
        }
      });

    window.__sssSuspendAudioForAd = () => {
      soundEngine.suspendByHost();
      gameAudio.setMuted(true);
    };
    window.__sssResumeAudioAfterAd = () => {
      soundEngine.resumeFromHost();
      const latestMix = soundEngine.getAudioMixSettings();
      gameAudio.setMuted(!latestMix.sfxEnabled || latestMix.hostMuted);
    };

    return () => {
      cancelled = true;
      unsubLifecycle();
      delete window.__sssSuspendAudioForAd;
      delete window.__sssResumeAudioAfterAd;
    };
  }, [applyProfileSettingsToUi]);

  useEffect(() => {
    engineRef.current?.setShowShotAssistGuide(shotAssistGuideOn);
  }, [shotAssistGuideOn]);

  useEffect(() => {
    engineRef.current?.setNorthWindEnabled(northWindOn);
  }, [northWindOn]);

  useEffect(() => {
    engineRef.current?.setWingmanAssistEnabled(wingmanAssistOn);
  }, [wingmanAssistOn]);

  useEffect(() => {
    engineRef.current?.setDominantFoot(dominantFoot);
  }, [dominantFoot]);

  // Sync stage showcase presentation mode cleanly with current screen
  useEffect(() => {
    if (gameState.status === 'START') {
      engineRef.current?.setStageMode(
        isLockerRoomOpen
          ? 'LOCKER_ROOM'
          : isCareerSelectOpen
            ? 'CAREER_SELECT'
            : 'TITLE_SHOWCASE',
      );
    } else if (gameState.status === 'PLAYING') {
      engineRef.current?.setStageMode('GAMEPLAY');
    } else if (
      gameState.status === 'GAME_OVER' ||
      gameState.status === 'VICTORY'
    ) {
      if (!isHighlightsOpen) {
        engineRef.current?.setStageMode('GAMEOVER_SHOWCASE');
      }
    }
  }, [gameState.status, isLockerRoomOpen, isCareerSelectOpen, isHighlightsOpen]);

  // Session 4A: Sync live Session 2 Architectural Stadium scenery preview behind STATE_CAREER_SELECT
  useEffect(() => {
    if (!isCareerSelectOpen) {
      engineRef.current?.setCareerPreviewStadium(null);
      return;
    }
    const ep = generateCareerEpisode(careerSelectedSeason, careerSelectedEpisode);
    engineRef.current?.setCareerPreviewStadium(ep.stadiumId);
  }, [isCareerSelectOpen, careerSelectedSeason, careerSelectedEpisode]);

  // Phase 4B + Session 7A/7B: Sync state-adaptive 10-Track Polyphonic Soundtrack Engine
  // While inside STATE_MUSIC_BOX, temporarily lifts pause low-pass ducking so track previews sound crystal clear!
  const prevMusicStatusRef = useRef(gameState.status);
  useEffect(() => {
    const isPaused =
      !isMusicBoxOpen &&
      (isGameMenuOpen ||
        gameState.status === 'PAUSED' ||
        (isCodexOpen && codexReturnState === 'STATE_PAUSED')) &&
      gameState.status !== 'START';

    let screen: MusicScreenState;
    if (isMusicBoxOpen || (isClubhouseOpen && clubhouseRoomIdx === 2)) {
      // Lift any pause filter & preserve active Music Box track live on Victory Dance Floor!
      screen = 'MUSIC_BOX';
    } else if (isMovieTheaterOpen) {
      screen = 'MOVIE_THEATER';
    } else if (isCodexOpen && codexReturnState === 'STATE_PAUSED') {
      screen = 'PAUSED';
    } else if (gameState.status === 'START') {
      screen = isLockerRoomOpen ? 'LOCKER_ROOM' : 'TITLE';
    } else if (isHighlightsOpen) {
      screen = gameState.status === 'VICTORY' ? 'CUP_WON' : 'PLAYING';
    } else if (gameState.status === 'GAME_OVER' || hud.careerInEpisodeFail) {
      screen = 'GAMEOVER';
    } else if (gameState.status === 'VICTORY') {
      screen = 'CUP_WON';
    } else if (isPaused) {
      screen = 'PAUSED';
    } else if (hud.storyInCutscene) {
      screen = 'STORY_CUTSCENE';
    } else if (hud.storyInFinaleCard) {
      screen = 'CUP_WON';
    } else if (
      hud.inStageAdvance ||
      hud.storyInChapterClear ||
      hud.careerInEpisodeClear
    ) {
      screen = 'STAGE_ADVANCE';
    } else {
      screen = 'PLAYING';
    }

    const mode: MusicGameMode =
      gameState.status === 'START'
        ? isLockerRoomOpen
          ? 'LOCKER_ROOM'
          : 'TITLE'
        : hud.careerMode
          ? 'CAREER'
          : hud.storyMode
            ? 'STORY_PROLOGUE'
            : hud.endlessMode
              ? 'ENDLESS'
              : 'HOLIDAY_CUP';

    const effectiveStage = hud.careerMode
      ? hud.careerSeason >= 16
        ? 5
        : hud.careerSeason >= 11
          ? 4
          : hud.careerSeason >= 6
            ? 3
            : 1
      : hud.storyMode
        ? hud.storyChapter
        : hud.endlessMode
          ? hud.endlessKeeperLevel >= 4
            ? 5
            : hud.endlessKeeperLevel >= 3
              ? 4
              : 1
          : hud.cupStage;

    const enteredMatch =
      prevMusicStatusRef.current === 'START' && gameState.status === 'PLAYING';
    prevMusicStatusRef.current = gameState.status;

    const ambienceShouldPause =
      isPaused ||
      isMusicBoxOpen ||
      isCodexOpen ||
      isClubhouseOpen ||
      isMovieTheaterOpen ||
      (gameState.status !== 'PLAYING' && !isHighlightsOpen);
    soundEngine.setAmbiencePaused(ambienceShouldPause);

    soundEngine.setMusicState({
      screen,
      mode,
      isFireball: hud.fireballActive && gameState.status === 'PLAYING',
      stageIndex: effectiveStage,
      isPaused,
      careerSeason: hud.careerSeason,
      careerEpisode: hud.careerEpisode,
      storyChapter: hud.storyChapter,
      storyInFinale: hud.storyInFinaleCard,
      endlessStreak: hud.streak,
      endlessKeeperLevel: hud.endlessKeeperLevel,
      theaterTrackOverride: isMovieTheaterOpen ? theaterPlayingTrackId : null,
    });

    if (enteredMatch && !soundEngine.isMuted()) {
      showNowPlayingPill(soundEngine.getActiveTrackInfo());
    }
  }, [
    gameState.status,
    isGameMenuOpen,
    isLockerRoomOpen,
    isCareerSelectOpen,
    isMusicBoxOpen,
    isClubhouseOpen,
    clubhouseRoomIdx,
    isMovieTheaterOpen,
    theaterPlayingTrackId,
    isCodexOpen,
    codexReturnState,
    isHighlightsOpen,
    hud.fireballActive,
    hud.cupStage,
    hud.inStageAdvance,
    hud.endlessMode,
    hud.endlessKeeperLevel,
    hud.streak,
    hud.storyMode,
    hud.storyChapter,
    hud.storyInCutscene,
    hud.storyInChapterClear,
    hud.storyInFinaleCard,
    hud.careerMode,
    hud.careerSeason,
    hud.careerEpisode,
    hud.careerInEpisodeClear,
    hud.careerInEpisodeFail,
    showNowPlayingPill,
  ]);

  // Sync live Locker Room preview loadout (highlighted item in active category + equipped items in other slots)
  // Automatically switches the upper showcase cleanly between Striker, Rival Goalkeeper, Scenic Stadium, Ornaments, Mascots & Pro Skills!
  const syncLockerPreview = useCallback((catIdx: number, itemIdx: number) => {
    const snap = lockerStore.getSnapshot();
    const catCount = LOCKER_ROOM_TABS.length;
    const safeCatIdx = ((catIdx % catCount) + catCount) % catCount;
    const cat = LOCKER_ROOM_TABS[safeCatIdx];
    if (cat.id === 'skills') {
      engineRef.current?.setLockerShowcaseSubject('SKILLS');
      engineRef.current?.setLockerPreviewLoadout({...snap.equipped});
      return;
    }
    const items = getItemsByCategory(cat.id);
    if (items.length === 0) return;
    const safeItemIdx = ((itemIdx % items.length) + items.length) % items.length;
    const highlighted = items[safeItemIdx];
    const subject =
      cat.id === 'goalie'
        ? 'GOALIE'
        : cat.id === 'stadium'
          ? 'STADIUM'
          : cat.id === 'ornament'
            ? 'ORNAMENTS'
            : cat.id === 'mascot'
              ? 'MASCOT'
              : cat.id === 'explosion'
                ? 'EXPLOSION'
                : 'STRIKER';
    engineRef.current?.setLockerShowcaseSubject(subject);
    engineRef.current?.setLockerPreviewLoadout({
      ...snap.equipped,
      [cat.id]: highlighted.id,
    });
  }, []);

  // Declaratively keep live Striker / Rival Goalkeeper / Stadium / Ornament preview 100% synced across all 6 tabs
  useEffect(() => {
    if (!isLockerRoomOpen) {
      engineRef.current?.setLockerShowcaseSubject('STRIKER');
      engineRef.current?.setLockerPreviewLoadout(null);
      return;
    }
    syncLockerPreview(lockerCategoryIdx, lockerItemIdx);
  }, [
    isLockerRoomOpen,
    lockerCategoryIdx,
    lockerItemIdx,
    hud.equipped,
    syncLockerPreview,
  ]);

  const closeLockerRoom = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    const {audio} = loadoutSyncManager.syncAll({
      soundEngineInstance: soundEngine,
      mode: 'TITLE',
    });
    setActiveTrackInfo(audio.trackInfo);
    setAudioMix(audio.audioMix);
    engineRef.current?.setLockerShowcaseSubject('STRIKER');
    engineRef.current?.setLockerPreviewLoadout(null);
    engineRef.current?.refreshLockerProfile();
    setIsLockerRoomOpen(false);
  }, []);

  // Register Phase 5A Two-Tier Locker Room Carousel opener bridge
  useEffect(() => {
    return registerLockerRoomOpener((options?: LockerRoomCarouselOptions) => {
      const snap = lockerStore.getSnapshot();
      const catMap: Record<
        NonNullable<LockerRoomCarouselOptions['category']>,
        LockerTabId | null
      > = {
        ALL: null,
        JERSEY: 'jersey',
        HAT_SCARF: 'hat',
        BALL: 'ball',
        GOALIE: 'goalie',
        STADIUM: 'stadium',
        ORNAMENT: 'ornament',
        MASCOT: 'mascot',
        EXPLOSION: 'explosion',
        SKILLS: 'skills',
        FLAG: null,
      };
      const targetCatId = options?.category ? catMap[options.category] : null;
      const startCatIdx = targetCatId
        ? Math.max(
            0,
            LOCKER_ROOM_TABS.findIndex((c) => c.id === targetCatId),
          )
        : 0;
      const startCat = LOCKER_ROOM_TABS[startCatIdx];
      let equippedIdx = 0;
      if (startCat.id !== 'skills') {
        const items = getItemsByCategory(startCat.id);
        equippedIdx = Math.max(
          0,
          items.findIndex((it) => it.id === snap.equipped[startCat.id]),
        );
      }

      setLockerCategoryIdx(startCatIdx);
      setLockerItemIdx(equippedIdx);
      engineRef.current?.refreshLockerProfile();
      syncLockerPreview(startCatIdx, equippedIdx);

      setIsGameMenuOpen(false);
      setIsProfilesOpen(false);
      setIsCareerSelectOpen(false);
      setIsMusicBoxOpen(false);
      setIsCodexOpen(false);
      setIsClubhouseOpen(false);
      setIsMovieTheaterOpen(false);
      setGameState((prev) =>
        prev.status === 'START' ? prev : {...prev, status: 'START'},
      );
      setIsLockerRoomOpen(true);
    });
  }, [syncLockerPreview]);

  const openCareerSelect = useCallback(
    (explicitSeason?: number, explicitEpisode?: number) => {
      soundEngine.playPrimaryCtaChime();
      engineRef.current?.flushPlaytime(false);
      const prof = saveVault.getActiveProfile();
      const targetSe =
        explicitSeason !== undefined && explicitEpisode !== undefined
          ? {season: explicitSeason, episode: explicitEpisode}
          : globalIndexToSeasonEpisode(prof.currentCareerEpisode);

      setCareerSelectedSeason(targetSe.season);
      setCareerSelectedEpisode(targetSe.episode);
      const targetEp = generateCareerEpisode(targetSe.season, targetSe.episode);
      engineRef.current?.setCareerPreviewStadium(targetEp.stadiumId);

      setIsGameMenuOpen(false);
      setIsLockerRoomOpen(false);
      setIsProfilesOpen(false);
      setIsMusicBoxOpen(false);
      setIsCodexOpen(false);
      setIsClubhouseOpen(false);
      setIsMovieTheaterOpen(false);
      setIsHighlightsOpen(false);
      setGameState((prev) =>
        prev.status === 'START' ? prev : {...prev, status: 'START'},
      );
      setIsCareerSelectOpen(true);
    },
    [],
  );

  const closeCareerSelect = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    engineRef.current?.setCareerPreviewStadium(null);
    setIsCareerSelectOpen(false);
  }, []);

  const handleSelectCareerSeasonEpisode = useCallback(
    (season: number, episode: number) => {
      setCareerSelectedSeason(season);
      setCareerSelectedEpisode(episode);
      const nextEp = generateCareerEpisode(season, episode);
      engineRef.current?.setCareerPreviewStadium(nextEp.stadiumId);
    },
    [],
  );

  const handleKickOffCareerEpisode = useCallback(
    (season: number, episode: number) => {
      soundEngine.resumeFromHost();
      const {audio} = loadoutSyncManager.syncAll({
        soundEngineInstance: soundEngine,
        mode: 'CAREER_SEASONS',
        audioContext: {
          screen: 'PLAYING',
          careerSeason: season,
          careerEpisode: episode,
          isPaused: false,
        },
      });
      setActiveTrackInfo(audio.trackInfo);
      setAudioMix(audio.audioMix);
      setSelectedEndlessMode(false);
      setIsGameMenuOpen(false);
      setIsLockerRoomOpen(false);
      setIsProfilesOpen(false);
      setIsCareerSelectOpen(false);
      setIsMusicBoxOpen(false);
      setIsCodexOpen(false);
      setIsClubhouseOpen(false);
      setIsMovieTheaterOpen(false);
      setIsHighlightsOpen(false);

      const epCfg = generateCareerEpisode(season, episode);
      engineRef.current?.startCareerEpisode(season, episode, true);
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        level: season,
        score: 0,
        lives:
          epCfg.storyMeta?.startingLivesOverride ??
          (getConfig('startingLives') as number),
      }));
      if (sdk) {
        sdk.startGame();
      }
    },
    [sdk],
  );

  const openProfileVault = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    engineRef.current?.flushPlaytime(false);
    setVault(saveVault.getVaultSnapshot());
    setIsGameMenuOpen(false);
    setIsLockerRoomOpen(false);
    setIsCareerSelectOpen(false);
    setIsMusicBoxOpen(false);
    setIsCodexOpen(false);
    setIsClubhouseOpen(false);
    setIsMovieTheaterOpen(false);
    setIsProfilesOpen(true);
  }, []);

  const closeProfileVault = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    engineRef.current?.refreshLockerProfile();
    setIsProfilesOpen(false);
  }, []);

  const handleSwitchProfileSlot = useCallback(
    (slotIndex: ProfileSlotIndex) => {
      soundEngine.playEquipChime();
      const nextProfile = saveVault.switchProfile(slotIndex);
      applyProfileSettingsToUi(nextProfile);
      engineRef.current?.resetMatchState();
      engineRef.current?.refreshLockerProfile();
      engineRef.current?.setStageMode('TITLE_SHOWCASE', true);
    },
    [applyProfileSettingsToUi],
  );

  const handleRenameProfileSlot = useCallback(
    (slotIndex: ProfileSlotIndex, newName: string) => {
      saveVault.renameSlot(slotIndex, newName);
      engineRef.current?.refreshLockerProfile();
    },
    [],
  );

  const handleResetProfileSlot = useCallback(
    (slotIndex: ProfileSlotIndex) => {
      const {resetProfile, wasActiveSlot} = saveVault.resetSlot(slotIndex);
      setVault(saveVault.getVaultSnapshot());
      if (wasActiveSlot) {
        applyProfileSettingsToUi(resetProfile);
        engineRef.current?.resetMatchState();
        engineRef.current?.refreshLockerProfile();
        engineRef.current?.setStageMode('TITLE_SHOWCASE', true);
        levelStartScoreRef.current = 0;
        prevLevelRef.current = 1;
        runWonRef.current = false;
        setCareerSelectedSeason(1);
        setCareerSelectedEpisode(1);
        setGameState((prev) => ({
          ...prev,
          score: 0,
          level: 1,
          lives: getConfig('startingLives') as number,
        }));
      }
    },
    [applyProfileSettingsToUi],
  );

  const handleExportSaveCode = useCallback((slotIndex?: ProfileSlotIndex) => {
    engineRef.current?.flushPlaytime(false);
    return saveVault.exportSaveCode(slotIndex);
  }, []);

  const handleImportSaveCode = useCallback(
    (code: string, slotIndex?: ProfileSlotIndex) => {
      const res = saveVault.importSaveCode(code, slotIndex);
      if (res.ok) {
        const targetSlot = slotIndex ?? saveVault.getActiveSlot();
        if (targetSlot === saveVault.getActiveSlot()) {
          applyProfileSettingsToUi(res.profile);
          engineRef.current?.resetMatchState();
          engineRef.current?.refreshLockerProfile();
          engineRef.current?.setStageMode('TITLE_SHOWCASE', true);
        }
      }
      return res;
    },
    [applyProfileSettingsToUi],
  );

  // Hotfix 16A: Strictly gate keyboard Wingman & match listeners to active playable PLAYING states
  // so keys pressed in Pause, Clubhouse, Codex, Movie Theater, Music Box, or Title never bleed into gameplay!
  const isLiveMatchInputActive =
    gameState.status === 'PLAYING' &&
    !isGameMenuOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !isClubhouseOpen &&
    !isMovieTheaterOpen &&
    !isLockerRoomOpen &&
    !isProfilesOpen &&
    !isCareerSelectOpen;
  const inputRef = useInput(canvasRef, isLiveMatchInputActive);

  // Hotfix 16A: Clear any active canvas drag lock cleanly whenever an overlay opens or window loses focus
  useEffect(() => {
    if (!isLiveMatchInputActive) {
      engineRef.current?.cancelActivePointerDrag();
    }
  }, [isLiveMatchInputActive]);

  useEffect(() => {
    const onBlur = () => {
      engineRef.current?.cancelActivePointerDrag();
    };
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, []);

  // --- RUN LIFECYCLE ---
  const startRun = useCallback(
    (
      level: number,
      score: number,
      startEndless = false,
      animateKickOff = false,
    ) => {
      levelStartScoreRef.current = score;
      prevLevelRef.current = level;
      runWonRef.current = false;
      soundEngine.resumeFromHost();
      const safeStage = startEndless
        ? 1
        : Math.max(1, Math.min(level, TOTAL_CUP_STAGES));
      const {audio} = loadoutSyncManager.syncAll({
        soundEngineInstance: soundEngine,
        mode: startEndless ? 'ENDLESS_STREAK' : 'HOLIDAY_CUP',
        audioContext: {
          screen: 'PLAYING',
          stageIndex: safeStage,
          isPaused: false,
        },
      });
      setActiveTrackInfo(audio.trackInfo);
      setAudioMix(audio.audioMix);
      setSelectedEndlessMode(startEndless);
      setIsGameMenuOpen(false);
      setIsLockerRoomOpen(false);
      setIsProfilesOpen(false);
      setIsCareerSelectOpen(false);
      setIsMusicBoxOpen(false);
      setIsCodexOpen(false);
      setIsClubhouseOpen(false);
      setIsMovieTheaterOpen(false);
      setIsHighlightsOpen(false);

      engineRef.current?.resetRun(
        score,
        startEndless,
        animateKickOff,
        safeStage,
      );
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        level: safeStage,
        score,
        lives: getConfig('startingLives') as number,
      }));

      if (sdk) {
        sdk.startGame();
      }
    },
    [sdk],
  );

  const initGame = useCallback(
    (forceEndless?: boolean) => {
      soundEngine.playPrimaryCtaChime();
      const endless = forceEndless ?? selectedEndlessRef.current;
      const fromTitle = gameStateRef.current.status === 'START';
      if (!endless && persistenceEnabled && !runWonRef.current) {
        startRun(
          gameStateRef.current.level,
          levelStartScoreRef.current,
          false,
          fromTitle,
        );
      } else {
        startRun(1, 0, endless, fromTitle);
      }
    },
    [startRun, persistenceEnabled],
  );

  autoStartHandlerRef.current = () => {
    if (gameStateRef.current.status === 'START') {
      initGame(false);
    }
  };

  const resetGame = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    startRun(1, 0, selectedEndlessRef.current, false);
  }, [startRun]);

  const continueEndless = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setSelectedEndlessMode(true);
    setIsHighlightsOpen(false);
    engineRef.current?.enableEndlessMode();
    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
    }));
  }, []);

  const returnToModeSelect = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    engineRef.current?.flushPlaytime(false);
    setIsGameMenuOpen(false);
    setIsLockerRoomOpen(false);
    setIsProfilesOpen(false);
    setIsCareerSelectOpen(false);
    setIsMusicBoxOpen(false);
    setIsCodexOpen(false);
    setIsClubhouseOpen(false);
    setIsMovieTheaterOpen(false);
    setIsHighlightsOpen(false);
    levelStartScoreRef.current = 0;
    runWonRef.current = false;
    engineRef.current?.returnToTitleMenu();
    setGameState((prev) => ({
      ...prev,
      status: 'START',
      score: 0,
      level: 1,
      lives: getConfig('startingLives') as number,
    }));
  }, []);

  const openHighlightsReel = useCallback(() => {
    if (!engineRef.current?.enterHighlightsReel(0, true)) return;
    soundEngine.playPrimaryCtaChime();
    setHighlightIndex(0);
    setHighlightSlowMo(true);
    setIsHighlightsOpen(true);
  }, []);

  const closeHighlightsReel = useCallback(() => {
    engineRef.current?.exitHighlightsReel();
    setIsHighlightsOpen(false);
  }, []);

  const handleChangeHighlightIndex = useCallback((nextIdx: number) => {
    setHighlightIndex(nextIdx);
    engineRef.current?.setHighlightReelIndex(nextIdx);
  }, []);

  const handleToggleHighlightSpeed = useCallback(() => {
    setHighlightSlowMo((prev) => {
      const next = !prev;
      engineRef.current?.setHighlightReelSpeed(next);
      return next;
    });
  }, []);

  // Session 7B: Open/Close Music Box Jukebox & Independent Music/SFX/Volume/Track Handlers
  const openMusicBox = useCallback(
    (returnTo: 'STATE_TITLE' | 'STATE_PAUSED') => {
      soundEngine.unlock();
      soundEngine.playPrimaryCtaChime();
      setMusicBoxReturnState(returnTo);
      setIsGameMenuOpen(false);
      setIsLockerRoomOpen(false);
      setIsProfilesOpen(false);
      setIsCareerSelectOpen(false);
      setIsCodexOpen(false);
      setIsClubhouseOpen(false);
      setIsMovieTheaterOpen(false);
      setIsMusicBoxOpen(true);
    },
    [],
  );

  const closeMusicBox = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setIsMusicBoxOpen(false);
    if (musicBoxReturnStateRef.current === 'STATE_PAUSED') {
      setIsGameMenuOpen(true);
    }
  }, []);

  // Session 11: Open/Close Interactive Illustrated `HOW TO PLAY CODEX` (`STATE_CODEX`)
  const openCodex = useCallback(
    (returnTo: 'STATE_TITLE' | 'STATE_PAUSED') => {
      soundEngine.unlock();
      soundEngine.playPrimaryCtaChime();
      setCodexReturnState(returnTo);
      setIsGameMenuOpen(false);
      setIsLockerRoomOpen(false);
      setIsProfilesOpen(false);
      setIsCareerSelectOpen(false);
      setIsMusicBoxOpen(false);
      setIsClubhouseOpen(false);
      setIsMovieTheaterOpen(false);
      setIsCodexOpen(true);
    },
    [],
  );

  const closeCodex = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setIsCodexOpen(false);
    if (codexReturnStateRef.current === 'STATE_PAUSED') {
      setIsGameMenuOpen(true);
    }
  }, []);

  // Session 14A: Open/Close `CLUBHOUSE` Hub (`STATE_CLUBHOUSE`) + Room 01 & Room 02 Callbacks
  const openClubhouse = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playPrimaryCtaChime();
    setIsGameMenuOpen(false);
    setIsLockerRoomOpen(false);
    setIsProfilesOpen(false);
    setIsCareerSelectOpen(false);
    setIsMusicBoxOpen(false);
    setIsCodexOpen(false);
    setIsMovieTheaterOpen(false);
    setIsClubhouseOpen(true);
  }, []);

  const closeClubhouse = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    engineRef.current?.refreshLockerProfile();
    setIsClubhouseOpen(false);
  }, []);

  // Session 15A: Open/Close Progression-Locked `MOVIE THEATER` (`STATE_MOVIE_THEATER`)
  const openMovieTheater = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playPrimaryCtaChime();
    setIsGameMenuOpen(false);
    setIsLockerRoomOpen(false);
    setIsProfilesOpen(false);
    setIsCareerSelectOpen(false);
    setIsMusicBoxOpen(false);
    setIsCodexOpen(false);
    setIsClubhouseOpen(false);
    setTheaterPlayingTrackId(null);
    setIsMovieTheaterOpen(true);
  }, []);

  const closeMovieTheater = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setTheaterPlayingTrackId(null);
    setIsMovieTheaterOpen(false);
  }, []);

  // Hotfix 16D-1: Open/Close Consolidated `MATCH SETUP` Modal
  const openMatchSetup = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playPrimaryCtaChime();
    setIsGameMenuOpen(false);
    setIsLockerRoomOpen(false);
    setIsProfilesOpen(false);
    setIsCareerSelectOpen(false);
    setIsMusicBoxOpen(false);
    setIsCodexOpen(false);
    setIsClubhouseOpen(false);
    setIsMovieTheaterOpen(false);
    setIsMatchSetupOpen(true);
  }, []);

  const closeMatchSetup = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setIsMatchSetupOpen(false);
  }, []);

  const handleMarkTheaterReelWatched = useCallback((reelId: string) => {
    saveVault.markTheaterReelWatched(reelId);
  }, []);

  const handleTheaterPlayingChange = useCallback(
    (playing: boolean, trackId: SoundtrackId | null) => {
      setTheaterPlayingTrackId(playing ? trackId : null);
    },
    [],
  );

  const handleClubhouseConeDrillFinished = useCallback(
    (res: {
      score: number;
      conesHit: number;
      maxStreak: number;
      goldReward: number;
      difficulty: ConeDrillDifficulty;
    }): {isNewBest: boolean} => {
      const saved = saveVault.recordConeDrillComplete({
        score: res.score,
        goldEarned: res.goldReward,
        activateBoost: true,
      });
      soundEngine.playThreeStarCrateFanfare();
      engineRef.current?.refreshLockerProfile();
      return {isNewBest: saved.isNewBest};
    },
    [],
  );

  const handleClubhouseInterviewComplete = useCallback(
    (res: {
      moraleGain: number;
      goldEarned: number;
    }): {actualMoraleGain: number} => {
      const saved = saveVault.recordMediaInterviewComplete({
        moraleGain: res.moraleGain,
        goldEarned: res.goldEarned,
      });
      soundEngine.playStageAdvanceFanfare(true);
      engineRef.current?.refreshLockerProfile();
      return {actualMoraleGain: saved.actualMoraleGain};
    },
    [],
  );

  const handleClubhouseDanceFinished = useCallback(
    (res: {
      score: number;
      maxMultiplier: number;
      perfectCount: number;
      greatCount: number;
      goldReward: number;
      moraleGain: number;
    }): {isNewBest: boolean; actualMoraleGain: number} => {
      const saved = saveVault.recordDanceFloorComplete({
        score: res.score,
        goldEarned: res.goldReward,
        moraleGain: res.moraleGain,
      });
      soundEngine.playThreeStarCrateFanfare();
      engineRef.current?.refreshLockerProfile();
      return {
        isNewBest: saved.isNewBest,
        actualMoraleGain: saved.actualMoraleGain,
      };
    },
    [],
  );

  const handleClubhouseCharityFinished = useCallback(
    (res: {
      giftsDelivered: number;
      score: number;
      starsEarned: number;
      goldReward: number;
    }): {isNewBest: boolean} => {
      const saved = saveVault.recordCharityTossComplete({
        giftsDelivered: res.giftsDelivered,
        starsEarned: res.starsEarned,
        goldEarned: res.goldReward,
      });
      soundEngine.playThreeStarCrateFanfare();
      engineRef.current?.refreshLockerProfile();
      return {isNewBest: saved.isNewBest};
    },
    [],
  );

  const handleSelectTrackIndex = useCallback((nextIdx: number) => {
    soundEngine.playCarouselTap();
    const info = soundEngine.setSelectedTrackIndex(nextIdx, true);
    setActiveTrackInfo(info);
    saveVault.setSelectedTrackIndex(info.trackNumber - 1);
    saveVault.save({immediateCloud: false});
  }, []);

  const handleStepTrack = useCallback((delta: 1 | -1) => {
    soundEngine.playCarouselTap();
    const curIdx = soundEngine.getSelectedTrackIndex();
    const total = SOUNDTRACK_TRACKS.length;
    const nextIdx = (curIdx + delta + total) % total;
    const info = soundEngine.setSelectedTrackIndex(nextIdx, true);
    setActiveTrackInfo(info);
    saveVault.setSelectedTrackIndex(nextIdx);
    saveVault.save({immediateCloud: false});
  }, []);

  const handleToggleAutoTracks = useCallback(() => {
    soundEngine.playCarouselTap();
    const cur = soundEngine.getActiveTrackInfo();
    if (cur.isAuto) {
      const idx = cur.trackNumber - 1;
      const info = soundEngine.setSelectedTrackIndex(idx, true);
      setActiveTrackInfo(info);
      saveVault.setSelectedTrackIndex(idx);
    } else {
      const info = soundEngine.setTrackById('auto', true);
      setActiveTrackInfo(info);
      saveVault.setSelectedTrackId('auto');
    }
    saveVault.save({immediateCloud: false});
  }, []);

  const handleToggleMusicEnabled = useCallback(() => {
    const nextEnabled = !soundEngine.getAudioMixSettings().musicEnabled;
    soundEngine.setMusicEnabled(nextEnabled);
    if (soundEngine.getAudioMixSettings().sfxEnabled) {
      soundEngine.playPrimaryCtaChime();
    }
    saveVault.updateSettings({musicEnabled: nextEnabled});
    saveVault.save({immediateCloud: false});
  }, []);

  const handleToggleSfxEnabled = useCallback(() => {
    const nextEnabled = !soundEngine.getAudioMixSettings().sfxEnabled;
    soundEngine.setSfxEnabled(nextEnabled);
    if (nextEnabled) {
      soundEngine.playSfxTestChime(0);
    }
    saveVault.updateSettings({sfxEnabled: nextEnabled});
    saveVault.save({immediateCloud: false});
  }, []);

  const handleChangeMusicVolume = useCallback(
    (vol: number, commit: boolean) => {
      soundEngine.unlock();
      soundEngine.setMusicVolume(vol);
      if (commit) {
        saveVault.updateSettings({musicVolume: vol});
        saveVault.save({immediateCloud: true});
      }
    },
    [],
  );

  const handleChangeSfxVolume = useCallback(
    (vol: number, commit: boolean) => {
      soundEngine.unlock();
      soundEngine.setSfxVolume(vol);
      if (vol > 0.01 && soundEngine.getAudioMixSettings().sfxEnabled) {
        soundEngine.playSfxTestChime(commit ? 0 : 120);
      }
      if (commit) {
        saveVault.updateSettings({sfxVolume: vol});
        saveVault.save({immediateCloud: true});
      }
    },
    [],
  );

  const handleTestSfxChime = useCallback(() => {
    soundEngine.playSfxTestChime(0);
  }, []);

  const handlePreviewStadiumRoar = useCallback(() => {
    soundEngine.playStadiumRoarPreview();
  }, []);

  const handlePreviewFrostChime = useCallback(() => {
    soundEngine.playFrostFreeze();
  }, []);

  const handleToggleMasterAudio = useCallback(() => {
    const mix = soundEngine.getAudioMixSettings();
    const currentlyActive = mix.musicEnabled || mix.sfxEnabled;
    const nextEnabled = !currentlyActive;
    soundEngine.unlock();
    soundEngine.setMusicEnabled(nextEnabled);
    soundEngine.setSfxEnabled(nextEnabled);
    if (nextEnabled) {
      soundEngine.playPrimaryCtaChime();
    }
    saveVault.updateSettings({
      musicEnabled: nextEnabled,
      sfxEnabled: nextEnabled,
    });
    saveVault.save({immediateCloud: false});
  }, []);

  const toggleNorthWind = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setNorthWindOn((prev) => {
      const next = !prev;
      saveVault.updateSettings({northWindEnabled: next});
      return next;
    });
  }, []);

  const toggleWingmanAssist = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setWingmanAssistOn((prev) => {
      const next = !prev;
      saveVault.updateSettings({wingmanAssistEnabled: next});
      engineRef.current?.setWingmanAssistEnabled(next);
      return next;
    });
  }, []);

  const handleCycleDominantFoot = useCallback(() => {
    soundEngine.playEquipChime();
    setDominantFoot((prev) => {
      const next = cycleDominantFoot(prev);
      saveVault.setDominantFoot(next);
      engineRef.current?.setDominantFoot(next);
      return next;
    });
  }, []);

  const handleSelectDominantFoot = useCallback((nextFoot: DominantFoot) => {
    soundEngine.playEquipChime();
    setDominantFoot(nextFoot);
    saveVault.setDominantFoot(nextFoot);
    engineRef.current?.setDominantFoot(nextFoot);
  }, []);

  const handleFinishEndlessRun = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    setIsGameMenuOpen(false);
    engineRef.current?.finishEndlessRun();
  }, []);

  const startStoryPrologue = useCallback(
    (explicitChapter?: number) => {
      soundEngine.playPrimaryCtaChime();
      soundEngine.resumeFromHost();
      const activeProf = saveVault.getActiveProfile();
      const targetChapter =
        explicitChapter ??
        (activeProf.storyCompleted ? 1 : activeProf.storyChapterUnlocked);

      const {audio} = loadoutSyncManager.syncAll({
        soundEngineInstance: soundEngine,
        mode: 'ROAD_TO_2027',
        audioContext: {
          screen: 'STORY_CUTSCENE',
          storyChapter: targetChapter,
          isPaused: false,
        },
      });
      setActiveTrackInfo(audio.trackInfo);
      setAudioMix(audio.audioMix);

      setSelectedEndlessMode(false);
      setIsGameMenuOpen(false);
      setIsLockerRoomOpen(false);
      setIsProfilesOpen(false);
      setIsCareerSelectOpen(false);
      setIsMusicBoxOpen(false);
      setIsCodexOpen(false);
      setIsClubhouseOpen(false);
      setIsMovieTheaterOpen(false);
      setIsHighlightsOpen(false);

      engineRef.current?.startStoryChapter(targetChapter, true);
      setGameState((prev) => ({
        ...prev,
        status: 'PLAYING',
        level: targetChapter,
        score: 0,
        lives: STORY_STARTING_STARS,
      }));
      if (sdk) {
        sdk.startGame();
      }
    },
    [sdk],
  );

  const handleLaunchCareerSeason1 = useCallback(() => {
    soundEngine.resumeFromHost();
    engineRef.current?.launchCareerSeason1();
    openCareerSelect();
  }, [openCareerSelect]);

  const handleLaunchTheaterUnlockStage = useCallback(
    (reel: MovieTheaterReelSpec) => {
      const {target} = getTheaterReelUnlockLaunch(reel);
      setTheaterPlayingTrackId(null);
      setIsMovieTheaterOpen(false);
      if (target.mode === 'story') {
        startStoryPrologue(target.chapter);
      } else if (target.mode === 'career') {
        handleKickOffCareerEpisode(target.season, target.episode);
      } else {
        initGame(false);
      }
    },
    [handleKickOffCareerEpisode, initGame, startStoryPrologue],
  );

  // Session 8: One-Tap Quick-Launch Mode Handlers directly inside STATE_LOCKER_ROOM
  const handleLockerQuickPlayCareer = useCallback(() => {
    const {audio} = loadoutSyncManager.syncAll({
      soundEngineInstance: soundEngine,
      mode: 'CAREER_SELECT',
      flushSave: true,
    });
    setActiveTrackInfo(audio.trackInfo);
    setAudioMix(audio.audioMix);
    engineRef.current?.setLockerShowcaseSubject('STRIKER');
    engineRef.current?.setLockerPreviewLoadout(null);
    engineRef.current?.refreshLockerProfile();
    openCareerSelect();
  }, [openCareerSelect]);

  const handleLockerQuickPlayEndless = useCallback(() => {
    soundEngine.playPrimaryCtaChime();
    engineRef.current?.setLockerShowcaseSubject('STRIKER');
    engineRef.current?.setLockerPreviewLoadout(null);
    const {audio} = loadoutSyncManager.syncAll({
      soundEngineInstance: soundEngine,
      mode: 'ENDLESS_STREAK',
      flushSave: true,
    });
    setActiveTrackInfo(audio.trackInfo);
    setAudioMix(audio.audioMix);
    engineRef.current?.refreshLockerProfile();
    startRun(1, 0, true, true);
  }, [startRun]);

  // --- PLAYGROUND SDK SCORE & LIFECYCLE REPORTING ---
  usePlaygroundGameLifecycle(gameState, sdk);

  // Auto-start when ?autoplay is in the URL
  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      assetsReady &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      initGame(false);
    }
  }, [assetsReady, initGame]);

  // Lock engine logical coordinate frame strictly to 540x960 (9:16 portrait)
  useEffect(() => {
    engineRef.current?.setViewport(LOGICAL_WIDTH, LOGICAL_HEIGHT);
  }, []);

  // Track exact rendered 9:16 stage dimensions so Top HUD (y: 12) & peripheral callouts stay 1:1 with 540x960 logical coords
  const [stageSize, setStageSize] = useState({
    w: LOGICAL_WIDTH,
    h: LOGICAL_HEIGHT,
  });

  useLayoutEffect(() => {
    let cancelled = false;
    let rafId = 0;

    const applyStageMetrics = () => {
      if (cancelled) return;
      const el = canvasWrapRef.current ?? canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bufW = Math.floor(LOGICAL_WIDTH * dpr);
      const bufH = Math.floor(LOGICAL_HEIGHT * dpr);
      const prev = lastStageMetricsRef.current;

      if (
        Math.abs(rect.width - prev.w) < 0.5 &&
        Math.abs(rect.height - prev.h) < 0.5 &&
        dpr === prev.dpr &&
        bufW === prev.bufW &&
        bufH === prev.bufH
      ) {
        return;
      }

      lastStageMetricsRef.current = {
        w: rect.width,
        h: rect.height,
        dpr,
        bufW,
        bufH,
      };

      const canvas = canvasRef.current;
      if (canvas && (canvas.width !== bufW || canvas.height !== bufH)) {
        canvas.width = bufW;
        canvas.height = bufH;
      }

      setStageSize((curr) =>
        Math.abs(curr.w - rect.width) < 0.5 &&
        Math.abs(curr.h - rect.height) < 0.5
          ? curr
          : {w: rect.width, h: rect.height},
      );
    };

    const scheduleStageSync = () => {
      if (cancelled) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        applyStageMetrics();
      });
    };

    applyStageMetrics();
    window.addEventListener('resize', scheduleStageSync);
    window.addEventListener('orientationchange', scheduleStageSync);

    let ro: ResizeObserver | null = null;
    const observeTarget =
      rootViewportRef.current ??
      (typeof document !== 'undefined' ? document.documentElement : null);
    if (typeof ResizeObserver !== 'undefined' && observeTarget) {
      ro = new ResizeObserver(scheduleStageSync);
      ro.observe(observeTarget);
    }

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleStageSync);
      window.removeEventListener('orientationchange', scheduleStageSync);
      ro?.disconnect();
    };
  }, []);

  // Global keyboard shortcuts: Escape / P toggles Pause Carousel, R restarts on Game Over
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl?.isContentEditable ||
        targetEl?.closest?.('input, textarea, select')
      ) {
        return;
      }

      // Session 1: Pressing Backspace or Z triggers Holiday Rewind during the 2.2s Rewind Prompt!
      if (
        (e.key === 'Backspace' ||
          e.code === 'Backspace' ||
          e.key === 'z' ||
          e.key === 'Z' ||
          e.code === 'KeyZ') &&
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        engineRef.current?.triggerHolidayRewind()
      ) {
        e.preventDefault();
        return;
      }

      // Session 3: Keyboard cutscene controls (Space/Enter advances dialogue, Escape skips cutscene!)
      if (
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        engineRef.current?.isInStoryCutscene()
      ) {
        if (e.key === 'Escape' || e.code === 'Escape') {
          e.preventDefault();
          engineRef.current.skipStoryCutscene();
          return;
        }
        if (
          e.key === 'Enter' ||
          e.code === 'Enter' ||
          e.key === ' ' ||
          e.code === 'Space'
        ) {
          e.preventDefault();
          engineRef.current.advanceStoryCutscene();
          return;
        }
      }

      // E4: Pressing Space or Escape immediately skips an active Broadcast Instant Replay!
      if (
        (e.key === 'Escape' ||
          e.code === 'Escape' ||
          e.key === ' ' ||
          e.code === 'Space') &&
        gameStateRef.current.status === 'PLAYING' &&
        !isGameMenuOpenRef.current &&
        engineRef.current?.isInInstantReplay()
      ) {
        e.preventDefault();
        engineRef.current.skipInstantReplay();
        return;
      }

      if (
        e.key === 'Escape' ||
        e.code === 'Escape' ||
        ((e.key === 'p' || e.key === 'P') &&
          (gameStateRef.current.status === 'PLAYING' ||
            gameStateRef.current.status === 'PAUSED'))
      ) {
        e.preventDefault();
        if (isCodexOpenRef.current) {
          closeCodex();
          return;
        }
        if (isClubhouseOpenRef.current) {
          closeClubhouse();
          return;
        }
        if (isMovieTheaterOpenRef.current) {
          if (!isMovieTheaterPlayingRef.current) {
            closeMovieTheater();
          }
          return;
        }
        if (isMatchSetupOpenRef.current) {
          closeMatchSetup();
          return;
        }
        if (isMusicBoxOpenRef.current) {
          closeMusicBox();
          return;
        }
        if (isHighlightsOpenRef.current) {
          soundEngine.playPrimaryCtaChime();
          closeHighlightsReel();
          return;
        }
        if (isProfilesOpenRef.current) {
          closeProfileVault();
          return;
        }
        if (isCareerSelectOpenRef.current) {
          closeCareerSelect();
          return;
        }
        if (isLockerRoomOpenRef.current) {
          closeLockerRoom();
          return;
        }
        const status = gameStateRef.current.status;
        if (status === 'PLAYING') {
          setIsGameMenuOpen((open) => {
            if (!open) setPauseSlideIdx(0);
            return !open;
          });
        } else if (status === 'PAUSED') {
          soundEngine.resumeFromHost();
          setIsGameMenuOpen(false);
          setGameState((prev) => ({...prev, status: 'PLAYING'}));
        } else if (status === 'GAME_OVER' || status === 'VICTORY') {
          returnToModeSelect();
        } else if (status === 'START') {
          exitChat({}).catch(() => {});
        }
        return;
      }

      if (
        (e.key === 'r' || e.key === 'R') &&
        gameStateRef.current.status === 'GAME_OVER' &&
        !isHighlightsOpenRef.current &&
        !isMusicBoxOpenRef.current &&
        !isCodexOpenRef.current &&
        !isClubhouseOpenRef.current &&
        !isMovieTheaterOpenRef.current
      ) {
        e.preventDefault();
        initGame();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    closeCareerSelect,
    closeClubhouse,
    closeCodex,
    closeHighlightsReel,
    closeLockerRoom,
    closeMovieTheater,
    closeMusicBox,
    closeProfileVault,
    exitChat,
    initGame,
    returnToModeSelect,
  ]);

  // Direct play-surface pointer swipe & mid-air aftertouch listeners on <canvas>
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const toLocal = (e: PointerEvent) =>
      clientToLogical(e.clientX, e.clientY, canvas.getBoundingClientRect());

    const onDown = (e: PointerEvent) => {
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isMusicBoxOpenRef.current ||
        isCodexOpenRef.current
      ) {
        return;
      }
      if (canvas.isConnected && typeof canvas.setPointerCapture === 'function') {
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore stale pointerId
        }
      }
      const pt = toLocal(e);
      const isTouch =
        e.pointerType === 'touch' ||
        e.pointerType === 'pen' ||
        touchRef.current.usingTouch;
      engineRef.current?.handlePointerDown(pt.x, pt.y, e.pointerId, isTouch);
    };

    const onMove = (e: PointerEvent) => {
      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isMusicBoxOpenRef.current ||
        isCodexOpenRef.current
      ) {
        return;
      }
      const pt = toLocal(e);
      const isTouch =
        e.pointerType === 'touch' ||
        e.pointerType === 'pen' ||
        touchRef.current.usingTouch;
      engineRef.current?.handlePointerMove(
        pt.x,
        pt.y,
        e.pointerId,
        isTouch,
        false,
      );
    };

    const onUp = (e: PointerEvent) => {
      if (
        typeof canvas.releasePointerCapture === 'function' &&
        canvas.hasPointerCapture(e.pointerId)
      ) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore release errors
        }
      }
      const pt = toLocal(e);
      const isTouch =
        e.pointerType === 'touch' ||
        e.pointerType === 'pen' ||
        touchRef.current.usingTouch;
      engineRef.current?.handlePointerUp(
        pt.x,
        pt.y,
        e.pointerId,
        isTouch,
        false,
      );
    };

    // Hotfix 16A: pointercancel & lostpointercapture cleanly abort active drags without firing an accidental kick!
    const onCancel = (e: PointerEvent) => {
      if (
        typeof canvas.releasePointerCapture === 'function' &&
        canvas.hasPointerCapture(e.pointerId)
      ) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore release errors
        }
      }
      engineRef.current?.cancelActivePointerDrag();
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onCancel);
    canvas.addEventListener('lostpointercapture', onCancel);

    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
      canvas.removeEventListener('lostpointercapture', onCancel);
    };
  }, []);

  // --- UPDATE & DRAW REFS (Zero-dependency 60 FPS loop) ---
  const update = (dt: number) => {
    const status = gameStateRef.current.status;

    if (status === 'START') {
      // Hotfix 16A: Fully isolate Clubhouse, Movie Theater, Codex, Music Box & Profiles from background showcase simulation!
      if (
        isClubhouseOpenRef.current ||
        isMovieTheaterOpenRef.current ||
        isMatchSetupOpenRef.current ||
        isCodexOpenRef.current ||
        isMusicBoxOpenRef.current ||
        isProfilesOpenRef.current
      ) {
        return;
      }
      engineRef.current?.updateShowcase(
        dt,
        isLockerRoomOpenRef.current
          ? 'LOCKER_ROOM'
          : isCareerSelectOpenRef.current
            ? 'CAREER_SELECT'
            : 'TITLE_SHOWCASE',
      );
      return;
    }

    if (status === 'GAME_OVER' || status === 'VICTORY') {
      engineRef.current?.updateShowcase(
        dt,
        isHighlightsOpenRef.current ? 'HIGHLIGHTS_REEL' : 'GAMEOVER_SHOWCASE',
      );
      return;
    }

    // Freeze live pitch frame cleanly while Pause Carousel, Music Box, or Codex is open
    if (
      status !== 'PLAYING' ||
      isGameMenuOpenRef.current ||
      isMusicBoxOpenRef.current ||
      isCodexOpenRef.current
    ) {
      return;
    }

    const actions = inputRef.current.actions;
    engineRef.current?.update(
      dt,
      {
        left: actions.left,
        right: actions.right,
        up: actions.up,
        confirm: actions.confirm,
      },
      touchRef.current.usingTouch,
      false,
    );
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    prepareCanvas(ctx, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    engineRef.current?.draw(ctx, assetsRef.current);
    if (!firstFrameSentRef.current) {
      firstFrameSentRef.current = true;
      ytPlayables.signalFirstFrameReady();
    }
  };

  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  const drawCanvasFrame = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawRef.current(ctx);
  }, []);

  useEffect(() => {
    if (!isPageVisible) return;

    stepperRef.current = createFixedStepper(
      getConfig('stepMs') as number,
      getConfig('maxSubSteps') as number,
    );
    let raf = 0;
    const loop = (time: number) => {
      stepperRef.current?.(time, (dt) => updateRef.current(dt));
      drawCanvasFrame();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [drawCanvasFrame, isPageVisible]);

  // ============================================================================
  // CAROUSEL SLIDE DEFINITIONS (Hotfix 7D — Strict 3-Element Minimalism Standard)
  // ============================================================================

  const activeVaultProfile = vault.profiles[vault.activeSlot];
  const lockerProgressSummary = useMemo(
    () => loadoutSyncManager.getPlayerProgressSummary(activeVaultProfile),
    [activeVaultProfile],
  );

  const baseTitleSlides = useMemo<PortraitCarouselSlide[]>(
    () => [
      {
        id: 'holiday_cup',
        title: '2027 HOLIDAY CUP',
        subtitle: 'TOURNAMENT',
        accent: 'gold',
        actionLabel: 'TAP TO KICK OFF',
        renderVisual: () => <HolidayCupTrophyIcon />,
      },
      {
        id: 'endless_streak',
        title: 'ENDLESS STREAK',
        subtitle: 'INFINITE RUN',
        accent: 'crimson',
        actionLabel: 'PLAY ENDLESS',
        renderVisual: () => <EndlessFlameIcon />,
      },
      {
        id: 'locker_room',
        title: 'LOCKER ROOM',
        subtitle: 'CUSTOMIZE',
        accent: 'cyan',
        actionLabel: 'OPEN LOCKER ROOM',
        renderVisual: () => <LockerRoomKitIcon />,
      },
    ],
    [],
  );

  // Session 3: Register `ROAD TO 2027` Prologue (Clean 3-Element Card)
  useEffect(() => {
    return registerTitleSlide(
      {
        id: 'road_to_2027',
        title: 'ROAD TO 2027',
        subtitle: 'PROLOGUE',
        accent: 'gold',
        actionLabel: 'PLAY PROLOGUE',
        onAction: () => startStoryPrologue(),
        renderVisual: () => <RoadTo2027Icon />,
      },
      1,
    );
  }, [startStoryPrologue]);

  // Session 4A: Register `CAREER SEASONS` (Clean 3-Element Card)
  useEffect(() => {
    return registerTitleSlide(
      {
        id: 'career_seasons',
        title: 'CAREER SEASONS',
        subtitle: '20 SEASONS',
        accent: 'gold',
        actionLabel: 'PLAY CAREER',
        onAction: () => openCareerSelect(),
        renderVisual: () => <CareerSeasonsIcon />,
      },
      2,
    );
  }, [openCareerSelect]);

  // Hotfix 16D-1: Consolidated `MATCH SETUP` slide (replaces separate NORTH WIND, WINGMAN ASSIST, KICK FOOT slides)
  useEffect(() => {
    return registerTitleSlide(
      {
        id: 'match_setup',
        title: 'MATCH SETUP',
        subtitle: 'RULES & WIND',
        accent: 'gold',
        actionLabel: 'OPEN SETUP',
        onAction: openMatchSetup,
        renderVisual: () => <MatchSetupIcon />,
      },
      4,
    );
  }, [openMatchSetup]);

  // Session 14A: Register clean 3-element `CLUBHOUSE` slide (Hotfix 7D Standard: TEAM LIFE / OPEN CLUBHOUSE)
  useEffect(() => {
    return registerTitleSlide({
      id: 'clubhouse',
      title: 'CLUBHOUSE',
      subtitle: 'TEAM LIFE',
      accent: 'gold',
      actionLabel: 'OPEN CLUBHOUSE',
      onAction: openClubhouse,
      renderVisual: () => <ClubhouseLodgeIcon />,
    });
  }, [openClubhouse]);

  // Session 15A: Register clean 3-element `MOVIE THEATER` slide (Hotfix 7D Standard: STORY REELS / OPEN THEATER)
  useEffect(() => {
    return registerTitleSlide({
      id: 'movie_theater',
      title: 'MOVIE THEATER',
      subtitle: 'STORY REELS',
      accent: 'gold',
      actionLabel: 'OPEN THEATER',
      onAction: openMovieTheater,
      renderVisual: () => <MovieTheaterMarqueeIcon />,
    });
  }, [openMovieTheater]);

  // Session 7B: Register unified `MUSIC BOX` slide (Clean 3-Element Card)
  useEffect(() => {
    return registerTitleSlide({
      id: 'soundtrack_box',
      title: 'MUSIC BOX',
      subtitle: 'SOUNDTRACK',
      accent: 'gold',
      actionLabel: 'OPEN MUSIC BOX',
      onAction: () => openMusicBox('STATE_TITLE'),
      renderVisual: () => (
        <SoundtrackMusicBoxIcon
          muted={!audioMix.musicEnabled || audioMix.hostMuted}
        />
      ),
    });
  }, [audioMix.hostMuted, audioMix.musicEnabled, openMusicBox]);

  // Session 11: Register unified `HOW TO PLAY` Codex slide (Clean 3-Element Card)
  useEffect(() => {
    return registerTitleSlide({
      id: 'how_to_play',
      title: 'HOW TO PLAY',
      subtitle: 'GAME GUIDE',
      accent: 'gold',
      actionLabel: 'OPEN CODEX',
      onAction: () => openCodex('STATE_TITLE'),
      renderVisual: () => <HowToPlayCodexIcon />,
    });
  }, [openCodex]);

  // Session 0: Register unified `PROFILE VAULT` slide (Clean 3-Element Card)
  useEffect(() => {
    return registerTitleSlide({
      id: 'profiles_save',
      title: 'PROFILE VAULT',
      subtitle: '3 SLOTS',
      accent: 'gold',
      actionLabel: 'MANAGE PROFILES',
      onAction: openProfileVault,
      renderVisual: () => <ProfileVaultBadgeIcon />,
    });
  }, [openProfileVault]);

  // Merge any dynamically registered Title Screen slides (incl. future CLUBHOUSE / MOVIE THEATER)
  const titleSlides = useRegisteredTitleSlides(baseTitleSlides);
  const activeTitleSlide =
    titleSlides[
      ((titleSlideIdx % Math.max(1, titleSlides.length)) +
        Math.max(1, titleSlides.length)) %
        Math.max(1, titleSlides.length)
    ];

  const titlePrimaryCtaLabel =
    activeTitleSlide?.actionLabel ?? 'TAP TO KICK OFF';

  const titlePrimaryCtaTone: 'emerald' | 'crimson' | 'amber' | 'cyan' =
    'emerald';

  const handleTitlePrimaryAction = useCallback(() => {
    const activeSlide =
      titleSlides[
        ((titleSlideIdx % Math.max(1, titleSlides.length)) +
          Math.max(1, titleSlides.length)) %
          Math.max(1, titleSlides.length)
      ];
    if (!activeSlide) {
      initGame(false);
      return;
    }
    if (activeSlide.id === 'locker_room') {
      soundEngine.playPrimaryCtaChime();
      openLockerRoomCarousel();
      return;
    }
    if (activeSlide.id === 'endless_streak') {
      initGame(true);
      return;
    }
    if (activeSlide.id === 'holiday_cup') {
      initGame(false);
      return;
    }
    if (activeSlide.onAction) {
      activeSlide.onAction();
      return;
    }
    initGame(false);
  }, [initGame, titleSlideIdx, titleSlides]);

  const handleTitleSlideChange = useCallback(
    (nextIdx: number, direction?: number) => {
      setTitleSlideIdx(nextIdx);
      engineRef.current?.triggerModeSwitchCameraBreath(direction ?? 1);
    },
    [],
  );

  const handleLockerCategoryChange = useCallback(
    (nextCatIdx: number) => {
      const snap = lockerStore.getSnapshot();
      const catCount = LOCKER_ROOM_TABS.length;
      const safeCatIdx = ((nextCatIdx % catCount) + catCount) % catCount;
      const nextCat = LOCKER_ROOM_TABS[safeCatIdx];
      let equippedIdx = 0;
      if (nextCat.id !== 'skills') {
        const items = getItemsByCategory(nextCat.id);
        equippedIdx = Math.max(
          0,
          items.findIndex((it) => it.id === snap.equipped[nextCat.id]),
        );
      }
      setLockerCategoryIdx(safeCatIdx);
      setLockerItemIdx(equippedIdx);
      syncLockerPreview(safeCatIdx, equippedIdx);
    },
    [syncLockerPreview],
  );

  const handleUpgradeProSkill = useCallback(
    (
      skillId: ProSkillId,
    ): 'UPGRADED' | 'MAXED' | 'LOCKED' | 'INSUFFICIENT_GOLD' => {
      const prof = saveVault.getActiveProfile();
      const highestSeason = getHighestUnlockedCareerSeason(
        prof.currentCareerEpisode,
      );
      if (!isProSkillUnlocked(skillId, highestSeason)) {
        engineRef.current?.audioHooks.onInsufficientGold?.();
        return 'LOCKED';
      }
      const curLvl = getProSkillLevel(skillId, prof.skillLevels, highestSeason);
      if (curLvl >= MAX_SKILL_LEVEL) {
        return 'MAXED';
      }
      const cost = getSkillUpgradeCost(curLvl);
      if (cost === null) return 'MAXED';
      if (prof.goldCoins < cost) {
        engineRef.current?.audioHooks.onInsufficientGold?.();
        return 'INSUFFICIENT_GOLD';
      }
      const res = saveVault.upgradeProSkill(skillId, curLvl + 1, cost);
      if (!res.ok) {
        engineRef.current?.audioHooks.onInsufficientGold?.();
        return 'INSUFFICIENT_GOLD';
      }
      soundEngine.playSkillUpgradeChime(curLvl + 1);
      engineRef.current?.refreshLockerProfile();
      engineRef.current?.triggerSkillUpgradeCelebration();
      return 'UPGRADED';
    },
    [],
  );

  const handleLockerItemChange = useCallback(
    (nextItemIdx: number) => {
      setLockerItemIdx(nextItemIdx);
      syncLockerPreview(lockerCategoryIdx, nextItemIdx);
    },
    [lockerCategoryIdx, syncLockerPreview],
  );

  const handleLockerPrimaryAction = useCallback(
    (
      item: CosmeticItem,
    ):
      | 'UNLOCKED'
      | 'EQUIPPED'
      | 'INSUFFICIENT_GOLD'
      | 'LOCKED_REWARD'
      | 'NOOP' => {
      if (lockerStore.isEquipped(item.id)) {
        return 'NOOP';
      }
      if (lockerStore.isUnlocked(item.id)) {
        const res = lockerStore.equipItem(item.id);
        if (res.ok) {
          engineRef.current?.refreshLockerProfile();
          engineRef.current?.setLockerPreviewLoadout(res.data.equipped);
          engineRef.current?.audioHooks.onEquip?.();
          engineRef.current?.triggerLockerUnlockCelebration(false);
          return 'EQUIPPED';
        }
        return 'NOOP';
      }

      const purchaseRes = lockerStore.purchaseAndEquipItem(item.id);
      if (purchaseRes.status === 'PURCHASED') {
        engineRef.current?.refreshLockerProfile();
        engineRef.current?.setLockerPreviewLoadout(purchaseRes.data.equipped);
        engineRef.current?.audioHooks.onPurchase?.();
        engineRef.current?.triggerLockerUnlockCelebration(true);
        return 'UNLOCKED';
      }
      if (purchaseRes.status === 'LOCKED_REWARD') {
        engineRef.current?.audioHooks.onInsufficientGold?.();
        return 'LOCKED_REWARD';
      }
      engineRef.current?.audioHooks.onInsufficientGold?.();
      return 'INSUFFICIENT_GOLD';
    },
    [],
  );

  const isEndlessActive = hud.endlessMode || selectedEndlessMode;
  const isGameAudioActive =
    (audioMix.musicEnabled || audioMix.sfxEnabled) && !audioMix.hostMuted;

  const handleResumeMatch = useCallback(() => {
    soundEngine.resumeFromHost();
    soundEngine.playPrimaryCtaChime();
    setIsGameMenuOpen(false);
    setGameState((prev) =>
      prev.status === 'PAUSED' ? {...prev, status: 'PLAYING'} : prev,
    );
  }, []);

  const pauseSlides = useMemo<PortraitCarouselSlide[]>(() => {
    const slides: PortraitCarouselSlide[] = [
      {
        id: 'resume_match',
        title: 'RESUME MATCH',
        subtitle: 'CONTINUE',
        accent: 'emerald',
        renderVisual: () => <ResumeMatchPlayIcon />,
        actionLabel: 'RESUME',
        onAction: handleResumeMatch,
      },
    ];
    if (isEndlessActive) {
      slides.push({
        id: 'finish_run',
        title: 'FINISH RUN',
        subtitle: 'SAVE SCORE',
        accent: 'gold',
        renderVisual: () => <FinishRunFlagTrophyIcon />,
        actionLabel: 'FINISH RUN',
        onAction: handleFinishEndlessRun,
      });
    }
    slides.push(
      {
        id: 'pause_how_to_play',
        title: 'HOW TO PLAY',
        subtitle: 'GAME GUIDE',
        accent: 'gold',
        renderVisual: () => <HowToPlayCodexIcon />,
        actionLabel: 'OPEN CODEX',
        onAction: () => openCodex('STATE_PAUSED'),
      },
      {
        id: 'music_box',
        title: 'MUSIC BOX',
        subtitle: 'SOUNDTRACK',
        accent: 'gold',
        renderVisual: () => (
          <SoundtrackMusicBoxIcon
            muted={!audioMix.musicEnabled || audioMix.hostMuted}
          />
        ),
        actionLabel: 'OPEN MUSIC BOX',
        onAction: () => openMusicBox('STATE_PAUSED'),
      },
      {
        id: 'game_audio',
        title: 'GAME AUDIO',
        subtitle: isGameAudioActive ? 'ON' : 'OFF',
        accent: isGameAudioActive ? 'emerald' : 'gold',
        renderVisual: () => (
          <AudioEqualizerBellIcon muted={!isGameAudioActive} />
        ),
        actionLabel: 'TOGGLE AUDIO',
        onAction: handleToggleMasterAudio,
      },
      {
        id: 'restart_match',
        title: 'RESTART MATCH',
        subtitle: 'TRY AGAIN',
        accent: 'crimson',
        renderVisual: () => <SpinningSnowballRefreshIcon />,
        actionLabel: 'RESTART',
        onAction: () => {
          soundEngine.playPrimaryCtaChime();
          setIsGameMenuOpen(false);
          if (hud.careerMode) {
            engineRef.current?.retryCurrentCareerEpisode();
          } else if (hud.storyMode) {
            engineRef.current?.retryCurrentStoryChapter();
          } else {
            startRun(
              gameStateRef.current.level,
              levelStartScoreRef.current,
              selectedEndlessRef.current,
              false,
            );
          }
        },
      },
      {
        id: 'main_menu',
        title: 'MAIN MENU',
        subtitle: 'TITLE SCREEN',
        accent: 'gold',
        renderVisual: () => <MainMenuStadiumIcon />,
        actionLabel: 'MAIN MENU',
        onAction: returnToModeSelect,
      },
    );
    return slides;
  }, [
    audioMix.hostMuted,
    audioMix.musicEnabled,
    handleFinishEndlessRun,
    handleResumeMatch,
    handleToggleMasterAudio,
    hud.careerMode,
    hud.storyMode,
    isEndlessActive,
    isGameAudioActive,
    openCodex,
    openMusicBox,
    returnToModeSelect,
    startRun,
  ]);

  const highlightsCarouselSlide = useMemo<PortraitCarouselSlide | null>(() => {
    if (hud.highlights.length === 0) return null;
    const count = hud.highlights.length;
    return {
      id: 'watch_highlights',
      title: 'WATCH HIGHLIGHTS',
      subtitle: count === 1 ? 'TOP GOAL' : `TOP ${count} GOALS`,
      accent: 'gold',
      renderVisual: () => <HighlightsReelIcon />,
      actionLabel: 'WATCH REPLAY',
      onAction: openHighlightsReel,
    };
  }, [hud.highlights.length, openHighlightsReel]);

  const gameOverSlides = useMemo<PortraitCarouselSlide[]>(() => {
    const slides: PortraitCarouselSlide[] = [
      {
        id: 'play_again',
        title: 'PLAY AGAIN',
        subtitle: 'RETRY',
        accent: 'emerald',
        renderVisual: () => <SpinningSnowballRefreshIcon />,
        actionLabel: 'PLAY AGAIN',
        onAction: () => initGame(),
      },
    ];
    if (highlightsCarouselSlide) {
      slides.push(highlightsCarouselSlide);
    }
    slides.push(
      {
        id: 'summary_locker_room',
        title: 'LOCKER ROOM',
        subtitle: 'CUSTOMIZE',
        accent: 'cyan',
        renderVisual: () => <LockerRoomKitIcon />,
        actionLabel: 'OPEN LOCKER ROOM',
        onAction: () => {
          soundEngine.playPrimaryCtaChime();
          openLockerRoomCarousel();
        },
      },
      {
        id: 'summary_main_menu',
        title: 'MAIN MENU',
        subtitle: 'TITLE SCREEN',
        accent: 'gold',
        renderVisual: () => <MainMenuStadiumIcon />,
        actionLabel: 'MAIN MENU',
        onAction: returnToModeSelect,
      },
    );
    return slides;
  }, [highlightsCarouselSlide, initGame, returnToModeSelect]);

  const victorySlides = useMemo<PortraitCarouselSlide[]>(() => {
    const slides: PortraitCarouselSlide[] = [
      {
        id: 'victory_play_again',
        title: 'PLAY AGAIN',
        subtitle: 'NEW CUP',
        accent: 'gold',
        renderVisual: () => <HolidayCupTrophyIcon />,
        actionLabel: 'PLAY AGAIN',
        onAction: resetGame,
      },
    ];
    if (highlightsCarouselSlide) {
      slides.push(highlightsCarouselSlide);
    }
    slides.push(
      {
        id: 'endless_continue',
        title: 'ENDLESS STREAK',
        subtitle: 'INFINITE RUN',
        accent: 'crimson',
        renderVisual: () => <EndlessFlameIcon />,
        actionLabel: 'KEEP PLAYING',
        onAction: continueEndless,
      },
      {
        id: 'victory_locker_room',
        title: 'LOCKER ROOM',
        subtitle: 'CUSTOMIZE',
        accent: 'cyan',
        renderVisual: () => <LockerRoomKitIcon />,
        actionLabel: 'OPEN LOCKER ROOM',
        onAction: () => {
          soundEngine.playPrimaryCtaChime();
          openLockerRoomCarousel();
        },
      },
      {
        id: 'victory_main_menu',
        title: 'MAIN MENU',
        subtitle: 'TITLE SCREEN',
        accent: 'gold',
        renderVisual: () => <MainMenuStadiumIcon />,
        actionLabel: 'MAIN MENU',
        onAction: returnToModeSelect,
      },
    );
    return slides;
  }, [continueEndless, highlightsCarouselSlide, resetGame, returnToModeSelect]);

  // Auto-focus primary CTA pills for keyboard/gamepad accessibility
  const showTitleOverlay =
    gameState.status === 'START' &&
    !autoStartPending &&
    assetsReady &&
    !isLockerRoomOpen &&
    !isProfilesOpen &&
    !isCareerSelectOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !isClubhouseOpen &&
    !isMovieTheaterOpen &&
    !isMatchSetupOpen;
  const showLockerOverlay =
    gameState.status === 'START' &&
    assetsReady &&
    isLockerRoomOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !isClubhouseOpen &&
    !isMovieTheaterOpen &&
    !isMatchSetupOpen;
  const showProfilesOverlay =
    gameState.status === 'START' &&
    assetsReady &&
    isProfilesOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !isClubhouseOpen &&
    !isMovieTheaterOpen &&
    !isMatchSetupOpen;
  const showCareerSelectOverlay =
    gameState.status === 'START' &&
    assetsReady &&
    isCareerSelectOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !isClubhouseOpen &&
    !isMovieTheaterOpen &&
    !isMatchSetupOpen;
  const showClubhouseOverlay =
    gameState.status === 'START' &&
    assetsReady &&
    isClubhouseOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !isMovieTheaterOpen;
  const showMovieTheaterOverlay =
    gameState.status === 'START' &&
    assetsReady &&
    isMovieTheaterOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen;
  const showMatchSetupOverlay =
    gameState.status === 'START' &&
    assetsReady &&
    isMatchSetupOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !isMovieTheaterOpen;
  const showMusicBoxOverlay = assetsReady && isMusicBoxOpen && !isCodexOpen;
  const showCodexOverlay = assetsReady && isCodexOpen;
  const showPauseOverlay =
    !isMusicBoxOpen &&
    !isCodexOpen &&
    (isGameMenuOpen || gameState.status === 'PAUSED') &&
    gameState.status !== 'START';
  const showHighlightsOverlay =
    (gameState.status === 'GAME_OVER' || gameState.status === 'VICTORY') &&
    isHighlightsOpen &&
    hud.highlights.length >= 1;
  const showGameOverOverlay =
    gameState.status === 'GAME_OVER' && !showHighlightsOverlay;
  const showVictoryOverlay =
    gameState.status === 'VICTORY' && !showHighlightsOverlay;

  const startBtnRef = useAutoFocus<HTMLButtonElement>(showTitleOverlay);
  const lockerBtnRef = useAutoFocus<HTMLButtonElement>(showLockerOverlay);
  const profilesBackBtnRef =
    useAutoFocus<HTMLButtonElement>(showProfilesOverlay);
  const careerCtaBtnRef =
    useAutoFocus<HTMLButtonElement>(showCareerSelectOverlay);
  const musicBoxDoneBtnRef =
    useAutoFocus<HTMLButtonElement>(showMusicBoxOverlay);
  const codexDoneBtnRef = useAutoFocus<HTMLButtonElement>(showCodexOverlay);
  const clubhouseDoneBtnRef =
    useAutoFocus<HTMLButtonElement>(showClubhouseOverlay);
  const movieTheaterDoneBtnRef = useAutoFocus<HTMLButtonElement>(
    showMovieTheaterOverlay,
  );
  const matchSetupDoneBtnRef = useAutoFocus<HTMLButtonElement>(
    showMatchSetupOverlay,
  );
  const resumeBtnRef = useAutoFocus<HTMLButtonElement>(showPauseOverlay);
  const retryBtnRef = useAutoFocus<HTMLButtonElement>(
    showGameOverOverlay || showVictoryOverlay,
  );
  const highlightsBackBtnRef =
    useAutoFocus<HTMLButtonElement>(showHighlightsOverlay);

  const maxLives = hud.storyMode
    ? STORY_STARTING_STARS
    : hud.careerMode
      ? hud.careerStartingLives
      : (getConfig('startingLives') as number);
  const volleyEvery = Math.max(2, getConfig('volleyEveryNShots') as number);
  const shotsUntilVolley = hud.isVolleyShot
    ? 0
    : volleyEvery - (hud.shotNumber % volleyEvery);

  const inActivePlayHud =
    gameState.status === 'PLAYING' &&
    !isGameMenuOpen &&
    !isMusicBoxOpen &&
    !isCodexOpen &&
    !hud.inStageIntro &&
    !hud.inStageAdvance &&
    !hud.inTrophyLift &&
    !hud.inInstantReplay &&
    !hud.inRewinding &&
    !hud.storyInCutscene &&
    !hud.storyInChapterClear &&
    !hud.storyInChapterFail &&
    !hud.storyInFinaleCard &&
    !hud.careerInEpisodeClear &&
    !hud.careerInEpisodeFail;

  const showTelemetry =
    inActivePlayHud && hud.telemetry !== null && hud.telemetryAlpha > 0.02;

  const showNorthWindHudPill = hud.northWindEnabled && inActivePlayHud;
  const showFireballHudBadge = hud.fireballActive && inActivePlayHud;
  const showSecondaryStatusStrip = inActivePlayHud;

  const hudScaleX = stageSize.w / LOGICAL_WIDTH;
  const hudScaleY = stageSize.h / LOGICAL_HEIGHT;

  return (
    <div
      ref={rootViewportRef}
      className="fixed inset-0 w-screen h-[100dvh] overflow-hidden touch-none flex items-center justify-center bg-[#090d16] text-slate-900 select-none"
      style={{fontFamily: THEME.uiFont}}>
      {/* Strict 9:16 Vertical Portrait Stage Frame (540x960 logical, centered with #090d16 pillarbox bars) */}
      <div
        ref={canvasWrapRef}
        className="relative mx-auto overflow-hidden bg-sky-400 shadow-[0_0_52px_rgba(0,0,0,0.85)] border-x border-slate-800/70"
        style={{
          width: 'min(100vw, calc(100dvh * 9 / 16))',
          height: 'min(100dvh, calc(100vw * 16 / 9))',
          aspectRatio: '9 / 16',
          maxWidth: '100vw',
          maxHeight: '100dvh',
          touchAction: 'none',
        }}>
        {/* 540x960 Logical DPR-Scaled Canvas Filling Strict 9:16 Stage (Immediate Frame-1 Render, Zero Blocking Splash) */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 block w-full h-full touch-none cursor-crosshair"
          onContextMenu={(e) => e.preventDefault()}
        />

        {/* Exact 540x960 Logical Gameplay HUD & Solid Deep Navy Callouts Layer (1:1 Hitboxes & Permanent Single-Row y: 12) */}
        {(gameState.status === 'PLAYING' || gameState.status === 'PAUSED') &&
          !hud.storyInCutscene &&
          !hud.storyInFinaleCard && (
          <div
            className="absolute top-0 left-0 origin-top-left pointer-events-none z-20"
            style={{
              width: `${LOGICAL_WIDTH}px`,
              height: `${LOGICAL_HEIGHT}px`,
              transform: `scale(${hudScaleX}, ${hudScaleY})`,
            }}>
            {/* Single-Row Top HUD Bar Strictly Locked at y: 12 (x: 10..530, h: 40px) — >= 14px Bold UI_SANS_FONT */}
            <header
              className="absolute flex flex-nowrap items-center gap-[5px] overflow-hidden text-white pointer-events-none"
              style={{
                left: '10px',
                top: '12px',
                width: '520px',
                height: '40px',
              }}>
              {/* Slot 1: CAREER EPISODE / STORY CHAPTER / STAGE / ENDLESS (146px fixed) */}
              {hud.careerMode ? (
                <div
                  className={`shrink-0 h-[40px] flex items-center justify-between gap-1 ${UNIFIED_PILL_CLASS} rounded-xl px-2.5 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                  style={{...UNIFIED_PILL_STYLE, width: '146px'}}>
                  <div className="flex-1 min-w-0">
                    <FittedSingleLineText
                      text={hud.careerEpisodeId}
                      align="left"
                      minFontSize={13}
                      className="text-[14px] leading-none font-extrabold tracking-[0.02em] text-[#ffffff] uppercase tabular-nums"
                      style={UNIFIED_CRISP_TEXT_STYLE}
                    />
                  </div>
                  <span
                    className="shrink-0 text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#fbbf24] tabular-nums"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {hud.careerGoalsScored}/{hud.careerGoalTarget}
                  </span>
                </div>
              ) : hud.storyMode ? (
                <div
                  className={`shrink-0 h-[40px] flex items-center justify-between gap-1 ${UNIFIED_PILL_CLASS} rounded-xl px-2 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                  style={{...UNIFIED_PILL_STYLE, width: '146px'}}>
                  <div className="flex-1 min-w-0">
                    <FittedSingleLineText
                      text={hud.storyChapterHudLabel}
                      align="left"
                      minFontSize={12}
                      className="text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#ffffff] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}
                    />
                  </div>
                  <span
                    className="shrink-0 text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#fbbf24] tabular-nums"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {hud.storyGoalsScored}/{hud.storyGoalTarget}
                  </span>
                </div>
              ) : hud.endlessMode ? (
                <div
                  className={`shrink-0 h-[40px] flex items-center justify-between gap-1 ${UNIFIED_PILL_CLASS} rounded-xl px-2.5 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                  style={{...UNIFIED_PILL_STYLE, width: '146px'}}>
                  <div className="flex-1 min-w-0">
                    <FittedSingleLineText
                      text="ENDLESS"
                      align="left"
                      minFontSize={13}
                      className="text-[14px] leading-none font-extrabold tracking-[0.02em] text-[#ffffff] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}
                    />
                  </div>
                  <span
                    className="shrink-0 text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#fbbf24] tabular-nums"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    LV.{hud.endlessKeeperLevel}
                  </span>
                </div>
              ) : (
                <div
                  className={`shrink-0 h-[40px] flex items-center justify-between gap-1 ${UNIFIED_PILL_CLASS} rounded-xl px-2 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                  style={{...UNIFIED_PILL_STYLE, width: '146px'}}>
                  <div className="flex-1 min-w-0">
                    <FittedSingleLineText
                      text={
                        hud.cupStage === TOTAL_CUP_STAGES
                          ? 'CUP FINAL'
                          : hud.cupStageName
                      }
                      align="left"
                      minFontSize={12}
                      className="text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#ffffff] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}
                    />
                  </div>
                  <span
                    className="shrink-0 text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#fbbf24] tabular-nums"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {hud.cupStageGoals}/{hud.cupStageGoalTarget}
                  </span>
                </div>
              )}

              {/* Slot 2: SCORE (78px fixed) */}
              <div
                className={`shrink-0 h-[40px] flex items-center justify-center gap-1 ${UNIFIED_PILL_CLASS} rounded-xl px-1.5 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                style={{...UNIFIED_PILL_STYLE, width: '78px'}}>
                <Trophy size={13} className="text-[#fbbf24] shrink-0" />
                <div className="min-w-0 flex-1">
                  <FittedSingleLineText
                    text={String(hud.score)}
                    align="center"
                    minFontSize={13}
                    className="text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#ffffff] tabular-nums"
                    style={UNIFIED_CRISP_TEXT_STYLE}
                  />
                </div>
              </div>

              {/* Slot 3: STREAK (56px fixed) */}
              <div
                className={`shrink-0 h-[40px] flex items-center justify-center gap-0.5 ${UNIFIED_PILL_CLASS} rounded-xl px-1.5 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                style={{...UNIFIED_PILL_STYLE, width: '56px'}}>
                <Zap
                  size={13}
                  className={
                    hud.streak > 0
                      ? 'text-[#fbbf24] shrink-0'
                      : 'text-slate-400 shrink-0'
                  }
                />
                <span
                  className={`text-[14px] leading-none font-extrabold tabular-nums ${
                    hud.streak >= 3 ? 'text-[#fbbf24]' : 'text-[#ffffff]'
                  }`}
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  x{hud.streak}
                </span>
              </div>

              {/* Slot 4: STARS / LIVES in Cup Mode OR Crisp ∞ Infinite Badge in Endless Streak (68px fixed) */}
              {hud.endlessMode ? (
                <div
                  className={`shrink-0 h-[40px] flex items-center justify-center ${UNIFIED_PILL_CLASS} rounded-xl px-1.5 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                  style={{...UNIFIED_PILL_STYLE, width: '68px'}}
                  aria-label="Unlimited attempts">
                  <span
                    className="text-[24px] leading-none font-extrabold text-[#fbbf24]"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    &infin;
                  </span>
                </div>
              ) : (
                <div
                  className={`shrink-0 h-[40px] flex items-center justify-center ${
                    maxLives > 3 ? 'gap-[1.5px] px-1' : 'gap-[3px] px-1.5'
                  } ${UNIFIED_PILL_CLASS} rounded-xl shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                  style={{...UNIFIED_PILL_STYLE, width: '68px'}}
                  aria-label={`Lives remaining: ${hud.lives}`}>
                  {Array.from({length: maxLives}).map((_, idx) => {
                    const active = idx < hud.lives;
                    return (
                      <img
                        key={idx}
                        src="assets/images/holiday_star_life.png"
                        alt=""
                        className={`${
                          maxLives > 3 ? 'h-[11px]' : 'h-[16px]'
                        } w-auto object-contain transition-opacity ${
                          active ? 'opacity-100 scale-100' : 'opacity-20 grayscale'
                        }`}
                      />
                    );
                  })}
                </div>
              )}

              {/* Slot 5: GOLD (72px fixed) */}
              <div
                className={`shrink-0 h-[40px] flex items-center justify-center gap-1 ${UNIFIED_PILL_CLASS} rounded-xl px-1.5 shadow-[0_2px_0_#020617] overflow-hidden whitespace-nowrap`}
                style={{...UNIFIED_PILL_STYLE, width: '72px'}}>
                <GoldCoinDot size={13} />
                <div className="min-w-0 flex-1">
                  <FittedSingleLineText
                    text={formatGoldNumber(hud.totalGold)}
                    align="center"
                    minFontSize={12}
                    className="text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#fbbf24] tabular-nums"
                    style={UNIFIED_CRISP_TEXT_STYLE}
                  />
                </div>
              </div>

              {/* Slot 6: MENU Button (75px fixed at x: 455..530, y: 12..52 — Exact 1:1 Logical Pointer Hitbox) */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPrimaryCtaChime();
                  if (gameState.status === 'PLAYING') {
                    setIsGameMenuOpen((open) => {
                      if (!open) setPauseSlideIdx(0);
                      return !open;
                    });
                  }
                }}
                disabled={gameState.status !== 'PLAYING'}
                aria-label="Open Game Menu"
                className={`shrink-0 h-[40px] pointer-events-auto flex items-center justify-center gap-1 ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 disabled:opacity-40 text-[#ffffff] rounded-xl px-1.5 shadow-[0_2px_0_#020617] transition-colors cursor-pointer touch-none whitespace-nowrap`}
                style={{...UNIFIED_PILL_STYLE, width: '75px'}}>
                <Menu size={14} className="text-[#fbbf24] shrink-0" />
                <span
                  className="text-[14px] leading-none font-extrabold tracking-[0.01em] text-[#ffffff] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  MENU
                </span>
              </button>
            </header>

            {/* Secondary Upper Status Strip (y: 58): Story Chapter Objective Pill OR Career Badges, VOLLEY, FIREBALL 2X! & NORTH WIND Pills */}
            {showSecondaryStatusStrip && (
              <div
                className="absolute flex flex-nowrap items-center justify-center gap-1 pointer-events-none"
                style={{
                  left: '8px',
                  top: '58px',
                  width: '524px',
                  height: '28px',
                }}>
                {hud.storyMode ? (
                  <div
                    className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3.5 h-[28px] shadow-[0_2px_0_#020617] text-[14px] leading-none font-extrabold tracking-[0.02em] whitespace-nowrap uppercase`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    <Star size={13} className="text-[#fbbf24] fill-[#fbbf24] shrink-0" />
                    <span className="text-[#fbbf24]">
                      {sanitizeStoryText(hud.storyObjectiveText)}
                    </span>
                  </div>
                ) : (
                  <>
                  {hud.careerMode && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                      style={crispTextStyle({
                        ...UNIFIED_PILL_STYLE,
                        borderColor: hud.careerStoryObjectiveHud
                          ? hud.careerStoryObjectiveDone
                            ? '#10b981'
                            : '#fbbf24'
                          : hud.careerTacticalDone
                            ? '#10b981'
                            : '#fbbf24',
                      })}>
                      <span
                        className={
                          hud.careerStoryObjectiveHud
                            ? hud.careerStoryObjectiveDone
                              ? 'text-[#10b981]'
                              : 'text-[#fbbf24]'
                            : hud.careerTacticalDone
                              ? 'text-[#10b981]'
                              : 'text-[#fbbf24]'
                        }>
                        {hud.careerStoryObjectiveHud
                          ? `${hud.careerStoryObjectiveHud}${hud.careerStoryObjectiveDone ? ' ✓' : ''}`
                          : `${hud.careerTacticalHudLabel}${hud.careerTacticalDone ? ' ✓' : ''}`}
                      </span>
                    </div>
                  )}
                  {hud.careerMode && hud.careerToyDrive2xGold && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <GoldCoinDot size={11} />
                      <span className="text-[#fbbf24]">TOY DRIVE 2X GOLD</span>
                    </div>
                  )}
                  {hud.careerMode && hud.careerSuddenDeathStars !== null && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                      style={crispTextStyle({
                        ...UNIFIED_PILL_STYLE,
                        borderColor: '#ef4444',
                      })}>
                      <span className="text-[#ef4444]">SUDDEN DEATH</span>
                    </div>
                  )}
                  {hud.careerMode && hud.careerFerryTimerRemaining !== null && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase tabular-nums ${
                        hud.careerFerryTimerRemaining <= 10
                          ? 'animate-pulse'
                          : ''
                      }`}
                      style={crispTextStyle({
                        ...UNIFIED_PILL_STYLE,
                        borderColor:
                          hud.careerFerryTimerRemaining <= 10
                            ? '#ef4444'
                            : '#fbbf24',
                      })}>
                      <span
                        className={
                          hud.careerFerryTimerRemaining <= 10
                            ? 'text-[#ef4444]'
                            : 'text-[#fbbf24]'
                        }>
                        FERRY {Math.max(0, Math.ceil(hud.careerFerryTimerRemaining))}S
                      </span>
                    </div>
                  )}
                  {hud.careerMode && hud.careerNoAimPreview && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <span className="text-[#fbbf24]">NO AIM PREVIEW</span>
                    </div>
                  )}
                  {hud.careerMode && hud.careerBlackoutGlow && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                      style={crispTextStyle({
                        ...UNIFIED_PILL_STYLE,
                        borderColor: '#38bdf8',
                      })}>
                      <span className="text-[#38bdf8]">BLACKOUT GLOW</span>
                    </div>
                  )}
                  {hud.careerMode && hud.careerWingmanStranded && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <span className="text-[#fbbf24]">SOLO RESCUE</span>
                    </div>
                  )}
                  {hud.careerMode && hud.careerClockTimeLabel && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase tabular-nums`}
                      style={crispTextStyle({
                        ...UNIFIED_PILL_STYLE,
                        borderColor:
                          hud.careerClockTimeLabel === '12:00 AM'
                            ? '#10b981'
                            : '#fbbf24',
                      })}>
                      <span
                        className={
                          hud.careerClockTimeLabel === '12:00 AM'
                            ? 'text-[#10b981]'
                            : 'text-[#fbbf24]'
                        }>
                        {hud.careerClockTimeLabel}
                      </span>
                    </div>
                  )}
                  {!(hud.careerMode && hud.careerVolleyDisabled) && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase ${
                        hud.isVolleyShot ? 'animate-pulse' : ''
                      }`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <Sparkles size={11} className="text-[#fbbf24] shrink-0" />
                      {hud.isVolleyShot ? (
                        <span className="text-[#fbbf24]">DRAG TO VOLLEY!</span>
                      ) : shotsUntilVolley === 1 ? (
                        <>
                          <span className="text-[#ffffff]">NEXT:</span>
                          <span className="text-[#fbbf24]">VOLLEY</span>
                        </>
                      ) : (
                        <>
                          <span className="text-[#ffffff]">VOLLEY IN</span>
                          <span className="text-[#fbbf24]">{shotsUntilVolley}</span>
                        </>
                      )}
                    </div>
                  )}
                  </>
                )}

                {/* Solid Deep Navy FIREBALL 2X! Pill */}
                {showFireballHudBadge && (
                  <div
                    className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    <FireballFlameIcon size={12} />
                    <span className="text-[#fbbf24]">FIREBALL 2X!</span>
                  </div>
                )}

                {/* Session 5 Pro Skill: Captain Shield Armed Pill */}
                {hud.captainShieldActive && inActivePlayHud && (
                  <div
                    className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                    style={crispTextStyle({
                      ...UNIFIED_PILL_STYLE,
                      borderColor: '#10b981',
                    })}>
                    <span className="text-[#10b981]">STAR SHIELD</span>
                  </div>
                )}

                {/* Session 14A: Clubhouse Active +15% Pro Skill Boost Pill */}
                {hud.nextMatchSkillBoostActive && inActivePlayHud && (
                  <div
                    className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                    style={crispTextStyle({
                      ...UNIFIED_PILL_STYLE,
                      borderColor: '#10b981',
                    })}>
                    <span className="text-[#10b981]">PRO BOOST +15%</span>
                  </div>
                )}

                {/* Session 12: Compact Dominant Foot Pill (FOOT: LEFT / RIGHT / AUTO) when status strip has clean space */}
                {!hud.storyMode &&
                  !(
                    hud.careerMode &&
                    (hud.careerToyDrive2xGold ||
                      hud.careerFerryTimerRemaining !== null ||
                      hud.careerNoAimPreview ||
                      hud.careerBlackoutGlow ||
                      hud.careerClockTimeLabel !== null)
                  ) && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <span className="text-[#ffffff]">FOOT:</span>
                      <span className="text-[#fbbf24]">
                        {formatDominantFootLabel(hud.dominantFoot)}
                      </span>
                    </div>
                  )}

                {/* Solid Deep Navy Optional NORTH WIND / SWIRLING WIND Pill */}
                {showNorthWindHudPill && (
                  <div
                    className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-2.5 h-[28px] shadow-[0_2px_0_#020617] text-[13px] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase`}
                    style={crispTextStyle({
                      ...UNIFIED_PILL_STYLE,
                      borderColor: hud.careerSwirlingWind ? '#2dd4bf' : '#fbbf24',
                    })}>
                    <span
                      className={
                        hud.careerSwirlingWind
                          ? 'text-[#2dd4bf]'
                          : 'text-[#fbbf24]'
                      }>
                      {hud.careerSwirlingWind ? 'SWIRL' : 'WIND'}
                    </span>
                    <span className="text-[#ffffff] text-[13px] leading-none">
                      {hud.windDirection < 0 ? '←' : '→'}
                    </span>
                    <span className="text-[#ffffff]">
                      {hud.windSpeedKmh}
                      {hud.careerSwirlingWind ? '' : ' KM/H'}
                    </span>
                    {!hud.careerSwirlingWind && (
                      <span className="text-[#fbbf24] border-l border-[#fbbf24]/40 pl-1 text-[12px]">
                        +25%
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Session 3 -> Season 1 Kickoff Celebration Banner (y: 94, auto-dismisses cleanly) */}
            {hud.season1BannerActive && !showTelemetry && (
              <div
                className="absolute inset-x-0 flex items-center justify-center pointer-events-none"
                style={{top: '94px'}}>
                <div
                  className={`inline-flex items-center gap-2 ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-full px-4 py-1.5 text-[14px] font-extrabold tracking-[0.04em] text-[#ffffff] uppercase`}
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  <Trophy size={14} className="text-[#fbbf24] shrink-0" />
                  <span>CAREER: SEASON 1 &bull; OPENING MATCH</span>
                </div>
              </div>
            )}

            {/* Peripheral Solid Deep Navy Callout Badges & Bonus Telemetry (y: 94 — Goal Mouth Unobstructed) */}
            {showTelemetry && hud.telemetry && (
              <div
                className="absolute flex items-start justify-between gap-2 pointer-events-none"
                style={{
                  left: '12px',
                  top: '94px',
                  width: '516px',
                  opacity: hud.telemetryAlpha,
                }}>
                {/* Upper-Left: Solid Deep Navy Outcome Pill + Speed / Curve Telemetry Pill */}
                <div className="flex flex-col items-start gap-1.5 max-w-[276px]">
                  <div
                    className={`${UNIFIED_CARD_CLASS} rounded-2xl px-3.5 py-2 shadow-[0_3px_0_#020617]`}
                    style={UNIFIED_CARD_STYLE}>
                    <div
                      className={`text-[28px] leading-none font-extrabold tracking-[0.03em] uppercase ${
                        hud.telemetry.isTopBin ||
                        hud.telemetry.isFireballGoal ||
                        hud.telemetry.isBicycle ||
                        hud.telemetry.isHeroAssist ||
                        hud.telemetry.isTwoPassCombo ||
                        hud.telemetry.isBankShot ||
                        hud.telemetry.isPortalGoal ||
                        hud.telemetry.isSteamNova ||
                        hud.telemetry.isTwinFireball ||
                        hud.telemetry.isSpiritGust ||
                        hud.telemetry.isOutsideCurl ||
                        hud.telemetry.isRingBonus ||
                        hud.telemetry.isMega4x
                          ? 'text-[#fbbf24]'
                          : 'text-[#ffffff]'
                      }`}
                      style={bannerTextStyle()}>
                      {sanitizeStoryText(hud.telemetry.headline)}
                    </div>
                    <div
                      className="text-[14px] leading-tight font-extrabold uppercase tracking-[0.03em] text-[#fbbf24] mt-1"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      {sanitizeStoryText(hud.telemetry.subLabel)}
                    </div>
                  </div>

                  {/* Speed (km/h) + Curve Bend (m) Telemetry Pill */}
                  <div
                    className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3 py-1 shadow-[0_2px_0_#020617] text-[14px] leading-none font-extrabold tracking-[0.02em] whitespace-nowrap uppercase`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    <span className="text-[#ffffff]">
                      {hud.telemetry.speedKmh} KM/H
                    </span>
                    <span className="text-[#fbbf24]">&bull;</span>
                    <span className="text-[#fbbf24]">
                      {hud.telemetry.curveDistanceMeters.toFixed(1)}M CURVE
                    </span>
                  </div>
                </div>

                {/* Upper-Right: Solid Deep Navy Stacking Trick-Shot Combo & Reward Pills */}
                <div className="flex flex-col items-end gap-1.5 max-w-[232px]">
                  {hud.telemetry.pointsAwarded > 0 && (
                    <div className="flex items-center gap-1.5">
                      <div
                        className={`${UNIFIED_PILL_CLASS} text-[#fbbf24] rounded-full px-3 py-1 shadow-[0_2px_0_#020617] text-[14px] leading-none font-extrabold tracking-[0.02em] whitespace-nowrap`}
                        style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                        +{hud.telemetry.pointsAwarded} PTS
                      </div>
                      {hud.telemetry.goldAwarded > 0 && (
                        <div
                          className={`flex items-center gap-1 ${UNIFIED_PILL_CLASS} text-[#fbbf24] rounded-full px-3 py-1 shadow-[0_2px_0_#020617] text-[14px] leading-none font-extrabold tracking-[0.02em] whitespace-nowrap`}
                          style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                          <GoldCoinDot size={12} />
                          <span>+{hud.telemetry.goldAwarded} GOLD</span>
                        </div>
                      )}
                    </div>
                  )}

                  {hud.telemetry.bonuses.map((bonus, idx) => (
                    <div
                      key={`${bonus.label}-${idx}`}
                      className={`rounded-full px-3 py-1 shadow-[0_2px_0_#020617] text-[14px] leading-none font-extrabold tracking-[0.02em] whitespace-nowrap flex items-center gap-1.5 uppercase ${BONUS_TONE_CLASSES[bonus.tone]}`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <span
                        className={
                          bonus.pointsText ? 'text-[#ffffff]' : 'text-[#fbbf24]'
                        }>
                        {sanitizeStoryText(bonus.label)}
                      </span>
                      {bonus.pointsText && (
                        <span className="text-[#fbbf24]">
                          {sanitizeStoryText(bonus.pointsText)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session 1: Score! Hero-Style 2.2-Second Lower-Third Holiday Rewind Prompt (y: 718, centered horizontally) */}
            {gameState.status === 'PLAYING' &&
              !isGameMenuOpen &&
              !isMusicBoxOpen &&
              !isCodexOpen &&
              !hud.endlessMode &&
              hud.rewindPromptActive && (
                <div
                  className="absolute flex flex-col items-center pointer-events-auto"
                  style={{
                    left: '86px',
                    top: '718px',
                    width: '368px',
                  }}
                  onPointerDown={(e) => e.stopPropagation()}>
                  <div
                    className={`w-full ${UNIFIED_CARD_CLASS} rounded-2xl px-3.5 py-2.5 shadow-[0_6px_0_#020617] flex flex-col items-center gap-2`}
                    style={UNIFIED_CARD_STYLE}>
                    <div className="w-full flex items-center justify-between gap-2">
                      <span
                        className="text-[14px] leading-none font-extrabold tracking-[0.03em] text-[#fbbf24] uppercase"
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        HOLIDAY REWIND: RESTORE 4 STARS!
                      </span>
                      <span
                        className="text-[14px] leading-none font-extrabold tabular-nums text-[#ffffff]"
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        {hud.rewindPromptRemaining.toFixed(1)}S
                      </span>
                    </div>

                    {/* Depleting Warm Gold Countdown Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-[#1e293b] border border-[#090d16] overflow-hidden">
                      <div
                        className="h-full bg-[#fbbf24] transition-[width] duration-75"
                        style={{
                          width: `${Math.round(
                            Math.max(
                              0,
                              Math.min(
                                100,
                                (hud.rewindPromptRemaining /
                                  Math.max(0.1, hud.rewindPromptDuration)) *
                                  100,
                              ),
                            ),
                          )}%`,
                        }}
                      />
                    </div>

                    {/* Thumb-Friendly Warm Gold CTA Pill (Dark Navy High-Contrast Text) */}
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (platformBridge.isAdMobMobile()) {
                          platformBridge.showRewardedAd('holiday_rewind', (res) => {
                            if (res.granted) {
                              engineRef.current?.triggerHolidayRewind();
                            }
                          });
                        } else {
                          engineRef.current?.triggerHolidayRewind();
                        }
                      }}
                      className="w-full h-[50px] min-h-[48px] rounded-full bg-[#fbbf24] hover:bg-[#fcd34d] active:translate-y-0.5 border-2 border-[#0f172a] shadow-[0_4px_0_#0f172a] flex items-center justify-center gap-2 text-[#0f172a] text-[17px] leading-none font-extrabold tracking-[0.02em] uppercase cursor-pointer touch-none transition-transform duration-75"
                      style={{fontFamily: UI_SANS_FONT}}>
                      <RotateCw size={18} className="text-[#0f172a] shrink-0" />
                      <span>
                        {hud.rewindIsFree
                          ? hud.careerMode
                            ? 'REWIND SHOT (FREE 1/MATCH)'
                            : 'REWIND SHOT (FREE 1/CUP)'
                          : `REWIND SHOT (${hud.rewindCostGold} GOLD)`}
                      </span>
                    </button>
                  </div>
                </div>
              )}
          </div>
        )}

        {/* Session 1: Unified Stage Intro (Stage 1) & Stage Advance (Stages 2-5) Card with Rival Boss Badge, 3-Star Objectives & +100 GOLD 3-Star Crate */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          ((hud.inStageIntro && !hud.endlessMode) ||
            (hud.inStageAdvance && hud.nextStageName)) && (
            <div className="absolute inset-x-0 bottom-[10%] [@media(max-height:450px)]:bottom-2 z-[25] flex flex-col items-center justify-center px-3.5 gap-2.5 [@media(max-height:450px)]:gap-1.5 pointer-events-auto">
              <div
                className={`w-full max-w-[440px] max-h-[calc(100dvh-96px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl px-4 py-3 [@media(max-height:450px)]:py-2 shadow-[0_6px_0_#020617] flex flex-col items-center text-center gap-2 [@media(max-height:450px)]:gap-1`}
                style={UNIFIED_CARD_STYLE}>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-full px-4 py-1 text-[14px] font-extrabold tracking-[0.05em] text-[#ffffff] uppercase`}
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  <div className="absolute inset-x-3 top-0.5 h-0.5 rounded-full bg-white/25 pointer-events-none" />
                  {hud.inStageIntro
                    ? `STAGE ${hud.cupStage} • 2027 HOLIDAY CUP`
                    : 'STAGE COMPLETE • NEXT ROUND'}
                </div>

                {/* Stage Headline */}
                <div
                  className="text-[20px] sm:text-[22px] [@media(max-height:450px)]:text-[18px] leading-tight font-extrabold tracking-wide uppercase flex flex-wrap items-center justify-center gap-x-2"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {hud.inStageIntro ? (
                    <span className="text-[#fbbf24]">{hud.cupStageName}</span>
                  ) : (
                    <>
                      <span className="text-[#ffffff]">{hud.cupStageName}</span>
                      <span className="text-[#fbbf24]">&rarr;</span>
                      <span className="text-[#fbbf24]">{hud.nextStageName}</span>
                    </>
                  )}
                </div>

                {/* Session 14A: Crisp PRO BOOST +15% Badge on Match Intro when Clubhouse Drill Boost is Armed! */}
                {hud.inStageIntro && hud.nextMatchSkillBoostActive && (
                  <div
                    className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3.5 py-1 text-[14px] font-extrabold tracking-[0.03em] text-[#10b981] uppercase shadow-[0_2px_0_#020617]`}
                    style={crispTextStyle({
                      ...UNIFIED_PILL_STYLE,
                      borderColor: '#10b981',
                    })}>
                    <Sparkles size={13} className="text-[#10b981] shrink-0" />
                    <span>{sanitizeStoryText('PRO BOOST +15% ACTIVE!')}</span>
                  </div>
                )}

                {/* Earned Stage Stars & Gleaming ★★★ 3-STAR CRATE +100 GOLD! Badge on Stage Advance */}
                {hud.inStageAdvance && (
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center justify-center gap-1.5">
                      {[1, 2, 3].map((idx) => {
                        const earned = idx <= hud.lastStageEarnedStars;
                        return (
                          <Star
                            key={idx}
                            size={20}
                            className={
                              earned
                                ? 'text-[#fbbf24] fill-[#fbbf24] drop-shadow-[0_2px_0_#090d16]'
                                : 'text-slate-600'
                            }
                          />
                        );
                      })}
                    </div>
                    {hud.stageThreeStarCrateAwarded && (
                      <div
                        className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3.5 py-1 text-[14px] font-extrabold tracking-[0.03em] text-[#fbbf24] uppercase shadow-[0_2px_0_#020617]`}
                        style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                        <GoldCoinDot size={12} />
                        <span>
                          &starf;&starf;&starf; 3 STAR CRATE +100 GOLD!
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Unified Deep Alpine Navy + 2px Warm Gold Rival Boss Badge */}
                <div
                  className={`w-full ${UNIFIED_PILL_CLASS} rounded-xl px-3 py-2 shadow-[0_2px_0_#020617] flex flex-col items-center gap-1`}
                  style={UNIFIED_PILL_STYLE}>
                  <div
                    className="text-[15px] [@media(max-height:450px)]:text-[14px] leading-tight font-extrabold tracking-[0.02em] text-[#fbbf24] uppercase"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {sanitizeStoryText(
                      hud.inStageIntro
                        ? hud.bossBadgeText
                        : (hud.nextBossBadgeText ?? hud.bossBadgeText),
                    )}
                  </div>
                  <div
                    className="text-[14px] [@media(max-height:450px)]:hidden leading-snug font-bold text-[#f8fafc]"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    {sanitizeStoryText(
                      hud.inStageIntro
                        ? hud.bossTip
                        : (hud.nextBossTip ?? hud.bossTip),
                    )}
                  </div>
                </div>

                {/* 3-Star Stage Challenges Checklist (Compact Unified Deep Alpine Navy Rows) */}
                <div className="w-full flex flex-col gap-1.5 [@media(max-height:450px)]:hidden">
                  {hud.stageObjectives.map((obj) => (
                    <div
                      key={obj.id}
                      className={`w-full flex items-center gap-2 ${UNIFIED_PILL_CLASS} rounded-lg px-3 py-1.5 text-left`}
                      style={{
                        ...UNIFIED_PILL_STYLE,
                        borderColor: obj.done
                          ? '#fbbf24'
                          : 'rgba(251, 191, 36, 0.5)',
                      }}>
                      <Star
                        size={14}
                        className={
                          obj.done
                            ? 'text-[#fbbf24] fill-[#fbbf24] shrink-0'
                            : 'text-[#fbbf24]/55 shrink-0'
                        }
                      />
                      <span
                        className={`text-[14px] leading-snug font-bold ${
                          obj.done ? 'text-[#fbbf24]' : 'text-[#f8fafc]'
                        }`}
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        {sanitizeStoryText(obj.label)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Smooth Auto-Advance Progress Track */}
                <div className="w-full h-1.5 rounded-full bg-[#1e293b] overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-[#fbbf24] transition-[width] duration-75"
                    style={{
                      width: `${Math.round(
                        (hud.inStageIntro
                          ? hud.stageIntroProgress
                          : hud.stageAdvanceProgress) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (hud.inStageIntro) {
                    engineRef.current?.startStageNow();
                  } else {
                    engineRef.current?.advanceToNextStageNow();
                  }
                }}
                className={`w-[260px] max-w-full h-[56px] min-h-[48px] [@media(max-height:450px)]:h-[48px] rounded-full active:translate-y-0.5 flex items-center justify-center text-[20px] [@media(max-height:450px)]:text-[18px] font-extrabold tracking-wide uppercase cursor-pointer touch-none transition-transform duration-75 ${PRIMARY_EMERALD_CTA_CLASS}`}
                style={UNIFIED_CRISP_TEXT_STYLE}>
                {hud.inStageIntro ? 'START STAGE' : 'NEXT MATCH'}
              </button>
            </div>
          )}

        {/* Session 3: ROAD TO 2027 Chapter Clear Card (Chapters 1-4) */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.storyInChapterClear && (
            <div className="absolute inset-0 z-[28] bg-[#090d16]/55 flex items-center justify-center p-3.5 pointer-events-auto">
              <div
                className={`w-full max-w-[420px] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 [@media(max-height:450px)]:p-3 shadow-[0_6px_0_#020617] flex flex-col items-center text-center gap-3 [@media(max-height:450px)]:gap-1.5`}
                style={UNIFIED_CARD_STYLE}>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-full px-5 py-1 text-[14px] font-extrabold tracking-[0.06em] text-[#ffffff] uppercase`}
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  CHAPTER {hud.storyChapter} COMPLETE!
                </div>
                <div
                  className="text-[20px] [@media(max-height:450px)]:text-[18px] leading-tight font-extrabold tracking-wide text-[#fbbf24] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {hud.storyChapterTitle}
                </div>
                <div
                  className={`w-full ${UNIFIED_PILL_CLASS} rounded-xl px-3.5 py-2 [@media(max-height:450px)]:hidden flex items-center justify-between text-[14px] font-extrabold uppercase`}
                  style={UNIFIED_PILL_STYLE}>
                  <span className="text-[#f8fafc]" style={UNIFIED_CRISP_TEXT_STYLE}>
                    NEXT UP
                  </span>
                  <span className="text-[#fbbf24]" style={UNIFIED_CRISP_TEXT_STYLE}>
                    CH {hud.storyChapter + 1} &bull;{' '}
                    {getStoryChapterConfig(hud.storyChapter + 1).dateLabel}
                  </span>
                </div>
                <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.advanceToNextStoryChapter()}
                    className={`w-full min-h-[52px] [@media(max-height:450px)]:min-h-[48px] rounded-full active:translate-y-0.5 text-[18px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center ${PRIMARY_EMERALD_CTA_CLASS}`}
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    NEXT CHAPTER (CH {hud.storyChapter + 1})
                  </button>
                  <button
                    type="button"
                    onClick={returnToModeSelect}
                    className={`w-full min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#ffffff] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    BACK TO MENU
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Session 3: ROAD TO 2027 Forgiving Retry Chapter Card (Out of 5 Stars) */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.storyInChapterFail && (
            <div className="absolute inset-0 z-[28] bg-[#090d16]/65 flex items-center justify-center p-3.5 pointer-events-auto">
              <div
                className={`w-full max-w-[420px] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 [@media(max-height:450px)]:p-3 shadow-[0_6px_0_#020617] flex flex-col items-center text-center gap-3 [@media(max-height:450px)]:gap-1.5`}
                style={UNIFIED_CARD_STYLE}>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-full px-5 py-1 text-[14px] font-extrabold tracking-[0.06em] text-[#ffffff] uppercase`}
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  OUT OF HOLIDAY STARS
                </div>
                <div
                  className="text-[20px] [@media(max-height:450px)]:text-[18px] leading-tight font-extrabold tracking-wide text-[#fbbf24] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  CH {hud.storyChapter} &bull; {hud.storyChapterTitle}
                </div>
                <div
                  className="text-[14px] leading-snug font-bold text-[#f8fafc] [@media(max-height:450px)]:hidden"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  All unlocked chapters are saved. Jump back in with 5 fresh stars!
                </div>
                <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => engineRef.current?.retryCurrentStoryChapter()}
                    className={`w-full min-h-[52px] [@media(max-height:450px)]:min-h-[48px] rounded-full active:translate-y-0.5 text-[18px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center ${PRIMARY_EMERALD_CTA_CLASS}`}
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    RETRY CHAPTER
                  </button>
                  <button
                    type="button"
                    onClick={returnToModeSelect}
                    className={`w-full min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#ffffff] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    BACK TO MENU
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Session 3: Dramatic Midnight 2027 Open-Ending Bridge Finale Card (`TO BE CONTINUED IN SEASON 1...`) */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.storyInFinaleCard && (
            <div className="absolute inset-0 z-[30] bg-[#090d16]/72 flex items-center justify-center p-3.5 pointer-events-auto">
              <div
                className={`w-full max-w-[440px] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 [@media(max-height:450px)]:p-3 shadow-[0_8px_0_#020617] flex flex-col items-center text-center gap-2.5 [@media(max-height:450px)]:gap-1.5`}
                style={UNIFIED_CARD_STYLE}>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-1.5`}>
                  <div className="absolute inset-x-4 top-1 h-0.5 rounded-full bg-white/25 pointer-events-none" />
                  <div
                    className="text-[20px] [@media(max-height:450px)]:text-[18px] leading-none font-extrabold tracking-[0.04em] text-[#ffffff] uppercase"
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    ROAD TO 2027 COMPLETE!
                  </div>
                </div>

                <div
                  className="text-[20px] [@media(max-height:450px)]:text-[18px] leading-tight font-extrabold tracking-wide text-[#fbbf24] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  TO BE CONTINUED IN SEASON 1
                </div>

                <div
                  className="text-[14px] font-bold text-[#f8fafc] [@media(max-height:450px)]:hidden"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  Global Winter Spirit League pro contract signed!
                </div>

                {/* Gleaming Finale Rewards, Itemized Gold Breakdown & Unlock Confirmations */}
                <div className="w-full flex flex-col items-center gap-1.5 [@media(max-height:450px)]:hidden">
                  <GoldBreakdownCard
                    breakdown={hud.goldBreakdown}
                    compact
                    title="PROLOGUE GOLD BREAKDOWN"
                  />

                  <div
                    className={`w-full ${UNIFIED_PILL_CLASS} rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 shadow-[0_2px_0_#020617]`}
                    style={UNIFIED_PILL_STYLE}>
                    <div className="flex-1 min-w-0">
                      <FittedSingleLineText
                        text="2027 CHAMPIONSHIP GOLD KIT"
                        align="left"
                        minFontSize={13}
                        className="text-[14px] font-extrabold text-[#f8fafc] uppercase"
                        style={UNIFIED_CRISP_TEXT_STYLE}
                      />
                    </div>
                    <span
                      className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#10b981] border border-[#0f172a] text-[13px] font-extrabold text-[#ffffff] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      {hud.storyFinaleNewlyUnlocked.includes(
                        'jersey_champ_gold_2027',
                      )
                        ? 'UNLOCKED!'
                        : 'OWNED ✓'}
                    </span>
                  </div>

                  <div
                    className={`w-full ${UNIFIED_PILL_CLASS} rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 shadow-[0_2px_0_#020617]`}
                    style={UNIFIED_PILL_STYLE}>
                    <div className="flex-1 min-w-0">
                      <FittedSingleLineText
                        text="2027 NEW YEAR CROWN"
                        align="left"
                        minFontSize={13}
                        className="text-[14px] font-extrabold text-[#f8fafc] uppercase"
                        style={UNIFIED_CRISP_TEXT_STYLE}
                      />
                    </div>
                    <span
                      className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#10b981] border border-[#0f172a] text-[13px] font-extrabold text-[#ffffff] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      {hud.storyFinaleNewlyUnlocked.includes('hat_crown_2027')
                        ? 'UNLOCKED!'
                        : 'OWNED ✓'}
                    </span>
                  </div>
                </div>

                {/* Primary Emerald CTA + Secondary BACK TO MENU Pill */}
                <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleLaunchCareerSeason1}
                    className={`w-full min-h-[54px] [@media(max-height:450px)]:min-h-[48px] rounded-full active:translate-y-0.5 text-[18px] [@media(max-height:450px)]:text-[16px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center ${PRIMARY_EMERALD_CTA_CLASS}`}
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    LAUNCH CAREER: SEASON 1
                  </button>
                  <button
                    type="button"
                    onClick={returnToModeSelect}
                    className={`w-full min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#ffffff] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    BACK TO MENU
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Session 4A: Unified Deep Navy + Gold Career Episode Clear Overlay */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.careerInEpisodeClear && (
            <div className="absolute inset-0 z-[28] bg-[#090d16]/65 flex items-center justify-center p-3.5 pointer-events-auto">
              <div
                className={`w-full max-w-[430px] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 [@media(max-height:450px)]:p-3 shadow-[0_6px_0_#020617] flex flex-col items-center text-center gap-2.5 [@media(max-height:450px)]:gap-1.5`}
                style={UNIFIED_CARD_STYLE}>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-full px-5 py-1 text-[14px] font-extrabold tracking-[0.06em] uppercase`}
                  style={{
                    ...UNIFIED_CRISP_TEXT_STYLE,
                    borderColor: hud.careerSagaCompleted
                      ? '#fbbf24'
                      : undefined,
                    color: hud.careerSagaCompleted ? '#fef08a' : '#ffffff',
                  }}>
                  {hud.careerSagaCompleted
                    ? '20 SEASONS COMPLETE!'
                    : hud.careerEpisode === 20
                      ? `SEASON ${hud.careerSeason} FINALE CLEARED!`
                      : 'EPISODE CLEARED!'}
                </div>

                <div
                  className="text-[20px] [@media(max-height:450px)]:text-[18px] leading-tight font-extrabold tracking-wide text-[#fbbf24] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {hud.careerEpisodeId} &bull; {hud.careerEpisodeTitle}
                </div>

                {/* Earned ★ ★ ★ Row (+ Proud Golden Dragon Mascot Crest on S20E20 Grand Saga Completion!) */}
                <div className="flex items-center justify-center gap-2 py-0.5">
                  {hud.careerSagaCompleted && (
                    <GoldenDragonBadgeIcon size={36} />
                  )}
                  {[1, 2, 3].map((idx) => {
                    const earned = idx <= hud.careerEarnedStars;
                    return (
                      <Star
                        key={idx}
                        size={28}
                        className={
                          earned
                            ? 'text-[#fbbf24] fill-[#fbbf24] drop-shadow-[0_2px_0_#090d16]'
                            : 'text-slate-600'
                        }
                      />
                    );
                  })}
                </div>

                {/* Session 4B-4: S20E20 Grand 20-Season Saga Finale Reward Banner */}
                {hud.careerSagaCompleted && (
                  <div
                    className={`w-full ${UNIFIED_PILL_CLASS} rounded-xl px-3 py-1.5 text-[14px] leading-snug font-extrabold text-[#fbbf24] uppercase text-center shadow-[0_3px_0_#020617]`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    {hud.careerSagaFirstClear
                      ? '+500 GOLD • GOLDEN DRAGON • ETERNAL CITADEL UNLOCKED!'
                      : 'GOLDEN DRAGON & ETERNAL CITADEL EQUIPPED IN LOCKER ROOM!'}
                  </div>
                )}

                {/* Session 6B: Season 5 / 10 / 15 Milestone Exclusive Free Unlock Announcement Banner */}
                {!hud.careerSagaCompleted && hud.careerMilestoneUnlockLabel && (
                  <div
                    className={`w-full ${UNIFIED_PILL_CLASS} rounded-xl px-3 py-1.5 text-[14px] leading-snug font-extrabold text-[#fbbf24] uppercase text-center shadow-[0_3px_0_#020617]`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    {hud.careerMilestoneFirstUnlock
                      ? `NEW MILESTONE REWARD: ${hud.careerMilestoneUnlockLabel} UNLOCKED!`
                      : `MILESTONE REWARD OWNED: ${hud.careerMilestoneUnlockLabel}`}
                  </div>
                )}

                {/* Session 4B-1: Post Match Resolution Strip (Unified Deep Navy + 2px Gold Border) */}
                {hud.careerStoryResolution && (
                  <div
                    className={`w-full ${UNIFIED_CARD_CLASS} rounded-xl px-3.5 py-2 shadow-[0_3px_0_#020617] flex flex-col items-center gap-1`}
                    style={UNIFIED_CARD_STYLE}>
                    <span
                      className="text-[13px] leading-none font-extrabold tracking-[0.06em] text-[#fbbf24] uppercase"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      EPISODE ENDING
                    </span>
                    <p
                      className="text-[14px] [@media(max-height:450px)]:text-[13px] leading-snug font-bold text-[#f8fafc] text-center"
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      {sanitizeStoryText(hud.careerStoryResolution)}
                    </p>
                  </div>
                )}

                {/* Session 13: Itemized Deep Navy + Warm Gold Episode Payout Breakdown */}
                <div className="w-full flex justify-center">
                  <GoldBreakdownCard
                    breakdown={hud.goldBreakdown}
                    compact
                  />
                </div>

                {/* 3 Star Objectives Checklist */}
                <div className="w-full flex flex-col gap-1.5 [@media(max-height:450px)]:hidden">
                  {hud.careerObjectives.map((obj) => (
                    <div
                      key={obj.id}
                      className={`w-full flex items-center gap-2 ${UNIFIED_PILL_CLASS} rounded-xl px-3 py-1.5 text-left`}
                      style={{
                        ...UNIFIED_PILL_STYLE,
                        borderColor: obj.done
                          ? '#fbbf24'
                          : 'rgba(251, 191, 36, 0.45)',
                      }}>
                      <Star
                        size={14}
                        className={
                          obj.done
                            ? 'text-[#fbbf24] fill-[#fbbf24] shrink-0'
                            : 'text-slate-500 shrink-0'
                        }
                      />
                      <span
                        className={`text-[14px] leading-snug font-bold ${
                          obj.done ? 'text-[#fbbf24]' : 'text-[#f8fafc]'
                        }`}
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        {sanitizeStoryText(obj.label)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Primary Emerald NEXT EPISODE CTA + Secondary REPLAY / CAREER SELECT Row */}
                <div className="w-full flex flex-col gap-2 pt-1">
                  {hud.careerHasNextEpisode && (
                    <button
                      type="button"
                      onClick={() => {
                        engineRef.current?.startNextCareerEpisode();
                      }}
                      className={`w-full min-h-[52px] [@media(max-height:450px)]:min-h-[48px] rounded-full active:translate-y-0.5 text-[19px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center ${PRIMARY_EMERALD_CTA_CLASS}`}
                      style={UNIFIED_CRISP_TEXT_STYLE}>
                      NEXT EPISODE
                    </button>
                  )}
                  <div className="w-full grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.retryCurrentCareerEpisode()
                      }
                      className={`w-full min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#fbbf24] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      REPLAY
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openCareerSelect(
                          hud.careerHasNextEpisode
                            ? globalIndexToSeasonEpisode(
                                hud.careerGlobalIndex + 1,
                              ).season
                            : hud.careerSeason,
                          hud.careerHasNextEpisode
                            ? globalIndexToSeasonEpisode(
                                hud.careerGlobalIndex + 1,
                              ).episode
                            : hud.careerEpisode,
                        )
                      }
                      className={`w-full min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#ffffff] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      CAREER MENU
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        {/* Session 4A: Unified Deep Navy + Gold Career Episode Fail Overlay */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.careerInEpisodeFail && (
            <div className="absolute inset-0 z-[28] bg-[#090d16]/68 flex items-center justify-center p-3.5 pointer-events-auto">
              <div
                className={`w-full max-w-[420px] max-h-[calc(100dvh-16px)] overflow-y-auto ${UNIFIED_CARD_CLASS} rounded-2xl p-4 [@media(max-height:450px)]:p-3 shadow-[0_6px_0_#020617] flex flex-col items-center text-center gap-3 [@media(max-height:450px)]:gap-1.5`}
                style={UNIFIED_CARD_STYLE}>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-full px-5 py-1 text-[14px] font-extrabold tracking-[0.06em] text-[#ffffff] uppercase`}
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {hud.careerFerryExpired
                    ? 'THE FERRY DEPARTED!'
                    : 'OUT OF HOLIDAY STARS'}
                </div>
                <div
                  className="text-[20px] [@media(max-height:450px)]:text-[18px] leading-tight font-extrabold tracking-wide text-[#fbbf24] uppercase"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  {hud.careerEpisodeId} &bull; {hud.careerEpisodeTitle}
                </div>
                <div
                  className="text-[14px] leading-snug font-bold text-[#f8fafc] [@media(max-height:450px)]:hidden"
                  style={UNIFIED_CRISP_TEXT_STYLE}>
                  Goals scored: {hud.careerGoalsScored}/{hud.careerGoalTarget}.{' '}
                  {hud.careerFerryExpired
                    ? 'The winter ferry left the harbor. Try again!'
                    : hud.careerStartingLives === 1
                      ? 'Try again with 1 sudden death star!'
                      : `Try again with ${hud.careerStartingLives} fresh stars!`}
                </div>
                <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      engineRef.current?.retryCurrentCareerEpisode()
                    }
                    className={`w-full min-h-[52px] [@media(max-height:450px)]:min-h-[48px] rounded-full active:translate-y-0.5 text-[18px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center ${PRIMARY_EMERALD_CTA_CLASS}`}
                    style={UNIFIED_CRISP_TEXT_STYLE}>
                    RETRY EPISODE
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openCareerSelect(hud.careerSeason, hud.careerEpisode)
                    }
                    className={`w-full min-h-[48px] rounded-full ${UNIFIED_PILL_CLASS} hover:bg-[#1e293b] active:translate-y-0.5 text-[#ffffff] shadow-[0_3px_0_#090d16] text-[16px] font-extrabold tracking-wide uppercase cursor-pointer flex items-center justify-center`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    CAREER SELECT
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Phase 3A: Stage 5 Championship Trophy-Lift Celebration Banner */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.inTrophyLift && (
            <div className="absolute inset-x-0 bottom-[8%] [@media(max-height:450px)]:bottom-3 z-[25] flex flex-col items-center justify-center px-4 gap-2 pointer-events-none">
              <div
                className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-2 [@media(max-height:450px)]:py-1.5`}>
                <div className="absolute inset-x-4 top-1 h-1 rounded-full bg-white/25 pointer-events-none" />
                <div
                  className="text-[28px] [@media(max-height:450px)]:text-[22px] leading-none font-extrabold tracking-wide text-[#ffffff] uppercase text-center"
                  style={bannerTextStyle()}>
                  2027 HOLIDAY CUP CHAMPION!
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <div
                  className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-4 py-1 shadow-[0_4px_0_#020617] text-[14px] font-extrabold text-[#ffffff] uppercase`}
                  style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                  <GoldCoinDot size={13} />
                  <span className="text-[#fbbf24]">+400 GOLD</span>
                  <span>CHAMPIONSHIP BONUS</span>
                </div>
                {hud.stageThreeStarCrateAwarded && (
                  <div
                    className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3.5 py-1 shadow-[0_4px_0_#020617] text-[14px] font-extrabold text-[#fbbf24] uppercase`}
                    style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                    <GoldCoinDot size={12} />
                    <span>&starf;&starf;&starf; 3 STAR CRATE +100 GOLD!</span>
                  </div>
                )}
              </div>
            </div>
          )}
      </div>

      {/* ==================================================================== */}
      {/* STATE_TITLE: Redesigned 9:16 Title Screen (y:0-76 Clear, 1:1 Hitbox) */}
      {/* ==================================================================== */}
      {showTitleOverlay && (
        <TitleScreenOverlay
          canvasRef={canvasRef}
          slides={titleSlides}
          activeIndex={titleSlideIdx}
          onChangeIndex={handleTitleSlideChange}
          bestScore={hud.bestScore}
          cupTrophies={hud.cupTrophies}
          primaryCtaLabel={titlePrimaryCtaLabel}
          primaryCtaTone={titlePrimaryCtaTone}
          primaryCtaTestId="start-button"
          primaryCtaRef={startBtnRef}
          onPrimaryCta={handleTitlePrimaryAction}
          keyboardActive={showTitleOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* PHASE 5A: LIVE-PREVIEW 9:16 TWO-TIER CAROUSEL LOCKER ROOM            */}
      {/* ==================================================================== */}
      {showLockerOverlay && (
        <LockerRoomOverlay
          canvasRef={canvasRef}
          goldCoins={hud.totalGold}
          cupTrophies={hud.cupTrophies}
          unlockedItems={hud.unlockedItems}
          equipped={hud.equipped}
          skillLevels={hud.skillLevels}
          currentCareerEpisode={hud.currentCareerEpisode}
          progressSummary={lockerProgressSummary}
          dominantFoot={dominantFoot}
          categoryIndex={lockerCategoryIdx}
          itemIndex={lockerItemIdx}
          onChangeCategory={handleLockerCategoryChange}
          onChangeItem={handleLockerItemChange}
          onChangeDominantFoot={handleSelectDominantFoot}
          onPrimaryAction={handleLockerPrimaryAction}
          onUpgradeSkill={handleUpgradeProSkill}
          onPlayCareer={handleLockerQuickPlayCareer}
          onPlayEndless={handleLockerQuickPlayEndless}
          onBack={closeLockerRoom}
          backBtnRef={lockerBtnRef}
          keyboardActive={showLockerOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* SESSION 4A: 9:16 `CAREER SEASONS` SELECTOR (`STATE_CAREER_SELECT`)   */}
      {/* ==================================================================== */}
      {showCareerSelectOverlay && (
        <CareerSelectOverlay
          canvasRef={canvasRef}
          profile={activeVaultProfile}
          selectedSeason={careerSelectedSeason}
          selectedEpisode={careerSelectedEpisode}
          onSelectSeasonEpisode={handleSelectCareerSeasonEpisode}
          onKickOffEpisode={handleKickOffCareerEpisode}
          onBack={closeCareerSelect}
          primaryCtaRef={careerCtaBtnRef}
          keyboardActive={showCareerSelectOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* SESSION 0: 9:16 `PROFILE VAULT` (3 SLOTS + SAVE CODE TRANSFER)       */}
      {/* ==================================================================== */}
      {showProfilesOverlay && (
        <ProfileVaultOverlay
          canvasRef={canvasRef}
          vault={vault}
          onSwitchSlot={handleSwitchProfileSlot}
          onRenameSlot={handleRenameProfileSlot}
          onResetSlot={handleResetProfileSlot}
          onExportCode={handleExportSaveCode}
          onImportCode={handleImportSaveCode}
          onBack={closeProfileVault}
          backBtnRef={profilesBackBtnRef}
          keyboardActive={showProfilesOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* SESSION 7B: 9:16 `MUSIC BOX` JUKEBOX OVERLAY (`STATE_MUSIC_BOX`)     */}
      {/* ==================================================================== */}
      {showMusicBoxOverlay && (
        <MusicBoxOverlay
          canvasRef={canvasRef}
          activeTrackInfo={activeTrackInfo}
          audioMix={audioMix}
          onSelectTrackIndex={handleSelectTrackIndex}
          onStepTrack={handleStepTrack}
          onToggleAutoTracks={handleToggleAutoTracks}
          onToggleMusic={handleToggleMusicEnabled}
          onToggleSfx={handleToggleSfxEnabled}
          onChangeMusicVolume={handleChangeMusicVolume}
          onChangeSfxVolume={handleChangeSfxVolume}
          onTestSfxChime={handleTestSfxChime}
          onPreviewStadiumRoar={handlePreviewStadiumRoar}
          onPreviewFrostChime={handlePreviewFrostChime}
          onDone={closeMusicBox}
          doneBtnRef={musicBoxDoneBtnRef}
          keyboardActive={showMusicBoxOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* SESSION 14A + 14B: 9:16 `CLUBHOUSE` HUB OVERLAY (`STATE_CLUBHOUSE`)  */}
      {/* ==================================================================== */}
      {showClubhouseOverlay && (
        <ClubhouseOverlay
          canvasRef={canvasRef}
          profile={activeVaultProfile}
          roomIndex={clubhouseRoomIdx}
          onChangeRoom={setClubhouseRoomIdx}
          onConeDrillFinished={handleClubhouseConeDrillFinished}
          onInterviewComplete={handleClubhouseInterviewComplete}
          onDanceFloorFinished={handleClubhouseDanceFinished}
          onCharityTossFinished={handleClubhouseCharityFinished}
          onDone={closeClubhouse}
          doneBtnRef={clubhouseDoneBtnRef}
          keyboardActive={showClubhouseOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* SESSION 15A: PROGRESSION-LOCKED `MOVIE THEATER` (`STATE_MOVIE_THEATER`) */}
      {/* ==================================================================== */}
      {showMovieTheaterOverlay && (
        <MovieTheaterOverlay
          canvasRef={canvasRef}
          profile={activeVaultProfile}
          category={movieTheaterCategory}
          reelIndex={movieTheaterReelIdx}
          onChangeCategory={setMovieTheaterCategory}
          onChangeReelIndex={setMovieTheaterReelIdx}
          onMarkReelWatched={handleMarkTheaterReelWatched}
          onLaunchUnlockStage={handleLaunchTheaterUnlockStage}
          onPlayingChange={handleTheaterPlayingChange}
          onDone={closeMovieTheater}
          doneBtnRef={movieTheaterDoneBtnRef}
          keyboardActive={showMovieTheaterOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* HOTFIX 16D-1: CONSOLIDATED `MATCH SETUP` MODAL OVERLAY               */}
      {/* ==================================================================== */}
      {showMatchSetupOverlay && (
        <MatchSetupOverlay
          northWindOn={northWindOn}
          wingmanAssistOn={wingmanAssistOn}
          dominantFoot={dominantFoot}
          onToggleNorthWind={toggleNorthWind}
          onToggleWingmanAssist={toggleWingmanAssist}
          onCycleDominantFoot={handleCycleDominantFoot}
          onDone={closeMatchSetup}
          doneBtnRef={matchSetupDoneBtnRef}
          keyboardActive={showMatchSetupOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* SESSION 11: 9:16 ILLUSTRATED `HOW TO PLAY CODEX` (`STATE_CODEX`)     */}
      {/* ==================================================================== */}
      {showCodexOverlay && (
        <CodexOverlay
          canvasRef={canvasRef}
          chapterIndex={codexChapterIdx}
          onChangeChapter={setCodexChapterIdx}
          onDone={closeCodex}
          doneBtnRef={codexDoneBtnRef}
          keyboardActive={showCodexOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* STATE_PAUSED: 9:16 Portrait Carousel (Unified Crimson Crest + Navy)  */}
      {/* ==================================================================== */}
      {showPauseOverlay && (
        <PortraitStageOverlay
          zIndex={45}
          dimClassName="bg-[#0f172a]/65"
          ariaLabel="Paused Game Menu Carousel"
          topSlot={
            <div className="w-full flex flex-col items-center pt-10 [@media(max-height:450px)]:pt-1">
              <div
                className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-7 py-2`}>
                <div className="absolute inset-x-4 top-1 h-1 rounded-full bg-white/25 pointer-events-none" />
                <h2
                  className="text-[30px] [@media(max-height:450px)]:text-[22px] leading-none font-extrabold tracking-wider text-[#ffffff] uppercase"
                  style={bannerTextStyle()}>
                  PAUSED
                </h2>
              </div>
            </div>
          }
          bottomSlot={
            <PortraitCarousel
              slides={pauseSlides}
              activeIndex={pauseSlideIdx}
              onChangeIndex={setPauseSlideIdx}
              primaryCtaLabel="RESUME"
              primaryCtaTone="emerald"
              primaryCtaRef={resumeBtnRef}
              onPrimaryCta={handleResumeMatch}
              keyboardActive={showPauseOverlay}
            />
          }
        />
      )}

      {/* ==================================================================== */}
      {/* STATE_GAMEOVER: Vertically Stacked Unified Deep Navy Match Summary   */}
      {/* ==================================================================== */}
      {showGameOverOverlay && (
        <PortraitStageOverlay
          zIndex={50}
          dimClassName="bg-[#0f172a]/65"
          ariaLabel="Match Summary Overlay"
          topSlot={
            <div className="w-full flex flex-col items-center gap-2.5 [@media(max-height:450px)]:pt-0.5 [@media(max-height:450px)]:gap-1">
              <div className="flex flex-col items-center gap-1.5">
                <div className="[@media(max-height:450px)]:hidden">
                  <HolidayCupTrophyIcon />
                </div>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-1.5`}>
                  <div className="absolute inset-x-4 top-1 h-1 rounded-full bg-white/25 pointer-events-none" />
                  <h2
                    className="text-[28px] [@media(max-height:450px)]:text-[20px] leading-none font-extrabold tracking-wider text-[#ffffff] uppercase"
                    style={bannerTextStyle()}>
                    MATCH SUMMARY
                  </h2>
                </div>
              </div>

              {/* Compact 2x2 Match Stat Grid + Session 13 Itemized GOLD BREAKDOWN Card */}
              <div className="w-[88%] max-w-[356px] flex flex-col gap-1.5 [@media(max-height:450px)]:gap-1">
                <div className="w-full grid grid-cols-2 gap-1.5">
                  {[
                    {
                      label: 'SCORE',
                      value: formatGoldNumber(gameState.score),
                      accentGold: true,
                    },
                    {
                      label: hud.endlessMode ? 'BEST ENDLESS' : 'BEST',
                      value: formatGoldNumber(
                        hud.endlessMode ? hud.bestEndlessScore : hud.bestScore,
                      ),
                      accentGold: true,
                    },
                    {
                      label: 'GOALS',
                      value: `${hud.goalsScored}`,
                      accentGold: false,
                    },
                    {
                      label: 'TOP SPEED',
                      value: `${hud.topSpeedKmh} KM/H`,
                      accentGold: false,
                    },
                  ].map((cell) => (
                    <div
                      key={cell.label}
                      className={`w-full flex items-center justify-between ${UNIFIED_CARD_CLASS} rounded-xl px-3 py-1.5 [@media(max-height:450px)]:py-0.5 shadow-[0_2px_0_#020617]`}
                      style={UNIFIED_CARD_STYLE}>
                      <span
                        className="text-[14px] font-extrabold tracking-[0.02em] text-[#f8fafc] uppercase"
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        {cell.label}
                      </span>
                      <span
                        className={`text-[16px] [@media(max-height:450px)]:text-[14px] leading-none font-extrabold tabular-nums ${
                          cell.accentGold ? 'text-[#fbbf24]' : 'text-[#ffffff]'
                        }`}
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        {cell.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Session 13: Itemized Deep Navy + Warm Gold Payout Breakdown Card */}
                <GoldBreakdownCard breakdown={hud.goldBreakdown} />
                {platformBridge.isAdMobMobile() &&
                  hud.goldBreakdown.totalGold > 0 && (
                    <button
                      type="button"
                      disabled={matchGoldDoubled}
                      onClick={() => {
                        if (matchGoldDoubled) return;
                        platformBridge.showRewardedAd(
                          'match_summary_2x_gold',
                          (res) => {
                            if (res.granted) {
                              saveVault.addGold(hud.goldBreakdown.totalGold);
                              setMatchGoldDoubled(true);
                            }
                          },
                        );
                      }}
                      className="w-full min-h-[48px] rounded-full bg-[#fbbf24] hover:bg-[#fcd34d] disabled:opacity-60 border-2 border-[#0f172a] text-[#0f172a] text-[15px] font-extrabold uppercase cursor-pointer"
                      style={{fontFamily: UI_SANS_FONT}}>
                      {matchGoldDoubled
                        ? '2X MATCH GOLD CLAIMED'
                        : '2X MATCH GOLD'}
                    </button>
                  )}
              </div>
            </div>
          }
          bottomSlot={
            <PortraitCarousel
              slides={gameOverSlides}
              activeIndex={gameOverSlideIdx}
              onChangeIndex={setGameOverSlideIdx}
              primaryCtaLabel="PLAY AGAIN"
              primaryCtaTone="emerald"
              primaryCtaTestId="start-button"
              primaryCtaRef={retryBtnRef}
              onPrimaryCta={() => initGame()}
              keyboardActive={showGameOverOverlay}
            />
          }
        />
      )}

      {/* ==================================================================== */}
      {/* VICTORY: Vertically Stacked Unified Holiday Cup Champion Summary     */}
      {/* ==================================================================== */}
      {showVictoryOverlay && (
        <PortraitStageOverlay
          zIndex={50}
          dimClassName="bg-[#0f172a]/65"
          ariaLabel="Holiday Cup Champion Overlay"
          topSlot={
            <div className="w-full flex flex-col items-center gap-2.5 [@media(max-height:450px)]:pt-0.5 [@media(max-height:450px)]:gap-1">
              <div className="flex flex-col items-center gap-1.5">
                <div className="[@media(max-height:450px)]:hidden">
                  <HolidayCupTrophyIcon />
                </div>
                <div
                  className={`relative overflow-hidden ${UNIFIED_CRIMSON_BANNER_CLASS} rounded-2xl px-5 py-1.5`}>
                  <div className="absolute inset-x-4 top-1 h-1 rounded-full bg-white/25 pointer-events-none" />
                  <h2
                    className="text-[28px] [@media(max-height:450px)]:text-[20px] leading-none font-extrabold tracking-wide text-[#ffffff] text-center uppercase"
                    style={bannerTextStyle()}>
                    2027 HOLIDAY CUP CHAMPION!
                  </h2>
                </div>
                <div className="[@media(max-height:450px)]:hidden flex flex-wrap items-center justify-center gap-1.5">
                  {hud.championshipBonusAwarded && (
                    <div
                      className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3.5 py-1 text-[14px] font-extrabold text-[#ffffff] uppercase`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <GoldCoinDot size={13} />
                      <span className="text-[#fbbf24]">+400 GOLD</span>
                      <span>FINAL REWARD</span>
                    </div>
                  )}
                  {hud.stageThreeStarCrateAwarded && (
                    <div
                      className={`inline-flex items-center gap-1.5 ${UNIFIED_PILL_CLASS} rounded-full px-3.5 py-1 text-[14px] font-extrabold text-[#fbbf24] uppercase`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <GoldCoinDot size={12} />
                      <span>&starf;&starf;&starf; 3 STAR CRATE +100 GOLD!</span>
                    </div>
                  )}
                  {hud.cupTrophies > 0 && (
                    <div
                      className={`inline-flex items-center gap-1 ${UNIFIED_PILL_CLASS} rounded-full px-3 py-1 text-[14px] font-extrabold text-[#fbbf24] uppercase`}
                      style={crispTextStyle(UNIFIED_PILL_STYLE)}>
                      <Trophy size={12} className="text-[#fbbf24] shrink-0" />
                      <span>CUPS &times;{hud.cupTrophies}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Compact 2x2 Champion Stat Grid + Session 13 Itemized GOLD BREAKDOWN Card */}
              <div className="w-[88%] max-w-[356px] flex flex-col gap-1.5 [@media(max-height:450px)]:gap-1">
                <div className="w-full grid grid-cols-2 gap-1.5">
                  {[
                    {
                      label: 'SCORE',
                      value: formatGoldNumber(gameState.score),
                      accentGold: true,
                    },
                    {
                      label: 'BEST',
                      value: formatGoldNumber(hud.bestScore),
                      accentGold: true,
                    },
                    {
                      label: 'GOALS',
                      value: `${hud.goalsScored} • 5/5`,
                      accentGold: false,
                    },
                    {
                      label: 'TOP SPEED',
                      value: `${hud.topSpeedKmh} KM/H`,
                      accentGold: false,
                    },
                  ].map((cell) => (
                    <div
                      key={cell.label}
                      className={`w-full flex items-center justify-between ${UNIFIED_CARD_CLASS} rounded-xl px-3 py-1.5 [@media(max-height:450px)]:py-0.5 shadow-[0_2px_0_#020617]`}
                      style={UNIFIED_CARD_STYLE}>
                      <span
                        className="text-[14px] font-extrabold tracking-[0.02em] text-[#f8fafc] uppercase"
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        {cell.label}
                      </span>
                      <span
                        className={`text-[16px] [@media(max-height:450px)]:text-[14px] leading-none font-extrabold tabular-nums ${
                          cell.accentGold ? 'text-[#fbbf24]' : 'text-[#ffffff]'
                        }`}
                        style={UNIFIED_CRISP_TEXT_STYLE}>
                        {cell.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Session 13: Itemized Deep Navy + Warm Gold Payout Breakdown Card */}
                <GoldBreakdownCard breakdown={hud.goldBreakdown} />
                {platformBridge.isAdMobMobile() &&
                  hud.goldBreakdown.totalGold > 0 && (
                    <button
                      type="button"
                      disabled={matchGoldDoubled}
                      onClick={() => {
                        if (matchGoldDoubled) return;
                        platformBridge.showRewardedAd(
                          'match_summary_2x_gold',
                          (res) => {
                            if (res.granted) {
                              saveVault.addGold(hud.goldBreakdown.totalGold);
                              setMatchGoldDoubled(true);
                            }
                          },
                        );
                      }}
                      className="w-full min-h-[48px] rounded-full bg-[#fbbf24] hover:bg-[#fcd34d] disabled:opacity-60 border-2 border-[#0f172a] text-[#0f172a] text-[15px] font-extrabold uppercase cursor-pointer"
                      style={{fontFamily: UI_SANS_FONT}}>
                      {matchGoldDoubled
                        ? '2X MATCH GOLD CLAIMED'
                        : '2X MATCH GOLD'}
                    </button>
                  )}
              </div>
            </div>
          }
          bottomSlot={
            <PortraitCarousel
              slides={victorySlides}
              activeIndex={victorySlideIdx}
              onChangeIndex={setVictorySlideIdx}
              primaryCtaLabel="PLAY AGAIN"
              primaryCtaTone="emerald"
              primaryCtaTestId="start-button"
              primaryCtaRef={retryBtnRef}
              onPrimaryCta={resetGame}
              keyboardActive={showVictoryOverlay}
            />
          }
        />
      )}

      {/* ==================================================================== */}
      {/* STATE_HIGHLIGHTS: 9:16 Broadcast Highlight Reel Player (Top 3 Goals) */}
      {/* ==================================================================== */}
      {showHighlightsOverlay && (
        <HighlightReelOverlay
          canvasRef={canvasRef}
          highlights={hud.highlights}
          activeIndex={highlightIndex}
          isSlowMo={highlightSlowMo}
          onChangeIndex={handleChangeHighlightIndex}
          onToggleSlowMo={handleToggleHighlightSpeed}
          onBackToSummary={closeHighlightsReel}
          backBtnRef={highlightsBackBtnRef}
          keyboardActive={showHighlightsOverlay}
        />
      )}

      {/* ==================================================================== */}
      {/* SESSION 7A: SUBTLE 2-SECOND NON-OBTRUSIVE NOW PLAYING PILL           */}
      {/* Never blocks y: 0..76 YouTube safe zone or the y: 12 top HUD row!    */}
      {/* ==================================================================== */}
      {nowPlayingBadge && (
        <div
          className={`fixed inset-x-0 z-[60] flex items-center justify-center px-3 pointer-events-none select-none transition-opacity duration-200 ${
            showPauseOverlay
              ? 'top-[22%] [@media(max-height:450px)]:top-2'
              : 'bottom-3 [@media(max-height:450px)]:bottom-1.5'
          }`}
          aria-live="polite">
          <div
            className={`inline-flex items-center gap-2 max-w-[min(92vw,420px)] ${UNIFIED_PILL_CLASS} rounded-full px-3.5 py-1.5 shadow-[0_3px_0_#020617] overflow-hidden`}
            style={UNIFIED_PILL_STYLE}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 20 20"
              fill="none"
              className="shrink-0"
              aria-hidden="true">
              <path
                d="M8 14.5V4.5L16.5 3V12.5"
                stroke="#fbbf24"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="5.8" cy="14.5" r="2.4" fill="#fbbf24" />
              <circle cx="14.3" cy="12.5" r="2.4" fill="#10b981" />
            </svg>
            <div className="min-w-0 flex-1 flex flex-col items-start text-left">
              <FittedSingleLineText
                text={nowPlayingBadge.badge}
                align="left"
                minFontSize={13}
                className="text-[14px] leading-tight font-extrabold tracking-[0.02em] text-[#ffffff] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}
              />
              <FittedSingleLineText
                text={nowPlayingBadge.subtitle}
                align="left"
                minFontSize={12}
                className="text-[13px] leading-tight font-bold tracking-[0.02em] text-[#fbbf24] uppercase"
                style={UNIFIED_CRISP_TEXT_STYLE}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
