// ============================================================================
// HOTFIX 16C: WARM HOLIDAY ORCHESTRAL & ACOUSTIC 10-TRACK SOUNDTRACK CATALOG
// Stickman Snowball Strikers: 2027 Holiday Cup
// 100% procedural Web Audio compositions — zero external audio files.
// Strict B2 clear English & zero special characters via sanitizeStoryText().
// ============================================================================
import {sanitizeStoryText} from './RealmOneStoryData';

export const SOUNDTRACK_PATTERN_STEPS = 128; // Default 8 bars * 16 sixteenth-note steps

export type SoundtrackId =
  | 'snowfield_kickoff'
  | 'sleigh_samba'
  | 'northern_champions'
  | 'midnight_2027'
  | 'alpine_warmup'
  | 'gingerbread_beat'
  | 'glacier_overtime'
  | 'victory_dance'
  | 'starlight_whistle'
  | 'eternal_legends';

export type TrackSelectionId = 'auto' | SoundtrackId;

export type LeadSynthVoice =
  | 'celesta'
  | 'celesta_wide'
  | 'music_box'
  | 'warm_horn_bell'
  | 'felt_celesta_ballad'
  | 'celesta_duet';

export type PadSynthVoice =
  | 'felt_piano'
  | 'felt_piano_samba'
  | 'strings_pad'
  | 'felt_piano_jazz'
  | 'felt_piano_waltz'
  | 'felt_piano_march'
  | 'felt_piano_dance'
  | 'orchestral_finale';

export type BassSynthStyle =
  | 'upright_root_fifth'
  | 'upright_samba'
  | 'upright_warm'
  | 'upright_walking'
  | 'upright_waltz'
  | 'upright_pizzicato'
  | 'upright_driving'
  | 'upright_dance'
  | 'upright_resonant';

export type DrumGrooveStyle =
  | 'sleigh_groove'
  | 'holiday_samba'
  | 'winter_pulse'
  | 'brushed_jazz'
  | 'waltz_brushes'
  | 'workshop_march'
  | 'tournament_pulse'
  | 'victory_festive'
  | 'ballad_sleigh'
  | 'championship_finale';

export interface TrackNoteEvent {
  midi: number;
  durSteps: number;
  vel?: number; // 0.3..1.0
}

export interface SoundtrackTrackSpec {
  id: SoundtrackId;
  trackNumber: number; // 1..10
  title: string;
  keyLabel: string;
  moodLabel: string;
  bpm: number;
  beatsPerBar: number; // 4 for 4/4, 3 for 3/4 waltz
  stepsPerBar: number; // 16 for 4/4, 12 for 3/4 waltz
  totalSteps: number; // chords.length * stepsPerBar (128 or 96)
  description: string;
  leadVoice: LeadSynthVoice;
  padVoice: PadSynthVoice;
  bassStyle: BassSynthStyle;
  drumStyle: DrumGrooveStyle;
  sleighBellsEnabled: boolean;
  crowdClapsEnabled: boolean;
  bellChimeAccentEnabled: boolean;
  chords: ReadonlyArray<readonly number[]>; // 8 bars of lush jazz/holiday chord voicings
  leadSteps: ReadonlyArray<TrackNoteEvent | null>;
  harmonySteps?: ReadonlyArray<TrackNoteEvent | null>; // Optional soaring 2nd celesta harmony voice
  counterSteps: ReadonlyArray<TrackNoteEvent | null>;
  bassSteps: ReadonlyArray<TrackNoteEvent | null>;
}

type RawStepTuple =
  | readonly [number, number, number]
  | readonly [number, number, number, number];

function buildSteps(
  events: ReadonlyArray<RawStepTuple>,
  totalSteps = SOUNDTRACK_PATTERN_STEPS,
): ReadonlyArray<TrackNoteEvent | null> {
  const arr: Array<TrackNoteEvent | null> = new Array(totalSteps).fill(null);
  for (let i = 0; i < events.length; i++) {
    const evt = events[i];
    const step = evt[0];
    const midi = evt[1];
    const durSteps = evt[2];
    const vel = evt.length === 4 ? evt[3] : undefined;
    if (step >= 0 && step < totalSteps) {
      arr[step] = {midi, durSteps, vel};
    }
  }
  return arr;
}

// Helper to build a full 8-bar acoustic bassline from per-bar root/fifth/octave pattern
function buildBarBass(
  roots: readonly number[],
  pattern: ReadonlyArray<readonly [number, number, number]>, // [stepInBar, semitoneOffset, durSteps]
  stepsPerBar = 16,
): ReadonlyArray<TrackNoteEvent | null> {
  const totalSteps = roots.length * stepsPerBar;
  const tuples: RawStepTuple[] = [];
  for (let bar = 0; bar < roots.length; bar++) {
    const root = roots[bar];
    const baseStep = bar * stepsPerBar;
    for (let i = 0; i < pattern.length; i++) {
      const [offset, semi, dur] = pattern[i];
      tuples.push([baseStep + offset, root + semi, dur]);
    }
  }
  return buildSteps(tuples, totalSteps);
}

// Helper to build delicate celesta/music-box counter arpeggios from bar chords
function buildChordArp(
  chords: ReadonlyArray<readonly number[]>,
  pattern: ReadonlyArray<readonly [number, number, number, number]>, // [stepInBar, chordIdx, octaveSemi, durSteps]
  stepsPerBar = 16,
  vel = 0.68,
): ReadonlyArray<TrackNoteEvent | null> {
  const totalSteps = chords.length * stepsPerBar;
  const tuples: RawStepTuple[] = [];
  for (let bar = 0; bar < chords.length; bar++) {
    const chord = chords[bar];
    const baseStep = bar * stepsPerBar;
    for (let i = 0; i < pattern.length; i++) {
      const [offset, cIdx, semiShift, dur] = pattern[i];
      const note = chord[cIdx % chord.length] + semiShift;
      tuples.push([baseStep + offset, note, dur, vel]);
    }
  }
  return buildSteps(tuples, totalSteps);
}

// ============================================================================
// THE 10 RECOMPOSED WARM HOLIDAY ORCHESTRAL & ACOUSTIC TRACKS
// ============================================================================

// 1. SNOWFIELD KICKOFF (116 BPM, C Major, 4/4)
// Bright, uplifting winter stadium anthem: Cmaj7 -> Am7 -> Dm7 -> G9
const SNOWFIELD_CHORDS: ReadonlyArray<readonly number[]> = [
  [60, 64, 67, 71], // Cmaj7
  [57, 60, 64, 67], // Am7
  [57, 60, 62, 65], // Dm7 (smooth close voice leading)
  [55, 59, 65, 69], // G9
  [60, 64, 67, 71], // Cmaj7
  [57, 60, 64, 67], // Am7
  [57, 60, 62, 65], // Dm7
  [55, 59, 65, 69], // G9
];

