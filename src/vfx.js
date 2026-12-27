const floorY = 434;
function poseOf(f) {
  let a = f.atk;
  if (state === 'end' && f.hp <= 0) return age < 14 || f.y > 2 ? 14 : 15;
  if (state === 'end' && over === f.i && age > 32) return 23;
  if (f.stun || f.down) return f.down && !f.y && f.down > 5 ? 15 : f.down && f.down < 6 ? 12 : 14;
  if (f.roll) return 11;
  const charge = pads[f.i].charge;
  if (charge && charge.level >= 10 && !f.atk && !f.y)
    return keyPose(styles[f.id][4]['PKQ'.indexOf(charge.key)]);
  if (f.dash) return f.id === 3 ? 25 : f.id === 8 ? 28 : 20;
  if (a) return actionPose(f);
  if (f.y > 0) return f.vy > 7 ? 8 : f.vy < -10 ? 1 : 11;
  if (f.block) return f.id === 7 ? 30 : 3;
  if (f.low) return f.id === 3 ? 24 : 12;
  if (f.walk) {
    let k = ((Math.floor(f.steps / 5) % 4) + 4) % 4;
    return [16, 17, 18, 19][k];
  }
  return 0;
}
function ghost(f) {
  if (lowFx() && trail.length >= 2) return;
  trail.push({ x: f.x, y: f.y, id: f.id, pose: poseOf(f), dir: f.dir, life: 8 });
}
function word(f, t, c) {
  texts.push({ x: f.x, y: 220 + f.y, t, c, life: 38 });
}
// The recycled particles advance through hit-stop. Fighters and damage still freeze.
const freeParticles = [];
let pulse = null;
function mote(x, y, vx, vy, c, life, dust = false) {
  if (particles.length >= (lowFx() ? 48 : soft() ? 84 : 180)) return;
  let p = freeParticles.pop() || {};
  p.x = x;
  p.y = y;
  p.vx = vx;
  p.vy = vy;
  p.c = c;
  p.time = p.life = life;
  p.dust = dust;
  p.bounced = false;
  particles.push(p);
}
function dust(f, n) {
  const count = lowFx() ? 2 : Math.ceil(n * 0.72);
  for (let i = 0; i < count; i++) {
    const d = sign(rand(-1, 1));
    mote(
      f.x + rand(8, 39) * d,
      3,
      rand(1.2, 5) * d - f.vx * 0.22,
      rand(0.7, 2.7),
      stageScene() === 2 ? '#b8efff' : '#e7d7c3',
      rand(12, 24),
      true,
    );
  }
}
function burst(x, y, id, big, dir = 1, fin = false) {
  let p = FIGHTERS[id] || { accent: '#68dbff', tint: '#aeedff', light: '#fcffff' };
  const block = id === -1,
    life = fin ? 19 : big ? 15 : 11;
  // A fresh impact displaces the bright core of a previous hit at the same spot.
  for (let r of impacts) if (Math.hypot(r.x - x, r.y - y) < 96) r.life = Math.min(r.life, 4);
  if (impacts.length >= 8) impacts.shift();
  impacts.push({ x, y, p, dir, fin, time: life, life, size: fin ? 122 : big ? 91 : 64, block });
  const num = (fin ? 34 : big ? 19 : 11) * (lowFx() ? 0.32 : soft() ? 0.55 : 1);
  for (let i = 0; i < num; i++) {
    const a = i % 4 === 0 ? rand(0, tau) : block ? rand(-1, 1) + PI * 0.5 : rand(-1.1, 1.38);
    const v = rand(4, fin ? 25 : big ? 19 : 14),
      d = block && i % 2 ? -1 : dir;
    mote(
      x,
      y,
      d * Math.cos(a) * v,
      Math.sin(a) * v + 1.9,
      [p.accent, p.tint, p.light, block ? ice : '#ffb45a'][i % 4],
      rand(13, fin ? 36 : 24),
    );
  }
  if ((big || fin) && !block) pulse = { x, y, dir, color: p.accent, strong: fin, t: 0, life: fin ? 21 : 12 };
}
function advanceSparks() {
  let live = 0;
  for (let p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy -= p.dust ? 0.096 : 0.58;
    p.vx *= p.dust ? 0.944 : 0.924;
    p.life--;
    if (!p.dust && p.y < 0 && !p.bounced) {
      p.vy *= -0.39;
      p.y = 1;
      p.vx *= 0.76;
      p.bounced = true;
    }
    if (p.life > 0 && p.y >= 0) particles[live++] = p;
    else freeParticles.push(p);
  }
  particles.length = live;
  for (let j = impacts.length - 1; j >= 0; j--) if (--impacts[j].life <= 0) impacts.splice(j, 1);
  if (pulse && ++pulse.t >= pulse.life) pulse = null;
}
function groundLight() {
  if (lowFx()) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.scale(1, 0.144);
  for (let r of impacts) {
    g.globalAlpha = r.life / r.time;
    shine(r.x, 0, r.size * 1.4, r.p.accent, r.fin ? 0.8 : 0.46);
  }
  for (let s of bullets) if (!s.delay && !s.beam) shine(s.x, 0, 80, FIGHTERS[s.skin].accent, 0.42);
  g.restore();
}
function impactLens() {
  if (!pulse || soft()) return;
  const { x, y, dir, color, t, life, strong } = pulse,
    u = t / life,
    amt = (1 - u) ** 2;
  const sx = clamp(M + (x - camX) * zoom, 120, W - 120),
    sy = clamp(floorY - y * zoom, 160, 428);
  const z = 1 + amt * (strong ? 0.054 : 0.017);
  g.translate(sx, sy);
  g.scale(z, z);
  g.translate(-sx, -sy);
  if (strong) {
    g.save();
    g.globalAlpha = amt * 0.77;
    const edge = g.createRadialGradient(sx, sy, 101, sx, sy, W * 0.63);
    edge.addColorStop(0, '#04091b00');
    edge.addColorStop(0.65, '#08122b70');
    edge.addColorStop(1, color + 'cc');
    box(-16, -16, W + 32, 632, edge);
    for (let j = 0; j < 49; j++) {
      let a = j * 2.399,
        d = Math.cos(a) * dir,
        h = Math.sin(a),
        r = 180 + u * 241 + Math.sin(j * 197) * 79;
      let x0 = sx + r * d,
        y0 = sy + r * h;
      poly(
        [x0, y0, x0 + d * (r + 136), y0 + h * (r + 136), x0 + d * r + h * 4, y0 + h * r - d * 4],
        j % 3 ? '#dcf5ff80' : color + '80',
      );
    }
    g.restore();
  }
}
function aura(x, y, dir, id, kind) {
  const time =
    {
      launch: 22,
      floor: 16,
      step: 11,
      burst: 14,
      break: 19,
      parry: 18,
      slip: 20,
      punch: 9,
      blade: 11,
      smash: 15,
    }[kind] || 13;
  flames.push({ x, y, dir, id, kind, time, life: time });
}
function ribbon(x, y, ang, r, wide, c, amount = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  g.globalAlpha *= amount;
  g.fillStyle = grad(-r, 0, r, 0, c.accent + '00', c.accent, c.tint, c.light);
  g.beginPath();
  g.moveTo(-r, 0);
  g.quadraticCurveTo(-r * 0.08, -r * 0.96, r, 0);
  g.quadraticCurveTo(-r * 0.08, -r * 0.96 + wide, -r, 0);
  g.fill();
  g.beginPath();
  g.moveTo(-r * 0.83, -r * 0.08);
  g.quadraticCurveTo(0, -r * 0.86, r, 0);
  g.strokeStyle = c.light;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
}
function renderAura() {
  for (const q of flames) {
    const k = q.kind,
      t = 1 - q.life / q.time,
      l = 1 - t,
      c = FIGHTERS[q.id];
    g.save();
    g.translate(q.x, -q.y);
    g.scale(q.dir, 1);
    g.globalAlpha = Math.min(1, l * 1.35);
    if (k === 'slip') {
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 3; j++) {
        let dx = 25 + t * 125 - j * 52,
          r = 78 + t * 49 - j * 14;
        oval(dx, 0, r * 0.34, r, null, j === 1 ? milk : ice, l * 3);
      }
      for (let j = 0; j < 11; j++) {
        let xx = t * 251 - 95 - (j % 4) * 47,
          y = -92 + j * 18;
        line([xx - 120 * l, y + 11, xx, y], j % 3 ? ice : milk, l * (1 + (j % 3)));
      }
    } else if (k === 'step' || k === 'floor') {
      const r = (k === 'step' ? 94 : 176) * (0.25 + 0.86 * t);
      oval(0, 0, r, 8 + r * 0.085, null, c.tint, l * 4.8);
      for (let j = 0; j < 7; j++) {
        const u = (j - 3) * r * 0.32;
        poly([u * 0.72, 1, u * 1.37, -(j % 2 ? 53 : 28) * l, u, -2], j % 2 ? c.accent + 'ac' : c.tint + 'a0');
      }
    } else if (k === 'launch' || k === 'smash') {
      if (k === 'smash') {
        g.rotate(PI);
        g.scale(0.67, 0.63);
      }
      const u = 85 + 217 * t;
      for (let j = -2; j <= 2; j++) {
        let w = 18 + j * 4,
          dx = j * 38;
        poly(
          [dx * 0.44 - w, 12, dx * 0.51 + w, -15, dx + 33, -u * (1 - Math.abs(j) * 0.12)],
          grad(0, 5, 0, -u, c.accent + '05', c.accent + '9a', c.light + 'db'),
        );
      }
      ribbon(-12, -u * 0.48, -1.27, 95 + u * 0.36, 68, c, 0.78);
      ribbon(4, -u * 0.5, -1.24, 72 + u * 0.37, 22, c);
      g.globalCompositeOperation = 'lighter';
      shine(6, -u * 0.4, 109, c.accent, 0.35);
    } else if (k === 'parry' || k === 'break' || k === 'burst') {
      const r = (k === 'break' ? 288 : k === 'parry' ? 168 : 120) * (0.32 + t * 0.72);
      const col = k === 'parry' ? ice : c.tint;
      g.globalCompositeOperation = 'lighter';
      oval(0, 0, r, r, null, col, 1 + 6 * l);
      oval(0, 0, r * 0.86, r * 0.86, null, milk, 2 * l);
      for (let j = 0; j < 12; j++) {
        g.rotate(PI / 6);
        poly([r * 0.64, 0, r * 1.15, -3, r * 0.96, 4], col);
      }
      shine(0, 0, r, col, k === 'parry' ? 0.3 : 0.2);
    } else {
      if (k === 'punch') {
        for (let j = -2; j <= 2; j++) {
          let h = j * 12;
          poly(
            [-171 - 29 * (j % 2) + 85 * t, h * 1.5, 31 + 85 * t, h * 0.73, -57, h + 5],
            grad(-176, 0, 31, 0, c.accent + '00', c.accent + 'ad', c.light),
          );
        }
      } else {
        ribbon(-37, 12, -0.72 - t * 0.5, 102 + t * 50, 47, c, 0.91);
        ribbon(-10, 6, -0.65 - t * 0.55, 101 + t * 40, 16, c, 0.88);
      }
    }
    g.restore();
  }
}
function energyFX(f, c) {
  const charge = pads[f.i].charge,
    r = charge.level / chargeTime(f),
    ok = r === 1;
  g.save();
  g.translate(f.x, -f.y);
  g.globalCompositeOperation = 'lighter';
  let xx = f.dir * (charge.key === 'K' ? 26 : 48),
    yy = charge.key === 'K' ? -62 : -140;
  shine(xx, yy, (ok ? 86 : 46) + 14 * Math.cos(anim * 0.2), c.accent, 0.45 + r * 0.32);
  for (let j = 0; j < 9; j++) {
    const t = (anim * 0.057 + j * 0.11) % 1,
      x = (1 - t) * Math.cos(j * 2.39) * 103 + xx,
      y = (1 - t) * Math.sin(j * 2.39) * 97 + yy;
    oval(x, y, 1 + r * 2, 1 + r * 2, j % 2 ? c.light : c.accent);
  }
  if (ok) oval(xx, yy, 39 + Math.cos(anim * 0.3) * 6, 39 + Math.cos(anim * 0.3) * 6, null, c.tint, 2);
  g.restore();
  let w = 119;
  slab(f.x, -f.y - 248, w, 11, ink, '#ffffffaa', 6, 1);
  slab(f.x + ((r - 1) * w) / 2, -f.y - 248, w * r, 7, ok ? gold : c.tint, null, 6);
  if (ok) txt('蓄满', f.x, -f.y - 270, 21, gold, 'center', 0.09, 4);
}

