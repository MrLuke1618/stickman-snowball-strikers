// ============================================================================
// SESSION 15A: PROGRESSION-LOCKED `MOVIE THEATER` CATALOG
// 26 Story Reels (5 Prologue + 20 Season Finales + 1 Holiday Cup Finale)
// + 4 Special Golden Grand Ending Cutscenes (Seasons 05, 10, 15 & 20)
// Strict B2 Clear English • Zero Special Characters (-, —, –, *) • 8-16 Words/Line
// ============================================================================
import {cleanCinemaText, CinemaCameraShot, CinemaVoiceType} from './CinemaCameraDirector';
import type {SoundtrackId} from '../../SoundtrackCatalog';

export type TheaterCategoryId =
  | 'prologue'
  | 'seasons'
  | 'cup_finale'
  | 'endings';

export type TheaterSceneEffect =
  | 'snow_alley'
  | 'backyard_curve'
  | 'market_lights'
  | 'blizzard_storm'
  | 'midnight_fireworks'
  | 'trophy_confetti'
  | 'toymaker_parade'
  | 'aurora_voyage'
  | 'golden_dragon_citadel';

export type TheaterActorAction =
  | 'juggle'
  | 'wave'
  | 'celebrate'
  | 'trophy_lift'
  | 'curve_kick'
  | 'high_five';

export interface TheaterCinemaBeat {
  speakerLabel: string;
  speakerAccent: string;
  voiceType: CinemaVoiceType;
  subtitle: string; // 8-16 words in natural B2 English, zero special chars
  camera: CinemaCameraShot;
  strikerAction: TheaterActorAction;
  wingmanAction: TheaterActorAction;
  showKeeper: boolean;
  showCoach: boolean;
  showDragon?: boolean;
  triggerChime?: boolean;
  triggerFireworks?: boolean;
  durationSec?: number;
}

export interface MovieTheaterReelSpec {
  id: string;
  category: TheaterCategoryId;
  isGrandEnding: boolean;
  catalogNumber: number; // 1..26 for Story Reels, 1..4 for Grand Endings
  title: string;
  subtitleTag: string;
  synopsis: string;
  unlockRequirement: string;
  stadiumId: string;
  goalieSkinId: string;
  trackId: SoundtrackId;
  sceneEffect: TheaterSceneEffect;
  beats: readonly TheaterCinemaBeat[];
}

export const THEATER_CATEGORIES: ReadonlyArray<{
  id: TheaterCategoryId;
  label: string;
}> = [
  {id: 'prologue', label: cleanCinemaText('PROLOGUE')},
  {id: 'seasons', label: cleanCinemaText('SEASONS')},
  {id: 'cup_finale', label: cleanCinemaText('CUP FINALE')},
  {id: 'endings', label: cleanCinemaText('ENDINGS')},
] as const;

export const TOTAL_STORY_REELS = 26;
export const TOTAL_GRAND_ENDINGS = 4;

// ============================================================================
// 5 ROAD TO 2027 PROLOGUE REELS (`P01`..`P05`)
// ============================================================================