const SNOWFIELD_LEAD = buildSteps([
  // Bar 1 (Cmaj7): Soaring bright celesta anthem motif
  [0, 76, 3, 0.95], [3, 79, 1, 0.8], [4, 84, 4, 1.0], [8, 83, 2, 0.9], [10, 79, 2, 0.85], [12, 76, 4, 0.9],
  // Bar 2 (Am7)
  [16, 79, 3, 0.92], [19, 81, 1, 0.82], [20, 84, 4, 0.96], [24, 81, 2, 0.88], [26, 79, 2, 0.84], [28, 76, 4, 0.88],
  // Bar 3 (Dm7)
  [32, 77, 3, 0.92], [35, 79, 1, 0.8], [36, 81, 4, 0.95], [40, 86, 2, 0.96], [42, 84, 2, 0.9], [44, 81, 4, 0.88],
  // Bar 4 (G9)
  [48, 79, 2, 0.9], [50, 83, 2, 0.92], [52, 86, 4, 0.98], [56, 83, 2, 0.88], [58, 81, 2, 0.85], [60, 79, 4, 0.88],
  // Bar 5 (Cmaj7): Uplifting octave answer
  [64, 84, 3, 1.0], [67, 83, 1, 0.84], [68, 84, 2, 0.95], [70, 88, 2, 1.0], [72, 86, 2, 0.92], [74, 84, 2, 0.88], [76, 79, 4, 0.9],
  // Bar 6 (Am7)
  [80, 81, 3, 0.92], [83, 84, 1, 0.85], [84, 88, 4, 0.98], [88, 84, 2, 0.9], [90, 81, 2, 0.85], [92, 79, 4, 0.88],
  // Bar 7 (Dm7)
  [96, 81, 2, 0.92], [98, 84, 2, 0.94], [100, 86, 4, 0.98], [104, 84, 2, 0.9], [106, 81, 2, 0.86], [108, 77, 4, 0.88],
  // Bar 8 (G9 turnaround back to Cmaj7)
  [112, 79, 2, 0.92], [114, 81, 2, 0.9], [116, 83, 4, 0.96], [120, 86, 2, 0.98], [122, 83, 2, 0.9], [124, 79, 4, 0.86],
]);

// 2. SLEIGH BELLS SAMBA (120 BPM, F Major, 4/4)
// Sunny winter holiday samba: Fmaj7 -> Dm7 -> Gm7 -> C9
const SAMBA_CHORDS: ReadonlyArray<readonly number[]> = [
  [53, 57, 60, 64], // Fmaj7
  [57, 60, 62, 65], // Dm7
  [55, 58, 62, 65], // Gm7
  [58, 62, 64, 67], // C9
  [53, 57, 60, 64], // Fmaj7
  [57, 60, 62, 65], // Dm7
  [55, 58, 62, 65], // Gm7
  [58, 62, 64, 67], // C9
];

const SAMBA_LEAD = buildSteps([
  // Bar 1 (Fmaj7): Playful sunny syncopated celesta samba
  [0, 81, 2, 0.94], [2, 84, 1, 0.84], [3, 81, 3, 0.92], [6, 77, 2, 0.86], [8, 79, 2, 0.9], [10, 81, 3, 0.95], [14, 77, 2, 0.85],
  // Bar 2 (Dm7)
  [16, 77, 3, 0.92], [19, 81, 2, 0.9], [22, 77, 2, 0.85], [24, 74, 2, 0.86], [26, 77, 3, 0.92], [30, 79, 2, 0.88],
  // Bar 3 (Gm7)
  [32, 82, 2, 0.95], [34, 86, 1, 0.88], [35, 82, 3, 0.92], [38, 79, 2, 0.86], [40, 77, 2, 0.88], [42, 79, 3, 0.94], [46, 81, 2, 0.88],
  // Bar 4 (C9)
  [48, 79, 3, 0.92], [51, 82, 2, 0.9], [54, 79, 2, 0.86], [56, 76, 2, 0.88], [58, 79, 2, 0.9], [60, 84, 4, 0.96],
  // Bar 5 (Fmaj7): Cheerful high dancing answer
  [64, 84, 2, 0.96], [66, 88, 1, 0.88], [67, 84, 3, 0.94], [70, 81, 2, 0.88], [72, 79, 2, 0.86], [74, 81, 3, 0.94], [78, 84, 2, 0.9],
  // Bar 6 (Dm7)
  [80, 81, 3, 0.94], [83, 79, 2, 0.88], [86, 77, 2, 0.86], [88, 74, 2, 0.85], [90, 77, 3, 0.9], [94, 81, 2, 0.88],
  // Bar 7 (Gm7)
  [96, 82, 2, 0.94], [98, 86, 1, 0.88], [99, 84, 3, 0.94], [102, 82, 2, 0.88], [104, 79, 2, 0.86], [106, 82, 3, 0.94], [110, 81, 2, 0.9],
  // Bar 8 (C9 turnaround)
  [112, 79, 2, 0.92], [114, 76, 2, 0.86], [116, 79, 2, 0.9], [118, 82, 2, 0.92], [120, 84, 3, 0.96], [123, 81, 2, 0.9], [126, 79, 2, 0.86],
]);

// 3. AURORA CHAMPIONS (108 BPM, G Major, 4/4)
// Sweeping northern-lights orchestral theme: Gmaj7 -> Em7 -> Cmaj7 -> D9
const NORTHERN_CHORDS: ReadonlyArray<readonly number[]> = [
  [55, 59, 62, 66], // Gmaj7
  [52, 55, 59, 62], // Em7
  [55, 59, 60, 64], // Cmaj7
  [54, 57, 60, 64], // D9
  [55, 59, 62, 66], // Gmaj7
  [52, 55, 59, 62], // Em7
  [55, 59, 60, 64], // Cmaj7
  [54, 57, 60, 64], // D9
];

const NORTHERN_LEAD = buildSteps([
  // Bar 1 (Gmaj7): Sweeping wide-interval northern lights celesta melody
  [0, 74, 4, 0.92], [4, 83, 6, 1.0], [10, 81, 2, 0.88], [12, 79, 4, 0.92],
  // Bar 2 (Em7)
  [16, 76, 4, 0.9], [20, 86, 6, 0.98], [26, 83, 2, 0.9], [28, 79, 4, 0.88],
  // Bar 3 (Cmaj7)
  [32, 79, 4, 0.92], [36, 84, 4, 0.98], [40, 83, 4, 0.94], [44, 79, 4, 0.88],
  // Bar 4 (D9)
  [48, 81, 6, 0.96], [54, 79, 2, 0.86], [56, 78, 4, 0.9], [60, 74, 4, 0.84],
  // Bar 5 (Gmaj7): Soaring upper aurora crest
  [64, 79, 4, 0.94], [68, 86, 6, 1.0], [74, 88, 2, 0.94], [76, 86, 4, 0.96],
  // Bar 6 (Em7)
  [80, 83, 4, 0.94], [84, 86, 4, 0.96], [88, 83, 4, 0.92], [92, 79, 4, 0.88],
  // Bar 7 (Cmaj7)
  [96, 84, 4, 0.98], [100, 88, 4, 1.0], [104, 86, 4, 0.95], [108, 83, 4, 0.9],
  // Bar 8 (D9 graceful resolution)
  [112, 81, 6, 0.96], [118, 83, 2, 0.9], [120, 81, 4, 0.92], [124, 78, 4, 0.86],
]);

