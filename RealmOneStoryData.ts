// ============================================================================
// SESSION 4B-1: REALM I (ALPINE SNOW TOWN) SERIAL DRAMA & STORY DATA
// Seasons 1 to 5 • 100 Sequential Chronological Episodes (S01E01 to S05E20)
// ============================================================================
// STRICT WRITING RULES (Canonical Story Bible):
// 1. Everyday B2 Clear English (8 to 16 words per banter & resolution line).
// 2. ZERO special characters: NEVER include hyphens (-), em dashes, en dashes,
//    or asterisks (*) in any rendered title, act tag, banter, objective, HUD
//    label, or post match resolution string.
// ============================================================================

import type {
  CareerBossArchetype,
  CareerEpisodeHazardProfile,
  CareerLaneId,
} from './CareerSeasonGenerator';

export type CareerStoryObjectiveType =
  | 'clean_no_woodwork'
  | 'low_ground_wind'
  | 'shatter_both_ornaments'
  | 'shatter_ornaments'
  | 'volley_finishes'
  | 'curve_goals'
  | 's_curve_goals'
  | 'wingman_assists'
  | 'strict_wingman_only'
  | 'zero_miss_streak'
  | 'ring_goals'
  | 'finesse_curve'
  | 'fireball_blasts'
  | 'alternating_lanes'
  | 'sudden_death_comeback'
  | 'comeback_zero_miss'
  | 'power_strikes'
  | 'wing_angles'
  | 'solo_miracle_shots'
  | 'boss_goals';

export type StoryBanterSpeaker =
  | 'STRIKER'
  | 'WINGMAN'
  | 'MILLER'
  | 'GREEDY TWIN'
  | 'TIMEKEEPER';

export interface RealmSeasonArc {
  season: number;
  plotTitle: string;
  synopsis: string;
}

export type RealmOneSeasonArc = RealmSeasonArc;

export interface SagaFinaleRewardsSpec {
  gold: number;
  unlockIds: readonly string[];
  autoEquipMascot?: string;
}

export interface CareerEpisodeStoryMeta {
  seasonPlotTitle: string;
  actTag: string;
  episodeTitle: string;
  speaker: StoryBanterSpeaker;
  banter: string;
  resolution: string;
  objectiveType: CareerStoryObjectiveType;
  objectiveTarget: number;
  objectiveText: string;
  hudBadgePrefix: string;
  stadiumId?: string;
  goalieSkinId?: string;
  bossArchetypeOverride?: CareerBossArchetype;
  ornamentOverride?: string;
  forceWind?: boolean;
  windStrength?: number;
  hazardsOverride?: Partial<CareerEpisodeHazardProfile>;
  preferredLanesOverride?: readonly CareerLaneId[];
  toyDrive2xGold?: boolean;
  startingLivesOverride?: number;
  ferryTimerSec?: number;
  noAimPreview?: boolean;
  blackoutGlow?: boolean;
  swirlingWind?: boolean;
  wingmanStranded?: boolean;
  clockGearMode?: boolean;
  comebackDeficit?: number;
  promotionBonusGold?: number;
  promotionBonusLabel?: string;
  sagaFinaleRewards?: SagaFinaleRewardsSpec;
}

interface RawEpisodeBeat {
  title: string;
  speaker: StoryBanterSpeaker;
  banter: string;
  resolution: string;
  objType: CareerStoryObjectiveType;
  target: number;
  objText: string;
  stadiumId?: string;
  goalieSkinId?: string;
  forceWind?: boolean;
  windStrength?: number;
  hazardsOverride?: Partial<CareerEpisodeHazardProfile>;
  promotionBonusGold?: number;
}

// ============================================================================
// MANDATORY ZERO SPECIAL CHARACTER SANITIZER & VERIFICATION HELPERS
// ============================================================================

const FORBIDDEN_STORY_CHAR_RE = /[-—–*]/g;

/**
 * Guarantees zero hyphens, em dashes, en dashes, or asterisks ever leak onto
 * the canvas or Career UI overlays.
 */
