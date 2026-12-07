// Game loop, input and interface for The Lantern Keeper's Last Night.
// Mouse: click a hotspot and Elias walks to it and uses it; click the floor
// to walk. Keyboard: arrows walk, E uses the nearest hotspot, Tab shows
// every hotspot. The ship creeps closer until the lamp is lit.

import {
  W, H, FLOOR, drawCottage, drawLampRoom, drawEnding,
  drawKeeper, drawOilCan, drawMatchbox,
} from './art.js';
import { newState, HOTSPOTS, inventory, useHotspot, objectiveFor, say } from './story.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = newState();
let mouse = { x: -100, y: -100 };
let showHotspots = false;
let finishTimer = null;
const keys = new Set();

// Screenshot staging (?shot=cover|lamp|cat|ending) so the entry screenshots
// are honest renders of real game states.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) document.getElementById('hint').style.display = 'none';
if (shot === 'cover') {
  state.hasOil = true;
  state.hasMatches = true;
  state.drawerOpen = true;
  state.catAwake = true;
  state.keeperX = 648;
  say(state, 'ELIAS', 'Oil and matches, both in hand. Now up the stairs, before that ship finds the rocks.');
} else if (shot === 'lamp') {
  state.scene = 'lamp';
  state.hasOil = true;
  state.hasMatches = true;
  state.lampFilled = true;
  state.lampLit = true;
  state.keeperX = 430;
  say(state, 'ELIAS', 'There she is, burning steady. Now crank the lens and sweep the water.');
} else if (shot === 'cat') {
  state.hasOil = true;
  state.hasMatches = true;
  state.drawerOpen = true;
  state.catAwake = true;
  state.keeperX = 690;
  say(state, 'BISCUIT', 'Biscuit looks from the oil can to the stairs. "Yes, yes. I am going," I tell her.');
} else if (shot === 'ending') {
  state.hasOil = true;
  state.hasMatches = true;
  state.readLog = true;
  state.scene = 'ending';
  state.lampLit = true;
  state.lensTurning = true;
  state.finished = true;
  say(state, 'ELIAS', 'Round she goes, sweeping the water. See it, ship. See it and come safe home.');
}

function hotspots() {
  return HOTSPOTS[state.scene] ?? [];
}

function hotspotAt(x, y) {
  // Smallest box wins, so the oil can beats the fireplace behind it.
  const hits = hotspots().filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] ?? null;
}

function walkTo(x, pendingId) {
  state.targetX = Math.max(90, Math.min(1190, x));
  state.pending = pendingId ?? null;
}

canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = {
    x: (e.clientX - r.left) * W / r.width,
    y: (e.clientY - r.top) * H / r.height,
  };
});

canvas.addEventListener('click', () => {
  if (state.scene === 'ending') {
    state = newState();
    finishTimer = null;
    return;
  }
  const hit = hotspotAt(mouse.x, mouse.y);
  if (hit) walkTo(hit.stand, hit.id);
  else if (mouse.y < FLOOR) walkTo(mouse.x, null);
});

addEventListener('keydown', (e) => {
  keys.add(e.key);
  if (e.key === 'Tab') { showHotspots = !showHotspots; e.preventDefault(); }
  if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
    const near = hotspots()
      .map((h) => ({ h, d: Math.abs(h.stand - state.keeperX) }))
      .sort((a, b) => a.d - b.d)[0];
    if (near && near.d < 190) useHotspot(state, near.h.id);
    else if (near) walkTo(near.h.stand, near.h.id);
  }
});
addEventListener('keyup', (e) => keys.delete(e.key));

function update(dt) {
  // Keyboard walking cancels a click destination.
  const dir = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0);
  if (dir !== 0 && state.scene !== 'ending') {
    state.targetX = null;
    state.pending = null;
    state.keeperX = Math.max(90, Math.min(1190, state.keeperX + dir * 300 * dt));
    state.facing = dir;
    state.walking = true;
  } else if (state.targetX !== null) {
    const dx = state.targetX - state.keeperX;
    if (Math.abs(dx) < 6) {
      state.keeperX = state.targetX;
      state.targetX = null;
      state.walking = false;
      if (state.pending) {
        const id = state.pending;
        state.pending = null;
        useHotspot(state, id);
      }
    } else {
      state.facing = Math.sign(dx);
      state.keeperX += Math.sign(dx) * Math.min(Math.abs(dx), 330 * dt);
      state.walking = true;
    }
  } else {
    state.walking = false;
  }

  // The ship creeps in until the beam is turning.
  if (!state.lampLit) state.shipNear = Math.min(1, state.shipNear + dt * 0.006);
  if (state.finished && state.scene === 'lamp' && finishTimer === null) {
    finishTimer = setTimeout(() => { state.scene = 'ending'; }, 3600);
  }
}

