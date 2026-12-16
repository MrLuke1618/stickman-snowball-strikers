// ============================================================================
// SESSION 4B-4: REALM IV (2027 TIMEKEEPER CITADEL) SERIAL DRAMA & SAGA FINALE
// Seasons 16 to 20 • 100 Sequential Chronological Episodes (S16E01 to S20E20)
// Completes ALL 20 Seasons / 400 Bespoke Sequential Career Episodes!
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
  SagaFinaleRewardsSpec,
  sanitizeStoryText,
  StoryBanterSpeaker,
} from './RealmOneStoryData';

interface RawRealmFourBeat {
  title: string;
  speaker: StoryBanterSpeaker;
  banter: string;
  resolution: string;
  objType: CareerEpisodeStoryMeta['objectiveType'];
  target: number;
  objText: string;
  hudPrefixOverride?: string;
  stadiumId?: string;
  goalieSkinId?: string;
  bossArchetypeOverride?: CareerBossArchetype;
  ornamentOverride?: string;
  forceWind?: boolean;
  windStrength?: number;
  hazardsOverride?: Partial<CareerEpisodeHazardProfile>;
  preferredLanesOverride?: readonly CareerLaneId[];
  noAimPreview?: boolean;
  blackoutGlow?: boolean;
  swirlingWind?: boolean;
  clockGearMode?: boolean;
  comebackDeficit?: number;
  promotionBonusGold?: number;
  promotionBonusLabel?: string;
  sagaFinaleRewards?: SagaFinaleRewardsSpec;
}

// ============================================================================
// 5 REALM IV SEASON PLOT ARCS (2027 TIMEKEEPER CITADEL)
// ============================================================================

export const REALM_FOUR_SEASONS: Readonly<Record<number, RealmSeasonArc>> = {
  16: {
    season: 16,
    plotTitle: 'THE BROKEN NEW YEAR CLOCK',
    synopsis:
      'Inside the 2027 Citadel, the giant clocktower freezes at 11:58 PM until your corner shots restart every frozen gear.',
  },
  17: {
    season: 17,
    plotTitle: 'FACING YOUR GREEDY TWIN',
    synopsis:
      'An alternate timeline version of yourself chased solo fame and abandoned his Wingman, challenging your duo to prove teamwork wins.',
  },
  18: {
    season: 18,
    plotTitle: 'THE WORLD WHERE YOU QUIT',
    synopsis:
      'A timeline trial shows what happens if you quit after Season 1, testing your nerve in 0 to 2 comebacks.',
  },
  19: {
    season: 19,
    plotTitle: 'THE BLACKOUT FINAL MATCH',
    synopsis:
      'A massive Citadel power surge disables high tech gear, taking you back to pure curve feel like your Season 5 boots.',
  },
  20: {
    season: 20,
    plotTitle: 'THE 2027 KEEPER OF TIME',
    synopsis:
      'Twenty seasons of growth lead to the Eternal 2027 Citadel showdown against the 2027 Golden Champion Timekeeper Boss.',
  },
};

// ============================================================================
// SEASON 16: THE BROKEN NEW YEAR CLOCK (S16E01 to S16E20)
// ============================================================================

