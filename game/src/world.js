// The simulation: the turkey's physics, the farmer's pressure, obstacle
// spawning, collisions, stages and scoring. Pure state and numbers —
// render.js draws whatever this module decides, and shots.js stages
// scenes by writing into the same plain object.

import {
  GROUND_Y, GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, DUCK_DROP_VELOCITY,
  START_SPEED, SPEED_PER_100M, MAX_SPEED, PIXELS_PER_METER, ESCAPE_DISTANCE,
  START_LIVES, INVINCIBLE_SECONDS, FARMER_START, FARMER_DECAY_PER_SECOND,
  FARMER_STUMBLE_COST, FARMER_OVEN_COST, FARMER_MUD_COST, FARMER_CORN_GAIN,
  FARMER_PUMPKIN_GAIN, SCORE_PER_METER, CORN_SCORE, PUMPKIN_SCORE, STAGES,
  VIEW_WIDTH,
} from './config.js';
import { makeRandom } from './random.js';
import { sfx } from './audio.js';

export const TURKEY_X = 300;
export const ESCAPE_BONUS = 500;

export function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}

export function createWorld(seed = 1) {
  return {
    state: 'title', // title | play | caught | escaped
    time: 0,
    seed,
    rng: makeRandom(seed),
    distance: 0,
    score: 0,
    best: 0,
    lives: START_LIVES,
    speed: START_SPEED,
    stageIndex: 0,
    stageBanner: 0, // seconds left showing the stage name
    turkey: {
      lift: 0, // px above the ground
      vy: 0,
      jumps: 0,
      ducking: false,
      runPhase: 0,
      invincible: 0,
    },
    farmer: {
      pressure: FARMER_START, // 1 = far behind, 0 = caught up
      runPhase: 0,
      lunge: 0, // seconds of grabby-arms animation left
    },
    entities: [],
    particles: [],
    floaters: [],
    shake: 0,
    slowTimer: 0,
    spawnIn: 1.1, // seconds to the next ground obstacle or treat
    knifeIn: 2.2,
    ovenIn: 5,
    dustIn: 0,
    endStats: null, // filled when the run ends
  };
}

export function startRun(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
  world.state = 'play';
}

function spawnEntity(world, kind, x, extra = {}) {
  world.entities.push({ kind, x, lift: 0, vy: 0, angle: 0, hit: false, taken: false, bob: world.rng.range(0, 6), ...extra });
}

function spawnGroundThing(world) {
  const rng = world.rng;
  const x = VIEW_WIDTH + 90;
  const stage = STAGES[world.stageIndex];
  const roll = rng();
  if (roll < 0.2) {
    // a little arc of corn, sometimes up high where only a jump reaches it
    const lift = rng.chance(0.45) ? 118 : 52;
    for (let i = 0; i < 3; i += 1) spawnEntity(world, 'corn', x + i * 48, { lift });
  } else if (roll < 0.26 && world.stageIndex >= 1) {
    spawnEntity(world, 'pumpkin', x, { lift: 54 });
  } else if (roll < 0.52) {
    spawnEntity(world, 'hayBale', x);
  } else if (roll < 0.76) {
    spawnEntity(world, 'fence', x);
  } else {
    spawnEntity(world, 'mud', x + 20);
  }
  void stage;
}

function spawnKnife(world) {
  const x = TURKEY_X + world.rng.range(140, 560);
  spawnEntity(world, 'knife', x, { lift: 780, vy: world.rng.range(-40, 10) });
  sfx.knife();
}

function spawnOven(world) {
  spawnEntity(world, 'oven', VIEW_WIDTH + 110);
}

function burstFeathers(world, x, y) {
  for (let i = 0; i < 12; i += 1) {
    world.particles.push({
      kind: 'feather',
      x, y,
      vx: world.rng.range(-160, 190),
      vy: world.rng.range(-260, -40),
      life: world.rng.range(0.5, 0.95),
      age: 0,
      spin: world.rng.range(-6, 6),
      angle: world.rng.range(0, 6),
    });
  }
}

function dustPuff(world, x, y) {
  world.particles.push({
    kind: 'dust', x, y,
    vx: world.rng.range(-60, -20),
    vy: world.rng.range(-46, -12),
    life: world.rng.range(0.3, 0.55),
    age: 0, spin: 0, angle: 0,
  });
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, age: 0, life: 0.9 });
}