const PROLOGUE_REELS: readonly MovieTheaterReelSpec[] = [
  {
    id: 'P01',
    category: 'prologue',
    isGrandEnding: false,
    catalogNumber: 1,
    title: cleanCinemaText('DEC 24 SNOW ALLEY AWAKENING'),
    subtitleTag: cleanCinemaText('PROLOGUE REEL 01'),
    synopsis: cleanCinemaText(
      'Your winter journey starts in a snowy alley with your first curved snowball kick.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR PROLOGUE CHAPTER 1'),
    stadiumId: 'alpine_morning',
    goalieSkinId: 'alpine_keeper',
    trackId: 'alpine_warmup',
    sceneEffect: 'snow_alley',
    beats: [
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#ef4444',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'Fresh snow covers our little alley today and the morning air feels alive.',
        ),
        camera: {panX: -18, panY: 8, zoom: 1.14, vignetteStrength: 0.48, focalX: 215, focalY: 460, letterbox: true},
        strikerAction: 'juggle',
        wingmanAction: 'wave',
        showKeeper: false,
        showCoach: true,
      },
      {
        speakerLabel: cleanCinemaText('COACH FROST'),
        speakerAccent: '#38bdf8',
        voiceType: 'coach',
        subtitle: cleanCinemaText(
          'Draw a smooth curve around the posts and trust your boot on every shot.',
        ),
        camera: {panX: 14, panY: 4, zoom: 1.2, vignetteStrength: 0.56, focalX: 330, focalY: 430, letterbox: true},
        strikerAction: 'curve_kick',
        wingmanAction: 'celebrate',
        showKeeper: true,
        showCoach: true,
      },
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'One clean spiral into the top corner sparks a dream that shakes the valley.',
        ),
        camera: {panX: 0, panY: -12, zoom: 1.08, vignetteStrength: 0.42, focalX: 270, focalY: 360, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'high_five',
        showKeeper: true,
        showCoach: false,
        triggerChime: true,
      },
    ],
  },
  {
    id: 'P02',
    category: 'prologue',
    isGrandEnding: false,
    catalogNumber: 2,
    title: cleanCinemaText('DEC 26 BACKYARD CURVE PRACTICE'),
    subtitleTag: cleanCinemaText('PROLOGUE REEL 02'),
    synopsis: cleanCinemaText(
      'Boxing Day gusts sweep across the square as you bend shots around sliding snowmen.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR PROLOGUE CHAPTER 2'),
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'santa_claus_keeper',
    trackId: 'snowfield_kickoff',
    sceneEffect: 'market_lights',
    beats: [
      {
        speakerLabel: cleanCinemaText('COACH FROST'),
        speakerAccent: '#38bdf8',
        voiceType: 'coach',
        subtitle: cleanCinemaText(
          'Watch the winter gusts above the lanterns before you whip your next snowball.',
        ),
        camera: {panX: -14, panY: -8, zoom: 1.15, vignetteStrength: 0.5, focalX: 225, focalY: 400, letterbox: true},
        strikerAction: 'juggle',
        wingmanAction: 'wave',
        showKeeper: true,
        showCoach: true,
      },
      {
        speakerLabel: cleanCinemaText('MARKET KEEPER'),
        speakerAccent: '#ef4444',
        voiceType: 'rival',
        subtitle: cleanCinemaText(
          'Straight shots never get past my sliding snowman wall in this freezing breeze!',
        ),
        camera: {panX: 18, panY: -16, zoom: 1.24, vignetteStrength: 0.62, focalX: 270, focalY: 340, letterbox: true},
        strikerAction: 'curve_kick',
        wingmanAction: 'wave',
        showKeeper: true,
        showCoach: false,
      },
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#fbbf24',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'I aim into the wind and watch the banana curve drop right inside the post!',
        ),
        camera: {panX: 0, panY: 6, zoom: 1.12, vignetteStrength: 0.45, focalX: 270, focalY: 430, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'celebrate',
        showKeeper: true,
        showCoach: false,
        triggerChime: true,
      },
    ],
  },
  {
    id: 'P03',
    category: 'prologue',
    isGrandEnding: false,
    catalogNumber: 3,
    title: cleanCinemaText('DEC 28 NEIGHBORHOOD MATCH'),
    subtitleTag: cleanCinemaText('PROLOGUE REEL 03'),
    synopsis: cleanCinemaText(
      'You and your wingman debut your signature pass and volley in Gingerbread Village.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR PROLOGUE CHAPTER 3'),
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    trackId: 'gingerbread_beat',
    sceneEffect: 'toymaker_parade',
    beats: [
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#ef4444',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'The whole neighborhood crowded the candy railings to watch our first team play!',
        ),
        camera: {panX: -16, panY: 10, zoom: 1.16, vignetteStrength: 0.48, focalX: 220, focalY: 455, letterbox: true},
        strikerAction: 'wave',
        wingmanAction: 'wave',
        showKeeper: true,
        showCoach: false,
      },
      {
        speakerLabel: cleanCinemaText('GINGERBREAD KEEPER'),
        speakerAccent: '#f59e0b',
        voiceType: 'rival',
        subtitle: cleanCinemaText(
          'Only a quick teammate pass can pull my gloves off the center line tonight!',
        ),
        camera: {panX: 16, panY: -14, zoom: 1.25, vignetteStrength: 0.62, focalX: 270, focalY: 345, letterbox: true},
        strikerAction: 'curve_kick',
        wingmanAction: 'curve_kick',
        showKeeper: true,
        showCoach: false,
      },
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'A crisp wingman volley ripples the net and sends peppermint cheers across town.',
        ),
        camera: {panX: 0, panY: 0, zoom: 1.1, vignetteStrength: 0.42, focalX: 270, focalY: 420, letterbox: true},
        strikerAction: 'high_five',
        wingmanAction: 'high_five',
        showKeeper: false,
        showCoach: true,
        triggerChime: true,
      },
    ],
  },
  {
    id: 'P04',
    category: 'prologue',
    isGrandEnding: false,
    catalogNumber: 4,
    title: cleanCinemaText('DEC 30 MIDNIGHT SNOWSTORM TRIAL'),
    subtitleTag: cleanCinemaText('PROLOGUE REEL 04'),
    synopsis: cleanCinemaText(
      'Inside the glowing ice cavern you charge full power rockets to shatter corner targets.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR PROLOGUE CHAPTER 4'),
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    trackId: 'glacier_overtime',
    sceneEffect: 'blizzard_storm',
    beats: [
      {
        speakerLabel: cleanCinemaText('FROST YETI KEEPER'),
        speakerAccent: '#38bdf8',
        voiceType: 'rival',
        subtitle: cleanCinemaText(
          'Bring real power into this frozen cavern if you want to shatter my glass targets!',
        ),
        camera: {panX: 14, panY: -16, zoom: 1.24, vignetteStrength: 0.6, focalX: 270, focalY: 340, letterbox: true},
        strikerAction: 'juggle',
        wingmanAction: 'wave',
        showKeeper: true,
        showCoach: false,
      },
      {
        speakerLabel: cleanCinemaText('COACH FROST'),
        speakerAccent: '#38bdf8',
        voiceType: 'coach',
        subtitle: cleanCinemaText(
          'Hold steady at the end of your curve and unleash a golden thunderbolt!',
        ),
        camera: {panX: -18, panY: 12, zoom: 1.18, vignetteStrength: 0.54, focalX: 210, focalY: 470, letterbox: true},
        strikerAction: 'curve_kick',
        wingmanAction: 'celebrate',
        showKeeper: true,
        showCoach: true,
      },
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#fbbf24',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'Glass shards sparkle across the glacier as our ticket to Midnight Gala locks in!',
        ),
        camera: {panX: 0, panY: -6, zoom: 1.12, vignetteStrength: 0.45, focalX: 270, focalY: 390, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerChime: true,
      },
    ],
  },
  {
    id: 'P05',
    category: 'prologue',
    isGrandEnding: false,
    catalogNumber: 5,
    title: cleanCinemaText('DEC 31 COUNTDOWN CALLUP'),
    subtitleTag: cleanCinemaText('PROLOGUE REEL 05'),
    synopsis: cleanCinemaText(
      'As the 2027 clock strikes twelve, the League Scout hands you your Season 1 contract.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR PROLOGUE CHAPTER 5'),
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    trackId: 'midnight_2027',
    sceneEffect: 'midnight_fireworks',
    beats: [
      {
        speakerLabel: cleanCinemaText('2027 CHAMPION'),
        speakerAccent: '#fbbf24',
        voiceType: 'rival',
        subtitle: cleanCinemaText(
          'You beat my golden gloves right before midnight and earned every cheer tonight!',
        ),
        camera: {panX: 14, panY: -14, zoom: 1.24, vignetteStrength: 0.56, focalX: 270, focalY: 350, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'celebrate',
        showKeeper: true,
        showCoach: false,
        triggerFireworks: true,
      },
      {
        speakerLabel: cleanCinemaText('COACH FROST'),
        speakerAccent: '#38bdf8',
        voiceType: 'coach',
        subtitle: cleanCinemaText(
          'The Global Winter Spirit League saw those curves and your Season 1 contract is ready!',
        ),
        camera: {panX: -14, panY: 8, zoom: 1.18, vignetteStrength: 0.5, focalX: 250, focalY: 440, letterbox: true},
        strikerAction: 'high_five',
        wingmanAction: 'high_five',
        showKeeper: false,
        showCoach: true,
        triggerChime: true,
      },
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#ef4444',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'Happy New Year 2027! Grab our scarves because twenty seasons of adventure start now!',
        ),
        camera: {panX: 0, panY: -10, zoom: 1.08, vignetteStrength: 0.4, focalX: 270, focalY: 380, letterbox: true},
        strikerAction: 'trophy_lift',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerFireworks: true,
      },
    ],
  },
];

