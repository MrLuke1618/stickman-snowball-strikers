// ============================================================================
// SESSION 4B-3: REALM III (AURORA GLACIER AND CRYSTAL FJORD) SERIAL DRAMA
// Seasons 11 to 15 • 100 Sequential Chronological Episodes (S11E01 to S15E20)
// ============================================================================
// STRICT WRITING RULES (Canonical Story Bible):
// 1. Everyday B2 Clear English (8 to 16 words per banter & resolution line).
// 2. ZERO special characters: NEVER include hyphens, em dashes, en dashes,
//    or asterisks in any rendered title, act tag, banter, objective, HUD
//    label, or post match resolution string.
// ============================================================================

import type {
  CareerBossArchetype,
  CareerEpisodeHazardProfile,
  CareerLaneId,
} from './CareerSeasonGenerator';
import {
  CareerEpisodeStoryMeta,
  getObjectiveHudPrefix,
  getStoryActTag,
  RealmSeasonArc,
  sanitizeStoryText,
  StoryBanterSpeaker,
} from './RealmOneStoryData';

interface RawRealmThreeBeat {
  title: string;
  speaker: StoryBanterSpeaker;
  banter: string;
  resolution: string;
  objType: CareerEpisodeStoryMeta['objectiveType'];
  target: number;
  objText: string;
  stadiumId?: string;
  goalieSkinId?: string;
  bossArchetypeOverride?: CareerBossArchetype;
  ornamentOverride?: string;
  forceWind?: boolean;
  windStrength?: number;
  hazardsOverride?: Partial<CareerEpisodeHazardProfile>;
  preferredLanesOverride?: readonly CareerLaneId[];
  ferryTimerSec?: number;
  noAimPreview?: boolean;
  blackoutGlow?: boolean;
  swirlingWind?: boolean;
  wingmanStranded?: boolean;
  promotionBonusGold?: number;
  promotionBonusLabel?: string;
}

// ============================================================================
// 5 REALM III SEASON PLOT ARCS (AURORA GLACIER AND CRYSTAL FJORD)
// ============================================================================

export const REALM_THREE_SEASONS: Readonly<Record<number, RealmSeasonArc>> = {
  11: {
    season: 11,
    plotTitle: 'THE LAST FERRY HOME',
    synopsis:
      'Ice floes block the fjord harbor, forcing rapid fire trick shots before the final winter ferry departs.',
  },
  12: {
    season: 12,
    plotTitle: 'THE NEIGHBOR WHO BECAME REFEREE',
    synopsis:
      'Old Man Miller from Season 1 arrives as the strict Aurora League Referee demanding spotless precision goals.',
  },
  13: {
    season: 13,
    plotTitle: 'THE LOST PLAYBOOK',
    synopsis:
      'Your tactical notebook blows away into a glacier canyon, forcing you to improvise wing angles from memory.',
  },
  14: {
    season: 14,
    plotTitle: 'THE MIDNIGHT NORTHERN LIGHTS',
    synopsis:
      'Magnetic aurora storms scramble stadium floodlights and bend swirling wind currents across glowing blackout pitches.',
  },
  15: {
    season: 15,
    plotTitle: 'RESCUING YOUR TEAMMATE',
    synopsis:
      'Your Wingman gets stranded in a snowdrift before the semifinal, forcing solo miracle shots until he returns.',
  },
};

// ============================================================================
// SEASON 11: THE LAST FERRY HOME (S11E01 to S11E20)
// ============================================================================