function turkeyBox(world) {
  const t = world.turkey;
  const h = t.ducking && t.lift === 0 ? 54 : 86;
  return { x: TURKEY_X - 34, y: GROUND_Y - t.lift - h, w: 78, h };
}

const BOXES = {
  hayBale: (e) => ({ x: e.x - 30, y: GROUND_Y - 52, w: 60, h: 52 }),
  fence: (e) => ({ x: e.x - 42, y: GROUND_Y - 80, w: 84, h: 80 }),
  oven: (e) => ({ x: e.x - 50, y: GROUND_Y - 114, w: 100, h: 114 }),
  mud: (e) => ({ x: e.x - 54, y: GROUND_Y - 12, w: 108, h: 12 }),
  knife: (e) => ({ x: e.x - 9, y: GROUND_Y - e.lift - 22, w: 18, h: 44 }),
  corn: (e) => ({ x: e.x - 16, y: GROUND_Y - e.lift - 16, w: 32, h: 32 }),
  pumpkin: (e) => ({ x: e.x - 24, y: GROUND_Y - e.lift - 20, w: 48, h: 40 }),
};

function overlaps(a, b, shrink = 6) {
  return a.x + shrink < b.x + b.w - shrink
    && a.x + a.w - shrink > b.x + shrink
    && a.y + shrink < b.y + b.h - shrink
    && a.y + a.h - shrink > b.y + shrink;
}

function stumble(world, cost, sound = true) {
  const t = world.turkey;
  if (t.invincible > 0 || world.state !== 'play') return;
  world.lives -= 1;
  world.farmer.pressure -= cost;
  world.farmer.lunge = 0.7;
  t.invincible = INVINCIBLE_SECONDS;
  world.shake = 0.4;
  burstFeathers(world, TURKEY_X + 6, GROUND_Y - t.lift - 46);
  if (sound) sfx.stumble();
  if (world.lives <= 0) endRun(world, 'caught');
}

function endRun(world, outcome) {
  world.state = outcome;
  world.endStats = {
    score: Math.floor(world.score) + (outcome === 'escaped' ? ESCAPE_BONUS : 0),
    distance: Math.floor(world.distance),
  };
  if (outcome === 'escaped') world.score = world.endStats.score;
  world.best = Math.max(world.best, world.endStats.score);
  if (outcome === 'caught') sfx.caught();
  else sfx.escaped();
}

