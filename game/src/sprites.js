// Every character and obstacle in Gobble Dash is drawn here with canvas
// paths — no image files. Each function draws around a ground point
// (x = centre, groundY = where the feet or base sit).

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundedRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

// The turkey: round body, fanned tail, red wattle, forever mid-gobble.
// pose: { runPhase, ducking, airTime } — airTime > 0 tucks the legs.
export function drawTurkey(ctx, x, groundY, pose) {
  const duck = pose.ducking ? 0.72 : 1;
  const bodyY = groundY - 44 * duck;
  const stride = Math.sin(pose.runPhase * 10);
  ctx.save();
  ctx.translate(x, 0);

  // legs
  ctx.strokeStyle = '#e07b1f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  if (pose.airTime > 0) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 12, bodyY + 26 * duck);
      ctx.lineTo(side * 20, groundY - 8);
      ctx.lineTo(side * 28, groundY - 8);
      ctx.stroke();
    }
  } else {
    for (const side of [-1, 1]) {
      const lift = Math.max(0, stride * side) * 10;
      ctx.beginPath();
      ctx.moveTo(side * 12, bodyY + 26 * duck);
      ctx.lineTo(side * 12 + stride * side * 14, groundY - lift);
      ctx.lineTo(side * 12 + stride * side * 14 + 8, groundY - lift);
      ctx.stroke();
    }
  }

  // tail fan
  const fan = [-0.85, -0.45, 0, 0.45, 0.85];
  fan.forEach((angle, i) => {
    ctx.save();
    ctx.translate(-34, bodyY + 4);
    ctx.rotate(angle - 1.35);
    const len = 44 - Math.abs(i - 2) * 5;
    roundedRect(ctx, -6, -len, 12, len, 6, i % 2 ? '#a34d1e' : '#c96a26');
    roundedRect(ctx, -6, -len, 12, 12, 6, '#e8a04c');
    ctx.restore();
  });

  // body
  const bodyGrad = ctx.createLinearGradient(0, bodyY - 40, 0, bodyY + 34);
  bodyGrad.addColorStop(0, '#b45f24');
  bodyGrad.addColorStop(1, '#7e3f16');
  ctx.beginPath();
  ctx.ellipse(0, bodyY, 47, 36 * duck, 0, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // wing, flapping while it runs
  const flap = pose.airTime > 0 ? -0.5 : Math.sin(pose.runPhase * 10) * 0.25;
  ctx.save();
  ctx.translate(-4, bodyY + 2);
  ctx.rotate(flap);
  ellipse(ctx, 0, 6, 27, 15, '#8a4a1c');
  ellipse(ctx, -2, 4, 19, 10, '#a35a22');
  ctx.restore();

  // neck and head
  const headX = 40;
  const headY = bodyY - 30 * duck;
  ctx.strokeStyle = '#9c5420';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(26, bodyY - 8 * duck);
  ctx.quadraticCurveTo(headX - 2, bodyY - 16 * duck, headX, headY + 6);
  ctx.stroke();
  ellipse(ctx, headX + 4, headY, 15, 13, '#b45f24');
  // snood and wattle
  ellipse(ctx, headX + 13, headY + 9, 5, 9, '#c93b2a');
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY + 2);
  ctx.quadraticCurveTo(headX + 20, headY + 14, headX + 13, headY + 20);
  ctx.quadraticCurveTo(headX + 7, headY + 12, headX + 10, headY + 2);
  ctx.fillStyle = '#d64533';
  ctx.fill();
  // beak, open in a gobble
  ctx.beginPath();
  ctx.moveTo(headX + 16, headY - 3);
  ctx.lineTo(headX + 30, headY + 1);
  ctx.lineTo(headX + 16, headY + 5);
  ctx.closePath();
  ctx.fillStyle = '#f2a81d';
  ctx.fill();
  // eye
  ellipse(ctx, headX + 7, headY - 3, 3.2, 3.2, '#2a1608');
  ctx.restore();
}

