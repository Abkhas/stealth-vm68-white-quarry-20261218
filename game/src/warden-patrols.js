// warden-patrols.js — named wardens, one giant cone, wary on the body.
// Ivo is the cover warden; Petra, Bram and Sella join in later yards.
// Wary % lives on the warden's body as an arc — never in a rail.

export const WARDENS = [
  { name: 'IVO', wary: 76, turnSeconds: 1.4 },
  { name: 'PETRA', wary: 52, turnSeconds: 1.9 },
  { name: 'BRAM', wary: 38, turnSeconds: 2.3 },
  { name: 'SELLA', wary: 24, turnSeconds: 2.8 },
];

export function makeWarden(spec, x, y, angle) {
  return { ...spec, x, y, postX: x, postY: y, angle, waryNow: spec.wary };
}

// Is (x,y) inside this warden's cone, with screens breaking the line?
export function inCone(warden, x, y, coneLength, screens, segmentHits) {
  const dx = x - warden.x, dy = y - warden.y;
  const dist = Math.hypot(dx, dy);
  if (dist > coneLength) return false;
  let diff = Math.atan2(dy, dx) - warden.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > 0.34) return false;
  for (const s of screens) {
    if (segmentHits(s, warden.x, warden.y, x, y)) return false; // cone dies on canvas
  }
  return true;
}

// Near miss: break line of sight and wary cools 76% -> 18%.
export function coolWary(warden, secondsHidden) {
  const cooled = warden.waryNow - secondsHidden * 29;
  warden.waryNow = Math.max(18, cooled);
  return warden.waryNow;
}

export function drawCone(ctx, warden, coneLength, hotEdge) {
  const { x, y, angle } = warden;
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 20, x, y, coneLength);
  grad.addColorStop(0, 'rgba(245,166,35,0.55)');
  grad.addColorStop(0.7, 'rgba(245,166,35,0.34)');
  grad.addColorStop(1, 'rgba(245,166,35,0.16)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, coneLength, angle - 0.34, angle + 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(185,122,30,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle - 0.34) * coneLength, y + Math.sin(angle - 0.34) * coneLength);
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(angle + 0.34) * coneLength, y + Math.sin(angle + 0.34) * coneLength);
  ctx.stroke();
  if (hotEdge) {
    // hot amber entry line where the cone dies on the canvas screen
    ctx.strokeStyle = '#e07b12';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(hotEdge.x1, hotEdge.y1);
    ctx.lineTo(hotEdge.x2, hotEdge.y2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWarden(ctx, warden, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(warden.x, warden.y);
  ctx.scale(s, s);
  // long slate coat, amber lantern, pale face — readable at 192 px
  ctx.fillStyle = '#2b3038';
  ctx.beginPath();
  ctx.moveTo(-17, 40); ctx.lineTo(-12, -16); ctx.lineTo(12, -16); ctx.lineTo(17, 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath(); ctx.arc(0, -28, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#23272f';
  ctx.fillRect(-16, -44, 32, 8);           // hat brim
  ctx.fillRect(-10, -58, 20, 15);          // hat crown
  // lantern in the forward hand, toward the cone
  const lx = Math.cos(warden.angle) * 30, ly = Math.sin(warden.angle) * 18 + 6;
  ctx.strokeStyle = '#2b3038';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(lx, ly); ctx.stroke();
  ctx.fillStyle = '#f5a623';
  ctx.strokeStyle = '#8a5a10';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(lx, ly, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // wary arc + % on the body
  ctx.strokeStyle = 'rgba(43,48,56,0.3)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 2, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = warden.waryNow >= 60 ? '#c0392b' : '#b97a1e';
  ctx.beginPath();
  ctx.arc(0, 2, 27, -Math.PI / 2, -Math.PI / 2 + (warden.waryNow / 100) * Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#23272f';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(warden.waryNow)}%`, 0, 62);
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText(warden.name, 0, -68);
  if (warden.turnLabel) {
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText(warden.turnLabel, 0, 82);
  }
  ctx.restore();
}

export function drawCourier(ctx, x, y, angle, carrying) {
  ctx.save();
  ctx.translate(x, y);
  // chalk-dusted courier: pale coat, dark satchel of 12 sealed letters
  ctx.fillStyle = '#5a6270';
  ctx.beginPath();
  ctx.moveTo(-15, 38); ctx.lineTo(-11, -14); ctx.lineTo(11, -14); ctx.lineTo(15, 38);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath(); ctx.arc(0, -26, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d98a16';
  ctx.fillRect(-11, -16, 22, 7); // amber scarf
  ctx.fillStyle = '#3a404a';
  ctx.beginPath(); ctx.arc(0, -32, 13, Math.PI, Math.PI * 2); ctx.fill(); // cap
  ctx.fillRect(-14, -34, 28, 5);
  // satchel with letter corners poking out
  ctx.fillStyle = '#6e4f2a';
  ctx.strokeStyle = '#43301a';
  ctx.lineWidth = 3;
  const sx = carrying ? 20 : -27, sy = carrying ? 2 : 14;
  ctx.fillRect(sx - 17, sy - 13, 34, 27);
  ctx.strokeRect(sx - 17, sy - 13, 34, 27);
  ctx.fillStyle = '#f7f5ee';
  for (const dx of [-11, 0, 11]) ctx.fillRect(sx + dx - 5, sy - 21, 10, 9);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.arc(sx, sy + 1, 5, 0, Math.PI * 2); ctx.fill(); // wax seal
  ctx.restore();
}
