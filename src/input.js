// Each fighter owns a separate charge, direction history, buffer and set of held keys.
const fingers = new Map(),
  stickX = 148,
  stickY = 465;
let draggingSound = null;
let joy = { id: null, dx: 0, dy: 0 },
  touchMode = native || matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
const showTouch = () => !local && (pref.controls === 2 || (pref.controls === 0 && touchMode));
const pads = [{}, {}];
function clearInput() {
  draggingSound = null;
  fingers.clear();
  joy = { id: null, dx: 0, dy: 0 };
  for (let i = 0; i < 2; i++) {
    pads[i] = {
      keys: new Map(),
      lastSector: 5,
      charge: null,
      commands: [],
      log: [],
      prev: { d: 0, t: -1 },
      pulses: {},
    };
    const f = fs[i];
    if (!f || (i && !local)) continue;
    f.lowTTL = f.ttl = f.dodgeTTL = f.jumpTTL = f.parry = 0;
    f.buffer = f.nextKey = f.thirdKey = '';
  }
}
clearInput();
function held(k, i = 0) {
  for (let v of pads[i].keys.values()) if (v === k) return true;
  if (!i) for (let v of fingers.values()) if (v === k) return true;
  return false;
}
function playerInput(i = 0) {
  let x = +held('right', i) - held('left', i);
  if (!i && !x && Math.abs(joy.dx) > 17) x = sign(joy.dx);
  return { x, guard: held('G', i), low: held('down', i) || (!i && joy.dy > 35), held: '' };
}
function readMotion(k, i = 0) {
  const a = pads[i].commands;
  if (!a.length) return '';
  const end = a[a.length - 1];
  if (anim - end.at > 36) return '';
  const str = (n) =>
    a
      .filter((e) => anim - e.at <= n)
      .map((e) => e.d)
      .join('')
      .replace(/(.)\1+/g, '$1');
  const long = str(85),
    short = str(52);
  if (k !== 'Q' && /23?6[31]?23?6$/.test(long)) return 'nova';
  if (k === 'P' && /6[31]?23[26]?$/.test(short)) return 'dragon';
  if (/23?6$/.test(short)) return k === 'Q' ? 'special' : k === 'P' ? 'rush' : 'slide';
  if (k === 'K' && /21?4$/.test(short)) return 'spin';
  const d = end.d === 3 ? 6 : end.d === 1 ? 4 : end.d;
  return shortcuts[d]?.[k] || '';
}

function chargePress(k, i) {
  const f = fs[i],
    pad = pads[i];
  if (pad.charge) chargeRelease(pad.charge.key, false, i);
  let skill = !f.y ? readMotion(k, i) : '';
  pad.commands = [];
  pad.prev.d = 0;
  logInput(keyCN(k), i);
  if (f.y && k !== 'Q') {
    emit(f, k, 23);
    return;
  }
  pad.charge = { key: k, level: 0, low: playerInput(i).low, skill };
}
function chargeRelease(k, cancel = false, i = 0) {
  const h = pads[i].charge;
  if (!h || h.key !== k) return;
  pads[i].charge = null;
  if (cancel || overlay || (state !== 'play' && state !== 'intro')) return;
  let f = fs[i],
    charged = h.level >= chargeTime(f),
    key = charged ? 'power' + k : h.skill || k;
  if (charged) {
    logInput('蓄', i);
    fx('whoosh', 0.74, 0.94, f.x);
  }
  if (!charged && f.buffer && ['P', 'K'].includes(f.buffer)) {
    if (!f.nextKey) f.nextKey = key;
    else if (!f.thirdKey) f.thirdKey = key;
    return;
  }
  emit(f, key, charged ? 27 : h.skill ? 33 : 24);
  if (!charged && !h.skill && h.low) f.lowTTL = 4;
}
function holdCharge(f) {
  let pad = pads[f.i],
    charge = pad.charge;
  if (!charge) return;
  if (f.stun || f.guardstun || f.down || f.roll || f.airHurt || f.block) {
    pad.charge = null;
    return;
  }
  let end = chargeTime(f);
  if (!f.y && (!f.atk || canChain(f))) charge.level = Math.min(end, charge.level + 1);
  if (charge.level === end && !charge.ready) {
    charge.ready = true;
    fx('guard', 1.86, 0.8, f.x);
    aura(f.x, 82, f.dir, f.id, 'burst');
  }
}
function buttons() {
  return [
    ['E', W - 421, 509, 46, '闪', '#80e5ff'],
    ['G', W - 314, 506, 46, '防', '#a5ceff'],
    ['P', W - 204, 509, 57, '拳', '#ff7350'],
    ['K', W - 81, 484, 55, '腿', '#47dfff'],
    ['up', W - 362, 387, 50, '跳', '#65ffc0'],
    ['Q', W - 243, 376, 47, '气', '#d4a0ff'],
    ['U', W - 119, 355, 52, '绝', '#ffdc42'],
  ];
}
const arrows = ['', '↙', '↓', '↘', '←', '', '→', '↖', '↑', '↗'];