const SEASON_16_BEATS: readonly RawRealmFourBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'FROZEN AT ELEVEN FIFTY EIGHT',
    speaker: 'WINGMAN',
    banter:
      'The giant Citadel clocktower froze at 11:58 PM, so shatter two corner targets to start the gears!',
    resolution:
      'A heavy brass gear groans back to life inside the shining 2027 clocktower.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner targets to unlock the frozen clock gears.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    ornamentOverride: 'twin_golden_bells_2027',
    clockGearMode: true,
  },
  {
    title: 'FIRST GOLDEN PENDULUM RING',
    speaker: 'TIMEKEEPER',
    banter:
      'Every moving 2X ring spins a rusted spring, so thread two clean shots right through!',
    resolution:
      'Two bright chimes shake frost off the golden pendulum as the minute hand twitches.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring to wind the clock.',
    hudPrefixOverride: 'CLOCK RINGS',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    clockGearMode: true,
  },
  {
    title: 'UPPER TOWER BELL GEARS',
    speaker: 'STRIKER',
    banter:
      'Hit two top corner bells under the gold floodlights and free the main spring wheel!',
    resolution:
      'Golden sparks shower the stone courtyard while the clocktower ticks one notch closer.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner bells to free the tower gears.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
    ornamentOverride: 'twin_golden_bells_2027',
    clockGearMode: true,
  },
  {
    title: 'NEON CHRONOMETER RING',
    speaker: 'WINGMAN',
    banter:
      'Thread three sharp strikes through the moving 2X ring to wake the Citadel chime relays!',
    resolution:
      'Three crisp ring hits light up the giant clock face across the whole arena.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    hudPrefixOverride: 'CLOCK RINGS',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    clockGearMode: true,
  },
  {
    title: 'TRIPLE GEAR RESTART',
    speaker: 'STRIKER',
    banter:
      'Top corner targets keep refilling here, so shatter three ornaments to restart the outer cog!',
    resolution:
      'Three ringing bursts wake the outer bronze cog and warm the chilly midnight plaza.',
    objType: 'shatter_ornaments',
    target: 3,
    objText: 'Shatter 3 top corner targets to restart the clock gears.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
    ornamentOverride: 'championship_trophies_2027',
    clockGearMode: true,
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'SWINGING RING MOMENTUM',
    speaker: 'WINGMAN',
    banter:
      'The ring moves quicker under these floodlights, so slot three timely shots straight inside!',
    resolution:
      'The stadium stands erupt as the frozen minute hand inches nearer to eleven fifty nine.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    hudPrefixOverride: 'CLOCK RINGS',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'midnight_ninja_keeper',
    hazardsOverride: {droneCount: 1, giantSnowball: true},
    clockGearMode: true,
  },
  {
    title: 'CURVING PAST CLOCK GUARDS',
    speaker: 'STRIKER',
    banter:
      'Mechanical walls block the lower tower, so shatter three top corner targets above them!',
    resolution:
      'Your high corner strikes clear every wall and unlock the glowing brass flywheel.',
    objType: 'shatter_ornaments',
    target: 3,
    objText: 'Shatter 3 top corner targets above the Citadel wall.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {wallCount: 2, droneCount: 1},
    ornamentOverride: 'crown_jewels',
    clockGearMode: true,
  },
  {
    title: 'DOUBLE RING CALIBRATION',
    speaker: 'TIMEKEEPER',
    banter:
      'Show steady rhythm by threading three moving 2X rings through this swirling night breeze!',
    resolution:
      'Every golden chime echoes cleanly through the Citadel while the frozen gears spin smoothly.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring in wind.',
    hudPrefixOverride: 'CLOCK RINGS',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    forceWind: true,
    windStrength: 17,
    clockGearMode: true,
  },
  {
    title: 'TEAMWORK ON THE BELL DECK',
    speaker: 'WINGMAN',
    banter:
      'Feed me three rapid passes so our quick one twos shake loose the inner springs!',
    resolution:
      'Three snappy team finishes loosen thick icicles clinging to the great midnight bell.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals to loosen the bell springs.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
    clockGearMode: true,
  },
  {
    title: 'WARDEN OF THE FROZEN GEAR',
    speaker: 'TIMEKEEPER',
    banter:
      'Beat the Cyber Snow Robot by shattering three corner targets to reach eleven fifty nine!',
    resolution:
      'The great clock clicks forward to eleven fifty nine as golden fireworks flash overhead.',
    objType: 'shatter_ornaments',
    target: 3,
    objText: 'Shatter 3 top corner targets against the Cyber Snow Robot.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {droneCount: 2, giantSnowball: true},
    ornamentOverride: 'twin_golden_bells_2027',
    clockGearMode: true,
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'RINGING THE CHIME HALL',
    speaker: 'STRIKER',
    banter:
      'Only one minute remains on the clock, so thread three moving 2X rings with precision!',
    resolution:
      'Golden ripples sweep down the palace colonnade as the tower chimes warm up.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    hudPrefixOverride: 'CLOCK RINGS',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    clockGearMode: true,
  },
  {
    title: 'FOUR CORNERS OF TIME',
    speaker: 'WINGMAN',
    banter:
      'The big central gear needs heavy sparks, so shatter four top corner targets cleanly!',
    resolution:
      'Four bursts of golden sparks send the giant Citadel gear spinning at full speed.',
    objType: 'shatter_ornaments',
    target: 4,
    objText: 'Shatter 4 top corner targets to spin the central gear.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
    ornamentOverride: 'crown_jewels',
    clockGearMode: true,
  },
  {
    title: 'CHRONO RING OVERDRIVE',
    speaker: 'STRIKER',
    banter:
      'Drones patrol the night dome, so slip three curved goals straight through the 2X ring!',
    resolution:
      'Your curving shots dance past the drones and lock every ring circuit into green.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring past drones.',
    hudPrefixOverride: 'CLOCK RINGS',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {droneCount: 2, wallCount: 2},
    clockGearMode: true,
  },
  {
    title: 'AERIAL BELL STRIKER',
    speaker: 'WINGMAN',
    banter:
      'Hammer three bicycle volleys beneath the golden tower lights to charge the midnight chime!',
    resolution:
      'Each soaring volley sends a bright golden wave racing up the tall clocktower spire.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals to charge the tower.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    clockGearMode: true,
  },
  {
    title: 'CLEAN TICKING RHYTHM',
    speaker: 'TIMEKEEPER',
    banter:
      'True precision never rattles the frame, so place four spotless goals with zero clangs!',
    resolution:
      'Four silent swishes keep the delicate clockwork ticking cleanly toward New Year midnight.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 clean goals with zero crossbar or post hits.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    clockGearMode: true,
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'FINAL FOUR TOWER GEARS',
    speaker: 'STRIKER',
    banter:
      'Four locked gears still guard the midnight chime, so smash four top corner targets now!',
    resolution:
      'Every gear clicks into alignment as the whole 2027 Citadel glows like sunlight.',
    objType: 'shatter_ornaments',
    target: 4,
    objText: 'Shatter 4 top corner targets to unlock the final gears.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    ornamentOverride: 'championship_trophies_2027',
    hazardsOverride: {wallCount: 2, droneCount: 1},
    clockGearMode: true,
  },
  {
    title: 'MIDNIGHT RING GAUNTLET',
    speaker: 'WINGMAN',
    banter:
      'Thread four crisp goals through the moving 2X ring to power the final countdown!',
    resolution:
      'Four echoing chimes thrill the grandstands as the second hand begins its final climb.',
    objType: 'ring_goals',
    target: 4,
    objText: 'Score 4 goals through the moving 2X ring.',
    hudPrefixOverride: 'CLOCK RINGS',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    forceWind: true,
    windStrength: 18,
    clockGearMode: true,
  },
  {
    title: 'FIREBALL THROUGH THE FROST',
    speaker: 'STRIKER',
    banter:
      'Ignite Fireball Fever and blast two blazing goals to melt the last ice lock!',
    resolution:
      'Molten gold sparks clear the frozen lock and leave the clocktower humming with power.',
    objType: 'fireball_blasts',
    target: 2,
    objText: 'Ignite Fireball Fever and score 2 blast goals.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {wallCount: 3, droneCount: 1},
    clockGearMode: true,
  },
  {
    title: 'SECONDS BEFORE TWELVE',
    speaker: 'WINGMAN',
    banter:
      'Ten seconds left on the frozen dial, so bury four straight goals with zero misses!',
    resolution:
      'Your cool four goal streak brings the entire Citadel crowd to its feet in excitement.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    clockGearMode: true,
  },
  {
    title: 'THE NEW YEAR CLOCK RESTARTS',
    speaker: 'TIMEKEEPER',
    banter:
      'Shatter four top corner bells past the Golden Champion to restart the 2027 Citadel Clock!',
    resolution:
      'The giant clocktower strikes freely again while golden fireworks roar across the Citadel sky!',
    objType: 'shatter_ornaments',
    target: 4,
    objText: 'Shatter 4 top corner bells to restart the 2027 Citadel Clock.',
    hudPrefixOverride: 'GEARS UNLOCKED',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
    ornamentOverride: 'twin_golden_bells_2027',
    hazardsOverride: {droneCount: 2, giantSnowball: true},
    clockGearMode: true,
  },
];

