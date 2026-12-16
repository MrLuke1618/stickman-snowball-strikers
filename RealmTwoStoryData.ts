// ============================================================================
// SESSION 4B-2: REALM II (GINGERBREAD AND TOYMAKER KINGDOM) SERIAL DRAMA
// Seasons 6 to 10 • 100 Sequential Chronological Episodes (S06E01 to S10E20)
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
import {
  CareerEpisodeStoryMeta,
  getObjectiveHudPrefix,
  getStoryActTag,
  RealmSeasonArc,
  sanitizeStoryText,
  StoryBanterSpeaker,
} from './RealmOneStoryData';

interface RawRealmTwoBeat {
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
  toyDrive2xGold?: boolean;
  startingLivesOverride?: number;
  promotionBonusGold?: number;
  promotionBonusLabel?: string;
}

// ============================================================================
// 5 REALM II SEASON PLOT ARCS (GINGERBREAD AND TOYMAKER KINGDOM)
// ============================================================================

export const REALM_TWO_SEASONS: Readonly<Record<number, RealmSeasonArc>> = {
  6: {
    season: 6,
    plotTitle: 'SAVING THE FAMILY BAKERY',
    synopsis:
      'The Toymaker Town bakery faces closure unless your duo wins exhibition prize money in candy coated arenas.',
  },
  7: {
    season: 7,
    plotTitle: 'THE CLOCKWORK SABOTEUR',
    synopsis:
      'A rival workshop rigs mechanical Candy Cane Walls and moving Gift Box Drones to ruin your matches.',
  },
  8: {
    season: 8,
    plotTitle: 'THE FORGOTTEN HOLIDAY GIFT',
    synopsis:
      'Amid rising fame, you forget your Wingman holiday gift and must win back his trust through selfless play.',
  },
  9: {
    season: 9,
    plotTitle: 'THE BEST FRIEND ARGUMENT',
    synopsis:
      'A heated locker room argument over who gets the spotlight threatens to split your duo mid season.',
  },
  10: {
    season: 10,
    plotTitle: 'FIGHTING TO STAY IN THE LEAGUE',
    synopsis:
      'Reunited after your slump, you sit in the bottom zone and must survive sudden death comeback matches.',
  },
};

// ============================================================================
// SEASON 06: SAVING THE FAMILY BAKERY (S06E01 to S06E20)
// ============================================================================

