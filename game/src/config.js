// Gobble Dash — shared tuning constants for the whole game.
// Every other module reads its numbers from here so the game can be
// rebalanced in one place.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 596; // the dirt line the turkey runs on

export const GRAVITY = 2500; // px per second squared
export const JUMP_VELOCITY = 940; // px per second, first hop
export const DOUBLE_JUMP_VELOCITY = 820; // px per second, mid-air second hop
export const DUCK_DROP_VELOCITY = 1500; // extra downward push while ducking in the air

export const START_SPEED = 430; // world scroll speed, px per second
export const SPEED_PER_100M = 26; // how much faster the world gets
export const MAX_SPEED = 800;
export const PIXELS_PER_METER = 11; // scroll distance that counts as one metre

export const ESCAPE_DISTANCE = 2000; // metres to the Pardon Gate
export const START_LIVES = 3;
export const INVINCIBLE_SECONDS = 1.25; // grace period after a stumble

// Farmer pressure: 1 means he is far behind, 0 means his hand is on the turkey.
export const FARMER_START = 0.82;
export const FARMER_DECAY_PER_SECOND = 0.0038; // he slowly gains as the run goes on
export const FARMER_STUMBLE_COST = 0.16; // a stumble lets him lunge closer
export const FARMER_OVEN_COST = 0.24; // an oven hurts more
export const FARMER_MUD_COST = 0.1; // mud only slows the turkey, he gains a little
export const FARMER_CORN_GAIN = 0.045; // corn buys a moment of distance
export const FARMER_PUMPKIN_GAIN = 0.08;

export const SCORE_PER_METER = 1;
export const CORN_SCORE = 50;
export const PUMPKIN_SCORE = 125;

// The three stages of the escape, by distance in metres.
export const STAGES = [
  { name: 'Sunny Farmyard', until: 600, knifeEvery: 3.4, ovenEvery: 0 },
  { name: 'Harvest Lane', until: 1400, knifeEvery: 2.6, ovenEvery: 7.5 },
  { name: 'The Kitchen Door', until: ESCAPE_DISTANCE, knifeEvery: 1.9, ovenEvery: 4.6 },
];

export const COLORS = {
  skyTop: '#ffd98a',
  skyBottom: '#ff9e5e',
  sun: '#fff3b0',
  hillFar: '#d97b3f',
  hillNear: '#b85c2a',
  ground: '#8a4b21',
  groundDark: '#6f3a18',
  cream: '#fff6e3',
  ink: '#3a2113',
  red: '#c93b2a',
  gold: '#f2a81d',
  leaf: '#7a9a3d',
};
