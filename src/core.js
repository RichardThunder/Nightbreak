const cv = document.getElementById('game'),
  g = cv.getContext('2d', { alpha: false });
let W = 1280,
  H = 600,
  M = 640,
  rot = false,
  px = 1,
  cw,
  ch,
  centerX,
  centerY,
  viewScale,
  ready = false,
  now = 0,
  anim = 0,
  tick = 0,
  last = 0,
  acc = 0;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  rand = (a, b) => a + Math.random() * (b - a),
  lerp = (a, b, t) => a + (b - a) * t,
  PI = Math.PI,
  tau = 2 * PI,
  sign = (x) => (x < 0 ? -1 : 1);
const FIGHTERS = [
  {
    name: '赤隼',
    tag: '烈焰拳',
    ult: '焚空烈拳',
    accent: '#ff5034',
    tint: '#ff9950',
    light: '#fff19b',
    dark: '#9b121e',
  },
  {
    name: '霜翎',
    tag: '奔雷腿',
    ult: '惊雷连环踢',
    accent: '#17d8ff',
    tint: '#75ffff',
    light: '#e2ffff',
    dark: '#075b94',
  },
];
FIGHTERS.push(
  {
    name: '墨衡',
    tag: '剑气 · 长距离',
    ult: '墨雨穿云斩',
    accent: '#12e3a9',
    tint: '#66f9bf',
    light: '#d4fff0',
    dark: '#055346',
  },
  {
    name: '丸太',
    tag: '牙刃 · 快攻',
    ult: '旋风牙突',
    accent: '#ff9424',
    tint: '#ffc75e',
    light: '#fff4ae',
    dark: '#a84310',
  },
  {
    name: '绯樱',
    tag: '花舞 · 远攻',
    ult: '千樱绽放',
    accent: '#ff53b5',
    tint: '#ff8ed4',
    light: '#ffedff',
    dark: '#84209b',
  },
  {
    name: '铠零',
    tag: '重锤 · 破防',
    ult: '超载歼击炮',
    accent: '#a5ef2b',
    tint: '#d9ff64',
    light: '#fcffda',
    dark: '#2a6a25',
  },
);
FIGHTERS.push(
  {
    name: '夜镰',
    tag: '月镰 · 中距重击',
    ult: '蚀月断空',
    accent: '#a475ff',
    tint: '#c7a1ff',
    light: '#f4e5ff',
    dark: '#443064',
    pace: 5.15,
    wave: 89,
    shot: 11.5,
  },
  {
    name: '霜卫',
    tag: '冰盾 · 防御反击',
    ult: '极寒壁垒',
    accent: '#56bcff',
    tint: '#9bd9fa',
    light: '#effcff',
    dark: '#325679',
    pace: 4.65,
    wave: 96,
    shot: 8.9,
  },
  {
    name: '雷影',
    tag: '双刀 · 高速连击',
    ult: '千闪雷刃',
    accent: '#ffd227',
    tint: '#ffae42',
    light: '#fff6cf',
    dark: '#3d3547',
    pace: 6.9,
    wave: 78,
    shot: 13.2,
  },
  {
    name: '金禅',
    tag: '长杖 · 控场',
    ult: '金轮震岳',
    accent: '#dfa546',
    tint: '#e6b974',
    light: '#fff0bd',
    dark: '#683d29',
    pace: 5.05,
    wave: 91,
    shot: 10.3,
  },
  {
    name: '星巫',
    tag: '星核 · 远程压制',
    ult: '引力星崩',
    accent: '#f26cda',
    tint: '#f9a0ed',
    light: '#ffe9ff',
    dark: '#512b77',
    pace: 5.45,
    wave: 57,
    shot: 15.0,
  },
);
FIGHTERS.push(
  {
    name: '龙队',
    tag: '警棍 · 格挡反制',
    ult: '雷霆封锁',
    accent: '#379aff',
    tint: '#74e7ff',
    light: '#eafcff',
    dark: '#173a84',
    pace: 5.35,
    wave: 75,
    shot: 14.8,
  },
  {
    name: '崽治',
    tag: '环尾 · 伏击连扑',
    ult: '九命铃舞',
    accent: '#ffac28',
    tint: '#ffde78',
    light: '#fffce9',
    dark: '#236e77',
    pace: 6.55,
    wave: 68,
    shot: 12.5,
  },
);
function waveCooldown(id) {
  return FIGHTERS[id].wave ?? (id === 4 ? 64 : 84);
}
FIGHTERS[0].tag = '烈拳 · 连击';
FIGHTERS[1].tag = '雷腿 · 追击';
let focusSide = 0;
const levels = ['入门', '简单', '普通', '困难', '大师'],
  scenes = ['月影天台', '落日山巅', '极光冰原'];
let pref = {
  music: 55,
  effects: 80,
  controls: 0,
  visual: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0,
  who: 0,
  cpu: 1,
  lv: 2,
  scene: 0,
  sound: true,
};
try {
  let q = JSON.parse(localStorage.getItem('nightbreak-1'));
  if (
    q &&
    FIGHTERS[q.who] &&
    FIGHTERS[q.cpu] &&
    q.who !== q.cpu &&
    [0, 1, 2].includes(q.scene) &&
    levels[q.lv]
  )
    Object.assign(pref, q);
} catch (e) {}
for (let key of ['controls', 'visual']) if (![0, 1, 2].includes(pref[key])) pref[key] = 0;
for (let key of ['music', 'effects'])
  if (!Number.isFinite(pref[key]) || pref[key] < 0 || pref[key] > 100) pref[key] = key === 'music' ? 55 : 80;