// ============================================================================
// 20 SEASON FINALE REELS (`S01`..`S20`) — FAITHFUL TO ALL 4 REALMS!
// ============================================================================

interface SeasonReelSeed {
  season: number;
  title: string;
  synopsis: string;
  stadiumId: string;
  goalieSkinId: string;
  trackId: SoundtrackId;
  sceneEffect: TheaterSceneEffect;
  rivalLabel: string;
  line1: string;
  line2: string;
  line3: string;
}

const SEASON_FINALE_SEEDS: readonly SeasonReelSeed[] = [
  {
    season: 1,
    title: 'S01 THE SNOW TOWN SPARK',
    synopsis: 'You shatter both top corners to earn the final coin for Old Man Miller.',
    stadiumId: 'alpine_morning',
    goalieSkinId: 'alpine_keeper',
    trackId: 'alpine_warmup',
    sceneEffect: 'snow_alley',
    rivalLabel: 'ALPINE KEEPER',
    line1: 'Old Man Miller smiled as our final snow match paid for his greenhouse glass.',
    line2: 'You curved both top corners cleanly and proved this neighborhood team belongs here.',
    line3: 'Alpine Snow Town cheered louder than ever as Season 1 ended in golden snow.',
  },
  {
    season: 2,
    title: 'S02 MOUNTAIN PASS QUALIFIER',
    synopsis: 'Acrobatic bicycle volleys win the away bus ticket over the snowy ridge.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'santa_claus_keeper',
    trackId: 'snowfield_kickoff',
    sceneEffect: 'backyard_curve',
    rivalLabel: 'PASS KEEPER',
    line1: 'Sunrise lit the Swiss chalets while our bicycle volleys locked up the bus fare.',
    line2: 'Even the rushing dawn wind could not stop your curve past my snowy gloves!',
    line3: 'With tickets stamped and fans waving on the bridge, our away journey took flight.',
  },
  {
    season: 3,
    title: 'S03 THE BENCHWARMER PROMISE',
    synopsis: 'Your duo dedicates a selfless wingman comeback to inspire young Leo.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'polar_explorer',
    trackId: 'northern_champions',
    sceneEffect: 'market_lights',
    rivalLabel: 'POLAR EXPLORER',
    line1: 'Young Leo watched from the wooden rail as our wingman passes carved the defense.',
    line2: 'You refused to play selfishly and beat my rushing sweep with pure team rhythm!',
    line3: 'When Leo stepped onto the sunset snow smiling, our promise became Season 3 gold.',
  },
  {
    season: 4,
    title: 'S04 DEPOT BLIZZARD CUP',
    synopsis: 'Stranded train travelers cheer your crosswind goals through a howling mountain storm.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
    trackId: 'glacier_overtime',
    sceneEffect: 'blizzard_storm',
    rivalLabel: 'DEPOT KEEPER',
    line1: 'Heavy mountain snow stopped every train, so we turned the depot into our arena.',
    line2: 'Curving low through howling gusts and giant snowballs took nerve few strikers own!',
    line3: 'Warm lantern cheers melted the storm as travelers sang our team anthem all night.',
  },
  {
    season: 5,
    title: 'S05 THE TAPED UP PROMOTION',
    synopsis: 'With split boots held by tape, you curl finesse shots to win promotion.',
    stadiumId: 'alpine_morning',
    goalieSkinId: 'polar_explorer',
    trackId: 'northern_champions',
    sceneEffect: 'trophy_confetti',
    rivalLabel: 'PROMOTION BOSS',
    line1: 'Our worn boots were wrapped in tape, yet every soft curve found the corner.',
    line2: 'Pure touch beat brute force today and earned you the Toymaker Royal Kit!',
    line3: 'Realm One stood on its feet as Snow Town sent its heroes up to Kingdom League.',
  },
  {
    season: 6,
    title: 'S06 SAVING THE FAMILY BAKERY',
    synopsis: 'Toy Drive charity goals shower the stands with gifts and save Grandma Clara.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    trackId: 'sleigh_samba',
    sceneEffect: 'toymaker_parade',
    rivalLabel: 'BAKERY KEEPER',
    line1: 'Every gingerbread star we shattered lifted Grandma Clara and her warm winter bakery.',
    line2: 'Wrapped presents rained into the bleachers while your curves sailed past my wall!',
    line3: 'Sweet cinnamon filled the fairground as Toymaker Town celebrated a bakery saved.',
  },
  {
    season: 7,
    title: 'S07 UNMASKING THE SABOTEUR',
    synopsis: 'Blazing fireball shots smash rigged drones and expose the rival workshop chief.',
    stadiumId: 'toymaker_clockwork_factory',
    goalieSkinId: 'nutcracker_guard',
    trackId: 'gingerbread_beat',
    sceneEffect: 'toymaker_parade',
    rivalLabel: 'CLOCKWORK BOSS',
    line1: 'Rigged candy walls and hovering drones tried to steal our fair shot at glory.',
    line2: 'Your blazing fireball tore straight through my clockwork traps without losing speed!',
    line3: 'The workshop guild cheered as fair play returned to every cobblestone square.',
  },
  {
    season: 8,
    title: 'S08 THE GIFT OF TRUST',
    synopsis: 'Selfless wingman assists repair a friendship that means more than any trophy.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    trackId: 'starlight_whistle',
    sceneEffect: 'market_lights',
    rivalLabel: 'TOYMAKER GUARD',
    line1: 'Fame made me forget a gift, so I gave every single goal back to my partner.',
    line2: 'Pass after pass left me diving at shadows while your duo moved as one mind!',
    line3: 'A heartfelt handshake beneath the carousel lights proved true friendship always wins.',
  },
  {
    season: 9,
    title: 'S09 PARTNERS AGAIN FINALE',
    synopsis: 'After a heated locker room argument, you reunite across every launch lane.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'nutcracker_guard',
    trackId: 'victory_dance',
    sceneEffect: 'trophy_confetti',
    rivalLabel: 'KINGDOM KEEPER',
    line1: 'We argued over the spotlight until we remembered why we started playing together.',
    line2: 'Left wing, center, and right wing all fell to your unstoppable streak tonight!',
    line3: 'Both teammates lifted the banner together with zero doubt left in the clubhouse.',
  },
  {
    season: 10,
    title: 'S10 TOYMAKER GRAND PARADE',
    synopsis: 'Surviving sudden death pressure, you conquer the Nutcracker Guard Boss.',
    stadiumId: 'toymaker_clockwork_factory',
    goalieSkinId: 'nutcracker_guard',
    trackId: 'sleigh_samba',
    sceneEffect: 'toymaker_parade',
    rivalLabel: 'NUTCRACKER BOSS',
    line1: 'One star left in sudden death, and the whole Toymaker Kingdom held its breath.',
    line2: 'You bent a fearless S curve around my marching wall and claimed the crown!',
    line3: 'Confetti rained over brass lamps as the Aurora Spirit Crown shone upon your head.',
  },
  {
    season: 11,
    title: 'S11 THE LAST FERRY HOME',
    synopsis: 'Racing the harbor horn, power rockets beat the final winter ferry timer.',
    stadiumId: 'snowman_village_square',
    goalieSkinId: 'royal_aurora_mage',
    trackId: 'glacier_overtime',
    sceneEffect: 'aurora_voyage',
    rivalLabel: 'FJORD MAGE',
    line1: 'The harbor horn echoed through icy fog with only seconds left on the clock.',
    line2: 'Your thunderous strikes flew straight through the golden ring before the ferry left!',
    line3: 'Lanterns glowed along the snowy pier as our squad boarded right on time.',
  },
  {
    season: 12,
    title: 'S12 REFEREE MILLER SALUTE',
    synopsis: 'Old Man Miller returns as Aurora Referee and salutes your spotless curve goals.',
    stadiumId: 'frozen_harbor_lighthouse',
    goalieSkinId: 'royal_aurora_mage',
    trackId: 'alpine_warmup',
    sceneEffect: 'backyard_curve',
    rivalLabel: 'COACH MILLER',
    line1: 'Old Man Miller kept his whistle ready for any shot that touched the woodwork.',
    line2: 'Not a single post clanged today and your clean precision earned my rare salute!',
    line3: 'From broken greenhouse glass to Arctic glory, Miller nodded with quiet pride.',
  },
  {
    season: 13,
    title: 'S13 THE LOST PLAYBOOK',
    synopsis: 'With your notebook gone and no aim preview, pure instinct wins from the wings.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    trackId: 'northern_champions',
    sceneEffect: 'blizzard_storm',
    rivalLabel: 'GLACIER WARDEN',
    line1: 'The mountain wind stole our playbook, leaving only memory and feel on the ice.',
    line2: 'Without a single aim guide you whipped impossible wing curlers past my fingertips!',
    line3: 'We realized the real playbook lived inside our hearts and feet all along.',
  },
  {
    season: 14,
    title: 'S14 MIDNIGHT NORTHERN LIGHTS',
    synopsis: 'In Floodlight Blackout and swirling gusts, neon snowballs paint the aurora sky.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'cyber_snow_robot',
    trackId: 'glacier_overtime',
    sceneEffect: 'aurora_voyage',
    rivalLabel: 'CYBER SNOW ROBOT',
    line1: 'Magnetic aurora storms killed the stadium lights while swirling crosswinds howled.',
    line2: 'My laser scanner failed as your glowing curves danced straight under the ribbons!',
    line3: 'Emerald and violet light reflected off the fjord as our squad claimed the night.',
  },
  {
    season: 15,
    title: 'S15 CRYSTAL FJORD RESCUE',
    synopsis: 'Holding the lead solo until your wingman breaks free seals the Arctic Finale.',
    stadiumId: 'starlight_observatory_peak',
    goalieSkinId: 'polar_explorer',
    trackId: 'starlight_whistle',
    sceneEffect: 'aurora_voyage',
    rivalLabel: 'POLAR BOSS',
    line1: 'Snowdrifts trapped my partner early, so every solo miracle goal kept us alive.',
    line2: 'When your wingman sprinted back into the box, your reunited volley was unstoppable!',
    line3: 'At the summit observatory, the Timekeeper Chrono Ball unlocked for Realm Four.',
  },
  {
    season: 16,
    title: 'S16 THE BROKEN NEW YEAR CLOCK',
    synopsis: 'Each top corner shatter restarts frozen Citadel gears ticking toward midnight.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    trackId: 'eternal_legends',
    sceneEffect: 'midnight_fireworks',
    rivalLabel: 'CHRONO KEEPER',
    line1: 'The giant Citadel clock stood frozen at eleven fifty eight under golden beams.',
    line2: 'Every corner target you shattered shook the bronze gears back into smooth motion!',
    line3: 'Twelve glowing chimes rang across the packed grandstands as time flowed again.',
  },
  {
    season: 17,
    title: 'S17 FACING YOUR GREEDY TWIN',
    synopsis: 'Selfless wingman combos outscore an alternate rival who chased solo fame.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'golden_champion_2027',
    trackId: 'glacier_overtime',
    sceneEffect: 'trophy_confetti',
    rivalLabel: 'GREEDY TWIN',
    line1: 'My twin chased solo trophies alone, while I trusted every pass to my wingman.',
    line2: 'Your teamwork outscored my lone rockets and showed me what I threw away!',
    line3: 'Under cyan rooftop lights, even my rival left ready to pass the ball again.',
  },
  {
    season: 18,
    title: 'S18 THE WORLD WHERE YOU QUIT',
    synopsis: 'Down zero to two, pure curve comebacks prove why you never gave up.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    trackId: 'starlight_whistle',
    sceneEffect: 'trophy_confetti',
    rivalLabel: 'TIMELINE WARDEN',
    line1: 'This test showed an empty pitch if we had quit back in Season 1.',
    line2: 'Down zero to two with zero margin, three fearless curves rewrote the entire timeline!',
    line3: 'We smiled at the scoreboard because quitting was never part of our story.',
  },
  {
    season: 19,
    title: 'S19 THE BLACKOUT FINAL',
    synopsis: 'With high tech gear disabled, pure curve feel conquers the darkened Citadel.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    trackId: 'eternal_legends',
    sceneEffect: 'midnight_fireworks',
    rivalLabel: 'CITADEL GUARD',
    line1: 'A Citadel surge killed every screen, taking us right back to taped boots.',
    line2: 'In total blackout with no aim line, your instincts bent magic into the roof!',
    line3: 'One final summit waited ahead as the gates of Eternal 2027 Citadel opened.',
  },
  {
    season: 20,
    title: 'S20 THE 2027 KEEPER OF TIME',
    synopsis: 'Conquer the Eternal 2027 Citadel and soar alongside the Golden Dragon.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    trackId: 'eternal_legends',
    sceneEffect: 'golden_dragon_citadel',
    rivalLabel: '2027 TIMEKEEPER',
    line1: 'Twenty seasons of grit, friendship, and curved snowballs led straight to this hilltop!',
    line2: 'You mastered every realm and claimed the Eternal Citadel and Golden Dragon forever!',
    line3: 'Midnight fireworks bloomed over the valley as new 2027 legends took their crown.',
  },
];