// The farmer: straw hat, overalls, pitchfork, and a grudge.
// pose: { runPhase, reaching } — reaching stretches the grabbing arm out.
export function drawFarmer(ctx, x, groundY, pose) {
  const stride = Math.sin(pose.runPhase * 9);
  ctx.save();
  ctx.translate(x, 0);

  // legs in overalls
  ctx.strokeStyle = '#33549e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const lift = Math.max(0, stride * side) * 12;
    ctx.beginPath();
    ctx.moveTo(side * 9, groundY - 74);
    ctx.lineTo(side * 9 + stride * side * 16, groundY - lift - 4);
    ctx.stroke();
    ellipse(ctx, side * 9 + stride * side * 16 + 6, groundY - lift - 2, 9, 4.5, '#4a2c14');
  }

  // pitchfork in the back hand
  ctx.save();
  ctx.translate(-24, groundY - 128);
  ctx.rotate(-0.5 + Math.sin(pose.runPhase * 9) * 0.06);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (const off of [-9, 0, 9]) {
    ctx.moveTo(off, -34);
    ctx.lineTo(off, -52);
  }
  ctx.moveTo(-9, -34);
  ctx.lineTo(9, -34);
  ctx.stroke();
  ctx.restore();

  // torso: plaid shirt and overall bib
  roundedRect(ctx, -21, groundY - 138, 42, 68, 9, '#b03a2a');
  roundedRect(ctx, -15, groundY - 108, 30, 38, 4, '#33549e');
  ctx.fillStyle = '#f2a81d';
  ctx.fillRect(-11, groundY - 100, 5, 5);
  ctx.fillRect(6, groundY - 100, 5, 5);

  // back arm pumping
  ctx.strokeStyle = '#b03a2a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-16, groundY - 128);
  ctx.lineTo(-28, groundY - 100 + stride * 8);
  ctx.stroke();

  // front arm: reaches for the turkey when he is close
  const reach = pose.reaching ? 26 : 8;
  ctx.beginPath();
  ctx.moveTo(16, groundY - 128);
  ctx.quadraticCurveTo(28 + reach * 0.5, groundY - 112, 30 + reach, groundY - 100);
  ctx.stroke();
  ellipse(ctx, 32 + reach, groundY - 99, 6, 5, '#e8b08a');

  // head and straw hat
  ellipse(ctx, 2, groundY - 152, 14, 13, '#e8b08a');
  ctx.beginPath(); // angry brow
  ctx.moveTo(-6, groundY - 158);
  ctx.lineTo(4, groundY - 155);
  ctx.strokeStyle = '#5a3418';
  ctx.lineWidth = 3;
  ctx.stroke();
  ellipse(ctx, 5, groundY - 153, 2.4, 2.4, '#2a1608');
  ctx.beginPath();
  ctx.ellipse(2, groundY - 164, 27, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c35a';
  ctx.fill();
  roundedRect(ctx, -11, groundY - 178, 26, 12, 4, '#e8c35a');
  ctx.restore();
}