function advanceFx() {
  traces = traces.filter((t) => --t.life > 0);
  flames = flames.filter((q) => --q.life > 0);
  for (let n of texts) {
    n.y += 0.85;
    n.life--;
  }
  trail = trail.filter((p) => --p.life > 0);
  texts = texts.filter((p) => p.life > 0);
}
function renderFx() {
  renderAura();
  g.save();
  for (let p of particles) {
    let t = p.life / p.time;
    if (p.dust) {
      g.globalAlpha = 0.21 * t;
      oval(p.x, -p.y, 28 - 22 * t, 7 - 3 * t, p.c);
    } else {
      g.globalAlpha = Math.min(t * 1.6, 1);
      const w = p.bounced ? 0.65 : t * 1.8 + 0.4,
        u = p.x - p.vx * 1.62,
        v = -p.y + p.vy * 1.62;
      poly([u, v, p.x - w, -p.y - w, p.x + p.vx * 0.29, -p.y - p.vy * 0.29, p.x + w, -p.y + w], p.c);
      if (!lowFx()) line([p.x, -p.y, p.x - p.vx * 0.87, -p.y + p.vy * 0.87], p.c, w);
    }
  }
  g.restore();
  for (let r of impacts) {
    let u = 1 - r.life / r.time,
      s = r.size * (soft() ? 0.76 : 1),
      v = 1 - u;
    g.save();
    g.translate(r.x, -r.y);
    g.scale(r.dir, 1);
    g.globalAlpha = v;
    if (r.block) {
      g.scale(0.56, 1);
      facet(0, 0, s * (0.6 + u), 6, 0.51, '#68ceff28', ice, v * 5);
      facet(0, 0, s * (0.43 + u), 6, 0.51, null, milk, v * 2);
    } else {
      g.rotate(-0.23);
      const rays = lowFx() ? 6 : 11;
      for (let j = 0; j < rays; j++) {
        g.rotate(tau / rays);
        let len = s * (0.62 + 0.38 * Math.cos(5 * j + 0.6)) * (1 + 0.7 * u),
          a = s * 0.32 * u;
        poly([a, 0, a + s * 0.19, -7 * v, len + a, 1, a + s * 0.19, 5 * v], j % 3 ? r.p.tint : '#fff3ad');
      }
      if (r.fin || !lowFx()) {
        let radius = s * (0.4 + u);
        g.beginPath();
        g.arc(0, 0, radius, -1.45, 1.42);
        g.strokeStyle = r.p.light;
        g.lineWidth = v * 3;
        g.stroke();
      }
    }
    g.globalCompositeOperation = 'lighter';
    shine(0, 0, s * 0.71, r.p.accent, 0.58 * v);
    if (u < 0.65) star(0, 0, s * 0.77 * (1 - u / 0.65), r.p.light, 4, 0.24, 0.22);
    g.restore();
  }
  for (let n of texts) {
    g.save();
    g.globalAlpha = Math.min(1, n.life / 8);
    txt(n.t, n.x, -n.y, 27, n.c, 'center', 0.18, 5);
    g.restore();
  }
}
function star(x, y, r, c, n = 4, thin = 0.24, angle = 0) {
  const v = [];
  for (let i = 0; i < 2 * n; i++) {
    let a = (i * PI) / n + angle,
      d = r * (i % 2 ? thin : 1);
    v.push(x + d * Math.cos(a), y + d * Math.sin(a));
  }
  poly(v, c);
}
function facet(x, y, r, n, rot, fill, edge, weight = 2) {
  let v = [];
  for (let i = 0; i < n; i++) {
    let a = rot + (i * tau) / n;
    v.push(x + r * Math.cos(a), y + r * Math.sin(a));
  }
  poly(v, fill, edge, weight);
}
function slash(x, y, r, ang, bow, w, c, rim = true) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  let gr = grad(-r, 0, r, 0, c.accent + '00', c.dark + '99', c.accent + 'eb', c.light);
  g.beginPath();
  g.moveTo(-r, 0);
  g.quadraticCurveTo(r * 0.25, bow * 2, r, 0);
  g.quadraticCurveTo(r * 0.31, bow * 2 + w * 1.45, -r, 0);
  g.fillStyle = gr;
  g.fill();
  g.beginPath();
  g.moveTo(-r * 0.68, bow * 0.44);
  g.quadraticCurveTo(r * 0.26, bow * 1.82, r, 0);
  g.strokeStyle = rim ? c.light : c.accent;
  g.lineWidth = rim ? 2.75 : 1.6;
  g.stroke();
  g.restore();
}
function bolt(x, y, x2, y2, c, k, weight = 1) {
  let path0 = [x, y],
    dx = x2 - x,
    dy = y2 - y,
    dist = Math.hypot(dx, dy) || 1;
  for (let j = 1; j < 10; j++) {
    let a = Math.sin(k * 12 + j * 36.6) * 16 * (j % 2 ? 1 : -0.44);
    path0.push(x + dx * 0.1 * j + (dy / dist) * a, y + dy * 0.1 * j - (dx / dist) * a);
  }
  path0.push(x2, y2);
  line(path0, c.accent + '66', 11 * weight);
  line(path0, c.accent, 5 * weight);
  line(path0, '#f6fdff', 2.6 * weight);
}
function petal(x, y, r, q, c) {
  g.save();
  g.translate(x, y);
  g.rotate(q);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(-r * 0.81, -r * 0.6, -r * 0.19, -r);
  g.lineTo(0, -r * 0.76);
  g.lineTo(r * 0.22, -r);
  g.quadraticCurveTo(r * 0.71, -r * 0.5, 0, 0);
  g.fillStyle = grad(0, 0, 0, -r, c.accent, c.light);
  g.fill();
  g.restore();
}
function blossom(x, y, r, t, c, spread) {
  for (let j = 0; j < 10; j++) {
    let ang = j * 2.4 + t * 2,
      d = r * (0.33 + (j % 3) * 0.29) * spread;
    petal(x + Math.cos(ang) * d, y + Math.sin(ang) * d, r * (j % 2 ? 0.22 : 0.32), ang + t * 6, c);
  }
  star(x, y, 17, c.light);
}
function orbit(x, y, r, t, c, dense = false) {
  g.save();
  g.translate(x, y);
  g.rotate(t);
  oval(0, 0, r, r, c.dark + '55', c.accent, 2);
  oval(0, 0, r * 0.9, r * 0.9, null, c.light, 1.3);
  facet(0, 0, r * 0.85, 3, 0, null, c.tint, 1.7);
  facet(0, 0, r * 0.85, 3, PI, null, c.accent, 2.2);
  if (dense)
    for (let i = 0; i < 24; i++) {
      g.rotate(PI / 12);
      line([r * 0.89, 0, r * (i % 2 ? 0.95 : 1.02), 0], c.light, i % 2 ? 1.6 : 2.9);
    }
  for (let j = 0; j < 6; j++) {
    g.rotate(PI / 3);
    star(r, 0, r * 0.13, c.light, 4, 0.32);
  }
  g.restore();
}
function crystal(x, y, r, h, tint) {
  const a = tint === 'rock' ? '#d98033' : '#2986d3',
    b = tint === 'rock' ? '#ffe38c' : '#aef8ff',
    d = tint === 'rock' ? '#633c34' : '#184586';
  poly(
    [x - r, y, x - r * 0.62, y - h * 0.66, x + r * 0.41, y - h, x + r, y - h * 0.36, x + r * 0.62, y],
    grad(x - r, y, x + r, y, d, a, b),
    b,
    1.8,
  );
  poly([x - r, y, x + r * 0.13, y - h * 0.43, x + r * 0.41, y - h, x - r * 0.64, y - h * 0.67], a + 'cb');
  poly([x, y, x + 0.13 * r, y - h * 0.43, x + r * 0.41, y - h, x + r * 0.43, y - h * 0.28], b);
  line([x - r * 0.61, y - h * 0.68, x + r * 0.41, y - h, x + r * 0.96, y - h * 0.37], '#f2ffff', 2.5);
}
function crescent(x, y, r, o, c) {
  g.save();
  g.translate(x, y);
  g.rotate(o);
  g.beginPath();
  g.moveTo(-0.65 * r, -r);
  g.bezierCurveTo(1.45 * r, -0.99 * r, 1.26 * r, r, -0.69 * r, r);
  g.bezierCurveTo(0.61 * r, 0.48 * r, 0.43 * r, -0.56 * r, -0.65 * r, -r);
  g.fillStyle = grad(-r, 0, r, 0, c.dark + '33', c.accent + 'bb', c.light);
  g.fill();
  g.strokeStyle = c.tint;
  g.lineWidth = 2.3;
  g.stroke();
  star(0.61 * r, -r * 0.48, r * 0.24, c.light);
  g.restore();
}
function fireTail(x, y, r, t, c) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.12);
  for (let i = 0; i < 9; i++) {
    let z = (i - 4) * r * 0.13,
      d = r * (1.25 + Math.cos(t * 7 + i * 2.7) * 0.67);
    poly(
      [
        r * 0.31,
        0,
        -d,
        z * 1.42 - r * 0.31,
        -d * 0.54,
        z * 0.8,
        -d * 1.4,
        z * 1.28 + r * 0.16,
        -r * 0.12,
        z * 0.72 + r * 0.28,
      ],
      grad(-d, z, r * 0.35, 0, '#ff251600', '#ff4211ce', '#ffbc22', '#ffffb3'),
    );
  }
  shine(0, 0, r * 1.5, c.accent, 0.7);
  oval(0, 0, r * 0.51, r * 0.49, '#ffab24', '#fff2a6', 3);
  star(0, 0, r * 0.76, '#fff8bc', 7, 0.53, t);
  g.restore();
}
function paintShot(s) {
  const c = FIGHTERS[s.skin],
    id = s.skin,
    t = s.age / 17;
  if (s.pillar || s.beam) return;
  g.save();
  g.translate(s.x, -s.y);
  g.scale(s.dir, 1);
  if (weaponShot(s, c, t)) {
    g.restore();
    return;
  }
  if (s.heavy && !s.field) g.scale(s.wide ? 1.65 : 1.24, s.wide ? 1.65 : 1.24);
  shine(0, 0, 71, c.accent, 0.55);
  switch (id) {
    case 0:
      fireTail(0, 0, 49, t, c);
      break;
    case 1:
      bolt(-116, 0, 19, 0, c, s.age, 1);
      star(0, 0, 32, c.tint, 8, 0.49, t);
      star(0, 0, 25, milk, 4, 0.22, -t);
      break;
    case 2:
      slash(-3, 0, 69, -1.5, 31, 21, c);
      slash(10, 0, 66, -1.5, 29, 6, c);
      line([-99, 6, 26, 0], c.light, 2.5);
      star(23, -9, 17, c.light);
      break;
    case 3:
      for (let j = 0; j < 3; j++) crescent(0, 0, 30, (j * tau) / 3 + t * 4, c);
      star(0, 0, 21, c.light, 3, 0.23, t * 5);
      break;
    case 4:
      blossom(0, 0, 49, t, c, 0.39);
      for (let j = 0; j < 5; j++) petal(-j * 16, Math.sin(j + t * 7) * 13, 12 + j, t * 3 + j, c);
      break;
    case 5:
      poly(
        [-102, 0, -16, -15, 21, -10, 39, 0, 21, 10, -16, 15],
        grad(-110, 0, 36, 0, c.accent + '00', c.accent, c.light),
      );
      box(-46, -3, 72, 6, '#fcfff3');
      oval(4, 0, 9, 24, null, c.tint, 3);
      break;
    case 6:
      crescent(0, 0, 48, t * 4, c);
      crescent(0, 0, 42, t * 4 + PI, c);
      star(0, 0, 29, c.light, 5, 0.28, t * 4);
      break;
    case 7:
      g.rotate(PI / 2);
      crystal(0, 52, 24, 112);
      break;
    case 8:
      g.rotate(t * 6);
      for (let j = 0; j < 4; j++) {
        g.rotate(PI / 2);
        poly([-2, -11, 31, 0, 7, 5], c.dark, c.light, 2);
      }
      oval(0, 0, 7, 7, ink, c.accent, 3);
      break;
    case 9:
      crystal(-8, 31, 24, 82, 'rock');
      crescent(0, 0, 48, 0.3, c);
      break;
    case 10:
      if (s.field) {
        orbit(0, 0, 109 + Math.sin(s.age * 0.3) * 10, t, c, true);
        oval(0, 0, 46, 46, '#0d032d', c.light, 2);
        for (let j = 0; j < 3; j++) slash(0, 0, 97, (j * tau) / 3 + t * 2, 56, 24, c);
      } else orbit(0, 0, 29, t * 2, c);
      star(0, 0, 39, c.light, 4, 0.29, t * 3);
  }
  g.restore();
}
function bodyFx(f) {
  let a = f.atk,
    c = FIGHTERS[f.id];
  if (f.marks) {
    const attacker = fs[1 - f.i],
      col = FIGHTERS[attacker.id];
    for (let j = 0; j < f.marks; j++)
      if (attacker.id === 12) printPaw(f.x - 19 + j * 20, -f.y - baseH[f.id] - 19, 11, 0.16, col.tint);
      else
        star(
          f.x - 7 + j * 17,
          -f.y - 233 + 3 * Math.cos(anim * 0.15 + j),
          10,
          col.tint,
          attacker.id === 4 ? 5 : 4,
          0.55,
          anim * 0.06,
        );
  }
  if (!a) return;
  g.save();
  g.translate(f.x, -f.y);
  g.scale(f.dir, 1);
  if (a.armored || (a.opts.mirror && a.t < a.s)) facet(27, -121, 105, 6, PI / 6, c.accent + '22', c.tint, 3);
  if (a.t < a.s || (a.ending === 'cast' && a.t <= a.s + a.active)) {
    let v = clamp(a.t / a.s, 0, 1),
      id = f.id;
    if (id === 11 && a.opts.mirror) policeShield(66, -121, 44 + 39 * v);
    if (id === 12 && a.ending === 'cast') catBell(48, -94, 8 + 16 * v, 0.18);
    if (id === 10) orbit(64, -130, 36 + v * 39, anim * 0.04, c, true);
    if (id === 5 && a.ending === 'cast') {
      line([91, -135, 740, -135], '#d6ff866c', 1.6);
      shine(122, -135, 68, c.accent, 0.5 + v * 0.24);
    }
    if (id === 2) {
      star(19, -105, 13 + v * 14, c.light, 4, 0.14, anim * 0.05);
      line([-54, -105, 90, -105], c.tint, 1.7);
    }
    if (id === 6 && a.ending === 'cast') crescent(81, -123, 63, anim * 0.22, c);
    if (id === 4 && a.ending === 'cast') blossom(75, -135, 88, anim * 0.08, c, v);
  }
  g.restore();
}
function paintTraces() {
  for (const q of traces) {
    if (lowFx() && (q.type === 'hit' || (q.type === 'slash' && q.life < q.time * 0.63))) continue;
    const u = 1 - q.life / q.time,
      v = 1 - u,
      id = q.id,
      c = FIGHTERS[id],
      k = q.type,
      sz = q.strong ? 1.25 : 1;
    g.save();
    g.translate(q.x, -q.y);
    g.scale(q.dir, 1);
    g.globalAlpha = Math.min(1, 1.8 * v) * (k === 'hit' ? 0.58 : k === 'slash' ? 0.81 : 1);
    if (impactDetail(q, u, c)) {
      g.restore();
      continue;
    }
    if (k === 'cue') {
      g.globalAlpha *= 0.7;
      for (let j = 0; j < 6; j++) {
        g.rotate(PI / 3);
        let r = 47 + u * 89;
        poly([r, 0, r + 65 * v, -3, r - 3, 6], c.tint);
      }
    } else if (k === 'slash') {
      const r = Math.min(300, q.range),
        x = r * (0.42 + 0.21 * u),
        y = -q.height,
        up = q.pose === 27 || q.move === 'dragon',
        angle = up ? -1.09 : q.pose === 28 ? 0.13 : q.part % 2 ? 0.38 : -0.4;
      let sc = q.heroic ? 1.12 : q.final ? 1.03 : 0.83;
      if (id === 3 || id === 8) g.globalAlpha *= 0.83;
      g.translate(x, y);
      g.scale(sc, sc);
      switch (id) {
        case 0:
          g.rotate(up ? -1.08 : angle * 0.53);
          fireTail(20 + 50 * u, 0, 38 + 15 * v, u, c);
          for (let j = 0; j < 4; j++) {
            let xj = -91 + j * 33 + 36 * u;
            star(xj, -26 - j * 8 * u, 4 + j, c.light, 4, 0.59, j);
          }
          break;
        case 1:
          slash(0, 15, 121, angle, -54, 39, c);
          bolt(-91, 32, 88, -34, c, q.life, 0.81);
          if (q.final) bolt(6, -240, 52, 10, c, q.life, 1);
          break;
        case 2:
          g.rotate(q.pose === 25 ? -0.02 : up ? -1.02 : q.pose === 26 ? -0.04 : angle * 0.94);
          let a = 126 + 78 * u;
          poly(
            [-a, -1, -70, -13, 18, -10, a, -1, 13, 10, -61, 14],
            grad(-a, 0, a, 0, '#05132000', '#05161cf2', '#0fabae', '#f9ffff'),
          );
          line([-a * 0.78, 1, a, 0], c.light, 3);
          line([-84, -12, a * 0.82, -4], c.tint, 1.2);
          for (let j = 0; j < 11; j++)
            oval(((j * 27) % 145) - 105, -10 - (j % 3) * 8 - 20 * u, 1 + (j % 4), 1 + (j % 3), '#071825df');
          star(39 + 63 * u, 0, 33 * v, c.light, 4, 0.12);
          break;
        case 3:
          if (q.pose === 29) {
            for (let j = 0; j < 3; j++) crescent(0, 0, 76, u * 4 + (j * tau) / 3, c);
          } else
            for (let j = 0; j < 3; j++)
              slash(j * 6 - 13, j * 18 - 15, 84 + j * 12, up ? -1.22 : angle - 0.28, -26, 16, c);
          break;
        case 4:
          slash(0, 9, 103, angle, -28, 17, c);
          blossom(24, 0, 119, u, c, u + 0.32);
          if (q.final) for (let j = 0; j < 6; j++) petal(13, 0, 73 * v, (j * PI) / 3 + u, c);
          break;
        case 5:
          g.rotate(up ? -0.91 : 0);
          for (let j = 0; j < 3; j++) {
            let xx = -45 + j * 42 + 54 * u,
              sz = 33 + j * 10;
            g.save();
            g.translate(xx, 0);
            g.scale(0.36, 1);
            facet(0, 0, sz, 6, 0.53, c.accent + '16', j === 1 ? c.light : c.accent, 5);
            g.restore();
          }
          for (let j of [-1, 1]) line([-48, j * 32, 12, j * 32, 27, j * 21, 111, j * 21], c.light, 3);
          break;
        case 6:
          crescent(6, 0, 111, angle + u * 0.64 - 0.3, c);
          crescent(-15, 0, 74, angle + u * 0.64 - 0.2, c);
          for (let j = 0; j < 5; j++)
            star(Math.cos(j + 0.5) * 68, Math.sin(j + 0.5) * 68, 6 + j, c.light, 4, 0.21, j);
          break;
        case 7:
          if ([24, 25, 27, 30].includes(q.pose)) {
            g.save();
            g.scale(0.54, 1);
            facet(0, 0, 98, 6, 0.52, c.accent + '38', c.light, 4);
            facet(0, 0, 83, 6, 0.52, null, c.accent, 6);
            star(0, 0, 83, c.light, 6, 0.19, 0.52);
            g.restore();
          } else
            for (let j = 0; j < 4; j++) {
              g.save();
              g.translate(-15 + j * 22, 31 - j * 12);
              g.rotate(0.95 + j * 0.065);
              crystal(0, 14, 10, 71 + 31 * j);
              g.restore();
            }
          break;
        case 8:
          for (let j of [-1, 1]) {
            g.save();
            g.rotate(j * (0.66 + u * 0.25));
            poly([-130, 0, 0, -8, 141, 0, 8, 7], c.accent);
            line([-114, 0, 136, 0], c.light, 3);
            g.restore();
          }
          bolt(-37, 45, 63, -42, c, q.life, 0.55);
          break;
        case 9:
          g.rotate(up ? -1 : 0.04);
          for (let j = 0; j < 3; j++) {
            let x0 = -28 + j * 42 + u * 72;
            oval(x0, 0, 14 + j * 5, 36 + 24 * j, c.accent + '12', j === 2 ? c.light : c.tint, 3.1);
          }
          line([-101, 0, 149, 0], c.light, 3);
          star(105, 0, 29, c.light, 8, 0.15, u);
          break;
        case 10:
          orbit(32, 0, 55 + u * 54, u + q.part, c, true);
          star(32, 0, 43, c.light, 4, 0.27, -u);
          break;
      }
    } else if (k === 'hit') {
      const r = (35 + u * 58) * sz;
      g.globalAlpha *= 0.83;
      if (id === 0) fireTail(14, -14, r * 0.56, u, c);
      else if (id === 1) bolt(-32, -r, 22, r * 0.58, c, q.life, 0.66);
      else if (id === 2) slash(0, -15, 103 + u * 48, -0.84, -9, 13, c);
      else if (id === 4) blossom(0, 0, r, u, c, 1.33);
      else if (id === 5) facet(0, 0, r * 0.95, 6, 0.52, null, c.tint, 6 * v);
      else if (id === 6) crescent(0, 0, r, 2.4 + u, c);
      else if (id === 7)
        for (let j = 0; j < 7; j++) {
          g.rotate(tau / 7);
          crystal(0, -r * 0.35, 8, r * 0.57);
        }
      else if (id === 9) for (let j = 0; j < 2; j++) oval(0, 0, r - j * 17, r - j * 17, null, c.light, 4 * v);
      else if (id === 10) star(0, 0, r, c.tint, 6, 0.14, u);
    } else if (k === 'beam') {
      const x2 = Math.abs(q.end - q.x),
        h = 15 + v * 32;
      g.globalCompositeOperation = 'lighter';
      box(
        0,
        -h,
        x2,
        2 * h,
        grad(0, -h, 0, h, c.accent + '00', c.accent + 'aa', c.light, c.accent + 'aa', c.accent + '00'),
      );
      box(0, -h * 0.21, x2, h * 0.42, '#fffffa');
      for (let j = 0; j < 7; j++) {
        let xj = (u * 220 + j * 130) % x2;
        oval(xj, 0, 13, h * 0.91, null, c.light, 3);
      }
      star(0, 0, 94, c.light, 8, 0.17, u);
    } else if (k === 'blink') {
      let len = Math.abs(q.end - q.x);
      for (let j = 0; j < 7; j++) {
        let y = 19 * j - 61;
        poly([-j * 6, y, len + 17 * j, y - 21, len * 0.32, y - 2], j % 2 ? c.light : c.accent);
      }
      star(len, 0, 38, c.tint, 4, 0.31);
    } else if (k === 'root' || k === 'spire' || k === 'floor') {
      let r = 68 + u * 92;
      oval(0, 0, r, r * 0.19, c.accent + '52', c.light, 2.5);
      if (id === 7 || id === 9)
        for (let j = -2; j <= 2; j++) {
          let h = (j % 2 ? 91 : 151) * (j === 0 ? 1.24 : 1) * Math.min(1, 0.48 + u * 3);
          crystal(j * 31, 0, 22, h, id === 9 ? 'rock' : 'ice');
        }
      else if (id === 0 || id === 5)
        for (let j = -2; j <= 2; j++) {
          let xj = j * 44;
          poly(
            [xj - 19, 0, xj * 1.4, -(j % 2 ? 135 : 219) * v, xj + 16, 0],
            grad(0, -151, 0, 0, c.accent + '00', c.accent, c.light),
          );
        }
      else if (id === 4) blossom(0, -53, 87, u, c, 1);
      else orbit(0, -69, r * 0.83, u * 2, c);
    } else if (k === 'chain') {
      let d = Math.abs(q.end - q.x);
      for (let j = 0; j < d; j += 16)
        oval(j, Math.sin((j / d) * PI) * v * 28, 11, 4 + (j % 3), null, j % 3 ? c.tint : c.light, 3);
    } else if (k === 'echo' || k === 'shadow') {
      for (let j of [-1, 1]) slash(0, 0, 197 + u * 87, j * 0.66, -8, 22, c);
      star(0, 0, 90 * v, c.light, 4, 0.18);
    } else if (k === 'echoMark' || k === 'shadowMark') {
      line([-39, 43, 39, -43], c.tint, 3);
      star(0, 0, 31 * u, c.light);
    } else if (k === 'burn')
      for (let j = 0; j < 4; j++) {
        g.rotate(PI / 2);
        fireTail(0, -28, 65 * v, u, c);
      }
    else if (k === 'flower') blossom(0, 0, 155, u, c, u + 0.42);
    else if (k === 'bolt') {
      bolt(63, -365, 0, 13, c, q.life, 1.25);
      bolt(0, 13, -47, -113, c, q.life, 0.6);
    } else if (k === 'stone' || k === 'bell') {
      orbit(0, 0, 40 + 95 * u, u, c, true);
    } else if (k === 'counter') {
      facet(0, 0, 118 + u * 33, 6, 0.52, c.accent + '44', c.light, 4);
      star(0, 0, 114, c.tint + 'd1', 6, 0.2, 0.52);
    } else if (k === 'pulse') {
      orbit(0, 0, 36 + u * 139, u, c, true);
      star(0, 0, 116 * v, c.light, 6, 0.19, u);
    }
    g.restore();
  }
}
function grandStage() {
  for (const f of fs) {
    const a = f.atk;
    if (!a || !isSuper(a.n) || superCut) continue;
    const c = FIGHTERS[f.id],
      t = clamp((a.t - 1) / (a.s + a.active + 9), 0, 1),
      k = Math.min(t * 6, (1 - t) * 6, 1);
    if (k <= 0.01) continue;
    const p = fs[1 - f.i],
      z = Math.min(240, Math.abs(f.x - p.x) * 0.63),
      id = f.id;
    g.save();
    g.globalAlpha = k * 0.72;
    box(camX - W, -630, W * 2, 890, grad(0, -480, 0, 54, '#030416', '#040b22', c.dark + 'ac'));
    g.translate(f.x + f.dir * z, -100);
    g.scale(f.dir, 1);
    g.globalAlpha = k * 0.83;
    if (id >= 11) finisherBackdrop(id, t, c);
    else if (id === 0) {
      for (let j = 0; j < 14; j++) {
        let x = (j - 7) * 68,
          hh = 112 + 120 * Math.sin(33 * j + t * 8) ** 2;
        poly(
          [x - 56, 117, x + 39, 95 - hh, x + 51, 150],
          grad(0, 150, 0, 110 - hh, '#ffdf54', '#ff571bda', '#f7071c00'),
        );
      }
    } else if (id === 1) {
      for (let j of [-1, 1]) bolt(j * 220, -342, j * 112, 112, c, tick * 0.16, 1.6);
      for (let j = 0; j < 3; j++) oval(0, 103, 186 + 116 * j, 22 + j * 10, null, c.tint, 3);
    } else if (id === 2) {
      oval(0, -58, 177, 177, '#102736', c.tint, 2.2);
      oval(0, -58, 162, 162, '#bdfadc', '#064b46', 3);
      for (let j = 0; j < 14; j++) {
        let y = 143 - j * 28;
        poly(
          [-543, y, -46 + 149 * Math.cos(j * 2), y - 48, -430, y + 7, -202, y - 19],
          j % 2 ? '#060f1a' : '#14302f',
        );
      }
      slash(0, -7, 407, -0.42 + t * 0.06, -29, 34, c);
    } else if (id === 3) {
      for (let j = 0; j < 4; j++) crescent(0, -29, 174 + t * 40, (j * PI) / 2 + t * 6, c);
    } else if (id === 4) {
      for (let j = 0; j < 12; j++) petal(0, -22, 179 + 43 * Math.sin(7 * j), (j * PI) / 6 + t * 1.3, c);
      blossom(0, -28, 410, t, c, 1);
    } else if (id === 5) {
      for (let j = 1; j < 6; j++)
        facet(0, -32, 69 * j, 6, PI / 6, null, j % 2 ? c.accent : c.tint, j % 2 ? 5 : 1.7);
      for (let j of [-1, 1]) line([j * 66, -52, j * 236, -52, j * 286, 8, j * 620, 8], c.light, 4);
    } else if (id === 6) {
      shine(0, -74, 273, c.accent, 0.81);
      oval(0, -74, 155, 155, '#030414', c.tint, 5);
      crescent(0, -74, 174, 1 + t * 3, c);
    } else if (id === 7) {
      for (let j = -5; j <= 5; j++) crystal(j * 86, 106, 50, 85 + (Math.abs(j) % 3) * 82 + t * 75);
    } else if (id === 8) {
      for (let j of [-1, 1]) {
        g.save();
        g.globalAlpha = k * 0.43;
        sprite(8, j === 1 ? 26 : 25, j * 236, 82, -j, 1.25);
        g.restore();
        bolt(j * 204, -265, j * 120, 105, c, tick * 0.33);
      }
    } else if (id === 9) {
      orbit(0, -23, 218, t, c, true);
      orbit(0, -23, 160, -t * 2, c, true);
      for (let j of [-1, 1]) facet(j * 219, -28, 42, 4, 0, c.dark, c.light, 4);
    } else {
      orbit(0, -37, 211, t * 1.5, c, true);
      oval(0, -37, 104, 104, '#0e072b', c.tint, 3);
      for (let j = 0; j < 6; j++) {
        g.save();
        g.translate(0, -37);
        g.rotate((j * PI) / 3 + t * 2.3);
        star(173, 0, 39, c.light, 4, 0.21, j);
        g.restore();
      }
    }
    g.restore();
  }
}