const SEASON_FINALE_REELS: readonly MovieTheaterReelSpec[] =
  SEASON_FINALE_SEEDS.map((s): MovieTheaterReelSpec => {
    const pad = String(s.season).padStart(2, '0');
    return {
      id: `S${pad}`,
      category: 'seasons',
      isGrandEnding: false,
      catalogNumber: 5 + s.season, // 6..25
      title: cleanCinemaText(s.title),
      subtitleTag: cleanCinemaText(`SEASON ${pad} FINALE`),
      synopsis: cleanCinemaText(s.synopsis),
      unlockRequirement: cleanCinemaText(`CLEAR SEASON ${pad} FINALE`),
      stadiumId: s.stadiumId,
      goalieSkinId: s.goalieSkinId,
      trackId: s.trackId,
      sceneEffect: s.sceneEffect,
      beats: [
        {
          speakerLabel: cleanCinemaText('HERO STRIKER'),
          speakerAccent: '#ef4444',
          voiceType: 'hero',
          subtitle: cleanCinemaText(s.line1),
          camera: {panX: -16, panY: 8, zoom: 1.15, vignetteStrength: 0.48, focalX: 220, focalY: 455, letterbox: true},
          strikerAction: 'curve_kick',
          wingmanAction: 'wave',
          showKeeper: true,
          showCoach: false,
          showDragon: s.season === 20,
        },
        {
          speakerLabel: cleanCinemaText(s.rivalLabel),
          speakerAccent: '#fbbf24',
          voiceType: s.season === 12 ? 'coach' : 'rival',
          subtitle: cleanCinemaText(s.line2),
          camera: {panX: 16, panY: -14, zoom: 1.24, vignetteStrength: 0.58, focalX: 270, focalY: 350, letterbox: true},
          strikerAction: 'celebrate',
          wingmanAction: 'celebrate',
          showKeeper: true,
          showCoach: s.season === 12,
          showDragon: s.season === 20,
          triggerFireworks: s.season === 5 || s.season === 10 || s.season === 15 || s.season === 20,
        },
        {
          speakerLabel: cleanCinemaText('NARRATOR'),
          speakerAccent: '#38bdf8',
          voiceType: 'narrator',
          subtitle: cleanCinemaText(s.line3),
          camera: {panX: 0, panY: -8, zoom: 1.08, vignetteStrength: 0.42, focalX: 270, focalY: 400, letterbox: true},
          strikerAction: s.season % 5 === 0 ? 'trophy_lift' : 'high_five',
          wingmanAction: 'celebrate',
          showKeeper: false,
          showCoach: true,
          showDragon: s.season === 20,
          triggerChime: true,
          triggerFireworks: s.season >= 16 || s.season % 5 === 0,
        },
      ],
    };
  });