const SEASON_06_BEATS: readonly RawRealmTwoBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'CLOSED SIGN ON THE BAKERY',
    speaker: 'WINGMAN',
    banter:
      'Grandma Clara bakery needs prize money fast, so bend three sweet curlers into goal!',
    resolution:
      'Warm cinnamon smells drift outside as your first exhibition purse pays the flour bill.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved showcase goals in the candy arena.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    ornamentOverride: 'gingerbread_stars',
  },
  {
    title: 'GINGERBREAD TIP JAR',
    speaker: 'STRIKER',
    banter:
      'Smash a top corner gingerbread ornament and the sweet shop crowd will tip generously!',
    resolution:
      'Frosted cookie shards rain down while cheerful neighbors toss shiny coins into Clara jar.',
    objType: 'shatter_ornaments',
    target: 1,
    objText: 'Shatter 1 top corner gingerbread ornament for bonus bakery tips.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    ornamentOverride: 'gingerbread_stars',
  },
  {
    title: 'FIRST TOY DRIVE CHARITY',
    speaker: 'WINGMAN',
    banter:
      'Every goal tonight launches gift boxes into the stands and doubles our gold coins!',
    resolution:
      'Smiling children catch wrapped presents while double gold fills the bakery rent envelope.',
    objType: 'boss_goals',
    target: 3,
    objText: 'Score 3 charity goals in the Toy Drive match for 2X Gold.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    toyDrive2xGold: true,
    ornamentOverride: 'gingerbread_stars',
  },
  {
    title: 'DAWN OVEN DELIVERY',
    speaker: 'STRIKER',
    banter:
      'Early bakers line the fence at sunrise, so curl three clean shots past the posts.',
    resolution:
      'Fresh loaves cool on the sill as dawn spectators cheer your spotless free kicks.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 clean goals without hitting the crossbar or posts.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'SUGARPLUM RING BONUS',
    speaker: 'WINGMAN',
    banter:
      'Thread two shots straight through the moving golden ring for extra pastry shop prize money!',
    resolution:
      'Two golden ring goals bring Clara bakery halfway to covering the first month rent.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'CANDY ARCH SHOWCASE',
    speaker: 'STRIKER',
    banter:
      'Two candy cane defenders guard the corner, so whip two sharp S curves past them!',
    resolution:
      'The Toymaker Town plaza erupts in applause as your double bend beats every blocker.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals around the candy cane wall.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'PEPPERMINT TOY DRIVE',
    speaker: 'WINGMAN',
    banter:
      'This charity match doubles every coin we earn, so score four goals for the kids!',
    resolution:
      'Gift boxes soar across the bleachers while double gold pushes the bakery fund higher.',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 goals in the Peppermint Toy Drive for 2X Gold.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    toyDrive2xGold: true,
    ornamentOverride: 'gingerbread_stars',
  },
  {
    title: 'PASS FOR THE PASTRY CHEF',
    speaker: 'STRIKER',
    banter:
      'Show Toymaker Town our signature teamwork and finish two crisp Wingman Hero Assists!',
    resolution:
      'Grandma Clara wipes flour from her apron and claps proudly from the front row.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'TWIN GINGERBREAD ORNAMENTS',
    speaker: 'WINGMAN',
    banter:
      'Smash both top corner gingerbread ornaments so the guild doubles our holiday tip bonus!',
    resolution:
      'Both spiced stars burst into sparkles as the merchant guild hands over a heavy pouch.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner gingerbread ornaments.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    ornamentOverride: 'gingerbread_stars',
  },
  {
    title: 'BAKEHOUSE CUP MID BOSS',
    speaker: 'STRIKER',
    banter:
      'The Nutcracker Guard commands a moving candy wall, so curve three smart finishes past him!',
    resolution:
      'Your curling kicks outfox the strict commander and win the Mid Season Bakehouse Trophy.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals against the Nutcracker Guard.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'CRACKED OVEN EMERGENCY',
    speaker: 'WINGMAN',
    banter:
      'The brick oven just cracked overnight, so we need three flawless goals without missing!',
    resolution:
      'Three spotless goals pay the brick mason before the morning gingerbread batch goes cold.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without missing.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'STARLIT TOY DRIVE GALA',
    speaker: 'STRIKER',
    banter:
      'Lanterns glow over the midnight square, so bury four goals and launch gift boxes skyward!',
    resolution:
      'Double gold coins clink happily as kids wave wrapped holiday boxes under the spires.',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 goals in the Starlit Toy Drive for 2X Gold.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'gingerbread_goalie',
    toyDrive2xGold: true,
  },
  {
    title: 'SUNSET BAKERY VOLLEYS',
    speaker: 'WINGMAN',
    banter:
      'The sunset crowd loves aerial flair, so strike two crisp bicycle volleys for big tips!',
    resolution:
      'Tourists cheer from the ski gondolas and buy out every box of spiced cookies.',
    objType: 'volley_finishes',
    target: 2,
    objText: 'Score 2 Bicycle Volley goals.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'FROSTED CORNER JACKPOT',
    speaker: 'STRIKER',
    banter:
      'Shatter both top corner gingerbread ornaments to unlock the bakery guild matching grant!',
    resolution:
      'Both spiced ornaments explode cleanly, leaving only one week until the final lease payment.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner gingerbread ornaments.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    ornamentOverride: 'gingerbread_stars',
  },
  {
    title: 'DOUBLE BEND FOR THE LEASE',
    speaker: 'WINGMAN',
    banter:
      'The landlords brought tall candy walls, so bend three sweeping S curves into the corners!',
    resolution:
      'Even the stern town landlord applauds your curling craft and extends the payment deadline.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals around the candy cane wall.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'GOLDEN RING BAKE SALE',
    speaker: 'STRIKER',
    banter:
      'Slot three clean strikes through the moving 2X ring to fund our final display stand!',
    resolution:
      'Three golden ring finishes bring the whole neighborhood down to support Grandma Clara.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'GRAND HOLIDAY TOY DRIVE',
    speaker: 'WINGMAN',
    banter:
      'Our biggest charity match starts now, so score four goals for double gold and gifts!',
    resolution:
      'Dozens of bright gift boxes arc into the cheering stands as double gold overflows.',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 goals in the Grand Toy Drive for 2X Gold.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    toyDrive2xGold: true,
    ornamentOverride: 'gingerbread_stars',
  },
  {
    title: 'CLEAN TOUCH UNDER LIGHTS',
    speaker: 'STRIKER',
    banter:
      'Keep every kick off the woodwork tonight and deliver four clean goals under the stars.',
    resolution:
      'Four spotless strikes push the bakery savings jar just shy of the final deed.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 goals without hitting the crossbar or posts.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'LAST BATCH STREAK',
    speaker: 'WINGMAN',
    banter:
      'Stay steady for four goals in a row so we enter the finale with full pride!',
    resolution:
      'Your cool streak packs the candy stadium ahead of tomorrow morning final deed match.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'SAVING THE FAMILY BAKERY',
    speaker: 'STRIKER',
    banter:
      'Score four Toy Drive goals past the Nutcracker Guard to save Grandma Clara bakery forever!',
    resolution:
      'Gift boxes rain into the stands as Grandma Clara hangs an Open Forever sign!',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 Toy Drive goals to save the family bakery forever.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
    toyDrive2xGold: true,
    ornamentOverride: 'gingerbread_stars',
  },
];

// ============================================================================
// SEASON 07: THE CLOCKWORK SABOTEUR (S07E01 to S07E20)
// ============================================================================

