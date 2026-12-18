// quarry-engine.js — the white yard itself: one pale board, drawn systems.
// Floor near-white chalk, slate props, one amber cone, one red for loss.
// No rails, no plates, no almanac: signs are wooden boards in the scene,
// wary lives on warden bodies, the trail gradient is the readout.

import { drawTrail } from './print-trail.js';
import { drawGhost } from './belief-ghost.js';
import { drawGust } from './bellows-gust.js';
import { drawScreen } from './canvas-screens.js';
import { drawCone, drawWarden, drawCourier } from './warden-patrols.js';
import { SIGN_TEXT } from './post-economy.js';

export const CHALK = '#f7f5ee';
export const SLATE = '#2e333c';

export function drawFloor(ctx) {
  ctx.fillStyle = CHALK;
  ctx.fillRect(0, 0, 1024, 640);
  // faint quarry grid, cut lines in the chalk bench
  ctx.strokeStyle = 'rgba(120,128,140,0.16)';
  ctx.lineWidth = 2;
  for (let x = 64; x < 1024; x += 86) { ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x - 30, 600); ctx.stroke(); }
  for (let y = 130; y < 600; y += 78) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y - 18); ctx.stroke(); }
  // dawn wash, warm at the top-right where the gate glows
  const dawn = ctx.createRadialGradient(940, 60, 40, 940, 60, 620);
  dawn.addColorStop(0, 'rgba(245,190,90,0.20)');
  dawn.addColorStop(1, 'rgba(245,190,90,0)');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, 1024, 640);
}

export function drawHeadline(ctx, beliefLine) {
  ctx.fillStyle = SLATE;
  ctx.textAlign = 'left';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('THE WHITE QUARRY POST', 24, 42);
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText(beliefLine, 24, 70);
  ctx.textAlign = 'right';
  ctx.font = '600 18px Georgia, serif';
  ctx.fillText('1 Lift satchel → 2 Post unseen', 1000, 34);
}

export function drawScaleStrip(ctx) {
  ctx.fillStyle = SLATE;
  ctx.font = '600 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('384 levels · 1,152 medals · 20 screen kinds · bot 384/384 unseen', 512, 626);
}

export function drawExitGate(ctx, medalText) {
  const x = 876, y = 92, w = 124, h = 148;
  ctx.save();
  const glow = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, 150);
  glow.addColorStop(0, 'rgba(245,166,35,0.5)');
  glow.addColorStop(1, 'rgba(245,166,35,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 40, w + 120, h + 90);
  // amber arch on slate posts
  ctx.fillStyle = '#333945';
  ctx.fillRect(x, y + 40, 16, h - 40);
  ctx.fillRect(x + w - 16, y + 40, 16, h - 40);
  ctx.strokeStyle = '#d98a16';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 62, w / 2 - 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#f9e3b0';
  ctx.fillRect(x + 16, y + 62, w - 32, h - 62);
  ctx.fillStyle = '#8a5a10';
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', x + w / 2, y + 122);
  if (medalText) {
    ctx.fillStyle = '#2e333c';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(medalText, x + w / 2, y + h + 30);
  }
  ctx.restore();
}

// A physical wooden sign board planted in the yard. Text 20 px, one line.
export function drawSign(ctx, x, y, w, text, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(70,76,86,0.20)';
  ctx.fillRect(x + 6, y + 52, w, 9);
  ctx.fillStyle = '#4a4238';
  ctx.fillRect(x + w / 2 - 5, y + 44, 10, 26); // post
  ctx.fillStyle = '#fbf8ef';
  ctx.strokeStyle = accent || '#333945';
  ctx.lineWidth = accent ? 5 : 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 52, 7);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#23272f';
  ctx.textAlign = 'center';
  let size = 20;
  ctx.font = `700 ${size}px Georgia, serif`;
  while (ctx.measureText(text).width > w - 18 && size > 16) {
    size -= 1;
    ctx.font = `700 ${size}px Georgia, serif`;
  }
  ctx.fillText(text, x + w / 2, y + 34);
  ctx.restore();
}

