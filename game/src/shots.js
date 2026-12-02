// Screenshot scenes (?shot=start|play|wave|end, ?seed=N). Each scene is staged
// with world.stageShot — the game's own state and renderer — so every screenshot
// is a real render of the game's own code, never a mock-up.

import { stageShot } from './world.js';

export const SHOT_NAMES = ['start', 'play', 'wave', 'end'];

export function applyShot(world, name) {
  stageShot(world, SHOT_NAMES.includes(name) ? name : 'play');
}
