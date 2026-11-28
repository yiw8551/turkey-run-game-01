// Draws the world: sky, parallax scenery that changes with the stage,
// the ground, every entity, the farmer, the turkey, particles and the HUD.

import { VIEW_WIDTH, VIEW_HEIGHT, GROUND_Y, COLORS, ESCAPE_DISTANCE } from './config.js';
import { TURKEY_X } from './world.js';
import {
  drawTurkey, drawFarmer, drawHayBale, drawFence, drawMud, drawKnife,
  drawOven, drawCorn, drawPumpkin, drawHeart, drawPardonGate,
} from './sprites.js';

export function label(ctx, text, x, y, { font = '20px Georgia, serif', color = COLORS.cream, align = 'center', stroke = null } = {}) {
  ctx.font = font;
  ctx.textAlign = align;
  if (stroke) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function farmerScreenX(world) {
  return TURKEY_X - 118 - world.farmer.pressure * 205;
}

function drawSky(ctx, world, scroll) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (world.stageIndex === 2) {
    grad.addColorStop(0, '#7a3b2e');
    grad.addColorStop(1, '#c96a3a');
  } else {
    grad.addColorStop(0, COLORS.skyTop);
    grad.addColorStop(1, COLORS.skyBottom);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);

  if (world.stageIndex < 2) {
    // sun with a soft halo
    const sunX = 1085;
    const sunY = 104;
    const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 120);
    halo.addColorStop(0, 'rgba(255,243,176,0.85)');
    halo.addColorStop(1, 'rgba(255,243,176,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 130, sunY - 130, 260, 260);
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.sun;
    ctx.fill();

    // clouds drift slowly against the run
    ctx.fillStyle = 'rgba(255,250,238,0.9)';
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 340 + 120 - scroll * 0.06) % (VIEW_WIDTH + 260) + VIEW_WIDTH + 260) % (VIEW_WIDTH + 260) - 130;
      const cy = 62 + (i % 3) * 44;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 17, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 4, 38, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 36, cy + 5, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBackdrop(ctx, world, scroll) {
  if (world.stageIndex === 2) {
    // the kitchen: warm wall, a shelf of jars, hanging pans
    ctx.fillStyle = '#8a4433';
    ctx.fillRect(0, 210, VIEW_WIDTH, GROUND_Y - 210);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = -((scroll * 0.25) % 128); x < VIEW_WIDTH; x += 128) ctx.fillRect(x, 210, 3, GROUND_Y - 210);
    ctx.fillStyle = '#6f3a18';
    ctx.fillRect(0, 300, VIEW_WIDTH, 12);
    for (let i = 0; i < 7; i += 1) {
      const jx = ((i * 210 + 60 - scroll * 0.25) % (VIEW_WIDTH + 120) + VIEW_WIDTH + 120) % (VIEW_WIDTH + 120) - 60;
      ctx.fillStyle = '#d9a05a';
      ctx.fillRect(jx, 268, 26, 32);
      ctx.fillStyle = '#b03a2a';
      ctx.fillRect(jx, 260, 26, 9);
    }
    ctx.fillStyle = '#3c3f45';
    for (let i = 0; i < 4; i += 1) {
      const px = ((i * 330 + 170 - scroll * 0.4) % (VIEW_WIDTH + 160) + VIEW_WIDTH + 160) % (VIEW_WIDTH + 160) - 80;
      ctx.fillRect(px + 16, 330, 4, 26);
      ctx.beginPath();
      ctx.arc(px + 18, 372, 19, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // rolling hills
  ctx.fillStyle = COLORS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    const y = GROUND_Y - 120 - Math.sin((x + scroll * 0.12) * 0.004) * 42;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // a barn and silo drift past on the far layer
  const barnX = ((640 - scroll * 0.2) % 1500 + 1500) % 1500 - 200;
  ctx.fillStyle = '#9c3226';
  ctx.fillRect(barnX, GROUND_Y - 190, 150, 110);
  ctx.beginPath();
  ctx.moveTo(barnX - 12, GROUND_Y - 190);
  ctx.lineTo(barnX + 75, GROUND_Y - 244);
  ctx.lineTo(barnX + 162, GROUND_Y - 190);
  ctx.closePath();
  ctx.fillStyle = '#6f3a18';
  ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(barnX + 58, GROUND_Y - 150, 34, 70);
  ctx.strokeStyle = '#fff6e3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(barnX + 58, GROUND_Y - 150);
  ctx.lineTo(barnX + 92, GROUND_Y - 80);
  ctx.moveTo(barnX + 92, GROUND_Y - 150);
  ctx.lineTo(barnX + 58, GROUND_Y - 80);
  ctx.stroke();
  ctx.fillStyle = '#c8ccd4';
  ctx.fillRect(barnX + 178, GROUND_Y - 236, 40, 156);
  ctx.beginPath();
  ctx.ellipse(barnX + 198, GROUND_Y - 236, 20, 12, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // near hill band
  ctx.fillStyle = COLORS.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    const y = GROUND_Y - 46 - Math.sin((x + scroll * 0.45) * 0.006 + 2) * 20;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (world.stageIndex === 1) {
    // harvest windmill
    const wx = ((980 - scroll * 0.3) % 1700 + 1700) % 1700 - 200;
    ctx.strokeStyle = '#5d3416';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(wx, GROUND_Y - 60);
    ctx.lineTo(wx + 26, GROUND_Y - 210);
    ctx.moveTo(wx + 52, GROUND_Y - 60);
    ctx.lineTo(wx + 26, GROUND_Y - 210);
    ctx.stroke();
    ctx.save();
    ctx.translate(wx + 26, GROUND_Y - 216);
    ctx.rotate(world.time * 0.7);
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 6;
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -52);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawGround(ctx, world, scroll) {
  if (world.stageIndex === 2) {
    ctx.fillStyle = '#a9743f';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
    ctx.fillStyle = '#96652f';
    const tile = 92;
    const off = -(scroll % tile);
    for (let x = off; x < VIEW_WIDTH; x += tile) ctx.fillRect(x, GROUND_Y, 3, VIEW_HEIGHT - GROUND_Y);
    ctx.fillRect(0, GROUND_Y + 58, VIEW_WIDTH, 3);
    ctx.fillStyle = '#c98d54';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 6);
    return;
  }
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = '#a8642f';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 7);
  // dirt patches and pebbles scroll past
  ctx.fillStyle = COLORS.groundDark;
  for (let i = 0; i < 9; i += 1) {
    const px = ((i * 173 + 40 - scroll) % (VIEW_WIDTH + 120) + VIEW_WIDTH + 120) % (VIEW_WIDTH + 120) - 60;
    const py = GROUND_Y + 26 + (i % 4) * 22;
    ctx.beginPath();
    ctx.ellipse(px, py, 30 - (i % 3) * 6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // grass tufts on the edge
  ctx.strokeStyle = COLORS.leaf;
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i += 1) {
    const gx = ((i * 211 + 90 - scroll * 1.0) % (VIEW_WIDTH + 80) + VIEW_WIDTH + 80) % (VIEW_WIDTH + 80) - 40;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 2);
    ctx.lineTo(gx - 5, GROUND_Y - 12);
    ctx.moveTo(gx + 5, GROUND_Y + 2);
    ctx.lineTo(gx + 8, GROUND_Y - 14);
    ctx.stroke();
  }
}

function drawEntities(ctx, world) {
  const drawers = {
    hayBale: (e) => drawHayBale(ctx, e.x, GROUND_Y),
    fence: (e) => drawFence(ctx, e.x, GROUND_Y),
    mud: (e) => drawMud(ctx, e.x, GROUND_Y),
    oven: (e) => drawOven(ctx, e.x, GROUND_Y),
    corn: (e) => drawCorn(ctx, e.x, GROUND_Y - e.lift, world.time * 3 + e.bob),
    pumpkin: (e) => drawPumpkin(ctx, e.x, GROUND_Y - e.lift, world.time * 3 + e.bob),
    knife: (e) => {
      if (e.hit && e.lift <= 0) ctx.globalAlpha = 0.65;
      drawKnife(ctx, e.x, GROUND_Y - e.lift - 10, e.angle);
      ctx.globalAlpha = 1;
    },
  };
  // mud lies flat, so it goes first; then everything else in spawn order
  for (const e of world.entities) if (e.kind === 'mud') drawers.mud(e);
  for (const e of world.entities) if (e.kind !== 'mud') drawers[e.kind](e);
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const fade = 1 - p.age / p.life;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = fade;
    if (p.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f3e2c7';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(2, 0, 5, 2.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#c96a26';
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 6 * fade + 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(214,178,138,0.8)';
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  // hearts
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 40 + i * 38, 42, 27, i < world.lives);
  }
  // stage and distance, top centre
  label(ctx, STAGES_name(world), 640, 38, { font: 'bold 17px Georgia, serif', color: '#ffe9bd' });
  label(ctx, `${Math.floor(world.distance)} m`, 640, 74, { font: 'bold 34px Georgia, serif', stroke: 'rgba(58,33,19,0.55)' });
  // escape progress ticks
  const progress = Math.min(1, world.distance / ESCAPE_DISTANCE);
  ctx.fillStyle = 'rgba(58,33,19,0.4)';
  ctx.beginPath();
  ctx.roundRect(490, 88, 300, 7, 4);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.roundRect(490, 88, 300 * progress, 7, 4);
  ctx.fill();
  // score, top right
  label(ctx, `SCORE ${Math.floor(world.score).toLocaleString('en-US')}`, 1240, 42, { font: 'bold 25px Georgia, serif', align: 'right', stroke: 'rgba(58,33,19,0.5)' });
  label(ctx, `BEST ${Math.max(world.best, Math.floor(world.score)).toLocaleString('en-US')}`, 1240, 70, { font: '16px Georgia, serif', align: 'right', color: '#ffe9bd' });

  // farmer pressure, bottom left
  const danger = world.farmer.pressure < 0.3;
  label(ctx, 'FARMER', 26, 688, { font: 'bold 15px Georgia, serif', align: 'left', color: danger ? '#ff7a5e' : '#ffe9bd' });
  ctx.fillStyle = 'rgba(58,33,19,0.5)';
  ctx.beginPath();
  ctx.roundRect(96, 674, 250, 15, 8);
  ctx.fill();
  const fillColor = danger ? '#e03a24' : world.farmer.pressure < 0.55 ? '#f2a81d' : '#7a9a3d';
  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.roundRect(96, 674, 250 * world.farmer.pressure, 15, 8);
  ctx.fill();
  label(ctx, 'SPACE jump ×2 · ↓ duck · P pause · M sound', 1254, 692, { font: '14px Georgia, serif', align: 'right', color: 'rgba(255,246,227,0.75)' });
}

function STAGES_name(world) {
  return ['SUNNY FARMYARD', 'HARVEST LANE', 'THE KITCHEN DOOR'][world.stageIndex];
}

function drawStageBanner(ctx, world) {
  if (world.stageBanner <= 0) return;
  const alpha = Math.min(1, world.stageBanner / 0.5);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(58,33,19,0.45)';
  ctx.fillRect(0, 218, VIEW_WIDTH, 92);
  label(ctx, ['', 'STAGE 2 · HARVEST LANE', 'FINAL STAGE · THE KITCHEN DOOR'][world.stageIndex], 640, 278, {
    font: 'bold 40px Georgia, serif', stroke: 'rgba(58,33,19,0.6)',
  });
  ctx.restore();
}

export function drawScene(ctx, world) {
  const scroll = world.distance * 11;
  ctx.save();
  if (world.shake > 0) {
    const s = world.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(ctx, world, scroll);
  drawBackdrop(ctx, world, scroll);
  drawGround(ctx, world, scroll);

  // the Pardon Gate appears over the last stretch
  const gateX = TURKEY_X + (ESCAPE_DISTANCE - world.distance) * 11;
  if (gateX < VIEW_WIDTH + 260 && world.state === 'play') drawPardonGate(ctx, gateX, GROUND_Y);

  drawEntities(ctx, world);

  // the farmer and the turkey belong to the run itself; the title and
  // end screens compose their own poster versions of the pair
  const fx = farmerScreenX(world);
  if (world.state === 'play') {
    drawFarmer(ctx, fx, GROUND_Y, {
      runPhase: world.farmer.runPhase,
      reaching: world.farmer.pressure < 0.35 || world.farmer.lunge > 0,
    });
  }

  // the turkey (blinking while invincible)
  const t = world.turkey;
  if (world.state === 'play') {
    const blink = t.invincible > 0 && Math.floor(world.time * 14) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.4;
    drawTurkey(ctx, TURKEY_X, GROUND_Y - t.lift, {
      runPhase: t.runPhase,
      ducking: t.ducking && t.lift === 0,
      airTime: t.lift > 0 ? 1 : 0,
    });
    ctx.restore();
  }

  drawParticles(ctx, world);

  // pickup floaters
  for (const f of world.floaters) {
    ctx.save();
    ctx.globalAlpha = 1 - f.age / f.life;
    label(ctx, f.text, f.x, f.y - f.age * 44, { font: 'bold 21px Georgia, serif', color: f.color, stroke: 'rgba(58,33,19,0.6)' });
    ctx.restore();
  }
  ctx.restore();

  if (world.state === 'play') {
    drawHud(ctx, world);
    drawStageBanner(ctx, world);
  }

  // warm vignette
  const vignette = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(43,18,4,0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}
