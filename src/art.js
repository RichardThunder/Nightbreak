// Paint in a 600-unit, landscape coordinate system, independent of pixel density.
const gold = '#ffd638',
  milk = '#fff9e9',
  ice = '#68ebff',
  ink = '#080f21',
  paper = '#ecf7ff';
function grad(x, y, u, v, ...colors) {
  let c = g.createLinearGradient(x, y, u, v);
  colors.forEach((z, i) => c.addColorStop(i / (colors.length - 1), z));
  return c;
}
function box(x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
function path(v) {
  g.beginPath();
  g.moveTo(v[0], v[1]);
  for (let i = 2; i < v.length; i += 2) g.lineTo(v[i], v[i + 1]);
}
function poly(v, c, line, w = 2) {
  path(v);
  g.closePath();
  if (c) {
    g.fillStyle = c;
    g.fill();
  }
  if (line) {
    g.lineWidth = w;
    g.strokeStyle = line;
    g.stroke();
  }
}
function line(v, c, w = 2) {
  path(v);
  g.strokeStyle = c;
  g.lineWidth = w;
  g.stroke();
}
function oval(x, y, r, t, c, s, w = 1) {
  g.beginPath();
  g.ellipse(x, y, r, t, 0, 0, tau);
  if (c) {
    g.fillStyle = c;
    g.fill();
  }
  if (s) {
    g.strokeStyle = s;
    g.lineWidth = w;
    g.stroke();
  }
}
function shine(x, y, r, c, a = 1) {
  g.save();
  g.globalAlpha *= a;
  let k = g.createRadialGradient(x, y, 0, x, y, r);
  k.addColorStop(0, c);
  k.addColorStop(1, c + '00');
  box(x - r, y - r, r * 2, r * 2, k);
  g.restore();
}
function slab(x, y, w, h, c, edge, slant = 11, b = 2) {
  if (typeof edge === 'number') {
    slant = edge;
    edge = null;
  }
  let a = w * 0.5,
    d = h * 0.5,
    s = slant * 0.5;
  poly([x - a + s, y - d, x + a + s, y - d, x + a - s, y + d, x - a - s, y + d], c, edge, b);
}
function txt(t, x, y, z = 24, c = milk, align = 'center', ital = 0, stroke = 0, bold = 900, limit = 2000) {
  g.save();
  g.translate(x, y);
  g.transform(1, 0, -ital, 1, 0, 0);
  g.font = bold + ' ' + z + 'px Arial,"Noto Sans CJK SC","Microsoft Yahei",sans-serif';
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  if (stroke) {
    g.lineWidth = stroke;
    g.strokeStyle = '#05081b';
    g.strokeText(t, 0, 0, limit);
  }
  g.fillStyle = c;
  g.fillText(t, 0, 0, limit);
  g.restore();
}
function chevron(x, y, d, size, c, w = 3) {
  line([x - d * size * 0.5, y - size, x + d * size * 0.5, y, x - d * size * 0.5, y + size], c, w);
}
function flashBtn(x, y, w, h, t, fn, primary = true) {
  let fc = primary ? ink : milk;
  slab(x - 1, y + 5, w, h, primary ? '#ae3812' : '#030513', null, 18);
  slab(
    x,
    y,
    w,
    h,
    primary
      ? grad(x, y - h / 2, x, y + h / 2, '#fff581', '#ffce21', '#ff9e15')
      : grad(x, y - h / 2, x, y + h / 2, '#1f3153', '#101932'),
    primary ? '#ffe895' : '#7991b7',
    18,
    2,
  );
  if (primary) {
    let pos = ((anim % 168) / 168) * (w + 130) - w / 2 - 70;
    if (Math.abs(pos) < w / 2 - 34) slab(x + pos, y, 24, h - 4, '#ffffff35', 29);
    for (let i = 0; i < 3; i++) slab(x - w / 2 + 15 + i * 9, y, 5, h - 16, '#ce601582', 12);
    for (let i = 0; i < 2; i++) chevron(x + w / 2 - 38 + i * 12, y, 1, 11, '#391d0c', 5);
  }
  txt(
    t,
    x,
    y - 1,
    primary ? Math.min(35, h * 0.52) : Math.min(26, h * 0.48),
    fc,
    'center',
    0.13,
    0,
    900,
    w - (primary ? 88 : 38),
  );
  target(x, y, w + 9, h + 6, fn);
}
function iconButton(x, y, s, fn, r = 25) {
  oval(x, y, r, r, '#061028d9', '#badcffb0', 1.8);
  g.save();
  g.translate(x, y);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (s === 'sound') {
    poly([-14, -5, -8, -5, -1, -12, -1, 12, -8, 5, -14, 5], milk);
    if (pref.sound) {
      for (let n of [8, 14]) {
        g.beginPath();
        g.arc(-2, 0, n, -0.85, 0.85);
        g.lineWidth = 2.6;
        g.strokeStyle = milk;
        g.stroke();
      }
    } else {
      line([5, -5, 14, 5], milk, 3);
      line([14, -5, 5, 5], milk, 3);
    }
  } else if (s === 'pause') {
    box(-8, -10, 5.5, 20, milk);
    box(2.5, -10, 5.5, 20, milk);
  } else if (s === 'full') {
    for (let u of [-1, 1])
      for (let v of [-1, 1]) line([u * 4, v * 11, u * 11, v * 11, u * 11, v * 4], milk, 3);
  } else if (s === 'back') {
    chevron(-4, 0, -1, 10, milk, 3);
    line([-7, 0, 11, 0], milk, 3);
  } else if (s === 'close') {
    line([-9, -9, 9, 9], milk, 3);
    line([9, -9, -9, 9], milk, 3);
  } else txt('?', 0, 0, 30);
  g.restore();
  target(x, y, r * 2 + 12, r * 2 + 12, fn);
}
function stepper(x, y, w, k) {
  const diff = k === 'lv',
    h = 64;
  slab(x, y, w, h, '#08122cf2', '#7d97c8ad', 14);
  for (let d of [-1, 1]) {
    let q = x + (w / 2 - 33) * d;
    chevron(q, y, d, 9, gold, 4);
    target(x + (d * w) / 4, y, w / 2 + 4, 67, () => adjust(k, d));
  }
  txt(diff ? '对手难度' : '场地', x - w * 0.269, y, 20, '#bdcce8', 'left', 0, 0, 700, w * 0.3);
  txt(
    diff ? levels[pref.lv] : scenes[pref.scene],
    x + w * (diff ? 0.153 : 0.095),
    y - (diff ? 6 : 0),
    diff ? 25 : 22,
    diff ? gold : milk,
    'center',
    0.09,
    0,
    900,
    w * 0.36,
  );
  if (diff)
    for (let i = 0; i < 5; i++)
      slab(x + w * 0.153 + (i - 2) * 15, y + 14, 11, 5, i <= pref.lv ? gold : '#394969', 3);
}
function bg(n, x = 0, y = 0, z = 1) {
  let wi = W * z,
    hi = H * z;
  if (n === 0) {
    wi = Math.max(W, 1100);
    hi = Math.max(600, W * 0.441);
  } else {
    wi = Math.max(W, 1180) * z;
    hi = Math.max(n === 2 ? 616 : 600, W * 0.425) * z;
  }
  g.drawImage(pic[n], M - wi / 2 + x, 300 - hi / 2 + y, wi, hi);
}
function moto(x, y) {
  for (let d of [-1, 1]) {
    let a = x + d * 128;
    line([a, y, a + d * 62, y], grad(a, y, a + d * 64, y, '#ffce45', '#ffce4500'), 2);
    slab(a, y, 7, 7, gold, null, 3);
  }
  txt('十  三  斗  士', x, y, 19, gold, 'center', 0.14, 3);
}
function skybits(hot = false) {
  let warm = hot || stageScene() === 1;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 36; j++) {
    let t = anim * (0.45 + (j % 5) * 0.23),
      u = ((j * 77.91 + t * 0.34 + Math.sin(t * 0.01 + j) * 15) % (W + 60)) - 20,
      v = 620 - ((t + 31 * j * j) % 674);
    g.globalAlpha = (0.28 + 0.25 * Math.sin(j * 3 + t * 0.024)) * (hot ? 1 : 0.7);
    let col = u < M || warm ? '#ff852c' : '#54ceff';
    if (j % 4 === 0) line([u, v, u - 2.6, v + 6], col, 2.1);
    else oval(u, v, 1.3 + (j % 2), 1.2, col);
  }
  g.restore();
}
function fighterSheet(id) {
  return id < 2 ? id : id >= 6 ? id + 2 : id + 1;
}
const baseH = [228, 225, 235, 191, 222, 238, 227, 243, 229, 236, 227, 233, 172];
const pin = [
  [
    0.5, 0.5, 0.48, 0.5, 0.5, 0.405, 0.4, 0.49, 0.39, 0.3, 0.23, 0.46, 0.5, 0.45, 0.55, 0.55, 0.5, 0.49, 0.5,
    0.5, 0.4, 0.28, 0.31, 0.5,
  ],
  [
    0.5, 0.5, 0.5, 0.52, 0.53, 0.4, 0.4, 0.52, 0.44, 0.38, 0.26, 0.55, 0.55, 0.43, 0.54, 0.55, 0.5, 0.5, 0.52,
    0.49, 0.44, 0.32, 0.31, 0.5,
  ],
  [0.43, 0.44, 0.49, 0.5, 0.5, 0.31, 0.31, 0.5, 0.4, 0.33, 0.25, 0.5, 0.53, 0.42, 0.5, 0.5],
  [0.43, 0.45, 0.45, 0.44, 0.42, 0.37, 0.36, 0.44, 0.46, 0.38, 0.32, 0.45, 0.42, 0.4, 0.48, 0.5],
  [0.5, 0.5, 0.49, 0.5, 0.5, 0.4, 0.39, 0.5, 0.42, 0.4, 0.33, 0.5, 0.54, 0.46, 0.54, 0.5],
  [0.5, 0.5, 0.5, 0.5, 0.51, 0.42, 0.41, 0.5, 0.43, 0.33, 0.26, 0.49, 0.5, 0.4, 0.56, 0.5],
];
function frame(id, pose) {
  if (pose >= 16 && id < 2) return [2, pose - 16 + id * 8];
  if (id >= 2 && id <= 5 && [17, 21, 22, 23].includes(pose))
    return [7, (id - 2) * 4 + [17, 21, 22, 23].indexOf(pose)];
  if (pose >= 16) pose = [0, 1, 2, 0, 2, 10, 10, 7][pose - 16];
  return [fighterSheet(id), pose];
}
const clipBounds = {
  3: [
    [308, 335, 659, 335, 659, 472, 593, 537, 593, 623, 308, 623],
    [
      599, 450, 659, 397, 952, 397, 965, 486, 1004, 505, 1004, 530, 949, 541, 949, 620, 595, 620, 595, 526,
      649, 456,
    ],
    [980, 310, 1252, 310, 1252, 620, 958, 620, 1004, 531, 1004, 501, 972, 491],
  ],
  4: [
    [317, 315, 605, 315, 605, 541, 568, 577, 568, 625, 317, 625],
    [586, 440, 651, 397, 949, 397, 949, 463, 979, 466, 979, 507, 950, 511, 950, 620, 587, 620],
    [946, 313, 1254, 313, 1254, 614, 958, 614, 981, 512, 981, 451, 946, 448],
  ],
  6: [[], [622, 335, 968, 335, 984, 388, 984, 420, 957, 420, 957, 618, 621, 618], []],
};
pin.push(
  [0.5, 0.5, 0.52, 0.52, 0.52, 0.404, 0.37, 0.52, 0.454, 0.31, 0.215, 0.5, 0.5, 0.44, 0.53, 0.52],
  [0.51, 0.51, 0.5, 0.52, 0.52, 0.38, 0.38, 0.52, 0.45, 0.32, 0.24, 0.5, 0.48, 0.41, 0.53, 0.5],
  [0.5, 0.5, 0.49, 0.5, 0.51, 0.4, 0.39, 0.5, 0.42, 0.33, 0.23, 0.5, 0.5, 0.43, 0.53, 0.5],
  [0.5, 0.5, 0.49, 0.5, 0.5, 0.37, 0.35, 0.52, 0.42, 0.33, 0.24, 0.5, 0.5, 0.45, 0.51, 0.5],
  [0.51, 0.51, 0.49, 0.53, 0.5, 0.4, 0.39, 0.51, 0.45, 0.33, 0.24, 0.5, 0.52, 0.45, 0.54, 0.5],
);
// Pivot is placed between the planted foot and the pelvis, never at the weapon tip.
const grips = [
  [0.49, 0.49, 0.42, 0.42, 0.46, 0.43, 0.46, 0.42],
  [0.52, 0.48, 0.42, 0.4, 0.31, 0.41, 0.47, 0.39],
  [0.48, 0.38, 0.39, 0.44, 0.39, 0.49, 0.43, 0.42],
  [0.44, 0.48, 0.53, 0.49, 0.46, 0.49, 0.43, 0.52],
  [0.49, 0.42, 0.43, 0.45, 0.36, 0.5, 0.53, 0.41],
  [0.5, 0.5, 0.36, 0.41, 0.5, 0.49, 0.37, 0.45],
  [0.54, 0.44, 0.54, 0.51, 0.41, 0.43, 0.49, 0.46],
  [0.49, 0.4, 0.36, 0.44, 0.41, 0.43, 0.47, 0.44],
  [0.48, 0.46, 0.45, 0.5, 0.51, 0.48, 0.44, 0.45],
  [0.51, 0.37, 0.39, 0.42, 0.39, 0.43, 0.51, 0.48],
  [0.53, 0.46, 0.49, 0.49, 0.5, 0.48, 0.53, 0.48, 0.5, 0.52, 0.49, 0.5, 0.5, 0.49, 0.49, 0.5],
];
const poseHeight = [
  [187, 222, 238, 251, 180, 183, 241, 148],
  [227, 210, 151, 243, 148, 218, 171, 202],
  [195, 199, 184, 255, 142, 226, 244, 169],
  [115, 118, 117, 183, 107, 119, 189, 161],
  [220, 210, 219, 215, 142, 214, 229, 171],
  [234, 197, 214, 242, 169, 215, 212, 169],
  [227, 193, 209, 247, 161, 195, 244, 188],
  [207, 225, 222, 243, 181, 202, 235, 202],
  [171, 210, 214, 210, 160, 185, 233, 153],
  [230, 198, 223, 237, 163, 246, 248, 194],
  [172, 188, 188, 222, 172, 212, 219, 191, 201, 193, 197, 228, 193, 175, 200, 208],
];
function newFrame(id, pose, x, y, dir, size, flash) {
  const j = pose - 24,
    sheet = id >> 1,
    [u, v, w, h] = altRects[sheet][j + (id % 2) * 8];
  const im = pic[17 + sheet],
    dh = poseHeight[id][j] * size,
    dw = (w * dh) / h,
    dx = dw * grips[id][j];
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.drawImage(im, u, v, w, h, -dx, -dh, dw, dh);
  if (flash && !soft()) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha *= 0.5;
    g.drawImage(im, u, v, w, h, -dx, -dh, dw, dh);
  }
  g.restore();
}
function attackOffset(f) {
  let a = f.atk;
  if (!a) return 0;
  const k = clamp((a.t - a.s + 4) / (a.active + 9), 0, 1);
  let bob = Math.sin(k * PI);
  if (f.id === 10) return -(18 + 9 * Math.sin(anim * 0.13)) * bob;
  if (f.id === 3 && a.pose === 26) return -36 * bob;
  if (f.id === 1 && a.pose === 26 && !f.y) return -48 * bob;
  if (f.id === 8 && a.pose === 27) return -22 * bob;
  if (f.id === 0 && [27, 29].includes(a.pose)) return -18 * bob;
  if ([4, 6, 7, 9].includes(f.id) && a.pose === 29) return -20 * bob;
  return 0;
}

