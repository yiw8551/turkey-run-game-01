// Screenshot staging: opening the game with ?shot=<name>&seed=<n> builds
// one frozen, photogenic scene out of the game's own state, so the maker
// can capture the title, a run, the kitchen and an ending in a browser.
// With no ?shot= parameter this returns null and the game starts normally.

import { createWorld } from './world.js';

function entity(kind, x, extra = {}) {
  return { kind, x, lift: 0, vy: 0, angle: 0, hit: false, taken: false, bob: 1.5, ...extra };
}

function baseWorld(seed) {
  const world = createWorld(seed);
  world.state = 'play';
  world.time = 2.4;
  world.turkey.runPhase = 2.3;
  world.farmer.runPhase = 1.2;
  return world;
}

const SCENES = {
  run(world) {
    world.distance = 335;
    world.score = 412;
    world.lives = 3;
    world.farmer.pressure = 0.52;
    world.turkey.lift = 88;
    world.entities = [
      entity('mud', 205),
      entity('corn', 668, { lift: 52 }),
      entity('corn', 716, { lift: 52 }),
      entity('corn', 764, { lift: 52 }),
      entity('knife', 566, { lift: 330, angle: 0.32 }),
      entity('hayBale', 918),
      entity('fence', 1178),
    ];
  },
  kitchen(world) {
    world.distance = 1648;
    world.stageIndex = 2;
    world.score = 2875;
    world.lives = 2;
    world.farmer.pressure = 0.38;
    world.turkey.lift = 128;
    world.entities = [
      entity('corn', 690, { lift: 118 }),
      entity('corn', 738, { lift: 118 }),
      entity('knife', 486, { lift: 305, angle: 0.36 }),
      entity('oven', 952),
      entity('knife', 1096, { lift: 0, hit: true, angle: 0.5 }),
      entity('pumpkin', 1186, { lift: 54 }),
    ];
  },
  caught(world) {
    world.state = 'caught';
    world.distance = 1217;
    world.stageIndex = 1;
    world.lives = 0;
    world.score = 1930;
    world.best = 2410;
    world.endStats = { score: 1930, distance: 1217 };
    world.entities = [entity('fence', 1120), entity('hayBale', 180)];
  },
  escaped(world) {
    world.state = 'escaped';
    world.distance = 2000;
    world.stageIndex = 2;
    world.lives = 2;
    world.score = 3150;
    world.best = 3150;
    world.endStats = { score: 3150, distance: 2000 };
    world.entities = [];
  },
};

export function stagedWorld() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;
  if (shot === 'title') {
    const world = createWorld(seed);
    world.best = 2410;
    return world;
  }
  const scene = SCENES[shot];
  if (!scene) return null;
  const world = baseWorld(seed);
  scene(world);
  return world;
}