export function updateWorld(world, dt, input) {
  world.time += dt;
  const t = world.turkey;

  // particles and floaters always drift, even on the end screens
  for (const p of world.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.kind === 'feather' ? 620 : -30) * dt;
    p.angle += p.spin * dt;
  }
  world.particles = world.particles.filter((p) => p.age < p.life);
  for (const f of world.floaters) f.age += dt;
  world.floaters = world.floaters.filter((f) => f.age < f.life);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);

  if (world.state !== 'play') {
    t.runPhase += dt * 0.6; // idle bob on menus
    world.farmer.runPhase += dt * 0.6;
    return;
  }

  // --- the turkey ---
  t.ducking = input.ducking;
  if (input.takeJump()) {
    if (t.lift <= 0) {
      t.vy = JUMP_VELOCITY;
      t.jumps = 1;
      sfx.jump();
    } else if (t.jumps < 2) {
      t.vy = DOUBLE_JUMP_VELOCITY;
      t.jumps = 2;
      burstFeathers(world, TURKEY_X, GROUND_Y - t.lift - 20);
      sfx.doubleJump();
    }
  }
  if (t.lift > 0) {
    t.vy -= GRAVITY * dt;
    if (t.ducking) t.vy -= DUCK_DROP_VELOCITY * dt;
    t.lift += t.vy * dt;
    if (t.lift <= 0) {
      t.lift = 0;
      t.vy = 0;
      t.jumps = 0;
      dustPuff(world, TURKEY_X - 20, GROUND_Y - 2);
    }
  }
  t.runPhase += dt * (world.speed / 46);
  if (t.invincible > 0) t.invincible -= dt;

  // --- pace, distance, stage ---
  const targetSpeed = Math.min(MAX_SPEED, START_SPEED + (world.distance / 100) * SPEED_PER_100M);
  world.speed += (targetSpeed - world.speed) * Math.min(1, dt * 0.7);
  const effectiveSpeed = world.slowTimer > 0 ? world.speed * 0.55 : world.speed;
  if (world.slowTimer > 0) world.slowTimer -= dt;
  const metres = (effectiveSpeed * dt) / PIXELS_PER_METER;
  world.distance += metres;
  world.score += metres * SCORE_PER_METER;
  const newStage = stageIndexFor(world.distance);
  if (newStage !== world.stageIndex) {
    world.stageIndex = newStage;
    world.stageBanner = 2.4;
    sfx.stage();
  }
  if (world.stageBanner > 0) world.stageBanner -= dt;
  if (world.distance >= ESCAPE_DISTANCE) {
    endRun(world, 'escaped');
    return;
  }

  // --- the farmer ---
  const f = world.farmer;
  f.pressure -= FARMER_DECAY_PER_SECOND * dt * (1 + world.stageIndex * 0.35);
  f.runPhase += dt * (world.speed / 44);
  if (f.lunge > 0) f.lunge -= dt;
  if (f.pressure <= 0) {
    f.pressure = 0;
    endRun(world, 'caught');
    return;
  }

  // --- spawning ---
  world.spawnIn -= dt;
  if (world.spawnIn <= 0) {
    spawnGroundThing(world);
    world.spawnIn = world.rng.range(0.62, 1.15) * (START_SPEED / world.speed) + 0.25;
  }
  const stage = STAGES[world.stageIndex];
  world.knifeIn -= dt;
  if (world.knifeIn <= 0) {
    spawnKnife(world);
    world.knifeIn = stage.knifeEvery * world.rng.range(0.7, 1.3);
  }
  if (stage.ovenEvery > 0) {
    world.ovenIn -= dt;
    if (world.ovenIn <= 0) {
      spawnOven(world);
      world.ovenIn = stage.ovenEvery * world.rng.range(0.75, 1.3);
    }
  }
  world.dustIn -= dt;
  if (world.dustIn <= 0 && t.lift === 0) {
    dustPuff(world, TURKEY_X - 34, GROUND_Y - 2);
    world.dustIn = 0.09;
  }

  // --- entities ---
  const tBox = turkeyBox(world);
  for (const e of world.entities) {
    e.x -= effectiveSpeed * dt;
    if (e.kind === 'knife') {
      e.vy += 1500 * dt;
      e.lift -= e.vy * dt;
      e.angle = Math.min(0.5, e.angle + dt * 1.4);
      if (e.lift <= 0) {
        e.lift = 0;
        e.hit = true; // stuck in the dirt, harmless now
      }
    }
    if (e.taken || e.x < -160) continue;
    const box = BOXES[e.kind](e);
    if (e.kind === 'corn' || e.kind === 'pumpkin') {
      if (overlaps(tBox, box, -4)) {
        e.taken = true;
        const isCorn = e.kind === 'corn';
        world.score += isCorn ? CORN_SCORE : PUMPKIN_SCORE;
        world.farmer.pressure = Math.min(1, world.farmer.pressure + (isCorn ? FARMER_CORN_GAIN : FARMER_PUMPKIN_GAIN));
        addFloater(world, e.x, GROUND_Y - e.lift - 34, isCorn ? `+${CORN_SCORE}` : `+${PUMPKIN_SCORE}`, isCorn ? '#f7c948' : '#ff9e4c');
        if (isCorn) sfx.corn(); else sfx.pumpkin();
      }
    } else if (e.kind === 'mud') {
      if (!e.hit && t.lift < 8 && overlaps(tBox, box, 2)) {
        e.hit = true;
        world.slowTimer = 0.8;
        world.farmer.pressure -= FARMER_MUD_COST;
        world.farmer.lunge = 0.5;
        sfx.splash();
      }
    } else if (!e.hit && overlaps(tBox, box, e.kind === 'knife' ? 9 : 7)) {
      e.hit = true;
      stumble(world, e.kind === 'oven' ? FARMER_OVEN_COST : FARMER_STUMBLE_COST);
    }
  }
  world.entities = world.entities.filter((e) => !e.taken && e.x > -180);
}