// ============================================================================
// SEASON 17: FACING YOUR GREEDY TWIN (S17E01 to S17E20)
// ============================================================================

const SEASON_17_BEATS: readonly RawRealmFourBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'MIRROR FROM ANOTHER TIMELINE',
    speaker: 'GREEDY TWIN',
    banter:
      'I dumped my Wingman for solo fame, so try beating me with team passes only!',
    resolution:
      'Your twin scowls as two slick Hero Assists outscore his selfish solo highlights.',
    objType: 'strict_wingman_only',
    target: 2,
    objText: 'Score 2 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  {
    title: 'NO ROOM FOR SELFISH PLAY',
    speaker: 'WINGMAN',
    banter:
      'He forgot who passed him the ball in Season 1, so link up twice right now!',
    resolution:
      'Two silky one touch volleys remind the neon crowd why true partners never quit.',
    objType: 'strict_wingman_only',
    target: 2,
    objText: 'Score 2 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
  },
  {
    title: 'SOLO FAME VERSUS TEAMWORK',
    speaker: 'GREEDY TWIN',
    banter:
      'Sharing the spotlight is for rookies, and my solo stats already crush your little duo!',
    resolution:
      'Three selfless Wingman redirects leave your rival twin speechless beside the touchline.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals to answer your Greedy Twin.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
  },
  {
    title: 'PASS PAST THE EGO',
    speaker: 'STRIKER',
    banter:
      'Every solo shot plays into his game, so thread three strict passes straight to my partner!',
    resolution:
      'Your quick passing triangle slices past every defender while the Greedy Twin mutters angrily.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'CROWD CHANTS FOR THE DUO',
    speaker: 'WINGMAN',
    banter:
      'Listen to the grandstands cheering our passes, so bury three more Hero Assists together!',
    resolution:
      'Fans wave twin banners proudly while your alternate twin realizes solo glory feels lonely.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'BROKEN MIRROR PASSING',
    speaker: 'GREEDY TWIN',
    banter:
      'You cannot survive without passing, so let us see three strict combos past this wall!',
    resolution:
      'Your Wingman hammers three instant volleys around the wall and steals every headline.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'TRUST BEATS SPOTLIGHT',
    speaker: 'STRIKER',
    banter:
      'My twin traded his best friend for trophies, so prove our bond with three crisp assists!',
    resolution:
      'Three seamless combinations light up the scoreboard and warm every fan in the stadium.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
  },
  {
    title: 'WINDY FLANK COMBINATION',
    speaker: 'WINGMAN',
    banter:
      'Crosswind pushes long shots wide, so pass through my ring three times for clean volleys!',
    resolution:
      'Your short passes beat the fierce breeze while your rival twin keeps missing solo blasts.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals in wind.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
    forceWind: true,
    windStrength: 18,
  },
  {
    title: 'NO SOLO SHORTCUTS',
    speaker: 'GREEDY TWIN',
    banter:
      'Fine, keep sharing your goals, because three strict combos will never beat my highlight reel!',
    resolution:
      'Your Wingman hits a diving header off your third pass that tops every replay chart.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {droneCount: 2, giantSnowball: true},
  },
  {
    title: 'TWIN RIVALRY MID BOSS',
    speaker: 'STRIKER',
    banter:
      'The Greedy Twin hired the Cyber Snow Robot, so scramble his scanner with three strict assists!',
    resolution:
      'Every pass scrambles the robot tracking and hands your Greedy Twin his first major defeat.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals vs Cyber Snow Robot.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'EMPTY TROPHY SHELF',
    speaker: 'WINGMAN',
    banter:
      'His trophy case is huge yet nobody cheers him, so show real heart with three assists!',
    resolution:
      'Even rival supporters applaud as you share a joyful high five after the third goal.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  {
    title: 'SHARP ANGLES FOR TWO',
    speaker: 'STRIKER',
    banter:
      'Bend three curved goals from every lane so the defense never knows who will shoot!',
    resolution:
      'Your balanced attack keeps the keeper guessing while your Greedy Twin starts paying attention.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes: Left, Center, and Right.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
  },
  {
    title: 'ONE TOUCH PRECISION TEST',
    speaker: 'GREEDY TWIN',
    banter:
      'Maybe your partner really is fast, so land four strict Hero Assists right in front of me!',
    resolution:
      'Four electric one touch finishes leave your Greedy Twin quietly admiring your chemistry.',
    objType: 'strict_wingman_only',
    target: 4,
    objText: 'Score 4 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {wallCount: 2, giantSnowball: true},
  },
  {
    title: 'ZERO MISS PARTNERSHIP',
    speaker: 'WINGMAN',
    banter:
      'Let us stay spotless under the Citadel lights with four straight goals and zero misses!',
    resolution:
      'Four calm finishes push your duo cleanly ahead on the Season 17 rivalry scoreboard.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  {
    title: 'WHAT HE LEFT BEHIND',
    speaker: 'STRIKER',
    banter:
      'Remind him how good true teamwork feels by burying four strict Wingman Hero Assists!',
    resolution:
      'For the first time, your Greedy Twin looks down at his empty bench with real regret.',
    objType: 'strict_wingman_only',
    target: 4,
    objText: 'Score 4 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    forceWind: true,
    windStrength: 17,
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'NEON SHOWDOWN FOR TWO',
    speaker: 'GREEDY TWIN',
    banter:
      'One last chance to prove solo fame is wrong, so beat this defense with four strict assists!',
    resolution:
      'Four dazzling redirects rock the neon dome as your twin finally drops his stubborn smirk.',
    objType: 'strict_wingman_only',
    target: 4,
    objText: 'Score 4 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {droneCount: 2, wallCount: 2},
  },
  {
    title: 'GOLDEN RING TEAM RHYTHM',
    speaker: 'WINGMAN',
    banter:
      'Thread three moving 2X rings cleanly so we keep our momentum blazing for the finale!',
    resolution:
      'Three sparkling ring bonuses fire up the grandstands as the championship whistle approaches.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
  },
  {
    title: 'PASSES THROUGH THE STORM',
    speaker: 'STRIKER',
    banter:
      'Even with swirling wind and drones, connect for four strict Wingman Hero Assist goals!',
    resolution:
      'Your unstoppable teamwork slices straight through every hazard without losing a single beat.',
    objType: 'strict_wingman_only',
    target: 4,
    objText: 'Score 4 strict Wingman Hero Assist goals in wind.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
    forceWind: true,
    windStrength: 19,
    hazardsOverride: {droneCount: 1, giantSnowball: true},
  },
  {
    title: 'HONEST RESPECT AT LAST',
    speaker: 'GREEDY TWIN',
    banter:
      'I almost forgot how fun playing together was, so bring your very best assists tonight!',
    resolution:
      'Your Greedy Twin claps warmly and promises to find his own Wingman back home.',
    objType: 'wingman_assists',
    target: 4,
    objText: 'Score 4 Wingman Hero Assist goals.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
  },
  {
    title: 'TEAMWORK CONQUERS GREED FINALE',
    speaker: 'WINGMAN',
    banter:
      'Outscore the Greedy Twin forever with four strict Hero Assists against the Golden Champion!',
    resolution:
      'Your Greedy Twin shakes both your hands warmly and fades home ready to be a teammate again!',
    objType: 'strict_wingman_only',
    target: 4,
    objText: 'Score 4 strict Wingman Hero Assist goals to win Season 17.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
  },
];