function sprite(id, pose, x, y, dir = 1, size = 1, flash = false) {
  if (id >= 11) return castSprite(id, pose, x, y, dir, size, flash);
  if (pose >= 24) return newFrame(id, pose, x, y, dir, size, flash);

  let [sheet, p] = frame(id, pose);
  let [u, v, w, h] = atlas[sheet][p],
    ref = atlas[fighterSheet(id)][0];
  let index = id >= 2 ? p : pose,
    sc = (size * baseH[id]) / ref[3],
    pinX = pin[id][index] || 0.5;
  if (sheet === 7) {
    pinX = [0.51, 0.315, 0.3, 0.5][p % 4];
    if (id === 3 && pose === 23) sc *= 1.1;
  }
  if (id === 2 && p === 6) sc *= 1.08;
  if (id === 3 && p === 15) sc *= 0.95;
  let dw = w * sc,
    dh = h * sc;
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  // Several wide weapon strikes extend into the adjacent grid cell.
  if (
    (sheet === 3 && (p === 5 || p === 6 || p === 7)) ||
    (sheet === 4 && (p === 5 || p === 6 || p === 7)) ||
    (sheet === 6 && p === 6)
  ) {
    const bounds = clipBounds[sheet][p - 5];
    path(bounds.map((val, i) => (val - (i % 2 ? v + h : u + pinX * w)) * sc));
    g.closePath();
    g.clip();
  }
  const im = pic[4 + sheet];
  let ex = Math.min(2, u, v, im.width - w - u, im.height - h - v);
  function paint() {
    g.drawImage(
      im,
      u - ex,
      v - ex,
      w + ex * 2,
      h + ex * 2,
      -pinX * dw - ex * sc,
      -dh - ex * sc,
      dw + ex * sc * 2,
      dh + ex * sc * 2,
    );
  }
  paint();
  if (flash && !soft()) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha *= 0.58;
    paint();
  }
  g.restore();
}
function head(id, x, y, w, h, dir = 1) {
  if (id >= 11) return castHead(id, x, y, w, h, dir);
  let k = fighterSheet(id),
    [u, v, b, d] = atlas[k][0];
  const [cx, cy, z] = [
    [0.555, 0.19, 0.49],
    [0.6, 0.205, 0.53],
    [0.48, 0.215, 0.53],
    [0.565, 0.296, 0.71],
    [0.58, 0.21, 0.54],
    [0.52, 0.245, 0.61],
    [0.565, 0.195, 0.51],
    [0.54, 0.2, 0.53],
    [0.58, 0.202, 0.5],
    [0.535, 0.19, 0.53],
    [0.55, 0.18, 0.51],
  ][id];
  let height = d * z,
    width = (height * w) / h;
  let ox = Math.max(0, Math.min(b - width, b * cx - width / 2)),
    oy = Math.max(0, d * cy - height * 0.45);
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.drawImage(pic[k + 4], u + ox, v + oy, Math.min(width, b), height, -w * 0.5, -h * 0.5, w, h);
  g.restore();
}
function card(w, h) {
  box(0, 0, W, H, '#020615b0');
  slab(M, 305, w + 6, h + 6, '#050b1ef9', '#768fb3', 28, 2);
  slab(M, 300 - h / 2, w * 0.43, 5, gold);
  for (let d of [-1, 1])
    for (let i = 0; i < 3; i++)
      slab(M + d * (w / 2 - 26 - 12 * i), 300 + d * (h / 2 - 25), 6, 28, d < 0 ? '#fa533f' : '#52e7ff', 11);
}
const playModes = ['自由练习', '连续出拳', '发射气功'];
function directions(str, x, y, side = 1, size = 27) {
  const w = size + 4;
  let X = x - ((str.length - 1) * w) / 2;
  for (let j = 0; j < str.length; j++) {
    const mark = str[j],
      d = arrows.indexOf(mark),
      cx = X + j * w;
    if (d > 0) {
      g.save();
      g.translate(cx, y);
      g.scale(side, 1);
      g.rotate([0, 0.75, 0.5, 0.25, 1, 0, 0, -0.75, -0.5, -0.25][d] * PI);
      line([-size * 0.36, 0, size * 0.35, 0], ice, size * 0.117);
      line([size * 0.082, -size * 0.27, size * 0.36, 0, size * 0.082, size * 0.27], ice, size * 0.117);
      g.restore();
    } else if (mark === '+') txt('+', cx, y, size * 0.8, '#96accc');
    else {
      let color =
        { 拳: '#ff8a68', 腿: '#75eaff', 气: '#ecbcff', 绝: gold, 防: '#b3cafe', 闪: ice, 跳: '#6effc9' }[
          mark
        ] || milk;
      txt(mark, cx, y, size * 0.9, color, 'center', 0.02, 1);
    }
  }
}
function guide() {
  const id = local && guidePlayer && state !== 'menu' ? pref.cpu : pref.who,
    w = Math.min(963, W - 65),
    left = M - w / 2,
    side = state !== 'menu' && state !== 'select' ? fs[guidePlayer].dir : guidePlayer ? -1 : 1;
  const pc = !showTouch();
  const hero = FIGHTERS[id],
    m = specs[id],
    names = arsenalNames[id];
  card(w, 550);
  for (let i = 0; i < 4; i++) {
    const x = M + (i - 1.5) * w * 0.218 - 24,
      chosen = i === manual;
    slab(x, 71, w * 0.203, 48, chosen ? gold : '#152543', chosen ? '#fff39c' : '#395174', 11);
    txt(
      ['快捷出招', '连段与蓄力', '经典搓招', '闪避与反击'][i],
      x,
      71,
      24,
      chosen ? ink : milk,
      'center',
      0.09,
    );
    target(x, 71, w * 0.216, 60, () => (manual = i));
  }
  iconButton(M + w / 2 - 43, 70, 'close', back, 22);
  const move = (i, code, suffix = '') => [m[i][0], code, m[i][1] + suffix];
  const rows = [
    [
      move(0, '→拳'),
      move(1, '↓拳'),
      move(2, '→腿'),
      move(3, '←腿'),
      move(5, '←拳'),
      move(6, '↓腿'),
      move(4, '→气', ' · 25 能量'),
      move(7, '↓气', ' · 满能量'),
    ],
    [
      [routes[id][1], keyCN(routes[id][0]), routes[id][2]],
      move(5, '腿拳'),
      move(6, '拳腿'),
      ['连续挑空', '拳拳拳', '近身命中后连按，腿腿腿也能挑空'],
      ['浮空追击', '↓拳拳拳腿', '挑空后继续点按，自动跳起追击'],
      [names[1], '长按拳', chargedMoves[id][1]],
      [names[2], '长按腿', chargedMoves[id][3]],
      [names[3], '长按气', chargedMoves[id][5]],
    ],
    [
      move(0, '↓↘→拳'),
      move(1, '→↓↘拳'),
      move(2, '↓↘→腿'),
      move(3, '↓↙←腿'),
      move(4, '↓↘→气', ' · 25 能量'),
      move(7, '↓↘→↓↘→拳', ' · 满能量'),
      [names[0], '气', '轻点发射，长按蓄力可改变招式'],
      ['一键必杀', '绝', '满能量直接释放，威力略低于超必杀'],
    ],
    [
      ['普通格挡', '按住防', '防御条耗尽会破防，松开自动恢复'],
      ['完美格挡', '点防', '命中前约 0.15 秒按下，回 20 点能量'],
      ['防守反击', '防拳', '完美格挡后松防，趁敌人僵直反击'],
      ['反弹气功', '点防', '飞行物碰到前点防，可将来弹反射回去'],
      ['无敌翻滚', '←闪', '方向加闪，默认向前，起身时小心'],
      ['极限闪避', '点闪', '命中前 0.1 秒内闪避，回 15 能量，可提前出招'],
      ['爆气解围', '受击按闪', '闪变为「解」时震退敌人 · 35 能量'],
      ['快速冲刺', '→→', '连续轻点两次，快速拉近距离'],
    ],
  ][manual];
  const hints = [
    '朝' + (side > 0 ? '右' : '左') + '时如图。轻点方向，0.6 秒内按攻击。转身后自动换向。',
    '连段从近身开始。长按约 0.6 秒，亮起「蓄满」后松开。',
    '摇杆沿箭头滑动再按攻击。斜向可省略，也能直接用快捷出招。',
    '翻滚冷却 0.9 秒，受击解围冷却 4 秒。完美格挡后有约半秒可反击。',
  ];
  txt(
    (pc ? (local ? guidePlayer + 1 + 'P  ' : '') + (side > 0 ? '朝右  ' : '朝左  ') : '') +
      hero.name +
      '    /    ' +
      styles[id][1],
    M,
    124,
    22,
    hero.tint,
    'center',
    0.035,
    2,
    900,
    w - 72,
  );
  const dy = rows.length === 8 ? 40 : 45;
  rows.forEach(([title, code, info], j) => {
    let y = 166 + dy * j,
      hi =
        (manual === 0 && j === 6) ||
        (manual === 1 && j === 0) ||
        (manual === 2 && j === 4) ||
        (manual === 3 && j === 5);
    slab(M, y, w - 55, dy - 4, hi ? '#213858' : j % 2 ? '#101e38' : '#0c182d', hi ? '#497ba4' : null, 9, 1);
    txt(
      title,
      left + w * (pc ? 0.125 : 0.151),
      y,
      pc ? 20 : 22,
      hi ? gold : milk,
      'center',
      0.04,
      0,
      900,
      w * (pc ? 0.161 : 0.209),
    );
    directions(
      code,
      left + w * (pc ? 0.31 : 0.38),
      y,
      side,
      pc ? Math.min(20, (w * 0.153) / code.length - 4) : 22,
    );
    if (pc) drawKeySequence(code, left + w * 0.512, y, side, w * 0.233);
    txt(
      info,
      left + w * (pc ? 0.644 : 0.518),
      y,
      pc ? 18 : 20,
      '#f1f7ff',
      'left',
      0,
      0,
      650,
      w * (pc ? 0.308 : 0.417),
    );
  });
  txt(
    pc
      ? [
          '从左到右依次轻按键帽，方向后 0.6 秒内按攻击。换边后前后键自动对调。',
          '连段要贴近对手，上一击命中时接下一键。按住约 0.6 秒，蓄满松开。',
          '逐个键帽依次按，+ 表示同时按。斜向用两键一起按，也可切到快捷出招。',
          '防守反击要先松开防御键。连按两次方向键冲刺，按闪可翻滚或解围。',
        ][manual]
      : hints[manual],
    M,
    491,
    19,
    '#cde5ff',
    'center',
    0,
    0,
    700,
    w - 71,
  );
  if (local && state !== 'menu') {
    flashBtn(
      M - 275,
      536,
      221,
      46,
      guidePlayer ? '查看 1P' : '查看 2P',
      () => (guidePlayer = 1 - guidePlayer),
      false,
    );
    flashBtn(M + 272, 536, 192, 45, '键位设置', keyPanel, false);
  } else {
    flashBtn(M - 272, 536, 192, 45, '键位设置', keyPanel, false);
    if (pc) txt('← → 翻页   /   H 改键', M + 270, 536, 17, ice);
  }
  flashBtn(M, 536, 212, 47, '返 回', back);
}
