// TIDE RUNNER — boot and game loop. Wires input, world, render and sound
// together; the rules live in world.js, the drawing in render.js.

import { VIEW } from './config.js';
import { Input } from './input.js';
import { SoundFX } from './audio.js';
import { createWorld, startGame, update } from './world.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const world = createWorld(Number.isFinite(seedParam) ? seedParam : undefined);
const input = new Input();
const sfx = new SoundFX();
input.attach(canvas);

function playEvents() {
  for (const event of world.events) {
    if (event === 'collect') sfx.collect();
    else if (event === 'near') sfx.nearMiss();
    else if (event === 'hit') sfx.hit();
    else if (event === 'wave') sfx.waveUp();
    else if (event === 'over') sfx.gameOver();
  }
  world.events = [];
}

function readInput() {
  return {
    up: input.down('ArrowUp') || input.down('KeyW'),
    down: input.down('ArrowDown') || input.down('KeyS'),
    left: input.down('ArrowLeft') || input.down('KeyA'),
    right: input.down('ArrowRight') || input.down('KeyD'),
    mouseY: input.mouseY,
  };
}

function handleMenus() {
  const startKey = input.wasPressed('Space') || input.wasPressed('Enter');
  if (world.state === 'title' && (startKey || input.clicked)) {
    sfx.unlock();
    sfx.start();
    startGame(world);
    return true;
  }
  if (world.state === 'over' && (startKey || input.clicked)) {
    sfx.unlock();
    sfx.start();
    startGame(world);
    return true;
  }
  if (startKey || input.clicked) sfx.unlock();
  return false;
}

// Screenshot mode: stage the scene, draw one frame, and stop — the shot the
// maker takes is exactly the frame the game rendered.
const shot = params.get('shot');
if (shot) {
  applyShot(world, shot);
  render(ctx, world);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    handleMenus();
    if (world.state === 'playing') {
      update(world, readInput(), dt);
      playEvents();
    } else {
      update(world, readInput(), dt);
    }
    render(ctx, world);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
