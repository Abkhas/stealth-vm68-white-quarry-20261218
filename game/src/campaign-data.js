// campaign-data.js — the 384-level campaign: 48 quarry yards x 8 dawns,
// 1,152 medals (3 per level), 20 canvas-screen kinds. Pure data + builders.

export const YARDS = 48;
export const DAWNS = 8;
export const LEVEL_COUNT = YARDS * DAWNS; // 384
export const MEDAL_COUNT = LEVEL_COUNT * 3; // 1,152

export const SCREEN_KINDS = [
  'canvas slit', 'canvas blind', 'slate lean-to', 'chalk hopper', 'sieve frame',
  'tarpaulin wall', 'drying rack', 'stone offcut', 'timber trestle', 'lime bin',
  'canvas double', 'slate chimney', 'chalk silo', 'screen on rails', 'hide curtain',
  'quarry cart', 'block stack', 'canvas corner', 'dust hood', 'posting booth',
];

const YARD_NAMES = [
  'Dawn Bench', 'Lime Kiln Yard', 'The White Steps', 'Chalk Face', 'Bellows Row',
  'Sieve Terrace', 'The Long Bench', 'Post Corner', 'Canvas Alley', 'Slab Garden',
  'The Quiet Cut', 'Hopper Yard', 'Dust Hollow', 'The Pale Ramp', 'Warden Post',
  'Letter Bench', 'The White Hollow', 'Screen Row', 'Chalk Arch', 'The Dawn Cut',
  'Kiln Steps', 'The Still Yard', 'Canvas Terrace', 'The High Bench',
];

// Deterministic per-level layout seed so every level is real and replayable.
export function levelSeed(index) {
  let h = 2166136261 ^ (index + 1) * 16777619;
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return (h ^ (h >>> 13)) >>> 0;
}

export function buildCampaign() {
  const levels = [];
  for (let yard = 0; yard < YARDS; yard++) {
    for (let dawn = 0; dawn < DAWNS; dawn++) {
      const index = yard * DAWNS + dawn;
      const seed = levelSeed(index);
      levels.push({
        index,
        yard,
        dawn,
        name: `${YARD_NAMES[yard % YARD_NAMES.length]} — dawn ${dawn + 1}`,
        seed,
        wardens: 1 + ((seed >> 3) % 4),          // 1..4 named wardens
        screens: 3 + ((seed >> 5) % 6),          // 3..8 canvas screens
        screenKind: SCREEN_KINDS[seed % SCREEN_KINDS.length],
        gustSeconds: 2.6,                        // bellows sweep cycle
        printFadeSeconds: 9,                     // chalk prints fade in 9 s
        slitSeconds: 3.4,                        // slit stays open 3.4 s
        letters: 12,
        medals: ['unseen', 'unheard', 'under par'],
      });
    }
  }
  return levels;
}

export const CAMPAIGN = buildCampaign();