function drawInterface(t) {
  // Title and objective, top left.
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,24,0.62)';
  ctx.beginPath(); ctx.roundRect(18, 16, 538, 74, 10); ctx.fill();
  ctx.fillStyle = '#f2d492';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("THE LANTERN KEEPER'S LAST NIGHT", 36, 48);
  ctx.fillStyle = '#cfdaf0';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(objectiveFor(state), 36, 76);
  ctx.restore();


  // A soft brass sparkle marks things Elias can use, so the eye finds the
  // hotspots without hunting. Examine-only scenery gets none.
  const actionable = new Set(['oil', 'drawer', 'logbook', 'cat', 'door', 'lamp', 'crank', 'stairs']);
  for (const h of hotspots()) {
    if (!actionable.has(h.id)) continue;
    if (h.id === 'oil' && state.hasOil) continue;
    const sx = h.x + h.w - 14;
    const sy = h.y + 16;
    const pulse = 0.65 + 0.35 * Math.sin(t * 3 + h.x);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 11);
    ctx.quadraticCurveTo(sx + 2.5, sy - 2.5, sx + 11, sy);
    ctx.quadraticCurveTo(sx + 2.5, sy + 2.5, sx, sy + 11);
    ctx.quadraticCurveTo(sx - 2.5, sy + 2.5, sx - 11, sy);
    ctx.quadraticCurveTo(sx - 2.5, sy - 2.5, sx, sy - 11);
    ctx.fill();
    ctx.restore();
  }

  // Hotspot highlights (Tab) and hover label.
  const hover = hotspotAt(mouse.x, mouse.y);
  for (const h of hotspots()) {
    if (showHotspots || h === hover) {
      ctx.save();
      ctx.strokeStyle = h === hover ? 'rgba(255,214,140,0.95)' : 'rgba(255,214,140,0.45)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 10); ctx.stroke();
      ctx.restore();
    }
  }
  if (hover && state.scene !== 'ending') {
    ctx.save();
    ctx.font = 'bold 19px Georgia, serif';
    const w = ctx.measureText(hover.label).width + 28;
    const x = Math.min(W - w - 8, Math.max(8, mouse.x - w / 2));
    const y = Math.max(8, mouse.y - 52);
    ctx.fillStyle = 'rgba(10,14,24,0.85)';
    ctx.beginPath(); ctx.roundRect(x, y, w, 34, 8); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(hover.label, x + w / 2, y + 23);
    ctx.restore();
    canvas.style.cursor = 'pointer';
  }

  // Dialogue line above the inventory strip.
  ctx.save();
  ctx.fillStyle = 'rgba(8,11,20,0.78)';
  ctx.beginPath(); ctx.roundRect(90, FLOOR - 78, 830, 66, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(90, FLOOR - 78, 830, 66, 12); ctx.stroke();
  ctx.fillStyle = '#f2d492';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.dialogue.who, 112, FLOOR - 50);
  ctx.fillStyle = '#eef2fb';
  ctx.font = '21px Georgia, serif';
  wrapText(state.dialogue.text, 112, FLOOR - 24, 786, 25);
  ctx.restore();

  // Inventory strip.
  ctx.fillStyle = '#131a29';
  ctx.fillRect(0, FLOOR, W, H - FLOOR);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, FLOOR, W, 3);
  ctx.fillStyle = '#93a5c4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 28, FLOOR + 34);
  const items = inventory(state);
  if (items.length === 0) {
    ctx.fillStyle = '#5d6e8c';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('empty pockets, a full heart', 28, FLOOR + 62);
  }
  items.forEach((item, i) => {
    const x = 190 + i * 150;
    ctx.fillStyle = '#1d2739';
    ctx.beginPath(); ctx.roundRect(x - 58, FLOOR + 8, 142, 68, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x - 58, FLOOR + 8, 142, 68, 10); ctx.stroke();
    if (item.id === 'oil') drawOilCan(ctx, x - 24, FLOOR + 46, 0.52);
    if (item.id === 'matches') drawMatchbox(ctx, x - 20, FLOOR + 40, 0.85);
    if (item.id === 'log') {
      ctx.fillStyle = '#e8ddc2';
      ctx.beginPath(); ctx.roundRect(x - 44, FLOOR + 20, 48, 42, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(90,70,50,0.8)';
      for (let ln = 0; ln < 3; ln++) {
        ctx.beginPath();
        ctx.moveTo(x - 37, FLOOR + 31 + ln * 10);
        ctx.lineTo(x + 0, FLOOR + 31 + ln * 10);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#eef2fb';
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.label, x + 14, FLOOR + 48);
  });
  ctx.fillStyle = '#5d6e8c';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.scene === 'ending' ? 'click to play again' : 'click · arrows · E · Tab', W - 28, FLOOR + 50);
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  update(dt);
  if (state.scene === 'cottage') drawCottage(ctx, state, t);
  else if (state.scene === 'lamp') drawLampRoom(ctx, state, t);
  else drawEnding(ctx, state, t);
  if (state.scene !== 'ending') {
    drawKeeper(ctx, state.keeperX, 618, t, state.walking, state.facing);
  } else {
    ctx.save();
    ctx.fillStyle = 'rgba(8,11,20,0.55)';
    ctx.beginPath(); ctx.roundRect(340, 470, 600, 92, 14); ctx.fill();
    ctx.fillStyle = '#f2d492';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE SHIP COMES SAFE HOME', W / 2, 512);
    ctx.fillStyle = '#eef2fb';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('One more night, the light kept its promise.', W / 2, 542);
    ctx.restore();
  }
  drawInterface(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