// 4. MIDNIGHT 2027 (112 BPM, A Minor to C Major, 4/4)
// Stylish New Year Eve jazz countdown groove: Am9 -> Dm7 -> G9 -> Cmaj7
const MIDNIGHT_CHORDS: ReadonlyArray<readonly number[]> = [
  [57, 60, 64, 67, 71], // Am9
  [53, 57, 60, 64], // Dm9 / Dm7
  [53, 59, 62, 69], // G9
  [55, 59, 60, 64], // Cmaj7
  [57, 60, 64, 67, 71], // Am9
  [53, 57, 60, 64], // Dm9 / Dm7
  [53, 59, 62, 69], // G9
  [55, 59, 64, 71], // Cmaj7
];

const MIDNIGHT_LEAD = buildSteps([
  // Bar 1 (Am9): Stylish midnight jazz chimes
  [0, 76, 3, 0.92], [3, 79, 1, 0.82], [4, 83, 4, 0.98], [8, 81, 2, 0.88], [10, 79, 2, 0.86], [12, 76, 4, 0.9],
  // Bar 2 (Dm7)
  [16, 77, 3, 0.92], [19, 81, 1, 0.84], [20, 84, 4, 0.96], [24, 81, 2, 0.88], [26, 79, 2, 0.85], [28, 77, 4, 0.88],
  // Bar 3 (G9)
  [32, 79, 2, 0.92], [34, 81, 2, 0.9], [36, 83, 4, 0.96], [40, 86, 3, 0.98], [43, 83, 1, 0.84], [44, 81, 4, 0.9],
  // Bar 4 (Cmaj7): Bright midnight chime resolution
  [48, 79, 4, 0.94], [52, 84, 4, 1.0], [56, 83, 4, 0.92], [60, 79, 4, 0.88],
  // Bar 5 (Am9): Sparkling midnight countdown motif
  [64, 83, 2, 0.96], [66, 84, 2, 0.94], [68, 88, 4, 1.0], [72, 84, 2, 0.9], [74, 83, 2, 0.88], [76, 79, 4, 0.9],
  // Bar 6 (Dm7)
  [80, 81, 3, 0.94], [83, 84, 1, 0.86], [84, 86, 4, 0.98], [88, 84, 2, 0.9], [90, 81, 2, 0.86], [92, 77, 4, 0.88],
  // Bar 7 (G9)
  [96, 83, 2, 0.95], [98, 86, 2, 0.98], [100, 88, 4, 1.0], [104, 86, 2, 0.92], [106, 83, 2, 0.88], [108, 81, 4, 0.9],
  // Bar 8 (Cmaj7 sparkle cadence)
  [112, 84, 4, 1.0], [116, 83, 2, 0.92], [118, 79, 2, 0.88], [120, 84, 4, 0.98], [124, 79, 4, 0.86],
]);

// Authentic quarter-note walking upright bassline for Midnight 2027 (Am9 -> Dm7 -> G9 -> Cmaj7)
const MIDNIGHT_WALKING_BASS = buildSteps([
  // Bar 1 (Am9): A2 -> C3 -> B2 -> A2
  [0, 45, 4, 0.95], [4, 48, 4, 0.86], [8, 47, 4, 0.88], [12, 45, 4, 0.84],
  // Bar 2 (Dm7): D2 -> F2 -> A2 -> F#2
  [16, 38, 4, 0.95], [20, 41, 4, 0.86], [24, 45, 4, 0.9], [28, 42, 4, 0.84],
  // Bar 3 (G9): G2 -> B2 -> D3 -> B2
  [32, 43, 4, 0.95], [36, 47, 4, 0.88], [40, 50, 4, 0.9], [44, 47, 4, 0.84],
  // Bar 4 (Cmaj7): C3 -> G2 -> B2 -> G#2
  [48, 48, 4, 0.95], [52, 43, 4, 0.86], [56, 47, 4, 0.88], [60, 44, 4, 0.84],
  // Bar 5 (Am9): A2 -> E2 -> G2 -> E2
  [64, 45, 4, 0.95], [68, 40, 4, 0.86], [72, 43, 4, 0.88], [76, 40, 4, 0.84],
  // Bar 6 (Dm7): D2 -> E2 -> F2 -> F#2
  [80, 38, 4, 0.95], [84, 40, 4, 0.86], [88, 41, 4, 0.9], [92, 42, 4, 0.86],
  // Bar 7 (G9): G2 -> A2 -> B2 -> D3
  [96, 43, 4, 0.95], [100, 45, 4, 0.88], [104, 47, 4, 0.9], [108, 50, 4, 0.86],
  // Bar 8 (Cmaj7): C3 -> B2 -> A2 -> G#2 (leads back to A2!)
  [112, 48, 4, 0.95], [116, 47, 4, 0.88], [120, 45, 4, 0.88], [124, 44, 4, 0.86],
]);

// 5. ALPINE WARMUP (96 BPM, D Major, 3/4 WALTZ FEEL — 12 steps/bar, 8 bars = 96 steps!)
// Cozy ski-lodge acoustic waltz: Dmaj7 -> Bm7 -> Em7 -> A9
const ALPINE_STEPS_PER_BAR = 12;
const ALPINE_TOTAL_STEPS = 96; // 8 bars * 12 sixteenth-note steps (3 beats per bar)
const ALPINE_CHORDS: ReadonlyArray<readonly number[]> = [
  [54, 57, 61, 62], // Dmaj7
  [54, 57, 59, 62], // Bm7
  [55, 59, 62, 64], // Em7
  [55, 59, 61, 64], // A9
  [54, 57, 61, 62], // Dmaj7
  [54, 57, 59, 62], // Bm7
  [55, 59, 62, 64], // Em7
  [55, 59, 61, 64], // A9
];

