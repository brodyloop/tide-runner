// TIDE RUNNER — tuning and look. One place for every number the game plays by,
// so balance changes never touch the logic in world.js or the drawing in render.js.

export const VIEW = { width: 960, height: 600 };

export const SURFER = {
  x: 210, // home position on the wave face
  minX: 140,
  maxX: 330,
  minY: 150, // top of the rideable water
  maxY: 548, // bottom of the rideable water
  radius: 20,
  accel: 1500, // px/s^2 from keys
  damping: 0.86, // velocity kept per frame at 60fps
  mouseSpeed: 14, // lerp toward the mouse target each frame
};

export const SEA = {
  horizonY: 150, // where sky meets the wave
  deepY: 470, // where the deep water starts
};

export const WAVES = {
  secondsPerWave: 18, // a new wave every 18 seconds survived
  baseScroll: 240, // px/s at wave 1
  scrollPerWave: 35,
  maxScroll: 520,
  baseSpawnGap: 0.95, // seconds between spawns at wave 1
  spawnGapPerWave: 0.07,
  minSpawnGap: 0.38,
  waveBonus: 50, // points on reaching a new wave
};

export const SCORE = {
  pearl: 10,
  nearMiss: 25,
  tricklePerSecond: 3,
};

export const LIVES = { start: 3, invulnerableSeconds: 2.0 };

export const COLORS = {
  skyTop: '#2b1055',
  skyMid: '#7597de',
  skyLow: '#ff9a5c',
  sun: '#ffd166',
  deepWater: '#073b5a',
  waveFace: '#0e7c86',
  waveCrest: '#e8fff9',
  foam: '#ffffff',
  sand: '#f4d58d',
  surferSuit: '#ff5d8f',
  surferSkin: '#f2c29b',
  board: '#ffb703',
  rock: '#3d4451',
  rockTop: '#6b7280',
  buoyRed: '#ef476f',
  buoyWhite: '#ffffff',
  pearl: '#fff3b0',
  pearlGlow: '#ffd60a',
  hudText: '#ffffff',
  hudShadow: 'rgba(6, 20, 40, 0.85)',
  banner: '#ffd166',
};

export const SHOTS = {
  // Deterministic staged scenes for the screenshots (?shot=...&seed=...).
  // Each one is rendered by the game's own world + render code.
  play: { wave: 2, score: 1240, survived: 21 },
  wave: { wave: 5, score: 4860, survived: 78 },
  end: { wave: 5, score: 4860, survived: 78 },
};