// ============================================================================
// SEASON 18: THE WORLD WHERE YOU QUIT (S18E01 to S18E20)
// ============================================================================

const SEASON_18_BEATS: readonly RawRealmFourBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'THE BROKEN WINDOW TIMELINE',
    speaker: 'TIMEKEEPER',
    banter:
      'See this empty pitch where you quit after Miller broken window, now rally from 0 to 2!',
    resolution:
      'Three pure curved goals with zero misses erase the empty timeline and restore the cheering crowd.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'midnight_ninja_keeper',
    comebackDeficit: 2,
  },
  {
    title: 'NEVER WALK AWAY',
    speaker: 'STRIKER',
    banter:
      'Giving up after Season 1 would have cost us everything, so bend three straight comeback curves!',
    resolution:
      'You flip the 0 to 2 scoreboard to a 3 to 2 win with spotless curved strikes.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    comebackDeficit: 2,
  },
  {
    title: 'MILLER EMPTY GREENHOUSE',
    speaker: 'WINGMAN',
    banter:
      'In this timeline nobody repaid Old Man Miller, so curl three pure shots without missing!',
    resolution:
      'Golden light fills the dark vision as your comeback proves you always keep your word.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    comebackDeficit: 2,
  },
  {
    title: 'PURE CURVE DISCIPLINE',
    speaker: 'STRIKER',
    banter:
      'No sloppy blasts allowed here, so bend three crisp curved goals past the sliding defense!',
    resolution:
      'Every curved finish reminds you how much practice turned one mistake into a dream.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 pure curved goals past the Citadel defense.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'FIRST TIMELINE REWRITTEN',
    speaker: 'WINGMAN',
    banter:
      'Down 0 to 2 in the dark, stay calm and bend three pure curves with zero misses!',
    resolution:
      'Three unstoppable curves turn defeat into joy and shatter the first gloom illusion.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    comebackDeficit: 2,
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'THE BUS WE ALMOST MISSED',
    speaker: 'STRIKER',
    banter:
      'If we quit in Season 1 we never rode that mountain bus, so win from 0 to 2!',
    resolution:
      'Your spotless 3 to 2 comeback brings back vivid memories of every away cup mile.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    hazardsOverride: {slidingSnowmenCount: 2, giantSnowball: true},
    comebackDeficit: 2,
  },
  {
    title: 'KEEPING LEO DREAM ALIVE',
    speaker: 'WINGMAN',
    banter:
      'Young Leo from Season 3 never got his chance if we quit, so rally from 0 to 2!',
    resolution:
      'Three gleaming curved strikes roar through the net and protect every kid who believed in you.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    comebackDeficit: 2,
  },
  {
    title: 'UNBROKEN WILL STREAK',
    speaker: 'STRIKER',
    banter:
      'Not one miss or hesitation now, so lock in four straight goals under bright neon lights!',
    resolution:
      'Four clinical kicks silence every doubt inside the Timekeeper mirror chamber.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
  },
  {
    title: 'S CURVE AGAINST DOUBT',
    speaker: 'WINGMAN',
    banter:
      'Wall and drone guard the box, so whip three fearless S curves straight into the corners!',
    resolution:
      'Your double bends paint electric arcs across the stadium and lift every teammate spirit.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals past the defense.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'midnight_ninja_keeper',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'MIDPOINT COMEBACK TRIAL',
    speaker: 'TIMEKEEPER',
    banter:
      'Down 0 to 2 against the Cyber Snow Robot, prove your resolve with three pure curves!',
    resolution:
      'Three spotless curved strikes flip the match to 3 to 2 and earn the Timekeeper nod.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {droneCount: 1, wallCount: 2},
    comebackDeficit: 2,
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'SAVING CLARA BAKERY AGAIN',
    speaker: 'STRIKER',
    banter:
      'Without us Grandma Clara bakery closed in Season 6, so win this 0 to 2 comeback!',
    resolution:
      'Three sweet curved finishes turn 0 to 2 into 3 to 2 and keep the bakery glowing.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    comebackDeficit: 2,
  },
  {
    title: 'CROSSWIND COMEBACK NERVE',
    speaker: 'WINGMAN',
    banter:
      'Howling wind cannot make us quit now, so rally from 0 to 2 with pure curves!',
    resolution:
      'You read every gust cleanly and complete another flawless 3 to 2 comeback victory.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit in wind with 3 pure curved goals.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
    forceWind: true,
    windStrength: 18,
    comebackDeficit: 2,
  },
  {
    title: 'SPOTLESS GLASS MEMORY',
    speaker: 'STRIKER',
    banter:
      'Remember Old Man Miller whistle from Season 12 and land four clean goals off the woodwork!',
    resolution:
      'Not a single post rings out as your pure accuracy honors every lesson you learned.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
  },
  {
    title: 'NO SECOND CHANCES MISSED',
    speaker: 'WINGMAN',
    banter:
      'Zero misses allowed from 0 to 2 down, so curve three pure strikes past the rolling drift!',
    resolution:
      'Your nerves hold rock steady as the giant scoreboard flashes 3 to 2 in bright gold.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    hazardsOverride: {giantSnowball: true, droneCount: 1},
    comebackDeficit: 2,
  },
  {
    title: 'THE FERRY WE CAUGHT',
    speaker: 'STRIKER',
    banter:
      'If we quit early we never crossed Crystal Fjord, so curl four pure shots without missing!',
    resolution:
      'Four consecutive goals shine brightly and tear down the last shadow of regret.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'PRESSURE AT TWO GOALS DOWN',
    speaker: 'TIMEKEEPER',
    banter:
      'Stand tall down 0 to 2 under neon lights and land three pure curves without missing!',
    resolution:
      'Your fearless precision turns a tough 0 to 2 hole into a thrilling 3 to 2 win.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {wallCount: 2, droneCount: 1},
    comebackDeficit: 2,
  },
  {
    title: 'CURVING BACK FROM ZERO',
    speaker: 'WINGMAN',
    banter:
      'Every setback only made our curve sharper, so show three pure comeback goals right now!',
    resolution:
      'Three silky curlers erase the deficit cleanly and rally the whole Citadel behind you.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    forceWind: true,
    windStrength: 17,
    comebackDeficit: 2,
  },
  {
    title: 'FOUR STRAIGHT BELIEVER',
    speaker: 'STRIKER',
    banter:
      'One miss resets everything, so bury four pure curved strikes past this stacked wall!',
    resolution:
      'Four flawless goals prove quitting was never an option for this winter duo.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row with zero misses.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'FINAL DOUBT BEFORE SUNRISE',
    speaker: 'WINGMAN',
    banter:
      'One more 0 to 2 test before the Season 18 Finale, so bend three spotless curves!',
    resolution:
      'You flip 0 to 2 into 3 to 2 effortlessly while golden snow glitters overhead.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    comebackDeficit: 2,
  },
  {
    title: 'WHY WE NEVER QUIT FINALE',
    speaker: 'STRIKER',
    banter:
      'Remember Miller broken window in Season 1, now crush this 0 to 2 comeback with pure curves!',
    resolution:
      'Your flawless comeback shatters the dark timeline forever, proving you were born to play!',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals to win Season 18.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
    comebackDeficit: 2,
  },
];

