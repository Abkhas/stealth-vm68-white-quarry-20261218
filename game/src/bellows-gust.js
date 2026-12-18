// bellows-gust.js — the great bellows and its sweeping gust band.
// One sweep every 2.6 s: prints inside the band wash pale, footsteps mask.
// CRANK (−$10) forces an early gust. The number 2.6s is printed once,
// in the WAIT sign; the band and the ring on the bellows carry the state.

export const GUST_CYCLE_SECONDS = 2.6;
export const BAND_WIDTH = 300;

export function makeBellows(x, y) {
  return { x, y, phase: 0, forcedAt: -99 };
}

// Band centre sweeps diagonally across the yard, left to right.
export function gustBand(bellows, now) {
  const t = ((now - bellows.forcedAt) % GUST_CYCLE_SECONDS) / GUST_CYCLE_SECONDS;
  const cx = 120 + t * 820;
  return { cx, halfWidth: BAND_WIDTH / 2, phase: t, slant: 0.42 };
}

export function inGustBand(band, x, y) {
  const local = x + (y - 320) * band.slant;
  return Math.abs(local - band.cx) < band.halfWidth;
}

export function crankBellows(bellows, now) {
  bellows.forcedAt = now; // early gust, counter ring restarts
  return bellows;
}

export function drawGust(ctx, bellows, band, label) {
  const { cx, halfWidth, slant } = band;
  ctx.save();
  // pale band with soft edges, drawn on the floor
  const grad = ctx.createLinearGradient(cx - halfWidth, 0, cx + halfWidth, 0);
  grad.addColorStop(0, 'rgba(214,222,228,0)');
  grad.addColorStop(0.25, 'rgba(205,216,224,0.55)');
  grad.addColorStop(0.75, 'rgba(205,216,224,0.55)');
  grad.addColorStop(1, 'rgba(214,222,228,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth - 320 * slant, 640);
  ctx.lineTo(cx + halfWidth - 320 * slant, 640);
  ctx.lineTo(cx + halfWidth + 320 * slant, 0);
  ctx.lineTo(cx - halfWidth + 320 * slant, 0);
  ctx.closePath();
  ctx.fill();
  // wind streaks inside the band
  ctx.strokeStyle = 'rgba(150,164,176,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = 120 + i * 74;
    const x = cx - (y - 320) * slant - 90 + (i % 3) * 60;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 70, y - 12, x + 150, y);
    ctx.stroke();
  }
  if (label) {
    ctx.fillStyle = '#46505c';
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('bellows sweep washes prints · footsteps masked', cx + 128, 432);
  }
  ctx.restore();
  drawBellows(ctx, bellows, band.phase);
}

export function drawBellows(ctx, bellows, phase) {
  const { x, y } = bellows;
  ctx.save();
  ctx.translate(x, y);
  // timber frame + canvas lung, slate and pale canvas only
  ctx.fillStyle = '#4a4238';
  ctx.fillRect(-62, 26, 124, 12);
  ctx.fillRect(-62, -34, 14, 72);
  ctx.fillRect(48, -34, 14, 72);
  ctx.fillStyle = '#e8e2d2';
  ctx.strokeStyle = '#3a404a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-48, -30); ctx.lineTo(48, -30); ctx.lineTo(30, 26); ctx.lineTo(-30, 26);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(58,64,74,0.55)';
  ctx.lineWidth = 2;
  for (const yy of [-16, -2, 12]) {
    ctx.beginPath(); ctx.moveTo(-44 + (yy + 30) * 0.3, yy); ctx.lineTo(44 - (yy + 30) * 0.3, yy); ctx.stroke();
  }
  // nozzle pointing into the yard
  ctx.fillStyle = '#2e333c';
  ctx.beginPath();
  ctx.moveTo(62, -8); ctx.lineTo(104, 6); ctx.lineTo(62, 20);
  ctx.closePath(); ctx.fill();
  // sweep ring on the bellows — state without a repeated number
  ctx.strokeStyle = 'rgba(58,64,74,0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, -2, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#b97a1e';
  ctx.beginPath(); ctx.arc(0, -2, 30, -Math.PI / 2, -Math.PI / 2 + phase * Math.PI * 2); ctx.stroke();
  ctx.restore();
}
