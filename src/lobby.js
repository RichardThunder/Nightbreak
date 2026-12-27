let menuIndex = 0,
  settingRow = 0;
const lowFx = () => pref.visual === 2;
const soft = () => pref.visual === 1 || lowFx();
const modeWidth = () => Math.min(405, W * 0.385);
function hoverUI(x, y) {
  if (state === 'menu' && Math.abs(x - M) < modeWidth() * 0.5) {
    let i = Math.round((y - 261) / 73);
    if (i >= 0 && i < 4 && Math.abs(y - 261 - 73 * i) < 31 && menuIndex !== i) {
      menuIndex = i;
      fx('select', 1.4, 0.42);
    }
  }
  if (state === 'reward' && y > 170 && y < 410) {
    let i = 1 + Math.round((x - M) / rewardPitch());
    if (i >= 0 && i <= 2 && choice !== i) {
      choice = i;
      fx('select', 1.32, 0.4);
    }
  }
}
// Single-stroke emblems double as visual cues for the different reward families.
function mark(n, x, y, c, size = 1) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const L = (v, w = 2.6) => line(v, c, w),
    P = (v) => poly(v, c);
  if (n === 0) {
    for (let d of [1, -1]) {
      g.save();
      g.scale(d, 1);
      P([-8, 5, 9, -13, 16, -16, 14, -9, -5, 8]);
      L([-13, 3, -3, 13]);
      L([-8, 8, -14, 14], 3.5);
      g.restore();
    }
  } else if (n === 1) {
    L([-10, -12, 10, -12, 9, -4, 7, 2, 0, 7, -7, 2, -9, -4, -10, -12]);
    for (let d of [1, -1]) L([d * 10, -9, d * 16, -9, d * 15, -4, d * 12, 0, d * 8, 1]);
    L([0, 6, 0, 12]);
    L([-7, 14, 7, 14], 3.5);
    P([0, -9, 3, -5, 0, -1, -3, -5]);
  } else if (n === 2) {
    for (let d of [-1, 1]) {
      oval(d * 8, -7, 5, 6, null, c, 2.7);
      L([d * 2, 11, d * 3, 6, d * 9, 2, d * 15, 6, d * 17, 11, d * 2, 11]);
    }
  } else if (n === 3) {
    oval(0, 0, 13, 13, null, c, 2.3);
    oval(0, 0, 6, 6, null, c, 2.3);
    for (let d of [-1, 1]) {
      L([0, d * 17, 0, d * 10]);
      L([d * 17, 0, d * 10, 0]);
    }
  } else if (n === 4) P([2, -18, -14, 3, -2, 3, -6, 18, 14, -5, 2, -5, 8, -18]);
  else if (n === 5) {
    L([0, -16, 14, -10, 11, 5, 0, 16, -11, 5, -14, -10, 0, -16]);
    L([-6, -2, -1, 4, 7, -5]);
  } else if (n === 6)
    P([-5, -15, 5, -15, 5, -5, 15, -5, 15, 5, 5, 5, 5, 15, -5, 15, -5, 5, -15, 5, -15, -5, -5, -5]);
  else if (n === 7) {
    L([-15, -10, -7, -10, 0, -7, 7, -10, 15, -10, 15, 10, 7, 10, 0, 13, -7, 10, -15, 10, -15, -10]);
    L([0, -7, 0, 13]);
  } else if (n === 9) {
    L([-12, -8, 3, -8, 3, -13, 9, -13, 12, -10, 12, -6, 8, -3, -16, -3]);
    L([-13, 3, 13, 3, 16, 6, 13, 9, 8, 9]);
    L([-8, 9, 1, 9, -3, 14]);
  } else if (n === 10) {
    P([0, -17, 12, 3, 11, 9, 6, 14, 0, 16, -6, 14, -11, 9, -12, 3]);
  } else if (n === 11) {
    L([-16, 8, -4, -6, -4, 0, 15, -16, 9, 2, 4, 0, -11, 15]);
    L([-5, -9, 4, 3]);
  } else {
    for (let j = 0; j < 3; j++) {
      let h = -10 + j * 10,
        u = j === 1 ? -6 : 6;
      L([-14, h, u - 4, h]);
      L([u + 4, h, 14, h]);
      oval(u, h, 3.6, 3.6, null, c, 2.3);
    }
  }
  g.restore();
}
function menu() {
  bg(0);
  box(0, 0, W, H, grad(0, 240, 0, 610, '#02071c00', '#04051b0c', '#050922ce'));
  if (!soft()) skybits(true);
  let w = Math.min(W * 0.457, 540);
  g.drawImage(pic[3], M - w * 0.5, 110 - w / 6 + (soft() ? 0 : Math.sin(anim * 0.028) * 1.7), w, w / 3);
  moto(M, 202);
  modes.forEach(([name, detail, accent], i) => {
    let selected = i === menuIndex,
      wide = modeWidth() + (selected ? 20 : 0),
      y = 261 + i * 73,
      x = M,
      left = x - wide / 2;
    const c = selected ? ink : milk,
      edge = selected ? '#fff9b7' : '#8198c9bc';
    slab(x - 1, y + 4, wide, 61, selected ? '#a7390c' : '#030719', null, 16);
    slab(
      x,
      y,
      wide,
      61,
      selected
        ? grad(x, y - 33, x, y + 34, '#fff094', '#ffcf30', '#ffae17')
        : grad(left, 0, left + wide, 0, '#192c4bf7', '#09152dfc', '#121d3afb'),
      edge,
      16,
      selected ? 2.2 : 1.4,
    );
    if (selected && !soft()) {
      g.save();
      g.clip();
      let xx = left - 65 + ((anim % 210) / 135) * (wide + 120);
      slab(xx, y, 33, 80, '#fffbdc42', 46);
      slab(xx + 27, y, 7, 80, '#fffbdc42', 46);
      g.restore();
    }
    slab(left + 5, y, 5, 59, selected ? '#ff6e23' : accent, null, 15);
    mark(i, left + 44, y, selected ? ink : accent, 1.04);
    line([left + 80, y - 16, left + 72, y + 16], selected ? '#72471560' : '#8398bf68', 1.3);
    txt(name, left + 96, y, 28, c, 'left', 0.1, 0, 900, 119);
    txt(
      detail,
      left + wide - 55,
      y + 1,
      18,
      selected ? '#513014' : '#c2d3ec',
      'right',
      0.04,
      0,
      700,
      wide - 280,
    );
    chevron(left + wide - 26, y, 1, 8, selected ? ink : accent, 3.5);
    target(x, y, wide, 68, () => {
      menuIndex = i;
      choose(i);
    });
  });
  for (let d of [-1, 1]) {
    let x = M + d * 102;
    slab(x, 555, 183, 46, '#071530e6', '#8aa2c794', 11, 1.5);
    mark(d < 0 ? 7 : 8, x - 50, 555, d < 0 ? ice : gold, 0.78);
    txt(d < 0 ? '出招表' : '游戏设置', x + 20, 555, 20, milk, 'center', 0.04);
    target(x, 555, 194, 56, d < 0 ? help : settings);
  }
  if (window.nightbreakWeb) offlineBadge(window.nightbreakWeb);
  iconButton(W - 52, 47, 'sound', toggleSound, 24);
  if (!native && document.documentElement.requestFullscreen) iconButton(W - 114, 47, 'full', fullscreen, 24);
  if (!touchMode) {
    const keyX = M - 314;
    slab(keyX, 555, 192, 46, '#081937ed', '#73d8ed', 11, 1.5);
    txt('H   键位设置', keyX, 555, 20, ice, 'center', 0.04);
    target(keyX, 555, 202, 56, keyPanel);
    txt(
      '↑ ↓  选择    Enter  确认',
      M + 315,
      record.best || record.stage ? 539 : 555,
      16,
      '#d1def2',
      'center',
      0,
      3,
      700,
      221,
    );
  }
  if (record.best || record.stage)
    txt(
      '最高 ' + record.best + ' 连击    /    试炼 ' + record.stage + ' 关',
      touchMode ? W - 34 : M + 420,
      touchMode ? 557 : 571,
      17,
      milk,
      'right',
      0,
      3,
      700,
      211,
    );
}
function selectScreen() {
  stageBack(pref.scene);
  box(0, 0, W, H, grad(0, 0, 0, H, '#030920e6', '#05102b72', '#050817f7'));
  iconButton(50, 48, 'back', () => go('menu'));
  iconButton(W - 50, 48, 'sound', toggleSound);
  const width = Math.min(529, W * 0.484),
    gap = 8,
    tw = (width - gap * 4) / 5,
    th = 86;
  let sides = [pref.who, pref.cpu];
  const sideX = (M - width / 2) * 0.5;
  txt(modes[mode][0], M, 42, 37, milk, 'center', 0.13, 4);
  for (let i = 0; i < 2; i++) {
    let id = sides[i],
      col = FIGHTERS[id],
      x = i ? W - sideX : sideX,
      dir = i ? -1 : 1,
      active = focusSide === i;
    shine(x, 261, Math.min(218, sideX * 1.35), col.accent, active ? 0.46 : 0.22);
    oval(x, 369, sideX * 0.68, 15, '#000711a8');
    sprite(
      id,
      0,
      x,
      367 + (soft() ? 0 : Math.sin(anim * 0.093 + i) * 1.6),
      dir,
      Math.min(239 / baseH[id], 1.25, sideX / 132),
    );
    let bw = Math.min(236, sideX * 1.62),
      s = i ? ice : gold;
    slab(x, 94, bw, 39, active ? s : '#0a1328ed', s, 12, 1.5);
    txt(
      i
        ? training
          ? '练习对手'
          : local
            ? '2P  二号玩家'
            : trial
              ? '首关对手'
              : 'CPU  电脑对手'
        : '1P  一号玩家',
      x,
      94,
      21,
      active ? ink : s,
      'center',
      0.08,
    );
    txt(col.name, x, 404, 38, milk, 'center', 0.15, 5);
    txt(col.tag, x, 441, 20, col.tint, 'center', 0.06, 4);
    txt(moveKeys(routes[id][0], i) + '   ' + routes[id][1], x, 469, 18, milk, 'center', 0, 4, 800, bw + 7);
    target(x, 272, sideX * 1.8, 407, () => (focusSide = i));
  }
  txt(
    (focusSide ? '选择对手' : '选择斗士') + (touchMode ? '  ·  点击切换' : '    /    Tab 切换'),
    M,
    87,
    19,
    focusSide ? ice : gold,
    'center',
    0.04,
    3,
  );
  for (let j = 0; j < FIGHTERS.length + 2; j++) {
    let x = M + ((j % 5) - 2) * (tw + gap),
      y = 156 + Math.floor(j / 5) * (th + 8),
      c = FIGHTERS[j],
      i = sides.indexOf(j),
      s = i === 0 ? gold : i === 1 ? ice : '#7186aa';
    if (j === FIGHTERS.length + 1) {
      slab(x, y, tw, th, '#10223f', '#7592ba', 10, 1.5);
      mark(8, x, y - 13, ice, 0.95);
      txt('键位', x, y + 21, 19, ice);
      target(x, y, tw + 4, th + 4, keyPanel);
      continue;
    }
    if (j === FIGHTERS.length) {
      slab(x, y, tw, th, '#11223b', s, 10, 1.5);
      txt('?', x, y - 12, 39, gold, 'center', 0.13);
      txt('随机', x, y + 23, 19);
      target(x, y, tw + 4, th + 4, () =>
        pick(shuffle(FIGHTERS.map((_, idx) => idx).filter((k) => !sides.includes(k)))[0]),
      );
      continue;
    }
    g.save();
    g.translate(x, y);
    slab(0, 0, tw, th, grad(-tw / 2, th / 2, tw / 2, -th / 2, ink, c.dark, c.accent), s, 10, i < 0 ? 1.5 : 4);
    g.clip();
    for (let z = 0; z < 8; z++) slab(-tw * 0.5 + 12 * z, 0, 4, th + 10, '#ffffff12', 52);
    head(j, 0, -5, tw + 5, th - 7, i === 1 ? -1 : 1);
    box(-tw, th / 2 - 35, tw * 2, 35, grad(0, th / 2 - 35, 0, th / 2, '#03082000', '#03091df9', '#03091d'));
    txt(c.name, 0, th / 2 - 14, 20, milk, 'center', 0.06, 2);
    if (i !== -1) {
      slab(-tw / 2 + 27, -th / 2 + 12, 50, 24, s);
      txt(i ? (local ? '2P' : 'CPU') : '1P', -tw / 2 + 28, -th / 2 + 12, 16, ink, 'center', 0.12);
    }
    g.restore();
    target(x, y, tw + 5, th + 6, () => pick(j));
  }
  healthSelector(M - 104, 428, 206);
  slab(M + 113, 428, 183, 46, '#0a162fef', '#8699bc', 10, 1.5);
  txt('查看出招表', M + 113, 428, 21, milk, 'center', 0.05);
  target(M + 113, 428, 195, 56, help);
  const note = local
    ? layoutSummary(0) + '     /     ' + layoutSummary(1)
    : trial
      ? '单局过关  ·  保留生命  ·  每关强化一次'
      : training
        ? '无限能量  ·  对战中可切换训练目标'
        : '三局两胜   /   每局 ' + ROUND_TIME + ' 秒';
  txt(note, M, 476, 17, '#cee1ff', 'center', 0, 3, 650, width + 8);
  let bw = Math.min(293, W * 0.282),
    bx = W * 0.178;
  if (local) flashBtn(bx, 542, bw, 60, '双人键位', keyPanel, false);
  else if (training)
    flashBtn(
      bx,
      542,
      bw,
      60,
      '对手 · ' + ['木桩', '连拳', '气功'][dummyMode],
      () => (dummyMode = (dummyMode + 1) % 3),
      false,
    );
  else stepper(bx, 542, bw, 'lv');
  stepper(W - bx, 542, bw, 'scene');
  flashBtn(
    M,
    540,
    Math.min(340, W * 0.307),
    68,
    training ? '开始练习' : trial ? '开始试炼' : '开  战',
    start,
  );
}
function settings() {
  settingRow = 0;
  overlay = 'settings';
  clearInput();
  updateMusic();
}
const settingKeys = ['effects', 'music', 'controls', 'visual'];
function settingChange(row, d) {
  let k = settingKeys[row];
  settingRow = row;
  if (row < 2) {
    pref[k] = clamp(pref[k] + d * 5, 0, 100);
    if (d > 0) pref.sound = true;
  } else pref[k] = (pref[k] + 3 + d) % 3;
  save();
  updateMusic();
  fx('select');
}
function settingKey(code, d) {
  if (['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'].includes(code)) settingRow = (settingRow + d + 4) % 4;
  else settingChange(settingRow, d);
}
function dragVolume(x) {
  const i = draggingSound.row,
    step = clamp(Math.round((x - M + 73) / 9.4), 0, 20);
  if (pref[settingKeys[i]] !== step * 5) {
    settingChange(i, step - pref[settingKeys[i]] / 5);
    draw();
  }
}
function settingsPanel() {
  card(664, 510);
  txt('游戏设置', M, 99, 36, milk, 'center', 0.11);
  iconButton(M + 260, 95, 'close', back, 21);
  iconButton(M - 250, 95, 'sound', toggleSound, 22);
  settingKeys.forEach((k, i) => {
    let y = 172 + 75 * i,
      v = pref[k],
      on = i === settingRow;
    slab(M, y, 551, 61, on ? '#1c3253' : '#101f3b', on ? '#f6d95b' : '#344c72', 11, 1.3);
    txt(['动作音效', '背景音乐', '操作提示', '画面特效'][i], M - 247, y, 21, on ? gold : milk, 'left');
    for (let d of [-1, 1]) {
      let x = M + 64 + d * 179;
      chevron(x, y, d, 9, ice, 3);
      target(x, y, 72, 61, () => settingChange(i, d));
    }
    if (i < 2) {
      box(M - 73, y - 4, 188, 8, '#050e26');
      box(M - 73, y - 4, v * 1.88, 8, i ? ice : gold);
      oval(M - 73 + v * 1.88, y, 7, 7, milk);
      for (let j = 0; j <= 20; j++) target(M - 73 + j * 9.4, y, 10, 44, () => settingChange(i, j - v / 5));
      txt(v + '%', M + 169, y, 19, milk);
    } else {
      const names = i === 2 ? ['自动切换', '键盘', '触屏'] : ['完整', '柔和', '精简'];
      txt(names[v], M + 64, y, 22, ice);
    }
  });
  txt(
    !pref.sound
      ? '当前静音，点击左上角扬声器恢复'
      : local
        ? '双人对战使用同屏键盘'
        : pref.visual
          ? '已关闭镜头震动和全屏闪光'
          : '柔和模式可关闭镜头震动和全屏闪光',
    M,
    457,
    18,
    '#bfcee8',
  );
  flashBtn(M - 122, 508, 208, 48, '键位设置', keyPanel, false);
  flashBtn(M + 122, 508, 208, 48, '完 成', back);
}
function overlayScreen() {
  areas = [];
  if (overlay === 'offline') {
    offlinePanel(window.nightbreakWeb);
    return;
  }
  if (overlay === 'help') {
    guide();
    return;
  }
  if (overlay === 'keys') {
    keysPanel();
    return;
  }
  if (overlay === 'settings') {
    settingsPanel();
    return;
  }
  if (overlay === 'leave') {
    card(549, 300);
    txt('离开试炼？', M, 224, 35);
    txt('本次强化将清空，最高关卡记录会保留。', M, 282, 20, '#b7ccea');
    flashBtn(M - 113, 365, 200, 58, '继续', back);
    flashBtn(M + 113, 365, 200, 58, '离开', () => go('menu'), false);
    return;
  }
  card(603, 499);
  txt(modes[mode][0] + ' · 暂停', M, 117, 34, milk, 'center', 0.08);
  iconButton(M + 233, 115, 'sound', toggleSound);
  if (training)
    flashBtn(
      M,
      196,
      327,
      52,
      '对手 · ' + ['静止', '连拳', '气功'][dummyMode],
      () => {
        lesson = 0;
        dummyMode = (dummyMode + 1) % 3;
      },
      false,
    );
  else if (trial) {
    txt('第 ' + round + ' 关   /   ' + stageRules[run.index][1], M, 180, 21, ice);
    txt('强化   ' + (run.perks.map((k) => blessings[k][0]).join(' · ') || '过关后解锁'), M, 213, 19, gold);
  } else if (local) {
    txt(layoutSummary(0), M, 180, 21, gold);
    txt(layoutSummary(1), M, 214, 21, ice);
  } else stepper(M, 196, 339, 'lv');
  flashBtn(M, 285, 350, 64, '继续游戏', () => pause(false));
  flashBtn(M - 115, 368, 205, 55, '出招表', help, false);
  flashBtn(M + 115, 368, 205, 55, '游戏设置', settings, false);
  flashBtn(M - 115, 443, 205, 55, trial ? '重开试炼' : '重新开局', start, false);
  flashBtn(M + 115, 443, 205, 55, '返回选角', () => choose(), false);
  txt('操作键位', M - 114, 509, 20, '#c0ddf7');
  target(M - 114, 509, 202, 52, keyPanel);
  txt('回到主菜单', M + 114, 509, 20, '#c0ddf7');
  target(M + 114, 509, 202, 52, () => go('menu'));
}
const rewardPitch = () => Math.min(306, (W - 115) / 3);
function rewardScreen() {
  stageBack(stageScene());
  box(0, 0, W, H, '#03081ccd');
  const next = run.index + 1,
    foe = FIGHTERS[run.foes[next]],
    gap = rewardPitch();
  txt('第 ' + round + ' 关胜利', M, 56, 24, gold, 'center', 0.13);
  txt('选择一项强化', M, 108, 44, milk, 'center', 0.09, 3);
  txt('已恢复 ' + (run.hp - fs[0].hp) + ' 生命      当前 ' + run.hp + ' / ' + HP, M, 150, 18, '#c4e1ff');
  run.draft.forEach((k, i) => {
    const [name, lineA, lineB, icon, c] = blessings[k],
      x = M + (i - 1) * gap,
      on = i === choice,
      y = 304 - (on ? 6 : 0);
    slab(
      x,
      y,
      gap - 22,
      222,
      grad(x, y - 111, x, y + 111, on ? '#293554' : '#172442', '#07132b'),
      on ? gold : '#586c91',
      13,
      on ? 3 : 1.4,
    );
    shine(x, y - 53, 75, c, 0.22);
    mark(icon, x, y - 54, c, 1.53);
    txt(name, x, y - 1, 31, on ? gold : milk, 'center', 0.09);
    txt(lineA, x, y + 44, 19, paper, 'center', 0, 0, 700, gap - 44);
    txt(lineB, x, y + 73, 18, '#bcd3ef', 'center', 0, 0, 600, gap - 44);
    if (on) slab(x, y + 110, 97, 5, gold);
    target(x, y, gap - 8, 230, () => {
      choice = i;
    });
  });
  txt('下一关   ' + foe.name + '   /   ' + stageRules[next][1], M, 455, 20, ice);
  flashBtn(M, 530, 357, 65, '「' + blessings[run.draft[choice]][0] + '」出战', () => claim(choice));
  iconButton(53, 51, 'back', back);
}
function resultScreen() {
  stageBack(stageScene());
  box(0, 0, W, H, '#020519bd');
  if (!soft()) skybits();
  let win = over === 0,
    who = fs[over].id,
    p = FIGHTERS[who],
    x = M - 276,
    tx = M + 145;
  shine(x, 292, 254, p.accent, 0.39);
  oval(x, 478, 144, 22, '#010516a3');
  sprite(who, 23, x, 470, 1, 1.42);
  txt(p.name + '  胜', x, 525, 32, p.tint, 'center', 0.13, 5);
  const title = trial
    ? win
      ? '试炼通关'
      : '止步第 ' + round + ' 关'
    : local
      ? over + 1 + 'P 胜利'
      : win
        ? '胜  利'
        : '惜  败';
  txt(title, tx, 100, 68, win || local ? gold : milk, 'center', 0.12, 6);
  let info = trial
    ? '击败 ' + run.wins + ' / 5    ·    累计通关 ' + record.clears + ' 次'
    : FIGHTERS[fs[0].id].name + '    ' + score[0] + '  :  ' + score[1] + '    ' + FIGHTERS[fs[1].id].name;
  txt(info, tx, 160, 24, ice, 'center', 0.06, 4);
  for (let i = 0; i < 2; i++)
    txt(i ? (local ? '2P' : 'CPU') : '1P', tx + (i ? 142 : -142), 189, 16, i ? ice : gold);
  const rows = [
    ['dealt', '造成伤害'],
    ['chain', '最高连击'],
    ['parry', '完美格挡'],
    ['evades', '极限闪避'],
    ['supers', '必杀次数'],
  ];
  rows.forEach(([key, label], i) => {
    let y = 219 + i * 36;
    slab(tx, y, 412, 32, i % 2 ? '#122446ee' : '#0b1933ee');
    txt(label, tx, y, 18, '#c2d4ec');
    for (let j = 0; j < 2; j++) txt(stats[j][key], tx + (j ? 142 : -142), y, 22, j ? ice : gold);
  });
  flashBtn(tx, 440, 336, 66, trial ? '再闯一次' : '再来一场', start);
  flashBtn(tx - 102, 525, 185, 52, '重新选角', () => choose(), false);
  flashBtn(tx + 102, 525, 185, 52, '主菜单', () => go('menu'), false);
  iconButton(57, 49, 'back', () => go('menu'));
}