export function sanitizeStoryText(input: string): string {
  if (!input) return '';
  return input
    .replace(FORBIDDEN_STORY_CHAR_RE, ' ')
    .replace(/\u2026/g, ' ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function hasForbiddenStoryChars(input: string): boolean {
  FORBIDDEN_STORY_CHAR_RE.lastIndex = 0;
  return FORBIDDEN_STORY_CHAR_RE.test(input);
}

export function getStoryActTag(episode: number): string {
  if (episode <= 5) return 'ACT I • STARTING OUT';
  if (episode <= 10) return 'ACT II • BUILDING MOMENTUM';
  if (episode <= 15) return 'ACT III • RISING STAKES';
  return 'ACT IV • SEASON CLIMAX';
}

export function getObjectiveHudPrefix(type: CareerStoryObjectiveType): string {
  switch (type) {
    case 'clean_no_woodwork':
      return 'CLEAN GOALS';
    case 'low_ground_wind':
      return 'LOW WIND GOALS';
    case 'shatter_both_ornaments':
    case 'shatter_ornaments':
      return 'ORNAMENTS';
    case 'volley_finishes':
      return 'VOLLEYS';
    case 'curve_goals':
      return 'CURVE GOALS';
    case 's_curve_goals':
      return 'S CURVES';
    case 'wingman_assists':
      return 'HERO ASSISTS';
    case 'strict_wingman_only':
      return 'WINGMAN ASSISTS';
    case 'zero_miss_streak':
      return 'STREAK';
    case 'ring_goals':
      return '2X RINGS';
    case 'finesse_curve':
      return 'FINESSE CURVES';
    case 'fireball_blasts':
      return 'FIREBALL BLASTS';
    case 'alternating_lanes':
      return 'LANES';
    case 'sudden_death_comeback':
    case 'comeback_zero_miss':
      return 'COMEBACK';
    case 'power_strikes':
      return '85%+ POWER';
    case 'wing_angles':
      return 'WING GOALS';
    case 'solo_miracle_shots':
      return 'MIRACLE SHOTS';
    case 'boss_goals':
    default:
      return 'GOALS';
  }
}

// ============================================================================
// 5 REALM I SEASON PLOT ARCS (ALPINE SNOW TOWN)
// ============================================================================

export const REALM_ONE_SEASONS: Readonly<Record<number, RealmOneSeasonArc>> = {
  1: {
    season: 1,
    plotTitle: 'PAYING FOR THE BROKEN WINDOW',
    synopsis:
      'You and your Wingman crack Old Man Miller greenhouse glass and earn fifty gold coins to pay him back.',
  },
  2: {
    season: 2,
    plotTitle: 'THE BORROWED BUS TICKET',
    synopsis:
      'An away tournament invites your duo, so you win local qualifiers to afford bus fare across the mountain pass.',
  },
  3: {
    season: 3,
    plotTitle: "THE BENCHWARMER'S PROMISE",
    synopsis:
      'A younger kid on the sidelines doubts he will ever play, so you prove teamwork beats raw power.',
  },
  4: {
    season: 4,
    plotTitle: 'SNOWED IN AT THE TRAIN STATION',
    synopsis:
      'A blizzard traps players at the mountain depot, turning frozen platform matches into stormy wind survival games.',
  },
  5: {
    season: 5,
    plotTitle: 'THE TAPED UP BOOTS',
    synopsis:
      'Your favorite boots split open before the Mountain Promotion playoffs, forcing clever curves and passes for new gear.',
  },
};

// ============================================================================
// SEASON 01: PAYING FOR THE BROKEN WINDOW (S01E01 to S01E20)
// ============================================================================

const SEASON_01_BEATS: readonly RawEpisodeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'CRACKED GREENHOUSE GLASS',
    speaker: 'WINGMAN',
    banter:
      'Old Man Miller is furious, so keep every shot cleanly away from the posts!',
    resolution:
      'Old Man Miller pockets the first coins and nods with a quiet smile.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'alpine_morning',
    goalieSkinId: 'alpine_keeper',
  },
  {
    title: 'FIRST COINS IN THE JAR',
    speaker: 'STRIKER',
    banter:
      'The neighborhood kids set up a snow match, so let us bend three quick curlers.',
    resolution:
      'Five fresh gold coins clink into the glass jar beside the frozen garden.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals around the snowmen.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'SNOWY PICKET FENCE',
    speaker: 'WINGMAN',
    banter:
      'Mrs. Alvarez is watching her tulips, so keep your strikes clean off the woodwork.',
    resolution:
      'Mrs. Alvarez claps from her porch and tosses two coins into your beanie.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 clean goals with zero post or crossbar hits.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'BAKERY ALLEY CHALLENGE',
    speaker: 'STRIKER',
    banter:
      'The baker offered bonus coins if we thread a shot through the golden ring.',
    resolution:
      'Warm bread smells fill the alley while the baker hands over ten shiny coins.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'FROZEN POND WAGER',
    speaker: 'WINGMAN',
    banter:
      'Stay steady on this icy bank and land three goals in a smooth streak.',
    resolution:
      'The pond crowd cheers loudly as your repair jar reaches fifteen gold coins.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without missing.',
    stadiumId: 'frosty_crisp_dawn',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'PASS PAST THE SHED',
    speaker: 'WINGMAN',
    banter:
      'I will dart near the box, so bounce a pass to me for the finish!',
    resolution:
      'Your quick team play wins over the stubborn street keeper and adds more coins.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'PINE LANE BENDERS',
    speaker: 'STRIKER',
    banter:
      'Two sliding snowmen block the lane, so whip wide bends into the open side.',
    resolution:
      'Kids along Pine Lane chant your name while the repair fund climbs past twenty.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals past the sliding snowmen.',
    stadiumId: 'cozy_sunset_peaks',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  {
    title: 'ROOFTOP VOLLEY DRILL',
    speaker: 'WINGMAN',
    banter:
      'I am crossing high snowballs over the snowbank, so hammer two crisp bicycle volleys!',
    resolution:
      'Even Old Man Miller peeks over the hedge and applauds your midair finish.',
    objType: 'volley_finishes',
    target: 2,
    objText: 'Score 2 Bicycle Volley goals.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'TIMBER YARD TARGETS',
    speaker: 'STRIKER',
    banter:
      'Hit the moving golden ring twice and the timber crew will double our pay.',
    resolution:
      'The woodcutters laugh happily and drop heavy gold coins into your wool cap.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: "GALE OVER MILLER'S GARDEN",
    speaker: 'WINGMAN',
    banter:
      'This fierce valley wind lifts high balls, so drill three low ground shots inside!',
    resolution:
      'Your low skimmers slice through the gale and push the jar halfway to fifty.',
    objType: 'low_ground_wind',
    target: 3,
    objText: 'Score 3 low ground shots in heavy wind.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    forceWind: true,
    windStrength: 20,
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'ICE RINK REPUTATION',
    speaker: 'STRIKER',
    banter:
      'Older rivals from the upper hill think we got lucky, so miss zero shots today.',
    resolution:
      'The hill rivals shake hands respectfully and contribute ten coins to the glass fund.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without missing.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'LANTERN SQUARE ASSIST',
    speaker: 'WINGMAN',
    banter:
      'The streetlamps are glowing bright, so thread two sharp passes straight to my boots.',
    resolution:
      'Shopkeepers in Lantern Square cheer the teamwork and add coins for the greenhouse.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'NO GLASS BROKEN HERE',
    speaker: 'STRIKER',
    banter:
      'This yard sits right beside the hardware shop, so avoid every post and crossbar.',
    resolution:
      'The hardware owner smiles and promises a fair discount on clear greenhouse panes.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'CHALET WIND SQUALL',
    speaker: 'WINGMAN',
    banter:
      'Cold mountain gusts just picked up, so keep three fast shots skimming the snow.',
    resolution:
      'Snow sprays off the turf as the chalet keeper gives up three clean goals.',
    objType: 'low_ground_wind',
    target: 3,
    objText: 'Score 3 low ground shots in heavy wind.',
    stadiumId: 'frosty_crisp_dawn',
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'DOUBLE BEND SHOWCASE',
    speaker: 'STRIKER',
    banter:
      'Let us show the whole street how an S curve fools a diving keeper.',
    resolution:
      'Neighbors gather along the snowy fence as your repair jar nears forty gold coins.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals around the defense.',
    stadiumId: 'cozy_sunset_peaks',
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'VILLAGE SQUARE VOLLEYS',
    speaker: 'WINGMAN',
    banter:
      'A big crowd gathered by the fountain, so bury three aerial volleys for big tips!',
    resolution:
      'Golden coins rain into your hat as the fountain crowd erupts in warm applause.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'GREENHOUSE NEIGHBOR DUEL',
    speaker: 'STRIKER',
    banter:
      'Old Man Miller invited his nephew in goal, so keep every strike sharp and clean.',
    resolution:
      'His nephew tips his woolen cap and admits your footwork earned every coin.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 goals without hitting the crossbar or posts.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'FORTY FIVE COIN MARK',
    speaker: 'WINGMAN',
    banter:
      'We only need five more coins, so combine with me for two clinical finishes!',
    resolution:
      'The twin redirects seal the match and leave one final challenge before payback.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'KEEPING THE PROMISE',
    speaker: 'STRIKER',
    banter:
      'One mistake slows us down, so lock in four straight goals with zero misses.',
    resolution:
      'Four spotless strikes bring the whole neighborhood behind you for the finale.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'FINAL COIN FOR THE GLASS',
    speaker: 'WINGMAN',
    banter:
      'Shatter both top corner ornaments against the Alpine Keeper to pay Miller in full!',
    resolution:
      'Old Man Miller fixes the glass and lets you practice beside his greenhouse anytime.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments against the Alpine Keeper.',
    stadiumId: 'alpine_morning',
    goalieSkinId: 'alpine_keeper',
  },
];