const SEASON_11_BEATS: readonly RawRealmThreeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'ICE FLOES AT THE PIER',
    speaker: 'WINGMAN',
    banter:
      'Drifting ice blocks the harbor gate, so blast three high speed power strikes right now!',
    resolution:
      'The harbor captain smiles from the pier as your heavy shots shatter the packed frost.',
    objType: 'power_strikes',
    target: 3,
    objText: 'Score 3 high speed 85%+ power strikes.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    ornamentOverride: 'crystal_snowflakes',
  },
  {
    title: 'FIRST FERRY HORN',
    speaker: 'STRIKER',
    banter:
      'The winter ferry sounds its warning horn, so score three power goals before it leaves!',
    resolution:
      'Dockworkers cheer loudly as your fast goals hold the boarding ramp open for travelers.',
    objType: 'power_strikes',
    target: 3,
    objText: 'Score 3 high speed 85%+ power goals before the ferry leaves.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    ferryTimerSec: 50,
  },
  {
    title: 'HARBOR RING THREADER',
    speaker: 'WINGMAN',
    banter:
      'Thread two crisp trick shots through the moving 2X ring to pay our harbor toll!',
    resolution:
      'Two golden chimes echo off the fjord cliffs while the ferry clerk stamps our passes.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'RAPID FIRE DOCKSIDE VOLLEYS',
    speaker: 'STRIKER',
    banter:
      'We have no time to wait, so hammer two rapid fire bicycle volleys past the keeper!',
    resolution:
      'Passengers applaud from the frosty deck as your quick aerial strikes beat the icy mist.',
    objType: 'volley_finishes',
    target: 2,
    objText: 'Score 2 rapid fire Bicycle Volley goals.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
  },
  {
    title: 'FORTY FIVE SECOND BOARDING',
    speaker: 'WINGMAN',
    banter:
      'The dock clock is ticking fast, so bury three curved goals before the ferry departs!',
    resolution:
      'You beat the harbor clock cleanly and win free warm cocoa inside the pier cabin.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals before the ferry departs.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    ferryTimerSec: 45,
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'GLACIER CAVERN POWER TEST',
    speaker: 'STRIKER',
    banter:
      'Echoes bounce off the crystal walls, so unleash three 85%+ power strikes into the net!',
    resolution:
      'Loose icicles tinkle softly overhead as your thundering finishes stun the glacier crowd.',
    objType: 'power_strikes',
    target: 3,
    objText: 'Score 3 high speed 85%+ power strikes.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    hazardsOverride: {slidingSnowmenCount: 2, giantSnowball: true},
  },
  {
    title: 'FLOATING BUOY 2X RING',
    speaker: 'WINGMAN',
    banter:
      'Spot the moving 2X ring over the icy harbor and thread three rapid shots inside!',
    resolution:
      'Three sparkling ring finishes convince the tugboat crew to break the northern ice jam.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    ferryTimerSec: 50,
  },
  {
    title: 'FROSTED BREAKWATER CURVE',
    speaker: 'STRIKER',
    banter:
      'Giant snowballs roll along the frozen pier, so bend three sharp S curves past them!',
    resolution:
      'Your bending kicks clear every drifting obstacle while harbor lanterns glow along the shore.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals past the harbor hazards.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'frost_yeti_keeper',
    hazardsOverride: {giantSnowball: true, droneCount: 1},
  },
  {
    title: 'ONE TWO ON THE GANGWAY',
    speaker: 'WINGMAN',
    banter:
      'Rival dock strikers crowd the lane, so feed me two sharp passes for instant volleys!',
    resolution:
      'Your quick team finishes clear the boarding lane right before the midnight snow squall.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'ICEBREAKER CAPTAIN BOSS',
    speaker: 'STRIKER',
    banter:
      'The Frost Yeti Keeper guards the harbor lock, so blast four 85%+ power goals fast!',
    resolution:
      'The giant icebreaker cracks open the channel as the harbor erupts in festive cheers.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power goals against Frost Yeti Keeper.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    bossArchetypeOverride: 'sweeper',
    ferryTimerSec: 50,
    hazardsOverride: {giantSnowball: true, slidingSnowmenCount: 1},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'DAWN FOG RING RUSH',
    speaker: 'WINGMAN',
    banter:
      'Thick mist rolls across the bay, so thread three moving 2X rings before the horn!',
    resolution:
      'Three crisp golden chimes guide the morning ferry safely past the jagged icebergs.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring before the ferry leaves.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'royal_aurora_mage',
    ferryTimerSec: 45,
  },
  {
    title: 'THUNDER ACROSS THE FJORD',
    speaker: 'STRIKER',
    banter:
      'Charge every strike past 85% speed and blast four rockets through the chilly crosswind!',
    resolution:
      'Your booming shots cut straight through the fjord breeze and thrill the waiting travelers.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power strikes.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    forceWind: true,
    windStrength: 16,
  },
  {
    title: 'CRYSTAL ARCH VOLLEY SPRINT',
    speaker: 'WINGMAN',
    banter:
      'Only seconds until the cavern ferry casts off, so strike three rapid bicycle volleys!',
    resolution:
      'Three soaring aerial finishes beat the departure bell and win cheers from every deck.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals before the ferry departs.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'polar_explorer',
    ferryTimerSec: 45,
  },
  {
    title: 'SHATTERING THE ICE BELLS',
    speaker: 'STRIKER',
    banter:
      'Break both top corner crystal ornaments so the lighthouse crew rings the clear signal!',
    resolution:
      'Sparkling crystal shards flash across the water as the red harbor beacon turns emerald.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner crystal ornaments.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    ornamentOverride: 'crystal_snowflakes',
  },
  {
    title: 'MIDNIGHT HARBOR STREAK',
    speaker: 'WINGMAN',
    banter:
      'Ice is freezing behind the stern, so bury four straight goals without a single miss!',
    resolution:
      'Four spotless strikes earn the captain respect and secure our seats on the main ferry.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
    ferryTimerSec: 45,
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'FINAL CALL POWER BLASTS',
    speaker: 'STRIKER',
    banter:
      'The harbor whistle blows twice now, so unleash four 85%+ power goals without slowing!',
    resolution:
      'Your thunderous free kicks clear the final ice shelf along the lantern lit pier.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power strikes before the ferry leaves.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    ferryTimerSec: 42,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'GOLDEN RING TICKET CHECK',
    speaker: 'WINGMAN',
    banter:
      'Thread three moving 2X rings cleanly under the stars to punch our final ferry tickets!',
    resolution:
      'Three dazzling ring goals bring the entire coastal village down to wave goodbye.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'royal_aurora_mage',
  },
  {
    title: 'GLACIER S CURVE ESCAPE',
    speaker: 'STRIKER',
    banter:
      'Wall and drone crowd the dockside pitch, so whip three sharp S curves into mesh!',
    resolution:
      'Your wild double curves silence the rival pier guards as snow falls over the harbor.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals past the harbor defense.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'BOARDING RAMP COUNTDOWN',
    speaker: 'WINGMAN',
    banter:
      'Forty seconds before the ropes lift, so combine for three lightning Hero Assist goals!',
    resolution:
      'You sprint up the boarding ramp together with fresh snow swirling across your scarves.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals before the ferry leaves.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    ferryTimerSec: 40,
  },
  {
    title: 'THE LAST FERRY HOME FINALE',
    speaker: 'STRIKER',
    banter:
      'Blast four 85%+ power strikes past the Royal Aurora Mage before the last ferry departs!',
    resolution:
      'The winter ferry horn echoes triumphantly as your ship sails safely across Crystal Fjord!',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power strikes before the last ferry leaves.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    bossArchetypeOverride: 'sweeper',
    ferryTimerSec: 45,
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
  },
];

// ============================================================================
// SEASON 12: THE NEIGHBOR WHO BECAME REFEREE (S12E01 to S12E20)
// ============================================================================