function offlineBadge(web) {
  const col = web.pending ? gold : web.cached ? '#75ffd0' : ice;
  const label = web.pending ? '新版就绪' : web.cached ? '可离线玩' : web.checking ? '正在缓存' : '仅限在线';
  slab(101, 46, 148, 42, '#041126ef', col, 10, 1.4);
  if (web.pending) line([48, 50, 57, 41, 66, 50], col, 3);
  else if (web.cached) line([47, 46, 54, 53, 66, 39], col, 3);
  else {
    line([57, 36, 57, 53, 49, 45, 57, 53, 65, 45], col, 2.4);
    line([46, 57, 67, 57], col, 2);
  }
  txt(label, 117, 46, 18, col, 'center', 0.04);
  target(101, 46, 161, 59, () => {
    overlay = 'offline';
    clearInput();
    areas = [];
  });
}
function offlinePanel(web) {
  card(694, 422);
  const ok = web.cached;
  const heading = web.pending ? '新版已下载' : ok ? '离线游戏已就绪' : '离线资源未就绪';
  txt(heading, M, 156, 33, ok ? '#75ffd0' : gold, 'center', 0.08);
  iconButton(M + 288, 143, 'close', back, 23);
  const lines = web.pending
    ? ['新版本已在后台准备好。', '点击「更新游戏」重新载入，或关闭所有游戏窗口后再打开。']
    : !ok
      ? ['请联网重新载入，允许此网站使用本机存储。', '看到「可离线玩」后再断开网络。']
      : web.standalone
        ? [
            '当前设备已保存游戏资源，可从主屏幕离线启动。',
            '清除网站数据或系统释放存储空间后需联网重新加载。',
          ]
        : [
            '在 iPad 的 Safari 中，轻点「共享」，选择「添加到主屏幕」。',
            '如有「作为网页 App 打开」，请保持开启。',
            '首次从主屏幕进入时，请联网等待「可离线玩」出现。',
          ];
  lines.forEach((t, i) =>
    txt(t, M, lines.length === 3 ? 235 + i * 48 : 254 + i * 58, 21, paper, 'center', 0, 0, 650, 584),
  );
  flashBtn(
    M,
    430,
    283,
    57,
    web.pending ? '更新游戏' : ok ? '知道了' : '重新载入',
    web.pending || !ok ? web.reload : back,
  );
}