// ============================================================================
// 1 HOLIDAY CUP FINALE REEL (`CUP_2027` — Reel 26 of 26)
// ============================================================================

const HOLIDAY_CUP_REEL: MovieTheaterReelSpec = {
  id: 'CUP_2027',
  category: 'cup_finale',
  isGrandEnding: false,
  catalogNumber: 26,
  title: cleanCinemaText('HOLIDAY CUP FINALE'),
  subtitleTag: cleanCinemaText('2027 CHAMPIONSHIP REEL'),
  synopsis: cleanCinemaText(
    'Relive your golden 2027 Holiday Cup trophy lift beneath stadium floodlights and fireworks.',
  ),
  unlockRequirement: cleanCinemaText('WIN 2027 HOLIDAY CUP'),
  stadiumId: 'grand_championship_gala',
  goalieSkinId: 'golden_champion_2027',
  trackId: 'midnight_2027',
  sceneEffect: 'trophy_confetti',
  beats: [
    {
      speakerLabel: cleanCinemaText('NARRATOR'),
      speakerAccent: '#fbbf24',
      voiceType: 'narrator',
      subtitle: cleanCinemaText(
        'Five knockout stages and five rival boss keepers stood before the golden chalice.',
      ),
      camera: {panX: -14, panY: -8, zoom: 1.14, vignetteStrength: 0.46, focalX: 240, focalY: 390, letterbox: true},
      strikerAction: 'curve_kick',
      wingmanAction: 'wave',
      showKeeper: true,
      showCoach: false,
      triggerFireworks: true,
    },
    {
      speakerLabel: cleanCinemaText('2027 CHAMPION'),
      speakerAccent: '#f59e0b',
      voiceType: 'rival',
      subtitle: cleanCinemaText(
        'That final rocket into the top corner crowned a new Holiday Cup Champion!',
      ),
      camera: {panX: 16, panY: -12, zoom: 1.26, vignetteStrength: 0.6, focalX: 270, focalY: 355, letterbox: true},
      strikerAction: 'celebrate',
      wingmanAction: 'celebrate',
      showKeeper: true,
      showCoach: true,
      triggerChime: true,
    },
    {
      speakerLabel: cleanCinemaText('HERO STRIKER'),
      speakerAccent: '#10b981',
      voiceType: 'hero',
      subtitle: cleanCinemaText(
        'We lift the 2027 Holiday Cup high while golden confetti blankets the whole stadium!',
      ),
      camera: {panX: 0, panY: -10, zoom: 1.12, vignetteStrength: 0.42, focalX: 270, focalY: 410, letterbox: true},
      strikerAction: 'trophy_lift',
      wingmanAction: 'celebrate',
      showKeeper: false,
      showCoach: true,
      triggerFireworks: true,
    },
  ],
};