export function drawHayBale(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  roundedRect(ctx, -32, -54, 64, 54, 12, '#d99a2b');
  ctx.strokeStyle = '#b57a1c';
  ctx.lineWidth = 3;
  for (const off of [-18, 0, 18]) {
    ctx.beginPath();
    ctx.ellipse(off, -27, 7, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a5a12';
  ctx.beginPath();
  ctx.moveTo(-32, -38);
  ctx.lineTo(32, -38);
  ctx.moveTo(-32, -16);
  ctx.lineTo(32, -16);
  ctx.stroke();
  ctx.restore();
}

export function drawFence(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#9a6a3c';
  for (const off of [-38, 0, 38]) ctx.fillRect(off - 5, -76, 10, 76);
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(-46, -64, 92, 11);
  ctx.fillRect(-46, -34, 92, 11);
  ctx.fillStyle = '#7d5527';
  for (const off of [-38, 0, 38]) {
    ctx.beginPath();
    ctx.moveTo(off - 5, -76);
    ctx.lineTo(off, -86);
    ctx.lineTo(off + 5, -76);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawMud(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ellipse(ctx, 0, -4, 58, 9, '#5d3416');
  ellipse(ctx, -16, -6, 22, 5, '#77502a');
  ellipse(ctx, 20, -5, 15, 4, '#77502a');
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6, -10, 4, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawKnife(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // blade
  ctx.beginPath();
  ctx.moveTo(-7, -26);
  ctx.lineTo(7, -26);
  ctx.lineTo(5, 12);
  ctx.quadraticCurveTo(0, 22, -5, 12);
  ctx.closePath();
  const grad = ctx.createLinearGradient(-7, 0, 7, 0);
  grad.addColorStop(0, '#dfe4ea');
  grad.addColorStop(0.5, '#f4f7fa');
  grad.addColorStop(1, '#aeb6c0');
  ctx.fillStyle = grad;
  ctx.fill();
  // handle
  roundedRect(ctx, -5, -40, 10, 15, 3, '#5a3418');
  ctx.restore();
}

export function drawOven(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  // chimney
  ctx.fillStyle = '#3c3f45';
  ctx.fillRect(22, -148, 18, 34);
  ctx.fillRect(17, -152, 28, 7);
  // body
  roundedRect(ctx, -54, -118, 108, 118, 8, '#4a4d54');
  roundedRect(ctx, -54, -118, 108, 16, 8, '#5d6068');
  // door with a fire window
  roundedRect(ctx, -38, -88, 76, 66, 6, '#2f3136');
  const fire = ctx.createRadialGradient(0, -50, 4, 0, -50, 30);
  fire.addColorStop(0, '#ffd23e');
  fire.addColorStop(0.55, '#ff7b24');
  fire.addColorStop(1, '#a12c0e');
  roundedRect(ctx, -28, -78, 56, 46, 5, '#1d1e22');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-28, -78, 56, 46, 5);
  ctx.clip();
  ctx.fillStyle = fire;
  ctx.fillRect(-28, -78, 56, 46);
  ctx.beginPath(); // flame tongues
  ctx.moveTo(-16, -32);
  ctx.quadraticCurveTo(-10, -52, -14, -64);
  ctx.quadraticCurveTo(-4, -50, -6, -32);
  ctx.moveTo(4, -32);
  ctx.quadraticCurveTo(10, -56, 8, -68);
  ctx.quadraticCurveTo(18, -48, 14, -32);
  ctx.closePath();
  ctx.fillStyle = '#ffe89a';
  ctx.fill();
  ctx.restore();
  // dials
  for (const off of [-28, 0, 28]) ellipse(ctx, off, -110, 5, 5, '#c8ccd4');
  ctx.fillStyle = '#ff5a2a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 0, -8);
  ctx.restore();
}

export function drawCorn(ctx, x, y, bobPhase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bobPhase) * 4);
  ctx.rotate(0.5);
  // husk
  ctx.beginPath();
  ctx.moveTo(-4, 14);
  ctx.quadraticCurveTo(-16, 4, -13, -12);
  ctx.quadraticCurveTo(-5, 2, -2, 12);
  ctx.closePath();
  ctx.fillStyle = '#7a9a3d';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, 14);
  ctx.quadraticCurveTo(16, 4, 13, -12);
  ctx.quadraticCurveTo(5, 2, 2, 12);
  ctx.closePath();
  ctx.fill();
  // cob
  roundedRect(ctx, -8, -20, 16, 34, 7, '#f7c948');
  ctx.fillStyle = '#e8a81c';
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      ctx.fillRect(-5 + col * 5, -15 + row * 8, 2.6, 4.5);
    }
  }
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, bobPhase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bobPhase) * 3);
  ellipse(ctx, 0, 0, 27, 20, '#e07b1f');
  ellipse(ctx, -12, 0, 15, 19, '#ea8a2c');
  ellipse(ctx, 12, 0, 15, 19, '#ea8a2c');
  ctx.strokeStyle = '#b85c12';
  ctx.lineWidth = 2;
  for (const off of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.ellipse(off, 0, 8, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d7a2a';
  ctx.fillRect(-3, -26, 6, 9);
  ctx.restore();
}

export function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -4, -9, -14, 0, -7);
  ctx.bezierCurveTo(9, -14, 14, -4, 0, 8);
  ctx.closePath();
  ctx.fillStyle = filled ? '#d64533' : 'rgba(58,33,19,0.25)';
  ctx.fill();
  ctx.restore();
}

// The Pardon Gate the turkey is running for: two posts, flags, a banner.
export function drawPardonGate(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(-6, -210, 12, 210);
  ctx.fillRect(174, -210, 12, 210);
  // banner
  ctx.beginPath();
  ctx.moveTo(-16, -216);
  ctx.quadraticCurveTo(90, -196, 196, -216);
  ctx.lineTo(196, -178);
  ctx.quadraticCurveTo(90, -158, -16, -178);
  ctx.closePath();
  ctx.fillStyle = '#fff6e3';
  ctx.fill();
  ctx.strokeStyle = '#c93b2a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#c93b2a';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PARDON GATE', 90, -180);
  // bunting flags
  const flags = ['#c93b2a', '#f2a81d', '#7a9a3d', '#e07b1f', '#c93b2a', '#f2a81d'];
  flags.forEach((color, i) => {
    const fx = 6 + i * 30;
    const fy = -206 + Math.sin(i * 1.2) * 5;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + 20, fy + 3);
    ctx.lineTo(fx + 10, fy + 17);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  });
  ctx.restore();
}
