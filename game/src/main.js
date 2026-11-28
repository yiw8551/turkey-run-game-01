// Gobble Dash — The Great Turkey Escape.
// Bootstrap and game loop: owns the canvas, the clock and the state
// changes between title, play, caught and escaped. The simulation lives
// in world.js, the drawing in render.js and screens.js.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { createWorld, startRun, updateWorld } from './world.js';
import { drawScene } from './render.js';
import { drawScreen, buttonAt } from './screens.js';
import { createInput } from './input.js';
import { stagedWorld } from './shots.js';
import { unlockAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '20261127', 10) || 20261127;
const world = stagedWorld() ?? createWorld(seed);
let paused = false;

function beginRun() {
  unlockAudio();
  paused = false;
  startRun(world);
}

const input = createInput(canvas, {
  onAnyGesture() {
    unlockAudio();
  },
  onConfirm() {
    if (world.state !== 'play') beginRun();
  },
  onPause() {
    if (world.state === 'play') paused = !paused;
  },
  onMute() {
    toggleMute();
  },
  onTap(x, y) {
    if (world.state === 'play' && !paused) return false; // a tap is a jump
    const id = buttonAt(x, y);
    if (id === 'start' || id === 'restart') {
      beginRun();
      return true;
    }
    return world.state !== 'play';
  },
});

// A staged screenshot scene (?shot=…) holds the simulation still and only
// lets the animation clocks run, so the scene the maker composed is the
// scene the browser renders, frame after frame.
const staged = params.has('shot');

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!paused) {
    if (staged) {
      world.time += dt;
      world.turkey.runPhase += dt * 7;
      world.farmer.runPhase += dt * 7;
    } else {
      updateWorld(world, dt, input);
    }
  }
  drawScene(ctx, world);
  drawScreen(ctx, world, paused);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for play-testing tools: read the state, nothing more.
window.gobbleDash = {
  get state() { return world.state; },
  get distance() { return Math.floor(world.distance); },
  get lives() { return world.lives; },
  world,
};