const ALPINE_LEAD = buildSteps(
  [
    // Bar 1 (Dmaj7, steps 0..11): Gentle lilting music-box waltz
    [0, 78, 4, 0.92], [4, 81, 4, 0.88], [8, 86, 4, 0.98],
    // Bar 2 (Bm7, steps 12..23)
    [12, 85, 4, 0.94], [16, 83, 4, 0.88], [20, 81, 4, 0.9],
    // Bar 3 (Em7, steps 24..35)
    [24, 79, 4, 0.92], [28, 83, 4, 0.94], [32, 81, 4, 0.88],
    // Bar 4 (A9, steps 36..47)
    [36, 79, 4, 0.9], [40, 78, 4, 0.86], [44, 76, 4, 0.84],
    // Bar 5 (Dmaj7, steps 48..59)
    [48, 78, 4, 0.94], [52, 81, 4, 0.92], [56, 86, 4, 1.0],
    // Bar 6 (Bm7, steps 60..71)
    [60, 88, 4, 0.98], [64, 86, 4, 0.94], [68, 83, 4, 0.9],
    // Bar 7 (Em7, steps 72..83)
    [72, 83, 4, 0.94], [76, 81, 4, 0.9], [80, 79, 4, 0.88],
    // Bar 8 (A9 -> Dmaj7 warm waltz cadence, steps 84..95)
    [84, 81, 6, 0.94], [90, 79, 2, 0.82], [92, 76, 4, 0.86],
  ],
  ALPINE_TOTAL_STEPS,
);

// 6. GINGERBREAD BEAT (118 BPM, Bb Major, 4/4)
// Playful holiday workshop march: Bbmaj7 -> Gm7 -> Cm7 -> F9
const GINGERBREAD_CHORDS: ReadonlyArray<readonly number[]> = [
  [53, 57, 58, 62], // Bbmaj7
  [53, 55, 58, 62], // Gm7
  [55, 58, 60, 63], // Cm7
  [55, 57, 60, 63], // F9
  [53, 57, 58, 62], // Bbmaj7
  [53, 55, 58, 62], // Gm7
  [55, 58, 60, 63], // Cm7
  [55, 57, 60, 63], // F9
];

const GINGERBREAD_LEAD = buildSteps([
  // Bar 1 (Bbmaj7): Playful hopping celesta workshop dance
  [0, 77, 2, 0.92], [2, 82, 2, 0.96], [4, 86, 2, 0.98], [6, 82, 2, 0.88], [8, 81, 2, 0.9], [10, 82, 2, 0.92], [12, 77, 4, 0.88],
  // Bar 2 (Gm7)
  [16, 79, 2, 0.92], [18, 82, 2, 0.94], [20, 86, 2, 0.96], [22, 82, 2, 0.88], [24, 79, 2, 0.86], [26, 77, 2, 0.84], [28, 74, 4, 0.86],
  // Bar 3 (Cm7)
  [32, 75, 2, 0.9], [34, 79, 2, 0.94], [36, 82, 2, 0.96], [38, 84, 2, 0.98], [40, 82, 2, 0.9], [42, 79, 2, 0.86], [44, 75, 4, 0.88],
  // Bar 4 (F9)
  [48, 77, 2, 0.9], [50, 81, 2, 0.94], [52, 84, 3, 0.98], [55, 82, 1, 0.84], [56, 81, 2, 0.9], [58, 79, 2, 0.86], [60, 77, 4, 0.88],
  // Bar 5 (Bbmaj7): Joyful skipping high phrase
  [64, 82, 2, 0.96], [66, 86, 2, 0.98], [68, 89, 2, 1.0], [70, 86, 2, 0.9], [72, 84, 2, 0.92], [74, 82, 2, 0.88], [76, 81, 4, 0.9],
  // Bar 6 (Gm7)
  [80, 82, 2, 0.94], [82, 86, 2, 0.96], [84, 82, 2, 0.9], [86, 79, 2, 0.86], [88, 77, 2, 0.88], [90, 79, 2, 0.9], [92, 82, 4, 0.92],
  // Bar 7 (Cm7)
  [96, 84, 2, 0.96], [98, 82, 2, 0.92], [100, 79, 2, 0.9], [102, 75, 2, 0.86], [104, 79, 2, 0.9], [106, 82, 2, 0.94], [108, 84, 4, 0.96],
  // Bar 8 (F9 crisp workshop turnaround)
  [112, 81, 2, 0.94], [114, 84, 2, 0.96], [116, 86, 2, 0.98], [118, 84, 2, 0.92], [120, 81, 2, 0.9], [122, 79, 2, 0.86], [124, 77, 4, 0.88],
]);

// 7. GLACIER RUSH (124 BPM, E Minor to G Major, 4/4)
// Crisp, energetic winter tournament theme: Em7 -> Cmaj7 -> Gmaj7 -> D9
const GLACIER_CHORDS: ReadonlyArray<readonly number[]> = [
  [55, 59, 62, 64], // Em7
  [55, 59, 60, 64], // Cmaj7
  [55, 59, 62, 66], // Gmaj7
  [54, 57, 60, 64], // D9
  [55, 59, 62, 64], // Em7
  [55, 59, 60, 64], // Cmaj7
  [55, 59, 62, 66], // Gmaj7
  [54, 57, 60, 64], // D9
];

const GLACIER_LEAD = buildSteps([
  // Bar 1 (Em7): Energetic crystalline ice-bell tournament hook
  [0, 76, 2, 0.94], [2, 79, 2, 0.9], [4, 83, 4, 0.98], [8, 81, 2, 0.9], [10, 79, 2, 0.88], [12, 76, 4, 0.9],
  // Bar 2 (Cmaj7)
  [16, 79, 2, 0.92], [18, 83, 2, 0.94], [20, 84, 4, 0.98], [24, 83, 2, 0.92], [26, 79, 2, 0.88], [28, 76, 4, 0.88],
  // Bar 3 (Gmaj7): Bright lift into G major
  [32, 79, 2, 0.94], [34, 83, 2, 0.96], [36, 86, 4, 1.0], [40, 83, 2, 0.92], [42, 79, 2, 0.88], [44, 83, 4, 0.92],
  // Bar 4 (D9)
  [48, 81, 2, 0.92], [50, 86, 2, 0.98], [52, 84, 2, 0.92], [54, 81, 2, 0.88], [56, 78, 4, 0.9], [60, 81, 4, 0.92],
  // Bar 5 (Em7): Higher glacier rush phrase
  [64, 88, 3, 1.0], [67, 86, 1, 0.88], [68, 83, 2, 0.94], [70, 79, 2, 0.88], [72, 83, 2, 0.92], [74, 86, 2, 0.96], [76, 83, 4, 0.92],
  // Bar 6 (Cmaj7)
  [80, 84, 3, 0.96], [83, 83, 1, 0.86], [84, 79, 2, 0.9], [86, 76, 2, 0.86], [88, 79, 2, 0.9], [90, 83, 2, 0.94], [92, 84, 4, 0.94],
  // Bar 7 (Gmaj7)
  [96, 86, 2, 0.98], [98, 88, 2, 1.0], [100, 91, 4, 1.0], [104, 86, 2, 0.94], [106, 83, 2, 0.9], [108, 79, 4, 0.9],
  // Bar 8 (D9 crisp cadence)
  [112, 81, 2, 0.94], [114, 83, 2, 0.94], [116, 86, 4, 0.98], [120, 83, 2, 0.92], [122, 81, 2, 0.88], [124, 78, 4, 0.88],
]);