const SEASON_12_BEATS: readonly RawRealmThreeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'FAMILIAR WHISTLE ON ICE',
    speaker: 'MILLER',
    banter:
      'I remember my greenhouse glass, so keep every kick spotless and off the woodwork today!',
    resolution:
      'Referee Miller lowers his silver whistle slowly, impressed that not one post shook.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'frost_yeti_keeper',
  },
  {
    title: 'NO WASTED SHOTS ALLOWED',
    speaker: 'MILLER',
    banter:
      'Wild kicks broke my glass back home, so show me three straight goals without missing!',
    resolution:
      'Old Man Miller ticks his shiny clipboard neatly and mutters that you actually grew up.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row with zero misses or saves.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
  },
  {
    title: 'GREENHOUSE RULE BOOK',
    speaker: 'WINGMAN',
    banter:
      'Referee Miller watches every frame edge closely, so place three clean shots into pure mesh!',
    resolution:
      'Your spotless finishes pass inspection while Miller polishes his brass whistle with pride.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'SOFT TOUCH INSPECTION',
    speaker: 'MILLER',
    banter:
      'Brute force cracks panes, so curl three gentle finesse shots under 88% power cleanly!',
    resolution:
      'Miller raises a strict eyebrow and admits your soft touch would spare any window.',
    objType: 'finesse_curve',
    target: 3,
    objText: 'Score 3 curved finesse goals under 88% power.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
  },
  {
    title: 'THREE FOR THREE AUDIT',
    speaker: 'STRIKER',
    banter:
      'Let us earn Referee Miller respect early by nailing three straight goals with zero misses!',
    resolution:
      'For the first time since Season 1, Old Man Miller lets out a short chuckle.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row with zero misses or saves.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'frost_yeti_keeper',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'SPOTLESS CAVERN POSTS',
    speaker: 'MILLER',
    banter:
      'One metallic clang resets your clean mark, so bury three spotless shots inside the cavern!',
    resolution:
      'Pure swishes echo through the ice hall as Miller writes top marks beside your name.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    hazardsOverride: {slidingSnowmenCount: 2},
  },
  {
    title: 'ZERO WASTE UNDER AURORA',
    speaker: 'WINGMAN',
    banter:
      'Miller is grading our discipline tonight, so lock in four straight goals with zero misses!',
    resolution:
      'Four crisp strikes earn a rare thumbs up from the sternest referee in Crystal Fjord.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses or saves.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
  },
  {
    title: 'PRECISION RING AUDIT',
    speaker: 'MILLER',
    banter:
      'True control hits moving targets cleanly, so thread three shots through the 2X ring!',
    resolution:
      'Every ring chime sounds pure and true while Miller folds his coat with quiet approval.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'CLEAN PASSES FOR MILLER',
    speaker: 'STRIKER',
    banter:
      'Remember how we paid for his glass together? Show Miller two spotless Hero Assist goals!',
    resolution:
      'Old Man Miller tells the assistant referee that your duo never forgot how to share.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'frost_yeti_keeper',
  },
  {
    title: 'STRICT WHISTLE MID BOSS',
    speaker: 'MILLER',
    banter:
      'The Cyber Snow Robot watches every line, so score four clean goals with zero clangs!',
    resolution:
      'Not a single post rings out as Referee Miller proudly raises your arm at center pitch.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 ultra clean goals against Cyber Snow Robot with zero post hits.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'FOUR STRAIGHT NO EXCUSES',
    speaker: 'MILLER',
    banter:
      'Aurora League playoffs accept zero sloppy kicks, so score four straight without a miss!',
    resolution:
      'Your icy calm wins over the fjord crowd while Miller nods briskly from the touchline.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses or saves.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    hazardsOverride: {giantSnowball: true, droneCount: 1},
  },
  {
    title: 'GLASS CARE PRECISION',
    speaker: 'WINGMAN',
    banter:
      'Treat these goalposts like Miller greenhouse panes and land four ultra clean finishes!',
    resolution:
      'Four pure mesh strikes earn warm applause from both the spectators and your former neighbor.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'royal_aurora_mage',
  },
  {
    title: 'WINDY WHISTLE DISCIPLINE',
    speaker: 'MILLER',
    banter:
      'Blame the north wind and I blow my whistle, so bury four straight goals cleanly!',
    resolution:
      'You read the icy gusts with textbook precision as Miller marks zero faults on his card.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses in crosswind.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    forceWind: true,
    windStrength: 17,
  },
  {
    title: 'CURVED AROUND THE RULING',
    speaker: 'STRIKER',
    banter:
      'Bend three clean S curves around the shifting wall without grazing a single metal post!',
    resolution:
      'The crowd gasps at your silky curves while Old Man Miller wipes frost from his glasses.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals around the defense.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'ZERO WOODWORK SEMIFINAL',
    speaker: 'MILLER',
    banter:
      'Four clean goals off the iron will prove your neighborhood lessons truly stuck with you!',
    resolution:
      'Every single snowball hits soft netting cleanly, booking your place in the Season 12 climax.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {droneCount: 1, giantSnowball: true},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'PERFECT SCORE CARD',
    speaker: 'WINGMAN',
    banter:
      'One clean four goal streak tonight puts our team at the top of Miller honor roll!',
    resolution:
      'Four unstoppable finishes keep your match record spotless heading into the final stretch.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses or saves.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
  },
  {
    title: 'CLEAN FINESSE MASTERCLASS',
    speaker: 'MILLER',
    banter:
      'Show every rookie in the stands how four clean goals look without rattling my crossbar!',
    resolution:
      'Referee Miller beams proudly and admits he framed the fifty coins from Season 1.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'royal_aurora_mage',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'UNBROKEN RESPECT STREAK',
    speaker: 'STRIKER',
    banter:
      'No misses and no saves allowed, so nail four clinical strikes under the aurora sky!',
    resolution:
      'Your cool nerve silences the rival bench as Referee Miller salutes with his whistle.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses or saves.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {droneCount: 1, wallCount: 2},
  },
  {
    title: 'GREENHOUSE MEMORIES VOLLEY',
    speaker: 'MILLER',
    banter:
      'You practiced volleys beside my garden fence, so finish three clean aerial kicks right now!',
    resolution:
      'Three crisp bicycle volleys bring a broad, genuine smile to Old Man Miller face.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
  },
  {
    title: 'REFEREE MILLER NOD OF RESPECT',
    speaker: 'MILLER',
    banter:
      'Deliver four spotless goals with zero woodwork hits and earn my lifelong Aurora League respect!',
    resolution:
      'Old Man Miller shakes both your hands warmly and calls you the cleanest strikers alive!',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 ultra clean goals with zero woodwork hits to win Season 12.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
];