export function drawBankPost(ctx, x, y) {
  ctx.save();
  ctx.fillStyle = '#333945';
  ctx.fillRect(x - 7, y - 58, 14, 96);
  ctx.fillStyle = '#6e4f2a';
  ctx.strokeStyle = '#43301a';
  ctx.lineWidth = 3;
  ctx.fillRect(x - 26, y - 96, 52, 42);
  ctx.strokeRect(x - 26, y - 96, 52, 42);
  ctx.fillStyle = '#f7f5ee';
  ctx.fillRect(x - 17, y - 88, 34, 8); // letter slot
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.arc(x, y - 66, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSlateBlock(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(70,76,86,0.20)';
  ctx.fillRect(x + 8, y + h - 3, w, 10);
  ctx.fillStyle = '#454d59';
  ctx.strokeStyle = '#2b3038';
  ctx.lineWidth = 4;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(247,245,238,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 6, y + h * 0.4); ctx.lineTo(x + w - 6, y + h * 0.32); ctx.stroke();
  ctx.restore();
}

export function drawNearMiss(ctx, x, y) {
  ctx.fillStyle = '#2e333c';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('NEAR MISS — wary cools 76% → 18% in 6s', x, y);
}

// The cover state, ~40% through a crossing: cone dying on the screen,
// ghost at the washed trail's end, three priced signs, giant EXIT.
export function coverState(now) {
  return {
    now,
    beliefLine: 'IVO THINKS YOU ARE THERE ✗ — he hunts your prints, not you',
    band: { cx: 560, halfWidth: 150, phase: 0.62, slant: 0.42 },
    bellows: { x: 128, y: 492 },
    gustLabel: true,
    trail: coverTrail(now),
    belief: { x: 448, y: 306, postX: 700, postY: 210, draggedUntil: 0, routeChanged: true },
    wardens: [{ name: 'IVO', x: 700, y: 210, angle: Math.atan2(392 - 210, 332 - 700), waryNow: 76 }],
    coneLength: 480,
    hotEdge: { x1: 416, y1: 346, x2: 416, y2: 424 },
    screens: [{ x: 264, y: 330, w: 152, h: 96, slitUntil: now + 2.2 }],
    screenText: true,
    courier: { x: 202, y: 400, carrying: false },
    signs: [
      { x: 20, y: 292, w: 256, text: SIGN_TEXT.bank },
      { x: 470, y: 492, w: 436, text: SIGN_TEXT.carry, accent: '#c0392b' },
      { x: 204, y: 540, w: 272, text: SIGN_TEXT.wait },
    ],
    bankPost: { x: 130, y: 292 },
    blocks: [{ x: 788, y: 452, w: 120, h: 62 }],
    nearMiss: { x: 404, y: 468 },
    medal: null,
    extras: null,
  };
}

function coverTrail(now) {
  // dark prints spawn -> screen, then washed pale inside the gust band
  const pts = [
    [84, 566, 0], [122, 540, 0], [160, 516, 0], [196, 492, 0.05], [228, 466, 0.1],
    [256, 440, 0.2], [300, 424, 0.45], [348, 402, 0.75], [392, 372, 0.9],
    [424, 340, 0.95], [446, 322, 1],
  ];
  return {
    prints: pts.map(([x, y, washed], i) => ({
      x, y, washed, born: now - (pts.length - i) * 0.55,
      angle: Math.atan2(-24, 36), falseTrail: false,
    })),
  };
}

export function drawScene(ctx, s) {
  drawFloor(ctx);
  drawGust(ctx, s.bellows, s.band, s.gustLabel);
  for (const b of s.blocks || []) drawSlateBlock(ctx, b.x, b.y, b.w, b.h);
  if (s.bankPost) drawBankPost(ctx, s.bankPost.x, s.bankPost.y);
  // cones under actors, over floor: the screen drawn after kills the cone
  for (const w of s.wardens) drawCone(ctx, w, w.coneLength || s.coneLength, w.hotEdge || s.hotEdge);
  drawTrail(ctx, s.trail, s.now); // prints read over the cone: dark -> washed
  drawExitGate(ctx, s.medal);
  if (s.belief) drawGhost(ctx, s.belief, s.wardens[0].name);
  for (const sc of s.screens) drawScreen(ctx, sc, s.now, s.screenText && sc.slitUntil > s.now);
  if (s.extras) s.extras(ctx);
  drawCourier(ctx, s.courier.x, s.courier.y, 0, s.courier.carrying);
  for (const w of s.wardens) drawWarden(ctx, w, w.scale || 1);
  for (const sign of s.signs || []) drawSign(ctx, sign.x, sign.y, sign.w, sign.text, sign.accent);
  if (s.nearMiss) drawNearMiss(ctx, s.nearMiss.x, s.nearMiss.y);
  drawHeadline(ctx, s.beliefLine);
  drawScaleStrip(ctx);
}
