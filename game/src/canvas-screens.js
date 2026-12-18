// canvas-screens.js — slate-framed canvas screens: cover you can slit.
// Closed screen: seen 0%. Slit open (E, closes in 3.4 s): seen 18%.
// The numbers are written on the screen itself, never in a chip.

export const SLIT_OPEN_SECONDS = 3.4;

export function makeScreen(x, y, w, h, kind) {
  return { x, y, w, h, kind, slitUntil: 0 };
}

export function slitScreen(screen, now) {
  screen.slitUntil = now + SLIT_OPEN_SECONDS;
  return screen;
}

export function seenChanceBehind(screen, now) {
  return now < screen.slitUntil ? 18 : 0;
}

// Does the segment a->b cross this screen? (cone break / line of sight)
export function segmentHitsScreen(screen, ax, ay, bx, by) {
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    if (x >= screen.x && x <= screen.x + screen.w && y >= screen.y && y <= screen.y + screen.h) return true;
  }
  return false;
}

export function drawScreen(ctx, screen, now, withText) {
  const { x, y, w, h } = screen;
  const slitOpen = now < screen.slitUntil;
  ctx.save();
  // shadow on the chalk
  ctx.fillStyle = 'rgba(70,76,86,0.18)';
  ctx.fillRect(x + 10, y + h - 4, w, 12);
  // pale canvas, slate frame
  ctx.fillStyle = '#ece5d3';
  ctx.strokeStyle = '#333945';
  ctx.lineWidth = 5;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(51,57,69,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y + 4); ctx.lineTo(x + (w / 4) * i, y + h - 4); ctx.stroke();
  }
  // feet
  ctx.fillStyle = '#333945';
  ctx.fillRect(x + 8, y + h, 12, 12);
  ctx.fillRect(x + w - 20, y + h, 12, 12);
  if (slitOpen) {
    // the slit: a dark eye-hole with the courier's eye and a closing ring
    const sx = x + w * 0.62, sy = y + h * 0.38;
    ctx.fillStyle = '#23272f';
    ctx.beginPath(); ctx.ellipse(sx, sy, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7f5ee';
    ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#23272f';
    ctx.beginPath(); ctx.arc(sx + 2, sy, 4, 0, Math.PI * 2); ctx.fill();
    const left = Math.max(0, screen.slitUntil - now) / SLIT_OPEN_SECONDS;
    ctx.strokeStyle = '#b97a1e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(sx, sy, 33, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); ctx.stroke();
  }
  if (withText) {
    ctx.fillStyle = '#2e333c';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('E slit · closes 3.4s · seen 18%', x + w / 2, y + h - 14);
  }
  ctx.restore();
}
