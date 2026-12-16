// ============================================================================
// SESSION 3: "ROAD TO 2027" GUIDED TUTORIAL PROLOGUE DATA & CUTSCENE SCRIPTS
// Canonical 5-Chapter Holiday Narrative Arc (Dec 24 -> Dec 31, 11:55 PM)
// + Midnight 2027 Open-Ending Epilogue Bridge into Career Season 1
// ============================================================================
import {BossKeeperArchetype} from './constants';

export type StoryChapterNumber = 1 | 2 | 3 | 4 | 5;

export type StorySpeakerId =
  | 'STRIKER'
  | 'WINGMAN'
  | 'ALPINE_KEEPER'
  | 'SANTA_KEEPER'
  | 'GINGERBREAD_KEEPER'
  | 'FROST_YETI'
  | 'CHAMPION_2027'
  | 'LEAGUE_SCOUT';

export type StoryActorPose =
  | 'IDLE'
  | 'JUGGLE'
  | 'WAVE'
  | 'POINT_SKY'
  | 'HIGH_FIVE'
  | 'BECKON_PASS'
  | 'FLEX_GLOVES'
  | 'SALUTE'
  | 'CELEBRATE'
  | 'SCOUT_WALK'
  | 'SCOUT_CONTRACT';

export type StoryCameraFocus =
  | 'WIDE'
  | 'STRIKER'
  | 'WINGMAN'
  | 'DUO'
  | 'KEEPER'
  | 'SCOUT'
  | 'CLOCKTOWER';

export type StoryGhostGuideType =
  | 'CURVE_CORNER'
  | 'SNOWMAN_WIND_BEND'
  | 'WINGMAN_ONE_TWO'
  | 'POWER_HOLD_ORNAMENT'
  | 'POWER_FINALE';

export interface StoryCutsceneBeat {
  speaker: StorySpeakerId;
  speakerLabel: string;
  speakerAccent: string;
  text: string;
  cameraFocus: StoryCameraFocus;
  cameraZoom: number; // 1.15..1.30 on active speaker
  strikerPose: StoryActorPose;
  wingmanPose: StoryActorPose;
  keeperPose: StoryActorPose;
  scoutVisible?: boolean;
  scoutPose?: StoryActorPose;
  triggerMidnightChime?: boolean;
  triggerFireworksBurst?: boolean;
}

export interface StoryChapterConfig {
  chapter: StoryChapterNumber;
  dateLabel: string;
  shortDate: string;
  hudLabel: string;
  title: string;
  subtitle: string;
  stadiumId: string;
  goalieSkinId: string;
  bossArchetype: BossKeeperArchetype;
  goalTarget: number;
  requireHeroAssist: boolean;
  requireOrnament: boolean;
  enableWind: boolean;
  windSpeedKmh: number;
  windDirection: -1 | 1;
  enableSnowman: boolean;
  spawnWingmanAlways: boolean;
  respawnOrnamentsEveryShot: boolean;
  enableClocktowerTick: boolean;
  ghostGuideType: StoryGhostGuideType;
  objectiveHeadline: string;
  introCutscene: readonly StoryCutsceneBeat[];
}

export const STORY_STARTING_STARS = 5;
export const STORY_FINALE_GOLD_REWARD = 500;
export const STORY_FINALE_UNLOCK_IDS: readonly string[] = [
  'jersey_champ_gold_2027',
  'hat_crown_2027',
] as const;