function logInput(glyph, i) {
  let pad = pads[i];
  pad.log = pad.log.filter((e) => anim - e.at < 75).slice(-9);
  pad.log.push({ glyph, at: anim });
}
function readSector(i = 0) {
  if ((state !== 'play' && state !== 'intro') || overlay) return;
  const pad = pads[i],
    stick = !i && joy.id !== null;
  const x = stick ? joy.dx : 65 * (+held('right', i) - held('left', i));
  const y = stick ? joy.dy : 65 * (+held('down', i) - held('up', i));
  const s =
    Math.hypot(x, y) < 19 ? 5 : [6, 3, 2, 1, 4, 7, 8, 9][(Math.round((Math.atan2(y, x) * 4) / PI) + 8) % 8];
  if (s === pad.lastSector) return;
  pad.lastSector = s;
  if (s === 5) return;
  logInput(arrows[s], i);
  let d = fs[i].dir === 1 ? s : [0, 3, 2, 1, 6, 5, 4, 9, 8, 7][s];
  if (d > 6) {
    pad.commands = [];
    return;
  }
  pad.commands = pad.commands.filter((e) => anim - e.at <= 86).slice(-9);
  pad.commands.push({ d, at: anim });
}
function press(k, i = 0) {
  if ((state !== 'play' && state !== 'intro') || overlay) return;
  const pad = pads[i],
    f = fs[i];
  pad.pulses[k] = anim + 6;
  if (['left', 'right', 'down', 'up'].includes(k)) readSector(i);
  if (k === 'left' || k === 'right') {
    let d = k === 'left' ? -1 : 1,
      t = performance.now();
    if (pad.prev.d === d && t - pad.prev.t < 240) {
      emit(f, 'dash', 7);
      pad.prev.d = 0;
    } else pad.prev = { d, t };
  } else if (k === 'up') {
    emit(f, 'jump');
    if (!held('up', i) && joy.dy >= -33) logInput('跳', i);
  } else if (k !== 'down') {
    fx('tap', k === 'K' ? 0.86 : k === 'Q' ? 1.42 : 1, 0.85, f.x);
    if (['P', 'K', 'Q'].includes(k)) chargePress(k, i);
    else {
      pad.charge = null;
      pad.commands = [];
      logInput({ E: '闪', G: '防', U: '绝' }[k], i);
      if (k === 'E') f.dodgeTTL = 9;
      if (k === 'G') guardEdge(f);
      if (k === 'U') emit(f, 'U');
    }
  }
}
function joyMove(x, y, tap) {
  let dx = x - stickX,
    dy = y - stickY,
    d = Math.max(1, Math.hypot(dx, dy) / 67),
    was = joy.dy;
  joy.dx = dx / d;
  joy.dy = dy / d;
  readSector();
  if (joy.dy < -35 && was >= -35) press('up');
  else if (tap && Math.abs(joy.dx) > 24 && Math.abs(joy.dy) < 29) press(joy.dx > 0 ? 'right' : 'left');
}

