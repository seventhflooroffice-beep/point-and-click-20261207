// Painted scenes for The Lantern Keeper's Last Night.
// Every background is drawn with canvas shapes and gradients: no image files,
// so the game plays offline from its own folder.

export const W = 1280;
export const H = 720;
export const FLOOR = 636; // inventory strip starts here

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function star(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#e8eefc';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Deterministic pseudo-random from a seed, so rain and stars never flicker
// between frames in a way that looks like static.
function seeded(n) {
  let s = n * 2654435761 % 4294967296;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

export function drawNightSky(ctx, t, storm) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#0b1530'], [0.55, '#16264a'], [1, '#1d3358']]);
  ctx.fillRect(0, 0, W, H);
  const rnd = seeded(7);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * W, y = rnd() * 380, r = 0.6 + rnd() * 1.5;
    star(ctx, x, y, r, (storm ? 0.25 : 0.55) + 0.35 * Math.sin(t * 1.7 + i));
  }
  // moon behind cloud
  glow(ctx, 1085, 105, 150, 'rgba(220,232,255,0.55)', 0.5);
  ctx.fillStyle = '#e9eef7';
  ctx.beginPath(); ctx.arc(1085, 105, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,195,220,0.5)';
  ctx.beginPath(); ctx.arc(1070, 92, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1100, 122, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = storm ? 'rgba(24,36,62,0.92)' : 'rgba(30,46,78,0.75)';
  for (const [x, y, w] of [[930, 88, 330], [180, 60, 420], [560, 130, 300]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 34, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w / 4, y + 14, w / 3, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSea(ctx, t, top, shipX) {
  ctx.fillStyle = grad(ctx, 0, top, 0, H, [[0, '#14304f'], [1, '#0a1c33']]);
  ctx.fillRect(0, top, W, H - top);
  ctx.strokeStyle = 'rgba(150,190,230,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = top + 18 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x / 55 + t * 1.6 + row * 1.3) * 3.2;
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.globalAlpha = 0.5 - row * 0.05;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // moon path on the water
  glow(ctx, 1085, top + 90, 170, 'rgba(200,220,250,0.35)', 0.35);
  if (shipX !== null) drawShip(ctx, shipX, top - 30, t, 0.82);
}

export function drawShip(ctx, x, y, t, scale = 1) {
  const bob = Math.sin(t * 1.3) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#0d1626';
  ctx.beginPath(); // hull
  ctx.moveTo(-72, 26); ctx.lineTo(78, 26); ctx.lineTo(58, 48); ctx.lineTo(-50, 48);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-8, -58, 5, 84); // mast
  ctx.fillRect(34, -40, 4, 66);
  ctx.fillStyle = 'rgba(214,224,240,0.9)'; // sails
  ctx.beginPath(); ctx.moveTo(-3, -56); ctx.lineTo(-3, 18); ctx.lineTo(-52, 18); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(2, -50); ctx.lineTo(2, 18); ctx.lineTo(40, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a'; // lanterns
  for (const lx of [-46, 0, 52]) { ctx.beginPath(); ctx.arc(lx, 14, 3.4, 0, Math.PI * 2); ctx.fill(); }
  glow(ctx, 0, 14, 46, 'rgba(255,200,110,0.8)', 0.55);
  ctx.restore();
}

function woodWall(ctx, x, y, w, h, base) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(31);
  for (let px = x; px < x + w; px += 64) {
    ctx.fillStyle = `rgba(0,0,0,${0.05 + rnd() * 0.09})`;
    ctx.fillRect(px, y, 3, h);
    ctx.fillStyle = 'rgba(255,220,170,0.05)';
    ctx.fillRect(px + 3, y, 2, h);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.10)';
      ctx.fillRect(px + 8 + rnd() * 44, y + rnd() * h, 14 + rnd() * 22, 2);
    }
  }
}

function plankFloor(ctx, y) {
  ctx.fillStyle = grad(ctx, 0, y, 0, FLOOR, [[0, '#5a4030'], [1, '#3c2a20']]);
  ctx.fillRect(0, y, W, FLOOR - y);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = -200; x < W + 200; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x + 130, y); ctx.stroke();
  }
  for (let i = 1; i < 4; i++) {
    const yy = y + (FLOOR - y) * i / 4;
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
  }
}