export const STORY_CHAPTERS: readonly StoryChapterConfig[] = [
  {
    chapter: 1,
    dateLabel: 'DEC 24',
    shortDate: 'DEC 24',
    hudLabel: 'CH 1 • DEC 24',
    title: 'SNOWY BACKYARD KICKABOUT',
    subtitle: 'CHAPTER 1 • DEC 24',
    stadiumId: 'alpine_morning',
    goalieSkinId: 'alpine_keeper',
    bossArchetype: 'ALPINE_BALANCED',
    goalTarget: 3,
    requireHeroAssist: false,
    requireOrnament: false,
    enableWind: false,
    windSpeedKmh: 0,
    windDirection: 1,
    enableSnowman: false,
    spawnWingmanAlways: false,
    respawnOrnamentsEveryShot: false,
    enableClocktowerTick: false,
    ghostGuideType: 'CURVE_CORNER',
    objectiveHeadline: 'SCORE 3 CURVED GOALS',
    introCutscene: [
      {
        speaker: 'STRIKER',
        speakerLabel: 'STRIKER',
        speakerAccent: '#ef4444',
        text: 'Fresh Christmas Eve snow on the pitch! Time to warm up my signature C curve before the New Year!',
        cameraFocus: 'STRIKER',
        cameraZoom: 1.24,
        strikerPose: 'JUGGLE',
        wingmanPose: 'WAVE',
        keeperPose: 'IDLE',
      },
      {
        speaker: 'WINGMAN',
        speakerLabel: 'WINGMAN',
        speakerAccent: '#10b981',
        text: 'Draw a smooth curved path from the snowball straight into the open corner. The ball follows every bend!',
        cameraFocus: 'WINGMAN',
        cameraZoom: 1.22,
        strikerPose: 'WAVE',
        wingmanPose: 'BECKON_PASS',
        keeperPose: 'IDLE',
      },
      {
        speaker: 'ALPINE_KEEPER',
        speakerLabel: 'ALPINE KEEPER',
        speakerAccent: '#38bdf8',
        text: 'Let us see what you have got, kid! Curl 3 goals past my gloves and I will stamp your Market Cup invite!',
        cameraFocus: 'KEEPER',
        cameraZoom: 1.26,
        strikerPose: 'IDLE',
        wingmanPose: 'IDLE',
        keeperPose: 'FLEX_GLOVES',
      },
    ],
  },
  {
    chapter: 2,
    dateLabel: 'DEC 26',
    shortDate: 'DEC 26',
    hudLabel: 'CH 2 • DEC 26',
    title: 'CHRISTMAS MARKET CUP',
    subtitle: 'CHAPTER 2 • DEC 26',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'santa_claus_keeper',
    bossArchetype: 'ALPINE_BALANCED',
    goalTarget: 3,
    requireHeroAssist: false,
    requireOrnament: false,
    enableWind: true,
    windSpeedKmh: 16,
    windDirection: 1,
    enableSnowman: true,
    spawnWingmanAlways: false,
    respawnOrnamentsEveryShot: false,
    enableClocktowerTick: false,
    ghostGuideType: 'SNOWMAN_WIND_BEND',
    objectiveHeadline: 'CURVE AROUND SNOWMAN & WIND (3 GOALS)',
    introCutscene: [
      {
        speaker: 'WINGMAN',
        speakerLabel: 'WINGMAN',
        speakerAccent: '#10b981',
        text: 'Whoa, feel that North Wind sweeping past the cathedral spires! And look who is sliding across the box!',
        cameraFocus: 'WINGMAN',
        cameraZoom: 1.22,
        strikerPose: 'IDLE',
        wingmanPose: 'POINT_SKY',
        keeperPose: 'WAVE',
      },
      {
        speaker: 'SANTA_KEEPER',
        speakerLabel: 'MARKET KEEPER',
        speakerAccent: '#ef4444',
        text: 'Ho ho hold on! My Sliding Snowman Defender loves blocking straight kicks. Better bend around him!',
        cameraFocus: 'KEEPER',
        cameraZoom: 1.25,
        strikerPose: 'JUGGLE',
        wingmanPose: 'IDLE',
        keeperPose: 'FLEX_GLOVES',
      },
      {
        speaker: 'STRIKER',
        speakerLabel: 'STRIKER',
        speakerAccent: '#fbbf24',
        text: 'Easy! I will aim upwind against the gusts and whip a wide banana arc right past the snowman!',
        cameraFocus: 'STRIKER',
        cameraZoom: 1.24,
        strikerPose: 'HIGH_FIVE',
        wingmanPose: 'HIGH_FIVE',
        keeperPose: 'IDLE',
      },
    ],
  },
  {
    chapter: 3,
    dateLabel: 'DEC 28',
    shortDate: 'DEC 28',
    hudLabel: 'CH 3 • DEC 28',
    title: 'GINGERBREAD VILLAGE INVITATIONAL',
    subtitle: 'CHAPTER 3 • DEC 28',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    bossArchetype: 'ALPINE_BALANCED',
    goalTarget: 2,
    requireHeroAssist: true,
    requireOrnament: false,
    enableWind: false,
    windSpeedKmh: 0,
    windDirection: 1,
    enableSnowman: false,
    spawnWingmanAlways: true,
    respawnOrnamentsEveryShot: false,
    enableClocktowerTick: false,
    ghostGuideType: 'WINGMAN_ONE_TWO',
    objectiveHeadline: 'LAND 1 HERO ASSIST + 2 GOALS',
    introCutscene: [
      {
        speaker: 'WINGMAN',
        speakerLabel: 'WINGMAN',
        speakerAccent: '#10b981',
        text: 'Gingerbread Village is packed! Watch my run into the flank, then drag your curve through my glowing ring into goal!',
        cameraFocus: 'WINGMAN',
        cameraZoom: 1.24,
        strikerPose: 'IDLE',
        wingmanPose: 'BECKON_PASS',
        keeperPose: 'IDLE',
      },
      {
        speaker: 'GINGERBREAD_KEEPER',
        speakerLabel: 'GINGERBREAD GOALIE',
        speakerAccent: '#f59e0b',
        text: 'Sweet try, strikers! Solo kicks crumble in my mittens. Only a sharp one two redirect can catch me off balance!',
        cameraFocus: 'KEEPER',
        cameraZoom: 1.25,
        strikerPose: 'JUGGLE',
        wingmanPose: 'BECKON_PASS',
        keeperPose: 'FLEX_GLOVES',
      },
      {
        speaker: 'STRIKER',
        speakerLabel: 'STRIKER',
        speakerAccent: '#ef4444',
        text: 'Pass through your ring for a one touch volley into the net! Let us pull off a Hero Assist right now!',
        cameraFocus: 'DUO',
        cameraZoom: 1.2,
        strikerPose: 'HIGH_FIVE',
        wingmanPose: 'HIGH_FIVE',
        keeperPose: 'IDLE',
      },
    ],
  },
  {
    chapter: 4,
    dateLabel: 'DEC 30',
    shortDate: 'DEC 30',
    hudLabel: 'CH 4 • DEC 30',
    title: 'GLACIER EXPRESS SHOWDOWN',
    subtitle: 'CHAPTER 4 • DEC 30',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    bossArchetype: 'ALPINE_BALANCED',
    goalTarget: 2,
    requireHeroAssist: false,
    requireOrnament: true,
    enableWind: false,
    windSpeedKmh: 0,
    windDirection: 1,
    enableSnowman: false,
    spawnWingmanAlways: false,
    respawnOrnamentsEveryShot: true,
    enableClocktowerTick: false,
    ghostGuideType: 'POWER_HOLD_ORNAMENT',
    objectiveHeadline: 'SHATTER 1 ORNAMENT (85%+ PWR) + 2 GOALS',
    introCutscene: [
      {
        speaker: 'STRIKER',
        speakerLabel: 'STRIKER',
        speakerAccent: '#38bdf8',
        text: 'This crystal ice cavern is unreal! Look at those gleaming ornaments hanging high in the top corners!',
        cameraFocus: 'STRIKER',
        cameraZoom: 1.24,
        strikerPose: 'POINT_SKY',
        wingmanPose: 'IDLE',
        keeperPose: 'IDLE',
      },
      {
        speaker: 'WINGMAN',
        speakerLabel: 'WINGMAN',
        speakerAccent: '#10b981',
        text: 'Hold at the end of your curve to charge the Shot Power Gauge past 85%, then blast right into a top corner ornament!',
        cameraFocus: 'WINGMAN',
        cameraZoom: 1.24,
        strikerPose: 'JUGGLE',
        wingmanPose: 'POINT_SKY',
        keeperPose: 'IDLE',
      },
      {
        speaker: 'FROST_YETI',
        speakerLabel: 'FROST YETI KEEPER',
        speakerAccent: '#38bdf8',
        text: 'Only a true power rocket can shatter my top bin targets! Charge it up and show me thunder!',
        cameraFocus: 'KEEPER',
        cameraZoom: 1.26,
        strikerPose: 'IDLE',
        wingmanPose: 'IDLE',
        keeperPose: 'FLEX_GLOVES',
      },
    ],
  },
  {
    chapter: 5,
    dateLabel: 'DEC 31 • 11:55 PM',
    shortDate: 'DEC 31',
    hudLabel: 'CH 5 • 11:55 PM',
    title: 'THE 2027 MIDNIGHT GALA',
    subtitle: 'CHAPTER 5 • DEC 31, 11:55 PM',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    bossArchetype: 'GOLDEN_REFLEX_BOSS',
    goalTarget: 4,
    requireHeroAssist: false,
    requireOrnament: false,
    enableWind: false,
    windSpeedKmh: 0,
    windDirection: 1,
    enableSnowman: false,
    spawnWingmanAlways: false,
    respawnOrnamentsEveryShot: false,
    enableClocktowerTick: true,
    ghostGuideType: 'POWER_FINALE',
    objectiveHeadline: 'SCORE 4 GOALS BEFORE MIDNIGHT!',
    introCutscene: [
      {
        speaker: 'WINGMAN',
        speakerLabel: 'WINGMAN',
        speakerAccent: '#fbbf24',
        text: 'Look up at the Grand Gala Clocktower at 11:55 PM! Five minutes until 2027, and the whole world is watching!',
        cameraFocus: 'CLOCKTOWER',
        cameraZoom: 1.18,
        strikerPose: 'POINT_SKY',
        wingmanPose: 'POINT_SKY',
        keeperPose: 'IDLE',
      },
      {
        speaker: 'CHAMPION_2027',
        speakerLabel: '2027 CHAMPION',
        speakerAccent: '#fbbf24',
        text: 'Welcome to my stage, rookies! Soft shots cannot pass my golden gloves. Hit 85%+ power or bend for the top bins!',
        cameraFocus: 'KEEPER',
        cameraZoom: 1.28,
        strikerPose: 'IDLE',
        wingmanPose: 'IDLE',
        keeperPose: 'FLEX_GLOVES',
      },
      {
        speaker: 'STRIKER',
        speakerLabel: 'STRIKER',
        speakerAccent: '#ef4444',
        text: 'Four goals before midnight strikes 12:00! Every trick we learned this week comes down to this showcase!',
        cameraFocus: 'STRIKER',
        cameraZoom: 1.25,
        strikerPose: 'JUGGLE',
        wingmanPose: 'HIGH_FIVE',
        keeperPose: 'IDLE',
      },
    ],
  },
] as const;