// ============================================================================
// SEASON 19: THE BLACKOUT FINAL MATCH (S19E01 to S19E20)
// ============================================================================

const SEASON_19_BEATS: readonly RawRealmFourBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'CITADEL POWER SURGE',
    speaker: 'WINGMAN',
    banter:
      'A Citadel surge killed every floodlight and gadget, just like our taped up boots in Season 5!',
    resolution:
      'Glowing gold and cyan trails cut through the blackout as your pure curve feel shines.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals in Floodlight Blackout.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'midnight_ninja_keeper',
    blackoutGlow: true,
    ornamentOverride: 'aurora_lanterns',
  },
  {
    title: 'TAPED BOOTS INSTINCT',
    speaker: 'STRIKER',
    banter:
      'High tech gear is offline, so rely on pure soft finesse curves under 88% power!',
    resolution:
      'Just like Season 5 playoffs, gentle feathered curlers glow brightly across the dark turf.',
    objType: 'finesse_curve',
    target: 3,
    objText: 'Score 3 curved finesse goals under 88% power in blackout.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    blackoutGlow: true,
  },
  {
    title: 'PASSING IN THE DARK',
    speaker: 'WINGMAN',
    banter:
      'Spot my glowing jersey on the flank and combine for three electric blackout Hero Assists!',
    resolution:
      'Three luminous one touch volleys prove teamwork never needs high tech stadium power.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals in Floodlight Blackout.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    blackoutGlow: true,
  },
  {
    title: 'NO TECH PURE FEEL',
    speaker: 'STRIKER',
    banter:
      'Aim preview just flickered out in the surge, so feel three curved goals from memory!',
    resolution:
      'Even with zero aim guide in total blackout, your curve muscle memory stays razor sharp.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals in blackout with no aim preview.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    blackoutGlow: true,
    noAimPreview: true,
  },
  {
    title: 'SEASON FIVE FLASHBACK',
    speaker: 'WINGMAN',
    banter:
      'Remember wrapping tape on your boots back home? Whip two opposite spin S curves now!',
    resolution:
      'Two glowing double bends dance past the keeper and draw roaring cheers in the dark.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals in Floodlight Blackout.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'midnight_ninja_keeper',
    blackoutGlow: true,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'GLOWING GLOVES DUEL',
    speaker: 'STRIKER',
    banter:
      'Track the keeper glowing gloves in the blackout and curl three finesse shots past him!',
    resolution:
      'Soft touch bends leave the diving gloves grasping thin air beneath starry skies.',
    objType: 'finesse_curve',
    target: 3,
    objText: 'Score 3 curved finesse goals under 88% power in blackout.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    blackoutGlow: true,
  },
  {
    title: 'BLACKOUT ONE TWO MAGIC',
    speaker: 'WINGMAN',
    banter:
      'No floodlights and no aim ribbon, so trust my voice and connect for three Hero Assists!',
    resolution:
      'Three fearless dark pitch passes show how deeply you trust each other without gadgets.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals in blackout with no aim preview.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    blackoutGlow: true,
    noAimPreview: true,
  },
  {
    title: 'LANTERN SPARKS IN SURGE',
    speaker: 'STRIKER',
    banter:
      'Shatter both glowing top corner ornaments in the dark so fans can see our comeback!',
    resolution:
      'Twin radiant bursts rain cyan and gold sparks all across the shadowy Citadel pitch.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both glowing top corner ornaments in blackout.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    blackoutGlow: true,
    ornamentOverride: 'aurora_lanterns',
  },
  {
    title: 'BLIND S CURVE MASTER',
    speaker: 'WINGMAN',
    banter:
      'The power grid dropped again, so bend three pure S curves with no aim preview!',
    resolution:
      'Three electric neon arcs weave right around the wall while spectators cheer in amazement.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals in blackout with no aim preview.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
    blackoutGlow: true,
    noAimPreview: true,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'BLACKOUT SURGE MID BOSS',
    speaker: 'STRIKER',
    banter:
      'The Cyber Snow Robot still runs on backup batteries, so beat him with pure curve feel!',
    resolution:
      'Four glowing curlers short circuit his night optics and prove human touch beats cold tech.',
    objType: 'curve_goals',
    target: 4,
    objText: 'Score 4 curved goals in Floodlight Blackout vs Cyber Snow Robot.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    hazardsOverride: {droneCount: 2, giantSnowball: true},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'DARK PITCH RING GLOW',
    speaker: 'WINGMAN',
    banter:
      'Spot that glowing golden 2X ring in the blackout and thread three clean shots through!',
    resolution:
      'Three brilliant golden bursts illuminate the grandstands as the stadium hums with hope.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the glowing 2X ring in blackout.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    blackoutGlow: true,
  },
  {
    title: 'PURE FEEL FINESSE TEST',
    speaker: 'STRIKER',
    banter:
      'Like Season 5 taped boots in the dark, curve four soft finesse goals with no aim preview!',
    resolution:
      'Four feather soft curlers drop cleanly inside the glowing posts without a single gadget.',
    objType: 'finesse_curve',
    target: 4,
    objText: 'Score 4 finesse curves under 88% power in blackout with no aim preview.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
    blackoutGlow: true,
    noAimPreview: true,
  },
  {
    title: 'SWIRLING BLACKOUT GUSTS',
    speaker: 'WINGMAN',
    banter:
      'Cold gusts swirl through the dark arches now, so link up for three clean Hero Assists!',
    resolution:
      'Your quick passes beat the dark crosswind and fire up every fan holding a lantern.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals in blackout and swirling wind.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'cyber_snow_robot',
    blackoutGlow: true,
    swirlingWind: true,
    forceWind: true,
    windStrength: 19,
  },
  {
    title: 'UNSEEN STREAK OF FOUR',
    speaker: 'STRIKER',
    banter:
      'No floodlights and no misses allowed, so lock in four straight glowing goals right now!',
    resolution:
      'Four steady streaks blaze like comets across the midnight field toward the Season 19 climax.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row in Floodlight Blackout.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    blackoutGlow: true,
  },
  {
    title: 'NO GADGETS PURE HEART',
    speaker: 'WINGMAN',
    banter:
      'Even blind in the dark, bend three sharp S curves past the shifting Citadel wall!',
    resolution:
      'Your glowing ribbon curls effortlessly around every defender and thrills the night crowd.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals in blackout with no aim preview.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    blackoutGlow: true,
    noAimPreview: true,
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'GLOWING BOOT MEMORIES',
    speaker: 'STRIKER',
    banter:
      'No aim guide and no high tech boots, just four pure curved goals from pure instinct!',
    resolution:
      'Four luminous curves prove the skill was always in your feet, never in fancy gear.',
    objType: 'curve_goals',
    target: 4,
    objText: 'Score 4 curved goals in blackout with no aim preview.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
    blackoutGlow: true,
    noAimPreview: true,
  },
  {
    title: 'BLACKOUT TEAMWORK CLIMAX',
    speaker: 'WINGMAN',
    banter:
      'From Season 5 taped boots to Citadel blackouts, bury four strict Hero Assists together!',
    resolution:
      'Four roaring pass and volley finishes shake the dark arches like rolling thunder.',
    objType: 'strict_wingman_only',
    target: 4,
    objText: 'Score 4 strict Wingman Hero Assist goals in Floodlight Blackout.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    blackoutGlow: true,
  },
  {
    title: 'BLIND FINESSE SEMIFINAL',
    speaker: 'STRIKER',
    banter:
      'Stay under 88% power with zero aim preview and place four gentle curves inside!',
    resolution:
      'Four velvet finishes glow against the back mesh as backup generators begin to hum.',
    objType: 'finesse_curve',
    target: 4,
    objText: 'Score 4 finesse curves under 88% power in blackout with no aim preview.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    blackoutGlow: true,
    noAimPreview: true,
  },
  {
    title: 'SPARKING THE CITADEL GRID',
    speaker: 'WINGMAN',
    banter:
      'Ignite Fireball Fever inside the dark dome and smash two glowing rockets home!',
    resolution:
      'Blazing flames light every archway as the Citadel readies for the Blackout Final Match.',
    objType: 'fireball_blasts',
    target: 2,
    objText: 'Ignite Fireball Fever and score 2 blast goals in blackout.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    blackoutGlow: true,
    hazardsOverride: {wallCount: 2, droneCount: 2},
  },
  {
    title: 'THE BLACKOUT FINAL MATCH',
    speaker: 'STRIKER',
    banter:
      'Pure curve feel, no aim preview, and total blackout, now win Season 19 with four curves!',
    resolution:
      'All Citadel floodlights blaze back to golden glory as your taped boot heart wins Season 19!',
    objType: 'curve_goals',
    target: 4,
    objText: 'Score 4 curved goals in blackout with no aim preview to win Season 19.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
    blackoutGlow: true,
    noAimPreview: true,
    hazardsOverride: {wallCount: 2, droneCount: 1, giantSnowball: true},
  },
];