// ============================================================================
// SEASON 13: THE LOST PLAYBOOK (S13E01 to S13E20)
// ============================================================================

const SEASON_13_BEATS: readonly RawRealmThreeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'PAGES IN THE CANYON WIND',
    speaker: 'WINGMAN',
    banter:
      'Our tactical notebook just blew down the glacier canyon, so score from both outer wings!',
    resolution:
      'Pages flutter out of sight, yet your sharp wing angles keep the opening match alive.',
    objType: 'wing_angles',
    target: 3,
    objText: 'Score 3 goals from extreme Left Wing and Right Wing launch angles.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    preferredLanesOverride: ['LEFT', 'RIGHT'],
  },
  {
    title: 'SHOOTING FROM MEMORY',
    speaker: 'STRIKER',
    banter:
      'With no playbook guide left, trust your instincts and curl three blind memory goals home!',
    resolution:
      'Even without any trajectory preview, your muscle memory bends every snowball inside the post.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals with no aim preview.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    noAimPreview: true,
  },
  {
    title: 'LEFT AND RIGHT WING DRILL',
    speaker: 'WINGMAN',
    banter:
      'Coach sketched these corner angles last week, so bury three strikes from both wide flanks!',
    resolution:
      'Switching cleanly between left and right flanks leaves the canyon keeper guessing every shot.',
    objType: 'wing_angles',
    target: 3,
    objText: 'Score 3 goals from extreme Left Wing and Right Wing launch angles.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    preferredLanesOverride: ['RIGHT', 'LEFT'],
  },
  {
    title: 'MISSING DIAGRAM CHAPTER',
    speaker: 'STRIKER',
    banter:
      'The trajectory ribbon is gone on this stage, so watch the power gauge and score three!',
    resolution:
      'Three fearless goals from memory prove the real playbook lives inside your boots.',
    objType: 'wing_angles',
    target: 3,
    objText: 'Score 3 wing angle goals with no aim preview.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    preferredLanesOverride: ['LEFT', 'RIGHT'],
    noAimPreview: true,
  },
  {
    title: 'THREE LANE IMPROVISATION',
    speaker: 'WINGMAN',
    banter:
      'Improvise fresh curves from Left Wing, Center Spot, and Right Wing without checking any notes!',
    resolution:
      'You invent brand new free kick lines on the fly while fans cheer your creativity.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes: Left, Center, and Right.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
    preferredLanesOverride: ['LEFT', 'CENTER', 'RIGHT'],
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'BLIND S CURVE SKETCH',
    speaker: 'STRIKER',
    banter:
      'No aim preview in this canyon fog, so feel the spin and bend two crisp S curves!',
    resolution:
      'Two blind double curves drop into the side netting and amaze the glacier scouts.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals with no aim preview.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    noAimPreview: true,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'WIDE FLANK CANYON ANGLES',
    speaker: 'WINGMAN',
    banter:
      'They blocked the middle channel completely, so bury four wide shots from left and right!',
    resolution:
      'Your tight touchline curlers whip around the wall and drop sweetly inside the far corner.',
    objType: 'wing_angles',
    target: 4,
    objText: 'Score 4 goals from extreme Left Wing and Right Wing launch angles.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    preferredLanesOverride: ['LEFT', 'RIGHT'],
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'TORN PAGE ON A PINE',
    speaker: 'STRIKER',
    banter:
      'I spotted one torn page on a branch, so hit three moving 2X rings from memory!',
    resolution:
      'You snag the torn corner kick diagram after full time, though half the ink faded.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring with no aim preview.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    noAimPreview: true,
  },
  {
    title: 'WING TO WING TEAMWORK',
    speaker: 'WINGMAN',
    banter:
      'Forget the old book and invent two fresh Wingman Hero Assists from the outer flanks!',
    resolution:
      'Our improvised pass and volley combo looks smoother than anything we ever wrote down.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals from wide angles.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'royal_aurora_mage',
    preferredLanesOverride: ['LEFT', 'RIGHT'],
  },
  {
    title: 'CANYON MEMORY MID BOSS',
    speaker: 'STRIKER',
    banter:
      'The Cyber Snow Robot copied our old playbook, so beat him blind from both wide wings!',
    resolution:
      'Your unscripted blind wing shots scramble every prediction the rival robot prepared for you.',
    objType: 'wing_angles',
    target: 4,
    objText: 'Score 4 wing angle goals with no aim preview vs Cyber Snow Robot.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    preferredLanesOverride: ['RIGHT', 'LEFT'],
    noAimPreview: true,
    hazardsOverride: {droneCount: 1, giantSnowball: true},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'INSTINCT OVER INK',
    speaker: 'WINGMAN',
    banter:
      'No dotted preview on this frosty turf, so lock in four straight goals using pure feel!',
    resolution:
      'Four straight blind finishes prove your instinct is sharper than any paper diagram.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with no aim preview.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'frost_yeti_keeper',
    noAimPreview: true,
  },
  {
    title: 'EXTREME FLANK CROSSWIND',
    speaker: 'STRIKER',
    banter:
      'Gusts roar off the canyon ledges, so whip four fierce wing angle strikes into goal!',
    resolution:
      'You bend every wing strike cleanly with the wind and draw cheers from cliffside fans.',
    objType: 'wing_angles',
    target: 4,
    objText: 'Score 4 goals from Left Wing and Right Wing angles in wind.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    preferredLanesOverride: ['LEFT', 'RIGHT'],
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'POWER BY FEEL ALONE',
    speaker: 'WINGMAN',
    banter:
      'Trust the live power meter with no aim ribbon and blast four 85%+ rockets home!',
    resolution:
      'Four scorching blind rockets rattle the back net and light up the midnight stadium.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power strikes with no aim preview.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
    noAimPreview: true,
  },
  {
    title: 'REWRITING EVERY ANGLE',
    speaker: 'STRIKER',
    banter:
      'Conquer Left Wing, Center Spot, and Right Wing without a single preview line to help!',
    resolution:
      'You sketch four brand new plays into a fresh notebook after dominating every pitch channel.',
    objType: 'alternating_lanes',
    target: 4,
    objText: 'Score 4 goals across Left, Center, and Right lanes with no aim preview.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    preferredLanesOverride: ['RIGHT', 'CENTER', 'LEFT'],
    noAimPreview: true,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'BLIND CORNER ORNAMENTS',
    speaker: 'WINGMAN',
    banter:
      'Aim purely from memory and shatter both top corner crystal ornaments in this canyon!',
    resolution:
      'Both crystal targets burst cleanly in midair as the crowd marvels at your blind precision.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments with no aim preview.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    noAimPreview: true,
    ornamentOverride: 'crystal_snowflakes',
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'UNSCRIPTED WING MASTERY',
    speaker: 'STRIKER',
    banter:
      'No aim preview and tight wing angles only, so bury four fearless strikes past the wall!',
    resolution:
      'Rival coaches drop their clipboards in disbelief as you score from impossible side angles.',
    objType: 'wing_angles',
    target: 4,
    objText: 'Score 4 wing angle goals with no aim preview.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    preferredLanesOverride: ['LEFT', 'RIGHT'],
    noAimPreview: true,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'MEMORY S CURVE CLINIC',
    speaker: 'WINGMAN',
    banter:
      'Feel the double bend in your thumb and whip three blind S curves into the corners!',
    resolution:
      'Three jaw dropping blind S curves carry your fresh tactics straight to the canyon climax.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals with no aim preview.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    noAimPreview: true,
    hazardsOverride: {wallCount: 2, giantSnowball: true},
  },
  {
    title: 'IMPROVISED CLEAN TOUCH',
    speaker: 'STRIKER',
    banter:
      'Keep four blind shots completely off the woodwork so our new playbook stays flawless!',
    resolution:
      'Four spotless shots from memory earn loud cheers across the snow draped glacier bowl.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 clean goals with no woodwork hits and no aim preview.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    noAimPreview: true,
  },
  {
    title: 'WIDE FLANK DRESS REHEARSAL',
    speaker: 'WINGMAN',
    banter:
      'One final test from Left Wing and Right Wing before the Lost Playbook Boss Finale!',
    resolution:
      'Your twin touchline rockets look unstoppable as the Aurora League finals bell rings out.',
    objType: 'wing_angles',
    target: 4,
    objText: 'Score 4 goals from extreme Left Wing and Right Wing launch angles.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    preferredLanesOverride: ['RIGHT', 'LEFT'],
    hazardsOverride: {droneCount: 1, giantSnowball: true},
  },
  {
    title: 'THE NEW PLAYBOOK FINALE',
    speaker: 'STRIKER',
    banter:
      'Beat the Cyber Snow Robot from both wings with no aim preview and write our legend!',
    resolution:
      'You outthink the robot with pure memory and start a brand new golden playbook together!',
    objType: 'wing_angles',
    target: 4,
    objText: 'Score 4 wing angle goals with no aim preview to win Season 13.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    preferredLanesOverride: ['LEFT', 'RIGHT'],
    noAimPreview: true,
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
  },
];

