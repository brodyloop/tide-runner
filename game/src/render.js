// TIDE RUNNER — every pixel the game draws. Canvas 2D, original art only:
// a sunset sky, a curling wave, a surfer, rocks, buoys and pearls, plus the
// HUD (score top centre, lives top left, wave top right) and the title and
// game-over screens. No images, no fonts from the network.

import { COLORS, LIVES, SEA, SURFER, VIEW } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = COLORS.hudShadow;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, SEA.horizonY + 40);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, SEA.horizonY + 40);
  // Low sun, upper right — clear of the wave counter's corner.
  const sunX = 760;
  const sunY = 84;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 90);
  glow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
  glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 90, sunY - 90, 180, 180);
  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 340 + world.time * 12) % (VIEW.width + 220)) - 110;
    const cy = 44 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 36, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSea(ctx, world) {
  // Deep water.
  const g = ctx.createLinearGradient(0, SEA.horizonY, 0, VIEW.height);
  g.addColorStop(0, COLORS.waveFace);
  g.addColorStop(0.55, '#0a5e7a');
  g.addColorStop(1, COLORS.deepWater);
  ctx.fillStyle = g;
  ctx.fillRect(0, SEA.horizonY, VIEW.width, VIEW.height - SEA.horizonY);

  // The big wave face the surfer rides: a rising curl whose crest passes just
  // under the surfer's home line, so the board sits on the wave, not above it.
  const crestY = (x) => 375 - Math.sin(x / 300 + world.time * 0.7) * 26 - x * 0.06;
  ctx.fillStyle = 'rgba(20, 160, 170, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, crestY(0));
  for (let x = 0; x <= VIEW.width; x += 24) {
    ctx.lineTo(x, crestY(x));
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();

  // Crest foam along the wave's lip.
  ctx.strokeStyle = COLORS.waveCrest;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 24) {
    const y = crestY(x);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 14; i++) {
    const fx = ((i * 97 + world.time * 90) % (VIEW.width + 80)) - 40;
    const fy = crestY(fx) + 22 + (i % 3) * 8;
    ctx.beginPath();
    ctx.ellipse(fx, fy, 10 + (i % 3) * 4, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sandy bottom strip, just visible through the shallows.
  ctx.fillStyle = COLORS.sand;
  ctx.globalAlpha = 0.16;
  ctx.fillRect(0, VIEW.height - 26, VIEW.width, 26);
  ctx.globalAlpha = 1;
}

function drawPearl(ctx, p, world) {
  const pulse = 1 + Math.sin(world.time * 5 + p.x * 0.01) * 0.12;
  const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 22 * pulse);
  glow.addColorStop(0, 'rgba(255, 214, 10, 0.85)');
  glow.addColorStop(1, 'rgba(255, 214, 10, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(p.x - 24, p.y - 24, 48, 48);
  ctx.fillStyle = COLORS.pearl;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(p.x - 3, p.y - 3, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawRock(ctx, o, world) {
  // Jagged slate rock with a pale top edge and a foam ring at the waterline.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(o.x, o.y + o.r * 0.75, o.r + 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.rock;
  ctx.beginPath();
  const spikes = 7;
  for (let i = 0; i <= spikes; i++) {
    const a = (i / spikes) * Math.PI * 2;
    const rr = o.r * (i % 2 === 0 ? 1 : 0.78);
    const px = o.x + Math.cos(a) * rr;
    const py = o.y + Math.sin(a) * rr * 0.9;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.rockTop;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(o.x, o.y, o.r * 0.72, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(o.x - o.r * 0.3, o.y - o.r * 0.35, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBuoy(ctx, o, world) {
  const w = 30;
  const h = 40;
  const bob = Math.sin(world.time * 3 + o.bobPhase) * 3;
  const x = o.x - w / 2;
  const y = o.y - h / 2 + bob;
  // Blinking top light.
  const blink = Math.sin(world.time * 4 + o.bobPhase) > 0;
  ctx.fillStyle = blink ? '#ffea00' : '#c9a227';
  ctx.beginPath();
  ctx.arc(o.x, y - 6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(o.x - 1.5, y - 14, 3, 10);
  // Striped body.
  ctx.save();
  roundRect(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = COLORS.buoyRed;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = COLORS.buoyWhite;
  ctx.fillRect(x, y + 13, w, 10);
  ctx.fillRect(x, y + 30, w, 10);
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  // Foam ring.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(o.x, y + h - 2, w / 2 + 6, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSurfer(ctx, world) {
  const s = world.surfer;
  const blink = world.invuln > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (blink) return; // invulnerability blink: the surfer flashes
  const tilt = Math.max(-0.35, Math.min(0.35, s.vy * 0.00045));
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(tilt);
  // Board: bright, angled, with a stripe.
  ctx.fillStyle = COLORS.board;
  roundRect(ctx, -34, 8, 68, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#ff5d8f';
  ctx.fillRect(-8, 8, 10, 12);
  // Body: leaning into the wave, one arm out for balance.
  ctx.strokeStyle = COLORS.surferSuit;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.lineTo(2, -16);
  ctx.lineTo(12, -30);
  ctx.stroke();
  // Legs braced on the board.
  ctx.beginPath();
  ctx.moveTo(2, -14);
  ctx.lineTo(-12, 6);
  ctx.moveTo(2, -14);
  ctx.lineTo(16, 6);
  ctx.stroke();
  // Arms: one forward, one back.
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(4, -24);
  ctx.lineTo(26, -34);
  ctx.moveTo(4, -24);
  ctx.lineTo(-14, -30);
  ctx.stroke();
  // Head + hair.
  ctx.fillStyle = COLORS.surferSkin;
  ctx.beginPath();
  ctx.arc(14, -38, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d1a12';
  ctx.beginPath();
  ctx.arc(14, -41, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Spray kicked up behind the board.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 5; i++) {
    const px = s.x - 34 - i * 9 - ((world.time * 60 + i * 23) % 40);
    const py = s.y + 14 + Math.sin(i * 2.1 + world.time * 6) * 4;
    ctx.beginPath();
    ctx.arc(px, py, 3.5 - i * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloats(ctx, world) {
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    text(ctx, f.text, f.x, f.y, 20, f.color);
  }
  ctx.globalAlpha = 1;
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.strokeStyle = COLORS.hudShadow;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, world) {
  // Lives, top left corner.
  for (let i = 0; i < LIVES.start; i++) {
    drawHeart(ctx, 30 + i * 34, 30, 15, i < world.lives);
  }
  // Score, top centre — big and unmissable.
  text(ctx, `SCORE ${Math.floor(world.score).toLocaleString('en-US')}`, VIEW.width / 2, 30, 30, COLORS.hudText);
  // Wave, top right corner.
  text(ctx, `WAVE ${world.wave}`, VIEW.width - 24, 30, 26, COLORS.banner, 'right');
  // Wave banner, centre screen, while it lasts.
  if (world.bannerTimer > 0 && world.banner) {
    ctx.globalAlpha = Math.min(1, world.bannerTimer);
    text(ctx, world.banner, VIEW.width / 2, 120, 44, COLORS.banner);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(6, 20, 40, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'TIDE RUNNER', VIEW.width / 2, 190, 72, '#ffffff');
  text(ctx, 'Surf the endless wave', VIEW.width / 2, 248, 26, COLORS.banner);
  text(ctx, 'Dodge the rocks and buoys. Grab the pearls.', VIEW.width / 2, 300, 20, '#ffffff', 'center', 700);
  text(ctx, 'Thread one close for a NEAR MISS +25.', VIEW.width / 2, 330, 20, '#ffffff', 'center', 700);
  text(ctx, '↑ ↓ or mouse to steer  ·  3 lives  ·  faster every wave', VIEW.width / 2, 382, 18, '#e8fff9', 'center', 700);
  const pulse = 0.75 + Math.sin(world.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE OR CLICK TO RIDE', VIEW.width / 2, 452, 26, COLORS.banner);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    text(ctx, `BEST ${Math.floor(world.best).toLocaleString('en-US')}`, VIEW.width / 2, 500, 18, '#ffffff', 'center', 700);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(6, 20, 40, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'WIPEOUT!', VIEW.width / 2, 168, 64, '#ff5d8f');
  text(ctx, 'The wave got you on wave ' + world.wave, VIEW.width / 2, 224, 22, '#ffffff', 'center', 700);
  text(ctx, 'FINAL SCORE', VIEW.width / 2, 292, 22, COLORS.banner, 'center', 700);
  text(ctx, Math.floor(world.score).toLocaleString('en-US'), VIEW.width / 2, 348, 56, '#ffffff');
  text(ctx, `BEST ${Math.floor(world.best).toLocaleString('en-US')}`, VIEW.width / 2, 408, 20, '#e8fff9', 'center', 700);
  const pulse = 0.75 + Math.sin(world.time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE TO RIDE AGAIN', VIEW.width / 2, 470, 24, COLORS.banner);
  ctx.globalAlpha = 1;
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
  }
  drawSky(ctx, world);
  drawSea(ctx, world);
  for (const p of world.pearls) drawPearl(ctx, p, world);
  for (const o of world.obstacles) {
    if (o.kind === 'rock') drawRock(ctx, o, world);
    else drawBuoy(ctx, o, world);
  }
  drawParticles(ctx, world);
  // On the title screen the surfer waits off-screen; after a wipeout they are
  // gone — the game-over screen shows the score, not a floating rider.
  if (world.state === 'playing') drawSurfer(ctx, world);
  drawFloats(ctx, world);
  drawHud(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'over') drawGameOver(ctx, world);
  ctx.restore();
  // Hit flash, full screen.
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 60, 60, ${world.flash * 0.9})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
