// print-trail.js — dark bootprints in white chalk dust.
// Every step lays a print; prints fade in 9 s; the gust washes them pale.
// The trail itself is the detection readout — there is no meter.

export const PRINT_FADE_SECONDS = 9;

export function makeTrail() {
  return { prints: [], lastX: -999, lastY: -999, stepSide: 1 };
}

// Lay a print when the courier has moved a stride. Returns true if laid.
export function layPrint(trail, x, y, angle, now) {
  const dx = x - trail.lastX, dy = y - trail.lastY;
  if (dx * dx + dy * dy < 26 * 26) return false;
  trail.stepSide = -trail.stepSide;
  const px = x + Math.cos(angle + Math.PI / 2) * 7 * trail.stepSide;
  const py = y + Math.sin(angle + Math.PI / 2) * 7 * trail.stepSide;
  trail.prints.push({ x: px, y: py, angle, born: now, washed: 0, falseTrail: false });
  trail.lastX = x; trail.lastY = y;
  return true;
}

// A tossed chalk sack stamps a false trail toward the wrong corner.
export function stampFalseTrail(trail, fromX, fromY, toX, toY, now) {
  const steps = 9;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    trail.prints.push({
      x: fromX + (toX - fromX) * t + (i % 2 ? 6 : -6),
      y: fromY + (toY - fromY) * t,
      angle: Math.atan2(toY - fromY, toX - fromX),
      born: now, washed: 0, falseTrail: true,
    });
  }
}

// Age prints, wash the ones inside the gust band, drop the faded.
export function ageTrail(trail, now, inGustBand) {
  trail.prints = trail.prints.filter((p) => now - p.born < PRINT_FADE_SECONDS);
  for (const p of trail.prints) {
    if (inGustBand(p.x, p.y)) p.washed = Math.min(1, p.washed + 0.08);
  }
}

// Freshest unwash­ed print — the one the belief ghost points from.
export function freshestPrint(trail) {
  let best = null;
  for (const p of trail.prints) {
    if (p.washed > 0.6) continue;
    if (!best || p.born > best.born) best = p;
  }
  return best;
}

export function drawTrail(ctx, trail, now) {
  for (const p of trail.prints) {
    const age = Math.min(1, (now - p.born) / PRINT_FADE_SECONDS);
    const dark = (1 - p.washed) * (1 - age * 0.55);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    // dark slate print washing to faint grey: the gradient is the readout
    const v = Math.round(38 + (1 - dark) * 112);
    ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},${0.5 + dark * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-11, 0, 5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
