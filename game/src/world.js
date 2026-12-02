// TIDE RUNNER — the game state and its rules. Pure logic: no DOM, no canvas,
// so it runs in a browser and in a Node test alike.
//
// The surfer rides an endless wave. Rocks and buoys scroll in from the right;
// pearls are worth collecting; threading close past an obstacle without touching
// it pays a near-miss bonus — risk pays. Every wave (18 seconds) the water gets
// faster and the obstacles denser. Three lives; a hit costs one.

import { COLORS, LIVES, SCORE, SEA, SHOTS, SURFER, VIEW, WAVES } from './config.js';
import { makeRng, pick, range } from './random.js';

export function createWorld(seed = (Date.now() % 2147483647) | 0) {
  return {
    seed,
    rng: makeRng(seed),
    state: 'title', // title | playing | over
    score: 0,
    best: 0,
    lives: LIVES.start,
    wave: 1,
    survived: 0, // seconds alive in the current run
    scroll: WAVES.baseScroll,
    spawnTimer: 0.6,
    surfer: { x: SURFER.x, y: (VIEW.height + SEA.horizonY) / 2, vx: 0, vy: 0 },
    obstacles: [], // {kind:'rock'|'buoy', x, y, r, passed, minDist, bobPhase}
    pearls: [], // {x, y, r, taken}
    particles: [], // {x, y, vx, vy, life, maxLife, color, size}
    floats: [], // {x, y, text, life, color}
    banner: '', // big centre announcement
    bannerTimer: 0,
    invuln: 0,
    shake: 0,
    flash: 0,
    time: 0, // total time for ambient animation
    cloudSeed: seed,
    events: [], // sound cues consumed by main.js: 'collect' | 'near' | 'hit' | 'wave' | 'over'
  };
}

export function startGame(world) {
  const seed = (Date.now() % 2147483647) | 0;
  world.rng = makeRng(seed);
  world.seed = seed;
  world.state = 'playing';
  world.score = 0;
  world.lives = LIVES.start;
  world.wave = 1;
  world.survived = 0;
  world.scroll = WAVES.baseScroll;
  world.spawnTimer = 0.6;
  world.surfer = { x: SURFER.x, y: (VIEW.height + SEA.horizonY) / 2, vx: 0, vy: 0 };
  world.obstacles = [];
  world.pearls = [];
  world.particles = [];
  world.floats = [];
  world.banner = 'WAVE 1';
  world.bannerTimer = 1.6;
  world.invuln = 0;
  world.shake = 0;
  world.flash = 0;
  world.events = [];
}

function spawnPattern(world) {
  const rng = world.rng;
  const wave = world.wave;
  const roll = rng();
  const x = VIEW.width + 60;
  if (world.survived < 4) {
    // Grace: the first seconds teach collecting, not dodging — a pearl arc only.
    const cy = range(rng, 240, 480);
    for (let i = 0; i < 4; i++) {
      world.pearls.push({ x: x + i * 42, y: cy + Math.sin(i * 0.9) * 40, r: 10, taken: false });
    }
    return;
  }
  if (roll < 0.34) {
    // A lone rock, sometimes with a pearl just above or below it.
    const y = range(rng, 300, 540);
    world.obstacles.push({ kind: 'rock', x, y, r: range(rng, 22, 34), passed: false, minDist: 1e9, bobPhase: rng() * 6 });
    if (rng() < 0.6) {
      const py = Math.max(170, Math.min(540, y + pick(rng, [-90, 90])));
      world.pearls.push({ x: x + 30, y: py, r: 10, taken: false });
    }
  } else if (roll < 0.58) {
    // A buoy pair with a gap to thread — the near-miss playground.
    const gapY = range(rng, 260, 480);
    const gap = Math.max(120, 190 - wave * 6);
    world.obstacles.push({ kind: 'buoy', x, y: gapY - gap / 2, r: 18, passed: false, minDist: 1e9, bobPhase: rng() * 6 });
    world.obstacles.push({ kind: 'buoy', x: x + 46, y: gapY + gap / 2, r: 18, passed: false, minDist: 1e9, bobPhase: rng() * 6 });
    world.pearls.push({ x: x + 20, y: gapY, r: 10, taken: false });
  } else if (roll < 0.82) {
    // A pearl arc — the safe, rewarding line.
    const cy = range(rng, 220, 500);
    for (let i = 0; i < 4; i++) {
      world.pearls.push({ x: x + i * 42, y: cy + Math.sin(i * 0.9) * 46, r: 10, taken: false });
    }
    if (wave >= 3 && rng() < 0.5) {
      world.obstacles.push({ kind: 'rock', x: x + 190, y: range(rng, 280, 540), r: 24, passed: false, minDist: 1e9, bobPhase: rng() * 6 });
    }
  } else {
    // A rock wall with one clear gap — read the gap, commit to it.
    const gapY = range(rng, 280, 480);
    const gap = Math.max(130, 200 - wave * 5);
    for (const y of [gapY - gap, gapY + gap]) {
      if (y > 170 && y < 570) {
        world.obstacles.push({ kind: 'rock', x, y, r: 30, passed: false, minDist: 1e9, bobPhase: rng() * 6 });
      }
    }
    world.pearls.push({ x: x + 10, y: gapY, r: 10, taken: false });
  }
}