// 8. VICTORY DANCE (122 BPM, Eb Major, 4/4)
// Joyful trophy-celebration warm horn-pad & bell anthem: Ebmaj7 -> Cm7 -> Fm7 -> Bb9
const VICTORY_CHORDS: ReadonlyArray<readonly number[]> = [
  [55, 58, 62, 63], // Ebmaj7
  [55, 58, 60, 63], // Cm7
  [53, 56, 60, 63], // Fm7
  [53, 56, 60, 62], // Bb9
  [55, 58, 62, 63], // Ebmaj7
  [55, 58, 60, 63], // Cm7
  [53, 56, 60, 63], // Fm7
  [53, 56, 60, 62], // Bb9
];

const VICTORY_LEAD = buildSteps([
  // Bar 1 (Ebmaj7): Celebratory warm horn & bell fanfare
  [0, 75, 2, 0.95], [2, 79, 2, 0.94], [4, 82, 4, 1.0], [8, 86, 2, 0.98], [10, 82, 2, 0.92], [12, 79, 4, 0.92],
  // Bar 2 (Cm7)
  [16, 79, 2, 0.94], [18, 82, 2, 0.95], [20, 84, 4, 0.98], [24, 82, 2, 0.92], [26, 79, 2, 0.88], [28, 75, 4, 0.9],
  // Bar 3 (Fm7)
  [32, 77, 2, 0.92], [34, 80, 2, 0.94], [36, 84, 4, 0.98], [40, 82, 2, 0.92], [42, 80, 2, 0.88], [44, 77, 4, 0.9],
  // Bar 4 (Bb9)
  [48, 82, 3, 0.96], [51, 84, 1, 0.88], [52, 86, 4, 1.0], [56, 82, 2, 0.92], [58, 80, 2, 0.88], [60, 79, 4, 0.9],
  // Bar 5 (Ebmaj7): Trophy-lift joyous chorus
  [64, 87, 3, 1.0], [67, 86, 1, 0.9], [68, 87, 2, 0.98], [70, 82, 2, 0.92], [72, 79, 2, 0.9], [74, 82, 2, 0.94], [76, 87, 4, 1.0],
  // Bar 6 (Cm7)
  [80, 84, 2, 0.96], [82, 82, 2, 0.92], [84, 79, 4, 0.94], [88, 82, 2, 0.92], [90, 84, 2, 0.96], [92, 82, 4, 0.92],
  // Bar 7 (Fm7)
  [96, 80, 2, 0.94], [98, 84, 2, 0.96], [100, 87, 4, 1.0], [104, 84, 2, 0.94], [106, 80, 2, 0.9], [108, 77, 4, 0.9],
  // Bar 8 (Bb9 bright fanfare cadence)
  [112, 82, 2, 0.95], [114, 84, 2, 0.95], [116, 86, 4, 1.0], [120, 82, 2, 0.92], [122, 80, 2, 0.88], [124, 77, 4, 0.88],
]);

// 9. STARLIGHT FINALE (92 BPM, F Major, 4/4)
// Emotional, cinematic winter evening ballad: Fmaj7 -> Dm9 -> Bbmaj7 -> C9
const STARLIGHT_CHORDS: ReadonlyArray<readonly number[]> = [
  [53, 57, 60, 64], // Fmaj7
  [52, 53, 57, 60], // Dm9
  [53, 57, 58, 62], // Bbmaj7
  [55, 58, 62, 64], // C9
  [53, 57, 60, 64], // Fmaj7
  [52, 53, 57, 60], // Dm9
  [53, 57, 58, 62], // Bbmaj7
  [55, 58, 62, 64], // C9
];

const STARLIGHT_LEAD = buildSteps([
  // Bar 1 (Fmaj7): Expressive winter evening music-box piano melody
  [0, 77, 4, 0.92], [4, 81, 4, 0.96], [8, 84, 6, 1.0], [14, 81, 2, 0.84],
  // Bar 2 (Dm9)
  [16, 79, 6, 0.94], [22, 77, 2, 0.84], [24, 76, 4, 0.9], [28, 74, 4, 0.86],
  // Bar 3 (Bbmaj7)
  [32, 74, 4, 0.9], [36, 77, 4, 0.94], [40, 81, 6, 0.98], [46, 79, 2, 0.86],
  // Bar 4 (C9)
  [48, 79, 6, 0.94], [54, 77, 2, 0.84], [56, 76, 8, 0.88],
  // Bar 5 (Fmaj7): Tender soaring starlight climb
  [64, 81, 4, 0.96], [68, 84, 4, 0.98], [72, 88, 6, 1.0], [78, 86, 2, 0.88],
  // Bar 6 (Dm9)
  [80, 84, 6, 0.96], [86, 81, 2, 0.86], [88, 79, 4, 0.9], [92, 76, 4, 0.86],
  // Bar 7 (Bbmaj7)
  [96, 81, 4, 0.96], [100, 82, 4, 0.98], [104, 81, 4, 0.94], [108, 77, 4, 0.9],
  // Bar 8 (C9 warm glowing resolve)
  [112, 79, 6, 0.94], [118, 81, 2, 0.88], [120, 79, 4, 0.9], [124, 76, 4, 0.84],
]);

// 10. ETERNAL LEGENDS (114 BPM, C Major, 4/4)
// Grand, triumphant holiday championship finale:
// Cmaj7 -> G/B -> Am7 -> Fmaj7 -> Dm7 -> G9 -> Cmaj7 -> G9
const ETERNAL_CHORDS: ReadonlyArray<readonly number[]> = [
  [60, 64, 67, 71], // Cmaj7
  [59, 62, 67, 71], // G/B
  [57, 60, 64, 67], // Am7
  [53, 57, 60, 64], // Fmaj7
  [57, 60, 62, 65], // Dm7
  [55, 59, 65, 69], // G9
  [60, 64, 67, 71], // Cmaj7
  [55, 59, 65, 69], // G9 (grand turnaround into Bar 1 Cmaj7)
];