// ============================================================================
// SEASON 02: THE BORROWED BUS TICKET (S02E01 to S02E20)
// ============================================================================

const SEASON_02_BEATS: readonly RawEpisodeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'INVITATION AT DAWN',
    speaker: 'WINGMAN',
    banter:
      'An away cup invited our duo, so hit two golden rings for bus fare coins!',
    resolution:
      'The ticket booth clerk stamps your folder as your first fare coins stack up.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'RUSH BEFORE DEPARTURE',
    speaker: 'STRIKER',
    banter:
      'The morning shuttle leaves soon, so finish two quick one touch volleys right now!',
    resolution:
      'Two snappy volleys win the morning scrimmage before the bus horn even blows.',
    objType: 'volley_finishes',
    target: 2,
    objText: 'Score 2 Bicycle Volley goals.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'THREADING THE SNOWMEN',
    speaker: 'WINGMAN',
    banter:
      'Two sliding snowmen guard the middle, so curl three clean shots through the gaps.',
    resolution:
      'The local qualifier judge marks your sheet and hands over a shiny fare voucher.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals past sliding snowmen.',
    stadiumId: 'alpine_morning',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  {
    title: 'DEPOT TICKET WAGER',
    speaker: 'STRIKER',
    banter:
      'The driver bet a free seat that we cannot score three clean goals today.',
    resolution:
      'The bus driver grins widely and saves two warm seats behind the windshield.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'EARLY QUALIFIER SPRINT',
    speaker: 'WINGMAN',
    banter:
      'Our first away qualifier starts now, so score three straight goals to advance fast.',
    resolution:
      'You breeze past the opening round with half the mountain pass fare earned.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without missing.',
    stadiumId: 'frosty_crisp_dawn',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'FARE COIN JACKPOT',
    speaker: 'STRIKER',
    banter:
      'Hitting the golden 2X ring pays double fare, so time three rings cleanly!',
    resolution:
      'Three crisp ring goals fill your travel pouch with gleaming mountain pass coins.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'LAST BUS VOLLEY RUSH',
    speaker: 'WINGMAN',
    banter:
      'The evening bus bell is ringing, so strike three rapid bicycle volleys to win!',
    resolution:
      'The referee blows full time right as you grab your duffel bags with a smile.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'SLALOM PAST SNOWMEN',
    speaker: 'STRIKER',
    banter:
      'These rival snowmen slide fast, so bend two sharp S curves around their line.',
    resolution:
      'The away fans applaud your curling footwork as you climb the qualifier bracket.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals past the snowmen.',
    stadiumId: 'alpine_morning',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  {
    title: 'ONE TWO FOR THE TICKET',
    speaker: 'WINGMAN',
    banter:
      'They expect a solo shot, so pass to my flank for two sneaky redirects!',
    resolution:
      'The surprised keeper dives the wrong way while you pocket the round prize.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'HIGHWAY TOLL SHOWDOWN',
    speaker: 'STRIKER',
    banter:
      'The Polar Explorer rushes off his line, so bend three rapid curves past him!',
    resolution:
      'You outsmart the charging keeper and unlock the main mountain pass bracket.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals against the Polar Explorer.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'BORROWED COINS REMINDER',
    speaker: 'WINGMAN',
    banter:
      'We promised to repay the borrowed ticket tonight, so smash both corner ornaments!',
    resolution:
      'Both ornaments burst in gold sparks and pay back every borrowed fare coin.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'WINDY PASS STOP',
    speaker: 'STRIKER',
    banter:
      'Wind howls across the mountain overlook, so fire three low ground shots inside.',
    resolution:
      'The chilly crosswind cannot stop your low strikes from rippling the back net.',
    objType: 'low_ground_wind',
    target: 3,
    objText: 'Score 3 low ground shots in heavy wind.',
    stadiumId: 'frosty_crisp_dawn',
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'NARROW GAP SLIDERS',
    speaker: 'WINGMAN',
    banter:
      'The snowmen barely leave a gap, so keep three finishes clean off the posts.',
    resolution:
      'Every snowball slips cleanly between the sliders and into the cheering crowd.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'cozy_sunset_peaks',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  {
    title: 'EXPRESS VOLLEY QUALIFIER',
    speaker: 'STRIKER',
    banter:
      'Only five minutes until the final coach boards, so bury three instant volleys!',
    resolution:
      'Your fast aerial strikes clinch the semifinal spot with minutes left to spare.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'GOLDEN RING EXPRESS',
    speaker: 'WINGMAN',
    banter:
      'Thread three goals right through the golden 2X ring to afford our return trip!',
    resolution:
      'The round trip tickets are safely tucked inside your winter jacket pocket.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'VALLEY SEMIFINAL STREAK',
    speaker: 'STRIKER',
    banter:
      'No room for nerves now, so stay locked in for four consecutive goals.',
    resolution:
      'Your cool nerve silences the away bleachers and carries you into the final.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'MOUNTAIN PASS ONE TWO',
    speaker: 'WINGMAN',
    banter:
      'The pass defenders crowd the box, so feed me three passes for sharp volleys!',
    resolution:
      'Your crisp partnership breaks the defense open and delights the traveling supporters.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'SNOWMAN GAUNTLET BEND',
    speaker: 'STRIKER',
    banter:
      'Bend three ruthless S curves past these sliding snowmen to reach the final pitch.',
    resolution:
      'Snow puffs fly everywhere as your curling shots glide past every defender.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals past the snowmen.',
    stadiumId: 'alpine_morning',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  {
    title: 'BOARDING CALL VOLLEYS',
    speaker: 'WINGMAN',
    banter:
      'One last warm up before the big qualifier final, so nail three bold volleys!',
    resolution:
      'The coach flashes its headlights in salute as your duo marches toward the final.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'MOUNTAIN PASS QUALIFIER FINALE',
    speaker: 'STRIKER',
    banter:
      'Everything rides on this final match, so score four goals and claim our tickets!',
    resolution:
      'The mountain bus horns blare in celebration as your duo wins the away qualifier!',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 goals to win the Mountain Pass Qualifier Finale.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
];

// ============================================================================
// SEASON 03: THE BENCHWARMER'S PROMISE (S03E01 to S03E20)
// ============================================================================

const SEASON_03_BEATS: readonly RawEpisodeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'KID ON THE SIDELINES',
    speaker: 'WINGMAN',
    banter:
      'Young Leo thinks small players never shine, so let us show him real teamwork!',
    resolution:
      'Leo leans forward on the wooden bench with bright eyes after seeing your passes.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'STEADY HANDS ZERO MISS',
    speaker: 'STRIKER',
    banter:
      'Tell Leo accuracy beats brute force, then prove it with three goals in a row.',
    resolution:
      'Leo scribbles notes in his snowy notebook and smiles from ear to ear.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without missing.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'SMART ANGLES OVER POWER',
    speaker: 'WINGMAN',
    banter:
      'We do not need wild blasts, so bend three clever curves around the wall.',
    resolution:
      'Even the tall defenders nod in respect as Leo cheers from the touchline.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals around the defenders.',
    stadiumId: 'frosty_crisp_dawn',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'PASSING CLINIC DRILL',
    speaker: 'STRIKER',
    banter:
      'Spot my run and let us link up for two crisp one touch goals!',
    resolution:
      'Leo jumps off the bench to imitate your celebratory fist pump in the snow.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'CLEAN TOUCH LESSON',
    speaker: 'WINGMAN',
    banter:
      'Control every kick cleanly without clanging the frame so Leo sees true craft.',
    resolution:
      'Three spotless goals prove calm technique wins every single neighborhood drill.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'frosty_crisp_dawn',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'UNDERDOG COMBO MATCH',
    speaker: 'STRIKER',
    banter:
      'The bigger squad laughs at passing plays, so beat them with three Hero Assists!',
    resolution:
      'The bigger squad stops laughing fast as your slick teamwork slices them apart.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'UNBROKEN FOCUS STREAK',
    speaker: 'WINGMAN',
    banter:
      'Leo is counting every kick from the sideline, so bury three straight without missing.',
    resolution:
      'Leo throws his mittens in the air and yells that he wants to practice tomorrow.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without missing.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'RING TARGET DISCIPLINE',
    speaker: 'STRIKER',
    banter:
      'Precision opens every door, so slot two goals cleanly through the moving ring.',
    resolution:
      'The coach notices Leo warming up beside you and finally smiles at the bench.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'TIMING THE HIGH CROSS',
    speaker: 'WINGMAN',
    banter:
      'Timing beats size every time, so show Leo two smooth bicycle volleys now.',
    resolution:
      'Your effortless midair finishes prove clever timing conquers taller keepers.',
    objType: 'volley_finishes',
    target: 2,
    objText: 'Score 2 Bicycle Volley goals.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'CAPTAIN OF THE BENCH',
    speaker: 'STRIKER',
    banter:
      'The Polar Explorer dares us to pass near his box, so land three Hero Assists!',
    resolution:
      'The coach taps Leo on the shoulder and puts him on the active roster list.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'FOUR IN A ROW PROMISE',
    speaker: 'WINGMAN',
    banter:
      'Leo asked if anyone can hit four straight, so keep your focus razor sharp!',
    resolution:
      'Four flawless goals in a row make the whole sideline erupt in cheers.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'BENDING PAST THE WALL',
    speaker: 'STRIKER',
    banter:
      'They stacked a candy cane wall against us, so whip two S curves around it.',
    resolution:
      'Your double curve leaves the tall wall frozen while Leo cheers wildly.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals around the wall.',
    stadiumId: 'cozy_sunset_peaks',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'CORNER TARGET PROMISE',
    speaker: 'WINGMAN',
    banter:
      'Dedicate both top corners to Leo and shatter left and right ornaments cleanly!',
    resolution:
      'Sparkling shards shower the snow as Leo beams with newfound confidence.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'TRUST IN EVERY PASS',
    speaker: 'STRIKER',
    banter:
      'Trust the extra pass even under pressure and score three Hero Assist goals.',
    resolution:
      'Every pass lands right on cue, proving team chemistry beats selfish shooting.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'CALM UNDER PRESSURE',
    speaker: 'WINGMAN',
    banter:
      'The semifinals are packed tight, so sink four straight goals without a single miss.',
    resolution:
      'You walk off the pitch unbeaten while Leo laces up his brand new cleats.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'cozy_sunset_peaks',
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'UNDERDOG SEMI CLASH',
    speaker: 'STRIKER',
    banter:
      'Everyone picked the giant favorites, so carve them open with three curved finishes!',
    resolution:
      'The favorites walk away stunned as your underdog squad reaches the season climax.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals.',
    stadiumId: 'alpine_morning',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'LEO FIRST WARM UP',
    speaker: 'WINGMAN',
    banter:
      'Leo finally steps onto the grass, so show him three clean goals off the posts!',
    resolution:
      'Leo takes a deep breath and feels ready to play his first real match.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'GOLDEN RING TEAMPLAY',
    speaker: 'STRIKER',
    banter:
      'Pick out the moving golden ring three times to seal our final tactic.',
    resolution:
      'Your pinpoint finishes bring the hometown supporters to their feet in joy.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'FLAWLESS DRESS REHEARSAL',
    speaker: 'WINGMAN',
    banter:
      'One last streak before the final whistle, so bury four goals with zero misses!',
    resolution:
      'Four straight goals lock in peak team confidence for the Season 3 Finale.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'TEAMWORK BEATS ALL FINALE',
    speaker: 'STRIKER',
    banter:
      'This finale belongs to every underdog, so win it with three Hero Assists!',
    resolution:
      'Leo runs onto the pitch to lift the trophy beside you, no longer a benchwarmer.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals to win the Season 3 Finale.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
];

// ============================================================================
// SEASON 04: SNOWED IN AT THE TRAIN STATION (S04E01 to S04E20)
// ============================================================================

const SEASON_04_BEATS: readonly RawEpisodeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'BLIZZARD ON PLATFORM TWO',
    speaker: 'WINGMAN',
    banter:
      'Every mountain train is snowed in, so keep three low shots beneath this blizzard!',
    resolution:
      'Stranded passengers cheer from the warm waiting room as your snow match heats up.',
    objType: 'low_ground_wind',
    target: 3,
    objText: 'Score 3 low ground shots in heavy wind.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'AURORA OVER THE TRACKS',
    speaker: 'STRIKER',
    banter:
      'Green northern lights glow above the depot, so curve three shots through the gale!',
    resolution:
      'The station master rings the brass departure bell to celebrate your curving goals.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals in crosswind.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 19,
  },
  {
    title: 'ROLLING PLATFORM DRIFT',
    speaker: 'WINGMAN',
    banter:
      'Giant snowballs are rolling down the platform, so curve three shots cleanly around them!',
    resolution:
      'Passengers laugh and clap as your snowballs dodge the rolling drifts into goal.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals past rolling snowballs.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 17,
    hazardsOverride: {giantSnowball: true, slidingSnowmenCount: 1},
  },
  {
    title: 'BARRIER AT TICKET GATE',
    speaker: 'STRIKER',
    banter:
      'A candy cane barrier blocks the gate, so bend two sharp S curves past it!',
    resolution:
      'The conductor waves his glowing lantern as your bending kicks clear the gate.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals around the barrier.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 18,
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'WAITING ROOM WARMTH',
    speaker: 'WINGMAN',
    banter:
      'Hot cocoa waits inside, so finish three straight goals with zero misses right now!',
    resolution:
      'You sip steaming hot cocoa beside the depot stove while snow piles outside.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without missing.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 18,
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'FROZEN SIGNAL LAMPS',
    speaker: 'STRIKER',
    banter:
      'The twilight snow makes aiming tricky, so shatter both glowing corner ornaments cleanly!',
    resolution:
      'Bright shards light up the frosted platform as travelers gather around the pitch.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments in twilight snow.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 19,
  },
  {
    title: 'DEPOT CROSSWIND SKIMMERS',
    speaker: 'WINGMAN',
    banter:
      'Wind gusts just hit twenty across the tracks, so keep three strikes low!',
    resolution:
      'Three skimming ground rockets cut straight through the howling blizzard wind.',
    objType: 'low_ground_wind',
    target: 3,
    objText: 'Score 3 low ground shots in heavy wind.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 21,
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 0},
  },
  {
    title: 'SNOWPLOW VOLLEY CHALLENGE',
    speaker: 'STRIKER',
    banter:
      'The snowplow crew wants a show, so hammer three crisp bicycle volleys through the storm!',
    resolution:
      'The plow crew honks in rhythm as your aerial kicks light up the night.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 19,
  },
  {
    title: 'PASS ALONG THE PLATFORM',
    speaker: 'WINGMAN',
    banter:
      'Rolling snowballs crowd the lane, so bounce two crisp passes right to my side!',
    resolution:
      'Your quick passes beat the rolling snowballs and thrill the stranded depot crowd.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 18,
    hazardsOverride: {giantSnowball: true, slidingSnowmenCount: 1},
  },
  {
    title: 'MIDNIGHT CONDUCTOR CUP',
    speaker: 'STRIKER',
    banter:
      'The depot keeper thrives in fierce gusts, so bury four low ground shots inside!',
    resolution:
      'The station master awards you the brass lantern badge for surviving the gale.',
    objType: 'low_ground_wind',
    target: 4,
    objText: 'Score 4 low ground shots in heavy wind.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'polar_explorer',
    forceWind: true,
    windStrength: 22,
    hazardsOverride: {wallCount: 2, giantSnowball: true},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'FROSTED CLOCK RING',
    speaker: 'WINGMAN',
    banter:
      'Aim upwind of the golden ring and thread three goals cleanly through the blizzard!',
    resolution:
      'Every traveler at the window cheers as your curving shots nail the target.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 20,
  },
  {
    title: 'CANDY CANE CHECKPOINT',
    speaker: 'STRIKER',
    banter:
      'Barriers and gusts guard the box, so whip three clean curves without hitting posts.',
    resolution:
      'Your clean strikes sail around the frozen barriers and straight into the mesh.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 20,
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'AVALANCHE TRACK DODGE',
    speaker: 'WINGMAN',
    banter:
      'Watch the rolling snowballs on the ice and curl three smart shots over them!',
    resolution:
      'Even the grumpy train guard cracks a grin after watching your snowy curlers.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals past rolling snowballs.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 20,
    hazardsOverride: {giantSnowball: true, slidingSnowmenCount: 1},
  },
  {
    title: 'STORM SURVIVAL STREAK',
    speaker: 'STRIKER',
    banter:
      'The blizzard is at full force now, so nail four straight goals with zero misses!',
    resolution:
      'Your unbroken streak turns a gloomy storm delay into an unforgettable winter memory.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 22,
  },
  {
    title: 'TWILIGHT S CURVE STORM',
    speaker: 'WINGMAN',
    banter:
      'Use the howling crosswind to bend three wild S curves past the candy wall!',
    resolution:
      'Travelers stomp their snow boots in awe as the ball dances through the storm.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals in the blizzard.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 21,
    hazardsOverride: {wallCount: 2, giantSnowball: true},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'CLEARING THE ICY RAILS',
    speaker: 'STRIKER',
    banter:
      'The tracks clear by sunrise, so combine for three quick Hero Assists in the snow!',
    resolution:
      'Your rapid passes warm up the entire platform before the final depot showdown.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 20,
    hazardsOverride: {giantSnowball: true, slidingSnowmenCount: 1},
  },
  {
    title: 'LAST STORM VOLLEYS',
    speaker: 'WINGMAN',
    banter:
      'Snow swirls under the aurora sky, so crush three bicycle volleys for the crowd!',
    resolution:
      'Cheering commuters lift their scarves high as your volleys rock the frozen net.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 21,
  },
  {
    title: 'PLATFORM LIGHTS SHATTER',
    speaker: 'STRIKER',
    banter:
      'Ring both top corner ornaments before the mountain snowplow finishes clearing track one!',
    resolution:
      'Both corner targets shatter cleanly just as the station loudspeaker calls all aboard.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments in twilight snow.',
    stadiumId: 'starlit_midnight_snow',
    forceWind: true,
    windStrength: 20,
  },
  {
    title: 'BLIZZARD FINAL PRELUDE',
    speaker: 'WINGMAN',
    banter:
      'This fierce wind tests every striker, so drill four low ground shots past the wall!',
    resolution:
      'Your low curlers slice clean through the snowdrifts to reach the Depot Cup Final.',
    objType: 'low_ground_wind',
    target: 4,
    objText: 'Score 4 low ground shots in heavy wind.',
    stadiumId: 'twilight_northern_aurora',
    forceWind: true,
    windStrength: 22,
    hazardsOverride: {wallCount: 2, giantSnowball: true},
  },
  {
    title: 'DEPOT BLIZZARD CUP FINALE',
    speaker: 'STRIKER',
    banter:
      'Win the Depot Blizzard Cup with four goals before the morning express departs!',
    resolution:
      'The snow clears at dawn and the train whistle salutes your Blizzard Cup victory!',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 goals in the blizzard to win the Depot Blizzard Cup.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'polar_explorer',
    forceWind: true,
    windStrength: 22,
    hazardsOverride: {wallCount: 2, giantSnowball: true},
  },
];

