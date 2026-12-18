// shot-states.js — three mid-action moments, one per priced verb.
// Shot 2: TOSS drags the ghost. Shot 3: CRANK + recovery.
// Shot 4: a late yard, posting unseen at the gate. No menus, no almanac.

import { coverState } from './quarry-engine.js';

function trailFrom(pts, now) {
  return {
    prints: pts.map(([x, y, washed], i) => ({
      x, y, washed, born: now - (pts.length - i) * 0.5,
      angle: Math.atan2(-22, 34), falseTrail: false,
    })),
  };
}

// Shot 2 — chalk sack mid-flight, false trail, ghost dragged wrong.
export function tossState(now) {
  const s = coverState(now);
  s.beliefLine = 'TOSS the chalk sack — IVO hunts the wrong ghost';
  s.belief = { x: 168, y: 196, postX: 700, postY: 210, draggedUntil: now + 6, routeChanged: true };
  s.wardens = [{ name: 'IVO', x: 700, y: 210, angle: Math.atan2(196 - 210, 168 - 700), waryNow: 64 }];
  s.coneLength = 520;
  s.hotEdge = null;
  s.trail = trailFrom([
    [120, 560, 0.2], [168, 532, 0.5], [216, 504, 0.8], [262, 470, 0.95], [300, 438, 1],
    // false trail stamped toward the wrong corner
    [330, 372, 0], [292, 322, 0], [254, 276, 0], [216, 236, 0], [186, 214, 0],
  ], now);
  s.signs = [{ x: 470, y: 492, w: 436, text: '2 CARRY 12 · seen 18% · $360 · caught = lose all', accent: '#c0392b' }];
  s.nearMiss = null;
  s.extras = (ctx) => {
    // sack mid-flight on a dashed arc, price written on the sack
    ctx.save();
    ctx.strokeStyle = 'rgba(58,64,74,0.6)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(330, 372);
    ctx.quadraticCurveTo(300, 250, 196, 200);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(272, 262);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#e8e2d2';
    ctx.strokeStyle = '#3a404a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 27, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#23272f';
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOSS −$15', 0, 7);
    ctx.restore();
  };
  return s;
}

// Shot 3 — crank forces the gust, cone broken, wary cooling, carrying.
export function crankState(now) {
  const s = coverState(now);
  s.beliefLine = 'CRANK the bellows — gust now, wary cools behind canvas';
  s.band = { cx: 430, halfWidth: 190, phase: 0.08, slant: 0.42 };
  s.courier = { x: 560, y: 392, carrying: true };
  s.wardens = [
    { name: 'IVO', x: 700, y: 210, angle: Math.atan2(392 - 210, 332 - 700), waryNow: 76 },
    { name: 'PETRA', x: 848, y: 372, angle: Math.PI * 0.92, waryNow: 52, scale: 0.95, coneLength: 330, hotEdge: null, turnLabel: 'turns 1.9s' },
    { name: 'BRAM', x: 664, y: 512, angle: Math.PI * 1.15, waryNow: 38, scale: 0.8, coneLength: 260, hotEdge: null, turnLabel: 'nods 2.3s' },
  ];
  s.signs = [{ x: 228, y: 540, w: 272, text: '3 WAIT gust 2.6s · toll −$20' }];
  s.trail = trailFrom([
    [120, 560, 0.6], [180, 522, 0.85], [244, 482, 1], [318, 448, 1],
    [398, 428, 0.9], [472, 410, 0.55], [532, 398, 0.25],
  ], now);
  s.extras = (ctx) => {
    // crank wheel on the bellows, price on the crank, ring restarting
    ctx.save();
    ctx.translate(128, 492);
    ctx.strokeStyle = '#2e333c';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.6;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.stroke();
    }
    ctx.fillStyle = '#fbf8ef';
    ctx.strokeStyle = '#333945';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-86, 52, 172, 40, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#23272f';
    ctx.font = '700 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CRANK −$10', 0, 79);
    ctx.restore();
  };
  return s;
}

// Shot 4 — late yard: denser screens, two separated cones, posting unseen.
export function postingState(now) {
  const s = coverState(now);
  s.beliefLine = 'Dawn 8 — post the satchel unseen, ghost left behind';
  s.screens = [
    { x: 180, y: 300, w: 140, h: 90, slitUntil: 0 },
    { x: 420, y: 380, w: 150, h: 92, slitUntil: now + 2.6 },
    { x: 620, y: 300, w: 130, h: 86, slitUntil: 0 },
  ];
  s.wardens = [
    { name: 'IVO', x: 520, y: 196, angle: Math.atan2(420 - 196, 330 - 520), waryNow: 44, coneLength: 420, hotEdge: null },
    { name: 'BRAM', x: 760, y: 470, angle: Math.PI * 1.08, waryNow: 38, scale: 1, coneLength: 340, hotEdge: null, turnLabel: 'nods 2.3s' },
    { name: 'SELLA', x: 300, y: 196, angle: Math.PI * 0.4, waryNow: 24, scale: 0.9, coneLength: 240, hotEdge: null, turnLabel: 'asleep Zzz' },
  ];
  s.belief = { x: 330, y: 430, postX: 520, postY: 196, draggedUntil: 0, routeChanged: true };
  s.courier = { x: 796, y: 306, carrying: true };
  s.medal = 'GOLD · unseen';
  s.signs = [];
  s.bankPost = null;
  s.nearMiss = { x: 352, y: 548 };
  s.blocks = [{ x: 96, y: 452, w: 110, h: 58 }, { x: 660, y: 120, w: 96, h: 52 }];
  s.trail = trailFrom([
    [110, 552, 0.9], [210, 512, 1], [320, 472, 0.95], [440, 440, 0.8],
    [560, 402, 0.6], [672, 352, 0.35], [762, 300, 0.15], [816, 268, 0],
  ], now);
  s.extras = (ctx) => {
    // letters sliding into the gate slot, wax seals bright
    ctx.save();
    ctx.fillStyle = '#f7f5ee';
    ctx.strokeStyle = '#8a5a10';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(862 + i * 14, 196 - i * 16);
      ctx.rotate(-0.35 + i * 0.16);
      ctx.fillRect(-22, -14, 44, 28);
      ctx.strokeRect(-22, -14, 44, 28);
      ctx.fillStyle = '#c0392b';
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };
  return s;
}

export const SHOT_STATES = [coverState, tossState, crankState, postingState];