const SEASON_07_BEATS: readonly RawRealmTwoBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'UNEXPECTED WORKSHOP WALL',
    speaker: 'WINGMAN',
    banter:
      'Someone wheeled a rigged Candy Cane Wall onto our pitch, so bend three curves around it!',
    resolution:
      'Fresh brass gears lie beside the wall, hinting that a rival workshop wants us out.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 high arc curved goals around the rigged wall.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'ROGUE GIFT BOX DRONE',
    speaker: 'STRIKER',
    banter:
      'A humming Gift Box Drone just buzzed across goal, so curve three smart shots past it!',
    resolution:
      'The spinning ribbons fail to block your benders as a shadowy figure slips behind the stands.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals past the hovering Gift Box Drone.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {droneCount: 1, slidingSnowmenCount: 1},
  },
  {
    title: 'NO CLANGS ON CLOCKWORK',
    speaker: 'WINGMAN',
    banter:
      'The saboteur greased the metal posts, so place three clean shots away from the woodwork!',
    resolution:
      'Every snowball avoids the rigged frame cleanly while you spot oil footprints near the gate.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'IGNITE THE FIREBALL BREAKER',
    speaker: 'STRIKER',
    banter:
      'Build a three goal streak to ignite Fireball Fever, then blast straight through their wall!',
    resolution:
      'Blazing flames scatter the rigged candy shields across the snow and stun the hidden watcher.',
    objType: 'fireball_blasts',
    target: 1,
    objText: 'Ignite Fireball Fever and score 1 blazing blast goal through blockers.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'SNAKING PAST THE GEARS',
    speaker: 'WINGMAN',
    banter:
      'Wall and drone are linked by clockwork timing, so whip two tight S curves through!',
    resolution:
      'Your curving shots tangle the rival controls and earn cheers from the Toymaker guild.',
    objType: 's_curve_goals',
    target: 2,
    objText: 'Score 2 S Curve goals around the wall and drone.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'TRAIL TO THE GEAR FOUNDRY',
    speaker: 'STRIKER',
    banter:
      'Brass shavings lead toward the sunset foundry, so score three clean goals around the drones!',
    resolution:
      'The foundry watchman admits a jealous toymaker rented extra drones for tonight match.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 clean goals past the mechanical drones.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {droneCount: 2, slidingSnowmenCount: 0},
  },
  {
    title: 'HIGH ARC DRONE DODGE',
    speaker: 'WINGMAN',
    banter:
      'Two hovering drones patrol mid air now, so bend three crafty banana curves into goal!',
    resolution:
      'You thread the narrow gap cleanly and find a silver monogram pinned to a fallen ribbon.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals past the hovering Gift Box Drones.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {droneCount: 2, wallCount: 0},
  },
  {
    title: 'SMASHING THE RIGGED WALL',
    speaker: 'STRIKER',
    banter:
      'Stack three straight goals for Fireball Fever and shatter this triple candy wall to bits!',
    resolution:
      'Your blazing fireball blows the mechanical wall wide open as the crowd roars with joy.',
    objType: 'fireball_blasts',
    target: 1,
    objText: 'Ignite Fireball Fever and score 1 blast goal through the wall.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, slidingSnowmenCount: 0},
  },
  {
    title: 'PASS OVER THE CLOCKWORK',
    speaker: 'WINGMAN',
    banter:
      'Their sensors only track one striker, so bounce two slick passes straight to my flank!',
    resolution:
      'Your quick passes confuse the mechanical timers and leave the rival workshop empty handed.',
    objType: 'wingman_assists',
    target: 2,
    objText: 'Score 2 Wingman Hero Assist goals.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'CLOCKWORK LIEUTENANT CLASH',
    speaker: 'STRIKER',
    banter:
      'The Nutcracker Guard guards the rival workshop door, so bend three ruthless S curves inside!',
    resolution:
      'Defeated by your curves, the guard reveals the saboteur runs the Grand Clockwork Tower.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals against the Nutcracker Guard.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'DOUBLE DRONE AMBUSH',
    speaker: 'WINGMAN',
    banter:
      'Two fast drones circle the box at dawn, so curve four fearless shots into the corners!',
    resolution:
      'Both buzzing boxes miss every bending snowball as you close in on the workshop master.',
    objType: 'curve_goals',
    target: 4,
    objText: 'Score 4 curved goals past two moving Gift Box Drones.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {droneCount: 2, slidingSnowmenCount: 0},
  },
  {
    title: 'RING TARGET OVERRIDE',
    speaker: 'STRIKER',
    banter:
      'Hit the moving golden ring three times to jam the saboteur remote signal completely!',
    resolution:
      'Three golden chimes fry the remote transmitter and send sparks flying off the sideline.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'DOUBLE FIREBALL MELTDOWN',
    speaker: 'WINGMAN',
    banter:
      'Ignite Fireball Fever and blast two blazing goals straight through their mechanical shields!',
    resolution:
      'Two fiery strikes turn the armored candy shields into warm caramel and snow mist.',
    objType: 'fireball_blasts',
    target: 2,
    objText: 'Ignite Fireball Fever and score 2 blazing blast goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'CLEAN SHOTS THROUGH GEARS',
    speaker: 'STRIKER',
    banter:
      'One post hit triggers their alarm bell, so place four clean goals straight into mesh!',
    resolution:
      'You slip past the final workshop trap silently and reach the saboteur inner yard.',
    objType: 'clean_no_woodwork',
    target: 4,
    objText: 'Score 4 goals without hitting the crossbar or posts.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'WINDUP S CURVE LABYRINTH',
    speaker: 'WINGMAN',
    banter:
      'Wall and drone spin at full speed, so thread three sharp S curves into the net!',
    resolution:
      'The rival workshop lights flicker out as spectators realize someone rigged the season.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals past the rigged wall and drone.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'DRONE SWARM SHOWDOWN',
    speaker: 'STRIKER',
    banter:
      'The saboteur launched his last aerial squad, so whip four high arc curves past them!',
    resolution:
      'Every hovering ribbon box drops to the turf while the league referee opens an inquiry.',
    objType: 'curve_goals',
    target: 4,
    objText: 'Score 4 curved goals past the Gift Box Drones.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {droneCount: 2, wallCount: 0},
  },
  {
    title: 'MELTING THE CLOCKWORK WALL',
    speaker: 'WINGMAN',
    banter:
      'Reach Fireball Fever and blast two blazing shots straight through the master candy wall!',
    resolution:
      'The heaviest mechanical wall in town collapses in glowing embers before the packed arena.',
    objType: 'fireball_blasts',
    target: 2,
    objText: 'Ignite Fireball Fever and score 2 blazing blast goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'SHATTERING THE SIGNAL BELLS',
    speaker: 'STRIKER',
    banter:
      'Smash both top corner ornaments to cut the saboteur hidden signal wires for good!',
    resolution:
      'Both corner bells shatter cleanly, exposing the hidden control booth behind the bleachers.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {droneCount: 1, slidingSnowmenCount: 1},
  },
  {
    title: 'ZERO MISS TRUTH MATCH',
    speaker: 'WINGMAN',
    banter:
      'The whole league is watching closely, so nail four straight goals with zero misses now!',
    resolution:
      'Four spotless goals silence every doubter and corner the saboteur for the season finale.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'UNMASKING THE SABOTEUR',
    speaker: 'STRIKER',
    banter:
      'Score four goals past the rigged Nutcracker Guard and unmask the rival workshop boss!',
    resolution:
      'The rival workshop chief drops his controller in defeat and faces a full league ban!',
    objType: 'boss_goals',
    target: 4,
    objText: 'Score 4 goals against the Nutcracker Guard to unmask the saboteur.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
];