function point(e) {
  let a = e.clientX - centerX,
    b = e.clientY - centerY;
  return rot ? [b / viewScale + M, -a / viewScale + 300] : [a / viewScale + M, b / viewScale + 300];
}
function actionAt(x, y) {
  if (!showTouch()) return null;
  let best = 1.19,
    k = null;
  for (let [key, u, v, r] of buttons()) {
    let n = Math.hypot(x - u, y - v) / r;
    if (n < best) {
      best = n;
      k = key;
    }
  }
  return k;
}
function target(x, y, w, h, fn) {
  areas.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, fn]);
}
function zoneAt(x, y) {
  for (let i = areas.length - 1; i >= 0; i--) {
    let a = areas[i];
    if (x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3]) return a[4];
  }
}
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  if (!ready || e.button > 0) return;
  audioStart();
  if (native || e.pointerType === 'touch') touchMode = true;
  let [x, y] = point(e),
    fun = zoneAt(x, y);
  if (overlay === 'settings' && x >= M - 82 && x <= M + 125) {
    let row = Math.round((y - 172) / 75);
    if (row >= 0 && row < 2 && Math.abs(y - 172 - row * 75) <= 24) {
      draggingSound = { id: e.pointerId, row };
      try {
        cv.setPointerCapture(e.pointerId);
      } catch {}
      dragVolume(x);
      return;
    }
  }
  if (fun) {
    if (fun !== toggleSound) fx('select', 1.33);
    fun();
    draw();
    return;
  }
  if (!showTouch() || overlay || !['intro', 'play'].includes(state)) return;
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (err) {}
  if (x < Math.max(322, W * 0.32) && y > 269 && joy.id === null) {
    joy.id = e.pointerId;
    joyMove(x, y, true);
    return;
  }
  const k = actionAt(x, y);
  if (k) {
    fingers.set(e.pointerId, k);
    press(k);
  }
});
cv.addEventListener('pointermove', (e) => {
  let [x, y] = point(e);
  if (draggingSound?.id === e.pointerId && overlay === 'settings') {
    dragVolume(x);
    return;
  }
  if (!overlay && e.pointerType === 'mouse') hoverUI(x, y);
  if (e.pointerId === joy.id) joyMove(x, y, false);
  else if (fingers.has(e.pointerId)) {
    let k = actionAt(x, y);
    if (k && k !== fingers.get(e.pointerId)) {
      let old = fingers.get(e.pointerId);
      if (pads[0].charge?.key === old && pads[0].charge.level > 10) return;
      chargeRelease(old);
      fingers.set(e.pointerId, k);
      press(k);
    }
  } else if (e.pointerType === 'mouse')
    cv.style.cursor = zoneAt(x, y) || (actionAt(x, y) && state === 'play') ? 'pointer' : 'default';
});
// Some iPad WebKit builds only grant audio activation on touch release.
cv.addEventListener(
  'touchend',
  () => {
    if (ready && pref.sound && !document.hidden) audioStart();
  },
  { passive: true },
);
function lift(e) {
  if (draggingSound?.id === e.pointerId) draggingSound = null;
  if (e.pointerId === joy.id) {
    joy = { id: null, dx: 0, dy: 0 };
    readSector();
  }
  chargeRelease(fingers.get(e.pointerId), e.type !== 'pointerup');
  fingers.delete(e.pointerId);
}
for (let ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, lift);
function pick(i, next = true) {
  let k = focusSide ? 'cpu' : 'who',
    o = focusSide ? 'who' : 'cpu';
  if (pref[o] === i) pref[o] = pref[k];
  pref[k] = i;
  if (next) focusSide = 1 - focusSide;
  save();
}
function adjust(k, n) {
  let count = k === 'lv' ? 5 : scenes.length;
  pref[k] = (pref[k] + count + n) % count;
  save();
  if (k === 'lv' && fs[1]) fs[1].ai.think = 5;
}
for (let ev of ['contextmenu', 'selectstart', 'dragstart', 'touchmove'])
  document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