// ============================================================================
// SEASON 20: THE 2027 KEEPER OF TIME (S20E01 to S20E20)
// ============================================================================

const SEASON_20_BEATS: readonly RawRealmFourBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'GATES OF THE ETERNAL CITADEL',
    speaker: 'TIMEKEEPER',
    banter:
      'Twenty seasons brought you to my golden gates, so blast four 85%+ rockets to enter!',
    resolution:
      'The towering golden gates swing wide as every past champion cheers from the arches.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power strikes.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
  },
  {
    title: 'ECHOES OF ALPINE SNOW TOWN',
    speaker: 'WINGMAN',
    banter:
      'Honor Season 1 where our story began by burying four spotless goals with zero post hits!',
    resolution:
      'Old Man Miller waves proudly from the royal bleachers as your clean strikes swish home.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 ultra clean goals with zero crossbar or post hits.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  {
    title: 'ECHOES OF TOYMAKER KINGDOM',
    speaker: 'STRIKER',
    banter:
      'Honor Realm II by shattering both gleaming top corner trophies inside the grand arena!',
    resolution:
      'Grandma Clara cheers loudly as golden confetti rains over the smiling Citadel stands.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner championship trophies.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'cyber_snow_robot',
    ornamentOverride: 'championship_trophies_2027',
  },
  {
    title: 'ECHOES OF CRYSTAL FJORD',
    speaker: 'WINGMAN',
    banter:
      'Honor Realm III by whipping three bold S curves through this fierce Citadel crosswind!',
    resolution:
      'Your curving snowballs carve through the wind and excite the entire championship crowd.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals in wind.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    forceWind: true,
    windStrength: 19,
  },
  {
    title: 'DUO OF TWENTY SEASONS',
    speaker: 'STRIKER',
    banter:
      'We climbed twenty seasons side by side, so celebrate with three electric Hero Assist goals!',
    resolution:
      'Three breathtaking one touch combinations show the whole world how legends share the pitch.',
    objType: 'wingman_assists',
    target: 3,
    objText: 'Score 3 Wingman Hero Assist goals.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'cyber_snow_robot',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'RING OF THE TIMEKEEPER',
    speaker: 'TIMEKEEPER',
    banter:
      'Thread four rapid strikes through the moving 2X ring to earn my royal golden challenge!',
    resolution:
      'Four resounding chimes echo beneath the rotating golden clockwork gears overhead.',
    objType: 'ring_goals',
    target: 4,
    objText: 'Score 4 goals through the moving 2X ring.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
  },
  {
    title: 'CELESTIAL VOLLEY FLIGHT',
    speaker: 'WINGMAN',
    banter:
      'Soar beneath the aurora starlight and hammer three crisp bicycle volleys into the mesh!',
    resolution:
      'Fans jump out of their seats as your overhead finishes sparkle under golden beams.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  {
    title: 'ALL THREE CHAMPION LANES',
    speaker: 'STRIKER',
    banter:
      'Master Left Wing, Center Spot, and Right Wing to prove you own every inch of turf!',
    resolution:
      'Every angle falls before your boots as you march deeper into the final tournament.',
    objType: 'alternating_lanes',
    target: 4,
    objText: 'Score 4 goals across Left, Center, and Right launch lanes.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'FIREBALL OF THE CITADEL',
    speaker: 'WINGMAN',
    banter:
      'Ignite Fireball Fever and blast three blazing goals straight through every mechanical blocker!',
    resolution:
      'Fiery golden streaks shatter the defenses and light up the grand palace colonnade.',
    objType: 'fireball_blasts',
    target: 3,
    objText: 'Ignite Fireball Fever and score 3 blast goals.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    hazardsOverride: {wallCount: 3, droneCount: 2},
  },
  {
    title: 'TIMEKEEPER GUARDIAN TEST',
    speaker: 'TIMEKEEPER',
    banter:
      'Face my Cyber Snow Guardian and blast four 85%+ rockets past his laser tracking now!',
    resolution:
      'Your scorching rockets overwhelm the cyber guardian and open the upper Citadel stairs.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power goals vs Cyber Snow Robot.',
    stadiumId: 'cyber_winter_neon_arena',
    goalieSkinId: 'cyber_snow_robot',
    bossArchetypeOverride: 'laser_tracker',
    hazardsOverride: {droneCount: 2, giantSnowball: true},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'GOLDEN DRAGON AWAKENING',
    speaker: 'WINGMAN',
    banter:
      'Legend says the 2027 Golden Dragon cheers only true champions, so hit four straight goals!',
    resolution:
      'A distant golden shimmer circles the clocktower spire as your four goal streak finishes.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
  },
  {
    title: 'COMEBACK OF CHAMPIONS',
    speaker: 'TIMEKEEPER',
    banter:
      'Down 0 to 2 in the semifinals, prove your legend with three pure curved goals!',
    resolution:
      'Your calm 3 to 2 turnaround brings thunderous applause from every corner of the Citadel.',
    objType: 'comeback_zero_miss',
    target: 3,
    objText: 'Overcome a 0 to 2 deficit with 3 pure curved goals and zero misses.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    comebackDeficit: 2,
  },
  {
    title: 'BLACKOUT CITADEL TRIAL',
    speaker: 'STRIKER',
    banter:
      'Even when the lights dim in the finals, bend four glowing curves from pure heart!',
    resolution:
      'Luminous golden arcs slice through the dark arena and earn a standing ovation.',
    objType: 'curve_goals',
    target: 4,
    objText: 'Score 4 curved goals in Floodlight Blackout.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
    blackoutGlow: true,
    hazardsOverride: {droneCount: 1, wallCount: 2},
  },
  {
    title: 'TWIN TROPHY CORNERS',
    speaker: 'WINGMAN',
    banter:
      'Shatter both top corner 2027 trophies cleanly to sound the final championship trumpet!',
    resolution:
      'Golden shards sparkle like starlight as trumpets announce the final stretch of Season 20.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner 2027 championship trophies.',
    stadiumId: 'gold_floodlight_night_2027',
    goalieSkinId: 'golden_champion_2027',
    ornamentOverride: 'championship_trophies_2027',
  },
  {
    title: 'ONE TWO TO ETERNITY',
    speaker: 'STRIKER',
    banter:
      'We started this journey as backyard friends, so land four strict Hero Assists right now!',
    resolution:
      'Four unforgettable team goals seal your bond forever on the grandest stage in snow sports.',
    objType: 'strict_wingman_only',
    target: 4,
    objText: 'Score 4 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'THUNDER AT THE ARCHES',
    speaker: 'TIMEKEEPER',
    banter:
      'Unleash four 85%+ rockets through swirling starlight gusts to prove your championship power!',
    resolution:
      'Your blazing rockets rattle the back net while fireworks paint the aurora sky.',
    objType: 'power_strikes',
    target: 4,
    objText: 'Score 4 high speed 85%+ power goals in swirling wind.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
    swirlingWind: true,
    forceWind: true,
    windStrength: 20,
    hazardsOverride: {droneCount: 2, giantSnowball: true},
  },
  {
    title: 'GOLDEN RING GRAND PRIX',
    speaker: 'WINGMAN',
    banter:
      'Thread four crisp shots through the moving 2X ring to claim top seed for the finale!',
    resolution:
      'Four sparkling golden bursts echo off the towering clockwork gears above the goal.',
    objType: 'ring_goals',
    target: 4,
    objText: 'Score 4 goals through the moving 2X ring.',
    stadiumId: 'grand_championship_gala',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
  },
  {
    title: 'ACROBATIC CITADEL VOLLEYS',
    speaker: 'STRIKER',
    banter:
      'Launch three soaring bicycle volleys beneath the fireworks to thrill every fan watching!',
    resolution:
      'Three jaw dropping overhead kicks leave the entire stadium chanting your name loudly.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'midnight_ninja_keeper',
  },
  {
    title: 'EVE OF THE ETERNAL FINAL',
    speaker: 'WINGMAN',
    banter:
      'One spotless four goal streak brings us face to face with the 2027 Keeper of Time!',
    resolution:
      'Four flawless goals finish your warm up as the Eternal 2027 Citadel erupts for the Finale!',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
  },
  {
    title: 'THE 2027 KEEPER OF TIME FINALE',
    speaker: 'TIMEKEEPER',
    banter:
      'Score five championship goals past the 2027 Golden Champion to claim Eternal Citadel glory!',
    resolution:
      'Twenty seasons complete! You lift the Eternal Crown alongside the 2027 Golden Dragon!',
    objType: 'boss_goals',
    target: 5,
    objText: 'Score 5 championship goals against the 2027 Golden Champion Boss.',
    hudPrefixOverride: 'BOSS GOALS',
    stadiumId: 'eternal_2027_citadel',
    goalieSkinId: 'golden_champion_2027',
    bossArchetypeOverride: 'reflex_boss',
    ornamentOverride: 'championship_trophies_2027',
    forceWind: true,
    windStrength: 18,
    hazardsOverride: {droneCount: 2, giantSnowball: true},
    promotionBonusGold: 500,
    promotionBonusLabel: 'SAGA FINALE BONUS',
    sagaFinaleRewards: {
      gold: 500,
      unlockIds: ['eternal_2027_citadel', 'mascot_2027_golden_dragon'],
      autoEquipMascot: 'mascot_2027_golden_dragon',
    },
  },
];