function actor(f) {
  const p = FIGHTERS[f.id],
    pose = poseOf(f);
  g.save();
  if (!soft() && f.inv && f.down < 5 && !f.atk && anim % 5 < 2 && state === 'play') g.globalAlpha = 0.77;
  let dy = pose === 0 ? Math.sin(anim * 0.136 + f.i * 1.9) * 1.65 : 0;
  if (f.energy >= 100) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    shine(f.x, -f.y - 114, 147, p.accent, 0.23 + 0.08 * Math.sin(anim * 0.17));
    g.restore();
  }
  if (f.roll) {
    let a = (21 - f.roll) / 21;
    g.save();
    g.translate(f.x, -90 - Math.sin(a * PI) * 18);
    g.rotate(f.rollDir * tau * a);
    sprite(f.id, f.id === 3 || f.id === 12 ? 29 : 11, 0, 75, f.dir, 0.86, false);
    g.restore();
  } else if (f.airHurt && state === 'play') {
    g.save();
    g.translate(f.x, -f.y - 101);
    g.rotate(-f.dir * (f.slam ? 0.92 : clamp(0.24 - f.vy * 0.024, 0.09, 0.65)));
    sprite(f.id, pose, 0, 101, f.dir, 1, f.flash > 0);
    g.restore();
  } else sprite(f.id, pose, f.x, -f.y + dy + attackOffset(f), f.dir, 1, f.flash > 0);
  if (pads[f.i].charge?.level >= 10) energyFX(f, p);
  if (f.parry) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    oval(f.x + 42 * f.dir, -105, 60, 122, null, ice, 5);
    g.restore();
  }
  g.restore();
  if (f.block) {
    let x = f.x + 61 * f.dir;
    g.save();
    g.translate(x, -116);
    g.scale(f.dir, 1);
    g.globalAlpha = f.guardstun ? 0.8 : 0.34;
    g.beginPath();
    g.ellipse(0, 0, 48, 103, 0, -1.42, 1.42);
    g.strokeStyle = ice;
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = '#77dfff42';
    g.fill();
    g.restore();
    box(f.x - 50, -246, 100, 8, ink);
    box(f.x - 48, -244, f.guard * 0.96, 4, f.guard < 25 ? '#ff5421' : ice);
  }
  bodyFx(f);
}
function arena() {
  g.save();
  if (!soft() && shake > 0.5)
    g.translate(Math.sin(anim * 2.3) * shake * 0.72, Math.cos(anim * 1.37) * shake * 0.37);
  stageBack(stageScene(), true);
  box(-16, -15, W + 32, 193, grad(0, 0, 0, 173, '#05071ee3', '#05102400'));
  box(-18, 395, W + 36, 234, grad(0, 391, 0, 624, '#04051d00', '#020722bc'));
  if (superCut > 0) box(0, 0, W, H, '#00031499');
  impactLens();
  g.save();
  g.translate(M, floorY);
  g.scale(zoom, zoom);
  g.translate(-camX, 0);
  if (!lowFx()) grandStage();
  groundLight();
  for (let f of fs) {
    let sh = 1 - f.y * 0.0022;
    oval(f.x, 2, 100 * sh, 14 * sh, '#03081c72');
    oval(f.x, 0, 70 * sh, 9 * sh, '#03081cab');
  }
  for (let t of trail) {
    g.save();
    g.globalAlpha = t.life * (soft() ? 0.022 : 0.038);
    sprite(t.id, t.pose, t.x, -t.y, t.dir);
    g.restore();
  }
  let front = fs[1].atk || fs[1].y > 0 ? 1 : 0;
  actor(fs[1 - front]);
  actor(fs[front]);
  for (let b of bullets) if (!b.delay) paintShot(b);
  paintTraces();
  renderFx();
  g.restore();
  g.restore();
  if (!soft() && blink > 0.012) {
    g.save();
    g.globalAlpha = blink * 0.48;
    box(0, 0, W, H, '#fffce0');
    g.restore();
  }
}
