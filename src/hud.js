function hud() {
  for (let i = 0; i < 2; i++) {
    let f = fs[i],
      p = FIGHTERS[f.id],
      side = i ? -1 : 1,
      offset = i ? W : 0;
    g.save();
    g.translate(offset, 0);
    g.scale(side, 1);
    let left = 107,
      right = M - 68,
      w = right - left;
    slab(68, 59, 88, 83, grad(50, 80, 138, 35, ink, p.dark, p.accent), '#daeaff', 17, 2.2);
    g.save();
    g.clip();
    head(f.id, 68, 61, 96, 88, 1);
    g.restore();
    slab((left + right) / 2, 60, w + 4, 30, '#090c1b', '#f5fbff', 12, 2);
    g.save();
    slab((left + right) / 2, 60, w - 3, 24, '#351831');
    g.clip();
    box(left - 7, 48, ((w + 12) * f.lag) / HP, 24, '#fc3352');
    box(
      left - 7,
      48,
      ((w + 12) * f.hp) / HP,
      24,
      grad(
        0,
        48,
        0,
        72,
        ...(f.hp <= HP * 0.24 ? ['#ffcc38', '#ff4620', '#c50022'] : ['#fffbac', '#ffcf19', '#fb801a']),
      ),
    );
    box(left - 7, 48, w + 14, 4, '#ffffff5a');
    for (let j = 1; j < 10; j++) slab(left + (w * j) / 10, 60, 1.4, 27, '#40204165', 11);
    g.restore();
    let ew = w - 126;
    slab(left + ew / 2, 88, ew, 14, ink, '#adb5d4', 7, 1.4);
    if (f.energy > 0)
      slab(
        left + ew * 0.005 * f.energy,
        88,
        Math.max(1, ew * 0.01 * f.energy - 3),
        9,
        f.energy === 100 ? gold : grad(left, 0, left + ew, 0, p.accent, p.tint),
        5,
      );
    for (let j = 0; j < 4; j++) slab(left + (ew * j) / 4, 88, 2, 11, ink, null, 4);
    if (!trial && !training)
      for (let j = 0; j < 2; j++) {
        let x = right - 15 - j * 28;
        poly(
          [x - 11, 90, x - 2, 81, x + 11, 81, x + 3, 98, x - 9, 98],
          score[i] > j ? gold : '#071531',
          score[i] > j ? milk : '#8f9dbe',
          1.6,
        );
      }
    g.restore();
    const xx = offset + side * (left + 28),
      align = i ? 'right' : 'left';
    txt(i ? (local ? '2P' : 'CPU') : '1P', xx, 28, 22, i ? ice : gold, align, 0.12, 4);
    txt(p.name, xx + side * (i ? 62 : 45), 28, 28, milk, align, 0.11, 4);
    if (i && !local)
      txt(training ? '练习' : levels[difficulty()], xx + side * 128, 29, 17, '#bfe9ff', align, 0.04, 4);
    if (trial)
      txt(
        i ? stageRules[run.index][0] : '第 ' + round + ' 关',
        offset + side * (right - 28),
        89,
        17,
        i ? ice : gold,
        'center',
        0.04,
        3,
      );
    txt(f.hp + ' / ' + HP, offset + side * (right - 8), 29, 19, milk, i ? 'left' : 'right', 0.05, 3);
    if (f.skillTTL && state === 'play') {
      const xp = offset + side * 170,
        y = f.combo >= 2 ? 219 : 142;
      g.save();
      g.globalAlpha = Math.min(1, f.skillTTL / 8);
      slab(
        xp,
        y,
        246,
        39,
        grad(xp - 115, y, xp + 115, y, '#040c2500', p.dark + 'ee', '#040c25eb', p.dark + 'ee', '#040c2500'),
        null,
        13,
      );
      txt(f.skill, xp, y, 24, p.light, 'center', 0.12, 4, 900, 232);
      g.restore();
    }
    txt(
      f.energy === 100 ? 'MAX' : f.energy + '',
      offset + side * (left + ew + 30),
      89,
      17,
      f.energy >= 25 ? gold : milk,
      'center',
      0.1,
      3,
    );
    if (f.combo >= 2 && f.comboLife && state === 'play') {
      let q = clamp(f.comboLife / 9, 0, 1);
      g.save();
      g.globalAlpha = q;
      let t = offset + side * 161;
      txt(f.combo, t, 147, 55, gold, 'center', 0.17, 7);
      txt('连击', t + side * 60, 146, 25, milk, 'center', 0.15, 5);
      txt('伤害  ' + f.damage, t + side * 23, 181, 20, ice, 'center', 0.07, 4);
      g.restore();
    }
  }
  poly([M - 68, 10, M + 68, 10, M + 46, 78, M + 24, 89, M - 24, 89, M - 46, 78], '#090e22f2', '#b3c2d8', 2);
  txt(
    training ? '∞' : Math.ceil(clock).toString().padStart(2, '0'),
    M,
    46,
    clock >= 100 && !training ? 42 : 52,
    clock < 11 ? '#ff6150' : milk,
    'center',
    0.07,
    3,
  );
  if (state === 'play' || state === 'intro') {
    slab(M, 110, 70, 34, '#07122ae3', '#a1b5d0', 8, 1.5);
    for (let j of [-1, 1]) box(M + j * 5 - 2, 102, 4, 16, milk);
    target(M, 112, 79, 49, () => pause());
  }
  liveGuide();
  if (tipLife > 0 && state === 'play') txt(tip, M, 171, 22, gold, 'center', 0, 4);
}
function controls() {
  const a = fs[0],
    charge = pads[0].charge;
  let x = stickX,
    y = stickY;
  g.save();
  const positions = fs.map((p) => M + (p.x - camX) * zoom);
  if (positions.some((v) => v < x + 153)) g.globalAlpha = 0.57;
  oval(x, y, 109, 109, '#030a21a6', '#e0f6ff85', 2.3);
  oval(x, y, 70, 70, '#14254077', '#c8eaff52', 2.5);
  let inp = playerInput(),
    d = [inp.x > 0, inp.low, inp.x < 0, held('up') || joy.dy < -33];
  for (let j = 0; j < 4; j++) {
    g.save();
    g.translate(x, y);
    g.rotate((j * PI) / 2);
    poly([94, 0, 76, -15, 76, 15], d[j] ? gold : '#eff8ffe0');
    g.restore();
  }
  let u = x + joy.dx * 0.78,
    v = y + joy.dy * 0.78;
  if (joy.id === null) {
    u += inp.x * 40;
    v += inp.low ? 38 : d[3] ? -38 : 0;
  }
  oval(u, v, 45, 45, grad(u, v - 41, u, v + 42, '#829cc5e5', '#233453ed', '#142642f0'), '#e7faffd4', 2);
  oval(u, v, 35, 35, null, '#a1c1e17a', 1.6);
  oval(u, v, 9, 9, '#d5e5ffbb');
  for (let [k, c, b, r, t, color] of buttons()) {
    g.globalAlpha = positions.some((v) => Math.abs(v - c) < 135 && b < 460) ? 0.56 : 1;
    const under = hasPressure(a);
    const readyMove = ['P', 'K', 'Q'].includes(k) ? (charge?.key === k ? charge.skill : readMotion(k)) : '';
    let push = held(k) || pads[0].pulses[k] > anim,
      breakReady = under && a.energy >= BREAK_COST && !a.burstCD,
      full = (k === 'U' && a.energy === 100) || (k === 'E' && breakReady);
    let meter =
      k === 'U'
        ? a.energy / 100
        : k === 'Q'
          ? 1 - a.fired / waveCooldown(a.id)
          : k === 'E'
            ? under
              ? a.burstCD
                ? 1 - a.burstCD / 240
                : Math.min(1, a.energy / BREAK_COST)
              : 1 - a.rollCD / (hasBoon('wind') ? 33 : 54)
            : 1;
    if (charge && charge.key === k && charge.level > 7) {
      meter = charge.level / chargeTime(a);
      full = meter === 1;
    }
    if (k === 'E' && under) t = '解';
    if (full) shine(c, b, r + 27, '#ffb700', 0.7 + 0.25 * Math.sin(anim * 0.2));
    if (push) r -= 4;
    oval(c, b + 3, r + 1, r + 1, '#02061baf', '#030517a8', 3);
    oval(
      c,
      b,
      r,
      r,
      full
        ? grad(c, b - r, c, b + r, '#fff599', '#ffc119', '#ff8415')
        : push
          ? color
          : grad(c, b - r, c, b + r, color + '80', '#0a1830dd', '#03122bc9'),
      meter < 1 ? '#b3d6ed66' : color,
      3,
    );
    if (meter < 1) {
      g.beginPath();
      g.arc(c, b, r, -PI / 2, clamp(meter, 0, 1) * tau - PI / 2);
      g.lineWidth = 5;
      g.strokeStyle = color;
      g.stroke();
    }
    oval(c, b, r - 7, r - 7, null, push || full ? '#44251983' : color + '73', 1.6);
    txt(
      t,
      c,
      b - (readyMove ? 10 : k === 'U' && !full ? 6 : 1),
      r * (readyMove ? 0.57 : 0.78),
      full || push ? ink : meter < 1 ? '#c3ccd9' : milk,
      'center',
      0.08,
      push || full ? 0 : 3,
      900,
    );
    if (readyMove && (!charge || charge.level < 10)) {
      const si = readyMove === 'nova' ? 7 : slots.indexOf(readyMove);
      txt(specs[a.id][si][0], c, b + 17, 17, full || push ? ink : milk, 'center', 0.04, 2, 850, r * 1.73);
    }
    if (k === 'E' && under)
      txt(
        a.burstCD ? Math.ceil(a.burstCD / 60) + 's' : '35',
        c,
        b + 25,
        14,
        full ? ink : gold,
        'center',
        0,
        full ? 0 : 3,
      );
    if (k === 'U' && !full) txt(a.energy + '%', c, b + 25, 16, color, 'center', 0.08, 3);
  }
  g.restore();
}
function banner(t, sub, z = 78, c = gold) {
  let w = Math.min(615, W * 0.6);
  slab(
    M,
    281,
    w,
    121,
    grad(M - w / 2, 0, M + w / 2, 0, '#03092100', '#070a1bdc', '#070a1bf2', '#070a1bdc', '#03092100'),
    35,
  );
  slab(M, 218, w * 0.68, 3, grad(M - w * 0.34, 0, M + w * 0.34, 0, '#ffc64c00', c, '#ffc64c00'));
  txt(t, M, sub ? 263 : 277, z, c, 'center', 0.15, 7);
  if (sub) txt(sub, M, 323, 23, milk, 'center', 0.08, 4);
}
function superScreen() {
  const f = fs[superOwner],
    p = FIGHTERS[f.id],
    d = f.i ? -1 : 1;
  let xx = soft() ? M : M + Math.max(0, superCut - 23) * d * -61 - Math.max(0, 6 - superCut) * -d * 62;
  g.save();
  g.translate(xx, 0);
  slab(0, 256, W + 830, 138, grad(0, 190, 0, 330, p.dark, '#050a1d', p.dark), p.accent, 40, 3);
  g.save();
  g.clip();
  for (let j = 0; j < 25; j++) {
    let xx = ((j * 151 + anim * 37) % 2000) - 1000;
    slab(xx * d, 193 + ((j * 67) % 135), 119 + j * 7, 1 + (j % 3), p.accent + '68', 25);
  }
  head(f.id, -d * 231, 273, 268, 235, d);
  g.restore();
  txt(p.ult, d * 101, 251, 63, milk, 'center', 0.17, 7);
  txt(f.atk && f.atk.n === 'nova' ? '超  必  杀' : '必  杀  技', d * 97, 303, 21, p.tint, 'center', 0.08, 3);
  g.restore();
}
const commandsList = ['P', 'K', 'G', 'Q', 'U', 'E'],
  commandNames = ['拳', '腿', '防', '气', '绝', '闪'];