const ETERNAL_LEAD = buildSteps([
  // Bar 1 (Cmaj7): Grand soaring championship bell melody
  [0, 79, 4, 0.96], [4, 84, 6, 1.0], [10, 83, 2, 0.9], [12, 84, 4, 0.96],
  // Bar 2 (G/B)
  [16, 86, 4, 1.0], [20, 83, 4, 0.94], [24, 79, 4, 0.9], [28, 83, 4, 0.94],
  // Bar 3 (Am7)
  [32, 84, 4, 0.98], [36, 81, 4, 0.94], [40, 76, 4, 0.9], [44, 81, 4, 0.94],
  // Bar 4 (Fmaj7)
  [48, 84, 4, 0.98], [52, 83, 2, 0.92], [54, 81, 2, 0.9], [56, 79, 4, 0.92], [60, 76, 4, 0.9],
  // Bar 5 (Dm7)
  [64, 77, 4, 0.94], [68, 81, 4, 0.96], [72, 86, 4, 1.0], [76, 84, 4, 0.96],
  // Bar 6 (G9)
  [80, 83, 4, 0.98], [84, 86, 4, 1.0], [88, 88, 4, 1.0], [92, 86, 4, 0.96],
  // Bar 7 (Cmaj7): Triumphant peak
  [96, 88, 6, 1.0], [102, 86, 2, 0.92], [104, 84, 4, 0.98], [108, 79, 4, 0.92],
  // Bar 8 (G9 grand fanfare lift)
  [112, 83, 4, 0.96], [116, 86, 4, 1.0], [120, 83, 4, 0.94], [124, 79, 4, 0.9],
]);

// Lush second celesta harmony voice (warm parallel 3rds/6ths underneath the lead!)
const ETERNAL_HARMONY = buildSteps([
  // Bar 1 (Cmaj7)
  [0, 76, 4, 0.68], [4, 79, 6, 0.72], [10, 79, 2, 0.64], [12, 79, 4, 0.68],
  // Bar 2 (G/B)
  [16, 83, 4, 0.72], [20, 79, 4, 0.68], [24, 74, 4, 0.64], [28, 79, 4, 0.68],
  // Bar 3 (Am7)
  [32, 79, 4, 0.7], [36, 76, 4, 0.68], [40, 72, 4, 0.64], [44, 76, 4, 0.68],
  // Bar 4 (Fmaj7)
  [48, 81, 4, 0.72], [52, 79, 2, 0.66], [54, 77, 2, 0.64], [56, 76, 4, 0.66], [60, 72, 4, 0.64],
  // Bar 5 (Dm7)
  [64, 74, 4, 0.68], [68, 77, 4, 0.7], [72, 81, 4, 0.72], [76, 81, 4, 0.7],
  // Bar 6 (G9)
  [80, 79, 4, 0.7], [84, 83, 4, 0.72], [88, 83, 4, 0.72], [92, 81, 4, 0.68],
  // Bar 7 (Cmaj7)
  [96, 84, 6, 0.74], [102, 83, 2, 0.68], [104, 79, 4, 0.7], [108, 76, 4, 0.66],
  // Bar 8 (G9)
  [112, 79, 4, 0.7], [116, 83, 4, 0.72], [120, 79, 4, 0.68], [124, 74, 4, 0.64],
]);