// ============================================================================
// 4 GRAND ENDING CUTSCENES (SPECIAL GOLDEN MARQUEE SECTION)
// ============================================================================

export const GRAND_ENDING_REELS: readonly MovieTheaterReelSpec[] = [
  {
    id: 'GRAND_01',
    category: 'endings',
    isGrandEnding: true,
    catalogNumber: 1,
    title: cleanCinemaText('NEIGHBORHOOD HERO'),
    subtitleTag: cleanCinemaText('GRAND ENDING 01 OF 04'),
    synopsis: cleanCinemaText(
      'Alpine Snow Town throws a golden streetlight parade to celebrate its hometown heroes.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR SEASON 05 FINALE'),
    stadiumId: 'alpine_morning',
    goalieSkinId: 'alpine_keeper',
    trackId: 'northern_champions',
    sceneEffect: 'market_lights',
    beats: [
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Warm golden streetlights glowed across Alpine Snow Town as neighbors lined every snowbank.',
        ),
        camera: {panX: -20, panY: -6, zoom: 1.12, vignetteStrength: 0.44, focalX: 240, focalY: 400, letterbox: true},
        strikerAction: 'wave',
        wingmanAction: 'wave',
        showKeeper: false,
        showCoach: true,
        triggerChime: true,
      },
      {
        speakerLabel: cleanCinemaText('COACH FROST'),
        speakerAccent: '#38bdf8',
        voiceType: 'coach',
        subtitle: cleanCinemaText(
          'From cracked greenhouse glass to taped boots, you carried this entire valley upward!',
        ),
        camera: {panX: 16, panY: 6, zoom: 1.22, vignetteStrength: 0.56, focalX: 320, focalY: 440, letterbox: true},
        strikerAction: 'high_five',
        wingmanAction: 'high_five',
        showKeeper: false,
        showCoach: true,
      },
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#ef4444',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'Every cheer belongs to Snow Town, Old Man Miller, young Leo, and our loyal fans!',
        ),
        camera: {panX: -8, panY: 10, zoom: 1.26, vignetteStrength: 0.58, focalX: 250, focalY: 455, letterbox: true},
        strikerAction: 'trophy_lift',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerFireworks: true,
      },
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Grand Ending Unlocked: Neighborhood Hero forever remembered under the alpine stars.',
        ),
        camera: {panX: 0, panY: -12, zoom: 1.06, vignetteStrength: 0.38, focalX: 270, focalY: 380, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerFireworks: true,
      },
    ],
  },
  {
    id: 'GRAND_02',
    category: 'endings',
    isGrandEnding: true,
    catalogNumber: 2,
    title: cleanCinemaText('TOYMAKER CHAMPION'),
    subtitleTag: cleanCinemaText('GRAND ENDING 02 OF 04'),
    synopsis: cleanCinemaText(
      'Clockwork Plaza erupts into a Royal Toymaker parade and a shimmering confetti storm.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR SEASON 10 FINALE'),
    stadiumId: 'toymaker_clockwork_factory',
    goalieSkinId: 'nutcracker_guard',
    trackId: 'sleigh_samba',
    sceneEffect: 'toymaker_parade',
    beats: [
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Brass streetlamps sparkled in Clockwork Plaza as the Royal Toymaker parade began.',
        ),
        camera: {panX: -18, panY: -8, zoom: 1.14, vignetteStrength: 0.45, focalX: 240, focalY: 390, letterbox: true},
        strikerAction: 'wave',
        wingmanAction: 'celebrate',
        showKeeper: true,
        showCoach: false,
        triggerFireworks: true,
      },
      {
        speakerLabel: cleanCinemaText('NUTCRACKER GUARD'),
        speakerAccent: '#ef4444',
        voiceType: 'rival',
        subtitle: cleanCinemaText(
          'My wooden soldiers salute the duo who saved the bakery and conquered our square!',
        ),
        camera: {panX: 18, panY: -12, zoom: 1.25, vignetteStrength: 0.58, focalX: 275, focalY: 350, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'high_five',
        showKeeper: true,
        showCoach: false,
      },
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#10b981',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'Together we survived sudden death and turned every rival trap into pure holiday joy!',
        ),
        camera: {panX: 0, panY: 8, zoom: 1.22, vignetteStrength: 0.52, focalX: 270, focalY: 450, letterbox: true},
        strikerAction: 'trophy_lift',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerChime: true,
      },
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Grand Ending Unlocked: Toymaker Champion crowned amid dancing ribbons and golden bells.',
        ),
        camera: {panX: 0, panY: -10, zoom: 1.06, vignetteStrength: 0.38, focalX: 270, focalY: 380, letterbox: true},
        strikerAction: 'trophy_lift',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerFireworks: true,
      },
    ],
  },
  {
    id: 'GRAND_03',
    category: 'endings',
    isGrandEnding: true,
    catalogNumber: 3,
    title: cleanCinemaText('AURORA LEGEND'),
    subtitleTag: cleanCinemaText('GRAND ENDING 03 OF 04'),
    synopsis: cleanCinemaText(
      'Northern Lights shimmer over fjord boats as your reunited duo celebrates an Arctic triumph.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR SEASON 15 FINALE'),
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    trackId: 'starlight_whistle',
    sceneEffect: 'aurora_voyage',
    beats: [
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#2dd4bf',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Emerald and violet aurora ribbons sang across the glassy fjord boats tonight.',
        ),
        camera: {panX: -18, panY: -12, zoom: 1.12, vignetteStrength: 0.44, focalX: 250, focalY: 370, letterbox: true},
        strikerAction: 'wave',
        wingmanAction: 'wave',
        showKeeper: false,
        showCoach: true,
        triggerChime: true,
      },
      {
        speakerLabel: cleanCinemaText('COACH FROST'),
        speakerAccent: '#38bdf8',
        voiceType: 'coach',
        subtitle: cleanCinemaText(
          'You beat the ferry clock, won Miller over, and rescued your partner in the snow.',
        ),
        camera: {panX: 16, panY: 6, zoom: 1.22, vignetteStrength: 0.54, focalX: 315, focalY: 435, letterbox: true},
        strikerAction: 'high_five',
        wingmanAction: 'high_five',
        showKeeper: false,
        showCoach: true,
      },
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#fbbf24',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'Even in blackout storms with no aim line, our northern lights spirit never faded!',
        ),
        camera: {panX: -8, panY: 8, zoom: 1.26, vignetteStrength: 0.56, focalX: 250, focalY: 445, letterbox: true},
        strikerAction: 'trophy_lift',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerFireworks: true,
      },
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Grand Ending Unlocked: Aurora Legend shining forever across Crystal Fjord skies.',
        ),
        camera: {panX: 0, panY: -10, zoom: 1.06, vignetteStrength: 0.38, focalX: 270, focalY: 380, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        triggerFireworks: true,
      },
    ],
  },
  {
    id: 'GRAND_04',
    category: 'endings',
    isGrandEnding: true,
    catalogNumber: 4,
    title: cleanCinemaText('2027 ETERNAL TIMEKEEPER'),
    subtitleTag: cleanCinemaText('GRAND ENDING 04 OF 04'),
    synopsis: cleanCinemaText(
      'Midnight chimes ring over Eternal 2027 Citadel as the Golden Dragon soars above fireworks.',
    ),
    unlockRequirement: cleanCinemaText('CLEAR SEASON 20 FINALE'),
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    trackId: 'eternal_legends',
    sceneEffect: 'golden_dragon_citadel',
    beats: [
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Twelve golden chimes rolled across the Eternal 2027 Citadel above a sea of clouds.',
        ),
        camera: {panX: -14, panY: -14, zoom: 1.14, vignetteStrength: 0.44, focalX: 270, focalY: 350, letterbox: true},
        strikerAction: 'wave',
        wingmanAction: 'wave',
        showKeeper: true,
        showCoach: true,
        showDragon: true,
        triggerChime: true,
        triggerFireworks: true,
      },
      {
        speakerLabel: cleanCinemaText('2027 TIMEKEEPER'),
        speakerAccent: '#f59e0b',
        voiceType: 'rival',
        subtitle: cleanCinemaText(
          'Across four hundred episodes your curves united every realm and woke the Golden Dragon!',
        ),
        camera: {panX: 16, panY: -10, zoom: 1.26, vignetteStrength: 0.58, focalX: 270, focalY: 365, letterbox: true},
        strikerAction: 'celebrate',
        wingmanAction: 'celebrate',
        showKeeper: true,
        showCoach: false,
        showDragon: true,
        triggerFireworks: true,
      },
      {
        speakerLabel: cleanCinemaText('HERO STRIKER'),
        speakerAccent: '#10b981',
        voiceType: 'hero',
        subtitle: cleanCinemaText(
          'Thank you for playing every kick with us! Happy New Year 2027 to every champion!',
        ),
        camera: {panX: 0, panY: 8, zoom: 1.24, vignetteStrength: 0.5, focalX: 270, focalY: 445, letterbox: true},
        strikerAction: 'trophy_lift',
        wingmanAction: 'high_five',
        showKeeper: false,
        showCoach: true,
        showDragon: true,
        triggerFireworks: true,
      },
      {
        speakerLabel: cleanCinemaText('NARRATOR'),
        speakerAccent: '#fbbf24',
        voiceType: 'narrator',
        subtitle: cleanCinemaText(
          'Grand Ending Unlocked: 2027 Eternal Timekeeper! Your golden legend lives forever.',
        ),
        camera: {panX: 0, panY: -12, zoom: 1.04, vignetteStrength: 0.36, focalX: 270, focalY: 380, letterbox: true},
        strikerAction: 'trophy_lift',
        wingmanAction: 'celebrate',
        showKeeper: false,
        showCoach: true,
        showDragon: true,
        triggerChime: true,
        triggerFireworks: true,
      },
    ],
  },
];