function keyboardBar() {
  const bw = Math.min(W - 52, 1140),
    w = local ? bw / 2 : bw;

  for (let i = 0; i < (local ? 2 : 1); i++) {
    const f = fs[i],
      pad = pads[i],
      left = M - bw / 2 + i * w,
      accent = i ? ice : gold;
    const row = keyLabels(i),
      keys = row.slice(4),
      start = local ? 117 : 195;
    let y = 550,
      spacing = (w - start - (local ? 8 : 90)) / 6;
    if (local) txt(i + 1 + 'P', left + 16, y, 18, accent, 'left', 0.1);
    txt(
      row.slice(0, 4).join(''),
      left + (local ? 80 : 62),
      y,
      local ? 17 : 20,
      accent,
      'center',
      0,
      0,
      800,
      local ? 74 : 109,
    );
    if (!local) txt('移动', left + 136, y, 18, milk);
    for (let j = 0; j < 6; j++) {
      let x = left + start + (j + 0.5) * spacing,
        k = commandsList[j],
        pressed = held(k, i) || pad.pulses[k] > anim;
      const ready =
        (k === 'U' && f.energy === 100) ||
        (k === 'E' && hasPressure(f) && !f.burstCD && f.energy >= BREAK_COST);
      let cooldown = k === 'Q' ? f.fired : k === 'E' ? (hasPressure(f) ? f.burstCD : f.rollCD) : 0;
      let col = ready ? gold : cooldown ? '#8396b7' : '#dbeaff';
      const kx = x - (local ? 12 : 21);
      slab(
        kx,
        y,
        local ? 27 : 36,
        local ? 30 : 34,
        pressed ? accent : ready ? '#653816' : '#14213b',
        pressed ? milk : col,
        5,
        1.2,
      );
      txt(keys[j], kx, y, 19, pressed ? ink : col, 'center', 0.03, 0, 800, local ? 24 : 32);
      txt(
        k === 'E' && hasPressure(f) ? '解' : commandNames[j],
        x + (local ? 15 : 23),
        y,
        local ? 16 : 20,
        pressed ? accent : col,
      );
      if (cooldown) txt((cooldown / 60).toFixed(1), kx, y + 27, 14, ice);
      if (pad.charge?.key === k) box(kx - 14, y + 19, (28 * pad.charge.level) / chargeTime(f), 3, accent);
    }
    if (!local) {
      slab(W * 0.5 + bw / 2 - 28, y, 78, 37, '#111f39', '#748aaa', 8, 1.4);
      txt('出招表', W * 0.5 + bw / 2 - 28, y, 17);
      target(W * 0.5 + bw / 2 - 28, y, 89, 55, help);
    }
  }
}
function liveGuide() {
  if (state !== 'play') return;
  const touch = showTouch(),
    f = fs[0],
    log = pads[0].log;
  if (!training && !touch) {
    // The starter combo and directional special follow the two fighters independently.
    const span = Math.min(W - 52, 1140);
    for (let i = 0; i < (local ? 2 : 1); i++) {
      if (!local && log.length && anim - log[log.length - 1].at < 75) continue;
      const a = fs[i],
        x = local ? M + ((i ? 1 : -1) * span) / 4 : M,
        y = 493;
      const combo = moveKeys(routes[a.id][0], i),
        special = pcKeys('→气', i, a.dir).join(' · ');
      const w = Math.min(local ? span / 2 - 23 : 603, 540);
      slab(x, y, w, 35, '#050d23ca', '#92b5e63d', 6, 1);
      const color = i ? ice : gold;
      txt(routes[a.id][1] + '   ' + combo, x - w * 0.239, y, 17, color, 'center', 0, 0, 800, w * 0.45);
      line([x, y - 9, x, y + 9], '#779ccd99', 1);
      txt(specs[a.id][4][0] + '   ' + special, x + w * 0.24, y, 17, milk, 'center', 0, 0, 740, w * 0.44);
    }
  }
  if (training) {
    const [name, hint] = lessons()[lesson],
      done = lessonDone;
    const color = done ? '#72ffd0' : gold;
    const x = touch ? M - 109 : M,
      w = touch ? Math.min(415, W - 750) : Math.min(W - 410, 640);
    let y = touch ? 526 : 483;
    slab(x, y, w, touch ? 72 : 67, '#04112af2', '#7497c6bb', 10, 1.5);
    const cleared = lesson && record.lessons & (1 << lesson);
    txt(
      (lesson ? lesson + ' / 7   ' : '') + (done ? '✓  ' + name + '  完成' : name + (cleared ? '  ✓' : '')),
      x,
      y - 13,
      19,
      color,
      'center',
      0.04,
      0,
      900,
      w - 78,
    );
    if (lesson === 2 || (!lesson && !dummyMode)) {
      const code = routes[f.id][0],
        prefix = f.atk?.route || '';
      const progress = f.atk?.n === 'tech' ? 3 : code.startsWith(prefix) ? prefix.length : 0;
      const label = lesson ? '近身连按' : routes[f.id][1],
        start = x + (w < 300 ? -5 : 8);
      txt(label, start - 14, y + 14, 17, paper, 'right', 0, 0, 700, w / 2 - 44);
      for (let j = 0; j < 3; j++) {
        const active = j < progress;
        slab(
          start + 15 + j * 37,
          y + 14,
          31,
          23,
          active ? gold : '#182e4f',
          active ? gold : progress === j ? ice : '#7793ae',
          4,
          1,
        );
        txt(moveKeys(code[j]), start + 15 + j * 37, y + 14, 16, active ? ink : milk);
      }
    } else txt(hint, x, y + 14, 17, paper, 'center', 0, 0, 700, w - 44);
    for (let d of [-1, 1]) {
      let u = x + (w / 2 - 26) * d;
      chevron(u, y - 12, d, 8, done ? gold : ice, 3);
      target(u, y, 58, 66, () => setLesson(lesson + d));
    }
    const bx = touch ? x : M - w / 2 - 104,
      by = touch ? 455 : y;
    for (let i = 0; i < 2; i++) {
      let xx = bx + (i - 0.5) * 86;
      slab(xx, by, 79, 43, '#0a1a34ef', '#93b0cc', 8, 1.3);
      txt(i ? '复位' : ['木桩', '连拳', '气功'][dummyMode], xx, by, 18, i ? milk : ice);
      target(xx, by, 85, 49, i ? resetDrill : changeDummy);
    }
    if (!touch)
      txt(done ? 'N  下一项' : 'N  切换目标', M + w / 2 + 103, y, 18, done ? gold : ice, 'center', 0, 3);
  }
  if (!local && log.length && anim - log[log.length - 1].at < 75 && (!training || !touch)) {
    let data = log
        .map((b) => b.glyph)
        .join('')
        .slice(-8),
      x = touch ? M - 109 : M,
      y = training ? 418 : touch ? 545 : 483;
    slab(x, y, Math.max(98, 24 * data.length + 32), 36, '#041127dc', '#7da4cc80', 9, 1);
    if (touch) directions(data, x, y, 1, 19);
    else drawKeySequence(data, x, y, 1, 24 * data.length + 15, 0);
  }
}
