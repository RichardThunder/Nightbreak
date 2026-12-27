// Positional cues belong to the simulation. Even the reduced-effects setting shows
// traps, arming times, the path of a projectile and every live hitbox.
function printPaw(x, y, r, turn, color) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(r / 25, r / 25);
  oval(0, 8, 15, 12, color);
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate((i - 1.5) * 11, i === 1 || i === 2 ? -13 : -5);
    g.rotate((i - 1.5) * 0.24);
    oval(0, 0, 4.7, 7, color);
    g.restore();
  }
  g.restore();
}
function policeShield(x, y, r, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(r / 80, r / 80);
  const pts = [0, -80, 64, -58, 60, 8, 47, 38, 0, 77, -47, 38, -60, 8, -64, -58];
  poly(pts, grad(0, -80, 0, 80, '#8efaff88', '#135acf88', '#06295699'), '#d9fbff', 3);
  g.scale(0.85, 0.85);
  poly(pts, null, '#47eaff', 2);
  star(0, -7, 43, '#fff6b8', 5, 0.47, -PI / 2);
  star(0, -7, 30, '#ffd140', 5, 0.47, -PI / 2);
  g.restore();
}
function cordonTape(x, y, w, h, ang) {
  g.save();
  g.translate(x, y);
  g.rotate(ang);
  box(-w / 2, -h / 2, w, h, '#ffcd42');
  for (let i = 0; i < w - 18; i += h * 1.35) {
    const z = -w / 2 + i;
    poly([z, h / 2, z + h * 0.5, -h / 2, z + h * 1.09, -h / 2, z + h * 0.59, h / 2], '#081624');
  }
  line([-w / 2, -h / 2, w / 2, -h / 2], '#fff4ce', 1.6);
  g.restore();
}
function catBell(x, y, r, t) {
  g.save();
  g.translate(x, y);
  g.rotate(t);
  g.scale(r / 26, r / 26);
  shine(0, 0, 59, '#ffce44', 0.77);
  for (const d of [-1, 1])
    poly([0, -24, d * 33, -36, d * 22, -20, d * 26, -12, 0, -24], '#18d4bd', '#edffff', 2);
  oval(0, 0, 25, 25, grad(-13, -18, 20, 16, '#fffef3', '#ffd935', '#e97d09'), '#fffdd0', 2);
  oval(0, 9, 5, 5, '#632d12');
  line([0, 10, 0, 24], '#632d12', 3);
  line([-24, -3, 0, -1, 24, -3], '#a85e0d', 5);
  line([-24, -6, 0, -4, 24, -6], '#fff8c4', 3);
  star(-11, -15, 11, '#ffffff');
  g.restore();
}
function reticle(x, y, r, u, c) {
  oval(x, y, r, r * 0.18, c.accent + '44', c.tint, 2);
  oval(x, y, r * (1 - u) + 4, (r * (1 - u) + 4) * 0.18, null, c.light, 2.4);
  for (const d of [-1, 1]) line([x + d * (r + 12), y, x + d * (r - 8), y], c.light, 3);
}
// Paint using local coordinates, with the projectile travelling toward positive X.
function weaponShot(s, c, t) {
  const phase = s.pattern,
    a = s.age,
    progress = clamp(a / (s.arm || 1), 0, 1);
  switch (phase) {
    case 'furnace':
      g.rotate(-0.27);
      fireTail(2, -6, 59, t, c);
      poly([-65, 12, 44, 32, -105, 36, -156, 31], grad(-145, 0, 27, 0, '#ff430000', '#ff5625', '#ffffae'));
      break;
    case 'cinder':
      reticle(0, 16, 43, progress, c);
      if (a >= s.arm) {
        g.rotate(-PI / 2);
        fireTail(-12, 0, 23 + 9 * Math.sin(a), t, c);
      } else for (let j = 0; j < 4; j++) star(j * 18 - 27, 12 - 22 * progress * Math.sin(j), 4, c.tint);
      break;
    case 'storm':
      if (a < s.arm) {
        reticle(0, 101, s.radius, progress, c);
        line([0, 101, 0, -278], c.tint + '77', 1 + progress * 2);
        if (!s.part)
          for (const d of [-1, 1])
            poly([0, 50 + 34 * progress, d * 11, 29 + 34 * progress, 0, 37 + 34 * progress], c.light);
      }
      break;
    case 'rain':
      if (a < s.arm) reticle(s.drift * 11 * s.dir, 324, 41, progress, c);
      g.rotate(-Math.atan2(s.drift * s.dir, 19));
      g.globalAlpha *= 0.46 + 0.54 * progress;
      poly(
        [-8, -61, 0, -161, 8, -61, 7, 29, 0, 78, -7, 29],
        grad(0, -161, 0, 71, '#10ffff00', c.dark, c.tint, c.light),
      );
      line([-26, -38, 0, -32, 26, -38], c.light, 3);
      line([0, -66, 0, -34], gold, 5);
      line([0, -28, 0, 69], c.light, 2);
      star(0, 30, 18, '#ffffff', 4, 0.13);
      break;
    case 'wheel':
      g.rotate(a * 0.28);
      oval(0, 0, 37, 37, c.dark, c.light, 2);
      for (let j = 0; j < 8; j++) {
        g.rotate(PI / 4);
        poly([29, -22, 58, 8, 33, 3, 14, 0], c.tint, c.light, 1.3);
      }
      printPaw(0, 0, 24, 0, c.light);
      break;
    case 'lotus':
      reticle(0, 50, 80, progress, c);
      line([0, 44, -6, 27, 0, 6], '#65fdce', 4);
      blossom(0, 4, (s.flower ? 107 : 35) + 5 * Math.sin(t * 4), t, c, 0.65 + progress * 0.35);
      if (s.flower) star(0, 0, 68, c.light, 5, 0.3, t);
      break;
    case 'slug':
      poly(
        [-169, -24, 0, -16, 67, 0, 0, 16, -169, 24],
        grad(-169, 0, 20, 0, c.accent + '00', c.accent, c.light),
      );
      for (let j = 0; j < 4; j++) oval(4 - j * 28, 0, 10, 22 + 8 * j, null, c.tint, 3);
      poly([-45, -11, 28, -10, 57, 0, 28, 10, -45, 11], c.dark, c.light, 3);
      line([-40, 0, 37, 0], c.light, 6);
      break;
    case 'hook': {
      const dx = (s.owner.x - s.x) * s.dir;
      const n = Math.min(27, Math.floor(Math.abs(dx) / 16));
      for (let j = 0; j < n; j++)
        oval(
          (j * dx) / n,
          Math.sin((j / n) * PI) * 18,
          10,
          3 + (j % 2) * 2,
          null,
          j % 2 ? c.tint : c.light,
          2,
        );
      crescent(0, 0, 56, t * 4, c);
      crescent(0, 0, 56, t * 4 + PI, c);
      break;
    }
    case 'wall':
      for (let j = -1; j < 2; j++)
        crystal(j * 25, 89, 29, Math.min(1, 0.2 + a * 0.102) * (215 - Math.abs(j) * 63), 'ice');
      if (s.life < 22) line([-7, -94, 8, -51, -7, -24, 11, 19, 4, 42, 18, 71], c.light, 3);
      break;
    case 'shard':
      g.rotate(PI / 2);
      crystal(0, 30, 13, 91, 'ice');
      break;
    case 'fan':
      slash(-31, 0, 51, 0, 0, 3, c);
      g.rotate(a * 0.42 + s.part);
      for (let j = 0; j < 4; j++) {
        g.rotate(PI / 2);
        poly([-6, -5, 9, -35, 7, -6, 0, 5], c.dark, c.light, 2);
      }
      oval(0, 0, 6, 6, '#16244c', gold, 2);
      break;
    case 'bellwave':
      oval(0, 21, 59, 10, c.dark + '66', c.tint, 2);
      for (let j = 0; j < 3; j++) {
        const r = 34 + j * 15;
        g.beginPath();
        g.ellipse(-j * 14, 22, r * 0.65, r, 0, -PI, -0.02);
        g.strokeStyle = j % 2 ? c.light : c.tint;
        g.lineWidth = 3.5;
        g.stroke();
      }
      for (let j = 0; j < 6; j++)
        facet(-j * 15, 14 - 25 * Math.sin(a * 0.23 + j) ** 2, 9 - j, 4, j + t, '#633c34', c.tint, 1);
      break;
    case 'binary':
      if (a < s.arm) {
        const ox = (s.owner.x - s.x) * s.dir,
          oy = s.y - s.owner.y - 136;
        oval(ox, oy, 122, 91, null, c.tint + '66', 1.4);
      } else slash(-61, 0, 92, 0, 0, 16, c);
      orbit(0, 0, 37, t * 2, c, true);
      star(0, 0, 31, c.light, 5, 0.39, a * 0.13);
      break;
    case 'cordon':
      reticle(0, 53, 61, progress, c);
      g.globalAlpha *= 0.46 + progress * 0.54;
      for (const d of [-1, 1]) {
        const col = d === -1 ? '#467eff' : '#ff4262',
          x = d * 58;
        line([x, 51, x, -40 * progress], c.dark, 8);
        line([x, 51, x, -40 * progress], col, 3);
        shine(x, -40 * progress, 37, col, 0.84);
        oval(x, -40 * progress, 7, 7, c.light, col, 3);
      }
      cordonTape(0, 38 - 44 * progress, 118, 15, -0.09);
      if (a >= s.arm) bolt(-58, -26, 58, -26, c, a, 0.43);
      break;
    case 'barrier': {
      const col = s.part ? '#ff466e' : '#31b5ff';
      for (let d = -1; d <= 1; d++)
        poly([-43, 46 * d - 24, 20, 46 * d, -43, 46 * d + 24, -25, 46 * d], col, c.light, 2);
      policeShield(-12, 0, 36);
      break;
    }
    case 'chime':
      for (let j = 1; j <= 4; j++)
        oval(-j * 17, j * s.vy + 0.65 * j * j, 5, 14 + j * 3, null, j % 2 ? c.tint : c.light, 2.1);
      catBell(0, 0, 28, Math.sin(t * 6) * 0.65);
      break;
    default:
      if (s.skin === 11) {
        for (let j = 0; j < 3; j++) {
          const x = j * 22 - 32;
          line([x - 17, -26, x + 5, 0, x - 17, 26], j === 2 ? '#ff5876' : c.tint, 7);
          line([x - 17, -26, x + 5, 0, x - 17, 26], c.light, 2);
        }
      } else if (s.skin === 12) catBell(0, 0, 21, Math.sin(t * 4) * 0.42);
      else return false;
  }
  return true;
}
function impactDetail(q, u, c) {
  const v = 1 - u,
    id = q.id,
    k = q.type;
  if (k === 'thunder') {
    const x = 42 * Math.sin(q.x);
    bolt(x, -425, 0, 0, c, q.life, 1.66);
    if (!lowFx()) for (let d of [-1, 1]) bolt(d * 27, -210, d * (56 + u * 50), -16, c, q.life + d, 0.56);
    oval(0, 0, 30 + 116 * u, 8 + 17 * u, c.tint + '42', c.light, 3);
  } else if (k === 'muzzle') {
    for (let i = 0; i < 3; i++)
      oval(34 * u - i * 20, 0, 23 + u * 17, 29 + u * 46, null, i === 1 ? c.tint : c.light, 4 * v);
  } else if (k === 'shatter') {
    for (let j = 0; j < 13; j++) {
      g.rotate(tau / 13);
      crystal(0, -45 - u * 64, 8, 31 * v + 8, 'ice');
    }
  } else if (k === 'paw') {
    printPaw(18 * u, -20 * u, 19 + 18 * u, 0.27, c.light);
  } else if (k === 'ring' || k === 'ringMark') {
    for (let j = 1; j <= 3; j++)
      oval(0, 0, 10 + u * 42 * j, 6 + u * 26 * j, null, j % 2 ? '#fff5b4' : '#50ffdb', 3.5 * v);
    if (k === 'ring') printPaw(0, 0, 39 * v, 0.24, c.light);
  } else if (k === 'badge') {
    policeShield(0, 0, 46 + 76 * u);
    for (let d of [-1, 1]) bolt(0, -60, d * 78, 31, c, u * 9, 0.5);
  } else if (k === 'slash' && id === 11) {
    const rising = q.pose === 27 || q.pose === 7,
      sweep = q.height < 82;
    const overhead = [26, 31].includes(q.pose),
      thrust = [5, 6, 13, 25].includes(q.pose);
    const x = q.range * (0.5 + 0.13 * u),
      y = -q.height;
    const red = q.part % 2 === 1 || overhead,
      col = red ? '#ff4669' : c.tint;
    g.translate(x, y);
    if (thrust) {
      poly(
        [-131, -19, 71 + u * 47, 0, -131, 19, -68, 0],
        grad(-105, 0, 83, 0, col + '00', col + '97', c.light),
      );
      for (let j = 0; j < 3; j++) {
        const a = 26 + j * 28 + 43 * u;
        line([a - 18, -21, a, 0, a - 18, 21], j === 2 ? c.light : col, 4);
      }
    } else {
      const w = overhead ? 1.18 : rising ? -1.07 : sweep ? -0.09 : -0.51;
      const accent = red ? { ...c, accent: col, dark: '#781630' } : c;
      slash(-12, 18, 114, w, sweep ? 18 : -44, 25, accent);
      slash(4, -3, 106, w, sweep ? 14 : -42, 5, accent);
      star(76 * Math.cos(w), 76 * Math.sin(w), 28 * v, col, 6, 0.22);
    }
    if (q.heroic || q.final) bolt(-38, 9, 83, -12, c, q.life, 0.59);
  } else if (k === 'slash' && id === 12) {
    g.translate(q.range * (0.43 + 0.17 * u), -q.height);
    if (q.pose === 10 || q.move === 'kick') {
      g.rotate(-0.08);
      for (let j = 0; j < 11; j++) {
        const x = -103 + j * 21,
          y = 22 - 24 * (x / 120) ** 2;
        line([x - 17, y - 5, x + 6, y], j % 2 ? '#fff3da' : '#ffb914', 18 - j * 0.7);
      }
      slash(-11, -9, 131, 0, 34, 11, c);
    } else if (q.pose === 29 || q.pose === 9) {
      for (let j = 0; j < 2; j++) crescent(0, 0, 64 + 43 * u, u * PI + PI * j, c);
    } else {
      const tilt = q.pose === 27 || q.pose === 7 ? -1.11 : q.pose === 31 ? 0.74 : q.part % 2 ? 0.54 : -0.41;
      for (let j = -1; j < 2; j++) slash(6 * j, 21 * j, 85 + j * 16, tilt, -22, 9, c);
      if (q.final) printPaw(46, -8, 40 * v, 0.27, '#fffada');
    }
  } else if (k === 'hit' && id === 11) {
    for (let i = 0; i < 2; i++) {
      const d = i ? -1 : 1;
      poly([0, -6, 122 * v * d, -29 * d, 0, 7], i ? '#fb2242' : '#37bcff');
    }
    star(0, 0, 48 * v, c.light, 8, 0.25);
  } else if (k === 'hit' && id === 12) {
    for (let j = 0; j < 3; j++)
      star(
        10 + (j - 1) * 74 * u,
        -42 * u - 21 * Math.sin(j),
        18 * v,
        j === 1 ? '#8fffe3' : gold,
        4,
        0.32,
        j + u,
      );
  } else if (k === 'hit' && id === 8) {
    // Crossing kunai cuts stay distinct from the thunder fighter's lightning.
    for (let d of [-1, 1]) slash(0, 0, 95 + u * 28, d * 0.81, 0, 12 * v, c);
    facet(0, 0, 29 + u * 50, 4, u * 0.7, null, c.light, 3 * v);
  } else if (k === 'hit' && id === 3) {
    for (const d of [-1, 1]) {
      const y = d * (54 * v + 9);
      for (let j = -1; j < 2; j++)
        poly([j * 24 - 11, y, j * 24 + 11, y, j * 24, y - d * 28], c.light, c.tint, 1);
    }
  } else if ((k === 'spire' || k === 'floor') && id === 9) {
    for (let j = 0; j < 3; j++)
      oval(0, 0, 43 + u * 69 + j * 36, 13 + j * 6, null, j === 2 ? c.light : c.tint, 4 * v);
    for (let j = -4; j <= 4; j++) {
      const r = 14 + 6 * Math.cos(j * 2.7),
        h = (92 + 51 * Math.cos(j * 3.1)) * Math.sin(u * PI);
      facet(j * (22 + 20 * u), -h, r, 5, j + u * 4, '#844827', c.tint, 2);
    }
    for (const d of [-1, 1]) line([0, 2, d * 29, -36, d * 57, -33, d * 89, -80], c.light, 4 * v);
  } else if ((k === 'floor' || k === 'root') && id === 11) {
    for (let d of [-1, 1]) {
      const col = d === -1 ? '#ff3957' : '#4df0ff';
      oval(0, 0, 113 + 76 * u + d * 25, 22 + 16 * u + d * 6, null, col, 4 * v);
      poly([0, 0, d * (160 + u * 60), -51 * v, d * 77, -12 * v], col);
    }
  } else return false;
  return true;
}
function finisherBackdrop(id, t, c) {
  if (id === 11) {
    for (const d of [-1, 1]) {
      const col = d === -1 ? '#228eff' : '#ff3253';
      const x = d * 367,
        delta = Math.sin(t * 7) * 99;
      poly(
        [x, 109, x - d * (383 + delta), -354, x - d * (121 + delta), -354],
        grad(x, 100, x, -354, col + 'df', col + '04'),
      );
      shine(x, 65, 161, col, 0.83);
      cordonTape(0, -80 + d * (105 + 14 * Math.cos(t * 9)), 1320, 21, d * 0.18);
    }
    policeShield(0, -77, 137 + 9 * Math.sin(t * 8));
  } else {
    const spin = t * tau * 0.84;
    for (let j = 0; j < 9; j++) {
      const phi = spin + (j * tau) / 9;
      const x = 313 * Math.cos(phi),
        y = -70 + 137 * Math.sin(phi);
      shine(x, y, 69, j % 2 ? '#ffbe18' : '#28e5dc', 0.6);
      printPaw(x, y, 32 + 0.7 * j, phi + PI / 2, j % 2 ? '#ffdd88' : '#b8ffeb');
      star(x + 41, y - 15, 11, c.light);
    }
    for (const d of [-1, 1]) crescent(0, -69, 174, spin + (d * PI) / 2, c);
    catBell(0, -91, 68, 0.22 * Math.sin(t * 18));
  }
}