export const STORY_THEATER_REELS: readonly MovieTheaterReelSpec[] = [
  ...PROLOGUE_REELS,
  ...SEASON_FINALE_REELS,
  HOLIDAY_CUP_REEL,
];

export const ALL_THEATER_REELS: readonly MovieTheaterReelSpec[] = [
  ...STORY_THEATER_REELS,
  ...GRAND_ENDING_REELS,
];

const REEL_BY_ID = new Map<string, MovieTheaterReelSpec>(
  ALL_THEATER_REELS.map((r) => [r.id, r]),
);

export function isValidTheaterReelId(id: unknown): id is string {
  return typeof id === 'string' && REEL_BY_ID.has(id);
}

export function getTheaterReelById(id: string): MovieTheaterReelSpec | undefined {
  return REEL_BY_ID.get(id);
}

export function getTheaterReelsByCategory(
  category: TheaterCategoryId,
): readonly MovieTheaterReelSpec[] {
  if (category === 'prologue') return PROLOGUE_REELS;
  if (category === 'seasons') return SEASON_FINALE_REELS;
  if (category === 'cup_finale') return [HOLIDAY_CUP_REEL];
  return GRAND_ENDING_REELS;
}

export function getGrandEndingIdForSeason(season: number): string | null {
  if (season === 5) return 'GRAND_01';
  if (season === 10) return 'GRAND_02';
  if (season === 15) return 'GRAND_03';
  if (season === 20) return 'GRAND_04';
  return null;
}

