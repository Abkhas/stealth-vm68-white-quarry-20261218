// main.js — playable loop: move, slit, toss, crank, bank/carry/wait.
// WASD/arrows move · E slit screen · Q toss chalk sack (−$15) ·
// F crank bellows (−$10) · 1 bank · 2 carry · 3 wait · R restart.
// Reach EXIT with the satchel unseen; caught in a cone loses all.

import { coverState, drawScene } from './quarry-engine.js';
import { SHOT_STATES } from './shot-states.js';
import { makeTrail, layPrint, stampFalseTrail, ageTrail, freshestPrint } from './print-trail.js';
import { makeBelief, updateBelief, dragGhost } from './belief-ghost.js';
import { makeBellows, gustBand, inGustBand, crankBellows } from './bellows-gust.js';
import { makeScreen, slitScreen, segmentHitsScreen } from './canvas-screens.js';
import { WARDENS, makeWarden, inCone, coolWary } from './warden-patrols.js';
import { applyDecision, medalFor } from './post-economy.js';
import { CAMPAIGN } from './campaign-data.js';

const canvas = document.getElementById('yard');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

// Screenshot states: ?shot=1..4 renders one mid-action moment, frozen.
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) {
  drawScene(ctx, SHOT_STATES[shot - 1](100));
} else {
  play();
}

function play() {
  const level = CAMPAIGN[Number(params.get('level') || 0) % CAMPAIGN.length];
  const keys = new Set();
  let state = freshState(level);
  addEventListener('keydown', (e) => { keys.add(e.key.toLowerCase()); press(e.key.toLowerCase()); });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  function freshState(lv) {
    const base = coverState(0);
    return {
      ...base,
      level: lv,
      now: 0,
      courier: { x: 110, y: 540, carrying: false },
      trail: makeTrail(),
      belief: makeBelief(700, 210),
      bellows: makeBellows(128, 492),
      screens: [makeScreen(252, 332, 152, 94, lv.screenKind)],
      wardens: [makeWarden(WARDENS[0], 700, 210, Math.PI * 0.82)],
      purse: 0, letters: 12, seen: false, heard: false,
      hiddenFor: 0, done: null, note: 'Lift the satchel by the bank post.',
      verbs: { slit: false, toss: false, crank: false, gust: false },
    };
  }

  function press(key) {
    if (state.done && key !== 'r') return;
    if (key === 'r') { state = freshState(level); return; }
    if (key === 'e') {
      slitScreen(state.screens[0], state.now);
      state.verbs.slit = true;
      state.note = 'Slit open: seen 18% through canvas, closes in 3.4s.';
    }
    if (key === 'q') {
      const r = applyDecision(state.purse, 'toss');
      state.purse = r.purse; state.verbs.toss = true;
      stampFalseTrail(state.trail, state.courier.x, state.courier.y, 168, 196, state.now);
      dragGhost(state.belief, 168, 196, state.now);
      state.note = 'Sack tossed: IVO hunts the wrong ghost for 6s.';
    }
    if (key === 'f') {
      const r = applyDecision(state.purse, 'crank');
      state.purse = r.purse; state.verbs.crank = true;
      crankBellows(state.bellows, state.now);
      state.note = 'Bellows cranked: early gust washing your prints.';
    }
    if (key === '1' || key === '2' || key === '3') {
      const choice = { 1: 'bank', 2: 'carry', 3: 'wait' }[key];
      const r = applyDecision(state.purse, choice);
      state.purse = r.purse; state.note = r.note;
      if (choice === 'bank') state.letters = 6;
      if (choice === 'carry') state.courier.carrying = true;
    }
  }

  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (!state.done) step(dt);
    const band = gustBand(state.bellows, state.now);
    drawScene(ctx, { ...state, band, gustLabel: true });
    drawNote();
    requestAnimationFrame(frame);
  }

  function step(dt) {
    state.now += dt;
    const speed = keys.has('shift') ? 90 : 170; // shift: tiptoe, unheard
    let dx = 0, dy = 0;
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
    if (keys.has('d') || keys.has('arrowright')) dx += 1;
    if (keys.has('w') || keys.has('arrowup')) dy -= 1;
    if (keys.has('s') || keys.has('arrowdown')) dy += 1;
    if (dx || dy) {
      const m = Math.hypot(dx, dy);
      state.courier.x = Math.max(30, Math.min(994, state.courier.x + (dx / m) * speed * dt));
      state.courier.y = Math.max(96, Math.min(588, state.courier.y + (dy / m) * speed * dt));
      layPrint(state.trail, state.courier.x, state.courier.y, Math.atan2(dy, dx), state.now);
      if (!keys.has('shift')) state.heard = state.heard || speed > 120;
    }
    const band = gustBand(state.bellows, state.now);
    ageTrail(state.trail, state.now, (x, y) => inGustBand(band, x, y));
    if (inGustBand(band, state.courier.x, state.courier.y)) state.verbs.gust = true;
    updateBelief(state.belief, freshestPrint(state.trail), state.now);

    const ivo = state.wardens[0];
    // Ivo turns toward his belief ghost, learnable and patient
    const want = Math.atan2(state.belief.y - ivo.y, state.belief.x - ivo.x);
    let diff = want - ivo.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ivo.angle += Math.max(-dt / 1.4, Math.min(dt / 1.4, diff));

    const seenNow = inCone(ivo, state.courier.x, state.courier.y, 480, state.screens, segmentHitsScreen);
    if (seenNow) {
      state.seen = true;
      ivo.waryNow = Math.min(100, ivo.waryNow + dt * 55);
      state.hiddenFor = 0;
      if (ivo.waryNow >= 100) state.done = 'CAUGHT — lose all. Press R.';
    } else {
      state.hiddenFor += dt;
      if (state.hiddenFor > 0.4) coolWary(ivo, dt); // near-miss recovery
    }
    if (!state.courier.carrying && Math.hypot(state.courier.x - 130, state.courier.y - 300) < 70) {
      state.courier.carrying = true;
      state.note = 'Satchel lifted: 12 letters. Post unseen at EXIT.';
    }
    if (state.courier.carrying && state.courier.x > 876 && state.courier.y < 260) {
      const medal = medalFor({ seen: state.seen, heard: state.heard, seconds: state.now, parSeconds: 45 });
      state.medal = medal;
      state.done = `POSTED — ${medal}. Purse $${state.purse}. Press R.`;
    }
  }

  function drawNote() {
    ctx.fillStyle = '#2e333c';
    ctx.font = '600 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.done || state.note, 24, 598);
  }

  requestAnimationFrame(frame);
}