// ============================================================================
// SEASON 14: THE MIDNIGHT NORTHERN LIGHTS (S14E01 to S14E20)
// ============================================================================

const SEASON_14_BEATS: readonly RawRealmThreeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'FLOODLIGHT BLACKOUT OPENER',
    speaker: 'WINGMAN',
    banter:
      'Magnetic northern lights just killed the floodlights, so follow the glowing trail and bend three!',
    resolution:
      'Luminous cyan and gold trails paint the dark pitch while fans cheer beneath emerald skies.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved glow trail goals in Floodlight Blackout.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    blackoutGlow: true,
    ornamentOverride: 'aurora_lanterns',
  },
  {
    title: 'SWIRLING AURORA GUSTS',
    speaker: 'STRIKER',
    banter:
      'Magnetic winds keep shifting mid flight, so whip two late S curves into the glowing net!',
    resolution:
      'Your bending snowballs ride the swirling gusts cleanly past the surprised aurora keeper.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 late S Curve goals against swirling aurora winds.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    swirlingWind: true,
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'NEON GLOW IN THE DARK',
    speaker: 'WINGMAN',
    banter:
      'Track the luminous 2X ring in the blackout and thread two glowing goals right through!',
    resolution:
      'Two bright golden flashes light the whole arena as the aurora ribbons ripple overhead.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the glowing 2X ring in blackout.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
  },
  {
    title: 'MAGNETIC CAVERN SQUALL',
    speaker: 'STRIKER',
    banter:
      'Power surges dimmed the ice cavern and stirred swirling gusts, so curl three goals home!',
    resolution:
      'Glowing tracks streak through the crystal darkness and slam cleanly into the rippled mesh.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals in blackout with swirling gusts.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 19,
  },
  {
    title: 'GLOWING S CURVE DANCE',
    speaker: 'WINGMAN',
    banter:
      'Watch the glowing keeper gloves in the dark and bend two electric S curves past them!',
    resolution:
      'Spectators wave glowing lanterns in awe as your neon curve dances across the goal line.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals in Floodlight Blackout.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 17,
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'AURORA LANTERN TARGETS',
    speaker: 'STRIKER',
    banter:
      'Shatter both glowing top corner aurora lanterns to brighten the blackout stadium for everyone!',
    resolution:
      'Twin lantern bursts rain teal and gold sparks across the pitch as fans roar wildly.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner aurora lanterns in Floodlight Blackout.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    blackoutGlow: true,
    ornamentOverride: 'aurora_lanterns',
  },
  {
    title: 'SHIFTING MAGNETIC VORTEX',
    speaker: 'WINGMAN',
    banter:
      'The swirling wind flips fast mid flight now, so use midair nudges for three S curves!',
    resolution:
      'Your nimble midair adjustments tame the magnetic vortex and win applause from every tier.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals against swirling shifting gusts.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 20,
    hazardsOverride: {droneCount: 1, wallCount: 2},
  },
  {
    title: 'LIGHTNING TRAIL POWER SHOTS',
    speaker: 'STRIKER',
    banter:
      'Blast four 85%+ rockets through the blackout so our glowing trail cuts straight through!',
    resolution:
      'Four blazing streaks illuminate the frozen turf like shooting stars across midnight ice.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power strikes in Floodlight Blackout.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    blackoutGlow: true,
  },
  {
    title: 'MIDNIGHT GLOW ONE TWO',
    speaker: 'WINGMAN',
    banter:
      'Follow my bright jersey glow in the dark and combine for three electric Hero Assists!',
    resolution:
      'Three luminous pass and volley strikes slice right through the swirling midnight storm.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals in Floodlight Blackout.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'royal_aurora_mage',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'AURORA STORM MID BOSS',
    speaker: 'STRIKER',
    banter:
      'The Cyber Snow Robot thrives in neon blackouts, so scramble him with three late S curves!',
    resolution:
      'Your swirling glow trail short circuits his scanner as the northern lights blaze brighter.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals in blackout and swirling wind vs Cyber Snow Robot.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 21,
    hazardsOverride: {droneCount: 2, giantSnowball: true},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'NEON RING IN THE STORM',
    speaker: 'WINGMAN',
    banter:
      'Gusts keep twisting every arc, so thread three glowing shots through the moving 2X ring!',
    resolution:
      'Three radiant gold ring bursts echo beneath the pulsing violet aurora curtains.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the 2X ring in blackout and swirling wind.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 20,
  },
  {
    title: 'BLACKOUT VOLLEY FIREWORKS',
    speaker: 'STRIKER',
    banter:
      'Spot the glowing airborne snowball and smash three acrobatic bicycle volleys in the dark!',
    resolution:
      'Glowing gold arcs soar off your boots and light up the cheering dark grandstands.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals in Floodlight Blackout.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
    blackoutGlow: true,
  },
  {
    title: 'UNBROKEN NORTHERN STREAK',
    speaker: 'WINGMAN',
    banter:
      'The magnetic storm is peaking now, so bury four straight goals without a single miss!',
    resolution:
      'Four luminous goals in a row calm the roaring stadium under shimmering emerald ribbons.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row in Floodlight Blackout and swirling wind.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 21,
  },
  {
    title: 'LATE BEND NEON GAUNTLET',
    speaker: 'STRIKER',
    banter:
      'Wall, drone, and swirling wind all strike together, so whip three fearless S curves inside!',
    resolution:
      'Your glowing ribbon weaves around every obstacle like pure lightning across the snow.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 late S Curve goals in blackout and swirling wind.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 22,
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
  },
  {
    title: 'CLEAN GLOWING WOODWORK',
    speaker: 'WINGMAN',
    banter:
      'The glowing posts shine like beacons, so bury four spotless shots without hitting iron!',
    resolution:
      'Four crisp swishes keep your momentum roaring straight into the Midnight Lights climax.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 clean goals in blackout with zero woodwork hits.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 19,
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'MAGNETIC STORM SURGE',
    speaker: 'STRIKER',
    banter:
      'Swirling gusts hit peak speed in the dark, so curve four fearless shots into goal!',
    resolution:
      'Neon sparks trail off the back net as the aurora storm reaches breathtaking brilliance.',
    objType: 'curve_goals',
    target: 4,
    objText: 'Score 4 curved glow trail goals in blackout and swirling wind.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'royal_aurora_mage',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 22,
    hazardsOverride: {droneCount: 2, giantSnowball: true},
  },
  {
    title: 'AURORA FIREBALL BLAZE',
    speaker: 'WINGMAN',
    banter:
      'Ignite Fireball Fever inside the blackout and blast two glowing rockets through their wall!',
    resolution:
      'Blazing flames illuminate the entire frozen bowl as the rival candy wall shatters apart.',
    objType: 'fireball_blasts',
    target: 2,
    objText: 'Ignite Fireball Fever and score 2 blast goals in Floodlight Blackout.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    bossArchetypeOverride: 'wall_commander',
    blackoutGlow: true,
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'LANTERN SHATTER OVERDRIVE',
    speaker: 'STRIKER',
    banter:
      'Shatter both glowing corner aurora lanterns against swirling gusts to restore arena power!',
    resolution:
      'Both lanterns burst in dazzling teal flames just as the stadium generators hum back online.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both glowing top corner lanterns in swirling wind.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 21,
    ornamentOverride: 'aurora_lanterns',
  },
  {
    title: 'CYBER NEON BLACKOUT STREAK',
    speaker: 'WINGMAN',
    banter:
      'One final four goal streak in total darkness before the Midnight Northern Lights Finale!',
    resolution:
      'Four glowing finishes stun the neon dome crowd and set up an unforgettable showdown.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row in Floodlight Blackout.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 20,
  },
  {
    title: 'MIDNIGHT NORTHERN LIGHTS FINALE',
    speaker: 'STRIKER',
    banter:
      'Bend three late S curves in Floodlight Blackout and swirling wind to conquer the storm!',
    resolution:
      'The floodlights flare back to life under cheering skies as you master the northern lights!',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals in blackout and swirling wind to win Season 14.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 22,
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
  },
];