function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = world.rng() * Math.PI * 2;
    const v = range(world.rng, speed * 0.4, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: range(world.rng, 0.35, 0.7),
      maxLife: 0.7,
      color,
      size: range(world.rng, 2, 5),
    });
  }
}

function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, life: 1.1, color });
}

function hitSurfer(world) {
  world.lives -= 1;
  world.invuln = LIVES.invulnerableSeconds;
  world.shake = 0.35;
  world.flash = 0.3;
  world.events.push('hit');
  burst(world, world.surfer.x, world.surfer.y, COLORS.foam, 26, 260);
  burst(world, world.surfer.x, world.surfer.y, COLORS.surferSuit, 12, 180);
  if (world.lives <= 0) {
    world.state = 'over';
    if (world.score > world.best) world.best = world.score;
    world.events.push('over');
  }
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// Advance the world one frame. `input` is {up, down, left, right, mouseY}
// and `sfx` is unused here — main.js turns world.events into sounds.
export function update(world, input, dt) {
  world.time += dt;
  if (world.state !== 'playing') {
    // Ambient drift on the title / game-over screens.
    for (const p of world.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    world.particles = world.particles.filter((p) => p.life > 0);
    return;
  }

  world.events = [];
  const s = world.surfer;

  // --- steering: keys accelerate, mouse pulls toward its height ---
  if (input.up) s.vy -= SURFER.accel * dt;
  if (input.down) s.vy += SURFER.accel * dt;
  if (input.left) s.vx -= SURFER.accel * 0.7 * dt;
  if (input.right) s.vx += SURFER.accel * 0.7 * dt;
  if (input.mouseY !== null && input.mouseY !== undefined) {
    s.vy += (input.mouseY - s.y) * SURFER.mouseSpeed * dt;
  }
  s.vy *= Math.pow(SURFER.damping, dt * 60);
  s.vx *= Math.pow(SURFER.damping, dt * 60);
  s.y += s.vy * dt;
  s.x += s.vx * dt;
  s.y = Math.max(SURFER.minY, Math.min(SURFER.maxY, s.y));
  s.x = Math.max(SURFER.minX, Math.min(SURFER.maxX, s.x));

  // --- clock, waves, speed ---
  world.survived += dt;
  world.score += SCORE.tricklePerSecond * dt;
  const wave = 1 + Math.floor(world.survived / WAVES.secondsPerWave);
  if (wave !== world.wave) {
    world.wave = wave;
    world.scroll = Math.min(WAVES.maxScroll, WAVES.baseScroll + (wave - 1) * WAVES.scrollPerWave);
    world.score += WAVES.waveBonus;
    world.banner = `WAVE ${wave}`;
    world.bannerTimer = 1.8;
    world.events.push('wave');
    addFloat(world, VIEW.width / 2, 210, `+${WAVES.waveBonus}`, COLORS.banner);
  }

  // --- spawning ---
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnPattern(world);
    const gap = Math.max(WAVES.minSpawnGap, WAVES.baseSpawnGap - world.wave * WAVES.spawnGapPerWave);
    world.spawnTimer = gap * range(world.rng, 0.85, 1.25);
  }

  // --- move the world left ---
  const scroll = world.scroll * dt;
  for (const o of world.obstacles) {
    o.x -= scroll;
    if (o.kind === 'buoy') o.y += Math.sin(world.time * 3 + o.bobPhase) * 14 * dt;
  }
  for (const p of world.pearls) p.x -= scroll;

  // --- pearls: collect ---
  for (const p of world.pearls) {
    if (!p.taken && dist(s.x, s.y, p.x, p.y) < SURFER.radius + p.r + 4) {
      p.taken = true;
      world.score += SCORE.pearl;
      world.events.push('collect');
      addFloat(world, p.x, p.y - 18, `+${SCORE.pearl}`, COLORS.pearl);
      burst(world, p.x, p.y, COLORS.pearlGlow, 8, 120);
    }
  }
  world.pearls = world.pearls.filter((p) => !p.taken && p.x > -30);

  // --- obstacles: collision, near-miss, cleanup ---
  for (const o of world.obstacles) {
    const d = dist(s.x, s.y, o.x, o.y);
    if (d < o.minDist) o.minDist = d;
    if (world.invuln <= 0 && d < SURFER.radius + o.r - 4) {
      hitSurfer(world);
      o.passed = true; // a hit obstacle never pays a near-miss
      if (world.state !== 'playing') break;
      continue;
    }
    if (!o.passed && o.x + o.r < s.x - SURFER.radius) {
      o.passed = true;
      // Threaded it close: the risk pays.
      if (o.minDist < 85 && o.minDist > SURFER.radius + o.r - 4) {
        world.score += SCORE.nearMiss;
        world.events.push('near');
        addFloat(world, s.x + 10, s.y - 30, `NEAR MISS +${SCORE.nearMiss}`, COLORS.banner);
        burst(world, s.x, s.y, COLORS.waveCrest, 6, 100);
      }
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -80);

  // --- timers, particles, floating texts ---
  if (world.invuln > 0) world.invuln -= dt;
  if (world.shake > 0) world.shake -= dt;
  if (world.flash > 0) world.flash -= dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  for (const p of world.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const f of world.floats) {
    f.life -= dt;
    f.y -= 34 * dt;
  }
  world.floats = world.floats.filter((f) => f.life > 0);
}

// Stage a deterministic scene for a screenshot. Uses the same world + render
// code as play, so every screenshot is a real render of the game itself.
export function stageShot(world, name) {
  const shot = SHOTS[name] || SHOTS.play;
  if (name === 'start') {
    world.state = 'title';
    world.score = 0;
    world.wave = 1;
    world.lives = LIVES.start;
    return;
  }
  if (name === 'end') {
    world.state = 'over';
    world.score = shot.score;
    world.best = shot.score;
    world.wave = shot.wave;
    world.survived = shot.survived;
    world.lives = 0; // wiped out: no hearts left
    world.surfer.y = 380;
    // Kept low in the corners so nothing sits behind the final-score text.
    world.obstacles = [
      { kind: 'rock', x: 830, y: 510, r: 30, passed: true, minDist: 60, bobPhase: 1 },
      { kind: 'buoy', x: 130, y: 500, r: 18, passed: true, minDist: 90, bobPhase: 2 },
    ];
    return;
  }
  // 'play' and 'wave': a live-looking mid-run frame.
  world.state = 'playing';
  world.score = shot.score;
  world.wave = shot.wave;
  world.survived = shot.survived;
  world.lives = name === 'wave' ? 2 : 3;
  world.scroll = Math.min(WAVES.maxScroll, WAVES.baseScroll + (shot.wave - 1) * WAVES.scrollPerWave);
  world.surfer.y = 340;
  world.surfer.x = SURFER.x;
  const rng = makeRng(name === 'wave' ? 77 : 7);
  world.obstacles = [];
  world.pearls = [];
  const rocks = name === 'wave' ? 5 : 3;
  for (let i = 0; i < rocks; i++) {
    const kind = rng() < 0.55 ? 'rock' : 'buoy';
    world.obstacles.push({
      kind,
      x: 420 + i * 130 + rng() * 40,
      y: 240 + rng() * 280,
      r: kind === 'rock' ? 24 + rng() * 10 : 18,
      passed: false,
      minDist: 70 + rng() * 40,
      bobPhase: rng() * 6,
    });
  }
  for (let i = 0; i < 4; i++) {
    world.pearls.push({ x: 360 + i * 48, y: 300 + Math.sin(i * 1.1) * 40, r: 10, taken: false });
  }
  world.floats = [{ x: 480, y: 250, text: 'NEAR MISS +25', life: 1.0, color: COLORS.banner }];
  world.banner = name === 'wave' ? 'WAVE 5' : '';
  world.bannerTimer = name === 'wave' ? 1.2 : 0;
  world.particles = [];
  for (let i = 0; i < 10; i++) {
    world.particles.push({
      x: 190 + rng() * 60, y: 380 + rng() * 40,
      vx: -40 - rng() * 60, vy: -30 - rng() * 60,
      life: 0.5, maxLife: 0.7, color: COLORS.waveCrest, size: 2 + rng() * 3,
    });
  }
}