export const SOUNDTRACK_TRACKS: readonly SoundtrackTrackSpec[] = [
  {
    id: 'snowfield_kickoff',
    trackNumber: 1,
    title: sanitizeStoryText('SNOWFIELD KICKOFF'),
    keyLabel: sanitizeStoryText('C Major'),
    moodLabel: sanitizeStoryText('Winter Anthem'),
    bpm: 116,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Bright winter stadium anthem with warm felt piano and soaring celesta bells.',
    ),
    leadVoice: 'celesta',
    padVoice: 'felt_piano',
    bassStyle: 'upright_root_fifth',
    drumStyle: 'sleigh_groove',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: SNOWFIELD_CHORDS,
    leadSteps: SNOWFIELD_LEAD,
    counterSteps: buildChordArp(
      SNOWFIELD_CHORDS,
      [
        [6, 2, 12, 2],
        [14, 3, 12, 2],
      ],
      16,
      0.46,
    ),
    bassSteps: buildBarBass(
      [48, 45, 38, 43, 48, 45, 38, 43],
      [
        [0, 0, 4],
        [4, 7, 4],
        [8, 0, 4],
        [12, 7, 4],
      ],
      16,
    ),
  },
  {
    id: 'sleigh_samba',
    trackNumber: 2,
    title: sanitizeStoryText('SLEIGH BELLS SAMBA'),
    keyLabel: sanitizeStoryText('F Major'),
    moodLabel: sanitizeStoryText('Holiday Samba'),
    bpm: 120,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Sunny holiday samba groove with bouncy upright bass and dancing celesta bells.',
    ),
    leadVoice: 'celesta',
    padVoice: 'felt_piano_samba',
    bassStyle: 'upright_samba',
    drumStyle: 'holiday_samba',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: SAMBA_CHORDS,
    leadSteps: SAMBA_LEAD,
    counterSteps: buildChordArp(
      SAMBA_CHORDS,
      [
        [4, 1, 12, 2],
        [12, 3, 12, 2],
      ],
      16,
      0.44,
    ),
    bassSteps: buildBarBass(
      [41, 38, 43, 36, 41, 38, 43, 36],
      [
        [0, 0, 3],
        [3, 7, 3],
        [6, 0, 2],
        [8, 0, 3],
        [11, 7, 3],
        [14, 5, 2],
      ],
      16,
    ),
  },
  {
    id: 'northern_champions',
    trackNumber: 3,
    title: sanitizeStoryText('AURORA CHAMPIONS'),
    keyLabel: sanitizeStoryText('G Major'),
    moodLabel: sanitizeStoryText('Northern Orchestra'),
    bpm: 108,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Sweeping northern lights orchestra with warm strings and soaring winter bell melodies.',
    ),
    leadVoice: 'celesta_wide',
    padVoice: 'strings_pad',
    bassStyle: 'upright_warm',
    drumStyle: 'winter_pulse',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: NORTHERN_CHORDS,
    leadSteps: NORTHERN_LEAD,
    counterSteps: buildChordArp(
      NORTHERN_CHORDS,
      [
        [0, 1, 12, 4],
        [6, 2, 12, 4],
        [12, 3, 12, 4],
      ],
      16,
      0.48,
    ),
    bassSteps: buildBarBass(
      [43, 40, 36, 38, 43, 40, 36, 38],
      [
        [0, 0, 8],
        [8, 7, 4],
        [12, 0, 4],
      ],
      16,
    ),
  },
  {
    id: 'midnight_2027',
    trackNumber: 4,
    title: sanitizeStoryText('MIDNIGHT 2027'),
    keyLabel: sanitizeStoryText('A Minor to C Major'),
    moodLabel: sanitizeStoryText('Midnight Jazz'),
    bpm: 112,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Stylish New Year Eve groove with jazzy piano chords and sparkling chimes.',
    ),
    leadVoice: 'celesta',
    padVoice: 'felt_piano_jazz',
    bassStyle: 'upright_walking',
    drumStyle: 'brushed_jazz',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: MIDNIGHT_CHORDS,
    leadSteps: MIDNIGHT_LEAD,
    counterSteps: buildChordArp(
      MIDNIGHT_CHORDS,
      [
        [6, 3, 12, 3],
        [14, 2, 12, 2],
      ],
      16,
      0.46,
    ),
    bassSteps: MIDNIGHT_WALKING_BASS,
  },
  {
    id: 'alpine_warmup',
    trackNumber: 5,
    title: sanitizeStoryText('ALPINE WARMUP'),
    keyLabel: sanitizeStoryText('D Major'),
    moodLabel: sanitizeStoryText('Lodge Waltz'),
    bpm: 96,
    beatsPerBar: 3,
    stepsPerBar: ALPINE_STEPS_PER_BAR,
    totalSteps: ALPINE_TOTAL_STEPS,
    description: sanitizeStoryText(
      'Cozy mountain lodge waltz with gentle music box bells and warm bass.',
    ),
    leadVoice: 'music_box',
    padVoice: 'felt_piano_waltz',
    bassStyle: 'upright_waltz',
    drumStyle: 'waltz_brushes',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: ALPINE_CHORDS,
    leadSteps: ALPINE_LEAD,
    counterSteps: buildChordArp(
      ALPINE_CHORDS,
      [
        [4, 2, 12, 4],
        [8, 3, 12, 4],
      ],
      ALPINE_STEPS_PER_BAR,
      0.42,
    ),
    bassSteps: buildBarBass(
      [50, 47, 40, 45, 50, 47, 40, 45],
      [
        [0, 0, 6],
        [8, -5, 4],
      ],
      ALPINE_STEPS_PER_BAR,
    ),
  },
  {
    id: 'gingerbread_beat',
    trackNumber: 6,
    title: sanitizeStoryText('GINGERBREAD BEAT'),
    keyLabel: sanitizeStoryText('Bb Major'),
    moodLabel: sanitizeStoryText('Workshop March'),
    bpm: 118,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Playful holiday workshop march with bouncy plucked bass and joyful sleigh bells.',
    ),
    leadVoice: 'celesta',
    padVoice: 'felt_piano_march',
    bassStyle: 'upright_pizzicato',
    drumStyle: 'workshop_march',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: false,
    chords: GINGERBREAD_CHORDS,
    leadSteps: GINGERBREAD_LEAD,
    counterSteps: buildChordArp(
      GINGERBREAD_CHORDS,
      [
        [4, 1, 12, 2],
        [12, 2, 12, 2],
      ],
      16,
      0.44,
    ),
    bassSteps: buildBarBass(
      [46, 43, 48, 41, 46, 43, 48, 41],
      [
        [0, 0, 2],
        [4, 7, 2],
        [8, 0, 2],
        [10, 4, 2],
        [12, 7, 2],
        [14, 5, 2],
      ],
      16,
    ),
  },
  {
    id: 'glacier_overtime',
    trackNumber: 7,
    title: sanitizeStoryText('GLACIER RUSH'),
    keyLabel: sanitizeStoryText('E Minor to G Major'),
    moodLabel: sanitizeStoryText('Winter Tournament'),
    bpm: 124,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Crisp winter tournament pulse with driving upright bass and shimmering ice bells.',
    ),
    leadVoice: 'celesta',
    padVoice: 'felt_piano',
    bassStyle: 'upright_driving',
    drumStyle: 'tournament_pulse',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: GLACIER_CHORDS,
    leadSteps: GLACIER_LEAD,
    // Shimmering cascading ice-bell arpeggios through Em7 -> Cmaj7 -> Gmaj7 -> D9
    counterSteps: buildChordArp(
      GLACIER_CHORDS,
      [
        [0, 0, 12, 2],
        [2, 1, 12, 2],
        [4, 2, 12, 2],
        [6, 3, 12, 2],
        [8, 2, 12, 2],
        [10, 1, 12, 2],
        [12, 2, 12, 2],
        [14, 3, 12, 2],
      ],
      16,
      0.52,
    ),
    bassSteps: buildBarBass(
      [40, 36, 43, 38, 40, 36, 43, 38],
      [
        [0, 0, 2],
        [2, 0, 2],
        [4, 7, 2],
        [6, 0, 2],
        [8, 12, 2],
        [10, 7, 2],
        [12, 7, 2],
        [14, 5, 2],
      ],
      16,
    ),
  },
  {
    id: 'victory_dance',
    trackNumber: 8,
    title: sanitizeStoryText('VICTORY DANCE'),
    keyLabel: sanitizeStoryText('Eb Major'),
    moodLabel: sanitizeStoryText('Trophy Celebration'),
    bpm: 122,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Joyful trophy celebration anthem with warm harmonic horns and festive sleigh bells.',
    ),
    leadVoice: 'warm_horn_bell',
    padVoice: 'felt_piano_dance',
    bassStyle: 'upright_dance',
    drumStyle: 'victory_festive',
    sleighBellsEnabled: true,
    crowdClapsEnabled: true,
    bellChimeAccentEnabled: true,
    chords: VICTORY_CHORDS,
    leadSteps: VICTORY_LEAD,
    counterSteps: buildChordArp(
      VICTORY_CHORDS,
      [
        [2, 2, 12, 2],
        [6, 3, 12, 2],
        [10, 2, 12, 2],
        [14, 1, 12, 2],
      ],
      16,
      0.48,
    ),
    bassSteps: buildBarBass(
      [39, 48, 41, 46, 39, 48, 41, 46],
      [
        [0, 0, 2],
        [3, 7, 2],
        [6, 0, 2],
        [8, 0, 2],
        [10, 7, 2],
        [12, 12, 2],
        [14, 7, 2],
      ],
      16,
    ),
  },
  {
    id: 'starlight_whistle',
    trackNumber: 9,
    title: sanitizeStoryText('STARLIGHT FINALE'),
    keyLabel: sanitizeStoryText('F Major'),
    moodLabel: sanitizeStoryText('Evening Ballad'),
    bpm: 92,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Emotional winter evening ballad with expressive music box piano and lush strings.',
    ),
    leadVoice: 'felt_celesta_ballad',
    padVoice: 'strings_pad',
    bassStyle: 'upright_warm',
    drumStyle: 'ballad_sleigh',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: STARLIGHT_CHORDS,
    leadSteps: STARLIGHT_LEAD,
    counterSteps: buildChordArp(
      STARLIGHT_CHORDS,
      [
        [0, 1, 12, 4],
        [4, 2, 12, 4],
        [8, 3, 12, 4],
        [12, 2, 12, 4],
      ],
      16,
      0.44,
    ),
    bassSteps: buildBarBass(
      [41, 38, 46, 48, 41, 38, 46, 48],
      [
        [0, 0, 8],
        [8, 7, 8],
      ],
      16,
    ),
  },
  {
    id: 'eternal_legends',
    trackNumber: 10,
    title: sanitizeStoryText('ETERNAL LEGENDS'),
    keyLabel: sanitizeStoryText('C Major'),
    moodLabel: sanitizeStoryText('Grand Finale'),
    bpm: 114,
    beatsPerBar: 4,
    stepsPerBar: 16,
    totalSteps: 128,
    description: sanitizeStoryText(
      'Grand holiday championship finale uniting soaring celesta harmonies and rich orchestral chords.',
    ),
    leadVoice: 'celesta_duet',
    padVoice: 'orchestral_finale',
    bassStyle: 'upright_resonant',
    drumStyle: 'championship_finale',
    sleighBellsEnabled: true,
    crowdClapsEnabled: false,
    bellChimeAccentEnabled: true,
    chords: ETERNAL_CHORDS,
    leadSteps: ETERNAL_LEAD,
    harmonySteps: ETERNAL_HARMONY,
    counterSteps: buildChordArp(
      ETERNAL_CHORDS,
      [
        [4, 2, 12, 4],
        [12, 3, 12, 4],
      ],
      16,
      0.48,
    ),
    bassSteps: buildBarBass(
      [48, 47, 45, 41, 38, 43, 48, 43],
      [
        [0, 0, 6],
        [6, 7, 2],
        [8, 0, 4],
        [12, 7, 4],
      ],
      16,
    ),
  },
] as const;

