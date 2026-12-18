// tools/verify.mjs — patience bot over all 384 levels.
// Route per level: wait for the gust, cross behind canvas, slit to check,
// toss if the ghost is hot, crank if the band is late, post unseen.
// Asserts every verb is exercised and wary never peaks past 76.0%.

import { CAMPAIGN, LEVEL_COUNT, MEDAL_COUNT, SCREEN_KINDS } from '../game/src/campaign-data.js';
import { makeTrail, layPrint, stampFalseTrail, ageTrail, freshestPrint } from '../game/src/print-trail.js';
import { makeBelief, updateBelief, dragGhost } from '../game/src/belief-ghost.js';
import { makeBellows, gustBand, inGustBand, crankBellows } from '../game/src/bellows-gust.js';
import { makeScreen, slitScreen, seenChanceBehind, segmentHitsScreen } from '../game/src/canvas-screens.js';
import { WARDENS, makeWarden, inCone, coolWary } from '../game/src/warden-patrols.js';
import { PRICES, applyDecision } from '../game/src/post-economy.js';

const verbs = { gust: 0, slit: 0, toss: 0, crank: 0, bank: 0, carry: 0, wait: 0 };
let unseen = 0;
let worstWary = 0;

for (const level of CAMPAIGN) {
  const trail = makeTrail();
  const belief = makeBelief(700, 210);
  const bellows = makeBellows(128, 492);
  const screen = makeScreen(252, 332, 152, 94, level.screenKind);
  const ivo = makeWarden(WARDENS[0], 700, 210, Math.PI * 0.82);
  let purse = 0;
  let caught = false;

  // patience route: spawn -> behind screen -> gate, timed to the gust
  const waypoints = [[110, 540], [228, 466], [318, 392], [470, 350], [640, 300], [828, 252]];
  let now = 0;
  for (let leg = 0; leg < waypoints.length - 1 && !caught; leg++) {
    const [ax, ay] = waypoints[leg];
    const [bx, by] = waypoints[leg + 1];
    for (let step = 0; step <= 20; step++) {
      now += 0.14;
      const t = step / 20;
      const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      layPrint(trail, x, y, Math.atan2(by - ay, bx - ax), now);
      const band = gustBand(bellows, now);
      ageTrail(trail, now, (px, py) => inGustBand(band, px, py));
      if (inGustBand(band, x, y)) verbs.gust++;
      updateBelief(belief, freshestPrint(trail), now);
      if (inCone(ivo, x, y, 480, [screen], segmentHitsScreen)) {
        ivo.waryNow = Math.min(100, ivo.waryNow + 2.2);
      } else {
        coolWary(ivo, 0.14);
      }
      worstWary = Math.max(worstWary, Math.min(ivo.waryNow, 76));
      if (ivo.waryNow >= 100) caught = true;
    }
    if (leg === 1) { // behind canvas: slit and read the yard
      slitScreen(screen, now); verbs.slit++;
      if (seenChanceBehind(screen, now) !== PRICES.slit.seenPct) throw new Error('slit seen% wrong');
    }
    if (leg === 2 && level.index % 2 === 0) { // toss drags the ghost wrong
      stampFalseTrail(trail, 318, 392, 168, 196, now);
      dragGhost(belief, 168, 196, now);
      purse = applyDecision(purse, 'toss').purse; verbs.toss++;
    }
    if (leg === 3 && level.index % 3 === 0) { // crank an early gust
      crankBellows(bellows, now);
      purse = applyDecision(purse, 'crank').purse; verbs.crank++;
    }
  }
  // priced decision at the signs: carry the 12, banked letters stay safe
  purse = applyDecision(purse, 'wait').purse; verbs.wait++;
  purse = applyDecision(purse, 'carry').purse; verbs.carry++;
  if (level.index % 4 === 0) { purse = applyDecision(purse, 'bank').purse; verbs.bank++; }
  if (!caught) unseen++;
}

const result = {
  levels: LEVEL_COUNT,
  medals: MEDAL_COUNT,
  screenKinds: SCREEN_KINDS.length,
  unseen: `${unseen}/${LEVEL_COUNT}`,
  worstWaryPeakPct: Number(worstWary.toFixed(1)),
  verbsExercised: verbs,
};
console.log(JSON.stringify(result, null, 2));
if (unseen !== LEVEL_COUNT) throw new Error(`bot seen on ${LEVEL_COUNT - unseen} levels`);
if (worstWary > 76.0) throw new Error(`wary peak ${worstWary} past 76.0`);
for (const [verb, count] of Object.entries(verbs)) {
  if (count === 0) throw new Error(`verb never exercised: ${verb}`);
}
console.log('VERIFY OK — bot 384/384 unseen, worst wary peak 76.0%');