// ============================================================================
// SEASON 15: RESCUING YOUR TEAMMATE (S15E01 to S15E20)
// ============================================================================

const SEASON_15_BEATS: readonly RawRealmThreeBeat[] = [
  // ACT I: STARTING OUT (E01 to E05) — Wingman stranded in snowdrift!
  {
    title: 'STRANDED IN THE SNOWDRIFT',
    speaker: 'STRIKER',
    banter:
      'A giant drift trapped my Wingman outside town, so I must hold the lead solo!',
    resolution:
      'Three brave solo miracles keep our semifinal ticket safe while rescue crews dig through snow.',
    objType: 'solo_miracle_shots',
    target: 3,
    objText: 'Score 3 solo miracle goals: Top Bin, Volley, S Curve, or 85%+ Power.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    wingmanStranded: true,
  },
  {
    title: 'HOLDING THE LINE ALONE',
    speaker: 'STRIKER',
    banter:
      'No partner on the flank today, so unleash three solo 85%+ power strikes into mesh!',
    resolution:
      'Your fierce solo strikes echo down the valley as your Wingman radios that he is okay.',
    objType: 'power_strikes',
    target: 3,
    objText: 'Score 3 solo high speed 85%+ power strikes.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    wingmanStranded: true,
  },
  {
    title: 'SOLO VOLLEY LIFELINE',
    speaker: 'STRIKER',
    banter:
      'Every rival expects me to fold alone, so crush three solo bicycle volleys right now!',
    resolution:
      'Three daring overhead volleys keep the scoreboard ahead while snowplows clear the ridge.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 solo Bicycle Volley goals.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    wingmanStranded: true,
  },
  {
    title: 'RADIO CRACKLE MIRACLES',
    speaker: 'WINGMAN',
    banter:
      'I can hear the crowd over my radio, partner, so bury three solo miracle shots!',
    resolution:
      'Your Wingman cheers through static as your daring solo finishes hold the tournament lead.',
    objType: 'solo_miracle_shots',
    target: 3,
    objText: 'Score 3 solo miracle goals: Top Bin, Volley, S Curve, or 85%+ Power.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'royal_aurora_mage',
    wingmanStranded: true,
  },
  {
    title: 'LONE STRIKER S CURVES',
    speaker: 'STRIKER',
    banter:
      'Three defenders crowd my lane without a partner, so bend three solo S curves inside!',
    resolution:
      'Fans chant both your names loudly while your Wingman digs closer to the cleared road.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 solo S Curve goals around the defense.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    wingmanStranded: true,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10) — Holding the lead solo!
  {
    title: 'SIGNAL FLARE CORNERS',
    speaker: 'STRIKER',
    banter:
      'Shatter both top corner ornaments solo so the rescue team spots our stadium flare!',
    resolution:
      'Golden sparks burst into the twilight sky as rescue sleds race toward the mountain pass.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments solo.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    wingmanStranded: true,
  },
  {
    title: 'SOLO MIRACLE UNDER GUSTS',
    speaker: 'WINGMAN',
    banter:
      'Hang tough through the pass storm, partner, and land four fearless solo miracle strikes!',
    resolution:
      'Four dazzling solo finishes defend our spot at the top of the Aurora League table.',
    objType: 'solo_miracle_shots',
    target: 4,
    objText: 'Score 4 solo miracle goals: Top Bin, Volley, S Curve, or 85%+ Power.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    wingmanStranded: true,
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'ONE MAN ZERO MISS STAND',
    speaker: 'STRIKER',
    banter:
      'With nobody to pass to, every kick must count, so nail four straight without missing!',
    resolution:
      'Four spotless solo strikes keep the rival captain completely silent on the chilly sideline.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 solo goals in a row with zero misses.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
    wingmanStranded: true,
  },
  {
    title: 'THUNDER THROUGH THE DRIFT',
    speaker: 'STRIKER',
    banter:
      'Blast four solo 85%+ power rockets past the wall while my partner fights through snow!',
    resolution:
      'Every booming kick pushes our team closer to the semifinal while the rescue sled arrives.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 solo high speed 85%+ power strikes.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    wingmanStranded: true,
    hazardsOverride: {wallCount: 2, giantSnowball: true},
  },
  {
    title: 'SOLO SEMIFINAL GATEKEEPER',
    speaker: 'STRIKER',
    banter:
      'The Polar Explorer thinks I cannot win solo, so stun him with four miracle goals!',
    resolution:
      'You outplay the charging sweeper all alone as your Wingman radios he broke free!',
    objType: 'solo_miracle_shots',
    target: 4,
    objText: 'Score 4 solo miracle goals against Polar Explorer.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'polar_explorer',
    bossArchetypeOverride: 'sweeper',
    wingmanStranded: true,
    hazardsOverride: {droneCount: 1, giantSnowball: true},
  },
  // ACT III: RISING STAKES (E11 to E15) — Holding on while Wingman races back!
  {
    title: 'HALFWAY BACK FROM THE DRIFT',
    speaker: 'WINGMAN',
    banter:
      'I am out of the snowdrift and sprinting back, so hold the lead with four miracles!',
    resolution:
      'Four bold solo miracles keep the semifinal tied while your partner races down the valley.',
    objType: 'solo_miracle_shots',
    target: 4,
    objText: 'Score 4 solo miracle goals: Top Bin, Volley, S Curve, or 85%+ Power.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'frost_yeti_keeper',
    wingmanStranded: true,
    hazardsOverride: {slidingSnowmenCount: 2, giantSnowball: true},
  },
  {
    title: 'LONE RING PRECISION',
    speaker: 'STRIKER',
    banter:
      'Thread three solo strikes through the moving 2X ring to buy my partner more time!',
    resolution:
      'Three glowing ring bonuses keep the crowd roaring as sled bells ring near the stadium.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 solo goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'royal_aurora_mage',
    wingmanStranded: true,
  },
  {
    title: 'BLACKOUT SOLO MIRACLES',
    speaker: 'STRIKER',
    banter:
      'Even in Floodlight Blackout alone, I will nail four solo miracle shots for my partner!',
    resolution:
      'Luminous arcs cut through the midnight pitch while your Wingman spots the stadium lights.',
    objType: 'solo_miracle_shots',
    target: 4,
    objText: 'Score 4 solo miracle goals in Floodlight Blackout.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    wingmanStranded: true,
  },
  {
    title: 'SOLO VOLLEY LAST STAND',
    speaker: 'STRIKER',
    banter:
      'My legs are heavy from playing solo, so dig deep for three heroic bicycle volleys!',
    resolution:
      'Three unforgettable midair finishes carry the match right to the final tunnel entrance.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 solo Bicycle Volley goals.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    wingmanStranded: true,
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'ONE MATCH UNTIL REUNION',
    speaker: 'WINGMAN',
    banter:
      'I just reached the fjord bridge, so hold strong with four solo miracle shots now!',
    resolution:
      'The tunnel doors burst open at full time as your snow covered Wingman sprints inside!',
    objType: 'solo_miracle_shots',
    target: 4,
    objText: 'Score 4 solo miracle goals to reach the reunion.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    wingmanStranded: true,
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20) — Wingman breaks free & returns for the Finale!
  {
    title: 'FINAL SOLO HOLDING STRIKE',
    speaker: 'STRIKER',
    banter:
      'My partner is lacing up his warm boots right now, so nail four solo miracle goals!',
    resolution:
      'Four electric finishes wrap up your solo stand as your Wingman jogs back onto turf!',
    objType: 'solo_miracle_shots',
    target: 4,
    objText: 'Score 4 solo miracle goals while your Wingman warms up.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'frost_yeti_keeper',
    wingmanStranded: true,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'THE WINGMAN RETURNS',
    speaker: 'WINGMAN',
    banter:
      'I am back on the pitch, partner, so let us celebrate with three Hero Assist goals!',
    resolution:
      'The stadium shakes with roaring cheers as your reunited duo unleashes unstoppable one twos!',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 reunited Wingman Hero Assist goals.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'frost_yeti_keeper',
    wingmanStranded: false,
  },
  {
    title: 'REUNITED ONE TWO MAGIC',
    speaker: 'STRIKER',
    banter:
      'Never playing solo again, partner, so bury three strict Wingman Hero Assists right now!',
    resolution:
      'Three dazzling redirects dismantle the defense and fire up all of Crystal Fjord.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'glacier_ice_cavern',
    goalieSkinId: 'royal_aurora_mage',
    wingmanStranded: false,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'BROTHERS OF THE GLACIER',
    speaker: 'WINGMAN',
    banter:
      'One clean four goal streak together punches our ticket to the Polar Explorer Boss Finale!',
    resolution:
      'Four flawless goals together send electric energy surging across the frozen championship bowl.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row together with zero misses.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    wingmanStranded: false,
    forceWind: true,
    windStrength: 19,
  },
  {
    title: 'POLAR EXPLORER BOSS FINALE',
    speaker: 'WINGMAN',
    banter:
      'We survived the glacier together, so score five goals past the Polar Explorer Boss now!',
    resolution:
      'You conquer the Polar Explorer Boss together, lift the Fjord Crown, and claim 150 gold!',
    objType: 'boss_goals',
    target: 5,
    objText: 'Score 5 goals against the Polar Explorer Boss to win Realm III.',
    stadiumId: 'twilight_northern_aurora',
    goalieSkinId: 'polar_explorer',
    bossArchetypeOverride: 'sweeper',
    wingmanStranded: false,
    forceWind: true,
    windStrength: 20,
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
    promotionBonusGold: 150,
    promotionBonusLabel: 'BONUS CHEST',
  },
];

const REALM_THREE_ALL_BEATS: Readonly<
  Record<number, readonly RawRealmThreeBeat[]>
> = {
  11: SEASON_11_BEATS,
  12: SEASON_12_BEATS,
  13: SEASON_13_BEATS,
  14: SEASON_14_BEATS,
  15: SEASON_15_BEATS,
};

/**
 * Returns the full canonical Realm III (Seasons 11 to 15) story beat & custom
 * story matched objective metadata for episodes S11E01 through S15E20,
 * sanitized to guarantee zero hyphens, dashes, or asterisks.
 */
export function getRealmThreeEpisodeStoryMeta(
  season: number,
  episode: number,
): CareerEpisodeStoryMeta | null {
  const arc = REALM_THREE_SEASONS[season];
  const beats = REALM_THREE_ALL_BEATS[season];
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
    bossArchetypeOverride: raw.bossArchetypeOverride,
    ornamentOverride: raw.ornamentOverride,
    forceWind: raw.forceWind,
    windStrength: raw.windStrength,
    hazardsOverride: raw.hazardsOverride,
    preferredLanesOverride: raw.preferredLanesOverride,
    ferryTimerSec: raw.ferryTimerSec,
    noAimPreview: raw.noAimPreview,
    blackoutGlow: raw.blackoutGlow,
    swirlingWind: raw.swirlingWind,
    wingmanStranded: raw.wingmanStranded,
    promotionBonusGold: raw.promotionBonusGold,
    promotionBonusLabel: raw.promotionBonusLabel
      ? sanitizeStoryText(raw.promotionBonusLabel)
      : undefined,
  };
}
