// The menu and end screens: title, caught, escaped and paused. Each draw
// also registers its buttons so main.js can route clicks to them.

import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, COLORS } from './config.js';
import { drawTurkey, drawFarmer, drawPardonGate } from './sprites.js';
import { label } from './render.js';

let buttons = [];

export function buttonAt(x, y) {
  for (let i = buttons.length - 1; i >= 0; i -= 1) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

function drawButton(ctx, id, cx, cy, text, accent = COLORS.red) {
  const w = 264;
  const h = 58;
  const x = cx - w / 2;
  const y = cy - h / 2;
  buttons.push({ id, x, y, w, h });
  ctx.save();
  ctx.shadowColor = 'rgba(43,18,4,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 29);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 29);
  ctx.strokeStyle = '#fff6e3';
  ctx.lineWidth = 3;
  ctx.stroke();
  label(ctx, text, cx, cy + 8, { font: 'bold 25px Georgia, serif' });
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fillStyle = 'rgba(255,246,227,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,74,33,0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

export function drawTitleScreen(ctx, world) {
  buttons = [];
  // warm wash over the farmyard behind
  const wash = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  wash.addColorStop(0, 'rgba(58,24,6,0.30)');
  wash.addColorStop(0.55, 'rgba(58,24,6,0.05)');
  wash.addColorStop(1, 'rgba(58,24,6,0.35)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // the chase, poster-style: farmer reaching, turkey bolting
  ctx.save();
  ctx.translate(268, GROUND_Y + 26);
  ctx.scale(1.25, 1.25);
  ctx.translate(-268, -(GROUND_Y + 26));
  drawFarmer(ctx, 268, GROUND_Y + 26, { runPhase: world.farmer.runPhase, reaching: true });
  ctx.restore();
  ctx.save();
  ctx.translate(452, GROUND_Y + 30);
  ctx.scale(1.55, 1.55);
  ctx.translate(-452, -(GROUND_Y + 30));
  drawTurkey(ctx, 452, GROUND_Y + 30, { runPhase: world.turkey.runPhase, ducking: false, airTime: 0 });
  ctx.restore();

  label(ctx, 'GOBBLE DASH', 812, 168, { font: 'bold 96px Georgia, serif', color: COLORS.gold, stroke: '#7e2f16' });
  label(ctx, '· THE GREAT TURKEY ESCAPE ·', 812, 216, { font: 'bold 24px Georgia, serif', color: '#ffe9bd' });

  panel(ctx, 600, 252, 560, 148);
  label(ctx, 'Thanksgiving morning. The oven is hot, the carving knife', 880, 292, { font: '19px Georgia, serif', color: COLORS.ink });
  label(ctx, 'is sharp, and Farmer Brown is lacing his boots. You are the', 880, 320, { font: '19px Georgia, serif', color: COLORS.ink });
  label(ctx, 'turkey. Cross the farm, brave the kitchen, and reach the', 880, 348, { font: '19px Georgia, serif', color: COLORS.ink });
  label(ctx, 'Pardon Gate at 2,000 m to live another day.', 880, 376, { font: 'bold 19px Georgia, serif', color: COLORS.red });

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(548, 424, 588, 118, 14);
  ctx.fillStyle = 'rgba(43,18,4,0.38)';
  ctx.fill();
  ctx.restore();
  label(ctx, 'Dodge hay bales, fences, mud, falling knives and ovens.', 842, 458, { font: '18px Georgia, serif', color: '#ffe9bd' });
  label(ctx, 'Grab corn to keep the farmer off your tail feathers.', 842, 486, { font: '18px Georgia, serif', color: '#ffe9bd' });
  label(ctx, 'SPACE / ↑ / CLICK jump (×2 in the air) · ↓ duck · P pause · M sound', 842, 524, { font: 'bold 16px Georgia, serif', color: COLORS.cream });

  const pulse = 1 + Math.sin(world.time * 4) * 0.02;
  ctx.save();
  ctx.translate(812, 596);
  ctx.scale(pulse, pulse);
  ctx.translate(-812, -596);
  drawButton(ctx, 'start', 812, 596, 'START THE RUN');
  ctx.restore();

  if (world.best > 0) {
    label(ctx, `BEST SCORE ${world.best.toLocaleString('en-US')}`, 812, 664, { font: 'bold 17px Georgia, serif', color: COLORS.gold });
  }
}

function drawStats(ctx, world, cy, cx = 640) {
  const stats = world.endStats ?? { score: Math.floor(world.score), distance: Math.floor(world.distance) };
  panel(ctx, cx - 225, cy, 450, 74);
  label(ctx, `DISTANCE  ${stats.distance} m`, cx, cy + 32, { font: 'bold 20px Georgia, serif', color: COLORS.ink });
  label(ctx, `SCORE  ${stats.score.toLocaleString('en-US')}      BEST  ${world.best.toLocaleString('en-US')}`, cx, cy + 60, { font: 'bold 20px Georgia, serif', color: COLORS.ink });
}

export function drawCaughtScreen(ctx, world) {
  buttons = [];
  ctx.fillStyle = 'rgba(46,10,4,0.52)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  ctx.save();
  ctx.translate(430, GROUND_Y + 44);
  ctx.scale(1.35, 1.35);
  ctx.translate(-430, -(GROUND_Y + 44));
  drawFarmer(ctx, 430, GROUND_Y + 44, { runPhase: 0, reaching: true });
  ctx.restore();
  // the turkey, nabbed and upside down under the farmer's arm
  ctx.save();
  ctx.translate(512, GROUND_Y - 66);
  ctx.rotate(Math.PI * 0.92);
  ctx.scale(0.9, 0.9);
  drawTurkey(ctx, 0, 0, { runPhase: 0, ducking: false, airTime: 1 });
  ctx.restore();

  label(ctx, 'CAUGHT!', 838, 218, { font: 'bold 92px Georgia, serif', color: '#ff6a4d', stroke: '#5d1408' });
  label(ctx, 'Farmer Brown finally got his Thanksgiving dinner.', 838, 268, { font: '21px Georgia, serif', color: '#ffe9bd' });
  drawStats(ctx, world, 330, 838);
  drawButton(ctx, 'restart', 838, 500, 'RUN AGAIN');
  label(ctx, 'or press ENTER', 838, 552, { font: '16px Georgia, serif', color: 'rgba(255,246,227,0.8)' });
}

export function drawEscapedScreen(ctx, world) {
  buttons = [];
  const wash = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  wash.addColorStop(0, 'rgba(46,26,4,0.18)');
  wash.addColorStop(1, 'rgba(46,26,4,0.30)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  drawPardonGate(ctx, 716, GROUND_Y + 6);
  // the turkey celebrates under the gate
  const hop = Math.abs(Math.sin(world.time * 3.2)) * 26;
  drawTurkey(ctx, 716, GROUND_Y + 6 - hop, { runPhase: world.time * 1.5, ducking: false, airTime: hop > 4 ? 1 : 0 });

  // confetti
  const colors = ['#c93b2a', '#f2a81d', '#7a9a3d', '#e07b1f', '#fff6e3'];
  for (let i = 0; i < 42; i += 1) {
    const cx = ((i * 173 + ((world.time * (26 + (i % 5) * 9)) % 760)) % 1280);
    const cy = ((i * 97 + world.time * (34 + (i % 4) * 11)) % 560) + 20;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(world.time * 2 + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }

  label(ctx, 'PARDONED!', 330, 218, { font: 'bold 84px Georgia, serif', color: COLORS.gold, stroke: '#7e2f16' });
  label(ctx, 'You outran the farmer, dodged the oven', 330, 266, { font: '21px Georgia, serif', color: '#ffe9bd' });
  label(ctx, 'and beat the carving knife. No dinner today!', 330, 294, { font: '21px Georgia, serif', color: '#ffe9bd' });
  drawStats(ctx, world, 330, 330);
  drawButton(ctx, 'restart', 330, 500, 'RUN AGAIN');
  label(ctx, 'or press ENTER', 330, 552, { font: '16px Georgia, serif', color: 'rgba(255,246,227,0.85)' });
}

export function drawPausedScreen(ctx) {
  buttons = [];
  ctx.fillStyle = 'rgba(43,18,4,0.5)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  label(ctx, 'PAUSED', 640, 348, { font: 'bold 64px Georgia, serif', stroke: 'rgba(58,33,19,0.7)' });
  label(ctx, 'Press P to keep running', 640, 396, { font: '20px Georgia, serif', color: '#ffe9bd' });
}

export function drawScreen(ctx, world, paused) {
  if (world.state === 'title') drawTitleScreen(ctx, world);
  else if (world.state === 'caught') drawCaughtScreen(ctx, world);
  else if (world.state === 'escaped') drawEscapedScreen(ctx, world);
  if (paused && world.state === 'play') drawPausedScreen(ctx);
}