function uiKey(code) {
  if (overlay === 'keys') {
    editKey(code);
    return true;
  }
  const dir = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowDown: 1,
      KeyA: -1,
      KeyD: 1,
      KeyS: 1,
      KeyW: -1,
    }[code],
    enter = code === 'Enter' || code === 'NumpadEnter';
  if (code === 'Escape' || code === 'KeyP') {
    back();
    return true;
  }
  if (code === 'KeyM') {
    toggleSound();
    return true;
  }
  if (overlay) {
    if (code === 'KeyB' && overlay === 'pause') help();
    else if (code === 'KeyC' && overlay === 'pause') settings();
    else if (code === 'KeyH' && ['pause', 'settings', 'help'].includes(overlay)) keyPanel();
    else if (overlay === 'help' && dir) manual = (manual + dir + 4) % 4;
    else if (overlay === 'help' && local && code === 'Tab') guidePlayer = 1 - guidePlayer;
    else if (overlay === 'settings' && dir) settingKey(code, dir);
    else if (enter) back();
    return true;
  }
  if (state === 'menu') {
    if (enter) choose(menuIndex);
    else if (dir) menuIndex = (menuIndex + dir + 4) % 4;
    else if (code === 'KeyB') help();
    else if (code === 'KeyC') settings();
    else if (code === 'KeyH') keyPanel();
    else if (/^Digit[1-4]$/.test(code)) choose((menuIndex = +code[5] - 1));
    return true;
  }
  if (state === 'select') {
    if (code === 'Tab') focusSide = 1 - focusSide;
    if (dir) {
      let v = focusSide ? pref.cpu : pref.who,
        n = FIGHTERS.length;
      let step = ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(code) ? 5 : 1;
      pick((v + n + dir * step) % n, false);
    }
    if (['KeyJ', 'KeyK'].includes(code)) {
      if (training) dummyMode = (dummyMode + (code === 'KeyJ' ? 2 : 1)) % 3;
      else if (!local) adjust('lv', code === 'KeyJ' ? -1 : 1);
    }
    if (code === 'KeyB') help();
    if (code === 'KeyH') keyPanel();
    if (code === 'KeyC') adjust('scene', 1);
    if (code === 'KeyV') changeHealth(1);
    if (enter) start();
    return true;
  }
  if (state === 'reward') {
    if (dir) choice = (choice + dir + 3) % 3;
    else if (enter) claim(choice);
    else if (/^Digit[1-3]$/.test(code)) claim(+code[5] - 1);
    return true;
  }
  if (state === 'result') {
    if (enter) start();
    return true;
  }
  if (
    code === 'KeyB' &&
    (!local || (!leftKeys[code] && !rightKeys[code])) &&
    ['intro', 'play'].includes(state)
  ) {
    help();
    return true;
  }
  if (training && /^(KeyR|KeyN|Tab)$/.test(code)) {
    if (code === 'KeyR') resetDrill();
    else if (code === 'Tab') changeDummy();
    else setLesson(lesson + 1);
    return true;
  }
  return false;
}
document.addEventListener('keydown', (e) => {
  if (!ready || e.ctrlKey || e.metaKey || e.altKey) return;
  const code = e.code,
    i = local && rightKeys[code] ? 1 : 0,
    k = local ? (i ? rightKeys : leftKeys)[code] : binding[code];
  if (overlay === 'keys' || k || ['Escape', 'Enter', 'KeyP', 'KeyM', 'Tab', 'Space'].includes(code))
    e.preventDefault();
  if (e.repeat) return;
  audioStart();
  if (!fingers.size && joy.id === null) touchMode = false;
  if (uiKey(code)) {
    e.preventDefault();
    if (code !== 'KeyM') fx(code === 'Enter' ? 'confirm' : 'select');
    draw();
    return;
  }
  if (k && !overlay && ['intro', 'play'].includes(state)) {
    pads[i].keys.set(code, k);
    press(k, i);
  }
});
document.addEventListener('keyup', (e) => {
  for (let i = 0; i < 2; i++) {
    const map = pads[i].keys,
      k = map.get(e.code);
    if (k) {
      map.delete(e.code);
      if (!held(k, i)) chargeRelease(k, false, i);
      readSector(i);
    }
  }
});