const REALM_FOUR_ALL_BEATS: Readonly<
  Record<number, readonly RawRealmFourBeat[]>
> = {
  16: SEASON_16_BEATS,
  17: SEASON_17_BEATS,
  18: SEASON_18_BEATS,
  19: SEASON_19_BEATS,
  20: SEASON_20_BEATS,
};

/**
 * Returns the full canonical Realm IV (Seasons 16 to 20) story beat & custom
 * story matched objective metadata for episodes S16E01 through S20E20,
 * sanitized to guarantee zero hyphens, dashes, or asterisks.
 */
export function getRealmFourEpisodeStoryMeta(
  season: number,
  episode: number,
): CareerEpisodeStoryMeta | null {
  const arc = REALM_FOUR_SEASONS[season];
  const beats = REALM_FOUR_ALL_BEATS[season];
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
    hudBadgePrefix: sanitizeStoryText(
      raw.hudPrefixOverride ?? getObjectiveHudPrefix(raw.objType),
    ),
    stadiumId: raw.stadiumId,
    goalieSkinId: raw.goalieSkinId,
    bossArchetypeOverride: raw.bossArchetypeOverride,
    ornamentOverride: raw.ornamentOverride,
    forceWind: raw.forceWind,
    windStrength: raw.windStrength,
    hazardsOverride: raw.hazardsOverride,
    preferredLanesOverride: raw.preferredLanesOverride,
    noAimPreview: raw.noAimPreview,
    blackoutGlow: raw.blackoutGlow,
    swirlingWind: raw.swirlingWind,
    clockGearMode: raw.clockGearMode,
    comebackDeficit: raw.comebackDeficit,
    promotionBonusGold: raw.promotionBonusGold,
    promotionBonusLabel: raw.promotionBonusLabel
      ? sanitizeStoryText(raw.promotionBonusLabel)
      : undefined,
    sagaFinaleRewards: raw.sagaFinaleRewards,
  };
}