// ============================================================================
// SEASON 08: THE FORGOTTEN HOLIDAY GIFT (S08E01 to S08E20)
// ============================================================================

const SEASON_08_BEATS: readonly RawRealmTwoBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'EMPTY HANDS ON GIFT NIGHT',
    speaker: 'STRIKER',
    banter:
      'Cameras surrounded me all week and I forgot your gift, so let us start fresh tonight.',
    resolution:
      'Your Wingman smiles politely after the match, though his quiet eyes show real hurt.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals on Gift Night.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'FIRST SELFISHNESS TEST',
    speaker: 'WINGMAN',
    banter:
      'Solo shots will not win my trust back, so pass straight to me for two finishes!',
    resolution:
      'Two crisp team volleys crack a genuine grin across your partner frosted scarf.',
    objType: 'strict_wingman_only',
    target: 2,
    objText: 'Score 2 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'QUIET WALK TO THE MARKET',
    speaker: 'STRIKER',
    banter:
      'I spotted a handmade winter scarf in the market, so hit two golden rings for coins!',
    resolution:
      'The stall closes before you arrive, reminding you that actions matter more than coins.',
    objType: 'ring_goals',
    target: 2,
    objText: 'Score 2 goals through the moving 2X ring.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'SHARING THE SPOTLIGHT',
    speaker: 'WINGMAN',
    banter:
      'Ignore the flashing cameras and feed me two sharp passes inside the penalty box!',
    resolution:
      'Fans chant both your names together as your selfless passing steals the evening show.',
    objType: 'strict_wingman_only',
    target: 2,
    objText: 'Score 2 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'TRUST IN EVERY TOUCH',
    speaker: 'STRIKER',
    banter:
      'No solo hero kicks today, partner, because every single finish belongs to your boots!',
    resolution:
      'Your Wingman bumps fists after full time, finally warming up after the rough week.',
    objType: 'strict_wingman_only',
    target: 2,
    objText: 'Score 2 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 0},
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'GIFT SHOP EXHIBITION',
    speaker: 'WINGMAN',
    banter:
      'The Toymaker carved a custom whistle for us, so combine for three Hero Assist goals!',
    resolution:
      'Three dazzling redirects earn the artisan respect and reserve the engraved silver whistle.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'CLEAN PROMISE ON SNOW',
    speaker: 'STRIKER',
    banter:
      'Let me prove I am focused again by landing three clean goals off the woodwork.',
    resolution:
      'Your calm focus earns a proud nod from your Wingman beside the chilly touchline.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 goals without hitting the crossbar or posts.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'ONE TWO THROUGH THE WALL',
    speaker: 'WINGMAN',
    banter:
      'Their candy wall expects a solo blast, so thread three passes cleanly around to me!',
    resolution:
      'Every pass glides past the defenders as your Wingman volleys home with bright confidence.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'GOLDEN RING FOR THE GIFT',
    speaker: 'STRIKER',
    banter:
      'Slot three shots through the golden 2X ring so we can add matching wool gloves!',
    resolution:
      'You tuck the wrapped wool gloves deep inside your locker for the right moment.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 goals through the moving 2X ring.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'MID SEASON TRUST DERBY',
    speaker: 'WINGMAN',
    banter:
      'The Nutcracker Guard mocks our partnership, so beat him strictly with three Hero Assists!',
    resolution:
      'Three clinical team goals silence the rival keeper and restore joy to your celebrations.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals against the Nutcracker Guard.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 0},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'SPONSOR PRESS TRAP',
    speaker: 'STRIKER',
    banter:
      'Reporters dared me to score alone, so let us silence them with three Wingman Assists!',
    resolution:
      'You hand the post match microphone straight to your Wingman as the whole arena cheers.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'SUNSET VOLLEY SYNERGY',
    speaker: 'WINGMAN',
    banter:
      'My turn to serve the crosses, so launch three soaring bicycle volleys into the net!',
    resolution:
      'Perfect crosses and fearless volleys remind everyone why Toymaker Town adores your duo.',
    objType: 'volley_finishes',
    target: 3,
    objText: 'Score 3 Bicycle Volley goals.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'SELFLESSNESS UNDER WIND',
    speaker: 'STRIKER',
    banter:
      'Even in howling crosswind, I will find your run for three strict Hero Assist goals!',
    resolution:
      'Every pass bends cleanly against the gusts right onto your Wingman waiting boot.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals in crosswind.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    forceWind: true,
    windStrength: 16,
  },
  {
    title: 'DOUBLE CURVE APOLOGY',
    speaker: 'WINGMAN',
    banter:
      'Show our fans that fancy footwork still works when we play calm and bend three S curves!',
    resolution:
      'Three silky S curves bring warm laughs back to the chilly practice tunnel.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'NO SOLO GOALS ALLOWED',
    speaker: 'STRIKER',
    banter:
      'This semifinal belongs to our friendship, so score three strict Wingman Hero Assists!',
    resolution:
      'Your Wingman laughs loudly after the third volley and says he missed playing like this.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'WRAPPING THE SILVER WHISTLE',
    speaker: 'WINGMAN',
    banter:
      'Wait until you see the crowd tonight, and feed me three sharp passes past the drones!',
    resolution:
      'Three golden redirects carry your duo into the final stretch of the holiday festival.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {droneCount: 1, wallCount: 2},
  },
  {
    title: 'FOUR STRAIGHT FOR FRIENDSHIP',
    speaker: 'STRIKER',
    banter:
      'Stay steady for four goals without a single miss so our duo stays unstoppable!',
    resolution:
      'Four spotless strikes seal your place in the glittering Winter Gift Gala Finale.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without missing.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'GALA EVE TEAMWORK',
    speaker: 'WINGMAN',
    banter:
      'Every pass tonight feels effortless, so finish three more strict Wingman Hero Assists!',
    resolution:
      'You share a warm mug of cider after the match with the wrapped box ready.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'HOLIDAY BELLS FOR TWO',
    speaker: 'STRIKER',
    banter:
      'Ring both top corner ornaments cleanly to open the Winter Gift Gala in grand style!',
    resolution:
      'Golden bells sparkle above the pitch while the festival lanterns shine bright and warm.',
    objType: 'shatter_both_ornaments',
    target: 2,
    objText: 'Shatter both top corner ornaments.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'THE GIFT OF TRUST FINALE',
    speaker: 'WINGMAN',
    banter:
      'Win this gala finale with three strict Wingman Hero Assists against the Nutcracker Guard!',
    resolution:
      'You hand over the engraved whistle and scarf as your Wingman hugs you in tears!',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals to win the Season 8 Finale.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
];