// ============================================================================
// SEASON 05: THE TAPED UP BOOTS (S05E01 to S05E20)
// ============================================================================

const SEASON_05_BEATS: readonly RawEpisodeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'SPLIT SOLE AT PLAYOFFS',
    speaker: 'STRIKER',
    banter:
      'My right boot just split open, so wrap it tight and bend soft finesse curlers!',
    resolution:
      'Silver tape holds the sole together as your gentle curlers shock the playoff crowd.',
    objType: 'finesse_curve',
    target: 3,
    objText: 'Score 3 curved finesse goals under 88% power.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'PROTECT THE SORE FOOT',
    speaker: 'WINGMAN',
    banter:
      'Do not blast with that sore boot, so pass straight to me for two finishes!',
    resolution:
      'Your teammate carries the strike load while your taped boots stay intact for round two.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'OPPOSITE SPIN MAGIC',
    speaker: 'STRIKER',
    banter:
      'Kicking with the outside edge feels strange, so master two opposite spin S curves!',
    resolution:
      'The unusual spin fools the keeper completely and earns roaring playoff cheers.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 opposite spin S Curve goals.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'SOFT TOUCH PRECISION',
    speaker: 'WINGMAN',
    banter:
      'Keep your shot power light and bend three smooth finesse goals past the snowmen.',
    resolution:
      'Your feathered curlers drop softly inside the corner without straining the tape.',
    objType: 'finesse_curve',
    target: 3,
    objText: 'Score 3 curved finesse goals under 88% power.',
    stadiumId: 'alpine_morning',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  {
    title: 'FIRST PLAYOFF HURDLE',
    speaker: 'STRIKER',
    banter:
      'No wild rebounds on taped leather, so score three clean goals off the woodwork.',
    resolution:
      'Three clinical finishes push your duo cleanly past the opening playoff bracket.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'starlit_midnight_snow',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'PASS ONLY GAMEPLAN',
    speaker: 'WINGMAN',
    banter:
      'Save your taped boots for the final and feed me three sharp one touch passes!',
    resolution:
      'Your clever passing plan frustrates the rival defense and seals another win.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'DOUBLE SPIN BENDERS',
    speaker: 'STRIKER',
    banter:
      'The tape adds surprising grip, so whip three opposite spin S curves into goal!',
    resolution:
      'Scouts in the bleachers lean closer as your taped boots bend wicked S curves.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 opposite spin S Curve goals.',
    stadiumId: 'frosty_crisp_dawn',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'FEATHERED RING SHOTS',
    speaker: 'WINGMAN',
    banter:
      'Guide three gentle shots through the golden 2X ring to earn new boot money!',
    resolution:
      'Extra playoff prize coins bring brand new Alpine Pro boots within reach.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'DELICATE CURLER CLINIC',
    speaker: 'STRIKER',
    banter:
      'Stay under 88% power and curl three smooth finesse strikes around the wall.',
    resolution:
      'The opposing keeper shakes his head in disbelief at your gentle curling touch.',
    objType: 'finesse_curve',
    target: 3,
    objText: 'Score 3 curved finesse goals under 88% power.',
    stadiumId: 'alpine_morning',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'PLAYOFF QUARTERFINAL TEST',
    speaker: 'WINGMAN',
    banter:
      'The Polar Explorer thinks your boots cannot bend past him, so prove him wrong!',
    resolution:
      'Three dazzling curves beat the sweeper keeper and advance you to the semifinals.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals against the Polar Explorer.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'FRESH ROLL OF TAPE',
    speaker: 'STRIKER',
    banter:
      'One fresh layer of tape is holding strong, so lock in four straight goals!',
    resolution:
      'Four spotless strikes prove heart matters far more than shiny new boots.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'WINGMAN RESCUE PASSES',
    speaker: 'WINGMAN',
    banter:
      'The left lace just snapped, so rely on our teamwork for three Hero Assists!',
    resolution:
      'Your seamless duo play lifts the home crowd right off the wooden bleachers.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
  },
  {
    title: 'GENTLE WIND FINESSE',
    speaker: 'STRIKER',
    banter:
      'Even in valley wind, keep three curved shots soft under 88% power!',
    resolution:
      'Your delicate touch rides the breeze cleanly past the keeper outstretched gloves.',
    objType: 'finesse_curve',
    target: 3,
    objText: 'Score 3 curved finesse goals under 88% power.',
    stadiumId: 'frosty_crisp_dawn',
    forceWind: true,
    windStrength: 16,
  },
  {
    title: 'OUTSIDE BOOT VOLLEYS',
    speaker: 'WINGMAN',
    banter:
      'Use your good heel in midair and hammer three clean bicycle volleys home!',
    resolution:
      'Three acrobatic volleys rattle the net and push you to the promotion door.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'SEMIFINAL S CURVE MASTER',
    speaker: 'STRIKER',
    banter:
      'Bend three ruthless opposite spin S curves to punch our ticket to the final!',
    resolution:
      'The stadium erupts as your taped boots carry you into the Promotion Playoffs Final.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 opposite spin S Curve goals.',
    stadiumId: 'alpine_morning',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'FINESSE UNDER FLOODLIGHTS',
    speaker: 'WINGMAN',
    banter:
      'Hold steady under 88% power and curl four silky finesse goals past the wall.',
    resolution:
      'Every curved finish glides inside the post as fans chant for Alpine Snow Town.',
    objType: 'finesse_curve',
    target: 4,
    objText: 'Score 4 curved finesse goals under 88% power.',
    stadiumId: 'starlit_midnight_snow',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'CORNER ORNAMENT PROMOTION',
    speaker: 'STRIKER',
    banter:
      'Shatter both top corner ornaments cleanly to show the league scouts we are ready!',
    resolution:
      'Golden sparks light the night sky as scouts stamp your Mountain Promotion papers.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments.',
    stadiumId: 'cozy_sunset_peaks',
  },
  {
    title: 'ONE TWO TO THE SUMMIT',
    speaker: 'WINGMAN',
    banter:
      'We rose from Miller greenhouse together, so finish this semifinal with three assists!',
    resolution:
      'Your trademark pass and volley play puts you one match from promotion glory.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'frosty_crisp_dawn',
  },
  {
    title: 'LAST TAPE HOLDING FIRM',
    speaker: 'STRIKER',
    banter:
      'One final spotless streak before the boss match, so score four with zero misses!',
    resolution:
      'The taped boots survive one more match as the grand Mountain Promotion Finale begins.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'alpine_morning',
  },
  {
    title: 'MOUNTAIN PROMOTION BOSS FINALE',
    speaker: 'WINGMAN',
    banter:
      'Score four goals past the Polar Explorer to win promotion and earn brand new boots!',
    resolution:
      'You win Mountain Promotion, claim 150 bonus gold, and lace up brand new boots!',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 goals to win the Mountain Promotion Boss Finale.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
    promotionBonusGold: 150,
  },
];