export function drawCottage(ctx, state, t) {
  // back wall and floor
  woodWall(ctx, 0, 0, W, 470, '#4a3628');
  ctx.fillStyle = grad(ctx, 0, 0, 0, 470, [[0, 'rgba(20,14,10,0.55)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.25)']]);
  ctx.fillRect(0, 0, W, 470);
  plankFloor(ctx, 470);

  // ceiling beams
  ctx.fillStyle = '#2e2018';
  ctx.fillRect(0, 0, W, 34);
  for (const bx of [140, 470, 800, 1130]) ctx.fillRect(bx, 0, 34, 92);

  // round window with the storm and the ship
  const wx = 1010, wy = 205;
  ctx.save();
  ctx.beginPath(); ctx.arc(wx, wy, 118, 0, Math.PI * 2); ctx.clip();
  drawNightSky(ctx, t, true);
  drawSea(ctx, t, 282, 1045 - Math.min(90, state.shipNear * 90));
  ctx.strokeStyle = 'rgba(190,215,245,0.55)';
  ctx.lineWidth = 2;
  const rnd = seeded(99);
  for (let i = 0; i < 46; i++) {
    const rx = wx - 118 + rnd() * 236;
    const ry = wy - 118 + ((rnd() * 236 + t * 260) % 236);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#241812'; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.arc(wx, wy, 118, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(wx - 118, wy); ctx.lineTo(wx + 118, wy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy - 118); ctx.lineTo(wx, wy + 118); ctx.stroke();

  // fireplace with animated fire
  const fx = 96, fy = 252;
  ctx.fillStyle = '#5d564e';
  rr(ctx, fx, fy, 252, 252, 10); ctx.fill();
  const rnd2 = seeded(5);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3;
  for (let row = 0; row < 6; row++) {
    const yy = fy + 18 + row * 40;
    ctx.beginPath(); ctx.moveTo(fx + 8, yy); ctx.lineTo(fx + 244, yy); ctx.stroke();
    for (let col = 0; col < 3; col++) {
      const xx = fx + 60 + col * 70 + (row % 2) * 30 + rnd2() * 8;
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, yy + 40); ctx.stroke();
    }
  }
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(fx - 14, fy - 22, 280, 26); // mantel
  ctx.fillStyle = '#17100c';
  rr(ctx, fx + 52, fy + 96, 148, 156, 60); ctx.fill();
  glow(ctx, fx + 126, fy + 190, 210, 'rgba(255,150,60,0.75)', 0.65);
  for (let i = 0; i < 5; i++) {
    const fh = 74 + Math.sin(t * 7 + i * 1.7) * 16 + i * 5;
    const fx0 = fx + 88 + i * 20;
    const sway = Math.sin(t * 5 + i) * 7;
    ctx.fillStyle = ['#d94f1e', '#ec7426', '#f49a35', '#fbc95e', '#ffe6a3'][i];
    ctx.beginPath();
    ctx.moveTo(fx0 - 16, fy + 240);
    ctx.quadraticCurveTo(fx0 - 15, fy + 240 - fh * 0.55, fx0 + sway, fy + 240 - fh);
    ctx.quadraticCurveTo(fx0 + 15, fy + 240 - fh * 0.55, fx0 + 16, fy + 240);
    ctx.quadraticCurveTo(fx0, fy + 230, fx0 - 16, fy + 240);
    ctx.fill();
  }
  ctx.fillStyle = '#2c1c12';
  rr(ctx, fx + 70, fy + 232, 112, 17, 8); ctx.fill();
  // kettle on the mantel-side hook
  ctx.fillStyle = '#22262e';
  ctx.beginPath(); ctx.ellipse(fx + 216, fy - 44, 27, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#22262e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(fx + 216, fy - 60, 17, Math.PI, 0); ctx.stroke();

  // shelf with jars and books
  ctx.fillStyle = '#33241a';
  ctx.fillRect(418, 214, 300, 14);
  const jarCols = ['#7a8b5a', '#a4653f', '#5d7d8c', '#8c5d6e', '#b09a55'];
  jarCols.forEach((c, i) => {
    const jx = 438 + i * 42;
    ctx.fillStyle = c;
    rr(ctx, jx, 168 - (i % 2) * 12, 30, 46 + (i % 2) * 12, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(jx + 5, 174 - (i % 2) * 12, 6, 34);
    ctx.fillStyle = '#2c1e14'; ctx.fillRect(jx + 3, 160 - (i % 2) * 12, 24, 9);
  });
  const bookCols = ['#7d3436', '#33506e', '#4d6338', '#6e5633'];
  bookCols.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(652 + i * 17, 156, 14, 58);
    ctx.fillStyle = 'rgba(240,220,170,0.75)';
    ctx.fillRect(652 + i * 17, 164, 14, 3);
  });

  // framed painting of the lighthouse
  ctx.fillStyle = '#241812'; ctx.fillRect(726, 58, 152, 96);
  ctx.save();
  ctx.beginPath(); ctx.rect(734, 66, 136, 80); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 66, 0, 146, [[0, '#1b2c4e'], [1, '#2c4a6e']]);
  ctx.fillRect(734, 66, 136, 80);
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(786, 146); ctx.lineTo(795, 88); ctx.lineTo(811, 88); ctx.lineTo(820, 146);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b0402f';
  ctx.fillRect(791, 104, 24, 10); ctx.fillRect(788, 126, 30, 10);
  glow(ctx, 803, 80, 48, 'rgba(255,215,130,0.95)', 0.9);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(803, 80, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // desk with logbook and drawer
  const dx = 470, dy = 404;
  ctx.fillStyle = '#4c3423';
  ctx.fillRect(dx, dy, 330, 22);
  ctx.fillRect(dx + 14, dy + 22, 24, 96);
  ctx.fillRect(dx + 292, dy + 22, 24, 96);
  ctx.fillStyle = '#5d4130';
  ctx.fillRect(dx + 120, dy + 30, 150, 62); // drawer front
  if (state.drawerOpen) {
    ctx.fillStyle = '#2c1d13';
    ctx.fillRect(dx + 120, dy + 30, 150, 62);
    ctx.fillStyle = '#6e4f36';
    ctx.fillRect(dx + 104, dy + 58, 182, 16);
    if (!state.hasMatches) drawMatchbox(ctx, dx + 168, dy + 44, 1);
  }
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 3;
  ctx.strokeRect(dx + 120, dy + 30, 150, 62);
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(dx + 195, dy + 61, 7, 0, Math.PI * 2); ctx.fill();
  // logbook, open
  ctx.fillStyle = '#e8ddc2';
  ctx.beginPath();
  ctx.moveTo(dx + 42, dy - 4); ctx.quadraticCurveTo(dx + 84, dy - 16, dx + 126, dy - 4);
  ctx.lineTo(dx + 126, dy - 34); ctx.quadraticCurveTo(dx + 84, dy - 46, dx + 42, dy - 34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,50,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(dx + 52, dy - 30 + i * 8);
    ctx.quadraticCurveTo(dx + 84, dy - 40 + i * 8, dx + 116, dy - 30 + i * 8);
    ctx.stroke();
  }
  // candle on the desk
  glow(ctx, dx + 292, dy - 46, 90, 'rgba(255,190,100,0.8)', 0.6);
  ctx.fillStyle = '#e6dcc4'; ctx.fillRect(dx + 284, dy - 34, 15, 34);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.ellipse(dx + 291, dy - 44 + Math.sin(t * 9) * 1.5, 5, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // oil can by the fireplace
  if (!state.hasOil) drawOilCan(ctx, 392, 512, 1.15);

  // door to the lighthouse stairs
  const doorX = 1152;
  ctx.fillStyle = '#241812';
  rr(ctx, doorX - 62, 218, 124, 300, 58); ctx.fill();
  ctx.fillStyle = grad(ctx, doorX - 52, 0, doorX + 52, 0, [[0, '#5a3d27'], [0.5, '#6e4c30'], [1, '#4c3421']]);
  rr(ctx, doorX - 52, 228, 104, 290, 50); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  for (const px of [-26, 0, 26]) {
    ctx.beginPath(); ctx.moveTo(doorX + px, 244); ctx.lineTo(doorX + px, 512); ctx.stroke();
  }
  ctx.fillStyle = '#1c1f26';
  ctx.fillRect(doorX - 52, 300, 104, 12);
  ctx.fillRect(doorX - 52, 448, 104, 12);
  glow(ctx, doorX + 34, 392, 44, 'rgba(255,205,120,0.85)', 0.7);
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(doorX + 34, 392, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TO THE LAMP', doorX, 288);

  // rug
  ctx.fillStyle = '#6e3038';
  ctx.beginPath(); ctx.ellipse(620, 592, 330, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(620, 592, 292, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(620, 592, 210, 20, 0, 0, Math.PI * 2); ctx.stroke();

  // hanging lantern
  ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(880, 34); ctx.lineTo(880, 108); ctx.stroke();
  glow(ctx, 880, 140, 150, 'rgba(255,190,100,0.75)', 0.55);
  drawLantern(ctx, 880, 140, 1);

  // cat on the rug
  drawCat(ctx, 1006, 566, t, state.catAwake);

  // warm vignette
  const v = ctx.createRadialGradient(640, 330, 300, 640, 330, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(8,5,3,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, FLOOR);
}

export function drawLampRoom(ctx, state, t) {
  drawNightSky(ctx, t, true);
  drawSea(ctx, t, 430, 300 + state.shipNear * 260);
  // glass panes
  ctx.strokeStyle = 'rgba(16,24,40,0.9)';
  ctx.lineWidth = 14;
  for (let i = 0; i <= 6; i++) {
    const x = i * (W / 6);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (i - 3) * 26, 470); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(W, 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 462); ctx.lineTo(W, 462); ctx.stroke();
  // rain on glass
  ctx.strokeStyle = 'rgba(190,215,245,0.4)';
  ctx.lineWidth = 2;
  const rnd = seeded(41);
  for (let i = 0; i < 60; i++) {
    const rx = rnd() * W;
    const ry = (rnd() * 470 + t * 190) % 470;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
  }
  // iron floor
  ctx.fillStyle = grad(ctx, 0, 470, 0, FLOOR, [[0, '#333a46'], [1, '#1d232e']]);
  ctx.fillRect(0, 470, W, FLOOR - 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 106) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x + 60, 470); ctx.stroke();
  }
  ctx.fillStyle = '#c9a45c';
  for (let x = 30; x < W; x += 106) {
    ctx.beginPath(); ctx.arc(x, 492, 3, 0, Math.PI * 2); ctx.fill();
  }

  // the great lens on its pedestal
  const lx = 640, ly = 300;
  ctx.fillStyle = '#232a36';
  ctx.beginPath();
  ctx.moveTo(lx - 92, 560); ctx.lineTo(lx - 52, 428); ctx.lineTo(lx + 52, 428); ctx.lineTo(lx + 92, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#39424f';
  ctx.fillRect(lx - 112, 552, 224, 20);
  // brass lamp inside the lens
  ctx.fillStyle = '#8a6a34';
  rr(ctx, lx - 34, ly + 58, 68, 66, 10); ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(lx - 40, ly + 50, 80, 12);
  if (state.lampLit) {
    glow(ctx, lx, ly + 6, 330, 'rgba(255,205,110,0.95)', 0.95);
    const flick = 1 + Math.sin(t * 11) * 0.05;
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.ellipse(lx, ly + 8, 30 * flick, 52 * flick, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffca6a';
    ctx.beginPath(); ctx.ellipse(lx, ly + 22, 17, 34, 0, 0, Math.PI * 2); ctx.fill();
    if (state.lensTurning) {
      const ang = t * 0.55;
      ctx.save();
      ctx.translate(lx, ly + 6);
      ctx.rotate(ang);
      const beam = ctx.createLinearGradient(0, 0, 760, 0);
      beam.addColorStop(0, 'rgba(255,225,160,0.55)');
      beam.addColorStop(1, 'rgba(255,225,160,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(760, -86); ctx.lineTo(760, 86);
      ctx.closePath(); ctx.fill();
      ctx.rotate(Math.PI);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(760, -86); ctx.lineTo(760, 86);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#3d4756';
    ctx.beginPath(); ctx.ellipse(lx, ly + 16, 15, 30, 0, 0, Math.PI * 2); ctx.fill();
  }
  // fresnel lens: a glass cylinder of prism strips around the flame
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(lx - 148, ly - 126, 296, 252, 34);
  ctx.clip();
  ctx.fillStyle = state.lampLit
    ? grad(ctx, lx - 148, 0, lx + 148, 0, [[0, 'rgba(255,190,100,0.28)'], [0.5, 'rgba(255,226,165,0.5)'], [1, 'rgba(255,190,100,0.28)']])
    : grad(ctx, lx - 148, 0, lx + 148, 0, [[0, 'rgba(120,155,195,0.20)'], [0.5, 'rgba(175,205,235,0.34)'], [1, 'rgba(120,155,195,0.20)']]);
  ctx.fillRect(lx - 148, ly - 126, 296, 252);
  for (let i = 0; i < 7; i++) {
    const yy = ly - 108 + i * 36;
    ctx.strokeStyle = state.lampLit ? 'rgba(255,230,175,0.85)' : 'rgba(180,208,238,0.65)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(lx - 148, yy);
    ctx.quadraticCurveTo(lx, yy + 15, lx + 148, yy);
    ctx.stroke();
  }
  for (let i = -5; i <= 5; i++) {
    const xx = lx + i * 27;
    ctx.strokeStyle = state.lampLit ? 'rgba(255,240,200,0.18)' : 'rgba(190,215,245,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(xx, ly - 126);
    ctx.quadraticCurveTo(xx + i * 2.4, ly, xx, ly + 126);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = state.lampLit ? 'rgba(255,224,160,0.9)' : 'rgba(168,196,226,0.7)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(lx - 148, ly - 126, 296, 252, 34);
  ctx.stroke();
  ctx.strokeStyle = '#141a24'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(lx - 152, ly - 128); ctx.lineTo(lx - 152, ly + 128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx + 152, ly - 128); ctx.lineTo(lx + 152, ly + 128); ctx.stroke();
  ctx.fillStyle = '#141a24';
  ctx.beginPath(); ctx.ellipse(lx, ly - 140, 168, 26, 0, Math.PI, 0); ctx.fill();

  // crank wheel
  const cx = 952, cy = 470;
  ctx.fillStyle = '#232a36';
  ctx.fillRect(cx - 12, cy, 24, 92);
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.stroke();
  const spin = state.lensTurning ? t * 2.4 : 0.6;
  ctx.lineWidth = 8;
  for (let i = 0; i < 4; i++) {
    const a = spin + i * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LENS CRANK', cx, cy - 82);

  // stairs down
  ctx.fillStyle = '#1a212d';
  rr(ctx, 66, 372, 150, 200, 8); ctx.fill();
  ctx.strokeStyle = '#39424f'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(82 + i * 8, 420 + i * 32);
    ctx.lineTo(200, 420 + i * 32);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('DOWN', 141, 352);

  // spare oil drums and tools
  for (const [bx, c] of [[1062, '#5d6e4a'], [1132, '#6e4a3a']]) {
    ctx.fillStyle = c;
    rr(ctx, bx, 478, 58, 92, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx, 506); ctx.lineTo(bx + 58, 506); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, 542); ctx.lineTo(bx + 58, 542); ctx.stroke();
  }
  drawLantern(ctx, 262, 520, 0.9);
  glow(ctx, 262, 520, 110, 'rgba(255,190,100,0.7)', 0.5);
}

export function drawEnding(ctx, state, t) {
  drawNightSky(ctx, t, false);
  drawSea(ctx, t, 452, 880);
  // rocky point
  ctx.fillStyle = '#141c2a';
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, 560); ctx.lineTo(180, 500); ctx.lineTo(360, 528);
  ctx.lineTo(470, 610); ctx.lineTo(520, H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,215,245,0.25)';
  for (let i = 0; i < 12; i++) {
    const x = 420 + (i * 37) % 160;
    const y = 596 + Math.sin(t * 2 + i) * 4 + (i % 3) * 14;
    ctx.beginPath(); ctx.ellipse(x, y, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // lighthouse
  const bx = 238;
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(bx - 58, 540); ctx.lineTo(bx - 38, 210); ctx.lineTo(bx + 38, 210); ctx.lineTo(bx + 58, 540);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bx - 58, 540); ctx.lineTo(bx - 38, 210); ctx.lineTo(bx + 38, 210); ctx.lineTo(bx + 58, 540);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#b0402f';
  ctx.fillRect(bx - 60, 268, 120, 58);
  ctx.fillRect(bx - 60, 392, 120, 64);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(bx + 14, 200, 46, 350);
  ctx.restore();
  ctx.fillStyle = '#1c2534';
  ctx.fillRect(bx - 52, 188, 104, 16);
  ctx.fillRect(bx - 34, 128, 68, 62);
  glow(ctx, bx, 159, 240, 'rgba(255,215,130,0.95)', 0.95);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillRect(bx - 26, 136, 52, 46);
  ctx.fillStyle = '#141c2a';
  ctx.beginPath();
  ctx.moveTo(bx - 46, 130); ctx.lineTo(bx, 92); ctx.lineTo(bx + 46, 130);
  ctx.closePath(); ctx.fill();
  // rotating beam
  const ang = Math.sin(t * 0.45) * 0.32;
  ctx.save();
  ctx.translate(bx, 159);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, 980, 0);
  beam.addColorStop(0, 'rgba(255,228,165,0.6)');
  beam.addColorStop(1, 'rgba(255,228,165,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(980, -120); ctx.lineTo(980, 150);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // cottage window
  ctx.fillStyle = '#241a12';
  ctx.fillRect(96, 470, 130, 84);
  ctx.beginPath();
  ctx.moveTo(84, 472); ctx.lineTo(161, 424); ctx.lineTo(238, 472);
  ctx.closePath(); ctx.fill();
  glow(ctx, 161, 512, 80, 'rgba(255,190,100,0.85)', 0.8);
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(140, 492, 42, 40);
  ctx.strokeStyle = '#241a12'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(161, 492); ctx.lineTo(161, 532); ctx.stroke();
}

export function drawKeeper(ctx, x, groundY, t, walking, facing) {
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 5 : Math.sin(t * 1.8) * 1.6;
  const y = groundY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, bob + 4, 44, 9, 0, 0, Math.PI * 2); ctx.fill();
  const swing = walking ? Math.sin(t * 9) * 17 : 0;
  // legs and boots
  ctx.strokeStyle = '#2c3140'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -72); ctx.lineTo(-8 + swing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -72); ctx.lineTo(12 - swing, -8); ctx.stroke();
  ctx.fillStyle = '#1d1712';
  rr(ctx, -24 + swing, -14, 32, 13, 5); ctx.fill();
  rr(ctx, -4 - swing, -14, 32, 13, 5); ctx.fill();
  // long oilskin coat
  const coat = grad(ctx, 0, -190, 0, -60, [[0, '#c79a3d'], [1, '#9a7227']]);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -196);
  ctx.quadraticCurveTo(0, -210, 32, -196);
  ctx.lineTo(42, -66);
  ctx.quadraticCurveTo(0, -52, -42, -66);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,16,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(2, -198); ctx.lineTo(4, -64); ctx.stroke();
  ctx.fillStyle = '#5d4517';
  ctx.fillRect(-38, -118, 78, 13); // belt
  ctx.fillStyle = '#e8c877';
  ctx.fillRect(-8, -118, 18, 13);
  for (const by of [-176, -152, -96]) {
    ctx.beginPath(); ctx.arc(13, by, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  // arm holding the lantern forward
  ctx.strokeStyle = '#b3862f'; ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(24, -182); ctx.lineTo(56, -128); ctx.stroke();
  ctx.strokeStyle = '#9a7227';
  ctx.beginPath(); ctx.moveTo(-26, -182); ctx.lineTo(-40 + swing * 0.5, -118); ctx.stroke();
  ctx.fillStyle = '#e0aa82';
  ctx.beginPath(); ctx.arc(58, -124, 9, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 66, -96, 92, 'rgba(255,195,105,0.85)', 0.75);
  drawLantern(ctx, 66, -96, 0.82);
  // head, beard, sou'wester hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(2, -224, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e3ded2';
  ctx.beginPath();
  ctx.moveTo(-24, -222);
  ctx.quadraticCurveTo(-26, -168, 0, -150);
  ctx.quadraticCurveTo(28, -168, 26, -220);
  ctx.quadraticCurveTo(14, -202, 2, -204);
  ctx.quadraticCurveTo(-14, -202, -24, -222);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,145,135,0.7)';
  ctx.lineWidth = 2;
  for (const bx of [-13, -4, 6, 15]) {
    ctx.beginPath();
    ctx.moveTo(bx, -200);
    ctx.quadraticCurveTo(bx + 2, -176, bx, -160);
    ctx.stroke();
  }
  ctx.fillStyle = '#33302c';
  ctx.beginPath(); ctx.arc(13, -228, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6420';
  ctx.beginPath(); ctx.ellipse(0, -244, 46, 12, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-30, -244);
  ctx.quadraticCurveTo(-26, -282, 2, -284);
  ctx.quadraticCurveTo(30, -282, 32, -244);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d4517';
  ctx.fillRect(-31, -252, 64, 8);
  ctx.restore();
}

export function drawCat(ctx, x, y, t, awake) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 26, 52, 9, 0, 0, Math.PI * 2); ctx.fill();
  const tail = Math.sin(t * (awake ? 3.2 : 1.1)) * 9;
  ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(38, 16);
  ctx.quadraticCurveTo(74, 10, 78, -22 + tail);
  ctx.stroke();
  ctx.fillStyle = '#454b58';
  ctx.beginPath(); ctx.ellipse(0, 6, 50, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#565e6d';
  ctx.beginPath(); ctx.ellipse(-8, 0, 34, 19, 0, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.fillStyle = '#454b58';
  ctx.beginPath(); ctx.arc(-42, -14, 23, 0, Math.PI * 2); ctx.fill();
  for (const ex of [-58, -28]) {
    ctx.beginPath();
    ctx.moveTo(ex, -28); ctx.lineTo(ex + 5, -48); ctx.lineTo(ex + 15, -30);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#c98a94';
  for (const ex of [-54, -25]) {
    ctx.beginPath();
    ctx.moveTo(ex, -31); ctx.lineTo(ex + 3, -42); ctx.lineTo(ex + 9, -32);
    ctx.closePath(); ctx.fill();
  }
  if (awake) {
    ctx.fillStyle = '#a8e063';
    ctx.beginPath(); ctx.ellipse(-50, -16, 4.6, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-34, -16, 4.6, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14181f';
    ctx.fillRect(-51, -21, 2, 10); ctx.fillRect(-35, -21, 2, 10);
  } else {
    ctx.strokeStyle = '#23272f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-55, -15); ctx.quadraticCurveTo(-50, -11, -45, -15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-39, -15); ctx.quadraticCurveTo(-34, -11, -29, -15); ctx.stroke();
  }
  ctx.fillStyle = '#c98a94';
  ctx.beginPath(); ctx.arc(-42, -6, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(230,235,245,0.75)'; ctx.lineWidth = 1.6;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-42 + s * 8, -7 + i * 3);
      ctx.lineTo(-42 + s * 30, -11 + i * 5);
      ctx.stroke();
    }
  }
  // front paws
  ctx.fillStyle = '#3a3f4a';
  rr(ctx, -52, 20, 30, 11, 5); ctx.fill();
  rr(ctx, -18, 20, 30, 11, 5); ctx.fill();
  ctx.restore();
}

export function drawLantern(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#2a2e36'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -30, 11, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#2a2e36';
  ctx.fillRect(-17, -22, 34, 7);
  ctx.fillRect(-19, 20, 38, 8);
  ctx.fillStyle = 'rgba(255,214,140,0.92)';
  rr(ctx, -14, -15, 28, 35, 5); ctx.fill();
  ctx.fillStyle = '#fff0c4';
  ctx.beginPath(); ctx.ellipse(0, 4, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2a2e36'; ctx.lineWidth = 3;
  ctx.strokeRect(-14, -15, 28, 35);
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, 20); ctx.stroke();
  ctx.restore();
}

export function drawOilCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 34, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
  const body = grad(ctx, -26, 0, 26, 0, [[0, '#7d3436'], [0.45, '#a8463c'], [1, '#6e2c2c']]);
  ctx.fillStyle = body;
  rr(ctx, -27, -26, 54, 60, 9); ctx.fill();
  ctx.fillStyle = '#8a6a34';
  ctx.beginPath();
  ctx.moveTo(8, -26); ctx.lineTo(38, -58); ctx.lineTo(47, -52); ctx.lineTo(24, -20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5d4517'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-30, -2, 17, Math.PI * 0.5, Math.PI * 1.55); ctx.stroke();
  ctx.fillStyle = '#e8ddc2';
  rr(ctx, -19, -12, 38, 30, 4); ctx.fill();
  ctx.fillStyle = '#7d3436';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 9);
  ctx.restore();
}

export function drawMatchbox(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#33506e';
  rr(ctx, -34, -15, 68, 32, 4); ctx.fill();
  ctx.fillStyle = '#e8ddc2';
  rr(ctx, -28, -10, 56, 22, 3); ctx.fill();
  ctx.fillStyle = '#b0402f';
  ctx.beginPath(); ctx.arc(0, 1, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f6a83c';
  ctx.beginPath(); ctx.ellipse(0, -1, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33506e';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 0, 26);
  ctx.restore();
}