// ============================================================================
// SEASON 09: THE BEST FRIEND ARGUMENT (S09E01 to S09E20)
// ============================================================================

const SEASON_09_BEATS: readonly RawRealmTwoBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'LOCKER ROOM ARGUMENT',
    speaker: 'STRIKER',
    banter:
      'The headline called one of us a sidekick, so prove yourself from every launch lane!',
    resolution:
      'You hit all three angles sharply, yet tense silence fills the cold locker room afterward.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes: Left, Center, and Right.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    preferredLanesOverride: ['CENTER', 'LEFT', 'RIGHT'],
  },
  {
    title: 'REBUILDING FROM ZERO',
    speaker: 'WINGMAN',
    banter:
      'Stop blaming each other and rebuild a three goal streak from zero under heavy pressure!',
    resolution:
      'Three straight goals keep the scoreboard moving while both friends still avoid eye contact.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without a single miss or save.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'THREE ANGLES OF PRIDE',
    speaker: 'STRIKER',
    banter:
      'Watch how I score from Left Wing, Center Spot, and Right Wing without missing a beat!',
    resolution:
      'Every lane finds the net, though winning alone feels far colder than celebrating together.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes: Left, Center, and Right.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    preferredLanesOverride: ['LEFT', 'CENTER', 'RIGHT'],
  },
  {
    title: 'PRESSURE COOKER STREAK',
    speaker: 'WINGMAN',
    banter:
      'Fans sense our tension, so lock in three straight goals without giving the keeper hope!',
    resolution:
      'The crowd claps politely, sensing the missing spark between Toymaker Town favorite duo.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without a single miss or save.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'EVERY WING UNDER FIRE',
    speaker: 'STRIKER',
    banter:
      'Coach rotated every free kick spot today, so conquer Left, Center, and Right cleanly!',
    resolution:
      'Coach folds his arms and warns that talent without harmony will cost us the league.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes: Left, Center, and Right.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
    preferredLanesOverride: ['RIGHT', 'CENTER', 'LEFT'],
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'COLD SHOULDER STREAK',
    speaker: 'WINGMAN',
    banter:
      'Our combo streak dropped to zero yesterday, so climb back with three spotless finishes!',
    resolution:
      'Three consecutive strikes steady the match, yet neither player lingers for high fives.',
    objType: 'zero_miss_streak',
    target: 3,
    objText: 'Score 3 goals in a row without a single miss or save.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {droneCount: 1, slidingSnowmenCount: 1},
  },
  {
    title: 'WIDE ANGLE ARGUMENT',
    speaker: 'STRIKER',
    banter:
      'You want the center spot? Fine, I will score from all three lanes anyway!',
    resolution:
      'Your stubborn strikes hit every angle, though your Wingman shakes his head on the bench.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes: Left, Center, and Right.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    preferredLanesOverride: ['LEFT', 'RIGHT', 'CENTER'],
  },
  {
    title: 'CLUTCH GOLDEN RING',
    speaker: 'WINGMAN',
    banter:
      'Stop arguing and hit the moving 2X ring three times before our rival pulls ahead!',
    resolution:
      'Three clutch ring shots salvage the afternoon and keep our playoff hopes barely breathing.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 clutch goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'SILENT TRAINING STREAK',
    speaker: 'STRIKER',
    banter:
      'No excuses on this icy pitch, so rebuild a four goal streak from zero right now!',
    resolution:
      'Four fierce strikes echo across the empty stands as snow falls softly between you both.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without a single miss or save.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'SPLIT DUO MID BOSS',
    speaker: 'WINGMAN',
    banter:
      'The Nutcracker Guard smells our division, so beat him from all three rotating lanes!',
    resolution:
      'You scrape past the boss match, realizing stubborn pride almost ruined your whole season.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes against the Nutcracker Guard.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
    preferredLanesOverride: ['CENTER', 'LEFT', 'RIGHT'],
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'ROTATING UNDER PRESSURE',
    speaker: 'STRIKER',
    banter:
      'Every lane shifts after each kick, so score four varied angle goals to survive!',
    resolution:
      'You handle every shifting angle cleanly while your Wingman tosses you a dry towel.',
    objType: 'alternating_lanes',
    target: 4,
    objText: 'Score 4 goals across alternating Left, Center, and Right launch lanes.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    preferredLanesOverride: ['LEFT', 'CENTER', 'RIGHT'],
  },
  {
    title: 'LOSING THE TABLE LEAD',
    speaker: 'WINGMAN',
    banter:
      'Our slump dropped us down the standings, so nail four goals in a row right now!',
    resolution:
      'Four pressure goals stop the freefall and spark the first honest talk since the argument.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without a single miss or save.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'CLUTCH RING COMEBACK',
    speaker: 'STRIKER',
    banter:
      'Thread three clutch shots through the moving 2X ring before the standings slip further!',
    resolution:
      'Three golden chimes revive the cheering section as both friends finally sit together again.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 clutch goals through the moving 2X ring.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'LEFT CENTER RIGHT DRILL',
    speaker: 'WINGMAN',
    banter:
      'I will read the keeper from the sideline while you bury four alternating lane strikes!',
    resolution:
      'Following your partner angle tips turns every wing kick into an unstoppable corner curler.',
    objType: 'alternating_lanes',
    target: 4,
    objText: 'Score 4 goals across alternating Left, Center, and Right launch lanes.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    preferredLanesOverride: ['RIGHT', 'CENTER', 'LEFT'],
  },
  {
    title: 'HALFWAY TO FORGIVENESS',
    speaker: 'STRIKER',
    banter:
      'I was wrong about the spotlight, partner, so watch me bury four straight without missing!',
    resolution:
      'Your honest apology melts the frost between you as your Wingman smiles warmly back.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without a single miss or save.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'EVERY ANGLE IN HARMONY',
    speaker: 'WINGMAN',
    banter:
      'We are back on the same page, so conquer all three launch lanes with four goals!',
    resolution:
      'Every angle flows with rhythm again as Toymaker Town celebrates your reunited partnership.',
    objType: 'alternating_lanes',
    target: 4,
    objText: 'Score 4 goals across alternating Left, Center, and Right launch lanes.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    preferredLanesOverride: ['CENTER', 'LEFT', 'RIGHT'],
  },
  {
    title: 'SPOTLIGHT FOR BOTH',
    speaker: 'STRIKER',
    banter:
      'Hit three moving 2X rings under midnight lamps to show we share every big moment!',
    resolution:
      'Three golden ring blasts draw the loudest cheers heard in Starlit Square all winter.',
    objType: 'ring_goals',
    target: 3,
    objText: 'Score 3 clutch goals through the moving 2X ring.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
  },
  {
    title: 'UNBROKEN BROTHERHOOD STREAK',
    speaker: 'WINGMAN',
    banter:
      'Build a fearless four goal streak from zero so nothing can rattle our duo again!',
    resolution:
      'Four crisp finishes lock in peak chemistry right before the Season 9 finale match.',
    objType: 'zero_miss_streak',
    target: 4,
    objText: 'Score 4 goals in a row without a single miss or save.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'REUNION ONE TWO PASS',
    speaker: 'STRIKER',
    banter:
      'Let us seal our truce properly with three strict Wingman Hero Assist goals tonight!',
    resolution:
      'Three joyful pass and volley finishes prove neither friend ever wanted to play alone.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
  },
  {
    title: 'PARTNERS AGAIN FINALE',
    speaker: 'WINGMAN',
    banter:
      'Conquer all three alternating lanes against the Nutcracker Guard and stand united again!',
    resolution:
      'You bump fists beneath falling snow, fully reconciled yet facing a tough relegation fight.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes to win the Season 9 Finale.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
    preferredLanesOverride: ['LEFT', 'CENTER', 'RIGHT'],
  },
];