/**
 * Computes every progression-earned Movie Theater reel ID from existing
 * SaveVault progress so returning players retroactively unlock every reel
 * and Grand Ending they have already cleared, while unplayed reels stay
 * strictly locked!
 */
export function computeRetroactiveEarnedReelIds(params: {
  storyChapterUnlocked: number;
  storyCompleted: boolean;
  careerStars: Readonly<Record<string, number>>;
  claimedCareerBonuses: ReadonlySet<string>;
  currentCareerEpisode: number;
  holidayCupWon: boolean;
  cupTrophies: number;
}): string[] {
  const earned = new Set<string>();

  // 1. Prologue Reels P01..P05
  const clearedPrologueCount = params.storyCompleted
    ? 5
    : Math.max(0, Math.min(4, Math.floor(params.storyChapterUnlocked) - 1));
  for (let ch = 1; ch <= clearedPrologueCount; ch++) {
    earned.add(`P0${ch}`);
  }

  // 2. Career Season Finale Reels S01..S20 + Grand Endings at Seasons 05, 10, 15 & 20
  for (let season = 1; season <= 20; season++) {
    const pad = String(season).padStart(2, '0');
    const finaleKey = `S${pad}E20`;
    const minNextIndex = season * 20 + 1;
    const cleared =
      (params.careerStars[finaleKey] ?? 0) > 0 ||
      params.claimedCareerBonuses.has(finaleKey) ||
      (minNextIndex <= 400 && params.currentCareerEpisode >= minNextIndex);
    if (cleared) {
      earned.add(`S${pad}`);
      const grandId = getGrandEndingIdForSeason(season);
      if (grandId) {
        earned.add(grandId);
      }
    }
  }

  // 3. 2027 Holiday Cup Finale Reel
  if (params.holidayCupWon || params.cupTrophies > 0) {
    earned.add('CUP_2027');
  }

  return Array.from(earned);
}

export function countUnlockedReelsAndEndings(
  unlockedReels: readonly string[],
): {
  unlockedStoryReels: number;
  unlockedGrandEndings: number;
} {
  const set = new Set(unlockedReels);
  let unlockedStoryReels = 0;
  for (let i = 0; i < STORY_THEATER_REELS.length; i++) {
    if (set.has(STORY_THEATER_REELS[i].id)) unlockedStoryReels += 1;
  }
  let unlockedGrandEndings = 0;
  for (let i = 0; i < GRAND_ENDING_REELS.length; i++) {
    if (set.has(GRAND_ENDING_REELS[i].id)) unlockedGrandEndings += 1;
  }
  return {unlockedStoryReels, unlockedGrandEndings};
}

export type TheaterUnlockLaunchTarget =
  | {mode: 'story'; chapter: number}
  | {mode: 'career'; season: number; episode: number}
  | {mode: 'cup'};

/**
 * Maps any locked Movie Theater reel to its actionable "PLAY ... TO UNLOCK" CTA
 * label and direct playable launch target.
 */
export function getTheaterReelUnlockLaunch(reel: MovieTheaterReelSpec): {
  ctaLabel: string;
  target: TheaterUnlockLaunchTarget;
} {
  if (reel.category === 'prologue') {
    const ch = Math.max(1, Math.min(5, reel.catalogNumber));
    return {
      ctaLabel: cleanCinemaText(`PLAY CHAPTER ${ch} TO UNLOCK`),
      target: {mode: 'story', chapter: ch},
    };
  }
  if (reel.category === 'seasons') {
    const season = Math.max(1, Math.min(20, reel.catalogNumber - 5));
    return {
      ctaLabel: cleanCinemaText(`PLAY SEASON ${season} TO UNLOCK`),
      target: {mode: 'career', season, episode: 1},
    };
  }
  if (reel.category === 'endings') {
    const season = Math.max(1, Math.min(20, reel.catalogNumber * 5));
    return {
      ctaLabel: cleanCinemaText(`PLAY SEASON ${season} TO UNLOCK`),
      target: {mode: 'career', season, episode: 1},
    };
  }
  return {
    ctaLabel: cleanCinemaText('PLAY HOLIDAY CUP'),
    target: {mode: 'cup'},
  };
}