const REALM_ONE_ALL_BEATS: Readonly<Record<number, readonly RawEpisodeBeat[]>> = {
  1: SEASON_01_BEATS,
  2: SEASON_02_BEATS,
  3: SEASON_03_BEATS,
  4: SEASON_04_BEATS,
  5: SEASON_05_BEATS,
};

/**
 * Returns the full canonical Realm I (Seasons 1 to 5) story beat & custom
 * story matched objective metadata for episodes S01E01 through S05E20,
 * sanitized to guarantee zero hyphens, dashes, or asterisks.
 */
export function getRealmOneEpisodeStoryMeta(
  season: number,
  episode: number,
): CareerEpisodeStoryMeta | null {
  const arc = REALM_ONE_SEASONS[season];
  const beats = REALM_ONE_ALL_BEATS[season];
  if (!arc || !beats) return null;
  const raw = beats[episode - 1];
  if (!raw) return null;

  return {
    seasonPlotTitle: sanitizeStoryText(arc.plotTitle),
    actTag: sanitizeStoryText(getStoryActTag(episode)),
    episodeTitle: sanitizeStoryText(raw.title),
    speaker: raw.speaker,
    banter: sanitizeStoryText(raw.banter),
    resolution: sanitizeStoryText(raw.resolution),
    objectiveType: raw.objType,
    objectiveTarget: raw.target,
    objectiveText: sanitizeStoryText(raw.objText),
    hudBadgePrefix: sanitizeStoryText(getObjectiveHudPrefix(raw.objType)),
    stadiumId: raw.stadiumId,
    goalieSkinId: raw.goalieSkinId,
    forceWind: raw.forceWind,
    windStrength: raw.windStrength,
    hazardsOverride: raw.hazardsOverride,
    promotionBonusGold: raw.promotionBonusGold,
  };
}