// ============================================================================
// SEASON 10: FIGHTING TO STAY IN THE LEAGUE (S10E01 to S10E20)
// ============================================================================

const SEASON_10_BEATS: readonly RawRealmTwoBeat[] = [
  // ACT I: STARTING OUT (E01 to E05)
  {
    title: 'BOTTOM OF THE TABLE',
    speaker: 'WINGMAN',
    banter:
      'Our slump left us in the drop zone, so survive this two star comeback match!',
    resolution:
      'Three gritty goals earn our first survival points and spark hope along the touchline.',
    objType: 'sudden_death_comeback',
    target: 3,
    objText: 'Survive with only 2 Holiday Stars and score 3 comeback goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    startingLivesOverride: 2,
  },
  {
    title: 'WALL COMMANDER AMBUSH',
    speaker: 'STRIKER',
    banter:
      'A shifting candy wall wants to relegate us, so curl three brave shots around it!',
    resolution:
      'Your curling kicks clear the candy shields and lift us one spot closer to safety.',
    objType: 'curve_goals',
    target: 3,
    objText: 'Score 3 curved goals around the shifting Candy Cane Wall.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'DAWN SUDDEN DEATH',
    speaker: 'WINGMAN',
    banter:
      'Only two Holiday Stars stand between us and relegation, so bury three clutch goals!',
    resolution:
      'Cold morning mist clears as your comeback strikes keep our league badge alive.',
    objType: 'sudden_death_comeback',
    target: 3,
    objText: 'Survive with only 2 Holiday Stars and score 3 comeback goals.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    startingLivesOverride: 2,
    hazardsOverride: {droneCount: 1, slidingSnowmenCount: 1},
  },
  {
    title: 'CLEAN SURVIVAL TOUCH',
    speaker: 'STRIKER',
    banter:
      'Woodwork misses could sink our season, so bury three clean goals inside the netting!',
    resolution:
      'Every snowball hits pure mesh as loyal bakery fans wave banners from the snowbanks.',
    objType: 'clean_no_woodwork',
    target: 3,
    objText: 'Score 3 clean goals without hitting the crossbar or posts.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, slidingSnowmenCount: 1},
  },
  {
    title: 'BACK AGAINST THE WALL',
    speaker: 'WINGMAN',
    banter:
      'Two stars left in a massive six point clash, so deliver three fearless comeback goals!',
    resolution:
      'Your clutch poise steals three vital league points right under the midnight spires.',
    objType: 'sudden_death_comeback',
    target: 3,
    objText: 'Survive with only 2 Holiday Stars and score 3 comeback goals.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    startingLivesOverride: 2,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  // ACT II: BUILDING MOMENTUM (E06 to E10)
  {
    title: 'CLIMBING OUT OF LAST',
    speaker: 'STRIKER',
    banter:
      'Two stars on the board and zero margin for panic, so score four comeback goals!',
    resolution:
      'Toymaker Town scoreboard flips green as your duo climbs out of last place at last.',
    objType: 'sudden_death_comeback',
    target: 4,
    objText: 'Survive with only 2 Holiday Stars and score 4 comeback goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'gingerbread_goalie',
    startingLivesOverride: 2,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'FIREBALL RELEGATION BREAKER',
    speaker: 'WINGMAN',
    banter:
      'Ignite a three goal Fireball Fever streak and smash straight through their triple wall!',
    resolution:
      'Blazing flames tear open the rival defense and roar through the Toymaker stadium.',
    objType: 'fireball_blasts',
    target: 1,
    objText: 'Ignite Fireball Fever and score 1 blazing blast goal.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, slidingSnowmenCount: 0},
  },
  {
    title: 'ONE STAR SUDDEN DEATH',
    speaker: 'STRIKER',
    banter:
      'One Holiday Star only, so stay ice cold and bury three sudden death comeback goals!',
    resolution:
      'The stadium holds its breath until your third goal explodes the net in wild relief!',
    objType: 'sudden_death_comeback',
    target: 3,
    objText: 'Survive with 1 Sudden Death Star and score 3 comeback goals.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'polar_explorer',
    startingLivesOverride: 1,
    hazardsOverride: {droneCount: 1, slidingSnowmenCount: 1},
  },
  {
    title: 'BROTHERS IN THE DROP ZONE',
    speaker: 'WINGMAN',
    banter:
      'Our strongest weapon is trust, so survive tonight with three strict Wingman Hero Assists!',
    resolution:
      'Three unforgettable team volleys lift the entire crowd to chant for your survival.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'MID SEASON SURVIVAL BOSS',
    speaker: 'STRIKER',
    banter:
      'The Nutcracker Guard wants our league slot, so score four goals with two stars left!',
    resolution:
      'You topple the fierce Wall Commander and reach the relegation playoff cutoff line.',
    objType: 'sudden_death_comeback',
    target: 4,
    objText: 'Survive with 2 Holiday Stars and score 4 goals against Nutcracker Guard.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    startingLivesOverride: 2,
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  // ACT III: RISING STAKES (E11 to E15)
  {
    title: 'PLAYOFF LEG ONE PRESSURE',
    speaker: 'WINGMAN',
    banter:
      'Survival playoffs start now with two stars only, so bury four fearless comeback goals!',
    resolution:
      'Four clinical strikes put your duo ahead after Leg One of the survival series.',
    objType: 'sudden_death_comeback',
    target: 4,
    objText: 'Survive with 2 Holiday Stars and score 4 comeback goals.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    startingLivesOverride: 2,
    hazardsOverride: {droneCount: 2, wallCount: 0},
  },
  {
    title: 'ALL THREE SURVIVAL LANES',
    speaker: 'STRIKER',
    banter:
      'They closed the center lane, so score from Left Wing, Center Spot, and Right Wing!',
    resolution:
      'Mastering every free kick angle keeps the defense guessing right to the final whistle.',
    objType: 'alternating_lanes',
    target: 3,
    objText: 'Score from all 3 alternating launch lanes: Left, Center, and Right.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    preferredLanesOverride: ['LEFT', 'CENTER', 'RIGHT'],
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'RAZOR EDGE ONE STAR DUEL',
    speaker: 'WINGMAN',
    banter:
      'One single star on the board tonight, so bury three sudden death goals without flinching!',
    resolution:
      'You survive the sharpest pressure match of the year as fans cheer through falling snow.',
    objType: 'sudden_death_comeback',
    target: 3,
    objText: 'Survive with 1 Sudden Death Star and score 3 comeback goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    startingLivesOverride: 1,
    hazardsOverride: {wallCount: 3, droneCount: 0},
  },
  {
    title: 'S CURVE ESCAPE ROUTE',
    speaker: 'STRIKER',
    banter:
      'Candy wall and drone block everything straight, so bend three sharp S curves inside!',
    resolution:
      'Three jaw dropping double curves push your duo within sight of total league safety.',
    objType: 's_curve_goals',
    target: 3,
    objText: 'Score 3 S Curve goals past the wall and drone.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'GALE FORCE COMEBACK',
    speaker: 'WINGMAN',
    banter:
      'Crosswind howls over the pitch with two stars left, so land four comeback goals!',
    resolution:
      'You ride the chilly gusts cleanly into the net and advance to the final survival week.',
    objType: 'sudden_death_comeback',
    target: 4,
    objText: 'Survive with 2 Holiday Stars and score 4 comeback goals in wind.',
    stadiumId: 'frosty_crisp_dawn',
    goalieSkinId: 'polar_explorer',
    startingLivesOverride: 2,
    forceWind: true,
    windStrength: 18,
    hazardsOverride: {droneCount: 1, wallCount: 2},
  },
  // ACT IV: SEASON CLIMAX (E16 to E20)
  {
    title: 'FINAL FIVE COUNTDOWN',
    speaker: 'STRIKER',
    banter:
      'Two Holiday Stars against double drones, so sink four comeback goals to stay alive!',
    resolution:
      'The survival banner waves high as Toymaker Town rallies tightly behind your underdog run.',
    objType: 'sudden_death_comeback',
    target: 4,
    objText: 'Survive with 2 Holiday Stars and score 4 comeback goals.',
    stadiumId: 'cozy_sunset_peaks',
    goalieSkinId: 'gingerbread_goalie',
    startingLivesOverride: 2,
    hazardsOverride: {droneCount: 2, wallCount: 0},
  },
  {
    title: 'CLUTCH PARTNER RESCUE',
    speaker: 'WINGMAN',
    banter:
      'Everything we learned this year leads here, so link up for three strict Wingman Assists!',
    resolution:
      'Your unstoppable teamwork carries you straight into the final relegation playoff brink.',
    objType: 'strict_wingman_only',
    target: 3,
    objText: 'Score 3 strict Wingman Hero Assist goals. Solo goals do not count.',
    stadiumId: 'starlit_midnight_snow',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'ULTIMATE ONE STAR STAND',
    speaker: 'STRIKER',
    banter:
      'One Sudden Death Star and one match before the boss, so nail four pure comeback goals!',
    resolution:
      'Against every odd, four spotless strikes punch your ticket to the Nutcracker Boss Finale!',
    objType: 'sudden_death_comeback',
    target: 4,
    objText: 'Survive with 1 Sudden Death Star and score 4 comeback goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'polar_explorer',
    startingLivesOverride: 1,
    hazardsOverride: {wallCount: 2, droneCount: 1},
  },
  {
    title: 'FIREBALL FOR SURVIVAL',
    speaker: 'WINGMAN',
    banter:
      'Ignite Fireball Fever and smash two blazing shots through the wall before the boss match!',
    resolution:
      'Glowing sparks light the candy arches as the mighty Nutcracker Guard marches onto turf.',
    objType: 'fireball_blasts',
    target: 2,
    objText: 'Ignite Fireball Fever and score 2 blazing blast goals.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    hazardsOverride: {wallCount: 3, droneCount: 1},
  },
  {
    title: 'NUTCRACKER GUARD BOSS FINALE',
    speaker: 'STRIKER',
    banter:
      'Defeat the Nutcracker Guard with four comeback goals to stay in the league forever!',
    resolution:
      'You beat the Nutcracker Guard Boss, keep your league spot, and open a 150 gold chest!',
    objType: 'sudden_death_comeback',
    target: 4,
    objText: 'Survive with 2 Holiday Stars and score 4 goals vs Nutcracker Guard Boss.',
    stadiumId: 'candy_cane_wonderland',
    goalieSkinId: 'nutcracker_guard',
    bossArchetypeOverride: 'wall_commander',
    startingLivesOverride: 2,
    hazardsOverride: {wallCount: 3, droneCount: 1},
    promotionBonusGold: 150,
    promotionBonusLabel: 'BONUS CHEST',
  },
];

const REALM_TWO_ALL_BEATS: Readonly<Record<number, readonly RawRealmTwoBeat[]>> = {
  6: SEASON_06_BEATS,
  7: SEASON_07_BEATS,
  8: SEASON_08_BEATS,
  9: SEASON_09_BEATS,
  10: SEASON_10_BEATS,
};

/**
 * Returns the full canonical Realm II (Seasons 6 to 10) story beat & custom
 * story matched objective metadata for episodes S06E01 through S10E20,
 * sanitized to guarantee zero hyphens, dashes, or asterisks.
 */
export function getRealmTwoEpisodeStoryMeta(
  season: number,
  episode: number,
): CareerEpisodeStoryMeta | null {
  const arc = REALM_TWO_SEASONS[season];
  const beats = REALM_TWO_ALL_BEATS[season];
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
    toyDrive2xGold: raw.toyDrive2xGold,
    startingLivesOverride: raw.startingLivesOverride,
    promotionBonusGold: raw.promotionBonusGold,
    promotionBonusLabel: raw.promotionBonusLabel
      ? sanitizeStoryText(raw.promotionBonusLabel)
      : undefined,
  };
}