export const STORY_FINALE_EPILOGUE: readonly StoryCutsceneBeat[] = [
  {
    speaker: 'STRIKER',
    speakerLabel: 'STRIKER',
    speakerAccent: '#fbbf24',
    text: '12:00 MIDNIGHT! HAPPY NEW YEAR 2027!! WE BEAT THE GOLDEN CHAMPION RIGHT AT THE STROKE OF TWELVE!',
    cameraFocus: 'CLOCKTOWER',
    cameraZoom: 1.2,
    strikerPose: 'CELEBRATE',
    wingmanPose: 'CELEBRATE',
    keeperPose: 'SALUTE',
    scoutVisible: false,
    triggerMidnightChime: true,
    triggerFireworksBurst: true,
  },
  {
    speaker: 'CHAMPION_2027',
    speakerLabel: '2027 CHAMPION',
    speakerAccent: '#fbbf24',
        text: 'Unbelievable curves and ice cold nerves! Take my Golden Kit and 2027 Crown, because you earned every cheer tonight!',
    cameraFocus: 'KEEPER',
    cameraZoom: 1.26,
    strikerPose: 'HIGH_FIVE',
    wingmanPose: 'HIGH_FIVE',
    keeperPose: 'SALUTE',
    scoutVisible: true,
    scoutPose: 'SCOUT_WALK',
    triggerFireworksBurst: true,
  },
  {
    speaker: 'LEAGUE_SCOUT',
    speakerLabel: 'LEAGUE SCOUT',
    speakerAccent: '#38bdf8',
        text: 'Hold on, Strikers! I scout for the Global Winter Spirit League, and that midnight showcase just shook the stadium!',
    cameraFocus: 'SCOUT',
    cameraZoom: 1.28,
    strikerPose: 'WAVE',
    wingmanPose: 'WAVE',
    keeperPose: 'IDLE',
    scoutVisible: true,
    scoutPose: 'SCOUT_WALK',
  },
  {
    speaker: 'LEAGUE_SCOUT',
    speakerLabel: 'LEAGUE SCOUT',
    speakerAccent: '#fbbf24',
    text: 'Here is your official Season 1 Pro Contract! Grab your Wingman, keep your Gold, and let us conquer 2027!',
    cameraFocus: 'SCOUT',
    cameraZoom: 1.3,
    strikerPose: 'CELEBRATE',
    wingmanPose: 'CELEBRATE',
    keeperPose: 'SALUTE',
    scoutVisible: true,
    scoutPose: 'SCOUT_CONTRACT',
    triggerFireworksBurst: true,
  },
] as const;

export function getStoryChapterConfig(
  chapter: number,
): StoryChapterConfig {
  const idx = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, Math.floor(chapter) - 1));
  return STORY_CHAPTERS[idx];
}
