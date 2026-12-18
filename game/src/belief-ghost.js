// belief-ghost.js — where the warden THINKS you are.
// Ivo hunts the dotted ghost at the end of your print trail, not you.
// Toss a chalk sack and the ghost is dragged to the wrong corner for 6 s.

export const GHOST_DRAG_SECONDS = 6;

export function makeBelief(postX, postY) {
  return { x: postX, y: postY, postX, postY, draggedUntil: 0, routeChanged: false };
}

// The ghost sits where the freshest print points, a stride beyond it.
export function updateBelief(belief, freshest, now) {
  if (now < belief.draggedUntil) return belief; // sack still fooling him
  if (!freshest) return belief;
  const gx = freshest.x + Math.cos(freshest.angle) * 34;
  const gy = freshest.y + Math.sin(freshest.angle) * 34;
  const moved = Math.hypot(gx - belief.x, gy - belief.y) > 60;
  belief.x = gx; belief.y = gy;
  belief.routeChanged = moved;
  return belief;
}

// TOSS: false trail drags the ghost away; the real trail washes meanwhile.
export function dragGhost(belief, toX, toY, now) {
  belief.x = toX; belief.y = toY;
  belief.draggedUntil = now + GHOST_DRAG_SECONDS;
  belief.routeChanged = true;
  return belief;
}

export function drawGhost(ctx, belief, wardenName) {
  const { x, y } = belief;
  // dashed memory route back to the warden's post
  ctx.save();
  ctx.strokeStyle = 'rgba(58,64,74,0.65)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.quadraticCurveTo((x + belief.postX) / 2, Math.max(y, belief.postY) + 70, belief.postX, belief.postY + 34);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#3a404a';
  ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${wardenName} remembers · route changed`, (x + belief.postX) / 2, Math.max(y, belief.postY) + 92);
  ctx.restore();

  // dotted outline of the courier he imagines
  ctx.save();
  ctx.strokeStyle = '#2e333c';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.arc(x, y - 34, 13, 0, Math.PI * 2); ctx.stroke(); // head
  ctx.beginPath(); ctx.moveTo(x, y - 21); ctx.lineTo(x, y + 16); ctx.stroke(); // spine
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x - 20, y + 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 20, y + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 16); ctx.lineTo(x - 15, y + 42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 16); ctx.lineTo(x + 17, y + 40); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#23272f';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${wardenName} THINKS: HERE ✗`, x, y - 62);
  ctx.restore();
}