function save() {
  try {
    localStorage.setItem('nightbreak-1', JSON.stringify(pref));
    return true;
  } catch (e) {
    return false;
  }
}
let state = 'menu',
  overlay = '',
  age = 0,
  round = 1,
  score = [0, 0],
  clock = 60,
  fs = [],
  bullets = [],
  particles = [],
  impacts = [],
  trail = [],
  texts = [],
  over = -1,
  timeout = false,
  hitstop = 0,
  shake = 0,
  blink = 0,
  camX = 0,
  zoom = 1,
  superCut = 0,
  superOwner = 0,
  tip = '',
  tipLife = 0,
  areas = [],
  soundCtx = null,
  bgm,
  vol,
  sfxBuf,
  songBuf,
  mutedByPage = false;
const pic = files.map((s) => {
  let n = new Image();
  n.src = s;
  return n;
});
const native =
  location.pathname === '/android_asset/index.html' ||
  /; wv\)/i.test(navigator.userAgent) ||
  /Version\/4\.0.*Chrome\/.*Mobile Safari/i.test(navigator.userAgent);
function resize() {
  const rect = document.getElementById('safe').getBoundingClientRect();
  const viewport = window.visualViewport;
  const left = Math.max(rect.left, viewport?.offsetLeft || 0);
  const top = Math.max(rect.top, viewport?.offsetTop || 0);
  const right = Math.min(rect.right, viewport ? viewport.offsetLeft + viewport.width : innerWidth);
  const bottom = Math.min(rect.bottom, viewport ? viewport.offsetTop + viewport.height : innerHeight);
  if (right <= left || bottom <= top) return;
  cw = right - left;
  ch = bottom - top;
  centerX = left + cw / 2;
  centerY = top + ch / 2;
  rot = cw < ch;
  let w = rot ? ch : cw,
    h = rot ? cw : ch;
  W = Math.round(clamp(w / h, 1.65, 2.42) * H);
  M = W / 2;
  viewScale = Math.min(w / W, h / H);
  px = clamp(viewScale * (window.devicePixelRatio || 1), 0.8, Math.min(1.8, 2250 / W));
  const width = Math.round(W * px),
    height = Math.round(H * px);
  if (cv.width !== width) cv.width = width;
  if (cv.height !== height) cv.height = height;
  let rw = W * viewScale,
    rh = H * viewScale;
  Object.assign(cv.style, {
    width: rw + 'px',
    height: rh + 'px',
    left: centerX - rw / 2 + 'px',
    top: centerY - rh / 2 + 'px',
    transform: rot ? 'rotate(90deg)' : 'none',
  });
  g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  g.imageSmoothingEnabled = true;
  if (ready) {
    clearInput();
    draw();
  }
}
function go(s) {
  if (s === 'menu') {
    local = trial = training = false;
    run = null;
  }
  state = s;
  age = 0;
  overlay = '';
  clearInput();
  areas = [];
  updateMusic();
}
function pause(on = true) {
  if (on && state !== 'play' && state !== 'intro') return;
  overlay = on ? 'pause' : '';
  areas = [];
  clearInput();
  updateMusic();
}
function help() {
  manual = 0;
  guidePlayer = 0;
  overlay = 'help';
  clearInput();
  areas = [];
  updateMusic();
}

function tuckedAway() {
  mutedByPage = true;
  if (!overlay) pause();
  clearInput();
  updateMusic();
  if (soundCtx) soundCtx.suspend().catch(() => {});
}
function againVisible() {
  if (document.hidden) return;
  mutedByPage = false;
  last = 0;
  updateMusic();
  if (soundCtx && pref.sound) soundCtx.resume().catch(() => {});
  // A page may resume before another animation frame has rebuilt the paused hit targets.
  if (ready && overlay) draw();
}
window.addEventListener('blur', tuckedAway);
window.addEventListener('focus', againVisible);
document.addEventListener('visibilitychange', () => (document.hidden ? tuckedAway() : againVisible()));
let viewportFrame;
function fitScreen() {
  if (viewportFrame) return;
  viewportFrame = requestAnimationFrame(() => {
    viewportFrame = 0;
    if (ready) resize();
  });
}
window.addEventListener('resize', fitScreen);
window.visualViewport?.addEventListener('resize', fitScreen);
window.addEventListener('orientationchange', () => {
  fitScreen();
  setTimeout(fitScreen, 320);
});
window.addEventListener('pagehide', tuckedAway);
window.addEventListener('pageshow', () => {
  if (!document.hidden) againVisible();
  fitScreen();
});
function fullscreen() {
  try {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    let p = document.documentElement.requestFullscreen();
    if (p)
      p.then(() => {
        if (screen.orientation && screen.orientation.lock)
          screen.orientation.lock('landscape').catch(() => {});
      }).catch(() => {});
  } catch (e) {}
}
const healthOptions = [260, 400, 600];
let HP = healthOptions.includes(pref.hp) ? pref.hp : 260,
  ROUND_TIME = HP === 260 ? 99 : HP === 400 ? 120 : 150;
function changeHealth(d) {
  HP = healthOptions[(healthOptions.indexOf(HP) + d + 3) % 3];
  ROUND_TIME = HP === 260 ? 99 : HP === 400 ? 120 : 150;
  pref.hp = HP;
  save();
}
function healthSelector(x, y, w) {
  slab(x, y, w, 46, '#0a162fef', '#8699bc', 10, 1.5);
  txt('生命', x - 24, y, 20, milk);
  txt(HP, x + 26, y, 23, gold, 'center', 0.08);
  for (let d of [-1, 1]) {
    chevron(x + d * (w / 2 - 20), y, d, 7, gold, 3);
    target(x + (d * w) / 4, y, w / 2, 60, () => changeHealth(d));
  }
}