export const SOUNDTRACK_SELECTION_ORDER: readonly TrackSelectionId[] = [
  'auto',
  ...SOUNDTRACK_TRACKS.map((t) => t.id),
];

const TRACK_BY_ID_MAP = new Map<SoundtrackId, SoundtrackTrackSpec>(
  SOUNDTRACK_TRACKS.map((t) => [t.id, t]),
);

export function isValidSoundtrackId(id: unknown): id is SoundtrackId {
  return (
    typeof id === 'string' && TRACK_BY_ID_MAP.has(id as SoundtrackId)
  );
}

export function isValidTrackSelectionId(id: unknown): id is TrackSelectionId {
  return id === 'auto' || isValidSoundtrackId(id);
}

export function getSoundtrackById(id: string): SoundtrackTrackSpec {
  return TRACK_BY_ID_MAP.get(id as SoundtrackId) ?? SOUNDTRACK_TRACKS[0];
}

export function getSoundtrackByIndex(index: number): SoundtrackTrackSpec {
  const total = SOUNDTRACK_TRACKS.length;
  const safe = Number.isFinite(index)
    ? ((Math.floor(index) % total) + total) % total
    : 0;
  return SOUNDTRACK_TRACKS[safe];
}

export function getTrackIndexById(id: string): number {
  const idx = SOUNDTRACK_TRACKS.findIndex((t) => t.id === id);
  return idx >= 0 ? idx : 0;
}

export function formatTrackBadge(track: SoundtrackTrackSpec): string {
  const num = String(track.trackNumber).padStart(2, '0');
  const total = String(SOUNDTRACK_TRACKS.length).padStart(2, '0');
  return sanitizeStoryText(
    `TRACK ${num} OF ${total}: ${track.title.toUpperCase()}`,
  );
}

export interface AutoTrackContext {
  screen:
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
  mode?:
    | 'TITLE'
    | 'LOCKER_ROOM'
    | 'HOLIDAY_CUP'
    | 'ENDLESS'
    | 'STORY_PROLOGUE'
    | 'CAREER';
  stageIndex?: number; // 1..5
  careerSeason?: number; // 1..20
  careerEpisode?: number; // 1..20
  storyChapter?: number; // 1..5
  storyInFinale?: boolean;
  endlessStreak?: number;
  endlessKeeperLevel?: number;
}

/**
 * Smart Context-Aware Auto Soundtrack Router (`selectedTrackId === 'auto'`).
 * Picks the exact fitting warm holiday orchestral & acoustic track for every
 * screen, realm, tournament stage, prologue chapter, and streak escalation.
 */
export function resolveAutoTrackId(ctx: AutoTrackContext): SoundtrackId {
  if (ctx.screen === 'LOCKER_ROOM' || ctx.mode === 'LOCKER_ROOM') {
    return 'victory_dance';
  }
  if (ctx.screen === 'TITLE' || ctx.mode === 'TITLE') {
    return 'snowfield_kickoff';
  }
  if (ctx.storyInFinale) {
    return 'starlight_whistle';
  }
  if (ctx.screen === 'GAMEOVER') {
    return 'starlight_whistle';
  }

  // ROAD TO 2027 Prologue
  if (ctx.mode === 'STORY_PROLOGUE') {
    const ch = ctx.storyChapter ?? 1;
    if (ch >= 5) {
      return ctx.screen === 'CUP_WON' ? 'starlight_whistle' : 'midnight_2027';
    }
    return 'alpine_warmup';
  }

  // CAREER SEASONS (Realms I-IV across Seasons 1..20)
  if (ctx.mode === 'CAREER') {
    const season = Math.max(1, Math.min(20, ctx.careerSeason ?? 1));
    const ep = Math.max(1, Math.min(20, ctx.careerEpisode ?? 1));
    if (season === 20 && ep === 20) {
      return ctx.screen === 'STAGE_ADVANCE' || ctx.screen === 'CUP_WON'
        ? 'starlight_whistle'
        : 'midnight_2027';
    }
    if (season >= 16) {
      // Realm IV: 2027 Timekeeper Citadel
      return season === 19 && ep >= 16 ? 'midnight_2027' : 'eternal_legends';
    }
    if (season >= 11) {
      // Realm III: Aurora Glacier and Crystal Fjord
      return season % 2 === 1 ? 'glacier_overtime' : 'northern_champions';
    }
    if (season >= 6) {
      // Realm II: Gingerbread and Toymaker Kingdom
      return season === 10 && ep === 20
        ? 'northern_champions'
        : 'gingerbread_beat';
    }
    // Realm I: Alpine Snow Town (Seasons 1-5)
    if (season === 5 && ep === 20) {
      return 'northern_champions';
    }
    return season % 2 === 0 ? 'sleigh_samba' : 'snowfield_kickoff';
  }

  // ENDLESS STREAK
  if (ctx.mode === 'ENDLESS') {
    const streak = ctx.endlessStreak ?? 0;
    const keeperLv = ctx.endlessKeeperLevel ?? 1;
    if (streak >= 6 || keeperLv >= 3) {
      return 'glacier_overtime';
    }
    return 'sleigh_samba';
  }

  // 2027 HOLIDAY CUP (5-Stage Knockout Ladder)
  const stage = Math.max(1, Math.min(5, ctx.stageIndex ?? 1));
  if (ctx.screen === 'CUP_WON' || stage >= 5) {
    return 'midnight_2027';
  }
  if (stage === 4) {
    return 'northern_champions';
  }
  if (stage === 3) {
    return 'gingerbread_beat';
  }
  if (stage === 2) {
    return 'sleigh_samba';
  }
  return 'snowfield_kickoff';
}
